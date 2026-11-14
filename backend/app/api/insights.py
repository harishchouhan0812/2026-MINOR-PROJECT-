from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import DetectedInsight, Student
from app.schemas import InsightChallengeRequest, InsightStatusRequest
from app.services.insights import refresh_student_insights, serialize_insight

router = APIRouter(prefix="/api/insights", tags=["insights"])
ALLOWED_STATUS = {"new", "reviewed", "in_progress", "resolved", "challenged"}


def _owned(db: Session, student: Student, insight_id: int) -> DetectedInsight:
    row = (
        db.query(DetectedInsight)
        .filter(DetectedInsight.id == insight_id, DetectedInsight.student_id == student.id)
        .one_or_none()
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Insight not found")
    return row


@router.get("")
def list_insights(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    rows = refresh_student_insights(db, student)
    return [serialize_insight(item) for item in rows]


@router.get("/{insight_id}")
def get_insight(insight_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return serialize_insight(_owned(db, student, insight_id))


@router.post("/{insight_id}/challenge")
def challenge_insight(
    insight_id: int,
    payload: InsightChallengeRequest,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    row = _owned(db, student, insight_id)
    row.status = "challenged"
    row.challenge_reason = payload.reason
    db.commit()
    return serialize_insight(row)


@router.patch("/{insight_id}/status")
def update_status(
    insight_id: int,
    payload: InsightStatusRequest,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    if payload.status not in ALLOWED_STATUS:
        raise HTTPException(status_code=400, detail="Invalid status")
    row = _owned(db, student, insight_id)
    row.status = payload.status
    db.commit()
    return serialize_insight(row)
