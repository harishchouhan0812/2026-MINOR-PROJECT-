from datetime import date, datetime, timedelta, timezone
import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.ranking import calculate_student_points
from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import (
    Competition,
    CompetitionParticipant,
    DiagnosticAttempt,
    LearningActivity,
    RewardItem,
    RewardRedemption,
    Student,
    StudentBadge,
    StudentGoal,
)
from app.services.academic import load_assessment_records

router = APIRouter(prefix="/api/competitions", tags=["competitions"])

BADGE_CATALOG = [
    {"code": "first_step", "title": "First Telemetry Log", "description": "Log your first learning activity", "tier": "bronze", "category": "Consistency", "metric": "activities", "target": 1},
    {"code": "sprint_7", "title": "7-Day Focus Sprinter", "description": "Complete 7 learning activities", "tier": "silver", "category": "Consistency", "metric": "activities", "target": 7},
    {"code": "streak_30", "title": "Iron Consistency", "description": "Reach 30 total learning activities", "tier": "gold", "category": "Consistency", "metric": "activities", "target": 30},
    {"code": "diag_rookie", "title": "Signal Seeker", "description": "Complete your first diagnostic quiz", "tier": "bronze", "category": "Mastery", "metric": "diagnostics", "target": 1},
    {"code": "diag_champion", "title": "Diagnostic Champion", "description": "Complete 3+ diagnostic assessments", "tier": "gold", "category": "Mastery", "metric": "diagnostics", "target": 3},
    {"code": "goal_achiever", "title": "Goal Achiever", "description": "Complete your first structured goal", "tier": "silver", "category": "Execution", "metric": "goals", "target": 1},
    {"code": "goal_architect", "title": "Goal Architect", "description": "Complete 3+ structured learning goals", "tier": "gold", "category": "Execution", "metric": "goals", "target": 3},
    {"code": "xp_500", "title": "500 XP Vanguard", "description": "Accumulate 500 academic XP", "tier": "silver", "category": "Prestige", "metric": "xp", "target": 500},
    {"code": "grand_prix", "title": "Grand Prix Luminary", "description": "Accumulate 1,200+ academic XP", "tier": "platinum", "category": "Prestige", "metric": "xp", "target": 1200},
    {"code": "honor_roll", "title": "Honor Roll Scholar", "description": "Maintain 80%+ overall assessment average", "tier": "platinum", "category": "Academic", "metric": "overall", "target": 80},
]


def _student_metrics(db: Session, student: Student) -> dict:
    activities = db.query(LearningActivity).filter(LearningActivity.student_id == student.id).count()
    diagnostics = (
        db.query(DiagnosticAttempt)
        .filter(DiagnosticAttempt.student_id == student.id, DiagnosticAttempt.submitted_at.is_not(None))
        .count()
    )
    goals_completed = (
        db.query(StudentGoal)
        .filter(StudentGoal.student_id == student.id, StudentGoal.status == "completed")
        .count()
    )
    base_points = calculate_student_points(db, student)

    claimed_rows = (
        db.query(CompetitionParticipant, Competition)
        .join(Competition, Competition.id == CompetitionParticipant.competition_id)
        .filter(CompetitionParticipant.student_id == student.id, CompetitionParticipant.claimed.is_(True))
        .all()
    )
    bonus_xp = sum(comp.reward_xp for _, comp in claimed_rows)
    total_xp = base_points + bonus_xp

    spent_xp = (
        db.query(func.coalesce(func.sum(RewardRedemption.cost_xp), 0))
        .filter(RewardRedemption.student_id == student.id)
        .scalar()
        or 0
    )

    records = load_assessment_records(db, student.id)
    percents = [r.percent for r in records if r.percent is not None]
    overall = round(sum(percents) / len(percents), 1) if percents else 0.0

    # Compute recent streak
    dates = {
        row[0]
        for row in db.query(LearningActivity.occurred_on)
        .filter(LearningActivity.student_id == student.id)
        .all()
        if row[0]
    }
    streak = 0
    cursor = date.today()
    if cursor not in dates:
        cursor -= timedelta(days=1)
    while cursor in dates:
        streak += 1
        cursor -= timedelta(days=1)

    return {
        "activities": activities,
        "diagnostics": diagnostics,
        "goals": goals_completed,
        "xp": total_xp,
        "spent_xp": int(spent_xp),
        "available_xp": max(0, total_xp - int(spent_xp)),
        "overall": overall,
        "streak": streak,
        "level": (total_xp // 150) + 1,
    }


def _sync_badges(db: Session, student: Student, metrics: dict) -> list[dict]:
    existing = {
        b.badge_code: b
        for b in db.query(StudentBadge).filter(StudentBadge.student_id == student.id).all()
    }
    newly_added = False
    badges_out = []

    for spec in BADGE_CATALOG:
        val = float(metrics.get(spec["metric"], 0))
        target = float(spec["target"])
        earned = val >= target or spec["code"] in existing
        if earned and spec["code"] not in existing:
            badge = StudentBadge(
                student_id=student.id,
                badge_code=spec["code"],
                title=spec["title"],
                tier=spec["tier"],
            )
            db.add(badge)
            existing[spec["code"]] = badge
            newly_added = True

        row = existing.get(spec["code"])
        badges_out.append({
            "code": spec["code"],
            "title": spec["title"],
            "description": spec["description"],
            "tier": spec["tier"],
            "category": spec["category"],
            "earned": earned,
            "progress": min(100, round((val / target) * 100)) if target > 0 else 100,
            "current": min(int(val), int(target)),
            "target": int(target),
            "earned_at": row.earned_at.isoformat() if row and row.earned_at else None,
        })

    if newly_added:
        db.commit()
    return badges_out


def _tier_title(level: int) -> str:
    if level >= 12:
        return "Grandmaster Scholar"
    if level >= 8:
        return "Luminary"
    if level >= 5:
        return "Vanguard"
    if level >= 3:
        return "Pathfinder"
    return "Initiate"


@router.get("/overview")
def overview(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    metrics = _student_metrics(db, student)
    badges = _sync_badges(db, student, metrics)

    competitions = db.query(Competition).filter(Competition.is_active.is_(True)).all()
    participant_counts = dict(
        db.query(CompetitionParticipant.competition_id, func.count(CompetitionParticipant.id))
        .group_by(CompetitionParticipant.competition_id)
        .all()
    )
    my_parts = {
        p.competition_id: p
        for p in db.query(CompetitionParticipant)
        .filter(CompetitionParticipant.student_id == student.id)
        .all()
    }

    comp_list = []
    for c in competitions:
        current_val = int(metrics.get(c.metric_type, 0))
        pct = min(100, round((current_val / max(1, c.target_value)) * 100))
        part = my_parts.get(c.id)
        comp_list.append({
            "id": c.id,
            "slug": c.slug,
            "title": c.title,
            "subtitle": c.subtitle,
            "description": c.description,
            "category": c.category,
            "metric_type": c.metric_type,
            "target_value": c.target_value,
            "current_value": min(current_val, c.target_value),
            "progress_percent": pct,
            "reward_xp": c.reward_xp,
            "badge_code": c.badge_code,
            "difficulty": c.difficulty,
            "end_date": c.end_date.isoformat() if c.end_date else None,
            "participants_count": int(participant_counts.get(c.id, 0)),
            "joined": part is not None,
            "completed": current_val >= c.target_value,
            "claimed": bool(part and part.claimed),
        })

    rewards = db.query(RewardItem).filter(RewardItem.is_active.is_(True)).all()
    redemptions = (
        db.query(RewardRedemption, RewardItem)
        .join(RewardItem, RewardItem.id == RewardRedemption.reward_id)
        .filter(RewardRedemption.student_id == student.id)
        .order_by(RewardRedemption.redeemed_at.desc())
        .all()
    )

    return {
        "wallet": {
            "total_xp": metrics["xp"],
            "spent_xp": metrics["spent_xp"],
            "available_xp": metrics["available_xp"],
            "level": metrics["level"],
            "rank_tier": _tier_title(metrics["level"]),
            "streak": metrics["streak"],
            "badges_earned": sum(1 for b in badges if b["earned"]),
            "badges_total": len(badges),
        },
        "competitions": comp_list,
        "badges": badges,
        "rewards": [
            {
                "id": r.id,
                "slug": r.slug,
                "title": r.title,
                "description": r.description,
                "category": r.category,
                "cost_xp": r.cost_xp,
                "icon_name": r.icon_name,
                "affordable": metrics["available_xp"] >= r.cost_xp,
            }
            for r in rewards
        ],
        "redemptions": [
            {
                "id": red.id,
                "reward_title": item.title,
                "cost_xp": red.cost_xp,
                "voucher_code": red.voucher_code,
                "status": red.status,
                "redeemed_at": red.redeemed_at.isoformat() if red.redeemed_at else None,
            }
            for red, item in redemptions
        ],
    }


@router.post("/{competition_id}/join")
def join_competition(
    competition_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    comp = db.query(Competition).filter(Competition.id == competition_id, Competition.is_active.is_(True)).one_or_none()
    if comp is None:
        raise HTTPException(status_code=404, detail="Competition not found")
    existing = (
        db.query(CompetitionParticipant)
        .filter(CompetitionParticipant.competition_id == competition_id, CompetitionParticipant.student_id == student.id)
        .one_or_none()
    )
    if existing is None:
        db.add(CompetitionParticipant(competition_id=competition_id, student_id=student.id))
        db.commit()
    return {"joined": True, "competition_id": competition_id}


@router.post("/{competition_id}/claim")
def claim_competition(
    competition_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    comp = db.query(Competition).filter(Competition.id == competition_id).one_or_none()
    if comp is None:
        raise HTTPException(status_code=404, detail="Competition not found")

    part = (
        db.query(CompetitionParticipant)
        .filter(CompetitionParticipant.competition_id == competition_id, CompetitionParticipant.student_id == student.id)
        .one_or_none()
    )
    if part is None:
        part = CompetitionParticipant(competition_id=competition_id, student_id=student.id)
        db.add(part)
        db.flush()

    if part.claimed:
        raise HTTPException(status_code=400, detail="Reward already claimed")

    metrics = _student_metrics(db, student)
    current_val = int(metrics.get(comp.metric_type, 0))
    if current_val < comp.target_value:
        raise HTTPException(status_code=400, detail="Competition target not yet reached")

    part.claimed = True
    part.claimed_at = datetime.now(timezone.utc)

    if (
        db.query(StudentBadge)
        .filter(StudentBadge.student_id == student.id, StudentBadge.badge_code == comp.badge_code)
        .one_or_none()
        is None
    ):
        db.add(
            StudentBadge(
                student_id=student.id,
                badge_code=comp.badge_code,
                title=f"{comp.title} Winner",
                tier="gold",
            )
        )

    db.commit()
    return {"claimed": True, "reward_xp": comp.reward_xp, "badge_code": comp.badge_code}


@router.get("/{competition_id}/leaderboard")
def competition_leaderboard(
    competition_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    comp = db.query(Competition).filter(Competition.id == competition_id).one_or_none()
    if comp is None:
        raise HTTPException(status_code=404, detail="Competition not found")

    participants = (
        db.query(CompetitionParticipant, Student)
        .join(Student, Student.id == CompetitionParticipant.student_id)
        .filter(CompetitionParticipant.competition_id == competition_id)
        .all()
    )

    rows = []
    for _, stu in participants:
        m = _student_metrics(db, stu)
        val = int(m.get(comp.metric_type, 0))
        is_public = bool(stu.profile and stu.profile.rank_visibility)
        display_name = "You" if stu.id == student.id else (stu.user.full_name if is_public and stu.user else f"Scholar #{stu.student_code}")
        rows.append({
            "student_id": stu.id,
            "display_name": display_name,
            "score": val,
            "progress_percent": min(100, round((val / max(1, comp.target_value)) * 100)),
            "is_me": stu.id == student.id,
        })

    rows.sort(key=lambda x: x["score"], reverse=True)
    for idx, item in enumerate(rows, 1):
        item["rank"] = idx
    return {"competition": comp.title, "target_value": comp.target_value, "entries": rows[:20]}


@router.post("/rewards/{reward_id}/redeem")
def redeem_reward(
    reward_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    item = db.query(RewardItem).filter(RewardItem.id == reward_id, RewardItem.is_active.is_(True)).one_or_none()
    if item is None:
        raise HTTPException(status_code=404, detail="Reward item not found")

    metrics = _student_metrics(db, student)
    if metrics["available_xp"] < item.cost_xp:
        raise HTTPException(status_code=400, detail="Insufficient XP balance for this reward")

    code = f"SOS-{uuid.uuid4().hex[:6].upper()}"
    redemption = RewardRedemption(
        student_id=student.id,
        reward_id=item.id,
        cost_xp=item.cost_xp,
        voucher_code=code,
        status="unlocked",
    )
    db.add(redemption)
    db.commit()
    db.refresh(redemption)

    return {
        "redeemed": True,
        "reward_title": item.title,
        "voucher_code": code,
        "cost_xp": item.cost_xp,
        "remaining_xp": metrics["available_xp"] - item.cost_xp,
    }
