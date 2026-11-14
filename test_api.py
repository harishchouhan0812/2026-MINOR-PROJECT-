"""Quick API test script to verify end-to-end workflow"""
import requests
import json

BASE_URL = "http://127.0.0.1:8001/api"

def test_login():
    """Test login with demo student account"""
    print("🔐 Testing login...")
    response = requests.post(
        f"{BASE_URL}/auth/login",
        json={
            "email": "aarav.mehta@studentos.demo",
            "password": "Student@123"
        }
    )
    assert response.status_code == 200, f"Login failed: {response.text}"
    data = response.json()
    assert "access_token" in data
    assert data["user"]["role"] == "student"
    print(f"✅ Login successful! User: {data['user']['full_name']}")
    return data["access_token"]

def test_dashboard(token):
    """Test student dashboard endpoint"""
    print("\n📊 Testing dashboard...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/dashboard/student", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "academic" in data
    assert "intelligence" in data
    print(f"✅ Dashboard loaded!")
    print(f"   Overall: {data['academic']['overall']}%")
    print(f"   Insights detected: {data['intelligence']['insight_count']}")
    return data

def test_insights(token):
    """Test insights detection"""
    print("\n🧠 Testing grey area detection...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/insights", headers=headers)
    assert response.status_code == 200
    insights = response.json()
    print(f"✅ Detected {len(insights)} insights")
    for insight in insights[:3]:  # Show first 3
        print(f"   - {insight['category']}: {insight['title']}")
        print(f"     Confidence: {insight['confidence']}, Priority: {insight['priority']}")
    return insights

def test_diagnostics(token):
    """Test diagnostic quiz system"""
    print("\n📝 Testing diagnostics...")
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get subjects
    response = requests.get(f"{BASE_URL}/diagnostics/subjects", headers=headers)
    assert response.status_code == 200
    subjects = response.json()
    print(f"✅ Found {len(subjects)} subjects available for diagnostics")
    
    if subjects:
        # Get topics for first subject
        subject_id = subjects[0]["id"]
        response = requests.get(
            f"{BASE_URL}/diagnostics/topics",
            headers=headers,
            params={"subject_id": subject_id}
        )
        assert response.status_code == 200
        topics = response.json()
        print(f"✅ Found {len(topics)} topics for {subjects[0]['name']}")
    
    return True

def test_goals(token):
    """Test goals/planner"""
    print("\n🎯 Testing goals planner...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/goals", headers=headers)
    assert response.status_code == 200
    goals = response.json()
    print(f"✅ Found {len(goals)} existing goals")
    for goal in goals[:2]:
        print(f"   - {goal['title']} ({goal['progress']}% complete)")
    return goals

def test_growth(token):
    """Test growth tracker"""
    print("\n📈 Testing growth tracker...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/growth", headers=headers)
    assert response.status_code == 200
    data = response.json()
    print(f"✅ Growth tracker loaded!")
    print(f"   Weekly activity: {data['weekly_activity']}")
    print(f"   Monthly activity: {data['monthly_activity']}")
    print(f"   Active goals: {data['active_goals']}")
    return data

def test_profile(token):
    """Test profile endpoint"""
    print("\n👤 Testing profile...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/students/me", headers=headers)
    assert response.status_code == 200
    profile = response.json()
    print(f"✅ Profile loaded!")
    print(f"   Student: {profile['full_name']}")
    print(f"   Department: {profile['department']}")
    print(f"   Career Path: {profile.get('career_path', 'Not set')}")
    print(f"   Skills: {len(profile['skills'])} self-reported")
    return profile

def test_catalog():
    """Test public catalog endpoints"""
    print("\n📚 Testing catalog...")
    response = requests.get(f"{BASE_URL}/catalog/departments")
    assert response.status_code == 200
    departments = response.json()
    print(f"✅ Found {len(departments)} departments")
    for dept in departments:
        print(f"   - {dept['name']} ({dept['code']})")
    return departments

def main():
    print("="*60)
    print("STUDENT OS - End-to-End API Test")
    print("="*60)
    
    try:
        # Test authentication
        token = test_login()
        
        # Test main features
        dashboard = test_dashboard(token)
        insights = test_insights(token)
        test_diagnostics(token)
        goals = test_goals(token)
        growth = test_growth(token)
        profile = test_profile(token)
        
        # Test public endpoints
        test_catalog()
        
        print("\n" + "="*60)
        print("✅ ALL TESTS PASSED!")
        print("="*60)
        print("\n📋 Summary:")
        print(f"   - Authentication: Working")
        print(f"   - Dashboard: {len(dashboard['academic']['subjects'])} subjects")
        print(f"   - Grey Area Detection: {len(insights)} insights")
        print(f"   - Goals: {len(goals)} active goals")
        print(f"   - Profile: Complete with {len(profile['skills'])} skills")
        print(f"   - Diagnostics: Available")
        print(f"   - Growth Tracker: {growth['monthly_activity']} activities this month")
        
        print("\n🚀 STUDENT OS is fully functional!")
        
    except AssertionError as e:
        print(f"\n❌ TEST FAILED: {e}")
        return 1
    except requests.exceptions.ConnectionError:
        print(f"\n❌ CONNECTION FAILED: Is the backend running on {BASE_URL}?")
        return 1
    except Exception as e:
        print(f"\n❌ UNEXPECTED ERROR: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())
