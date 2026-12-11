"""Session cookies, Argon2 hashing, rate-limited login lockout, and strict RBAC helpers."""

from __future__ import annotations

import base64
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import json
from typing import Optional

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_db
from app.models import AuthCredential, Consent, Enrollment, GuardianLink, SchoolClass, User

_PH = PasswordHasher()
SESSION_COOKIE_NAME = "bridge_session"


def hash_secret(secret: str) -> str:
    return _PH.hash(secret)


def verify_secret(secret: str, secret_hash: str) -> bool:
    try:
        return _PH.verify(secret_hash, secret)
    except (VerifyMismatchError, Exception):
        return False


def create_session_token(user_id: str, role: str) -> str:
    settings = get_settings()
    exp = int((datetime.now(timezone.utc) + timedelta(minutes=settings.session_ttl_minutes)).timestamp())
    payload = json.dumps({"sub": user_id, "role": role, "exp": exp}, separators=(",", ":")).encode("utf-8")
    b64 = base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")
    sig = hmac.new(settings.session_secret.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def decode_session_token(token: str) -> dict[str, object] | None:
    settings = get_settings()
    try:
        b64, sig = token.split(".", 1)
        expected_sig = hmac.new(settings.session_secret.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            return None
        padded = b64 + "=" * (-len(b64) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded))
        if int(data.get("exp", 0)) < int(datetime.now(timezone.utc).timestamp()):
            return None
        return data
    except Exception:
        return None


def set_session_cookie(response: Response, user: User) -> str:
    settings = get_settings()
    token = create_session_token(user.id, user.role)
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=(settings.environment != "development"),
        max_age=settings.session_ttl_minutes * 60,
    )
    return token


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(key=SESSION_COOKIE_NAME)


def get_optional_user(request: Request, db: Session = Depends(get_db)) -> Optional[User]:
    token: str | None = None
    auth_header = request.headers.get("authorization", "")
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
    if not token:
        token = request.cookies.get(SESSION_COOKIE_NAME)
    if not token:
        return None
    data = decode_session_token(token)
    if not data:
        return None
    uid = str(data.get("sub", ""))
    user = db.query(User).filter(User.id == uid, User.deleted_at.is_(None)).first()
    return user


def require_user(user: Optional[User] = Depends(get_optional_user)) -> User:
    if user is None:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return user


def require_roles(*roles: str):
    def _dep(user: User = Depends(require_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=403, detail=f"Requires role in {roles}.")
        return user

    return _dep


def check_and_record_login(db: Session, cred: AuthCredential, raw_secret: str) -> bool:
    """Verify credential with lockout after N failed attempts."""
    settings = get_settings()
    now = datetime.now(timezone.utc)
    if cred.locked_until is not None:
        locked = cred.locked_until if cred.locked_until.tzinfo else cred.locked_until.replace(tzinfo=timezone.utc)
        if locked > now:
            raise HTTPException(status_code=423, detail="Account temporarily locked due to failed attempts. Try again later.")
        cred.failed_attempts = 0
        cred.locked_until = None

    if verify_secret(raw_secret, cred.secret_hash):
        cred.failed_attempts = 0
        cred.locked_until = None
        cred.last_login = now
        db.commit()
        return True

    cred.failed_attempts += 1
    if cred.failed_attempts >= settings.login_max_attempts:
        cred.locked_until = now + timedelta(minutes=settings.login_lockout_minutes)
    db.commit()
    return False


def can_access_student(actor: User, target_student_id: str, db: Session) -> bool:
    """Enforce strict student/teacher/guardian/admin data isolation."""
    if actor.role == "admin":
        return True
    if actor.id == target_student_id:
        return True
    if actor.role == "teacher":
        enrolled = (
            db.query(Enrollment)
            .join(SchoolClass, Enrollment.class_id == SchoolClass.id)
            .filter(SchoolClass.teacher_id == actor.id, Enrollment.student_id == target_student_id)
            .first()
        )
        return enrolled is not None
    if actor.role == "guardian":
        link = (
            db.query(GuardianLink)
            .filter(GuardianLink.guardian_user_id == actor.id, GuardianLink.student_user_id == target_student_id)
            .first()
        )
        return link is not None
    return False


def enforce_student_access(target_student_id: str, actor: Optional[User], db: Session) -> None:
    """When DEMO_MODE=false, strictly enforce authenticated owner/teacher/guardian access."""
    if get_settings().demo_mode:
        return
    if actor is None:
        raise HTTPException(status_code=401, detail="Authentication required.")
    if not can_access_student(actor, target_student_id, db):
        raise HTTPException(status_code=403, detail="Not authorized to access this student's data.")


def enforce_roles_in_prod(*roles: str):
    """Require one of `roles` whenever DEMO_MODE=false."""
    def _dep(user: Optional[User] = Depends(get_optional_user)) -> Optional[User]:
        if get_settings().demo_mode:
            return user
        if user is None:
            raise HTTPException(status_code=401, detail="Authentication required.")
        if user.role not in roles:
            raise HTTPException(status_code=403, detail=f"Requires role in {roles}.")
        return user

    return _dep


def ensure_active_consent(student_id: str, db: Session) -> None:
    """Require verifiable active consent before storing personal learning records in non-demo mode."""
    if get_settings().demo_mode:
        return
    consent = (
        db.query(Consent)
        .filter(Consent.user_id == student_id, Consent.withdrawn_at.is_(None))
        .first()
    )
    if consent is None:
        raise HTTPException(
            status_code=403,
            detail="Active guardian or school consent is required before saving student learning data.",
        )
