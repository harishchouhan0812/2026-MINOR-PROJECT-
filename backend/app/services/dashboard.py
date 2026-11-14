from __future__ import annotations

from statistics import mean

from sqlalchemy.orm import Session

from app.models import DiagnosticAttempt, Enrollment, Student, StudentGoal, Subject
from app.services.academic import load_assessment_records, load_attendance_records, load_topic_records
from app.services.insights import refresh_student_insights, serialize_insight


def student_dashboard(db: Session, student: Student) -> dict:
    records = load_assessment_records(db, student.id)
    topics = load_topic_records(db, student.id)
    attendance = load_attendance_records(db, student.id)
    insights = refresh_student_insights(db, student)

    subject_map: dict[int, dict] = {}
    for record in records:
        percent = record.percent
        if percent is None:
            continue
        bucket = subject_map.setdefault(
            record.subject_id,
            {
                "subject_id": record.subject_id,
                "subject": record.subject_name,
                "percents": [],
                "theory": [],
                "practical": [],
            },
        )
        bucket["percents"].append(percent)
        if record.assessment_type == "theory":
            bucket["theory"].append(percent)
        elif record.assessment_type == "practical":
            bucket["practical"].append(percent)

    subjects = [
        {
            "subject_id": item["subject_id"],
            "subject": item["subject"],
            "average": round(mean(item["percents"]), 1),
            "assessment_count": len(item["percents"]),
            "theory_average": round(mean(item["theory"]), 1) if item["theory"] else None,
            "practical_average": round(mean(item["practical"]), 1) if item["practical"] else None,
        }
        for item in subject_map.values()
    ]
    overall = round(mean(item["average"] for item in subjects), 1) if subjects else None

    trend = [
        {
            "assessment": record.name,
            "subject": record.subject_name,
            "percent": record.percent,
            "type": record.assessment_type,
            "date": record.scheduled_at,
        }
        for record in sorted(records, key=lambda item: (item.scheduled_at or "", item.assessment_id))
        if record.percent is not None
    ]

    topic_chart = [
        {
            "topic": item.topic_name,
            "subject": item.subject_name,
            "percent": item.score_percent,
            "source": item.source,
        }
        for item in topics
    ]
    attendance_chart = [
        {
            "subject": item.subject_name,
            "percent": item.percent,
            "attended": item.attended,
            "conducted": item.conducted,
        }
        for item in attendance
        if item.percent is not None
    ]

    goals = db.query(StudentGoal).filter(StudentGoal.student_id == student.id).all()
    diagnostics = db.query(DiagnosticAttempt).filter(DiagnosticAttempt.student_id == student.id).count()
    enrollments = (
        db.query(Enrollment, Subject)
        .join(Subject, Subject.id == Enrollment.subject_id)
        .filter(Enrollment.student_id == student.id)
        .all()
    )

    improving = [item for item in insights if item.category == "performance_decline" and item.status == "resolved"]
    attention = [item for item in insights if item.status in {"new", "reviewed", "in_progress"}]

    return {
        "student": {
            "id": student.id,
            "student_code": student.student_code,
            "name": student.user.full_name if student.user else None,
            "email": student.user.email if student.user else None,
            "department": student.department.name if student.department else None,
            "semester": student.semester,
            "subjects": [subject.name for _, subject in enrollments],
        },
        "academic": {
            "overall": overall,
            "subjects": subjects,
            "recent": list(reversed(trend[-6:])),
            "trend": trend,
            "theory_practical": [
                {
                    "subject": item["subject"],
                    "theory": item["theory_average"],
                    "practical": item["practical_average"],
                }
                for item in subjects
                if item["theory_average"] is not None or item["practical_average"] is not None
            ],
            "topics": topic_chart,
            "attendance": attendance_chart,
        },
        "intelligence": {
            "insight_count": len(insights),
            "areas_improving": len(improving),
            "areas_attention": len(attention),
            "diagnostic_attempts": diagnostics,
            "active_goals": len([g for g in goals if g.status == "active"]),
        },
        "insights": [serialize_insight(item) for item in insights[:6]],
        "empty_reasons": _empty_reasons(overall, subjects, attendance_chart, topic_chart),
    }


def _empty_reasons(overall, subjects, attendance, topics) -> list[str]:
    reasons = []
    if overall is None:
        reasons.append("No comparable assessment records are available yet.")
    if not attendance:
        reasons.append("Attendance summaries have not been imported for this student.")
    if not topics:
        reasons.append("No topic-mapped scores are available yet.")
    if len(subjects) < 2:
        reasons.append("Relative subject comparisons need at least two subjects with two or more assessments.")
    return reasons
