from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import (
    DiagnosticAttempt,
    DiagnosticQuestion,
    DiagnosticResponse,
    LearningActivity,
    Student,
    Subject,
    Topic,
    TopicScore,
)
from app.schemas import DiagnosticStartRequest, DiagnosticSubmitRequest

router = APIRouter(prefix="/api/diagnostics", tags=["diagnostics"])


@router.get("/subjects")
def subjects(db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    rows = db.query(Subject).all()
    return [{"id": item.id, "code": item.code, "name": item.name, "semester": item.semester} for item in rows]


@router.get("/topics")
def topics(subject_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    rows = db.query(Topic).filter(Topic.subject_id == subject_id).order_by(Topic.order_index).all()
    return [{"id": item.id, "name": item.name, "subject_id": item.subject_id} for item in rows]


@router.post("/start")
def start_quiz(payload: DiagnosticStartRequest, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    query = db.query(DiagnosticQuestion).filter(DiagnosticQuestion.subject_id == payload.subject_id)
    if payload.topic_id:
        query = query.filter(DiagnosticQuestion.topic_id == payload.topic_id)
    questions = query.all()
    if not questions:
        raise HTTPException(status_code=404, detail="No diagnostic questions are available for that selection")
    attempt = DiagnosticAttempt(
        student_id=student.id,
        subject_id=payload.subject_id,
        topic_id=payload.topic_id,
        started_at=datetime.now(timezone.utc),
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return {
        "attempt_id": attempt.id,
        "placeholder_notice": "These questions are synthetic placeholders until faculty-reviewed items are added.",
        "questions": [
            {
                "id": item.id,
                "question": item.question,
                "options": {"A": item.option_a, "B": item.option_b, "C": item.option_c, "D": item.option_d},
                "difficulty": item.difficulty,
                "is_placeholder": item.is_placeholder,
                "is_reviewed": item.is_reviewed,
                "topic_id": item.topic_id,
            }
            for item in questions
        ],
    }


@router.post("/submit")
def submit_quiz(payload: DiagnosticSubmitRequest, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    attempt = (
        db.query(DiagnosticAttempt)
        .filter(DiagnosticAttempt.id == payload.attempt_id, DiagnosticAttempt.student_id == student.id)
        .one_or_none()
    )
    if attempt is None:
        raise HTTPException(status_code=404, detail="Attempt not found")
    if attempt.submitted_at is not None:
        raise HTTPException(status_code=400, detail="Attempt already submitted")
    questions = {item.id: item for item in db.query(DiagnosticQuestion).filter(DiagnosticQuestion.id.in_(payload.answers.keys())).all()}
    correct = 0
    details = []
    for question_id, selected in payload.answers.items():
        question = questions.get(int(question_id))
        if question is None:
            continue
        chosen = selected.strip().upper()
        is_correct = chosen == question.correct_option
        correct += int(is_correct)
        db.add(
            DiagnosticResponse(
                attempt_id=attempt.id,
                question_id=question.id,
                selected_option=chosen,
                is_correct=is_correct,
            )
        )
        details.append({"question_id": question.id, "correct": is_correct})
    total = max(len(details), 1)
    score = round((correct / total) * 100, 1)
    attempt.submitted_at = datetime.now(timezone.utc)
    attempt.score_percent = score
    if attempt.topic_id:
        db.add(
            TopicScore(
                student_id=student.id,
                topic_id=attempt.topic_id,
                score_percent=score,
                source="diagnostic",
                scored_at=date.today(),
            )
        )
    db.add(
        LearningActivity(
            student_id=student.id,
            activity_type="diagnostic",
            title="Completed a diagnostic assessment",
            occurred_on=date.today(),
        )
    )
    db.commit()
    recommendation = (
        "Review the missed questions and retry after a short practice set."
        if score < 70
        else "Keep this topic in weekly rotation and move to a related weaker topic if one exists."
    )
    return {
        "attempt_id": attempt.id,
        "score_percent": score,
        "correct": correct,
        "total": total,
        "details": details,
        "recommendation": recommendation,
        "placeholder_notice": "Results are based on placeholder items and should not be treated as a formal academic grade.",
    }


@router.get("/results")
def results(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    rows = (
        db.query(DiagnosticAttempt)
        .filter(DiagnosticAttempt.student_id == student.id, DiagnosticAttempt.submitted_at.is_not(None))
        .order_by(DiagnosticAttempt.submitted_at.desc())
        .all()
    )
    return [
        {
            "id": item.id,
            "subject_id": item.subject_id,
            "topic_id": item.topic_id,
            "score_percent": item.score_percent,
            "submitted_at": item.submitted_at.isoformat() if item.submitted_at else None,
        }
        for item in rows
    ]
