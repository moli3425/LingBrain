"""User deletion workflow: 30-day soft delete and permanent purge."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import text as sa_text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from backend.app.models.user import User


RETENTION_DAYS = 30


def _now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


async def soft_delete_user(
    user: User,
    session: AsyncSession,
    *,
    reason: str | None = None,
) -> User:
    """Disable a user and schedule permanent deletion."""
    now = _now()
    user.is_active = False
    user.deleted_at = now
    user.delete_after = now + timedelta(days=RETENTION_DAYS)
    user.deletion_reason = reason or "管理员删除"
    user.updated_at = now
    session.add(user)
    await session.flush()
    await session.refresh(user)
    return user


async def restore_deleted_user(user: User, session: AsyncSession) -> User:
    """Restore a user that is still in the 30-day retention window."""
    user.deleted_at = None
    user.delete_after = None
    user.deletion_reason = None
    user.is_active = True
    user.updated_at = _now()
    session.add(user)
    await session.flush()
    await session.refresh(user)
    return user


async def purge_user_data(user_id: int, session: AsyncSession) -> None:
    """Permanently delete a user and all owned/related data."""
    params = {"uid": user_id}

    statements = [
        "UPDATE notifications SET sender_id = NULL WHERE sender_id = :uid",
        "DELETE FROM notifications WHERE user_id = :uid",
        "DELETE FROM profile_shares WHERE user_id = :uid",
        "DELETE FROM user_profiles WHERE user_id = :uid",
        "DELETE FROM quiz_presets WHERE user_id = :uid",
        """
        DELETE FROM kb_chat_messages
        WHERE session_id IN (
            SELECT id FROM kb_chat_sessions
            WHERE user_id = :uid
               OR knowledge_base_id IN (
                    SELECT id FROM knowledge_bases WHERE owner_id = :uid
               )
        )
        """,
        """
        DELETE FROM kb_chat_sessions
        WHERE user_id = :uid
           OR knowledge_base_id IN (
                SELECT id FROM knowledge_bases WHERE owner_id = :uid
           )
        """,
        "DELETE FROM kb_acquisitions WHERE user_id = :uid",
        """
        DELETE FROM kb_acquisitions
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        """
        DELETE FROM kb_document_outlines
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        """
        UPDATE kb_chunks SET parent_chunk_id = NULL
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        """
        DELETE FROM kb_chunks
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        """
        UPDATE kb_documents SET folder_id = NULL
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        """
        DELETE FROM kb_documents
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        """
        UPDATE kb_folders SET parent_folder_id = NULL
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        """
        DELETE FROM kb_folders
        WHERE knowledge_base_id IN (SELECT id FROM knowledge_bases WHERE owner_id = :uid)
        """,
        "DELETE FROM knowledge_bases WHERE owner_id = :uid",
        """
        UPDATE exam_templates SET source_template_id = NULL
        WHERE source_template_id IN (SELECT id FROM exam_templates WHERE user_id = :uid)
        """,
        """
        DELETE FROM exam_template_slot_questions
        WHERE slot_id IN (
            SELECT s.id FROM exam_template_slots s
            JOIN exam_templates t ON t.id = s.template_id
            WHERE t.user_id = :uid
        )
        """,
        """
        DELETE FROM exam_template_slots
        WHERE template_id IN (SELECT id FROM exam_templates WHERE user_id = :uid)
        """,
        "DELETE FROM exam_templates WHERE user_id = :uid",
        """
        DELETE FROM quiz_acquisitions
        WHERE user_id = :uid
           OR session_id IN (
                SELECT id FROM quiz_sessions
                WHERE creator_id = :uid
                   OR solver_id = :uid
                   OR circle_id IN (SELECT id FROM study_circles WHERE creator_id = :uid)
           )
        """,
        """
        DELETE FROM circle_session_participants
        WHERE user_id = :uid
           OR session_id IN (
                SELECT id FROM quiz_sessions
                WHERE creator_id = :uid
                   OR solver_id = :uid
                   OR circle_id IN (SELECT id FROM study_circles WHERE creator_id = :uid)
           )
        """,
        """
        DELETE FROM quiz_responses
        WHERE user_id = :uid
           OR session_id IN (
                SELECT id FROM quiz_sessions
                WHERE creator_id = :uid
                   OR solver_id = :uid
                   OR circle_id IN (SELECT id FROM study_circles WHERE creator_id = :uid)
           )
        """,
        """
        DELETE FROM quiz_questions
        WHERE session_id IN (
            SELECT id FROM quiz_sessions
            WHERE creator_id = :uid
               OR solver_id = :uid
               OR circle_id IN (SELECT id FROM study_circles WHERE creator_id = :uid)
        )
        """,
        """
        DELETE FROM quiz_sessions
        WHERE creator_id = :uid
           OR solver_id = :uid
           OR circle_id IN (SELECT id FROM study_circles WHERE creator_id = :uid)
        """,
        "DELETE FROM circle_members WHERE user_id = :uid",
        """
        DELETE FROM circle_members
        WHERE circle_id IN (SELECT id FROM study_circles WHERE creator_id = :uid)
        """,
        """
        DELETE FROM circle_profiles
        WHERE circle_id IN (SELECT id FROM study_circles WHERE creator_id = :uid)
        """,
        "DELETE FROM study_circles WHERE creator_id = :uid",
        "DELETE FROM users WHERE id = :uid",
    ]

    for statement in statements:
        await session.execute(sa_text(statement), params)


async def purge_expired_deleted_users(session: AsyncSession) -> int:
    """Permanently purge users whose retention period has expired."""
    result = await session.execute(
        select(User.id).where(User.deleted_at.is_not(None), User.delete_after <= _now())
    )
    user_ids = [row[0] for row in result.all()]
    for user_id in user_ids:
        await purge_user_data(user_id, session)
    return len(user_ids)
