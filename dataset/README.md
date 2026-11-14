# STUDENT OS Synthetic Dataset

This folder contains **fictional** academic records for a local demonstration of STUDENT OS.

Do not treat these files as real institutional data.

## Files

| File | Purpose |
| --- | --- |
| `colleges.csv` | One demonstration college |
| `departments.csv` | CSE and IT departments |
| `subjects.csv` | Semester subjects |
| `topics.csv` | Topic map used for gap detection |
| `students.csv` | Synthetic student roster |
| `student_profiles.csv` | Career interests and development notes |
| `enrollments.csv` | Student-subject enrollments |
| `assessments.csv` | Theory and practical assessments |
| `assessment_results.csv` | Marks obtained |
| `topic_scores.csv` | Topic-mapped scores from assessments or diagnostics |
| `attendance_summaries.csv` | Subject attendance where records exist |
| `career_paths.csv` | Career path catalogue |
| `career_skills.csv` | Skills associated with each path |
| `student_skills.csv` | Self-reported skill levels |
| `student_goals.csv` | Improvement goals |
| `goal_tasks.csv` | Goal checklist items |
| `diagnostic_questions.csv` | **Placeholder** quiz items |
| `diagnostic_attempts.csv` | Completed diagnostic attempts |
| `diagnostic_responses.csv` | Per-question answers |
| `learning_activities.csv` | Daily learning activity for the growth tracker |
| `DATA_DICTIONARY.md` | Column definitions |

## Pattern students

These roster IDs are designed for Grey Area Detection tests:

1. `STU-CSE-1001` consistently improving
2. `STU-CSE-1002` declining performance
3. `STU-CSE-1003` strong theory, weak practical
4. `STU-CSE-1004` inconsistent performance
5. `STU-CSE-1005` balanced performance
6. `STU-CSE-1006` insufficient data

## Import

From `backend/`:

```
python -m app.cli import-csv ../dataset
```

The importer is idempotent: it records a batch hash and skips an identical import.
