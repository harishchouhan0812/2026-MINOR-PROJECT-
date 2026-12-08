from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_student, get_current_user, require_roles
from app.database.session import get_db
from app.models import CareerPath, Enrollment, Student, StudentProfile, StudentSkill, Subject, User
from app.schemas import ProfileUpdateRequest

router = APIRouter(prefix="/api/students", tags=["students"])


def serialize_student(db: Session, student: Student) -> dict:
    profile = student.profile
    enrollments = (
        db.query(Subject)
        .join(Enrollment, Enrollment.subject_id == Subject.id)
        .filter(Enrollment.student_id == student.id)
        .all()
    )
    skills = db.query(StudentSkill).filter(StudentSkill.student_id == student.id).all()
    return {
        "id": student.id,
        "student_code": student.student_code,
        "full_name": student.user.full_name if student.user else None,
        "email": student.user.email if student.user else None,
        "department_id": student.department_id,
        "department": student.department.name if student.department else None,
        "semester": student.semester,
        "bio": profile.bio if profile else None,
        "personal_goals_text": profile.personal_goals_text if profile else None,
        "career_path_id": profile.career_path_id if profile else None,
        "career_path": profile.career_path.name if profile and profile.career_path else None,
        "profile_picture_url": profile.profile_picture_url if profile else None,
        "subjects": [{"id": item.id, "code": item.code, "name": item.name} for item in enrollments],
        "skills": [
            {
                "skill_name": item.skill_name,
                "self_level": item.self_level,
                "is_self_reported": item.is_self_reported,
            }
            for item in skills
        ],
    }


@router.get("/me")
def read_me(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return serialize_student(db, student)


@router.put("/me")
def update_me(
    payload: ProfileUpdateRequest,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    profile = student.profile
    if profile is None:
        profile = StudentProfile(student_id=student.id)
        db.add(profile)
        db.flush()
    if payload.bio is not None:
        profile.bio = payload.bio
    if payload.personal_goals_text is not None:
        profile.personal_goals_text = payload.personal_goals_text
    if payload.career_path_id is not None:
        if payload.career_path_id and db.query(CareerPath).filter(CareerPath.id == payload.career_path_id).one_or_none() is None:
            raise HTTPException(status_code=400, detail="Unknown career path")
        profile.career_path_id = payload.career_path_id
    if payload.semester is not None:
        student.semester = payload.semester
    if payload.skills is not None:
        db.query(StudentSkill).filter(StudentSkill.student_id == student.id).delete()
        for skill in payload.skills:
            name = str(skill.get("skill_name", "")).strip()
            level = int(skill.get("self_level", 1))
            if not name:
                continue
            db.add(
                StudentSkill(
                    student_id=student.id,
                    skill_name=name,
                    self_level=max(1, min(level, 5)),
                    is_self_reported=True,
                )
            )
    db.commit()
    db.refresh(student)
    return serialize_student(db, student)


@router.get("/{student_id}")
def read_student(
    student_id: int,
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
    db: Session = Depends(get_db),
):
    student = db.query(Student).filter(Student.id == student_id).one_or_none()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    data = serialize_student(db, student)
    data.pop("bio", None)
    data.pop("personal_goals_text", None)
    return data
