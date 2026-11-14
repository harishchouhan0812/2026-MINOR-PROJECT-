from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.database.session import get_db
from app.models import AuditLog, ImportBatch, Role, User
from app.services.audit import write_audit
from app.services.importer import import_dataset

router = APIRouter(prefix="/api/admin", tags=["admin"])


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
