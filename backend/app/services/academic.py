from __future__ import annotations

from sqlalchemy.orm import Session

from app.analytics.engine import AssessmentRecord, AttendanceRecord, RequiredSkill, SkillRecord, TopicRecord
from app.models import (
    Assessment,
    AssessmentResult,
    AttendanceSummary,
    CareerSkill,
    Student,
    StudentProfile,
    StudentSkill,
    Subject,
    Topic,
    TopicScore,
)


def load_assessment_records(db: Session, student_id: int) -> list[AssessmentRecord]:
    rows = (
        db.query(AssessmentResult, Assessment, Subject)
        .join(Assessment, Assessment.id == AssessmentResult.assessment_id)
        .join(Subject, Subject.id == Assessment.subject_id)
        .filter(AssessmentResult.student_id == student_id)
        .all()
    )
    records: list[AssessmentRecord] = []
    for result, assessment, subject in rows:
        records.append(
            AssessmentRecord(
                assessment_id=assessment.id,
                subject_id=subject.id,
                subject_name=subject.name,
                name=assessment.name,
                assessment_type=assessment.assessment_type,
                max_marks=assessment.max_marks,
                marks_obtained=result.marks_obtained,
                scheduled_at=assessment.scheduled_at.isoformat() if assessment.scheduled_at else None,
            )
        )
    return records


def load_topic_records(db: Session, student_id: int) -> list[TopicRecord]:
    rows = (
        db.query(TopicScore, Topic, Subject)
        .join(Topic, Topic.id == TopicScore.topic_id)
        .join(Subject, Subject.id == Topic.subject_id)
        .filter(TopicScore.student_id == student_id)
        .all()
    )
    return [
        TopicRecord(
            topic_id=topic.id,
            topic_name=topic.name,
            subject_id=subject.id,
            subject_name=subject.name,
            score_percent=score.score_percent,
            source=score.source,
        )
        for score, topic, subject in rows
    ]


def load_attendance_records(db: Session, student_id: int) -> list[AttendanceRecord]:
    rows = (
        db.query(AttendanceSummary, Subject)
        .join(Subject, Subject.id == AttendanceSummary.subject_id)
        .filter(AttendanceSummary.student_id == student_id)
        .all()
    )
    return [
        AttendanceRecord(
            subject_id=subject.id,
            subject_name=subject.name,
            attended=summary.attended,
            conducted=summary.conducted,
        )
        for summary, subject in rows
    ]


def load_skill_context(db: Session, student: Student) -> tuple[list[SkillRecord], list[RequiredSkill], str | None]:
    skills = [
        SkillRecord(skill_name=item.skill_name, self_level=item.self_level, is_self_reported=item.is_self_reported)
        for item in db.query(StudentSkill).filter(StudentSkill.student_id == student.id).all()
    ]
    profile = db.query(StudentProfile).filter(StudentProfile.student_id == student.id).one_or_none()
    career_name = None
    required: list[RequiredSkill] = []
    if profile and profile.career_path_id:
        career_name = profile.career_path.name if profile.career_path else None
        required = [
            RequiredSkill(skill_name=item.skill_name, importance=item.importance)
            for item in db.query(CareerSkill).filter(CareerSkill.career_path_id == profile.career_path_id).all()
        ]
    return skills, required, career_name
