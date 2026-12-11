"""Configurable data retention job for soft-deleted and inactive learner accounts."""

from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import SessionLocal
from app.models import AuditLog, User


def run_retention(db: Session, retention_days: int | None = None, dry_run: bool = False) -> dict[str, int]:
    """Hard-delete soft-deleted users past the grace period and soft-delete inactive non-demo users."""
    settings = get_settings()
    days = retention_days if retention_days is not None else settings.retention_days
    now = datetime.now(timezone.utc)
    inactive_cutoff = now - timedelta(days=days)
    grace_cutoff = now - timedelta(days=30)

    # 1. Hard-delete accounts soft-deleted > 30 days ago
    to_purge = (
        db.query(User)
        .filter(User.deleted_at.isnot(None), User.deleted_at <= grace_cutoff)
        .all()
    )
    purged_count = len(to_purge)
    if not dry_run:
        for u in to_purge:
            db.delete(u)

    # 2. Soft-delete non-demo students inactive past RETENTION_DAYS
    to_soft_delete = (
        db.query(User)
        .filter(
            User.is_demo.is_(False),
            User.role == "student",
            User.deleted_at.is_(None),
            User.created_at <= inactive_cutoff,
        )
        .all()
    )
    soft_deleted_count = len(to_soft_delete)
    if not dry_run:
        for u in to_soft_delete:
            u.deleted_at = now
        db.add(
            AuditLog(
                actor_id="system:retention_job",
                action="retention_run",
                target="users",
                metadata_json=f'{{"purged":{purged_count},"soft_deleted":{soft_deleted_count}}}',
            )
        )
        db.commit()

    return {"purged": purged_count, "soft_deleted": soft_deleted_count}


if __name__ == "__main__":
    session = SessionLocal()
    try:
        print(run_retention(session))
    finally:
        session.close()
