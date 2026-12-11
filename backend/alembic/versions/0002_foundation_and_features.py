"""Add auth uniqueness, user display preferences, magic links, and Section 28 learning/ops tables.

Revision ID: 0002_foundation_and_features
Revises: 0001_initial_schema
Create Date: 2026-12-11
"""

from alembic import op
import sqlalchemy as sa

revision = "0002_foundation_and_features"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(sa.Column("dyslexia_font", sa.Boolean(), nullable=False, server_default=sa.false()))
        batch_op.add_column(sa.Column("line_spacing", sa.String(20), nullable=False, server_default="normal"))
        batch_op.add_column(sa.Column("line_length", sa.String(20), nullable=False, server_default="standard"))
        batch_op.add_column(sa.Column("high_contrast", sa.Boolean(), nullable=False, server_default=sa.false()))
        batch_op.add_column(sa.Column("reading_level", sa.String(20), nullable=False, server_default="standard"))
        batch_op.add_column(sa.Column("voice_speed", sa.Float(), nullable=False, server_default="1.0"))
        batch_op.add_column(sa.Column("streaks_opt_in", sa.Boolean(), nullable=False, server_default=sa.false()))
        batch_op.add_column(sa.Column("cohort_id", sa.String(64), nullable=True))

    with op.batch_alter_table("bugs") as batch_op:
        batch_op.add_column(sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True))
        batch_op.add_column(sa.Column("source_id", sa.String(64), nullable=True))

    with op.batch_alter_table("lessons") as batch_op:
        batch_op.add_column(sa.Column("status", sa.String(20), nullable=False, server_default="draft"))
        batch_op.add_column(sa.Column("review_badge", sa.String(40), nullable=False, server_default="NEEDS REVIEW"))
        batch_op.add_column(sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True))

    with op.batch_alter_table("ai_cost_events") as batch_op:
        batch_op.add_column(sa.Column("user_id", sa.String(64), nullable=True))

    op.create_table(
        "magic_link_tokens",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("email", sa.String(254), nullable=False, index=True),
        sa.Column("token_hash", sa.String(128), nullable=False, unique=True, index=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "concepts",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("grade", sa.Integer(), nullable=False, index=True),
        sa.Column("topic", sa.String(64), nullable=False, index=True),
        sa.Column("title_en", sa.String(200), nullable=False),
        sa.Column("title_hi", sa.String(200), nullable=False),
        sa.Column("description_en", sa.Text(), nullable=False, server_default=""),
        sa.Column("description_hi", sa.Text(), nullable=False, server_default=""),
        sa.Column("mini_check_json", sa.Text(), nullable=False, server_default="[]"),
        sa.Column("status", sa.String(20), nullable=False, server_default="draft"),
        sa.Column("reviewed_by", sa.String(120), nullable=True),
        sa.Column("source_id", sa.String(64), nullable=True),
    )

    op.create_table(
        "concept_edges",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("prerequisite_concept_id", sa.String(64), sa.ForeignKey("concepts.id"), nullable=False, index=True),
        sa.Column("dependent_concept_id", sa.String(64), sa.ForeignKey("concepts.id"), nullable=False, index=True),
    )

    op.create_table(
        "templates",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("bug_id", sa.String(64), nullable=True, index=True),
        sa.Column("concept_id", sa.String(64), nullable=True, index=True),
        sa.Column("topic", sa.String(64), nullable=False, index=True),
        sa.Column("grade", sa.Integer(), nullable=False, server_default="9"),
        sa.Column("difficulty", sa.Integer(), nullable=False, server_default="2"),
        sa.Column("prompt_en_tpl", sa.Text(), nullable=False),
        sa.Column("prompt_hi_tpl", sa.Text(), nullable=False),
        sa.Column("expr_tpl", sa.String(250), nullable=False),
        sa.Column("param_ranges_json", sa.Text(), nullable=False, server_default="{}"),
        sa.Column("bug_sensitivity_json", sa.Text(), nullable=False, server_default="[]"),
        sa.Column("is_foundation", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("status", sa.String(20), nullable=False, server_default="draft"),
        sa.Column("version", sa.String(16), nullable=False, server_default="1.0"),
        sa.Column("reviewed_by", sa.String(120), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("source_id", sa.String(64), nullable=True),
    )

    op.create_table(
        "template_variants",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("template_id", sa.String(64), sa.ForeignKey("templates.id"), nullable=False, index=True),
        sa.Column("params_json", sa.Text(), nullable=False),
        sa.Column("rendered_expr", sa.String(250), nullable=False),
        sa.Column("correct_answer", sa.String(200), nullable=False),
        sa.Column("wrong_answers_json", sa.Text(), nullable=False, server_default="{}"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "cohorts",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("class_id", sa.String(64), nullable=True, index=True),
        sa.Column("spacing_days_json", sa.Text(), nullable=False, server_default="[3, 10, 30]"),
        sa.Column("auto_fix_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "experiment_flags",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("cohort_id", sa.String(64), sa.ForeignKey("cohorts.id"), nullable=False, index=True),
        sa.Column("flag_key", sa.String(64), nullable=False),
        sa.Column("flag_value", sa.String(120), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "practice_sessions",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("cohort_id", sa.String(64), nullable=True),
        sa.Column("session_date", sa.String(20), nullable=False, index=True),
        sa.Column("status", sa.String(20), nullable=False, server_default="active"),
        sa.Column("assigned_by_teacher_id", sa.String(64), nullable=True),
        sa.Column("title", sa.String(200), nullable=False, server_default="Daily 10-Minute Session"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "practice_items",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("session_id", sa.String(64), sa.ForeignKey("practice_sessions.id"), nullable=False, index=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("item_type", sa.String(32), nullable=False),
        sa.Column("template_id", sa.String(64), nullable=True),
        sa.Column("bug_id", sa.String(64), nullable=True),
        sa.Column("concept_id", sa.String(64), nullable=True),
        sa.Column("prompt_en", sa.Text(), nullable=False),
        sa.Column("prompt_hi", sa.Text(), nullable=False),
        sa.Column("expr", sa.String(250), nullable=False),
        sa.Column("correct_answer", sa.String(200), nullable=False),
        sa.Column("wrong_answers_json", sa.Text(), nullable=False, server_default="{}"),
        sa.Column("hints_json", sa.Text(), nullable=False, server_default="[]"),
        sa.Column("hints_used", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("attempt_steps_json", sa.Text(), nullable=False, server_default="[]"),
        sa.Column("student_answer", sa.String(200), nullable=True),
        sa.Column("is_correct", sa.Boolean(), nullable=True),
        sa.Column("fix_opened", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("redo_completed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("client_event_id", sa.String(64), nullable=True, unique=True, index=True),
        sa.Column("answered_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "retest_schedules",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("bug_record_id", sa.String(64), sa.ForeignKey("bug_records.id"), nullable=False, index=True),
        sa.Column("bug_id", sa.String(64), nullable=False, index=True),
        sa.Column("cohort_id", sa.String(64), nullable=True),
        sa.Column("interval_index", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("intervals_json", sa.Text(), nullable=False, server_default="[3, 10, 30]"),
        sa.Column("timezone_name", sa.String(64), nullable=False, server_default="Asia/Kolkata"),
        sa.Column("due_at", sa.DateTime(timezone=True), nullable=False, index=True),
        sa.Column("grace_until", sa.DateTime(timezone=True), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("relapsed_count", sa.Integer(), nullable=False, server_default="0"),
    )

    op.create_table(
        "worksheets",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("teacher_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("class_id", sa.String(64), nullable=False, index=True),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("language", sa.String(10), nullable=False, server_default="en"),
        sa.Column("large_print", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("items_json", sa.Text(), nullable=False, server_default="[]"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "guardian_summaries",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("guardian_user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("period_start", sa.String(32), nullable=False),
        sa.Column("period_end", sa.String(32), nullable=False),
        sa.Column("summary_en", sa.Text(), nullable=False),
        sa.Column("summary_hi", sa.Text(), nullable=False),
        sa.Column("opt_in_token", sa.String(64), nullable=False, unique=True),
        sa.Column("unsubscribed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "reminders",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("student_id", sa.String(64), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("channel", sa.String(20), nullable=False, server_default="email"),
        sa.Column("consent_id", sa.String(64), sa.ForeignKey("consents.id"), nullable=False),
        sa.Column("quiet_start_hour", sa.Integer(), nullable=False, server_default="21"),
        sa.Column("quiet_end_hour", sa.Integer(), nullable=False, server_default="7"),
        sa.Column("max_per_week", sa.Integer(), nullable=False, server_default="3"),
        sa.Column("sent_this_week", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("opt_out_token", sa.String(64), nullable=False, unique=True),
        sa.Column("active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("last_sent_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "usage_counts",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("metric_date", sa.String(20), nullable=False, index=True),
        sa.Column("metric_key", sa.String(64), nullable=False, index=True),
        sa.Column("cohort_id", sa.String(64), nullable=True, index=True),
        sa.Column("count", sa.Integer(), nullable=False, server_default="0"),
    )

    op.create_table(
        "content_reviews",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("item_type", sa.String(32), nullable=False, index=True),
        sa.Column("item_id", sa.String(64), nullable=False, index=True),
        sa.Column("reviewer_name", sa.String(120), nullable=False),
        sa.Column("decision", sa.String(20), nullable=False),
        sa.Column("notes", sa.Text(), nullable=False, server_default=""),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    for table in (
        "content_reviews",
        "usage_counts",
        "reminders",
        "guardian_summaries",
        "worksheets",
        "retest_schedules",
        "practice_items",
        "practice_sessions",
        "experiment_flags",
        "cohorts",
        "template_variants",
        "templates",
        "concept_edges",
        "concepts",
        "magic_link_tokens",
    ):
        op.drop_table(table)

    with op.batch_alter_table("ai_cost_events") as batch_op:
        batch_op.drop_column("user_id")
    with op.batch_alter_table("lessons") as batch_op:
        batch_op.drop_column("reviewed_at")
        batch_op.drop_column("review_badge")
        batch_op.drop_column("status")
    with op.batch_alter_table("bugs") as batch_op:
        batch_op.drop_column("source_id")
        batch_op.drop_column("reviewed_at")
    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_column("cohort_id")
        batch_op.drop_column("streaks_opt_in")
        batch_op.drop_column("voice_speed")
        batch_op.drop_column("reading_level")
        batch_op.drop_column("high_contrast")
        batch_op.drop_column("line_length")
        batch_op.drop_column("line_spacing")
        batch_op.drop_column("dyslexia_font")
