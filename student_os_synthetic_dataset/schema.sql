CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE colleges (
  college_id TEXT PRIMARY KEY,
  college_name TEXT NOT NULL,
  college_code TEXT UNIQUE NOT NULL
);
CREATE TABLE departments (
  department_id TEXT PRIMARY KEY,
  college_id TEXT NOT NULL REFERENCES colleges(college_id),
  department_name TEXT NOT NULL,
  department_code TEXT NOT NULL,
  UNIQUE(college_id, department_code)
);
CREATE TABLE students (
  student_id TEXT PRIMARY KEY,
  college_id TEXT NOT NULL REFERENCES colleges(college_id),
  erp_student_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  department TEXT NOT NULL,
  semester INTEGER NOT NULL,
  academic_year TEXT NOT NULL,
  synthetic_archetype TEXT,
  UNIQUE(college_id, erp_student_id)
);
CREATE TABLE subjects (
  subject_id TEXT PRIMARY KEY,
  college_id TEXT NOT NULL REFERENCES colleges(college_id),
  subject_code TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  default_semester INTEGER,
  department TEXT
);
CREATE TABLE enrollments (
  enrollment_id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(student_id),
  subject_id TEXT NOT NULL REFERENCES subjects(subject_id),
  academic_year TEXT NOT NULL,
  semester INTEGER NOT NULL,
  UNIQUE(student_id, subject_id, academic_year)
);
CREATE TABLE topics (
  topic_id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(subject_id),
  topic_name TEXT NOT NULL,
  description TEXT
);
CREATE TABLE assessments (
  assessment_id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(subject_id),
  assessment_name TEXT NOT NULL,
  assessment_type TEXT NOT NULL,
  maximum_marks NUMERIC(8,2) NOT NULL,
  assessment_date DATE,
  difficulty_level TEXT
);
CREATE TABLE assessment_results (
  result_id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(student_id),
  assessment_id TEXT NOT NULL REFERENCES assessments(assessment_id),
  obtained_marks NUMERIC(8,2) NOT NULL,
  maximum_marks NUMERIC(8,2) NOT NULL,
  recorded_at DATE
);
CREATE TABLE topic_scores (
  topic_score_id TEXT PRIMARY KEY,
  result_id TEXT NOT NULL REFERENCES assessment_results(result_id),
  topic_id TEXT NOT NULL REFERENCES topics(topic_id),
  obtained_marks NUMERIC(8,2) NOT NULL,
  maximum_marks NUMERIC(8,2) NOT NULL
);
CREATE TABLE attendance_summary (
  attendance_id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(student_id),
  subject_id TEXT NOT NULL REFERENCES subjects(subject_id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  classes_held INTEGER NOT NULL,
  classes_attended INTEGER NOT NULL,
  attendance_percentage NUMERIC(5,2) NOT NULL
);
CREATE TABLE student_profiles (
  student_id TEXT PRIMARY KEY REFERENCES students(student_id),
  career_interest TEXT,
  self_rated_academic_confidence_1_5 INTEGER,
  self_rated_consistency_1_5 INTEGER,
  self_reported_study_hours_weekly INTEGER,
  biggest_challenge TEXT,
  preferred_learning_style TEXT,
  onboarding_completed BOOLEAN
);
CREATE TABLE student_goals (
  goal_id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(student_id),
  goal_category TEXT,
  goal_title TEXT,
  target_date DATE,
  status TEXT
);
CREATE TABLE diagnostic_questions (
  question_id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES topics(topic_id),
  question_text TEXT NOT NULL,
  option_a TEXT, option_b TEXT, option_c TEXT, option_d TEXT,
  correct_option TEXT,
  difficulty TEXT,
  is_placeholder BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE diagnostic_responses (
  response_id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(student_id),
  question_id TEXT NOT NULL REFERENCES diagnostic_questions(question_id),
  selected_option TEXT,
  is_correct BOOLEAN,
  attempted_at DATE
);
CREATE INDEX idx_results_student ON assessment_results(student_id);
CREATE INDEX idx_results_assessment ON assessment_results(assessment_id);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_topics_subject ON topics(subject_id);
