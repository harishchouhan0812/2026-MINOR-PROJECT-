from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import GoalTask, LearningActivity, Student, StudentGoal
from app.schemas import GoalCreateRequest, GoalUpdateRequest

router = APIRouter(prefix="/api/goals", tags=["goals"])


def serialize_goal(goal: StudentGoal) -> dict:
    tasks = sorted(goal.tasks, key=lambda item: item.day_index)
    complete = sum(1 for item in tasks if item.is_complete)
    return {
        "id": goal.id,
        "title": goal.title,
        "description": goal.description,
        "status": goal.status,
        "deadline": goal.deadline.isoformat() if goal.deadline else None,
        "completed_at": goal.completed_at.isoformat() if goal.completed_at else None,
        "insight_id": goal.insight_id,
        "progress": round((complete / len(tasks)) * 100, 1) if tasks else 0,
        "tasks": [
            {
                "id": item.id,
                "title": item.title,
                "day_index": item.day_index,
                "is_complete": item.is_complete,
                "completed_at": item.completed_at.isoformat() if item.completed_at else None,
            }
            for item in tasks
        ],
    }


@router.get("")
def list_goals(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    rows = db.query(StudentGoal).filter(StudentGoal.student_id == student.id).order_by(StudentGoal.id.desc()).all()
    return [serialize_goal(item) for item in rows]


@router.post("")
def create_goal(payload: GoalCreateRequest, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    deadline = datetime.fromisoformat(payload.deadline).date() if payload.deadline else None
    goal = StudentGoal(
        student_id=student.id,
        title=payload.title,
        description=payload.description,
        insight_id=payload.insight_id,
        status="active",
        deadline=deadline,
    )
    db.add(goal)
    db.flush()
    for index, title in enumerate(payload.tasks or [], start=1):
        db.add(GoalTask(goal_id=goal.id, title=title, day_index=index))
    db.commit()
    db.refresh(goal)
    return serialize_goal(goal)


@router.put("/{goal_id}")
def update_goal(
    goal_id: int,
    payload: GoalUpdateRequest,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    goal = db.query(StudentGoal).filter(StudentGoal.id == goal_id, StudentGoal.student_id == student.id).one_or_none()
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    if payload.title is not None:
        goal.title = payload.title
    if payload.description is not None:
        goal.description = payload.description
    if payload.status is not None:
        goal.status = payload.status
    if payload.deadline is not None:
        goal.deadline = datetime.fromisoformat(payload.deadline).date() if payload.deadline else None
    db.commit()
    return serialize_goal(goal)


@router.patch("/{goal_id}/complete")
def complete_goal(goal_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    goal = db.query(StudentGoal).filter(StudentGoal.id == goal_id, StudentGoal.student_id == student.id).one_or_none()
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    goal.status = "completed"
    goal.completed_at = datetime.now(timezone.utc)
    for task in goal.tasks:
        if not task.is_complete:
            task.is_complete = True
            task.completed_at = date.today()
    db.commit()
    return serialize_goal(goal)


@router.patch("/{goal_id}/tasks/{task_id}")
def toggle_task(
    goal_id: int,
    task_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    goal = db.query(StudentGoal).filter(StudentGoal.id == goal_id, StudentGoal.student_id == student.id).one_or_none()
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    task = db.query(GoalTask).filter(GoalTask.id == task_id, GoalTask.goal_id == goal.id).one_or_none()
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    task.is_complete = not task.is_complete
    task.completed_at = date.today() if task.is_complete else None
    if task.is_complete:
        db.add(
            LearningActivity(
                student_id=student.id,
                activity_type="goal_task",
                title=task.title,
                occurred_on=date.today(),
            )
        )
    db.commit()
    return serialize_goal(goal)


@router.delete("/{goal_id}")
def delete_goal(goal_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    """Delete a goal and all its associated tasks."""
    goal = db.query(StudentGoal).filter(StudentGoal.id == goal_id, StudentGoal.student_id == student.id).one_or_none()
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    # Delete all tasks first (cascade should handle this, but explicit is better)
    db.query(GoalTask).filter(GoalTask.goal_id == goal.id).delete()
    
    # Delete the goal
    db.delete(goal)
    db.commit()
    
    return {"success": True, "message": "Goal deleted successfully"}
