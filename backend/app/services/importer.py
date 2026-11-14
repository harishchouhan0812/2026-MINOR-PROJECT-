from __future__ import annotations

import hashlib
import json
from datetime import datetime
from pathlib import Path

import pandas as pd
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import (
    Assessment,
    AssessmentResult,
    AttendanceSummary,
    CareerPath,
    CareerSkill,
    College,
    Department,
    DiagnosticAttempt,
    DiagnosticQuestion,
    DiagnosticResponse,
    Enrollment,
    GoalTask,
    ImportBatch,
    LearningActivity,
    Role,
    Student,
    StudentGoal,
    StudentProfile,
    StudentSkill,
    Subject,
    Topic,
    TopicScore,
    User,
)

DEMO_PASSWORD = "Student@123"


def _read(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path)
    df = df.replace({pd.NA: None})
    df = df.where(pd.notnull(df), None)
    return df


def _parse_date(value):
    if value in (None, ""):
        return None
    return datetime.fromisoformat(str(value)[:10]).date()


def _parse_dt(value):
    if value in (None, ""):
        return None
    return datetime.fromisoformat(str(value).replace("Z", ""))


def _bool(value) -> bool:
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"1", "true", "yes"}


def dataset_hash(dataset_dir: Path) -> str:
    digest = hashlib.sha256()
    for path in sorted(dataset_dir.glob("*.csv")):
        digest.update(path.name.encode())
        digest.update(path.read_bytes())
    return digest.hexdigest()


def import_dataset(db: Session, dataset_dir: Path, user_id: int | None = None) -> dict:
    dataset_dir = dataset_dir.resolve()
    content_hash = dataset_hash(dataset_dir)
    existing = db.query(ImportBatch).filter(ImportBatch.content_hash == content_hash).one_or_none()
    if existing:
        return {"status": "skipped", "reason": "identical dataset already imported", "batch_id": existing.id}

    counts: dict[str, int] = {}

    def load(model, file_name: str, builder) -> None:
        path = dataset_dir / file_name
        if not path.exists():
            return
        frame = _read(path)
        rows = []
        for _, raw in frame.iterrows():
            item = builder(raw.to_dict())
            if item is not None:
                rows.append(item)
        db.add_all(rows)
        db.flush()
        counts[file_name] = len(rows)

    load(College, "colleges.csv", lambda r: College(id=int(r["id"]), name=r["name"], code=r["code"]))
    load(
        Department,
        "departments.csv",
        lambda r: Department(id=int(r["id"]), college_id=int(r["college_id"]), name=r["name"], code=r["code"]),
    )
    load(CareerPath, "career_paths.csv", lambda r: CareerPath(id=int(r["id"]), name=r["name"], description=r.get("description")))
    load(
        CareerSkill,
        "career_skills.csv",
        lambda r: CareerSkill(
            id=int(r["id"]),
            career_path_id=int(r["career_path_id"]),
            skill_name=r["skill_name"],
            importance=r.get("importance") or "core",
        ),
    )
    load(
        Subject,
        "subjects.csv",
        lambda r: Subject(
            id=int(r["id"]),
            department_id=int(r["department_id"]),
            code=r["code"],
            name=r["name"],
            semester=int(r["semester"]),
        ),
    )
    load(
        Topic,
        "topics.csv",
        lambda r: Topic(
            id=int(r["id"]),
            subject_id=int(r["subject_id"]),
            name=r["name"],
            order_index=int(r.get("order_index") or 0),
        ),
    )

    student_rows = _read(dataset_dir / "students.csv") if (dataset_dir / "students.csv").exists() else pd.DataFrame()
    for _, raw in student_rows.iterrows():
        email = str(raw["email"]).strip().lower()
        user = db.query(User).filter(User.email == email).one_or_none()
        student_role = db.query(Role).filter(Role.name == "student").one()
        if user is None:
            user = User(
                email=email,
                hashed_password=hash_password(DEMO_PASSWORD),
                full_name=raw["full_name"],
                role_id=student_role.id,
                is_active=True,
            )
            db.add(user)
            db.flush()
        student = Student(
            id=int(raw["id"]),
            user_id=user.id,
            college_id=1,
            department_id=int(raw["department_id"]),
            student_code=raw["student_code"],
            semester=int(raw["semester"]),
        )
        db.add(student)
    db.flush()
    counts["students.csv"] = len(student_rows)

    def career_id(value):
        if value in (None, ""):
            return None
        try:
            return int(float(value))
        except (ValueError, TypeError):
            return None

    load(
        StudentProfile,
        "student_profiles.csv",
        lambda r: StudentProfile(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            career_path_id=career_id(r.get("career_path_id")),
            bio=r.get("bio"),
            personal_goals_text=r.get("personal_goals_text"),
        ),
    )
    load(
        Enrollment,
        "enrollments.csv",
        lambda r: Enrollment(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            subject_id=int(r["subject_id"]),
            academic_session=r["academic_session"],
        ),
    )
    load(
        Assessment,
        "assessments.csv",
        lambda r: Assessment(
            id=int(r["id"]),
            subject_id=int(r["subject_id"]),
            name=r["name"],
            assessment_type=r["assessment_type"],
            max_marks=float(r["max_marks"]),
            scheduled_at=_parse_date(r.get("scheduled_at")),
            academic_session=r["academic_session"],
        ),
    )

    def result_builder(r):
        marks = r.get("marks_obtained")
        if marks is None or marks == "":
            return None
        return AssessmentResult(
            id=int(r["id"]),
            assessment_id=int(r["assessment_id"]),
            student_id=int(r["student_id"]),
            marks_obtained=float(marks),
            recorded_at=_parse_date(r.get("recorded_at")),
        )

    load(AssessmentResult, "assessment_results.csv", result_builder)
    load(
        TopicScore,
        "topic_scores.csv",
        lambda r: TopicScore(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            topic_id=int(r["topic_id"]),
            assessment_id=int(r["assessment_id"]) if r.get("assessment_id") not in (None, "") else None,
            score_percent=float(r["score_percent"]),
            source=r["source"],
            scored_at=_parse_date(r.get("scored_at")),
        ),
    )
    load(
        AttendanceSummary,
        "attendance_summaries.csv",
        lambda r: AttendanceSummary(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            subject_id=int(r["subject_id"]),
            academic_session=r["academic_session"],
            attended=int(r["attended"]),
            conducted=int(r["conducted"]),
            period_start=_parse_date(r.get("period_start")),
            period_end=_parse_date(r.get("period_end")),
        ),
    )
    load(
        StudentSkill,
        "student_skills.csv",
        lambda r: StudentSkill(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            skill_name=r["skill_name"],
            self_level=int(r["self_level"]),
            is_self_reported=_bool(r.get("is_self_reported", True)),
        ),
    )
    load(
        StudentGoal,
        "student_goals.csv",
        lambda r: StudentGoal(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            title=r["title"],
            description=r.get("description"),
            status=r.get("status") or "active",
            deadline=_parse_date(r.get("deadline")),
        ),
    )
    load(
        GoalTask,
        "goal_tasks.csv",
        lambda r: GoalTask(
            id=int(r["id"]),
            goal_id=int(r["goal_id"]),
            title=r["title"],
            day_index=int(r.get("day_index") or 1),
            is_complete=_bool(r.get("is_complete")),
            completed_at=_parse_date(r.get("completed_at")),
        ),
    )
    load(
        DiagnosticQuestion,
        "diagnostic_questions.csv",
        lambda r: DiagnosticQuestion(
            id=int(r["id"]),
            subject_id=int(r["subject_id"]),
            topic_id=int(r["topic_id"]),
            question=r["question"],
            option_a=r["option_a"],
            option_b=r["option_b"],
            option_c=r["option_c"],
            option_d=r["option_d"],
            correct_option=str(r["correct_option"]).strip().upper(),
            difficulty=r.get("difficulty") or "medium",
            is_reviewed=_bool(r.get("is_reviewed")),
            is_placeholder=_bool(r.get("is_placeholder", True)),
        ),
    )
    load(
        DiagnosticAttempt,
        "diagnostic_attempts.csv",
        lambda r: DiagnosticAttempt(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            subject_id=int(r["subject_id"]),
            topic_id=int(r["topic_id"]) if r.get("topic_id") not in (None, "") else None,
            started_at=_parse_dt(r.get("started_at")),
            submitted_at=_parse_dt(r.get("submitted_at")),
            score_percent=float(r["score_percent"]) if r.get("score_percent") not in (None, "") else None,
        ),
    )
    load(
        DiagnosticResponse,
        "diagnostic_responses.csv",
        lambda r: DiagnosticResponse(
            id=int(r["id"]),
            attempt_id=int(r["attempt_id"]),
            question_id=int(r["question_id"]),
            selected_option=str(r["selected_option"]).strip().upper(),
            is_correct=_bool(r["is_correct"]),
        ),
    )
    load(
        LearningActivity,
        "learning_activities.csv",
        lambda r: LearningActivity(
            id=int(r["id"]),
            student_id=int(r["student_id"]),
            activity_type=r["activity_type"],
            title=r["title"],
            occurred_on=_parse_date(r["occurred_on"]),
            extra_metadata=r.get("metadata"),
        ),
    )

    batch = ImportBatch(
        user_id=user_id,
        source_path=str(dataset_dir),
        content_hash=content_hash,
        status="imported",
        row_counts=json.dumps(counts),
    )
    db.add(batch)
    db.commit()
    return {"status": "imported", "batch_id": batch.id, "counts": counts}
