"""Generate 500 student STUDENT OS CSV dataset.

Run from the repository root:
    python dataset/generate_dataset_500.py
"""

from __future__ import annotations

import csv
import random
from pathlib import Path

OUT = Path(__file__).parent


def write_csv(name: str, rows: list[dict]) -> None:
    if not rows:
        raise ValueError(f"{name} has no rows")
    path = OUT / name
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    print(f"wrote {path.name} ({len(rows)} rows)")


def main() -> None:
    write_csv(
        "colleges.csv",
        [{"id": 1, "name": "Northridge Institute of Technology", "code": "NIT"}],
    )
    write_csv(
        "departments.csv",
        [
            {"id": 1, "college_id": 1, "name": "Computer Science and Engineering", "code": "CSE"},
            {"id": 2, "college_id": 1, "name": "Information Technology", "code": "IT"},
        ],
    )
    write_csv(
        "career_paths.csv",
        [
            {"id": 1, "name": "Backend Developer", "description": "Server-side application design, APIs, and data stores."},
            {"id": 2, "name": "Frontend Developer", "description": "User interface engineering with component-based web stacks."},
            {"id": 3, "name": "Data Analyst", "description": "Data cleaning, analysis, and communication of findings."},
            {"id": 4, "name": "Cybersecurity Analyst", "description": "Defensive security operations and secure system practice."},
        ],
    )
    write_csv(
        "career_skills.csv",
        [
            {"id": 1, "career_path_id": 1, "skill_name": "Python", "importance": "core"},
            {"id": 2, "career_path_id": 1, "skill_name": "SQL", "importance": "core"},
            {"id": 3, "career_path_id": 1, "skill_name": "APIs", "importance": "core"},
            {"id": 4, "career_path_id": 1, "skill_name": "Database management", "importance": "core"},
            {"id": 5, "career_path_id": 1, "skill_name": "Git", "importance": "core"},
            {"id": 6, "career_path_id": 1, "skill_name": "Backend frameworks", "importance": "core"},
            {"id": 7, "career_path_id": 2, "skill_name": "JavaScript", "importance": "core"},
            {"id": 8, "career_path_id": 2, "skill_name": "React", "importance": "core"},
            {"id": 9, "career_path_id": 2, "skill_name": "CSS", "importance": "core"},
            {"id": 10, "career_path_id": 2, "skill_name": "Git", "importance": "core"},
            {"id": 11, "career_path_id": 2, "skill_name": "Accessibility", "importance": "supporting"},
            {"id": 12, "career_path_id": 3, "skill_name": "Python", "importance": "core"},
            {"id": 13, "career_path_id": 3, "skill_name": "SQL", "importance": "core"},
            {"id": 14, "career_path_id": 3, "skill_name": "Pandas", "importance": "core"},
            {"id": 15, "career_path_id": 3, "skill_name": "Statistics", "importance": "core"},
            {"id": 16, "career_path_id": 3, "skill_name": "Data visualization", "importance": "core"},
            {"id": 17, "career_path_id": 4, "skill_name": "Networking", "importance": "core"},
            {"id": 18, "career_path_id": 4, "skill_name": "Linux", "importance": "core"},
            {"id": 19, "career_path_id": 4, "skill_name": "Security fundamentals", "importance": "core"},
            {"id": 20, "career_path_id": 4, "skill_name": "Python", "importance": "supporting"},
        ],
    )

    subjects = [
        {"id": 1, "department_id": 1, "code": "CS501", "name": "Data Structures and Algorithms", "semester": 5},
        {"id": 2, "department_id": 1, "code": "CS502", "name": "Database Management Systems", "semester": 5},
        {"id": 3, "department_id": 1, "code": "CS503", "name": "Operating Systems", "semester": 5},
        {"id": 4, "department_id": 1, "code": "CS504", "name": "Computer Networks", "semester": 5},
        {"id": 5, "department_id": 1, "code": "CS505", "name": "Software Engineering", "semester": 5},
        {"id": 6, "department_id": 2, "code": "IT501", "name": "Web Technologies", "semester": 5},
        {"id": 7, "department_id": 2, "code": "IT502", "name": "Database Management Systems", "semester": 5},
        {"id": 8, "department_id": 1, "code": "CS601", "name": "Compiler Design", "semester": 6},
        {"id": 9, "department_id": 2, "code": "IT601", "name": "Information Security", "semester": 6},
    ]
    write_csv("subjects.csv", subjects)

    topics = [
        (1, 1, "Arrays", 1), (2, 1, "Linked Lists", 2), (3, 1, "Trees", 3), (4, 1, "Graphs", 4),
        (5, 2, "ER Model", 1), (6, 2, "Normalization", 2), (7, 2, "SQL", 3), (8, 2, "Transactions", 4),
        (9, 3, "Processes", 1), (10, 3, "CPU Scheduling", 2), (11, 3, "Memory Management", 3), (12, 3, "Deadlocks", 4),
        (13, 4, "OSI Model", 1), (14, 4, "Routing", 2),
        (15, 6, "HTML and CSS", 1), (16, 6, "JavaScript", 2),
        (17, 7, "SQL", 1), (18, 7, "Normalization", 2),
        (19, 9, "Security Fundamentals", 1), (20, 9, "Access Control", 2),
    ]
    write_csv("topics.csv", [{"id": i, "subject_id": sid, "name": name, "order_index": order} for i, sid, name, order in topics])

    # Generate 500 students with realistic Indian names
    first_names = [
        "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Arnav", "Ayaan", "Krishna", "Ishaan",
        "Shaurya", "Atharv", "Advait", "Pranav", "Dhruv", "Aadhya", "Ananya", "Pari", "Anika", "Saanvi",
        "Sara", "Diya", "Ira", "Myra", "Riya", "Navya", "Priya", "Avni", "Shanaya", "Meera",
        "Kabir", "Rohan", "Aryan", "Dev", "Reyansh", "Kiaan", "Nisha", "Tara", "Zara", "Aadhira",
        "Anvi", "Divya", "Jiya", "Kiara", "Mira", "Neha", "Pooja", "Radhika", "Shreya", "Tanvi",
        "Abhay", "Adarsh", "Akash", "Amit", "Ankit", "Ashish", "Ayush", "Bharat", "Chetan", "Daksh",
        "Deepak", "Gaurav", "Harsh", "Hemant", "Jatin", "Karan", "Kartik", "Lokesh", "Manish", "Mohit",
        "Nakul", "Nikhil", "Omkar", "Pankaj", "Prakash", "Rahul", "Rajat", "Ravi", "Sachin", "Sahil",
        "Sameer", "Sandeep", "Sanjay", "Saurabh", "Shiv", "Sumit", "Suresh", "Tarun", "Uday", "Varun",
        "Vikas", "Vinay", "Vishal", "Yash", "Yogesh", "Aditi", "Anjali", "Ankita", "Aparna", "Bhavna"
    ]
    
    last_names = [
        "Sharma", "Verma", "Patel", "Kumar", "Singh", "Gupta", "Mehta", "Jain", "Agarwal", "Reddy",
        "Rao", "Iyer", "Nair", "Pillai", "Menon", "Khan", "Chopra", "Kapoor", "Malhotra", "Bhatia",
        "Joshi", "Desai", "Shah", "Gandhi", "Thakur", "Pandey", "Mishra", "Saxena", "Chawla", "Sethi",
        "Arora", "Kohli", "Bansal", "Goyal", "Mittal", "Ahluwalia", "Bajaj", "Taneja", "Khanna", "Sood",
        "Dutta", "Sengupta", "Chatterjee", "Mukherjee", "Banerjee", "Das", "Bose", "Roy", "Sinha", "Ghosh"
    ]
    
    patterns = ["improving", "declining", "theory_practical", "inconsistent", "balanced", "insufficient", "career_gap", "topic_gap"]
    departments = [1, 1, 1, 2]  # 75% CSE, 25% IT
    semesters = [4, 5, 5, 5, 6]  # Mostly semester 5
    
    students = []
    for i in range(1, 501):
        first = random.choice(first_names)
        last = random.choice(last_names)
        full_name = f"{first} {last}"
        dept = random.choice(departments)
        dept_code = "CSE" if dept == 1 else "IT"
        email = f"{first.lower()}.{last.lower()}{i}@studentos.demo"
        student_code = f"STU-{dept_code}-{1000+i}"
        semester = random.choice(semesters)
        pattern = random.choice(patterns)
        
        students.append((i, student_code, full_name, email, dept, semester, pattern))
    
    write_csv("students.csv", [
        {"id": i, "student_code": code, "full_name": name, "email": email, "department_id": dept, "semester": sem, "pattern": pattern}
        for i, code, name, email, dept, sem, pattern in students
    ])

    # Generate student profiles
    bios = [
        "Interested in software development.", "Wants to become a backend developer.",
        "Passionate about web technologies.", "Exploring data science and analytics.",
        "Focus on cybersecurity.", "Learning full-stack development.",
        "Interested in cloud computing.", "Exploring AI and machine learning.",
    ]
    goals = [
        "Improve programming skills.", "Master data structures and algorithms.",
        "Build strong foundation in databases.", "Enhance practical coding abilities.",
        "Develop project portfolio.", "Strengthen problem-solving skills.",
        "Learn industry best practices.", "Prepare for competitive coding.",
    ]
    
    profiles = []
    for i in range(1, 501):
        profiles.append({
            "id": i, "student_id": i, "career_path_id": random.randint(1, 4),
            "bio": random.choice(bios), "personal_goals_text": random.choice(goals)
        })
    write_csv("student_profiles.csv", profiles)

    # Generate enrollments
    enrollments = []
    eid = 1
    cse_sem5 = [1, 2, 3, 4, 5]
    cse_sem6 = [8]
    it_sem5 = [6, 7]
    it_sem6 = [9]
    
    for i in range(1, 501):
        student = students[i-1]
        dept = student[4]
        semester = student[5]
        
        if dept == 1:  # CSE
            subjects_list = cse_sem5 if semester == 5 else cse_sem6
        else:  # IT
            subjects_list = it_sem5 if semester == 5 else it_sem6
        
        for sub in subjects_list:
            enrollments.append({"id": eid, "student_id": i, "subject_id": sub, "academic_session": "2025-26-odd"})
            eid += 1
    
    write_csv("enrollments.csv", enrollments)

    assessments = [
        {"id": 1, "subject_id": 1, "name": "DSA Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-12", "academic_session": "2025-26-odd"},
        {"id": 2, "subject_id": 1, "name": "DSA Midterm", "assessment_type": "theory", "max_marks": 50, "scheduled_at": "2025-09-20", "academic_session": "2025-26-odd"},
        {"id": 3, "subject_id": 1, "name": "DSA Quiz 2", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-10-18", "academic_session": "2025-26-odd"},
        {"id": 4, "subject_id": 1, "name": "DSA Lab 1", "assessment_type": "practical", "max_marks": 25, "scheduled_at": "2025-08-25", "academic_session": "2025-26-odd"},
        {"id": 5, "subject_id": 1, "name": "DSA Lab 2", "assessment_type": "practical", "max_marks": 25, "scheduled_at": "2025-10-05", "academic_session": "2025-26-odd"},
        {"id": 6, "subject_id": 2, "name": "DBMS Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-14", "academic_session": "2025-26-odd"},
        {"id": 7, "subject_id": 2, "name": "DBMS Midterm", "assessment_type": "theory", "max_marks": 50, "scheduled_at": "2025-09-22", "academic_session": "2025-26-odd"},
        {"id": 8, "subject_id": 2, "name": "DBMS Lab 1", "assessment_type": "practical", "max_marks": 25, "scheduled_at": "2025-09-02", "academic_session": "2025-26-odd"},
        {"id": 9, "subject_id": 3, "name": "OS Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-16", "academic_session": "2025-26-odd"},
        {"id": 10, "subject_id": 3, "name": "OS Midterm", "assessment_type": "theory", "max_marks": 50, "scheduled_at": "2025-09-24", "academic_session": "2025-26-odd"},
        {"id": 11, "subject_id": 3, "name": "OS Lab 1", "assessment_type": "practical", "max_marks": 25, "scheduled_at": "2025-09-04", "academic_session": "2025-26-odd"},
        {"id": 12, "subject_id": 4, "name": "CN Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-18", "academic_session": "2025-26-odd"},
        {"id": 13, "subject_id": 5, "name": "SE Assignment 1", "assessment_type": "mixed", "max_marks": 30, "scheduled_at": "2025-09-10", "academic_session": "2025-26-odd"},
        {"id": 14, "subject_id": 6, "name": "Web Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-20", "academic_session": "2025-26-odd"},
        {"id": 15, "subject_id": 6, "name": "Web Lab 1", "assessment_type": "practical", "max_marks": 25, "scheduled_at": "2025-09-06", "academic_session": "2025-26-odd"},
        {"id": 16, "subject_id": 7, "name": "IT DBMS Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-21", "academic_session": "2025-26-odd"},
        {"id": 17, "subject_id": 8, "name": "Compiler Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-22", "academic_session": "2025-26-odd"},
        {"id": 18, "subject_id": 9, "name": "InfoSec Quiz 1", "assessment_type": "theory", "max_marks": 20, "scheduled_at": "2025-08-23", "academic_session": "2025-26-odd"},
    ]
    write_csv("assessments.csv", assessments)

    # Generate realistic assessment results with proper performance tiers
    # We'll assign students to performance tiers to ensure realistic rankings
    results = []
    rid = 1

    def marks_from_percent(percent: float, max_marks: int) -> float:
        return round(max_marks * percent / 100, 1)

    def add_result(student_id: int, assessment_id: int, percent: float, max_marks: int, recorded_at: str) -> None:
        nonlocal rid
        results.append({
            "id": rid, "assessment_id": assessment_id, "student_id": student_id,
            "marks_obtained": marks_from_percent(percent, max_marks), "recorded_at": recorded_at,
        })
        rid += 1
    
    # Assign performance tiers: Top 15% (85-95%), Good 30% (75-85%), Average 40% (60-75%), Struggling 15% (45-60%)
    performance_tiers = []
    for i in range(1, 501):
        if i <= 75:  # Top 15% - High performers
            performance_tiers.append(("excellent", 85, 95))
        elif i <= 225:  # Next 30% - Good performers
            performance_tiers.append(("good", 75, 85))
        elif i <= 425:  # Next 40% - Average performers
            performance_tiers.append(("average", 60, 75))
        else:  # Bottom 15% - Struggling
            performance_tiers.append(("struggling", 45, 60))
    
    # Shuffle to randomize assignment
    random.shuffle(performance_tiers)
    
    for i in range(1, 501):
        student = students[i-1]
        pattern = student[6]
        dept = student[4]
        semester = student[5]
        
        # Get performance tier for this student
        tier_name, min_score, max_score = performance_tiers[i-1]
        base_perf = random.randint(min_score, max_score)
        
        if dept == 1 and semester == 5:  # CSE Sem 5
            if pattern == "improving":
                # Start lower, improve over time
                perfs = [
                    max(base_perf - 10, min_score),
                    base_perf,
                    min(base_perf + 5, max_score)
                ]
            elif pattern == "declining":
                # Start higher, decline over time
                perfs = [
                    min(base_perf + 10, max_score),
                    base_perf,
                    max(base_perf - 10, min_score)
                ]
            elif pattern == "inconsistent":
                # Vary significantly
                perfs = [
                    random.randint(min_score, max_score),
                    random.randint(min_score, max_score),
                    random.randint(min_score, max_score)
                ]
            else:
                # Consistent performance around base
                perfs = [
                    base_perf + random.randint(-3, 3),
                    base_perf + random.randint(-3, 3),
                    base_perf + random.randint(-3, 3)
                ]
            
            # Ensure within tier bounds
            perfs = [min(max(p, min_score), max_score) for p in perfs]
            
            # DSA Theory
            add_result(i, 1, perfs[0], 20, "2025-08-13")
            add_result(i, 2, perfs[1], 50, "2025-09-21")
            add_result(i, 3, perfs[2], 20, "2025-10-19")
            
            # DSA Practical
            if pattern == "theory_practical":
                # Weak in practical
                practical_adj = -15
            else:
                practical_adj = random.randint(-5, 5)
            
            prac1 = min(max(perfs[0] + practical_adj, min_score - 10), max_score)
            prac2 = min(max(perfs[1] + practical_adj, min_score - 10), max_score)
            add_result(i, 4, prac1, 25, "2025-08-26")
            add_result(i, 5, prac2, 25, "2025-10-06")
            
            # Other subjects - stay within performance tier
            for aid, max_m, date in [(6, 20, "2025-08-15"), (7, 50, "2025-09-23"), (8, 25, "2025-09-03")]:
                score = random.randint(min_score, max_score)
                add_result(i, aid, score, max_m, date)
            
            for aid, max_m, date in [(9, 20, "2025-08-17"), (10, 50, "2025-09-25"), (11, 25, "2025-09-05")]:
                score = random.randint(min_score, max_score)
                add_result(i, aid, score, max_m, date)
            
            add_result(i, 12, random.randint(min_score, max_score), 20, "2025-08-19")
            add_result(i, 13, random.randint(min_score, max_score), 30, "2025-09-11")
            
        elif dept == 1 and semester == 6:  # CSE Sem 6
            add_result(i, 17, random.randint(min_score, max_score), 20, "2025-08-23")
        elif dept == 2 and semester == 5:  # IT Sem 5
            add_result(i, 14, random.randint(min_score, max_score), 20, "2025-08-21")
            add_result(i, 15, random.randint(min_score, max_score), 25, "2025-09-07")
            add_result(i, 16, random.randint(min_score, max_score), 20, "2025-08-22")
        elif dept == 2 and semester == 6:  # IT Sem 6
            add_result(i, 18, random.randint(min_score, max_score), 20, "2025-08-24")

    write_csv("assessment_results.csv", results)

    # Generate topic scores matching performance tiers
    topic_scores = []
    tid = 1

    def add_topic(student_id: int, topic_id: int, percent: float, source: str, assessment_id: str, scored_at: str) -> None:
        nonlocal tid
        topic_scores.append({
            "id": tid, "student_id": student_id, "topic_id": topic_id, "assessment_id": assessment_id,
            "score_percent": percent, "source": source, "scored_at": scored_at,
        })
        tid += 1
    
    for i in range(1, 501):
        student = students[i-1]
        dept = student[4]
        semester = student[5]
        pattern = student[6]
        
        # Use same performance tier
        tier_name, min_score, max_score = performance_tiers[i-1]
        
        if dept == 1 and semester == 5:
            # DSA topics: Arrays, Linked Lists, Trees, Graphs (1, 2, 3, 4)
            base = random.randint(min_score, max_score)
            
            if pattern == "topic_gap":
                # Weak in graphs specifically
                scores = [
                    min(base + 5, max_score),
                    base,
                    base,
                    max(base - 20, min_score - 10)
                ]
            else:
                # Normal variation within tier
                scores = [base + random.randint(-5, 5) for _ in range(4)]
            
            # Ensure scores stay reasonable
            scores = [min(max(s, min_score - 10), max_score + 5) for s in scores]
            
            for topic_id, pct in zip([1, 2, 3, 4], scores):
                add_topic(i, topic_id, pct, "assessment", "2", "2025-09-21")
            
            # DBMS topics: ER Model, Normalization, SQL, Transactions (5, 6, 7, 8)
            dbms_base = random.randint(min_score, max_score)
            dbms_scores = [dbms_base + random.randint(-5, 5) for _ in range(4)]
            dbms_scores = [min(max(s, min_score - 10), max_score + 5) for s in dbms_scores]
            
            for topic_id, pct in zip([5, 6, 7, 8], dbms_scores):
                add_topic(i, topic_id, pct, "assessment", "7", "2025-09-23")

    write_csv("topic_scores.csv", topic_scores)

    # Generate attendance
    attendance = []
    aid = 1
    
    for i in range(1, 501):
        student = students[i-1]
        dept = student[4]
        semester = student[5]
        
        total_classes = 42
        attendance_pct = random.randint(60, 100)
        attended = int(total_classes * attendance_pct / 100)
        
        if dept == 1 and semester == 5:
            subjects_list = [1, 2, 3, 4, 5]
        elif dept == 1 and semester == 6:
            subjects_list = [8]
        elif dept == 2 and semester == 5:
            subjects_list = [6, 7]
        else:
            subjects_list = [9]
        
        for sub in subjects_list:
            attendance.append({
                "id": aid, "student_id": i, "subject_id": sub, "academic_session": "2025-26-odd",
                "attended": attended, "conducted": total_classes,
                "period_start": "2025-08-01", "period_end": "2025-10-31",
            })
            aid += 1
    
    write_csv("attendance_summaries.csv", attendance)

    # Student skills, goals, and activities (sample data for first 50 students)
    student_skills = []
    sid = 1
    skills = ["Python", "Java", "JavaScript", "SQL", "React", "Node.js", "Git", "Linux"]
    for i in range(1, 51):
        for skill in random.sample(skills, random.randint(2, 4)):
            student_skills.append({
                "id": sid, "student_id": i, "skill_name": skill,
                "self_level": random.randint(1, 5), "is_self_reported": "true"
            })
            sid += 1
    write_csv("student_skills.csv", student_skills)
    
    # Sample goals for first 20 students
    goals = []
    for i in range(1, 21):
        goals.append({
            "id": i, "student_id": i, "title": f"Improve programming skills",
            "description": "Practice daily coding problems", "status": "active",
            "deadline": "2025-12-31", "created_at": "2025-10-20"
        })
    write_csv("student_goals.csv", goals)
    # Create goal tasks with valid data
    goal_tasks = []
    for i in range(1, 21):
        goal_tasks.append({
            "id": i, "goal_id": i, "title": "Complete daily practice", 
            "day_index": 1, "is_complete": "true", "completed_at": "2025-10-21"
        })
    write_csv("goal_tasks.csv", goal_tasks)
    
    # Placeholder diagnostic data
    write_csv("diagnostic_questions.csv", [{
        "id": 1, "subject_id": 1, "topic_id": 1, "question": "Sample question?",
        "option_a": "A", "option_b": "B", "option_c": "C", "option_d": "D",
        "correct_option": "B", "difficulty": "easy", "is_reviewed": "false", "is_placeholder": "true"
    }])
    write_csv("diagnostic_attempts.csv", [{
        "id": 1, "student_id": 1, "subject_id": 1, "topic_id": 1,
        "started_at": "2025-10-21T09:00:00", "submitted_at": "2025-10-21T09:12:00", "score_percent": 75
    }])
    write_csv("diagnostic_responses.csv", [{
        "id": 1, "attempt_id": 1, "question_id": 1, "selected_option": "B", "is_correct": "true"
    }])
    
    # Sample learning activities - more for high performers
    activities = []
    act_id = 1
    types = ["study", "practice", "revision", "project", "reading"]
    
    for i in range(1, 501):
        # High performers get more activities
        tier_name, _, _ = performance_tiers[i-1]
        
        if tier_name == "excellent":
            num_days = random.randint(15, 25)  # Very active
        elif tier_name == "good":
            num_days = random.randint(10, 18)  # Active
        elif tier_name == "average":
            num_days = random.randint(5, 12)   # Moderate
        else:
            num_days = random.randint(2, 8)    # Less active
        
        # Generate activities for random days in October
        for day in random.sample(range(1, 31), min(num_days, 30)):
            activities.append({
                "id": act_id, "student_id": i, "activity_type": random.choice(types),
                "title": f"{random.choice(['Completed', 'Practiced', 'Reviewed', 'Studied'])} {random.choice(['DSA problems', 'DBMS concepts', 'OS topics', 'Network protocols', 'coding exercises'])}",
                "occurred_on": f"2025-10-{day:02d}", "metadata": ""
            })
            act_id += 1
    
    write_csv("learning_activities.csv", activities)
    
    print("\nDataset generation complete!")
    print(f"Generated {len(students)} students with complete academic records")


if __name__ == "__main__":
    main()
