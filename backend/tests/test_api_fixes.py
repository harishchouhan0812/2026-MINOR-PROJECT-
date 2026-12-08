from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.security import hash_password
from app.database.session import Base, get_db
from app.main import app
from app.models import (
    Assessment,
    AssessmentResult,
    AttendanceSummary,
    College,
    Department,
    DiagnosticQuestion,
    Role,
    Student,
    StudentProfile,
    Subject,
    Topic,
    User,
)


def _setup_test_client(tmp_path):
    db_path = tmp_path / "test_api.db"
    test_engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    db = TestingSessionLocal()
    try:
        r_student = Role(name="student")
        r_faculty = Role(name="faculty")
        r_admin = Role(name="college_admin")
        db.add_all([r_student, r_faculty, r_admin])
        db.flush()

        college = College(name="Test Institute", code="TI")
        db.add(college)
        db.flush()

        dept = Department(college_id=college.id, name="CSE", code="CSE")
        db.add(dept)
        db.flush()

        student_user = User(
            email="student@test.edu",
            hashed_password=hash_password("Pass@1234"),
            full_name="Test Student",
            role_id=r_student.id,
            is_active=True,
            is_approved=True,
            approval_status="approved",
        )
        faculty_user = User(
            email="faculty@test.edu",
            hashed_password=hash_password("Pass@1234"),
            full_name="Test Faculty",
            role_id=r_faculty.id,
            is_active=True,
            is_approved=True,
            approval_status="approved",
        )
        admin_user = User(
            email="admin@test.edu",
            hashed_password=hash_password("Pass@1234"),
            full_name="Test Admin",
            role_id=r_admin.id,
            is_active=True,
            is_approved=True,
            approval_status="approved",
        )
        db.add_all([student_user, faculty_user, admin_user])
        db.flush()

        student = Student(
            user_id=student_user.id,
            college_id=college.id,
            department_id=dept.id,
            student_code="STU001",
            semester=5,
        )
        db.add(student)
        db.flush()

        db.add(StudentProfile(student_id=student.id, rank_visibility=False))

        subj = Subject(department_id=dept.id, code="CS501", name="Algorithms", semester=5)
        db.add(subj)
        db.flush()

        topic = Topic(subject_id=subj.id, name="Graphs", order_index=1)
        db.add(topic)
        db.flush()

        assmt = Assessment(
            subject_id=subj.id,
            name="Midterm",
            assessment_type="theory",
            max_marks=50.0,
            academic_session="2025-26",
        )
        db.add(assmt)
        db.flush()

        db.add(AssessmentResult(assessment_id=assmt.id, student_id=student.id, marks_obtained=40.0))
        db.add(
            AttendanceSummary(
                student_id=student.id,
                subject_id=subj.id,
                academic_session="2025-26",
                attended=18,
                conducted=20,
            )
        )
        db.add(
            DiagnosticQuestion(
                subject_id=subj.id,
                topic_id=topic.id,
                question="What is BFS complexity?",
                option_a="O(V+E)",
                option_b="O(V^2)",
                option_c="O(E log V)",
                option_d="O(1)",
                correct_option="A",
                difficulty="easy",
            )
        )
        db.commit()
    finally:
        db.close()

    return TestClient(app), test_engine


def test_api_endpoints_and_fixes(tmp_path):
    client, test_engine = _setup_test_client(tmp_path)
    try:
        # Unauthenticated faculty ranking is rejected
        assert client.get("/api/ranking/faculty/students").status_code == 401

        # Student login
        res = client.post("/api/auth/login", json={"email": "student@test.edu", "password": "Pass@1234"})
        assert res.status_code == 200
        stu_headers = {"Authorization": f"Bearer {res.json()['access_token']}"}

        # Ranking visibility toggle persists JSON body
        vis_res = client.patch("/api/ranking/visibility", json={"is_public": True}, headers=stu_headers)
        assert vis_res.status_code == 200
        assert vis_res.json()["is_public"] is True

        rank_res = client.get("/api/ranking/me", headers=stu_headers)
        assert rank_res.status_code == 200
        assert rank_res.json()["is_public"] is True
        assert "class_avg_activities" in rank_res.json()

        # Diagnostics flow
        subjs = client.get("/api/diagnostics/subjects", headers=stu_headers).json()
        assert len(subjs) == 1
        topics = client.get("/api/diagnostics/topics", params={"subject_id": subjs[0]["id"]}, headers=stu_headers).json()
        assert len(topics) == 1
        started = client.post(
            "/api/diagnostics/start",
            json={"subject_id": subjs[0]["id"], "topic_id": topics[0]["id"]},
            headers=stu_headers,
        )
        assert started.status_code == 200
        q_data = started.json()
        qid = q_data["questions"][0]["id"]
        submitted = client.post(
            "/api/diagnostics/submit",
            json={"attempt_id": q_data["attempt_id"], "answers": {str(qid): "A"}},
            headers=stu_headers,
        )
        assert submitted.status_code == 200
        assert submitted.json()["score_percent"] == 100.0

        # Faculty login & rankings
        fac_res = client.post("/api/auth/login", json={"email": "faculty@test.edu", "password": "Pass@1234"})
        fac_headers = {"Authorization": f"Bearer {fac_res.json()['access_token']}"}
        fac_students = client.get("/api/ranking/faculty/students", headers=fac_headers)
        assert fac_students.status_code == 200
        assert fac_students.json()[0]["overall_percentage"] == 80.0
        assert fac_students.json()[0]["attendance_percentage"] == 90.0

        # Admin suspend accepts JSON body
        adm_res = client.post("/api/auth/login", json={"email": "admin@test.edu", "password": "Pass@1234"})
        adm_headers = {"Authorization": f"Bearer {adm_res.json()['access_token']}"}
        users = client.get("/api/admin/users", headers=adm_headers).json()
        target = next(u for u in users if u["email"] == "student@test.edu")
        susp = client.patch(f"/api/admin/users/{target['id']}/suspend", json={"suspend": True}, headers=adm_headers)
        assert susp.status_code == 200
        assert susp.json()["is_active"] is False
    finally:
        app.dependency_overrides.clear()
        test_engine.dispose()
