from collections import defaultdict
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.ranking import build_faculty_student_rankings
from app.core.deps import require_roles
from app.database.session import get_db
from app.models import (
    DiagnosticAttempt,
    FacultyIntervention,
    Student,
    Subject,
    User,
)
from app.services.academic import load_assessment_records, load_attendance_records, load_topic_records
from app.services.audit import write_audit
from ml_service.predict import get_predictor

router = APIRouter(prefix="/api/faculty", tags=["faculty"])

INTERVENTION_PLAYBOOKS = [
    {
        "type": "1on1_advising",
        "title": "1:1 Academic Advising Sprint",
        "priority": "high",
        "description": "Schedule a focused 20-minute review of weak subjects and build a 2-week recovery plan.",
        "default_action_plan": "1. Audit missed midterm/quiz concepts\n2. Lock 2 weekly office-hour check-ins\n3. Assign 1 diagnostic refresher",
    },
    {
        "type": "attendance_recovery",
        "title": "Attendance Recovery Protocol",
        "priority": "critical",
        "description": "Address absenteeism before institutional 75% eligibility thresholds are breached.",
        "default_action_plan": "1. Send structured attendance alert & schedule check-in\n2. Identify schedule or lab conflicts\n3. Monitor 14-day attendance compliance",
    },
    {
        "type": "diagnostic_refresher",
        "title": "Targeted Topic Diagnostic Refresher",
        "priority": "moderate",
        "description": "Bridge theory vs. practical gaps through topic-level diagnostics and lab drills.",
        "default_action_plan": "1. Complete diagnostic quiz on lowest-scoring topic\n2. Pair theory notes with 3 practical exercises\n3. Re-evaluate after 7 days",
    },
    {
        "type": "peer_squad_match",
        "title": "Complementary Peer Study Squad",
        "priority": "moderate",
        "description": "Match student into a peer mentoring pod with complementary subject strengths.",
        "default_action_plan": "1. Pair with peer mentor in same department\n2. Run 2x45min collaborative problem sessions\n3. Log progress in Growth timeline",
    },
]


class InterventionCreate(BaseModel):
    student_id: int
    playbook_type: str = "1on1_advising"
    title: str = Field(min_length=3, max_length=200)
    priority: str = "high"
    notes: str | None = None
    action_plan: str | None = None


class InterventionUpdate(BaseModel):
    status: str | None = None
    notes: str | None = None
    action_plan: str | None = None


@router.get("/student-rankings")
def get_student_rankings(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
):
    """Get all students with ML risk predictions and rankings for the faculty dashboard."""
    return build_faculty_student_rankings(db)


@router.get("/playbooks")
def get_playbooks(
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
):
    return INTERVENTION_PLAYBOOKS


@router.get("/overview")
def faculty_overview(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
):
    students = build_faculty_student_rankings(db)
    total = len(students)
    predictor = get_predictor()

    if total == 0:
        return {
            "kpis": {
                "total_students": 0,
                "avg_performance": 0.0,
                "avg_attendance": 0.0,
                "pass_rate": 0,
                "top_performers": 0,
                "at_risk_count": 0,
                "critical_count": 0,
                "high_count": 0,
                "moderate_count": 0,
                "low_count": 0,
            },
            "risk_distribution": [],
            "department_breakdown": [],
            "semester_breakdown": [],
            "ml_engine": {
                "method": "ml" if predictor.model else "rule-based",
                "model_name": predictor.metadata.get("model_name", "Heuristic Risk Engine"),
                "f1_score": predictor.metadata.get("f1_score", 0.0),
                "features_count": len(predictor.feature_names or []),
            },
            "intervention_efficacy": {
                "total_interventions": 0,
                "active_count": 0,
                "resolved_count": 0,
                "avg_recovery_delta": 0.0,
                "improved_count": 0,
            },
        }

    avg_perf = round(sum(s["overall_percentage"] for s in students) / total, 1)
    avg_att = round(sum(s["attendance_percentage"] for s in students) / total, 1)
    top_performers = sum(1 for s in students if s["overall_percentage"] >= 85)
    at_risk_count = sum(1 for s in students if s["at_risk"])
    pass_rate = round(((total - at_risk_count) / total) * 100)

    tier_counts = defaultdict(int)
    for s in students:
        tier_counts[s["risk_tier"]] += 1

    dept_groups: dict[str, list[dict]] = defaultdict(list)
    sem_groups: dict[int, list[dict]] = defaultdict(list)
    for s in students:
        dept_groups[s["department_name"]].append(s)
        sem_groups[s["semester"] or 1].append(s)

    department_breakdown = []
    for dept_name, group in sorted(dept_groups.items()):
        n = len(group)
        department_breakdown.append({
            "department": dept_name,
            "students": n,
            "avg_performance": round(sum(x["overall_percentage"] for x in group) / n, 1),
            "avg_attendance": round(sum(x["attendance_percentage"] for x in group) / n, 1),
            "at_risk_count": sum(1 for x in group if x["at_risk"]),
        })

    semester_breakdown = []
    for sem, group in sorted(sem_groups.items()):
        n = len(group)
        semester_breakdown.append({
            "semester": f"Sem {sem}",
            "students": n,
            "avg_performance": round(sum(x["overall_percentage"] for x in group) / n, 1),
            "avg_attendance": round(sum(x["attendance_percentage"] for x in group) / n, 1),
            "at_risk_count": sum(1 for x in group if x["at_risk"]),
        })

    # Intervention Efficacy Calculation
    student_perf_map = {s["student_id"]: s["overall_percentage"] for s in students}
    ivs = db.query(FacultyIntervention).all()
    deltas = []
    improved = 0
    for iv in ivs:
        current_pct = student_perf_map.get(iv.student_id, iv.baseline_percentage)
        delta = current_pct - iv.baseline_percentage
        deltas.append(delta)
        if delta > 0 or iv.status == "resolved":
            improved += 1

    return {
        "kpis": {
            "total_students": total,
            "avg_performance": avg_perf,
            "avg_attendance": avg_att,
            "pass_rate": pass_rate,
            "top_performers": top_performers,
            "at_risk_count": at_risk_count,
            "critical_count": tier_counts["critical"],
            "high_count": tier_counts["high"],
            "moderate_count": tier_counts["moderate"],
            "low_count": tier_counts["low"],
        },
        "risk_distribution": [
            {"tier": "Critical", "count": tier_counts["critical"], "color": "#ef4444"},
            {"tier": "High Risk", "count": tier_counts["high"], "color": "#f97316"},
            {"tier": "Moderate", "count": tier_counts["moderate"], "color": "#f59e0b"},
            {"tier": "Healthy", "count": tier_counts["low"], "color": "#10b981"},
        ],
        "department_breakdown": department_breakdown,
        "semester_breakdown": semester_breakdown,
        "ml_engine": {
            "method": "ml" if predictor.model else "rule-based",
            "model_name": predictor.metadata.get("model_name", "Heuristic Risk Engine"),
            "f1_score": round(predictor.metadata.get("f1_score", 0.0), 3),
            "features_count": len(predictor.feature_names or []),
        },
        "intervention_efficacy": {
            "total_interventions": len(ivs),
            "active_count": sum(1 for iv in ivs if iv.status in {"open", "in_progress"}),
            "resolved_count": sum(1 for iv in ivs if iv.status == "resolved"),
            "avg_recovery_delta": round(sum(deltas) / len(deltas), 1) if deltas else 0.0,
            "improved_count": improved,
        },
    }


@router.get("/students/{student_id}/telemetry")
def student_telemetry(
    student_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
):
    """Privacy-safe Student 360 view for faculty (excludes private reflections and AI chat)."""
    student = db.query(Student).filter(Student.id == student_id).one_or_none()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    all_rankings = build_faculty_student_rankings(db)
    summary = next((s for s in all_rankings if s["student_id"] == student_id), None)

    assessments = load_assessment_records(db, student.id)
    topics = load_topic_records(db, student.id)
    attendance = load_attendance_records(db, student.id)

    subj_buckets: dict[str, dict] = {}
    for r in assessments:
        if r.percent is None:
            continue
        b = subj_buckets.setdefault(r.subject_name, {"subject": r.subject_name, "scores": [], "theory": [], "practical": []})
        b["scores"].append(r.percent)
        if r.assessment_type == "theory":
            b["theory"].append(r.percent)
        elif r.assessment_type == "practical":
            b["practical"].append(r.percent)

    subject_breakdown = [
        {
            "subject": name,
            "average": round(sum(b["scores"]) / len(b["scores"]), 1),
            "theory": round(sum(b["theory"]) / len(b["theory"]), 1) if b["theory"] else None,
            "practical": round(sum(b["practical"]) / len(b["practical"]), 1) if b["practical"] else None,
        }
        for name, b in subj_buckets.items()
    ]

    topic_breakdown = sorted(
        [{"topic": t.topic_name, "subject": t.subject_name, "score_percent": t.score_percent} for t in topics],
        key=lambda x: x["score_percent"],
    )[:8]

    attendance_breakdown = [
        {"subject": a.subject_name, "percent": a.percent, "attended": a.attended, "conducted": a.conducted}
        for a in attendance
    ]

    attempts = (
        db.query(DiagnosticAttempt)
        .filter(DiagnosticAttempt.student_id == student.id, DiagnosticAttempt.submitted_at.is_not(None))
        .order_by(DiagnosticAttempt.submitted_at.desc())
        .limit(5)
        .all()
    )
    subject_names = {s.id: s.name for s in db.query(Subject).all()}

    ivs = (
        db.query(FacultyIntervention)
        .filter(FacultyIntervention.student_id == student.id)
        .order_by(FacultyIntervention.created_at.desc())
        .all()
    )

    return {
        "summary": summary,
        "subjects": subject_breakdown,
        "weakest_topics": topic_breakdown,
        "attendance": attendance_breakdown,
        "recent_diagnostics": [
            {
                "id": a.id,
                "subject": subject_names.get(a.subject_id, "Subject"),
                "score_percent": a.score_percent,
                "submitted_at": a.submitted_at.isoformat() if a.submitted_at else None,
            }
            for a in attempts
        ],
        "interventions": [
            {
                "id": iv.id,
                "playbook_type": iv.playbook_type,
                "title": iv.title,
                "priority": iv.priority,
                "status": iv.status,
                "notes": iv.notes,
                "action_plan": iv.action_plan,
                "baseline_percentage": iv.baseline_percentage,
                "created_at": iv.created_at.isoformat() if iv.created_at else None,
                "resolved_at": iv.resolved_at.isoformat() if iv.resolved_at else None,
            }
            for iv in ivs
        ],
        "privacy_note": "Private student reflections and personal AI mentor logs are strictly excluded.",
    }


@router.get("/interventions")
def list_interventions(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
):
    students = {s["student_id"]: s for s in build_faculty_student_rankings(db)}
    rows = db.query(FacultyIntervention).order_by(FacultyIntervention.created_at.desc()).all()
    result = []
    for iv in rows:
        stu = students.get(iv.student_id, {})
        current_pct = stu.get("overall_percentage", iv.baseline_percentage)
        result.append({
            "id": iv.id,
            "student_id": iv.student_id,
            "student_name": stu.get("student_name", "Unknown"),
            "student_code": stu.get("student_code", ""),
            "department_name": stu.get("department_name", ""),
            "semester": stu.get("semester", 1),
            "playbook_type": iv.playbook_type,
            "title": iv.title,
            "priority": iv.priority,
            "notes": iv.notes,
            "action_plan": iv.action_plan,
            "baseline_percentage": iv.baseline_percentage,
            "current_percentage": current_pct,
            "recovery_delta": round(current_pct - iv.baseline_percentage, 1),
            "status": iv.status,
            "created_at": iv.created_at.isoformat() if iv.created_at else None,
            "resolved_at": iv.resolved_at.isoformat() if iv.resolved_at else None,
        })
    return result


@router.post("/interventions")
def create_intervention(
    payload: InterventionCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
):
    student = db.query(Student).filter(Student.id == payload.student_id).one_or_none()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    rankings = build_faculty_student_rankings(db)
    stu_row = next((s for s in rankings if s["student_id"] == payload.student_id), None)
    baseline = float(stu_row["overall_percentage"]) if stu_row else 0.0

    iv = FacultyIntervention(
        student_id=payload.student_id,
        faculty_user_id=user.id,
        playbook_type=payload.playbook_type,
        title=payload.title,
        priority=payload.priority,
        notes=payload.notes,
        action_plan=payload.action_plan,
        baseline_percentage=baseline,
        status="open",
    )
    db.add(iv)
    write_audit(db, user.id, "create_intervention", "student", f"Created {payload.playbook_type} for student {student.student_code}")
    db.commit()
    db.refresh(iv)

    return {
        "id": iv.id,
        "student_id": iv.student_id,
        "title": iv.title,
        "status": iv.status,
        "baseline_percentage": iv.baseline_percentage,
        "created_at": iv.created_at.isoformat() if iv.created_at else None,
    }


@router.patch("/interventions/{intervention_id}")
def update_intervention(
    intervention_id: int,
    payload: InterventionUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
):
    iv = db.query(FacultyIntervention).filter(FacultyIntervention.id == intervention_id).one_or_none()
    if iv is None:
        raise HTTPException(status_code=404, detail="Intervention not found")

    if payload.status is not None:
        if payload.status not in {"open", "in_progress", "resolved"}:
            raise HTTPException(status_code=400, detail="Invalid intervention status")
        iv.status = payload.status
        iv.resolved_at = datetime.now(timezone.utc) if payload.status == "resolved" else None
    if payload.notes is not None:
        iv.notes = payload.notes
    if payload.action_plan is not None:
        iv.action_plan = payload.action_plan

    write_audit(db, user.id, "update_intervention", "intervention", f"Intervention #{iv.id} -> {iv.status}")
    db.commit()
    db.refresh(iv)
    return {
        "id": iv.id,
        "status": iv.status,
        "notes": iv.notes,
        "action_plan": iv.action_plan,
        "resolved_at": iv.resolved_at.isoformat() if iv.resolved_at else None,
    }
