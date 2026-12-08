from collections import defaultdict
from datetime import date, timedelta

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import LearningActivity, Student, StudentGoal

router = APIRouter(prefix="/api/growth", tags=["growth"])


class ActivityCreate(BaseModel):
    activity_type: str
    title: str
    duration: int
    occurred_on: str


@router.get("")
def growth(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    rows = db.query(LearningActivity).filter(LearningActivity.student_id == student.id).all()
    by_day: dict[str, int] = defaultdict(int)
    by_type: dict[str, int] = defaultdict(int)
    for row in rows:
        by_day[row.occurred_on.isoformat()] += 1
        by_type[row.activity_type] += 1
    start = date.today() - timedelta(days=119)
    heatmap = []
    cursor = start
    while cursor <= date.today():
        key = cursor.isoformat()
        heatmap.append({"date": key, "count": by_day.get(key, 0)})
        cursor += timedelta(days=1)
    goals = db.query(StudentGoal).filter(StudentGoal.student_id == student.id).all()
    week_start = date.today() - timedelta(days=6)
    weekly = sum(1 for row in rows if row.occurred_on >= week_start)
    month_start = date.today().replace(day=1)
    monthly = sum(1 for row in rows if row.occurred_on >= month_start)
    recent_rows = sorted(rows, key=lambda r: (r.occurred_on, r.id), reverse=True)[:10]
    return {
        "heatmap": heatmap,
        "weekly_activity": weekly,
        "monthly_activity": monthly,
        "by_type": by_type,
        "completed_goals": [
            {
                "id": item.id,
                "title": item.title,
                "status": item.status,
                "completed_at": item.completed_at.isoformat() if item.completed_at else None,
            }
            for item in goals
            if item.status == "completed"
        ],
        "active_goals": len([item for item in goals if item.status == "active"]),
        "recent_activities": [
            {
                "id": item.id,
                "activity_type": item.activity_type,
                "title": item.title,
                "description": item.extra_metadata,
                "occurred_on": item.occurred_on.isoformat() if item.occurred_on else None,
            }
            for item in recent_rows
        ],
        "note": "Empty days are shown without penalty. Consistency is a description of recorded work, not a score.",
    }


@router.post("/activity")
def log_activity(
    data: ActivityCreate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    """Log a manual activity entry"""
    activity = LearningActivity(
        student_id=student.id,
        activity_type=data.activity_type,
        title=data.title,
        occurred_on=date.fromisoformat(data.occurred_on),
        extra_metadata=f"Duration: {data.duration} minutes",
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return {"success": True, "activity_id": activity.id, "message": "Activity logged successfully!"}
