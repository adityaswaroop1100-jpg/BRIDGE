"""Add visual_specs table for BRIDGE Visual Science Lab (CBSE Class 10, 086).

Revision ID: 0003_visual_science_lab
Revises: 0002_foundation_and_features
Create Date: 2026-12-17
"""

from alembic import op
import sqlalchemy as sa

revision = "0003_visual_science_lab"
down_revision = "0002_foundation_and_features"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "visual_specs",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("type", sa.String(20), nullable=False),
        sa.Column("chapter_code", sa.String(40), nullable=False),
        sa.Column("title_en", sa.String(200), nullable=False),
        sa.Column("title_hi", sa.String(240), nullable=False),
        sa.Column("spec_json", sa.Text(), nullable=False),
        sa.Column("source", sa.String(200), nullable=False),
        sa.Column("licence", sa.String(64), nullable=False, server_default="pending_check"),
        sa.Column("status", sa.String(20), nullable=False, server_default="draft"),
        sa.Column("reviewed_by", sa.String(120), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("has_unit_tests", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("version", sa.String(16), nullable=False, server_default="1.0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_visual_specs_type", "visual_specs", ["type"])
    op.create_index("ix_visual_specs_chapter_code", "visual_specs", ["chapter_code"])


def downgrade() -> None:
    op.drop_index("ix_visual_specs_chapter_code", table_name="visual_specs")
    op.drop_index("ix_visual_specs_type", table_name="visual_specs")
    op.drop_table("visual_specs")
