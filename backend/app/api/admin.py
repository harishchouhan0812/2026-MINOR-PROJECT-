from pathlib import Path
from datetime import datetime

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.ranking import build_faculty_student_rankings
from app.core.deps import require_roles
from app.database.session import get_db
from app.models import AuditLog, ImportBatch, Role, User
from app.services.audit import write_audit
from app.services.importer import import_dataset

router = APIRouter(prefix="/api/admin", tags=["admin"])


class SuspendRequest(BaseModel):
    suspend: bool


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    admin: User = Depends(require_roles("college_admin", "system_admin")),
    db: Session = Depends(get_db)
):
    """Delete a user account"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent self-deletion
    if user.id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    
    write_audit(db, admin.id, "delete_user", "user", f"Deleted user {user.email}")

    # Detach linked student/audit references before removing user to avoid FK errors
    if user.student:
        user.student.user_id = None
    db.query(AuditLog).filter(AuditLog.user_id == user.id).update({"user_id": None})
    db.query(ImportBatch).filter(ImportBatch.user_id == user.id).update({"user_id": None})

    db.delete(user)
    db.commit()
    
    return {"success": True, "message": f"User {user.full_name} deleted successfully"}


@router.patch("/users/{user_id}/suspend")
def toggle_user_suspend(
    user_id: int,
    payload: SuspendRequest,
    admin: User = Depends(require_roles("college_admin", "system_admin")),
    db: Session = Depends(get_db)
):
    """Suspend or activate a user account"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent self-suspension
    if user.id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot suspend your own account")
    
    user.is_active = not payload.suspend
    
    action = "suspend" if payload.suspend else "activate"
    write_audit(db, admin.id, f"{action}_user", "user", f"{action.title()}d user {user.email}")
    
    db.commit()
    
    return {
        "success": True,
        "message": f"User {user.full_name} {'suspended' if payload.suspend else 'activated'} successfully",
        "is_active": user.is_active
    }


@router.get("/users")
def list_users(user: User = Depends(require_roles("college_admin", "system_admin")), db: Session = Depends(get_db)):
    rows = db.query(User).all()
    return [
        {
            "id": item.id,
            "email": item.email,
            "full_name": item.full_name,
            "role": item.role.name,
            "is_active": item.is_active,
            "is_approved": item.is_approved,
            "approval_status": item.approval_status,
        }
        for item in rows
    ]


@router.get("/roles")
def roles(user: User = Depends(require_roles("system_admin")), db: Session = Depends(get_db)):
    return [{"id": item.id, "name": item.name} for item in db.query(Role).all()]


@router.get("/audit")
def audit(user: User = Depends(require_roles("system_admin")), db: Session = Depends(get_db)):
    rows = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(200).all()
    return [
        {
            "id": item.id,
            "user_id": item.user_id,
            "action": item.action,
            "entity": item.entity,
            "details": item.details,
            "created_at": item.created_at.isoformat() if item.created_at else None,
        }
        for item in rows
    ]


@router.post("/import/csv")
def import_csv(
    user: User = Depends(require_roles("college_admin", "system_admin")),
    db: Session = Depends(get_db),
):
    dataset_dir = Path(__file__).resolve().parents[3] / "dataset"
    if not dataset_dir.exists():
        raise HTTPException(status_code=400, detail="dataset directory was not found")
    result = import_dataset(db, dataset_dir, user_id=user.id)
    write_audit(db, user.id, "import_csv", "dataset", str(result.get("status")))
    return result


@router.post("/import/upload")
async def import_upload(
    file: UploadFile = File(...),
    user: User = Depends(require_roles("college_admin", "system_admin")),
    db: Session = Depends(get_db),
):
    write_audit(db, user.id, "import_upload_received", "csv", file.filename)
    return {
        "status": "accepted_for_future_erp_exports",
        "filename": file.filename,
        "note": "Single-file ERP adapters are not connected yet. Use the bundled dataset importer for the demo.",
    }


@router.get("/import/history")
def import_history(
    user: User = Depends(require_roles("college_admin", "system_admin")),
    db: Session = Depends(get_db),
):
    rows = db.query(ImportBatch).order_by(ImportBatch.created_at.desc()).all()
    return [
        {
            "id": item.id,
            "status": item.status,
            "source_path": item.source_path,
            "row_counts": item.row_counts,
            "created_at": item.created_at.isoformat() if item.created_at else None,
        }
        for item in rows
    ]



@router.get("/faculty-students")
def get_faculty_student_rankings(
    user: User = Depends(require_roles("faculty", "college_admin", "system_admin")),
    db: Session = Depends(get_db)
):
    """Get all students with rankings - for faculty dashboard."""
    return build_faculty_student_rankings(db)
