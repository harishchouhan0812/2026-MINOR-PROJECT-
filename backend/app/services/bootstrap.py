from pathlib import Path

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.database.session import Base, engine
from app.models import College, Department, Role, User
from app.services.importer import import_dataset

STAFF = [
    ("faculty.ananya@studentos.demo", "Ananya Desai", "faculty", "Faculty@123"),
    ("admin.college@studentos.demo", "College Administrator", "college_admin", "College@123"),
    ("admin.system@studentos.demo", "System Administrator", "system_admin", "System@123"),
]


def ensure_roles(db: Session) -> None:
    for name in ["student", "faculty", "college_admin", "system_admin"]:
        if db.query(Role).filter(Role.name == name).one_or_none() is None:
            db.add(Role(name=name))
    db.commit()


def ensure_staff(db: Session) -> None:
    for email, name, role_name, password in STAFF:
        if db.query(User).filter(User.email == email).one_or_none():
            continue
        role = db.query(Role).filter(Role.name == role_name).one()
        db.add(
            User(
                email=email,
                full_name=name,
                hashed_password=hash_password(password),
                role_id=role.id,
                is_active=True,
            )
        )
    db.commit()


def init_database(db: Session, dataset_dir: Path | None = None) -> dict:
    Base.metadata.create_all(bind=engine)
    ensure_roles(db)
    ensure_staff(db)
    result = {"staff": "ok"}
    if dataset_dir and dataset_dir.exists():
        if db.query(College).count() == 0:
            result["import"] = import_dataset(db, dataset_dir)
        else:
            result["import"] = {"status": "skipped", "reason": "academic records already present"}
    if db.query(College).count() == 0:
        db.add(College(id=1, name="Northridge Institute of Technology", code="NIT"))
        db.flush()
        db.add(Department(id=1, college_id=1, name="Computer Science and Engineering", code="CSE"))
        db.add(Department(id=2, college_id=1, name="Information Technology", code="IT"))
        db.commit()
    return result
