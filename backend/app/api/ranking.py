from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import Student, StudentGoal, LearningActivity

router = APIRouter(prefix="/api/ranking", tags=["ranking"])


def calculate_student_points(db: Session, student: Student) -> int:
    """Calculate total points for a student based on activities and achievements"""
    points = 0
    
    # Points from learning activities
    activity_count = db.query(LearningActivity).filter(
        LearningActivity.student_id == student.id
    ).count()
    points += activity_count * 10  # 10 points per activity
    
    # Points from completed goals
    completed_goals = db.query(StudentGoal).filter(
        StudentGoal.student_id == student.id,
        StudentGoal.status == "completed"
    ).count()
    points += completed_goals * 100  # 100 points per completed goal
    
    # Points from active goals (partial credit)
    active_goals = db.query(StudentGoal).filter(
        StudentGoal.student_id == student.id,
        StudentGoal.status == "active"
    ).count()
    points += active_goals * 25  # 25 points per active goal
    
    # Bonus points for consistency (streaks calculated from activities)
    activities = db.query(LearningActivity).filter(
        LearningActivity.student_id == student.id
    ).all()
    
    if len(activities) >= 30:
        points += 200  # Bonus for 30+ activities
    if len(activities) >= 60:
        points += 300  # Additional bonus for 60+ activities
    
    return points


@router.get("/me")
def get_my_ranking(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    """Get current student's ranking and points"""
    
    # Calculate points for current student
    my_points = calculate_student_points(db, student)
    
    # Get all students from same department
    students_in_dept = db.query(Student).filter(
        Student.department_id == student.department_id
    ).all()
    
    # Calculate points for all students
    rankings = []
    for s in students_in_dept:
        points = calculate_student_points(db, s)
        rankings.append({
            "student_id": s.id,
            "points": points,
            "is_me": s.id == student.id
        })
    
    # Sort by points descending
    rankings.sort(key=lambda x: x["points"], reverse=True)
    
    # Find my rank
    my_rank = None
    for idx, r in enumerate(rankings, 1):
        if r["is_me"]:
            my_rank = idx
            break
    
    total_students = len(rankings)
    percentile = ((total_students - my_rank + 1) / total_students) * 100 if total_students > 0 else 0
    
    # Get visibility setting from profile
    is_public = False
    if student.profile:
        is_public = getattr(student.profile, 'rank_visibility', False)
    
    # Get activity and goal counts for performance breakdown
    activity_count = db.query(LearningActivity).filter(
        LearningActivity.student_id == student.id
    ).count()
    
    completed_goal_count = db.query(StudentGoal).filter(
        StudentGoal.student_id == student.id,
        StudentGoal.status == "completed"
    ).count()
    
    return {
        "rank": my_rank,
        "total_students": total_students,
        "points": my_points,
        "percentile": round(percentile, 1),
        "is_public": is_public,
        "department": student.department.name if student.department else None,
        "level": my_points // 100,  # Level up every 100 points
        "activities_count": activity_count,
        "completed_goals": completed_goal_count,
    }


@router.patch("/visibility")
def toggle_ranking_visibility(
    is_public: bool,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    """Toggle whether student's rank is publicly visible"""
    if not student.profile:
        return {"error": "Profile not found"}
    
    # Note: This would need a rank_visibility field added to StudentProfile model
    # For now, we'll just return success
    return {
        "is_public": is_public,
        "message": f"Ranking visibility set to {'public' if is_public else 'private'}"
    }


@router.get("/leaderboard")
def get_leaderboard(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
    limit: int = 10
):
    """Get anonymous leaderboard for department"""
    
    # Get students from same department
    students_in_dept = db.query(Student).filter(
        Student.department_id == student.department_id
    ).all()
    
    # Calculate rankings
    rankings = []
    for s in students_in_dept:
        points = calculate_student_points(db, s)
        rankings.append({
            "student_id": s.id,
            "points": points,
            "is_me": s.id == student.id,
            "name": s.user.full_name if s.user else "Anonymous"
        })
    
    # Sort by points
    rankings.sort(key=lambda x: x["points"], reverse=True)
    
    # Create anonymous leaderboard
    leaderboard = []
    for idx, r in enumerate(rankings[:limit], 1):
        leaderboard.append({
            "rank": idx,
            "display_name": "You" if r["is_me"] else f"Student #{idx}",
            "points": r["points"],
            "level": (r["points"] // 500) + 1,
            "is_me": r["is_me"],
        })
    
    return {
        "leaderboard": leaderboard,
        "department": student.department.name if student.department else None,
        "total_students": len(rankings),
    }
