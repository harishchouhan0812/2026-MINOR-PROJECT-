from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.database.session import get_db
from app.models import Role, Student, StudentProfile, User
from app.schemas import LoginRequest, RegisterRequest

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _user_payload(user: User) -> dict:
    student = user.student
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role.name,
        "student_id": student.id if student else None,
    }


@router.post("/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email.lower()).one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(Student).filter(Student.student_code == payload.student_code).one_or_none():
        raise HTTPException(status_code=400, detail="Student ID already exists")
    role = db.query(Role).filter(Role.name == "student").one()
    user = User(
        email=payload.email.lower(),
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role_id=role.id,
        is_active=True,
    )
    db.add(user)
    db.flush()
    student = Student(
        user_id=user.id,
        college_id=1,
        department_id=payload.department_id,
        student_code=payload.student_code,
        semester=payload.semester,
    )
    db.add(student)
    db.flush()
    db.add(StudentProfile(student_id=student.id, career_path_id=payload.career_path_id))
    db.commit()
    token = create_access_token(str(user.id), {"role": "student"})
    return {"access_token": token, "token_type": "bearer", "user": _user_payload(user)}


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).one_or_none()
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account has been suspended")
    
    token = create_access_token(str(user.id), {"role": user.role.name})
    return {"access_token": token, "token_type": "bearer", "user": _user_payload(user)}


@router.post("/logout")
def logout(user: User = Depends(get_current_user)):
    return {"ok": True, "message": "Session ended on the client. Discard the access token."}


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return _user_payload(user)
