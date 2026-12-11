"""Authentication, class-PIN student join, teacher login, and guardian/school consent routes."""

from datetime import datetime, timedelta, timezone
import hashlib
import secrets
import uuid

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth import (
    check_and_record_login,
    clear_session_cookie,
    get_optional_user,
    hash_secret,
    require_user,
    set_session_cookie,
)
from app.config import get_settings
from app.db import get_db
from app.models import AuditLog, AuthCredential, Consent, Enrollment, GuardianLink, MagicLinkToken, SchoolClass, User

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterTeacherRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)
    language: str = "hi"


class LoginTeacherRequest(BaseModel):
    email: str
    password: str


class JoinClassRequest(BaseModel):
    class_code: str = Field(min_length=4, max_length=16)
    nickname: str = Field(min_length=1, max_length=60)
    pin: str = Field(min_length=6, max_length=8, pattern=r"^\d{6,8}$")
    language: str = "hi"
    mode: str = "universal"
    given_by: str = "guardian"  # guardian | school | self
    guardian_name: str = Field(default="Parent/Guardian", max_length=120)
    notice_version: str = "v1.0"


class LoginPinRequest(BaseModel):
    class_code: str
    nickname: str
    pin: str


class ConsentRequest(BaseModel):
    student_id: str | None = None
    given_by: str = "guardian"  # self | guardian | school
    guardian_name: str = Field(min_length=1, max_length=120)
    notice_version: str = "v1.0"


@router.post("/register-teacher")
def register_teacher(payload: RegisterTeacherRequest, response: Response, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    if db.query(User).filter(User.email == email_norm).first() is not None:
        raise HTTPException(status_code=409, detail="Email already registered.")

    teacher = User(
        id=str(uuid.uuid4()),
        role="teacher",
        name=payload.name.strip(),
        email=email_norm,
        language=payload.language if payload.language in ("hi", "en") else "hi",
        mode="universal",
        is_demo=False,
    )
    db.add(teacher)
    db.flush()
    db.add(AuthCredential(user_id=teacher.id, method="password", secret_hash=hash_secret(payload.password)))
    db.add(AuditLog(actor_id=teacher.id, action="teacher_register", target=teacher.id))
    db.commit()
    db.refresh(teacher)
    token = set_session_cookie(response, teacher)
    return {
        "user": {"id": teacher.id, "role": teacher.role, "name": teacher.name, "email": teacher.email},
        "access_token": token,
    }


@router.post("/login-teacher")
def login_teacher(payload: LoginTeacherRequest, response: Response, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter(User.email == payload.email.strip().lower(), User.deleted_at.is_(None))
        .first()
    )
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    cred = (
        db.query(AuthCredential)
        .filter(AuthCredential.user_id == user.id, AuthCredential.method == "password")
        .first()
    )
    if cred is None or not check_and_record_login(db, cred, payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = set_session_cookie(response, user)
    return {
        "user": {"id": user.id, "role": user.role, "name": user.name, "email": user.email},
        "access_token": token,
    }


class SelfStudyRegisterRequest(BaseModel):
    nickname: str = Field(min_length=1, max_length=60)
    pin: str = Field(min_length=6, max_length=8, pattern=r"^\d{6,8}$")
    language: str = "en"
    mode: str = "universal"
    given_by: str = "guardian"  # guardian | school | self
    guardian_name: str = Field(default="Parent/Guardian", max_length=120)
    notice_version: str = "v1.0"


class MagicLinkRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)


class MagicLinkVerifyRequest(BaseModel):
    token: str = Field(min_length=16, max_length=256)


@router.post("/magic-link")
def request_teacher_magic_link(payload: MagicLinkRequest, db: Session = Depends(get_db)):
    """Create a 15-minute single-use passwordless login link token for an existing teacher account."""
    email_norm = payload.email.strip().lower()
    user = (
        db.query(User)
        .filter(User.email == email_norm, User.role.in_(("teacher", "admin")), User.deleted_at.is_(None))
        .first()
    )
    if user is None:
        # Avoid account enumeration
        return {"status": "sent", "message": "If this teacher email is registered, a magic sign-in link has been prepared."}

    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc)
    db.add(
        MagicLinkToken(
            user_id=user.id,
            email=email_norm,
            token_hash=token_hash,
            expires_at=now + timedelta(minutes=15),
        )
    )
    db.add(AuditLog(actor_id=user.id, action="teacher_magic_link_requested", target=user.id))
    db.commit()

    settings = get_settings()
    resp: dict[str, object] = {
        "status": "sent",
        "message": "Magic sign-in link generated (valid for 15 minutes).",
    }
    if settings.environment == "development":
        resp["dev_magic_token"] = raw_token
    return resp


@router.post("/magic-verify")
def verify_teacher_magic_link(payload: MagicLinkVerifyRequest, response: Response, db: Session = Depends(get_db)):
    """Exchange a single-use magic-link token for an authenticated session cookie & bearer token."""
    token_hash = hashlib.sha256(payload.token.strip().encode("utf-8")).hexdigest()
    rec = db.query(MagicLinkToken).filter(MagicLinkToken.token_hash == token_hash).first()
    now = datetime.now(timezone.utc)
    if rec is None or rec.used_at is not None:
        raise HTTPException(status_code=401, detail="Invalid or already-used magic link token.")
    exp = rec.expires_at if rec.expires_at.tzinfo else rec.expires_at.replace(tzinfo=timezone.utc)
    if exp < now:
        raise HTTPException(status_code=401, detail="Magic link token has expired.")

    user = db.query(User).filter(User.id == rec.user_id, User.deleted_at.is_(None)).first()
    if user is None:
        raise HTTPException(status_code=401, detail="Account no longer active.")

    rec.used_at = now
    db.add(AuditLog(actor_id=user.id, action="teacher_magic_link_verified", target=user.id))
    db.commit()

    access_token = set_session_cookie(response, user)
    return {
        "user": {"id": user.id, "role": user.role, "name": user.name, "email": user.email},
        "access_token": access_token,
    }


@router.post("/register-student-self")
def register_self_study_student(payload: SelfStudyRegisterRequest, response: Response, db: Session = Depends(get_db)):
    """Create a self-study student account with PIN auth, consent record, and active session."""
    if payload.given_by not in ("guardian", "school", "self"):
        raise HTTPException(status_code=400, detail="Consent must specify guardian, school, or self.")

    student = User(
        id=str(uuid.uuid4()),
        role="student",
        name=payload.nickname.strip(),
        email=None,
        language=payload.language if payload.language in ("hi", "en") else "en",
        mode=payload.mode if payload.mode in ("universal", "voice") else "universal",
        is_demo=False,
    )
    db.add(student)
    db.flush()
    db.add(AuthCredential(user_id=student.id, method="class_pin", secret_hash=hash_secret(payload.pin)))
    db.add(
        Consent(
            user_id=student.id,
            consent_type="learning_data_processing",
            given_by=payload.given_by,
            guardian_name=payload.guardian_name.strip(),
            notice_version=payload.notice_version,
        )
    )
    db.add(AuditLog(actor_id=student.id, action="student_self_register", target=student.id))
    db.commit()
    db.refresh(student)

    token = set_session_cookie(response, student)
    return {
        "user": {
            "id": student.id,
            "role": student.role,
            "name": student.name,
            "language": student.language,
            "mode": student.mode,
        },
        "access_token": token,
    }


@router.post("/join-class")
def student_join_class(payload: JoinClassRequest, response: Response, db: Session = Depends(get_db)):
    """Allow a student (under 18, no email required) to join a class with unique nickname + PIN + consent."""
    cls = (
        db.query(SchoolClass)
        .filter(SchoolClass.class_code == payload.class_code.strip().upper(), SchoolClass.deleted_at.is_(None))
        .first()
    )
    if cls is None:
        raise HTTPException(status_code=404, detail="Invalid class code.")

    if payload.given_by not in ("guardian", "school", "self"):
        raise HTTPException(status_code=400, detail="Consent must specify guardian, school, or self.")

    nick_clean = payload.nickname.strip()
    existing_in_class = (
        db.query(User)
        .join(Enrollment, Enrollment.student_id == User.id)
        .filter(
            Enrollment.class_id == cls.id,
            User.deleted_at.is_(None),
            User.name == nick_clean,
        )
        .first()
    )
    if existing_in_class is not None:
        raise HTTPException(
            status_code=409,
            detail=f"Nickname '{nick_clean}' is already taken in class {cls.class_code}. Use PIN Login or pick a distinct nickname.",
        )

    student = User(
        id=str(uuid.uuid4()),
        role="student",
        name=nick_clean,
        email=None,
        language=payload.language if payload.language in ("hi", "en") else "hi",
        mode=payload.mode if payload.mode in ("universal", "voice") else "universal",
        is_demo=False,
    )
    db.add(student)
    db.flush()
    db.add(AuthCredential(user_id=student.id, method="class_pin", secret_hash=hash_secret(payload.pin)))
    db.add(Enrollment(class_id=cls.id, student_id=student.id))
    db.add(
        Consent(
            user_id=student.id,
            consent_type="learning_data_processing",
            given_by=payload.given_by,
            guardian_name=payload.guardian_name.strip(),
            notice_version=payload.notice_version,
        )
    )
    db.add(AuditLog(actor_id=student.id, action="student_join_class", target=cls.id))
    db.commit()
    db.refresh(student)

    token = set_session_cookie(response, student)
    return {
        "user": {
            "id": student.id,
            "role": student.role,
            "name": student.name,
            "language": student.language,
            "mode": student.mode,
            "class_id": cls.id,
            "class_name": cls.name,
        },
        "access_token": token,
    }


@router.post("/login-pin")
def student_login_pin(payload: LoginPinRequest, response: Response, db: Session = Depends(get_db)):
    cls = (
        db.query(SchoolClass)
        .filter(SchoolClass.class_code == payload.class_code.strip().upper(), SchoolClass.deleted_at.is_(None))
        .first()
    )
    if cls is None:
        raise HTTPException(status_code=401, detail="Invalid class code, nickname, or PIN.")

    student = (
        db.query(User)
        .join(Enrollment, Enrollment.student_id == User.id)
        .filter(
            Enrollment.class_id == cls.id,
            User.name == payload.nickname.strip(),
            User.deleted_at.is_(None),
        )
        .first()
    )
    if student is None:
        raise HTTPException(status_code=401, detail="Invalid class code, nickname, or PIN.")

    cred = (
        db.query(AuthCredential)
        .filter(AuthCredential.user_id == student.id, AuthCredential.method == "class_pin")
        .first()
    )
    if cred is None or not check_and_record_login(db, cred, payload.pin):
        raise HTTPException(status_code=401, detail="Invalid class code, nickname, or PIN.")

    token = set_session_cookie(response, student)
    return {
        "user": {
            "id": student.id,
            "role": student.role,
            "name": student.name,
            "language": student.language,
            "mode": student.mode,
        },
        "access_token": token,
    }


@router.post("/logout")
def logout(response: Response):
    clear_session_cookie(response)
    return {"status": "logged_out"}


class AdminLoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=4, max_length=128)


class AdminVerifyRequest(BaseModel):
    challenge_id: str = Field(min_length=8, max_length=64)
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


@router.post("/admin-login")
def admin_login_step1(payload: AdminLoginRequest, db: Session = Depends(get_db)):
    """Step 1 of admin sign-in: verify password and issue a 10-minute single-use 6-digit OTP."""
    email_norm = payload.email.strip().lower()
    user = (
        db.query(User)
        .filter(User.email == email_norm, User.deleted_at.is_(None))
        .first()
    )
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid admin credentials.")
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin role required.")

    cred = (
        db.query(AuthCredential)
        .filter(AuthCredential.user_id == user.id, AuthCredential.method == "password")
        .first()
    )
    if cred is None or not check_and_record_login(db, cred, payload.password):
        raise HTTPException(status_code=401, detail="Invalid admin credentials.")

    code = f"{secrets.randbelow(900000) + 100000}"
    challenge_id = secrets.token_hex(16)
    token_hash = hashlib.sha256(f"admin2fa:{challenge_id}:{code}".encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc)
    db.add(
        MagicLinkToken(
            user_id=user.id,
            email=email_norm,
            token_hash=token_hash,
            expires_at=now + timedelta(minutes=10),
        )
    )
    db.add(AuditLog(actor_id=user.id, action="admin_2fa_issued", target=user.id))
    db.commit()

    settings = get_settings()
    resp: dict[str, object] = {
        "challenge_id": challenge_id,
        "message": "Enter the 6-digit verification code to complete admin sign-in.",
    }
    if settings.environment == "development":
        resp["dev_code"] = code
    return resp


@router.post("/admin-verify")
def admin_login_step2(payload: AdminVerifyRequest, response: Response, db: Session = Depends(get_db)):
    """Step 2 of admin sign-in: verify single-use 6-digit OTP and issue session cookie."""
    token_hash = hashlib.sha256(
        f"admin2fa:{payload.challenge_id.strip()}:{payload.code.strip()}".encode("utf-8")
    ).hexdigest()
    rec = db.query(MagicLinkToken).filter(MagicLinkToken.token_hash == token_hash).first()
    now = datetime.now(timezone.utc)
    if rec is None or rec.used_at is not None:
        raise HTTPException(status_code=401, detail="Invalid or already-used verification code.")
    exp = rec.expires_at if rec.expires_at.tzinfo else rec.expires_at.replace(tzinfo=timezone.utc)
    if exp < now:
        raise HTTPException(status_code=401, detail="Verification code has expired.")

    user = db.query(User).filter(User.id == rec.user_id, User.role == "admin", User.deleted_at.is_(None)).first()
    if user is None:
        raise HTTPException(status_code=403, detail="Admin account not active.")

    rec.used_at = now
    db.add(AuditLog(actor_id=user.id, action="admin_login_verified", target=user.id))
    db.commit()

    token = set_session_cookie(response, user)
    return {
        "user": {"id": user.id, "role": user.role, "name": user.name, "email": user.email},
        "access_token": token,
    }


@router.get("/me")
def get_me(user: User | None = Depends(get_optional_user), db: Session = Depends(get_db)):
    if user is None:
        return {"authenticated": False, "user": None}
    consent = (
        db.query(Consent)
        .filter(Consent.user_id == user.id, Consent.withdrawn_at.is_(None))
        .order_by(Consent.given_at.desc())
        .first()
    )
    return {
        "authenticated": True,
        "user": {
            "id": user.id,
            "role": user.role,
            "name": user.name,
            "language": user.language,
            "mode": user.mode,
            "has_consent": consent is not None,
            "consent_notice_version": consent.notice_version if consent else None,
        },
    }


@router.post("/consent")
def record_consent(payload: ConsentRequest, user: User = Depends(require_user), db: Session = Depends(get_db)):
    target_id = payload.student_id or user.id
    if target_id != user.id and user.role not in ("guardian", "teacher", "admin"):
        raise HTTPException(status_code=403, detail="Not permitted to record consent for another user.")
    if user.role == "guardian":
        link = (
            db.query(GuardianLink)
            .filter(GuardianLink.guardian_user_id == user.id, GuardianLink.student_user_id == target_id)
            .first()
        )
        if link is None:
            raise HTTPException(status_code=403, detail="Guardian is not linked to this student.")

    c = Consent(
        user_id=target_id,
        consent_type="learning_data_processing",
        given_by=payload.given_by,
        guardian_name=payload.guardian_name,
        notice_version=payload.notice_version,
    )
    db.add(c)
    db.add(AuditLog(actor_id=user.id, action="consent_given", target=target_id))
    db.commit()
    return {"status": "recorded", "consent_id": c.id, "notice_version": c.notice_version}


@router.post("/consent/withdraw")
def withdraw_consent(student_id: str | None = None, user: User = Depends(require_user), db: Session = Depends(get_db)):
    target_id = student_id or user.id
    if target_id != user.id and user.role not in ("guardian", "admin"):
        raise HTTPException(status_code=403, detail="Not permitted.")
    active = (
        db.query(Consent)
        .filter(Consent.user_id == target_id, Consent.withdrawn_at.is_(None))
        .all()
    )
    now = datetime.now(timezone.utc)
    for c in active:
        c.withdrawn_at = now
    db.add(AuditLog(actor_id=user.id, action="consent_withdrawn", target=target_id))
    db.commit()
    return {"status": "withdrawn", "count": len(active)}


@router.get("/classes/{class_code}/preview")
def preview_class_for_login(class_code: str, db: Session = Depends(get_db)):
    """Return class metadata (and student nicknames in demo mode) for the Login class-code picker."""
    cls = (
        db.query(SchoolClass)
        .filter(SchoolClass.class_code == class_code.strip().upper(), SchoolClass.deleted_at.is_(None))
        .first()
    )
    if cls is None:
        raise HTTPException(status_code=404, detail="Class code not found.")

    enrollments = db.query(Enrollment).filter(Enrollment.class_id == cls.id).all()
    student_ids = [e.student_id for e in enrollments]
    roster = []
    if get_settings().demo_mode and student_ids:
        students = (
            db.query(User)
            .filter(User.id.in_(student_ids), User.deleted_at.is_(None))
            .order_by(User.name.asc())
            .all()
        )
        roster = [
            {"id": st.id, "name": st.name, "language": st.language, "mode": st.mode}
            for st in students
        ]

    return {
        "id": cls.id,
        "name": cls.name,
        "grade": cls.grade,
        "class_code": cls.class_code,
        "student_count": len(student_ids),
        "students": roster,
    }
