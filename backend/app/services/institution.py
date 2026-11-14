from __future__ import annotations

from statistics import mean

from sqlalchemy.orm import Session

from app.analytics.engine import AssessmentRecord
from app.models import Assessment, AssessmentResult, Department, DiagnosticAttempt, Student, Subject


MIN_GROUP = 3


def institution_dashboard(db: Session, department_id: int | None = None, semester: int | None = None, subject_id: int | None = None, session: str | None = None) -> dict:
    student_q = db.query(Student)
    if department_id:
        student_q = student_q.filter(Student.department_id == department_id)
    if semester:
        student_q = student_q.filter(Student.semester == semester)
    students = student_q.all()
    student_ids = [item.id for item in students]

    departments = db.query(Department).all()
    dept_counts = []
    for dept in departments:
        count = db.query(Student).filter(Student.department_id == dept.id).count()
        dept_counts.append({"department": dept.name, "count": count})

    result_q = (
        db.query(AssessmentResult, Assessment, Subject)
        .join(Assessment, Assessment.id == AssessmentResult.assessment_id)
        .join(Subject, Subject.id == Assessment.subject_id)
    )
    if student_ids:
        result_q = result_q.filter(AssessmentResult.student_id.in_(student_ids))
    else:
        result_q = result_q.filter(AssessmentResult.student_id == -1)
    if subject_id:
        result_q = result_q.filter(Assessment.subject_id == subject_id)
    if session:
        result_q = result_q.filter(Assessment.academic_session == session)

    rows = result_q.all()
    by_subject: dict[int, list[float]] = {}
    names: dict[int, str] = {}
    by_assessment: dict[str, list[float]] = {}
    for result, assessment, subject in rows:
        record = AssessmentRecord(
            assessment_id=assessment.id,
            subject_id=subject.id,
            subject_name=subject.name,
            name=assessment.name,
            assessment_type=assessment.assessment_type,
            max_marks=assessment.max_marks,
            marks_obtained=result.marks_obtained,
            scheduled_at=assessment.scheduled_at.isoformat() if assessment.scheduled_at else None,
        )
        percent = record.percent
        if percent is None:
            continue
        by_subject.setdefault(subject.id, []).append(percent)
        names[subject.id] = subject.name
        label = f"{assessment.scheduled_at.isoformat() if assessment.scheduled_at else ''} {assessment.name}".strip()
        by_assessment.setdefault(label, []).append(percent)

    subject_performance = []
    for sid, percents in by_subject.items():
        if len(percents) < MIN_GROUP:
            continue
        subject_performance.append(
            {
                "subject": names[sid],
                "average": round(mean(percents), 1),
                "n": len(percents),
            }
        )

    trends = [
        {"assessment": name, "average": round(mean(values), 1), "n": len(values)}
        for name, values in by_assessment.items()
        if len(values) >= MIN_GROUP
    ]
    trends.sort(key=lambda item: item["assessment"])

    diagnostic_n = db.query(DiagnosticAttempt).count()
    return {
        "total_students": db.query(Student).count(),
        "filtered_students": len(students),
        "departments": dept_counts,
        "subject_performance": subject_performance,
        "assessment_trends": trends,
        "diagnostic_participation": diagnostic_n,
        "suppressed_small_groups": True,
        "minimum_group_size": MIN_GROUP,
        "note": "Individual mentor conversations and private reflections are excluded from institutional views.",
    }
