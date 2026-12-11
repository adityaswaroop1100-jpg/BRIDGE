"""Initial BRIDGE production schema (18 tables + AI cost events).

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-10
"""

from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("role", sa.String(20), nullable=False, index=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("email", sa.String(254), nullable=True, unique=True, index=True),
        sa.Column("language", sa.String(5), nullable=False, server_default="hi"),
        sa.Column("mode", sa.String(20), nullable=False, server_default="universal"),
        sa.Column("is_demo", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, index=True),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True, index=True),
    )

    op.create_table(
        "auth_credentials",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("method", sa.String(32), nullable=False),
        sa.Column("secret_hash", sa.Text(), nullable=False),
        sa.Column("failed_attempts", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_login", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "schools_classes",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("teacher_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("class_code", sa.String(16), nullable=False, unique=True, index=True),
        sa.Column("grade", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "enrollments",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("class_id", sa.String(64), sa.ForeignKey("schools_classes.id"), nullable=False, index=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("joined_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_enrollments_class_student", "enrollments", ["class_id", "student_id"], unique=True)

    op.create_table(
        "consents",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("consent_type", sa.String(64), nullable=False),
        sa.Column("given_by", sa.String(20), nullable=False),
        sa.Column("guardian_name", sa.String(120), nullable=True),
        sa.Column("notice_version", sa.String(32), nullable=False),
        sa.Column("given_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("withdrawn_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "guardians",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("guardian_user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("student_user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("relationship_label", sa.String(40), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "content_sources",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("item_type", sa.String(32), nullable=False, index=True),
        sa.Column("item_id", sa.String(64), nullable=False, index=True),
        sa.Column("source_name", sa.String(200), nullable=False),
        sa.Column("licence_status", sa.String(32), nullable=False),
        sa.Column("credit_text", sa.Text(), nullable=False),
        sa.Column("checked_by", sa.String(120), nullable=True),
        sa.Column("checked_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "questions",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("topic", sa.String(64), nullable=False, index=True),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("text_hi", sa.Text(), nullable=True),
        sa.Column("correct_answer", sa.String(200), nullable=False),
        sa.Column("solution_steps", sa.Text(), nullable=False),
        sa.Column("language", sa.String(10), nullable=False, server_default="bilingual"),
        sa.Column("reviewed_by", sa.String(120), nullable=True),
        sa.Column("version", sa.String(16), nullable=False, server_default="1.0"),
        sa.Column("source_id", sa.String(64), nullable=True),
    )

    op.create_table(
        "bugs",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("number", sa.Integer(), nullable=False),
        sa.Column("name_en", sa.String(200), nullable=False),
        sa.Column("name_hi", sa.String(200), nullable=False),
        sa.Column("prerequisite_en", sa.String(250), nullable=False),
        sa.Column("prerequisite_hi", sa.String(250), nullable=False),
        sa.Column("lesson_id", sa.String(64), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("version", sa.String(16), nullable=False),
        sa.Column("reviewed_by", sa.String(120), nullable=True),
    )

    op.create_table(
        "lessons",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("bug_id", sa.String(64), nullable=False, index=True),
        sa.Column("language", sa.String(10), nullable=False, index=True),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("prerequisite", sa.String(250), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("example", sa.Text(), nullable=False),
        sa.Column("reviewed_by", sa.String(120), nullable=True),
        sa.Column("version", sa.String(16), nullable=False),
        sa.Column("source_id", sa.String(64), nullable=True),
    )

    op.create_table(
        "attempts",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("question_id", sa.String(64), sa.ForeignKey("questions.id"), nullable=False, index=True),
        sa.Column("input_type", sa.String(20), nullable=False),
        sa.Column("steps_json", sa.Text(), nullable=False),
        sa.Column("final_answer", sa.String(200), nullable=False),
        sa.Column("is_correct", sa.Boolean(), nullable=False),
        sa.Column("expected_bug_id", sa.String(64), nullable=True),
        sa.Column("gemini_model_version", sa.String(64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )

    op.create_table(
        "bug_records",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("bug_id", sa.String(64), nullable=False, index=True),
        sa.Column("status", sa.String(32), nullable=False),
        sa.Column("hits", sa.Integer(), nullable=False),
        sa.Column("applicable_count", sa.Integer(), nullable=False),
        sa.Column("evidence_attempt_ids", sa.Text(), nullable=False),
        sa.Column("unverified_note_en", sa.Text(), nullable=True),
        sa.Column("unverified_note_hi", sa.Text(), nullable=True),
        sa.Column("found_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("retest_due", sa.DateTime(timezone=True), nullable=True),
        sa.Column("repaired_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "retest_results",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("bug_record_id", sa.String(64), sa.ForeignKey("bug_records.id"), nullable=False, index=True),
        sa.Column("question_id", sa.String(64), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column("client_event_id", sa.String(64), nullable=True, unique=True, index=True),
        sa.Column("passed", sa.Boolean(), nullable=False),
        sa.Column("answered_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "past_paper_links",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("bug_id", sa.String(64), nullable=False, index=True),
        sa.Column("paper", sa.String(160), nullable=False),
        sa.Column("question_ref", sa.String(160), nullable=False),
        sa.Column("marks", sa.Integer(), nullable=False),
        sa.Column("source_id", sa.String(64), nullable=True),
    )

    op.create_table(
        "unmatched_candidates",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("attempt_id", sa.String(64), sa.ForeignKey("attempts.id"), nullable=False, index=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("prev_line", sa.Text(), nullable=False),
        sa.Column("broken_line", sa.Text(), nullable=False),
        sa.Column("suggested_rule_en", sa.Text(), nullable=False),
        sa.Column("suggested_rule_hi", sa.Text(), nullable=False),
        sa.Column("review_status", sa.String(20), nullable=False),
        sa.Column("reviewed_by", sa.String(120), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )

    op.create_table(
        "feedback_reports",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("attempt_id", sa.String(64), nullable=True),
        sa.Column("bug_id", sa.String(64), nullable=True),
        sa.Column("report_type", sa.String(40), nullable=False),
        sa.Column("note", sa.Text(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )

    op.create_table(
        "support_tickets",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.String(64), nullable=True, index=True),
        sa.Column("contact_name", sa.String(120), nullable=False),
        sa.Column("category", sa.String(40), nullable=False),
        sa.Column("priority", sa.String(20), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )

    op.create_table(
        "audit_log",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("actor_id", sa.String(64), nullable=False, index=True),
        sa.Column("action", sa.String(80), nullable=False, index=True),
        sa.Column("target", sa.String(160), nullable=False),
        sa.Column("metadata_json", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )

    op.create_table(
        "ai_cost_events",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("operation", sa.String(64), nullable=False),
        sa.Column("model_version", sa.String(64), nullable=False),
        sa.Column("cached", sa.Boolean(), nullable=False),
        sa.Column("estimated_cost_usd", sa.Float(), nullable=False),
        sa.Column("latency_ms", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )


def downgrade() -> None:
    for table in (
        "ai_cost_events",
        "audit_log",
        "support_tickets",
        "feedback_reports",
        "unmatched_candidates",
        "past_paper_links",
        "retest_results",
        "bug_records",
        "attempts",
        "lessons",
        "bugs",
        "questions",
        "content_sources",
        "guardians",
        "consents",
        "enrollments",
        "schools_classes",
        "auth_credentials",
        "users",
    ):
        op.drop_table(table)
