# STUDENT OS — Synthetic Dataset

This package contains fictional, generated data for software development and demonstrations.

## Important
- No real student records or real personal data are included.
- All student names are placeholders (`Demo Student ###`).
- Email addresses use the reserved `.invalid` domain.
- `synthetic_archetype` exists only to help developers test known scenarios. Do not expose it in the product UI or treat it as a real student attribute.
- Diagnostic question text and options are placeholders, not valid academic questions. Replace them with faculty-reviewed questions before using diagnostic assessments with real students.
- Synthetic data can test software behaviour but cannot validate real-world predictive accuracy or prove learning outcomes.

## Files
- **students.csv** — One fictional student per row; synthetic_archetype is for testing only and should not be shown to students.
- **student_profiles.csv** — Self-reported onboarding preferences and confidence. These are illustrative synthetic responses.
- **subjects.csv** — Subject reference data.
- **enrollments.csv** — Student-to-subject enrollment relationships.
- **topics.csv** — Five topic records per subject.
- **assessments.csv** — Four assessments per subject, including theory and practical examples.
- **assessment_results.csv** — Student scores linked to assessments.
- **topic_scores.csv** — Synthetic topic-level scores linked to assessment results.
- **attendance_summary.csv** — Aggregated attendance by student and subject; not daily attendance events.
- **student_goals.csv** — Illustrative student goals.
- **diagnostic_questions.csv** — Placeholder question bank. Questions/options are intentionally placeholders and must be replaced with faculty-reviewed content.
- **diagnostic_responses.csv** — Synthetic student responses to placeholder diagnostic questions.

## Suggested import order
1. colleges (create one demo college record: COLL-001)
2. departments (create CSE and IT records for COLL-001)
3. students
4. subjects
5. enrollments
6. topics
7. assessments
8. assessment_results
9. topic_scores
10. attendance_summary
11. student_profiles
12. student_goals
13. diagnostic_questions
14. diagnostic_responses

## Suggested first tests
- Declining performance: filter synthetic_archetype = `declining`.
- Improving performance: filter synthetic_archetype = `improving`.
- Theory/practical gap: filter synthetic_archetype = `theory_strong_practical_weak`.
- Inconsistent pattern: filter synthetic_archetype = `inconsistent`.
- Balanced pattern: filter synthetic_archetype = `balanced`.

## Data conventions
- Scores are out of 100.
- Attendance is an aggregate for the period 2026-08-01 through 2026-10-31.
- Assessment dates are illustrative.
- IDs are stable within this dataset.
