-- STUDENT OS reference schema (PostgreSQL).
-- SQLAlchemy also creates this schema via create_all for local SQLite or PostgreSQL.

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE colleges (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL
);

CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    college_id INTEGER NOT NULL REFERENCES colleges(id),
    name VARCHAR(200) NOT NULL,
    code VARCHAR(20) NOT NULL
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id),
    college_id INTEGER NOT NULL REFERENCES colleges(id),
    department_id INTEGER NOT NULL REFERENCES departments(id),
    student_code VARCHAR(40) UNIQUE NOT NULL,
    semester INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE career_paths (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE student_profiles (
    id SERIAL PRIMARY KEY,
    student_id INTEGER UNIQUE NOT NULL REFERENCES students(id),
    career_path_id INTEGER REFERENCES career_paths(id),
    bio TEXT,
    personal_goals_text TEXT
);

CREATE TABLE subjects (
    id SERIAL PRIMARY KEY,
    department_id INTEGER NOT NULL REFERENCES departments(id),
    code VARCHAR(20) NOT NULL,
    name VARCHAR(200) NOT NULL,
    semester INTEGER NOT NULL
);

CREATE TABLE enrollments (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    academic_session VARCHAR(40) NOT NULL,
    UNIQUE (student_id, subject_id, academic_session)
);

CREATE TABLE topics (
    id SERIAL PRIMARY KEY,
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    name VARCHAR(200) NOT NULL,
    order_index INTEGER DEFAULT 0
);

CREATE TABLE assessments (
    id SERIAL PRIMARY KEY,
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    name VARCHAR(200) NOT NULL,
    assessment_type VARCHAR(20) NOT NULL,
    max_marks DOUBLE PRECISION NOT NULL,
    scheduled_at DATE,
    academic_session VARCHAR(40) NOT NULL
);

CREATE TABLE assessment_results (
    id SERIAL PRIMARY KEY,
    assessment_id INTEGER NOT NULL REFERENCES assessments(id),
    student_id INTEGER NOT NULL REFERENCES students(id),
    marks_obtained DOUBLE PRECISION NOT NULL,
    recorded_at DATE,
    UNIQUE (assessment_id, student_id)
);

CREATE TABLE topic_scores (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    topic_id INTEGER NOT NULL REFERENCES topics(id),
    assessment_id INTEGER REFERENCES assessments(id),
    score_percent DOUBLE PRECISION NOT NULL,
    source VARCHAR(30) NOT NULL,
    scored_at DATE
);

CREATE TABLE attendance_summaries (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    academic_session VARCHAR(40) NOT NULL,
    attended INTEGER NOT NULL,
    conducted INTEGER NOT NULL,
    period_start DATE,
    period_end DATE
);

CREATE TABLE career_skills (
    id SERIAL PRIMARY KEY,
    career_path_id INTEGER NOT NULL REFERENCES career_paths(id),
    skill_name VARCHAR(120) NOT NULL,
    importance VARCHAR(30) DEFAULT 'core'
);

CREATE TABLE student_skills (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    skill_name VARCHAR(120) NOT NULL,
    self_level INTEGER NOT NULL,
    is_self_reported BOOLEAN DEFAULT TRUE,
    UNIQUE (student_id, skill_name)
);

CREATE TABLE detected_insights (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    fingerprint VARCHAR(180) NOT NULL,
    category VARCHAR(50) NOT NULL,
    title VARCHAR(250) NOT NULL,
    explanation TEXT NOT NULL,
    evidence_json TEXT NOT NULL,
    confidence VARCHAR(20) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    recommended_action TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'new',
    challenge_reason TEXT,
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_id, fingerprint)
);

CREATE TABLE student_goals (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    insight_id INTEGER REFERENCES detected_insights(id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(30) DEFAULT 'active',
    deadline DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE goal_tasks (
    id SERIAL PRIMARY KEY,
    goal_id INTEGER NOT NULL REFERENCES student_goals(id),
    title VARCHAR(300) NOT NULL,
    day_index INTEGER DEFAULT 1,
    is_complete BOOLEAN DEFAULT FALSE,
    completed_at DATE
);

CREATE TABLE diagnostic_questions (
    id SERIAL PRIMARY KEY,
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    topic_id INTEGER NOT NULL REFERENCES topics(id),
    question TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_option VARCHAR(1) NOT NULL,
    difficulty VARCHAR(20) DEFAULT 'medium',
    is_reviewed BOOLEAN DEFAULT FALSE,
    is_placeholder BOOLEAN DEFAULT TRUE
);

CREATE TABLE diagnostic_attempts (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    topic_id INTEGER REFERENCES topics(id),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP,
    score_percent DOUBLE PRECISION
);

CREATE TABLE diagnostic_responses (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER NOT NULL REFERENCES diagnostic_attempts(id),
    question_id INTEGER NOT NULL REFERENCES diagnostic_questions(id),
    selected_option VARCHAR(1) NOT NULL,
    is_correct BOOLEAN NOT NULL
);

CREATE TABLE learning_activities (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    activity_type VARCHAR(40) NOT NULL,
    title VARCHAR(250) NOT NULL,
    occurred_on DATE NOT NULL,
    metadata TEXT
);

CREATE TABLE mentor_messages (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(80) NOT NULL,
    entity VARCHAR(80),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE import_batches (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    source_path VARCHAR(400) NOT NULL,
    content_hash VARCHAR(64) UNIQUE NOT NULL,
    status VARCHAR(30) NOT NULL,
    row_counts TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX ix_assessment_results_student ON assessment_results(student_id);
CREATE INDEX ix_topic_scores_student ON topic_scores(student_id);
CREATE INDEX ix_detected_insights_student ON detected_insights(student_id);
