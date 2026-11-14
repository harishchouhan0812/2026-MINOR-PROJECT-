from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models import CareerPath, Department, User

router = APIRouter(prefix="/api/catalog", tags=["catalog"])


@router.get("/departments")
def departments(db: Session = Depends(get_db)):
    return [{"id": item.id, "name": item.name, "code": item.code} for item in db.query(Department).all()]


@router.get("/career-paths")
def career_paths(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.query(CareerPath).all()
    return [
        {
            "id": item.id,
            "name": item.name,
            "description": item.description,
            "skills": [{"name": skill.skill_name, "importance": skill.importance} for skill in item.skills],
        }
        for item in rows
    ]
