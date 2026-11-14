from sqlalchemy.orm import Session

from app.models import AuditLog


def write_audit(db: Session, user_id: int | None, action: str, entity: str | None = None, details: str | None = None) -> None:
    db.add(AuditLog(user_id=user_id, action=action, entity=entity, details=details))
    db.commit()
