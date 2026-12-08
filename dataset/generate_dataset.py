"""Generate the fictional STUDENT OS CSV dataset.

Run from the repository root:
    python dataset/generate_dataset.py
"""

from __future__ import annotations

import csv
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
            {
                "id": 1,
                "name": "Backend Developer",
                "description": "Server-side application design, APIs, and data stores.",
            },
            {
                "id": 2,
                "name": "Frontend Developer",
                "description": "User interface engineering with component-based web stacks.",
            },
            {
                "id": 3,
                "name": "Data Analyst",
                "description": "Data cleaning, analysis, and communication of findings.",
            },
            {
                "id": 4,
                "name": "Cybersecurity Analyst",
                "description": "Defensive security operations and secure system practice.",
            },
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
        (1, 1, "Arrays", 1),
        (2, 1, "Linked Lists", 2),
        (3, 1, "Trees", 3),
        (4, 1, "Graphs", 4),
        (5, 2, "ER Model", 1),
        (6, 2, "Normalization", 2),
        (7, 2, "SQL", 3),
        (8, 2, "Transactions", 4),
        (9, 3, "Processes", 1),
        (10, 3, "CPU Scheduling", 2),
        (11, 3, "Memory Management", 3),
        (12, 3, "Deadlocks", 4),
        (13, 4, "OSI Model", 1),
        (14, 4, "Routing", 2),
        (15, 6, "HTML and CSS", 1),
        (16, 6, "JavaScript", 2),
        (17, 7, "SQL", 1),
        (18, 7, "Normalization", 2),
        (19, 9, "Security Fundamentals", 1),
        (20, 9, "Access Control", 2),
    ]
    write_csv(
        "topics.csv",
        [
            {"id": i, "subject_id": sid, "name": name, "order_index": order}
            for i, sid, name, order in topics
        ],
    )

    # Generate 500 students with realistic Indian names
    import random
    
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
    write_csv(
        "students.csv",
        [
            {
                "id": i,
                "student_code": code,
                "full_name": name,
                "email": email,
                "department_id": dept,
                "semester": sem,
                "pattern": pattern,
            }
            for i, code, name, email, dept, sem, pattern in students
        ],
    )
    # Generate student profiles for all 500 students
    bios = [
        "Interested in software development.",
        "Wants to become a backend developer.",
        "Passionate about web technologies.",
        "Exploring data science and analytics.",
        "Focus on cybersecurity.",
        "Learning full-stack development.",
        "Interested in cloud computing.",
        "Exploring AI and machine learning.",
    ]
    goals = [
        "Improve programming skills.",
        "Master data structures and algorithms.",
        "Build strong foundation in databases.",
        "Enhance practical coding abilities.",
        "Develop project portfolio.",
        "Strengthen problem-solving skills.",
        "Learn industry best practices.",
        "Prepare for competitive coding.",
    ]
    
    profiles = []
    for i in range(1, 501):
        profiles.append({
            "id": i,
            "student_id": i,
            "career_path_id": random.randint(1, 4),
            "bio": random.choice(bios),
            "personal_goals_text": random.choice(goals)
        })
    write_csv("student_profiles.csv", profiles)

    # Generate enrollments for all students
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
            if semester == 5:
                subjects_list = cse_sem5
            else:
                subjects_list = cse_sem6
        else:  # IT
            if semester == 5:
                subjects_list = it_sem5
            else:
                subjects_list = it_sem6
        
        for sub in subjects_list:
            enrollments.append({
                "id": eid,
                "student_id": i,
                "subject_id": sub,
                "academic_session": "2025-26-odd",
            })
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

    # Percentage sequences for DSA theory quizzes 1, midterm, quiz 2.
    dsa_theory = {
        1: [52, 64, 78],  # improving
        2: [76, 71, 43],  # declining 33 points
        3: [84, 80, 82],  # strong theory
        4: [88, 41, 79],  # inconsistent
        5: [74, 76, 75],  # balanced
        9: [81, 77, 79],
        10: [48, 61, 72],
    }
    dsa_practical = {
        1: [58, 70],
        2: [68, 44],
        3: [48, 44],  # weak practical vs theory ~82
        4: [72, 50],
        5: [74, 76],
        9: [40, 38],  # graphs/practical weakness
        10: [55, 66],
    }
    dbms_theory = {
        1: [61, 73],
        2: [70, 54],
        3: [79, 81],
        4: [66, 62],
        5: [75, 74],
        9: [69, 71],
        10: [50, 68],
    }
    os_theory = {
        1: [67, 72],
        2: [60, 58],
        3: [77, 75],
        4: [80, 45],
        5: [73, 74],
        9: [71, 70],
        10: [63, 69],
    }

    def marks_from_percent(percent: float, max_marks: int) -> float:
        return round(max_marks * percent / 100, 1)

    results = []
    rid = 1

    def add_result(student_id: int, assessment_id: int, percent: float, max_marks: int, recorded_at: str) -> None:
        nonlocal rid
        results.append(
            {
                "id": rid,
                "assessment_id": assessment_id,
                "student_id": student_id,
                "marks_obtained": marks_from_percent(percent, max_marks),
                "recorded_at": recorded_at,
            }
        )
        rid += 1

    for sid, percents in dsa_theory.items():
        add_result(sid, 1, percents[0], 20, "2025-08-13")
        add_result(sid, 2, percents[1], 50, "2025-09-21")
        add_result(sid, 3, percents[2], 20, "2025-10-19")
    for sid, percents in dsa_practical.items():
        add_result(sid, 4, percents[0], 25, "2025-08-26")
        add_result(sid, 5, percents[1], 25, "2025-10-06")
    for sid, percents in dbms_theory.items():
        add_result(sid, 6, percents[0], 20, "2025-08-15")
        add_result(sid, 7, percents[1], 50, "2025-09-23")
    for sid in dbms_theory:
        practical = {1: 68, 2: 49, 3: 44, 4: 60, 5: 76, 9: 72, 10: 64}[sid]
        add_result(sid, 8, practical, 25, "2025-09-03")
    for sid, percents in os_theory.items():
        add_result(sid, 9, percents[0], 20, "2025-08-17")
        add_result(sid, 10, percents[1], 50, "2025-09-25")
    for sid in os_theory:
        practical = {1: 70, 2: 55, 3: 42, 4: 58, 5: 74, 9: 66, 10: 68}[sid]
        add_result(sid, 11, practical, 25, "2025-09-05")
    for sid, pct in {1: 71, 2: 62, 3: 78, 4: 54, 5: 73, 9: 69, 10: 70}.items():
        add_result(sid, 12, pct, 20, "2025-08-19")
    for sid, pct in {1: 76, 2: 68, 3: 80, 4: 71, 5: 75, 9: 72, 10: 74}.items():
        add_result(sid, 13, pct, 30, "2025-09-11")

    # Insufficient-data student: a single DBMS quiz only.
    add_result(6, 6, 64, 20, "2025-08-15")

    # IT students
    add_result(8, 14, 74, 20, "2025-08-21")
    add_result(8, 15, 71, 25, "2025-09-07")
    add_result(8, 16, 69, 20, "2025-08-22")
    add_result(11, 18, 77, 20, "2025-08-24")
    add_result(7, 17, 58, 20, "2025-08-23")

    write_csv("assessment_results.csv", results)

    topic_scores = []
    tid = 1

    def add_topic(student_id: int, topic_id: int, percent: float, source: str, assessment_id: str, scored_at: str) -> None:
        nonlocal tid
        topic_scores.append(
            {
                "id": tid,
                "student_id": student_id,
                "topic_id": topic_id,
                "assessment_id": assessment_id,
                "score_percent": percent,
                "source": source,
                "scored_at": scored_at,
            }
        )
        tid += 1

    # Generate realistic assessment results for all 500 students
    results = []
    rid = 1

    def marks_from_percent(percent: float, max_marks: int) -> float:
        return round(max_marks * percent / 100, 1)

    def add_result(student_id: int, assessment_id: int, percent: float, max_marks: int, recorded_at: str) -> None:
        nonlocal rid
        results.append({
            "id": rid,
            "assessment_id": assessment_id,
            "student_id": student_id,
            "marks_obtained": marks_from_percent(percent, max_marks),
            "recorded_at": recorded_at,
        })
        rid += 1
    
    # Generate results based on student pattern
    for i in range(1, 501):
        student = students[i-1]
        pattern = student[6]
        dept = student[4]
        semester = student[5]
        
        # Generate base performance (40-95%)
        base_perf = random.randint(40, 95)
        
        if dept == 1 and semester == 5:  # CSE Sem 5
            # DSA assessments (1, 2, 3, 4, 5)
            if pattern == "improving":
                perfs = [base_perf, base_perf + 8, base_perf + 15]
            elif pattern == "declining":
                perfs = [base_perf + 20, base_perf + 10, base_perf]
            elif pattern == "inconsistent":
                perfs = [base_perf + 15, base_perf - 10, base_perf + 12]
            else:
                perfs = [base_perf, base_perf + random.randint(-3, 3), base_perf + random.randint(-3, 3)]
            
            # Cap at 95%
            perfs = [min(p, 95) for p in perfs]
            
            # DSA Theory
            add_result(i, 1, perfs[0], 20, "2025-08-13")
            add_result(i, 2, perfs[1], 50, "2025-09-21")
            add_result(i, 3, perfs[2], 20, "2025-10-19")
            
            # DSA Practical
            practical_adj = -15 if pattern == "theory_practical" else random.randint(-5, 5)
            add_result(i, 4, min(max(perfs[0] + practical_adj, 30), 95), 25, "2025-08-26")
            add_result(i, 5, min(max(perfs[1] + practical_adj, 30), 95), 25, "2025-10-06")
            
            # DBMS assessments (6, 7, 8)
            dbms_base = random.randint(45, 90)
            add_result(i, 6, dbms_base, 20, "2025-08-15")
            add_result(i, 7, dbms_base + random.randint(-8, 8), 50, "2025-09-23")
            add_result(i, 8, dbms_base + random.randint(-5, 5), 25, "2025-09-03")
            
            # OS assessments (9, 10, 11)
            os_base = random.randint(45, 90)
            add_result(i, 9, os_base, 20, "2025-08-17")
            add_result(i, 10, os_base + random.randint(-8, 8), 50, "2025-09-25")
            add_result(i, 11, os_base + random.randint(-5, 5), 25, "2025-09-05")
            
            # CN and SE
            add_result(i, 12, random.randint(50, 90), 20, "2025-08-19")
            add_result(i, 13, random.randint(50, 90), 30, "2025-09-11")
            
        elif dept == 1 and semester == 6:  # CSE Sem 6
            add_result(i, 17, random.randint(50, 90), 20, "2025-08-23")
            
        elif dept == 2 and semester == 5:  # IT Sem 5
            add_result(i, 14, random.randint(50, 90), 20, "2025-08-21")
            add_result(i, 15, random.randint(50, 90), 25, "2025-09-07")
            add_result(i, 16, random.randint(50, 90), 20, "2025-08-22")
            
        elif dept == 2 and semester == 6:  # IT Sem 6
            add_result(i, 18, random.randint(50, 90), 20, "2025-08-24")

    write_csv("assessment_results.csv", results)

    student_skills = [
        (1, 1, "JavaScript", 4),
        (2, 1, "React", 3),
        (3, 1, "CSS", 4),
        (4, 1, "Git", 3),
        (5, 2, "Python", 3),
        (6, 2, "SQL", 2),
        (7, 2, "APIs", 2),
        (8, 2, "Database management", 2),
        (9, 2, "Git", 2),
        (10, 2, "Backend frameworks", 1),
        (11, 3, "Python", 4),
        (12, 3, "SQL", 3),
        (13, 3, "APIs", 2),
        (14, 3, "Git", 2),
        (15, 3, "Backend frameworks", 1),
        (16, 5, "Python", 4),
        (17, 5, "SQL", 4),
        (18, 5, "APIs", 3),
        (19, 5, "Database management", 3),
        (20, 5, "Git", 4),
        (21, 5, "Backend frameworks", 3),
        (22, 7, "Python", 3),
        (23, 7, "SQL", 1),
        (24, 7, "APIs", 1),
        (25, 7, "Git", 1),
        (26, 9, "Networking", 3),
        (27, 9, "Linux", 2),
        (28, 9, "Security fundamentals", 2),
    ]
    write_csv(
        "student_skills.csv",
        [
            {
                "id": i,
                "student_id": sid,
                "skill_name": skill,
                "self_level": level,
                "is_self_reported": "true",
            }
            for i, sid, skill, level in student_skills
        ],
    )

    write_csv(
        "student_goals.csv",
        [
            {
                "id": 1,
                "student_id": 2,
                "title": "Rebuild Linked List fluency",
                "description": "Short daily practice covering insertion, deletion, and tracing.",
                "status": "active",
                "deadline": "2025-11-15",
                "created_at": "2025-10-20",
            },
            {
                "id": 2,
                "student_id": 3,
                "title": "Raise DSA lab implementation quality",
                "description": "Convert lecture notes into working programs each week.",
                "status": "active",
                "deadline": "2025-11-20",
                "created_at": "2025-10-12",
            },
            {
                "id": 3,
                "student_id": 1,
                "title": "Keep DSA improvement going",
                "description": "Maintain the current revision cadence through the next quiz.",
                "status": "active",
                "deadline": "2025-11-10",
                "created_at": "2025-10-08",
            },
            {
                "id": 4,
                "student_id": 9,
                "title": "Practice graph algorithms",
                "description": "BFS, DFS, and adjacency list implementations.",
                "status": "active",
                "deadline": "2025-11-18",
                "created_at": "2025-10-16",
            },
        ],
    )
    goal_tasks = []
    gid = 1
    plans = {
        1: [
            "Review singly linked list structure and node diagrams",
            "Study insertion at head, tail, and middle",
            "Study deletion and edge cases",
            "Trace two worked examples on paper",
            "Solve three beginner coding problems",
            "Review mistakes from those problems",
            "Complete a short diagnostic on linked lists",
        ],
        2: [
            "Choose one lecture topic and rewrite it as a function list",
            "Implement the first function with tests",
            "Implement the remaining functions",
            "Run the lab checklist against the code",
            "Fix failing cases",
            "Record what remained confusing",
            "Retry a similar lab exercise",
        ],
        3: [
            "Revise arrays and complexity notes",
            "Solve two medium array problems",
            "Revise tree traversals",
            "Attempt one previous quiz question",
            "Restudy any incorrect step",
            "Write a one-page summary",
            "Plan next week's three focus problems",
        ],
        4: [
            "Review graph representations",
            "Implement adjacency list in Python",
            "Hand-trace BFS",
            "Hand-trace DFS",
            "Code BFS and DFS",
            "Solve two graph problems",
            "Write a short error log",
        ],
    }
    for goal_id, titles in plans.items():
        for day, title in enumerate(titles, start=1):
            complete = "true" if day <= 2 else "false"
            completed_at = "2025-10-22" if complete == "true" else ""
            goal_tasks.append(
                {
                    "id": gid,
                    "goal_id": goal_id,
                    "title": title,
                    "day_index": day,
                    "is_complete": complete,
                    "completed_at": completed_at,
                }
            )
            gid += 1
    write_csv("goal_tasks.csv", goal_tasks)

    questions = []
    qid = 1
    placeholders = [
        (1, 1, "Placeholder: which array operation is typically O(1) when appending with spare capacity?", "Random insert at index 0", "Append at the end", "Search for a value", "Delete at index 0", "B", "easy"),
        (1, 1, "Placeholder: what does an array index represent?", "A hash of the value", "A position in contiguous storage", "A network port", "A process ID", "B", "easy"),
        (1, 2, "Placeholder: which structure uses nodes with a pointer to the next node?", "Array", "Linked list", "Hash set", "Matrix", "B", "easy"),
        (1, 2, "Placeholder: deleting the head of a singly linked list is typically:", "O(n log n)", "O(1)", "O(n^2)", "O(n!)", "B", "medium"),
        (1, 3, "Placeholder: an in-order traversal of a binary search tree visits keys:", "Randomly", "In sorted order", "By hash", "By memory address", "B", "medium"),
        (1, 3, "Placeholder: the height of a single-node tree is usually treated as:", "n", "0 or 1 depending on convention", "n log n", "infinity", "B", "easy"),
        (1, 4, "Placeholder: BFS on an unweighted graph finds:", "Longest path", "A shortest path in hops", "Minimum spanning tree only", "Topological cycles", "B", "medium"),
        (1, 4, "Placeholder: an adjacency list stores:", "Only a dense matrix", "Neighbors of each vertex", "CPU registers", "SQL indexes", "B", "easy"),
        (2, 7, "Placeholder: SELECT filters rows using which clause?", "GROUP BY", "WHERE", "JOIN", "INDEX", "B", "easy"),
        (2, 7, "Placeholder: a PRIMARY KEY uniquely identifies:", "A column type", "A row in a table", "A file path", "A socket", "B", "easy"),
        (2, 6, "Placeholder: 3NF is primarily concerned with:", "Network latency", "Removing certain transitive dependencies", "UI layout", "Thread priority", "B", "medium"),
        (3, 10, "Placeholder: round-robin scheduling uses:", "A time quantum", "Shortest remaining time only", "Priority inversion only", "Disk cylinders", "A", "easy"),
    ]
    for subject_id, topic_id, question, a, b, c, d, correct, difficulty in placeholders:
        questions.append(
            {
                "id": qid,
                "subject_id": subject_id,
                "topic_id": topic_id,
                "question": question,
                "option_a": a,
                "option_b": b,
                "option_c": c,
                "option_d": d,
                "correct_option": correct,
                "difficulty": difficulty,
                "is_reviewed": "false",
                "is_placeholder": "true",
            }
        )
        qid += 1
    write_csv("diagnostic_questions.csv", questions)

    write_csv(
        "diagnostic_attempts.csv",
        [
            {
                "id": 1,
                "student_id": 2,
                "subject_id": 1,
                "topic_id": 2,
                "started_at": "2025-10-21T09:00:00",
                "submitted_at": "2025-10-21T09:12:00",
                "score_percent": 50,
            },
            {
                "id": 2,
                "student_id": 9,
                "subject_id": 1,
                "topic_id": 4,
                "started_at": "2025-10-17T14:00:00",
                "submitted_at": "2025-10-17T14:10:00",
                "score_percent": 50,
            },
        ],
    )
    write_csv(
        "diagnostic_responses.csv",
        [
            {"id": 1, "attempt_id": 1, "question_id": 3, "selected_option": "B", "is_correct": "true"},
            {"id": 2, "attempt_id": 1, "question_id": 4, "selected_option": "A", "is_correct": "false"},
            {"id": 3, "attempt_id": 2, "question_id": 7, "selected_option": "B", "is_correct": "true"},
            {"id": 4, "attempt_id": 2, "question_id": 8, "selected_option": "A", "is_correct": "false"},
        ],
    )

    activities = []
    acid = 1
    # Activity calendar for Oct 2025 – avoid punishing empty days; just sample real work.
    calendar = {
        1: ["2025-10-01", "2025-10-02", "2025-10-04", "2025-10-07", "2025-10-08", "2025-10-11", "2025-10-14", "2025-10-18", "2025-10-21"],
        2: ["2025-10-03", "2025-10-06", "2025-10-20", "2025-10-21", "2025-10-22"],
        3: ["2025-10-02", "2025-10-05", "2025-10-09", "2025-10-12", "2025-10-16", "2025-10-19"],
        5: ["2025-10-01", "2025-10-03", "2025-10-05", "2025-10-08", "2025-10-10", "2025-10-13", "2025-10-15", "2025-10-17", "2025-10-20", "2025-10-22"],
        9: ["2025-10-16", "2025-10-17", "2025-10-18"],
    }
    types = ["goal_task", "diagnostic", "revision", "practice"]
    for sid, days in calendar.items():
        for index, day in enumerate(days):
            activities.append(
                {
                    "id": acid,
                    "student_id": sid,
                    "activity_type": types[index % len(types)],
                    "title": "Recorded learning activity",
                    "occurred_on": day,
                    "metadata": "",
                }
            )
            acid += 1
    write_csv("learning_activities.csv", activities)
    print("dataset generation complete")


if __name__ == "__main__":
    main()
