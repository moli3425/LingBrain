"""Add quiz retry fields and public message board tables."""

from typing import Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql


revision: str = "22"
down_revision: Union[str, None] = "21"
branch_labels: Union[str, None] = None
depends_on: Union[str, None] = None


def upgrade() -> None:
    op.add_column(
        "quiz_sessions",
        sa.Column("parent_session_id", postgresql.UUID(as_uuid=False), nullable=True),
    )
    op.add_column(
        "quiz_sessions",
        sa.Column("attempt_number", sa.Integer(), nullable=False, server_default="1"),
    )
    op.create_index(
        "ix_quiz_sessions_parent_session_id",
        "quiz_sessions",
        ["parent_session_id"],
    )
    op.create_foreign_key(
        "quiz_sessions_parent_session_id_fkey",
        "quiz_sessions",
        "quiz_sessions",
        ["parent_session_id"],
        ["id"],
    )
    op.alter_column("quiz_sessions", "attempt_number", server_default=None)

    op.create_table(
        "board_messages",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("content", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_board_messages_user_id", "board_messages", ["user_id"])

    op.create_table(
        "board_message_likes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("message_id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["message_id"], ["board_messages.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("message_id", "user_id"),
    )
    op.create_index(
        "ix_board_message_likes_message_id",
        "board_message_likes",
        ["message_id"],
    )
    op.create_index(
        "ix_board_message_likes_user_id",
        "board_message_likes",
        ["user_id"],
    )


def downgrade() -> None:
    op.drop_index("ix_board_message_likes_user_id", table_name="board_message_likes")
    op.drop_index("ix_board_message_likes_message_id", table_name="board_message_likes")
    op.drop_table("board_message_likes")
    op.drop_index("ix_board_messages_user_id", table_name="board_messages")
    op.drop_table("board_messages")

    op.drop_constraint(
        "quiz_sessions_parent_session_id_fkey",
        "quiz_sessions",
        type_="foreignkey",
    )
    op.drop_index("ix_quiz_sessions_parent_session_id", table_name="quiz_sessions")
    op.drop_column("quiz_sessions", "attempt_number")
    op.drop_column("quiz_sessions", "parent_session_id")
