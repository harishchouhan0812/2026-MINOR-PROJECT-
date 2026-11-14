from app.analytics.engine import (
    AssessmentRecord,
    AttendanceRecord,
    GreyAreaEngine,
    RequiredSkill,
    SkillRecord,
    TopicRecord,
)


def rec(subject_id, subject, name, atype, max_marks, marks, date, assessment_id=1):
    return AssessmentRecord(
        assessment_id=assessment_id,
        subject_id=subject_id,
        subject_name=subject,
        name=name,
        assessment_type=atype,
        max_marks=max_marks,
        marks_obtained=marks,
        scheduled_at=date,
    )


engine = GreyAreaEngine()


def test_improving_student_has_no_decline():
    assessments = [
        rec(1, "DSA", "Q1", "theory", 20, 10.4, "2025-08-12", 1),
        rec(1, "DSA", "Mid", "theory", 50, 32, "2025-09-20", 2),
        rec(1, "DSA", "Q2", "theory", 20, 15.6, "2025-10-18", 3),
        rec(2, "DBMS", "Q1", "theory", 20, 12, "2025-08-14", 4),
        rec(2, "DBMS", "Mid", "theory", 50, 36, "2025-09-22", 5),
    ]
    drafts = engine.performance_declines(assessments)
    assert drafts == []


def test_declining_student_detects_33_point_drop():
    assessments = [
        rec(1, "DSA", "Q1", "theory", 20, 15.2, "2025-08-12", 1),
        rec(1, "DSA", "Mid", "theory", 50, 35.5, "2025-09-20", 2),
        rec(1, "DSA", "Q2", "theory", 20, 8.6, "2025-10-18", 3),
    ]
    drafts = engine.performance_declines(assessments)
    assert len(drafts) == 1
    assert drafts[0].evidence["previous_performance"] == 76.0
    assert drafts[0].evidence["latest_performance"] == 43.0
    assert drafts[0].evidence["percentage_point_change"] == -33.0
    assert "why" not in drafts[0].explanation.lower() or "do not explain why" in drafts[0].explanation.lower()


def test_theory_practical_gap():
    assessments = [
        rec(1, "DSA", "T1", "theory", 50, 41, "2025-08-12", 1),
        rec(1, "DSA", "T2", "theory", 50, 40, "2025-09-20", 2),
        rec(1, "DSA", "L1", "practical", 25, 12, "2025-08-25", 3),
        rec(1, "DSA", "L2", "practical", 25, 11, "2025-10-05", 4),
    ]
    drafts = engine.theory_practical_gaps(assessments)
    assert len(drafts) == 1
    assert drafts[0].evidence["gap_points"] >= 20


def test_does_not_compare_unrelated_subjects_for_theory_practical():
    assessments = [
        rec(1, "DSA", "T1", "theory", 50, 41, "2025-08-12", 1),
        rec(2, "DBMS", "L1", "practical", 25, 10, "2025-08-25", 2),
    ]
    assert engine.theory_practical_gaps(assessments) == []


def test_topic_gap_graphs():
    topics = [
        TopicRecord(1, "Arrays", 1, "DSA", 85, "assessment"),
        TopicRecord(2, "Linked Lists", 1, "DSA", 48, "assessment"),
        TopicRecord(3, "Trees", 1, "DSA", 76, "assessment"),
        TopicRecord(4, "Graphs", 1, "DSA", 39, "assessment"),
    ]
    # Mean is 62.0%. Graphs (39%) has 23 point gap, Linked Lists (48%) has 14 point gap.
    # Only Graphs meets MIN_TOPIC_GAP (15 points) threshold.
    names = {item.title for item in engine.topic_gaps(topics)}
    assert any("Graphs" in name for name in names), "Graphs should be detected with 23-point gap"
    assert not any("Linked Lists" in name for name in names), "Linked Lists gap (14) is below MIN_TOPIC_GAP (15)"
    assert not any("Arrays" in name for name in names), "Arrays is above mean"


def test_insufficient_data_skips_relative_subject_gap():
    assessments = [rec(1, "DSA", "Q1", "theory", 20, 12, "2025-08-12", 1)]
    assert engine.academic_gaps(assessments) == []
    assert engine.performance_declines(assessments) == []


def test_single_low_mark_is_not_a_subject_weakness():
    assessments = [
        rec(1, "DSA", "Q1", "theory", 20, 8, "2025-08-12", 1),
        rec(2, "DBMS", "Q1", "theory", 20, 16, "2025-08-14", 2),
        rec(2, "DBMS", "Mid", "theory", 50, 40, "2025-09-22", 3),
    ]
    assert engine.academic_gaps(assessments) == []


def test_inconsistent_student_decline_requires_first_to_last():
    assessments = [
        rec(1, "DSA", "Q1", "theory", 20, 17.6, "2025-08-12", 1),
        rec(1, "DSA", "Mid", "theory", 50, 20.5, "2025-09-20", 2),
        rec(1, "DSA", "Q2", "theory", 20, 15.8, "2025-10-18", 3),
    ]
    drafts = engine.performance_declines(assessments)
    assert drafts == []


def test_balanced_student_has_no_theory_gap():
    assessments = [
        rec(1, "DSA", "T1", "theory", 50, 37, "2025-08-12", 1),
        rec(1, "DSA", "T2", "theory", 50, 38, "2025-09-20", 2),
        rec(1, "DSA", "L1", "practical", 25, 18.5, "2025-08-25", 3),
        rec(1, "DSA", "L2", "practical", 25, 19, "2025-10-05", 4),
    ]
    assert engine.theory_practical_gaps(assessments) == []


def test_missing_attendance_does_not_invent_consistency():
    assert engine.consistency_gaps([]) == []
    assert engine.consistency_gaps([AttendanceRecord(1, "DSA", 10, 0)]) == []


def test_career_gaps_are_labeled_self_reported():
    drafts = engine.career_skill_gaps(
        [SkillRecord("Python", 3)],
        [RequiredSkill("Python"), RequiredSkill("SQL"), RequiredSkill("APIs")],
        "Backend Developer",
    )
    assert len(drafts) == 1
    assert drafts[0].confidence == "low"
    assert "self-reported" in drafts[0].explanation.lower()


def test_invalid_marks_are_ignored():
    assessments = [
        rec(1, "DSA", "Bad", "theory", 20, 40, "2025-08-12", 1),
        rec(1, "DSA", "Q1", "theory", 0, 0, "2025-08-13", 2),
    ]
    assert all(item.percent is None for item in assessments)


def test_confidence_grows_with_evidence():
    assessments = [
        rec(1, "DSA", "Q1", "theory", 20, 16, "2025-08-12", 1),
        rec(1, "DSA", "Mid", "theory", 50, 30, "2025-09-20", 2),
        rec(1, "DSA", "Q2", "theory", 20, 8, "2025-10-18", 3),
    ]
    draft = engine.performance_declines(assessments)[0]
    assert draft.confidence == "high"
