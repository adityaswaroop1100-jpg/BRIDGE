"""Production SQLAlchemy ORM models (18 core tables + AI usage metrics)."""

from datetime import datetime, timezone
import uuid

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import relationship

from app.db import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def new_uuid() -> str:
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, default=new_uuid, index=True)
    role = Column(String(20), nullable=False, default="student", index=True)  # student | teacher | admin | guardian
    name = Column(String(120), nullable=False)
    email = Column(String(254), nullable=True, unique=True, index=True)
    language = Column(String(5), nullable=False, default="hi")  # hi | en
    mode = Column(String(20), nullable=False, default="universal")  # universal | voice
    is_demo = Column(Boolean, nullable=False, default=False)
    dyslexia_font = Column(Boolean, nullable=False, default=False)
    line_spacing = Column(String(20), nullable=False, default="normal")
    line_length = Column(String(20), nullable=False, default="standard")
    high_contrast = Column(Boolean, nullable=False, default=False)
    reading_level = Column(String(20), nullable=False, default="standard")
    voice_speed = Column(Float, nullable=False, default=1.0)
    streaks_opt_in = Column(Boolean, nullable=False, default=False)
    cohort_id = Column(String(64), nullable=True, index=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)
    deleted_at = Column(DateTime(timezone=True), nullable=True, index=True)

    attempts = relationship("Attempt", back_populates="student", cascade="all, delete-orphan")
    bug_records = relationship("BugRecord", back_populates="student", cascade="all, delete-orphan")
    credentials = relationship("AuthCredential", back_populates="user", cascade="all, delete-orphan")
    consents = relationship("Consent", back_populates="user", cascade="all, delete-orphan")


# Backward-compatible alias for existing imports
Student = User


class AuthCredential(Base):
    __tablename__ = "auth_credentials"

    id = Column(String(64), primary_key=True, default=new_uuid)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    method = Column(String(32), nullable=False)  # class_pin | password | magic_link | firebase
    secret_hash = Column(Text, nullable=False)
    failed_attempts = Column(Integer, nullable=False, default=0)
    locked_until = Column(DateTime(timezone=True), nullable=True)
    last_login = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    user = relationship("User", back_populates="credentials")


class SchoolClass(Base):
    __tablename__ = "schools_classes"

    id = Column(String(64), primary_key=True, default=new_uuid)
    teacher_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(120), nullable=False)
    class_code = Column(String(16), nullable=False, unique=True, index=True)
    grade = Column(String(20), nullable=False, default="Class 9-10")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    deleted_at = Column(DateTime(timezone=True), nullable=True)


class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(String(64), primary_key=True, default=new_uuid)
    class_id = Column(String(64), ForeignKey("schools_classes.id"), nullable=False, index=True)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    joined_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    __table_args__ = (Index("ix_enrollments_class_student", "class_id", "student_id", unique=True),)


class Consent(Base):
    __tablename__ = "consents"

    id = Column(String(64), primary_key=True, default=new_uuid)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    consent_type = Column(String(64), nullable=False, default="learning_data_processing")
    given_by = Column(String(20), nullable=False)  # self | guardian | school
    guardian_name = Column(String(120), nullable=True)
    notice_version = Column(String(32), nullable=False, default="v1.0")
    given_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    withdrawn_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="consents")


class GuardianLink(Base):
    __tablename__ = "guardians"

    id = Column(String(64), primary_key=True, default=new_uuid)
    guardian_user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    student_user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    relationship_label = Column(String(40), nullable=False, default="Parent/Guardian")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class ContentSource(Base):
    __tablename__ = "content_sources"

    id = Column(String(64), primary_key=True, default=new_uuid)
    item_type = Column(String(32), nullable=False, index=True)  # question | lesson | past_paper
    item_id = Column(String(64), nullable=False, index=True)
    source_name = Column(String(200), nullable=False)
    licence_status = Column(String(32), nullable=False, default="pending_check")  # approved | pending_check | restricted
    credit_text = Column(Text, nullable=False, default="")
    checked_by = Column(String(120), nullable=True)
    checked_at = Column(DateTime(timezone=True), nullable=True)


class Question(Base):
    __tablename__ = "questions"

    id = Column(String(64), primary_key=True, default=new_uuid, index=True)
    topic = Column(String(64), nullable=False, index=True)
    text = Column(Text, nullable=False)
    text_hi = Column(Text, nullable=True)
    correct_answer = Column(String(200), nullable=False)
    solution_steps = Column(Text, nullable=False)  # JSON list
    language = Column(String(10), nullable=False, default="bilingual")
    reviewed_by = Column(String(120), nullable=True)
    version = Column(String(16), nullable=False, default="1.0")
    source_id = Column(String(64), nullable=True)


class BugDefinition(Base):
    __tablename__ = "bugs"

    id = Column(String(64), primary_key=True)
    number = Column(Integer, nullable=False)
    name_en = Column(String(200), nullable=False)
    name_hi = Column(String(200), nullable=False)
    prerequisite_en = Column(String(250), nullable=False)
    prerequisite_hi = Column(String(250), nullable=False)
    lesson_id = Column(String(64), nullable=False)
    status = Column(String(20), nullable=False, default="draft")  # draft | reviewed | live
    version = Column(String(16), nullable=False, default="1.0")
    reviewed_by = Column(String(120), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    source_id = Column(String(64), nullable=True)


class LessonRecord(Base):
    __tablename__ = "lessons"

    id = Column(String(64), primary_key=True)
    bug_id = Column(String(64), nullable=False, index=True)
    language = Column(String(10), nullable=False, index=True)  # en | hi
    title = Column(String(200), nullable=False)
    prerequisite = Column(String(250), nullable=False)
    body = Column(Text, nullable=False)
    example = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default="draft")  # draft | reviewed | live
    review_badge = Column(String(40), nullable=False, default="NEEDS REVIEW")
    reviewed_by = Column(String(120), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    version = Column(String(16), nullable=False, default="1.0")
    source_id = Column(String(64), nullable=True)


class Attempt(Base):
    __tablename__ = "attempts"

    id = Column(String(64), primary_key=True, default=new_uuid, index=True)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    question_id = Column(String(64), ForeignKey("questions.id"), nullable=False, index=True)
    input_type = Column(String(20), nullable=False, default="typed")
    steps_json = Column(Text, nullable=False)
    final_answer = Column(String(200), nullable=False)
    is_correct = Column(Boolean, nullable=False, default=False)
    expected_bug_id = Column(String(64), nullable=True)
    gemini_model_version = Column(String(64), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)

    student = relationship("User", back_populates="attempts")
    question = relationship("Question")


class BugRecord(Base):
    __tablename__ = "bug_records"

    id = Column(String(64), primary_key=True, default=new_uuid, index=True)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    bug_id = Column(String(64), nullable=False, index=True)
    status = Column(String(32), nullable=False, default="active")
    hits = Column(Integer, nullable=False, default=0)
    applicable_count = Column(Integer, nullable=False, default=0)
    evidence_attempt_ids = Column(Text, nullable=False, default="[]")
    unverified_note_en = Column(Text, nullable=True)
    unverified_note_hi = Column(Text, nullable=True)
    found_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    retest_due = Column(DateTime(timezone=True), nullable=True)
    repaired_at = Column(DateTime(timezone=True), nullable=True)

    student = relationship("User", back_populates="bug_records")
    retest_results = relationship("RetestResult", back_populates="bug_record", cascade="all, delete-orphan")


class RetestResult(Base):
    __tablename__ = "retest_results"

    id = Column(String(64), primary_key=True, default=new_uuid, index=True)
    bug_record_id = Column(String(64), ForeignKey("bug_records.id"), nullable=False, index=True)
    question_id = Column(String(64), ForeignKey("questions.id"), nullable=False)
    client_event_id = Column(String(64), nullable=True, unique=True, index=True)
    passed = Column(Boolean, nullable=False)
    answered_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    bug_record = relationship("BugRecord", back_populates="retest_results")
    question = relationship("Question")


class PastPaperLink(Base):
    __tablename__ = "past_paper_links"

    id = Column(String(64), primary_key=True, default=new_uuid, index=True)
    bug_id = Column(String(64), nullable=False, index=True)
    paper = Column(String(160), nullable=False)
    question_ref = Column(String(160), nullable=False)
    marks = Column(Integer, nullable=False)
    source_id = Column(String(64), nullable=True)


class UnmatchedCandidate(Base):
    __tablename__ = "unmatched_candidates"

    id = Column(String(64), primary_key=True, default=new_uuid)
    attempt_id = Column(String(64), ForeignKey("attempts.id"), nullable=False, index=True)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    prev_line = Column(Text, nullable=False)
    broken_line = Column(Text, nullable=False)
    suggested_rule_en = Column(Text, nullable=False)
    suggested_rule_hi = Column(Text, nullable=False)
    review_status = Column(String(20), nullable=False, default="pending")  # pending | approved | rejected
    reviewed_by = Column(String(120), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)


class FeedbackReport(Base):
    __tablename__ = "feedback_reports"

    id = Column(String(64), primary_key=True, default=new_uuid)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    attempt_id = Column(String(64), nullable=True)
    bug_id = Column(String(64), nullable=True)
    report_type = Column(String(40), nullable=False)  # wrong_diagnosis | bad_translation | access_problem | bug | other
    note = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default="open")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)


class SupportTicket(Base):
    __tablename__ = "support_tickets"

    id = Column(String(64), primary_key=True, default=new_uuid)
    user_id = Column(String(64), nullable=True, index=True)
    contact_name = Column(String(120), nullable=False)
    category = Column(String(40), nullable=False)  # wrong_diagnosis | bad_translation | access_problem | bug | other
    priority = Column(String(20), nullable=False, default="normal")  # high (accessibility) | normal
    message = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default="open")  # open | in_progress | closed
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)


class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(String(64), primary_key=True, default=new_uuid)
    actor_id = Column(String(64), nullable=False, index=True)
    action = Column(String(80), nullable=False, index=True)
    target = Column(String(160), nullable=False)
    metadata_json = Column(Text, nullable=False, default="{}")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)


class AICostEvent(Base):
    __tablename__ = "ai_cost_events"

    id = Column(String(64), primary_key=True, default=new_uuid)
    user_id = Column(String(64), nullable=True, index=True)
    operation = Column(String(64), nullable=False)  # handwriting | unverified_bug | lesson
    model_version = Column(String(64), nullable=False)
    cached = Column(Boolean, nullable=False, default=False)
    estimated_cost_usd = Column(Float, nullable=False, default=0.0)
    latency_ms = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)


class MagicLinkToken(Base):
    __tablename__ = "magic_link_tokens"

    id = Column(String(64), primary_key=True, default=new_uuid)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    email = Column(String(254), nullable=False, index=True)
    token_hash = Column(String(128), nullable=False, unique=True, index=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    used_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class Concept(Base):
    __tablename__ = "concepts"

    id = Column(String(64), primary_key=True)
    grade = Column(Integer, nullable=False, index=True)  # 6..10
    topic = Column(String(64), nullable=False, index=True)
    title_en = Column(String(200), nullable=False)
    title_hi = Column(String(200), nullable=False)
    description_en = Column(Text, nullable=False, default="")
    description_hi = Column(Text, nullable=False, default="")
    mini_check_json = Column(Text, nullable=False, default="[]")
    status = Column(String(20), nullable=False, default="draft")
    reviewed_by = Column(String(120), nullable=True)
    source_id = Column(String(64), nullable=True)


class ConceptEdge(Base):
    __tablename__ = "concept_edges"

    id = Column(String(64), primary_key=True, default=new_uuid)
    prerequisite_concept_id = Column(String(64), ForeignKey("concepts.id"), nullable=False, index=True)
    dependent_concept_id = Column(String(64), ForeignKey("concepts.id"), nullable=False, index=True)


class ProblemTemplate(Base):
    __tablename__ = "templates"

    id = Column(String(64), primary_key=True)
    bug_id = Column(String(64), nullable=True, index=True)
    concept_id = Column(String(64), nullable=True, index=True)
    topic = Column(String(64), nullable=False, index=True)
    grade = Column(Integer, nullable=False, default=9)
    difficulty = Column(Integer, nullable=False, default=2)
    prompt_en_tpl = Column(Text, nullable=False)
    prompt_hi_tpl = Column(Text, nullable=False)
    expr_tpl = Column(String(250), nullable=False)
    param_ranges_json = Column(Text, nullable=False, default="{}")
    bug_sensitivity_json = Column(Text, nullable=False, default="[]")
    is_foundation = Column(Boolean, nullable=False, default=False)
    status = Column(String(20), nullable=False, default="draft")
    version = Column(String(16), nullable=False, default="1.0")
    reviewed_by = Column(String(120), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    source_id = Column(String(64), nullable=True)


class TemplateVariant(Base):
    __tablename__ = "template_variants"

    id = Column(String(64), primary_key=True, default=new_uuid)
    template_id = Column(String(64), ForeignKey("templates.id"), nullable=False, index=True)
    params_json = Column(Text, nullable=False)
    rendered_expr = Column(String(250), nullable=False)
    correct_answer = Column(String(200), nullable=False)
    wrong_answers_json = Column(Text, nullable=False, default="{}")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class Cohort(Base):
    __tablename__ = "cohorts"

    id = Column(String(64), primary_key=True, default=new_uuid)
    name = Column(String(120), nullable=False)
    class_id = Column(String(64), nullable=True, index=True)
    spacing_days_json = Column(Text, nullable=False, default="[3, 10, 30]")
    auto_fix_enabled = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class ExperimentFlag(Base):
    __tablename__ = "experiment_flags"

    id = Column(String(64), primary_key=True, default=new_uuid)
    cohort_id = Column(String(64), ForeignKey("cohorts.id"), nullable=False, index=True)
    flag_key = Column(String(64), nullable=False)
    flag_value = Column(String(120), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class PracticeSession(Base):
    __tablename__ = "practice_sessions"

    id = Column(String(64), primary_key=True, default=new_uuid)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    cohort_id = Column(String(64), nullable=True)
    session_date = Column(String(20), nullable=False, index=True)
    status = Column(String(20), nullable=False, default="active")
    assigned_by_teacher_id = Column(String(64), nullable=True)
    title = Column(String(200), nullable=False, default="Daily 10-Minute Session")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    completed_at = Column(DateTime(timezone=True), nullable=True)


class PracticeItem(Base):
    __tablename__ = "practice_items"

    id = Column(String(64), primary_key=True, default=new_uuid)
    session_id = Column(String(64), ForeignKey("practice_sessions.id"), nullable=False, index=True)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    item_type = Column(String(32), nullable=False)  # retest | targeted_bug | new_topic | foundation | assignment
    template_id = Column(String(64), nullable=True)
    bug_id = Column(String(64), nullable=True)
    concept_id = Column(String(64), nullable=True)
    prompt_en = Column(Text, nullable=False)
    prompt_hi = Column(Text, nullable=False)
    expr = Column(String(250), nullable=False)
    correct_answer = Column(String(200), nullable=False)
    wrong_answers_json = Column(Text, nullable=False, default="{}")
    hints_json = Column(Text, nullable=False, default="[]")
    hints_used = Column(Integer, nullable=False, default=0)
    attempt_steps_json = Column(Text, nullable=False, default="[]")
    student_answer = Column(String(200), nullable=True)
    is_correct = Column(Boolean, nullable=True)
    fix_opened = Column(Boolean, nullable=False, default=False)
    redo_completed = Column(Boolean, nullable=False, default=False)
    client_event_id = Column(String(64), nullable=True, unique=True, index=True)
    answered_at = Column(DateTime(timezone=True), nullable=True)


class RetestSchedule(Base):
    __tablename__ = "retest_schedules"

    id = Column(String(64), primary_key=True, default=new_uuid)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    bug_record_id = Column(String(64), ForeignKey("bug_records.id"), nullable=False, index=True)
    bug_id = Column(String(64), nullable=False, index=True)
    cohort_id = Column(String(64), nullable=True)
    interval_index = Column(Integer, nullable=False, default=0)
    intervals_json = Column(Text, nullable=False, default="[3, 10, 30]")
    timezone_name = Column(String(64), nullable=False, default="Asia/Kolkata")
    due_at = Column(DateTime(timezone=True), nullable=False, index=True)
    grace_until = Column(DateTime(timezone=True), nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    relapsed_count = Column(Integer, nullable=False, default=0)


class Worksheet(Base):
    __tablename__ = "worksheets"

    id = Column(String(64), primary_key=True, default=new_uuid)
    teacher_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    class_id = Column(String(64), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    language = Column(String(10), nullable=False, default="en")
    large_print = Column(Boolean, nullable=False, default=False)
    items_json = Column(Text, nullable=False, default="[]")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class GuardianSummary(Base):
    __tablename__ = "guardian_summaries"

    id = Column(String(64), primary_key=True, default=new_uuid)
    guardian_user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    period_start = Column(String(32), nullable=False)
    period_end = Column(String(32), nullable=False)
    summary_en = Column(Text, nullable=False)
    summary_hi = Column(Text, nullable=False)
    opt_in_token = Column(String(64), nullable=False, unique=True)
    unsubscribed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class ReminderPreference(Base):
    __tablename__ = "reminders"

    id = Column(String(64), primary_key=True, default=new_uuid)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    student_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    channel = Column(String(20), nullable=False, default="email")  # webpush | email | sms | whatsapp
    consent_id = Column(String(64), ForeignKey("consents.id"), nullable=False)
    quiet_start_hour = Column(Integer, nullable=False, default=21)
    quiet_end_hour = Column(Integer, nullable=False, default=7)
    max_per_week = Column(Integer, nullable=False, default=3)
    sent_this_week = Column(Integer, nullable=False, default=0)
    opt_out_token = Column(String(64), nullable=False, unique=True)
    active = Column(Boolean, nullable=False, default=True)
    last_sent_at = Column(DateTime(timezone=True), nullable=True)


class UsageCount(Base):
    __tablename__ = "usage_counts"

    id = Column(String(64), primary_key=True, default=new_uuid)
    metric_date = Column(String(20), nullable=False, index=True)
    metric_key = Column(String(64), nullable=False, index=True)
    cohort_id = Column(String(64), nullable=True, index=True)
    count = Column(Integer, nullable=False, default=0)


class ContentReview(Base):
    __tablename__ = "content_reviews"

    id = Column(String(64), primary_key=True, default=new_uuid)
    item_type = Column(String(32), nullable=False, index=True)  # bug | template | lesson | concept
    item_id = Column(String(64), nullable=False, index=True)
    reviewer_name = Column(String(120), nullable=False)
    decision = Column(String(20), nullable=False)  # approved | needs_changes | draft
    notes = Column(Text, nullable=False, default="")
    reviewed_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)


class VisualSpecRecord(Base):
    __tablename__ = "visual_specs"

    id = Column(String(64), primary_key=True)
    type = Column(String(20), nullable=False, index=True)  # computed | curated
    chapter_code = Column(String(40), nullable=False, index=True)
    title_en = Column(String(200), nullable=False)
    title_hi = Column(String(240), nullable=False)
    spec_json = Column(Text, nullable=False)
    source = Column(String(200), nullable=False)
    licence = Column(String(64), nullable=False, default="pending_check")
    status = Column(String(20), nullable=False, default="draft")  # draft | reviewed | live
    reviewed_by = Column(String(120), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    has_unit_tests = Column(Boolean, nullable=False, default=False)
    version = Column(String(16), nullable=False, default="1.0")
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
