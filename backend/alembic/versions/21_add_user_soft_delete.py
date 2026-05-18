"""Add user soft-delete retention fields."""

from alembic import op
import sqlalchemy as sa

revision = "21_add_user_soft_delete"
down_revision = "20_kb_chat_message_count"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("deleted_at", sa.DateTime(), nullable=True))
    op.add_column("users", sa.Column("delete_after", sa.DateTime(), nullable=True))
    op.add_column("users", sa.Column("deletion_reason", sa.String(length=500), nullable=True))
    op.create_index("ix_users_deleted_at", "users", ["deleted_at"])
    op.create_index("ix_users_delete_after", "users", ["delete_after"])


def downgrade() -> None:
    op.drop_index("ix_users_delete_after", table_name="users")
    op.drop_index("ix_users_deleted_at", table_name="users")
    op.drop_column("users", "deletion_reason")
    op.drop_column("users", "delete_after")
    op.drop_column("users", "deleted_at")
