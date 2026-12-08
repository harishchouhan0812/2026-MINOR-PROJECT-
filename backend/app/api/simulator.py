from datetime import date, timedelta
import math

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.ranking import build_faculty_student_rankings, calculate_student_points
from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import (
    GoalTask,
    LearningActivity,
    Student,
    StudentGoal,
)
from app.services.academic import load_assessment_records, load_attendance_records, load_skill_context
from ml_service.predict import get_predictor

router = APIRouter(prefix="/api/simulator", tags=["simulator"])


class SimulationRequest(BaseModel):
    subject_adjustments: dict[str, float] = {}
    target_attendance: float | None = None
    extra_weekly_sessions: int = 0
    goals_to_complete: int = 0


class CommitSimulationRequest(BaseModel):
    title: str
    projected_overall: float
    focus_subjects: list[str] = []


def _career_readiness(overall: float, attendance: float, skill_ratio: float, activity_count: int) -> float:
    score = (overall * 0.5) + (attendance * 0.15) + (skill_ratio * 100.0 * 0.25) + (min(1.0, activity_count / 25.0) * 10.0)
    return round(min(100.0, max(0.0, score)), 1)


def _find_peer_squad(db: Session, student: Student, my_subjects: list[dict]) -> list[dict]:
    if not my_subjects:
        return []
    weakest = min(my_subjects, key=lambda s: s["average"])["subject"]
    strongest = max(my_subjects, key=lambda s: s["average"])["subject"]

    peers = (
        db.query(Student)
        .filter(Student.department_id == student.department_id, Student.id != student.id)
        .limit(40)
        .all()
    )
    matches = []
    for peer in peers:
        recs = load_assessment_records(db, peer.id)
        if not recs:
            continue
        by_subj: dict[str, list[float]] = {}
        for r in recs:
            if r.percent is not None:
                by_subj.setdefault(r.subject_name, []).append(r.percent)
        if weakest not in by_subj:
            continue
        peer_weak_subj_avg = sum(by_subj[weakest]) / len(by_subj[weakest])
        if peer_weak_subj_avg >= 78.0:
            peer_strongest = max(by_subj.items(), key=lambda kv: sum(kv[1]) / len(kv[1]))
            peer_weakest = min(by_subj.items(), key=lambda kv: sum(kv[1]) / len(kv[1]))
            is_public = bool(peer.profile and peer.profile.rank_visibility)
            matches.append({
                "peer_code": peer.student_code,
                "display_name": peer.user.full_name if (is_public and peer.user) else f"Peer Scholar ({peer.student_code})",
                "semester": peer.semester,
                "can_help_you_with": weakest,
                "their_score": round(peer_weak_subj_avg, 1),
                "strongest_subject": peer_strongest[0],
                "needs_help_in": peer_weakest[0],
                "synergy_score": round(min(99, 70 + (peer_weak_subj_avg - 75) + (8 if peer_weakest[0] == strongest else 0)), 1),
            })
    matches.sort(key=lambda m: m["synergy_score"], reverse=True)
    return matches[:3]


@router.get("/baseline")
def get_baseline(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    records = load_assessment_records(db, student.id)
    attendance = load_attendance_records(db, student.id)
    skills, required, career_name = load_skill_context(db, student)

    subj_map: dict[str, list[float]] = {}
    for r in records:
        if r.percent is not None:
            subj_map.setdefault(r.subject_name, []).append(r.percent)

    subjects = [
        {"subject": name, "average": round(sum(vals) / len(vals), 1)}
        for name, vals in sorted(subj_map.items())
    ]
    overall = round(sum(s["average"] for s in subjects) / len(subjects), 1) if subjects else 0.0

    att_total = sum(a.attended for a in attendance)
    att_cond = sum(a.conducted for a in attendance)
    att_pct = round((att_total / att_cond * 100.0), 1) if att_cond > 0 else 80.0

    activity_count = db.query(LearningActivity).filter(LearningActivity.student_id == student.id).count()
    completed_goals = db.query(StudentGoal).filter(StudentGoal.student_id == student.id, StudentGoal.status == "completed").count()
    points = calculate_student_points(db, student)

    skill_map = {s.skill_name.lower(): s.self_level for s in skills}
    if required:
        matched = sum(min(1.0, skill_map.get(req.skill_name.lower(), 0) / 4.0) for req in required)
        skill_ratio = matched / len(required)
    else:
        skill_ratio = min(1.0, len(skills) / 5.0)

    predictor = get_predictor()
    all_scores = [r.percent for r in records if r.percent is not None]
    perf_std = math.sqrt(sum((p - overall) ** 2 for p in all_scores) / len(all_scores)) if all_scores else 0.0
    risk = predictor.predict_single({
        "semester": student.semester or 1,
        "department_id": student.department_id or 1,
        "overall_percentage": overall,
        "performance_std": perf_std,
        "assessment_count": len(all_scores),
        "failing_assessments": sum(1 for p in all_scores if p < 50),
        "attendance_percentage": att_pct,
        "activity_count": activity_count,
        "completed_goals": completed_goals,
        "total_points": points,
    })

    cohort = [s for s in build_faculty_student_rankings(db) if s["department_id"] == student.department_id]
    cohort.sort(key=lambda x: x["overall_percentage"], reverse=True)
    current_rank = next((idx for idx, s in enumerate(cohort, 1) if s["student_id"] == student.id), 1)

    return {
        "overall_percentage": overall,
        "attendance_percentage": att_pct,
        "points": points,
        "activity_count": activity_count,
        "completed_goals": completed_goals,
        "department_rank": current_rank,
        "department_size": max(1, len(cohort)),
        "risk_probability": risk["risk_probability"],
        "risk_tier": risk["risk_tier"],
        "career_path": career_name or "General Engineering",
        "career_readiness": _career_readiness(overall, att_pct, skill_ratio, activity_count),
        "subjects": subjects,
        "peer_squad": _find_peer_squad(db, student, subjects),
    }


@router.post("/predict")
def predict_simulation(
    payload: SimulationRequest,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    baseline = get_baseline(student, db)
    subjects = baseline["subjects"]

    simulated_subjects = []
    for s in subjects:
        new_avg = float(payload.subject_adjustments.get(s["subject"], s["average"]))
        simulated_subjects.append({
            "subject": s["subject"],
            "baseline": s["average"],
            "simulated": round(min(100.0, max(0.0, new_avg)), 1),
        })

    projected_overall = (
        round(sum(s["simulated"] for s in simulated_subjects) / len(simulated_subjects), 1)
        if simulated_subjects
        else baseline["overall_percentage"]
    )
    projected_att = round(
        min(100.0, max(0.0, payload.target_attendance if payload.target_attendance is not None else baseline["attendance_percentage"])),
        1,
    )
    projected_activities = baseline["activity_count"] + max(0, payload.extra_weekly_sessions) * 4
    projected_goals = baseline["completed_goals"] + max(0, payload.goals_to_complete)
    projected_points = baseline["points"] + (max(0, payload.extra_weekly_sessions) * 40) + (max(0, payload.goals_to_complete) * 100)

    predictor = get_predictor()
    sim_risk = predictor.predict_single({
        "semester": student.semester or 1,
        "department_id": student.department_id or 1,
        "overall_percentage": projected_overall,
        "performance_std": 5.0,
        "assessment_count": max(1, len(simulated_subjects) * 2),
        "failing_assessments": sum(1 for s in simulated_subjects if s["simulated"] < 50),
        "attendance_percentage": projected_att,
        "activity_count": projected_activities,
        "completed_goals": projected_goals,
        "total_points": projected_points,
    })

    # Estimate projected department rank
    cohort = [s for s in build_faculty_student_rankings(db) if s["department_id"] == student.department_id and s["student_id"] != student.id]
    better_count = sum(1 for s in cohort if s["overall_percentage"] > projected_overall)
    projected_rank = better_count + 1

    skills, required, _ = load_skill_context(db, student)
    skill_map = {s.skill_name.lower(): s.self_level for s in skills}
    if required:
        matched = sum(min(1.0, skill_map.get(req.skill_name.lower(), 0) / 4.0) for req in required)
        skill_ratio = matched / len(required)
    else:
        skill_ratio = min(1.0, len(skills) / 5.0)
    projected_readiness = _career_readiness(projected_overall, projected_att, skill_ratio, projected_activities)

    return {
        "baseline": {
            "overall_percentage": baseline["overall_percentage"],
            "attendance_percentage": baseline["attendance_percentage"],
            "department_rank": baseline["department_rank"],
            "risk_probability": baseline["risk_probability"],
            "risk_tier": baseline["risk_tier"],
            "career_readiness": baseline["career_readiness"],
        },
        "projected": {
            "overall_percentage": projected_overall,
            "attendance_percentage": projected_att,
            "department_rank": projected_rank,
            "rank_delta": baseline["department_rank"] - projected_rank,
            "overall_delta": round(projected_overall - baseline["overall_percentage"], 1),
            "risk_probability": sim_risk["risk_probability"],
            "risk_tier": sim_risk["risk_tier"],
            "risk_drop": round((baseline["risk_probability"] - sim_risk["risk_probability"]) * 100, 1),
            "career_readiness": projected_readiness,
            "projected_xp": projected_points,
        },
        "subjects": simulated_subjects,
    }


@router.post("/commit-goal")
def commit_simulation_goal(
    payload: CommitSimulationRequest,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    goal = StudentGoal(
        student_id=student.id,
        title=payload.title[:200],
        description=f"Digital Twin target: reach {payload.projected_overall:.1f}% overall average.",
        status="active",
        deadline=date.today() + timedelta(days=14),
    )
    db.add(goal)
    db.flush()

    tasks = [
        f"Focus drill on {subj} (+10% target)" for subj in payload.focus_subjects[:3]
    ] or ["Complete 2 diagnostic mastery quizzes", "Review weakest lecture topics"]
    tasks.append("Maintain 85%+ class & lab attendance")
    tasks.append("Re-run Digital Twin Simulator in 7 days")

    for idx, t in enumerate(tasks, 1):
        db.add(GoalTask(goal_id=goal.id, title=t, day_index=idx))
    db.commit()
    db.refresh(goal)
    return {"created": True, "goal_id": goal.id, "title": goal.title}
