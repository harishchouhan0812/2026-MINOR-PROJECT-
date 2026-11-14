from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.ai.provider import MentorService
from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import MentorMessage, Student, StudentGoal
from app.schemas import MentorChatRequest
from app.services.dashboard import student_dashboard
from app.services.insights import serialize_insight, refresh_student_insights

router = APIRouter(prefix="/api/mentor", tags=["mentor"])
mentor = MentorService()


def _safe_context(db: Session, student: Student) -> dict:
    dashboard = student_dashboard(db, student)
    insights = refresh_student_insights(db, student)
    goals = db.query(StudentGoal).filter(StudentGoal.student_id == student.id).all()
    
    # Get career path
    career_path_name = None
    if student.profile and student.profile.career_path:
        career_path_name = student.profile.career_path.name
    
    return {
        "student": {
            "first_name": (student.user.full_name.split()[0] if student.user else "Student"),
            "department": student.department.name if student.department else None,
            "semester": student.semester,
            "career_path": career_path_name,
            "career_goals": student.profile.personal_goals_text if student.profile else None,
        },
        "academic_overview": {
            "overall": dashboard["academic"]["overall"],
            "subjects": dashboard["academic"]["subjects"],
            "topics": dashboard["academic"]["topics"],
        },
        "insights": [serialize_insight(item) for item in insights],
        "goals": [{"title": item.title, "status": item.status} for item in goals],
        "career_context": {
            "path": career_path_name,
            "personalized": True if career_path_name else False,
            "instruction": f"Student is focused on: {career_path_name}. Prioritize advice for this career path." if career_path_name else "No specific career path set.",
        },
        "rules": [
            "Do not invent additional marks.",
            "If evidence is thin, say so.",
            "Private reflections and other students are out of scope.",
            f"IMPORTANT: If career path is set, focus ONLY on relevant subjects for {career_path_name}." if career_path_name else "",
        ],
    }


@router.get("/status")
def status():
    return mentor.status()


@router.get("/history")
def history(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    rows = (
        db.query(MentorMessage)
        .filter(MentorMessage.student_id == student.id)
        .order_by(MentorMessage.created_at.asc())
        .all()
    )
    return [
        {
            "id": item.id,
            "role": item.role,
            "content": item.content,
            "created_at": item.created_at.isoformat() if item.created_at else None,
        }
        for item in rows
    ]


@router.post("/chat")
def chat(payload: MentorChatRequest, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    db.add(MentorMessage(student_id=student.id, role="user", content=payload.message))
    result = mentor.reply(payload.message, _safe_context(db, student))
    db.add(MentorMessage(student_id=student.id, role="assistant", content=result["content"]))
    db.commit()
    return result
