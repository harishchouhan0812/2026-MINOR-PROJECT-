#!/usr/bin/env python
"""Import 500 students dataset into fresh database."""

from pathlib import Path
from app.database.session import Base, engine, SessionLocal
from app.services.importer import import_dataset
from app.services.bootstrap import ensure_roles, ensure_staff
from app.models import User, Role

def main():
    print("Creating fresh database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("Setting up roles and staff...")
        ensure_roles(db)
        ensure_staff(db)
        
        print("\nImporting 500 students dataset...")
        dataset_path = Path(__file__).parent.parent / "dataset"
        result = import_dataset(db, dataset_path)
        
        # Set all existing students to approved (since they're imported, not new registrations)
        print("\nSetting existing students to approved status...")
        student_role = db.query(Role).filter(Role.name == "student").first()
        if student_role:
            students = db.query(User).filter(User.role_id == student_role.id).all()
            for student in students:
                student.is_approved = True
                student.is_active = True
                student.approval_status = "approved"
            db.commit()
            print(f"✅ Approved {len(students)} existing students")
        
        print(f"\n✅ Import complete!")
        print(f"Result: {result}")
    finally:
        db.close()

if __name__ == "__main__":
    main()
