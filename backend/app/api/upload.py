"""File upload endpoints for profile pictures and other assets."""

import os
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.deps import get_current_student
from app.database.session import get_db
from app.models import Student, StudentProfile

router = APIRouter(prefix="/api/upload", tags=["upload"])

# Create uploads directory if it doesn't exist
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads" / "profile_pictures"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Allowed image extensions
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB


@router.post("/profile-picture")
async def upload_profile_picture(
    file: UploadFile = File(...),
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    """Upload a profile picture for the current student"""
    
    # Validate file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Read file content and check size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size: {MAX_FILE_SIZE / (1024*1024):.1f}MB"
        )
    
    # Generate unique filename
    unique_filename = f"{student.id}_{uuid.uuid4().hex[:8]}{file_ext}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Delete old profile picture if exists
    if student.profile and student.profile.profile_picture_url:
        old_filename = student.profile.profile_picture_url.split("/")[-1]
        old_path = UPLOAD_DIR / old_filename
        if old_path.exists():
            old_path.unlink()
    
    # Save new file
    with open(file_path, "wb") as f:
        f.write(content)
    
    # Update database
    if not student.profile:
        profile = StudentProfile(student_id=student.id)
        db.add(profile)
        db.flush()
    else:
        profile = student.profile

    profile_url = f"/uploads/profile_pictures/{unique_filename}"
    profile.profile_picture_url = profile_url
    db.commit()
    
    return {
        "success": True,
        "profile_picture_url": profile_url,
        "message": "Profile picture uploaded successfully"
    }


@router.delete("/profile-picture")
def delete_profile_picture(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    """Delete the current student's profile picture"""
    
    if not student.profile or not student.profile.profile_picture_url:
        raise HTTPException(status_code=404, detail="No profile picture found")
    
    # Delete file from disk
    filename = student.profile.profile_picture_url.split("/")[-1]
    file_path = UPLOAD_DIR / filename
    if file_path.exists():
        file_path.unlink()
    
    # Update database
    student.profile.profile_picture_url = None
    db.commit()
    
    return {
        "success": True,
        "message": "Profile picture deleted successfully"
    }
