from __future__ import annotations

import json
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.analytics.engine import GreyAreaEngine
from app.models import DetectedInsight, Student
from app.services.academic import (
    load_assessment_records,
    load_attendance_records,
    load_skill_context,
    load_topic_records,
)

PROTECTED_STATUSES = {"challenged", "resolved", "in_progress", "reviewed"}


def refresh_student_insights(db: Session, student: Student) -> list[DetectedInsight]:
    engine = GreyAreaEngine()
    assessments = load_assessment_records(db, student.id)
    topics = load_topic_records(db, student.id)
    attendance = load_attendance_records(db, student.id)
    skills, required, career_name = load_skill_context(db, student)
    drafts = engine.detect(
        assessments=assessments,
        topics=topics,
        attendance=attendance,
        skills=skills,
        required_skills=required,
        career_name=career_name,
    )
    existing = {
        item.fingerprint: item
        for item in db.query(DetectedInsight).filter(DetectedInsight.student_id == student.id).all()
    }
    keep = set()
    for draft in drafts:
        keep.add(draft.fingerprint)
        current = existing.get(draft.fingerprint)
        payload = json.dumps(draft.evidence)
        if current is None:
            current = DetectedInsight(
                student_id=student.id,
                fingerprint=draft.fingerprint,
                category=draft.category,
                title=draft.title,
                explanation=draft.explanation,
                evidence_json=payload,
                confidence=draft.confidence,
                priority=draft.priority,
                recommended_action=draft.recommended_action,
                status="new",
                detected_at=datetime.now(timezone.utc),
            )
            db.add(current)
            continue
        if current.status in PROTECTED_STATUSES:
            current.explanation = draft.explanation
            current.evidence_json = payload
            current.confidence = draft.confidence
            current.priority = draft.priority
            current.recommended_action = draft.recommended_action
            continue
        current.category = draft.category
        current.title = draft.title
        current.explanation = draft.explanation
        current.evidence_json = payload
        current.confidence = draft.confidence
        current.priority = draft.priority
        current.recommended_action = draft.recommended_action
    for fingerprint, row in existing.items():
        if fingerprint not in keep and row.status not in PROTECTED_STATUSES:
            db.delete(row)
    db.commit()
    return (
        db.query(DetectedInsight)
        .filter(DetectedInsight.student_id == student.id)
        .order_by(DetectedInsight.detected_at.desc())
        .all()
    )


def serialize_insight(row: DetectedInsight) -> dict:
    return {
        "id": row.id,
        "category": row.category,
        "title": row.title,
        "explanation": row.explanation,
        "evidence": json.loads(row.evidence_json),
        "confidence": row.confidence,
        "priority": row.priority,
        "recommended_action": row.recommended_action,
        "status": row.status,
        "challenge_reason": row.challenge_reason,
        "detected_at": row.detected_at.isoformat() if row.detected_at else None,
    }
