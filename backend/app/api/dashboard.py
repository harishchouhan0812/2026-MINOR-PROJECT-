from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_current_student, require_roles
from app.database.session import get_db
from app.models import Student, User
from app.services.academic import load_assessment_records, load_topic_records
from app.services.dashboard import student_dashboard
from app.services.institution import institution_dashboard

router = APIRouter(prefix="/api", tags=["dashboard"])


@router.get("/dashboard/student")
def dashboard_student(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return student_dashboard(db, student)


@router.get("/dashboard/institution")
def dashboard_institution(
    department_id: int | None = Query(default=None),
    semester: int | None = Query(default=None),
    subject_id: int | None = Query(default=None),
    academic_session: str | None = Query(default=None),
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
    db: Session = Depends(get_db),
):
    return institution_dashboard(db, department_id, semester, subject_id, academic_session)


@router.get("/analytics/subjects")
def analytics_subjects(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return student_dashboard(db, student)["academic"]["subjects"]


@router.get("/analytics/performance-trend")
def analytics_trend(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    records = load_assessment_records(db, student.id)
    return [
        {
            "assessment": item.name,
            "subject": item.subject_name,
            "percent": item.percent,
            "date": item.scheduled_at,
            "type": item.assessment_type,
        }
        for item in sorted(records, key=lambda row: (row.scheduled_at or "", row.assessment_id))
        if item.percent is not None
    ]


@router.get("/analytics/theory-practical")
def analytics_theory(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return student_dashboard(db, student)["academic"]["theory_practical"]


@router.get("/analytics/topics")
def analytics_topics(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return [
        {
            "topic": item.topic_name,
            "subject": item.subject_name,
            "percent": item.score_percent,
            "source": item.source,
        }
        for item in load_topic_records(db, student.id)
    ]
