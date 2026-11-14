# Data Dictionary

All IDs are integers. Dates use ISO `YYYY-MM-DD`. Percentages are stored as 0–100 decimal values.

Empty cells mean the value is unknown. Importers must not fill invented defaults for marks, attendance, or skills.

## students.csv

- `id`: primary key
- `student_code`: public student ID
- `full_name`, `email`
- `department_id`, `semester`
- `pattern`: documentation-only label for synthetic personas

## assessments.csv

- `assessment_type`: `theory`, `practical`, or `mixed`
- `max_marks`: denominator for percentage calculations
- `scheduled_at`: used for chronological trend analysis

## assessment_results.csv

- `marks_obtained` must be between 0 and the assessment `max_marks`

## topic_scores.csv

- `source`: `assessment` or `diagnostic`
- `score_percent`: already normalized 0–100

## student_skills.csv

- `self_level`: 1 (novice) to 5 (confident)
- All values are self-reported

## diagnostic_questions.csv

- `is_placeholder=true` for all bundled items
- `correct_option`: `A`, `B`, `C`, or `D`
