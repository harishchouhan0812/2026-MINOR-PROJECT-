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
    CareerPath,
    College,
    Competition,
    Department,
    LearningActivity,
    RewardItem,
    Role,
    Student,
    StudentGoal,
    StudentProfile,
    Subject,
    User,
)


def _setup_client(tmp_path):
    db_path = tmp_path / "test_new_features.db"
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
        r_stu = Role(name="student")
        r_fac = Role(name="faculty")
        db.add_all([r_stu, r_fac])
        db.flush()

        college = College(name="Demo Institute", code="DI")
        db.add(college)
        db.flush()

        dept = Department(college_id=college.id, name="Computer Science", code="CSE")
        db.add(dept)
        db.flush()

        cp = CareerPath(name="Software Engineering", description="Backend & Algorithms")
        db.add(cp)
        db.flush()

        u_stu = User(
            email="stu1@test.edu",
            hashed_password=hash_password("Pass@1234"),
            full_name="Aarav Mehta",
            role_id=r_stu.id,
            is_active=True,
            is_approved=True,
            approval_status="approved",
        )
        u_peer = User(
            email="peer@test.edu",
            hashed_password=hash_password("Pass@1234"),
            full_name="Peer Topper",
            role_id=r_stu.id,
            is_active=True,
            is_approved=True,
            approval_status="approved",
        )
        u_fac = User(
            email="fac1@test.edu",
            hashed_password=hash_password("Pass@1234"),
            full_name="Prof. Ananya",
            role_id=r_fac.id,
            is_active=True,
            is_approved=True,
            approval_status="approved",
        )
        db.add_all([u_stu, u_peer, u_fac])
        db.flush()

        stu = Student(user_id=u_stu.id, college_id=college.id, department_id=dept.id, student_code="CSE01", semester=4)
        peer = Student(user_id=u_peer.id, college_id=college.id, department_id=dept.id, student_code="CSE02", semester=4)
        db.add_all([stu, peer])
        db.flush()

        db.add(StudentProfile(student_id=stu.id, career_path_id=cp.id, bio="PRIVATE_BIO_SECRET"))
        db.add(StudentProfile(student_id=peer.id, career_path_id=cp.id, rank_visibility=True))

        subj = Subject(department_id=dept.id, code="CS401", name="Data Structures", semester=4)
        db.add(subj)
        db.flush()

        assmt = Assessment(subject_id=subj.id, name="Midterm", assessment_type="theory", max_marks=100.0, academic_session="2025-26")
        db.add(assmt)
        db.flush()

        db.add(AssessmentResult(assessment_id=assmt.id, student_id=stu.id, marks_obtained=52.0))
        db.add(AssessmentResult(assessment_id=assmt.id, student_id=peer.id, marks_obtained=90.0))
        db.add(AttendanceSummary(student_id=stu.id, subject_id=subj.id, academic_session="2025-26", attended=14, conducted=20))
        db.add(StudentGoal(student_id=stu.id, title="Revise Trees", status="completed"))
        db.add(LearningActivity(student_id=stu.id, activity_type="study", title="Solved 3 problems", occurred_on=assmt.scheduled_at or __import__("datetime").date.today()))

        comp = Competition(
            slug="goal-sprint-test",
            title="Goal Sprint",
            subtitle="Complete 1 goal",
            description="Test arena",
            category="Execution",
            metric_type="goals",
            target_value=1,
            reward_xp=250,
            badge_code="goal_sprint_win",
        )
        reward = RewardItem(
            slug="shield-test",
            title="Streak Shield",
            description="Test reward",
            category="Power-Up",
            cost_xp=100,
            icon_name="shield",
        )
        db.add_all([comp, reward])
        db.commit()
        return TestClient(app), test_engine, stu.id, comp.id, reward.id, dept.id
    finally:
        db.close()


def test_public_catalog_mentor_faculty_competitions_simulator(tmp_path):
    client, engine, stu_id, comp_id, reward_id, dept_id = _setup_client(tmp_path)
    try:
        # 1. Public catalog endpoints work without auth (for /register)
        assert client.get("/api/catalog/departments").status_code == 200
        cp_res = client.get("/api/catalog/career-paths")
        assert cp_res.status_code == 200
        assert cp_res.json()[0]["name"] == "Software Engineering"

        # Register new student
        reg = client.post(
            "/api/auth/register",
            json={
                "email": "newstu@test.edu",
                "password": "Password@123",
                "full_name": "New Scholar",
                "student_code": "CSE99",
                "department_id": dept_id,
                "semester": 2,
            },
        )
        assert reg.status_code == 200
        assert reg.json()["user"]["role"] == "student"

        # Login seeded student
        login_res = client.post("/api/auth/login", json={"email": "stu1@test.edu", "password": "Pass@1234"})
        stu_h = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

        # 2. Personal AI Mentor: built-in fallback works + config + convert goal
        chat_res = client.post("/api/mentor/chat", json={"message": "Create a 7-day study plan for me"}, headers=stu_h)
        assert chat_res.status_code == 200
        assert "Data Structures" in chat_res.json()["content"]

        cfg_put = client.put(
            "/api/mentor/config",
            json={"provider": "openai", "model_name": "gpt-4o-mini", "api_key": "sk-test1234567890", "persona": "exam_coach"},
            headers=stu_h,
        )
        assert cfg_put.status_code == 200
        assert cfg_put.json()["has_api_key"] is True
        assert cfg_put.json()["masked_api_key"].startswith("sk-t")

        cfg_del = client.delete("/api/mentor/config", headers=stu_h)
        assert cfg_del.status_code == 200

        goal_res = client.post(
            "/api/mentor/convert-goal",
            json={"title": "Mentor Plan", "advice_content": "- Review Trees\n- Solve 5 problems"},
            headers=stu_h,
        )
        assert goal_res.status_code == 200
        assert goal_res.json()["tasks_count"] == 2

        # 3. Competitions, Badges & Rewards
        ov = client.get("/api/competitions/overview", headers=stu_h)
        assert ov.status_code == 200
        assert ov.json()["wallet"]["available_xp"] > 0

        assert client.post(f"/api/competitions/{comp_id}/join", headers=stu_h).status_code == 200
        claim = client.post(f"/api/competitions/{comp_id}/claim", headers=stu_h)
        assert claim.status_code == 200
        assert claim.json()["reward_xp"] == 250

        redeem = client.post(f"/api/competitions/rewards/{reward_id}/redeem", headers=stu_h)
        assert redeem.status_code == 200
        assert redeem.json()["voucher_code"].startswith("SOS-")

        # 4. Digital Twin Simulator
        base = client.get("/api/simulator/baseline", headers=stu_h)
        assert base.status_code == 200
        assert base.json()["overall_percentage"] == 52.0
        assert len(base.json()["peer_squad"]) >= 1

        pred = client.post(
            "/api/simulator/predict",
            json={"subject_adjustments": {"Data Structures": 85.0}, "target_attendance": 90.0, "extra_weekly_sessions": 3, "goals_to_complete": 1},
            headers=stu_h,
        )
        assert pred.status_code == 200
        assert pred.json()["projected"]["overall_percentage"] == 85.0
        assert pred.json()["projected"]["risk_drop"] > 0

        # 5. Faculty Command Center & Closed-Loop Interventions
        fac_login = client.post("/api/auth/login", json={"email": "fac1@test.edu", "password": "Pass@1234"})
        fac_h = {"Authorization": f"Bearer {fac_login.json()['access_token']}"}

        fac_ov = client.get("/api/faculty/overview", headers=fac_h)
        assert fac_ov.status_code == 200
        assert fac_ov.json()["kpis"]["total_students"] >= 2

        tel = client.get(f"/api/faculty/students/{stu_id}/telemetry", headers=fac_h)
        assert tel.status_code == 200
        assert "PRIVATE_BIO_SECRET" not in str(tel.json())

        iv_create = client.post(
            "/api/faculty/interventions",
            json={"student_id": stu_id, "playbook_type": "1on1_advising", "title": "Midterm Recovery", "priority": "high", "notes": "Meet Tuesday"},
            headers=fac_h,
        )
        assert iv_create.status_code == 200
        iv_id = iv_create.json()["id"]

        iv_patch = client.patch(f"/api/faculty/interventions/{iv_id}", json={"status": "resolved"}, headers=fac_h)
        assert iv_patch.status_code == 200
        assert iv_patch.json()["status"] == "resolved"
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
