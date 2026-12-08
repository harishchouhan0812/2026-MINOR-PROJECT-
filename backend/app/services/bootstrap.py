from datetime import date, timedelta
from pathlib import Path

from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.database.session import Base, engine
from app.models import College, Competition, Department, RewardItem, Role, User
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
                is_approved=True,
                approval_status="approved",
            )
        )
    db.commit()
    
    # Update existing staff users to approved status
    staff_roles = db.query(Role).filter(Role.name.in_(["faculty", "college_admin", "system_admin"])).all()
    staff_role_ids = [r.id for r in staff_roles]
    
    for user in db.query(User).filter(User.role_id.in_(staff_role_ids)).all():
        if not user.is_approved:
            user.is_approved = True
            user.approval_status = "approved"
    
    db.commit()


def _ensure_missing_columns() -> None:
    inspector = inspect(engine)
    migrations = {
        "student_profiles": [("rank_visibility", "BOOLEAN NOT NULL DEFAULT 0")],
        "student_goals": [("completed_at", "DATETIME")],
    }
    with engine.begin() as conn:
        for table_name, columns in migrations.items():
            if not inspector.has_table(table_name):
                continue
            existing = {col["name"] for col in inspector.get_columns(table_name)}
            for col_name, col_def in columns:
                if col_name not in existing:
                    conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}"))


def ensure_competitions_and_rewards(db: Session) -> None:
    today = date.today()
    competitions = [
        {
            "slug": "streak-sprint-7",
            "title": "7-Day Focus Sprint",
            "subtitle": "Build unbreakable daily study velocity",
            "description": "Log at least 7 learning activities this week across study sessions, practice sets, or diagnostics.",
            "category": "Consistency",
            "metric_type": "activities",
            "target_value": 7,
            "reward_xp": 250,
            "badge_code": "sprint_7",
            "difficulty": "starter",
            "end_date": today + timedelta(days=14),
        },
        {
            "slug": "diagnostic-mastery-cup",
            "title": "Diagnostic Mastery Cup",
            "subtitle": "Pinpoint and crush conceptual grey areas",
            "description": "Complete 3 diagnostic quizzes with your focus locked on core subjects.",
            "category": "Mastery",
            "metric_type": "diagnostics",
            "target_value": 3,
            "reward_xp": 400,
            "badge_code": "diag_champion",
            "difficulty": "competitive",
            "end_date": today + timedelta(days=21),
        },
        {
            "slug": "goal-crusher-arena",
            "title": "Goal Crusher Arena",
            "subtitle": "Turn insights into finished academic milestones",
            "description": "Complete 2 structured improvement goals in your Academic Planner.",
            "category": "Execution",
            "metric_type": "goals",
            "target_value": 2,
            "reward_xp": 500,
            "badge_code": "goal_architect",
            "difficulty": "competitive",
            "end_date": today + timedelta(days=30),
        },
        {
            "slug": "campus-scholar-grand-prix",
            "title": "Campus Scholar Grand Prix",
            "subtitle": "Season-long departmental excellence tournament",
            "description": "Accumulate 1,200 total academic XP through diagnostics, goals, and consistent study logs.",
            "category": "Tournament",
            "metric_type": "xp",
            "target_value": 1200,
            "reward_xp": 750,
            "badge_code": "grand_prix",
            "difficulty": "elite",
            "end_date": today + timedelta(days=45),
        },
    ]
    for item in competitions:
        if db.query(Competition).filter(Competition.slug == item["slug"]).one_or_none() is None:
            db.add(Competition(**item))

    rewards = [
        {
            "slug": "streak-freeze-shield",
            "title": "Streak Freeze Shield",
            "description": "Protects your study streak during exam week or travel days.",
            "category": "Power-Up",
            "cost_xp": 150,
            "icon_name": "shield",
        },
        {
            "slug": "faculty-office-priority",
            "title": "Priority 1:1 Faculty Advising Pass",
            "description": "Fast-track booking for a dedicated 20-minute mentorship review with faculty.",
            "category": "Mentorship",
            "cost_xp": 300,
            "icon_name": "calendar",
        },
        {
            "slug": "verified-skill-certificate",
            "title": "Verified Mastery Micro-Credential",
            "description": "Downloadable verified academic achievement credential for resumes & LinkedIn.",
            "category": "Credential",
            "cost_xp": 500,
            "icon_name": "award",
        },
        {
            "slug": "library-lab-extended-pass",
            "title": "Extended Innovation Lab Access",
            "description": "Unlock after-hours compute & quiet study pod priority booking on campus.",
            "category": "Campus Perk",
            "cost_xp": 400,
            "icon_name": "cpu",
        },
        {
            "slug": "custom-aurora-frame",
            "title": "Prismatic Aurora Profile Frame",
            "description": "Display a luminous holographic badge frame on the department leaderboard.",
            "category": "Cosmetic",
            "cost_xp": 200,
            "icon_name": "sparkles",
        },
    ]
    for item in rewards:
        if db.query(RewardItem).filter(RewardItem.slug == item["slug"]).one_or_none() is None:
            db.add(RewardItem(**item))

    db.commit()


def init_database(db: Session, dataset_dir: Path | None = None) -> dict:
    Base.metadata.create_all(bind=engine)
    _ensure_missing_columns()
    ensure_roles(db)
    ensure_staff(db)
    ensure_competitions_and_rewards(db)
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
