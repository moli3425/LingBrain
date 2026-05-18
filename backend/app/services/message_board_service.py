"""Public message board service."""

from datetime import datetime, timezone

from sqlalchemy import delete, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from backend.app.core.exceptions import ForbiddenError, NotFoundError
from backend.app.models.message_board import BoardMessage, BoardMessageLike
from backend.app.models.user import User
from backend.app.schemas.message_board import BoardMessageResponse


async def list_messages(
    user: User,
    db: AsyncSession,
    *,
    limit: int = 50,
    offset: int = 0,
) -> list[BoardMessageResponse]:
    like_count_subq = (
        select(
            BoardMessageLike.message_id,
            func.count(BoardMessageLike.id).label("like_count"),
        )
        .group_by(BoardMessageLike.message_id)
        .subquery()
    )
    liked_subq = (
        select(BoardMessageLike.message_id)
        .where(BoardMessageLike.user_id == user.id)
        .subquery()
    )
    result = await db.execute(
        select(
            BoardMessage,
            User.username,
            User.full_name,
            User.avatar_url,
            func.coalesce(like_count_subq.c.like_count, 0),
            liked_subq.c.message_id.isnot(None),
        )
        .join(User, BoardMessage.user_id == User.id)
        .outerjoin(like_count_subq, BoardMessage.id == like_count_subq.c.message_id)
        .outerjoin(liked_subq, BoardMessage.id == liked_subq.c.message_id)
        .order_by(BoardMessage.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    return [
        BoardMessageResponse(
            id=message.id,
            user_id=message.user_id,
            username=username,
            full_name=full_name,
            avatar_url=avatar_url,
            content=message.content,
            like_count=like_count,
            liked_by_me=liked_by_me,
            can_edit=user.is_admin or message.user_id == user.id,
            created_at=message.created_at,
            updated_at=message.updated_at,
        )
        for message, username, full_name, avatar_url, like_count, liked_by_me in result.all()
    ]


async def create_message(content: str, user: User, db: AsyncSession) -> BoardMessageResponse:
    message = BoardMessage(user_id=user.id, content=content.strip())
    db.add(message)
    await db.flush()
    await db.refresh(message)
    return BoardMessageResponse(
        id=message.id,
        user_id=user.id,
        username=user.username,
        full_name=user.full_name,
        avatar_url=user.avatar_url,
        content=message.content,
        like_count=0,
        liked_by_me=False,
        can_edit=True,
        created_at=message.created_at,
        updated_at=message.updated_at,
    )


async def update_message(message_id: int, content: str, user: User, db: AsyncSession) -> BoardMessageResponse:
    message = await _get_message_or_404(message_id, db)
    if message.user_id != user.id and not user.is_admin:
        raise ForbiddenError("Only the author can edit this message")
    message.content = content.strip()
    message.updated_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.add(message)
    await db.flush()
    return await get_message(message_id, user, db)


async def delete_message(message_id: int, user: User, db: AsyncSession) -> None:
    message = await _get_message_or_404(message_id, db)
    if message.user_id != user.id and not user.is_admin:
        raise ForbiddenError("Only the author can delete this message")
    await db.execute(delete(BoardMessageLike).where(BoardMessageLike.message_id == message_id))
    await db.delete(message)


async def toggle_like(message_id: int, user: User, db: AsyncSession) -> BoardMessageResponse:
    await _get_message_or_404(message_id, db)
    existing = await db.execute(
        select(BoardMessageLike).where(
            BoardMessageLike.message_id == message_id,
            BoardMessageLike.user_id == user.id,
        )
    )
    like = existing.scalar_one_or_none()
    if like:
        await db.delete(like)
    else:
        db.add(BoardMessageLike(message_id=message_id, user_id=user.id))
    await db.flush()
    return await get_message(message_id, user, db)


async def get_message(message_id: int, user: User, db: AsyncSession) -> BoardMessageResponse:
    messages = await _messages_by_ids([message_id], user, db)
    if not messages:
        raise NotFoundError("Message")
    return messages[0]


async def _get_message_or_404(message_id: int, db: AsyncSession) -> BoardMessage:
    result = await db.execute(select(BoardMessage).where(BoardMessage.id == message_id))
    message = result.scalar_one_or_none()
    if not message:
        raise NotFoundError("Message")
    return message


async def _messages_by_ids(ids: list[int], user: User, db: AsyncSession) -> list[BoardMessageResponse]:
    like_count_subq = (
        select(
            BoardMessageLike.message_id,
            func.count(BoardMessageLike.id).label("like_count"),
        )
        .where(BoardMessageLike.message_id.in_(ids))
        .group_by(BoardMessageLike.message_id)
        .subquery()
    )
    liked_subq = (
        select(BoardMessageLike.message_id)
        .where(BoardMessageLike.user_id == user.id, BoardMessageLike.message_id.in_(ids))
        .subquery()
    )
    result = await db.execute(
        select(
            BoardMessage,
            User.username,
            User.full_name,
            User.avatar_url,
            func.coalesce(like_count_subq.c.like_count, 0),
            liked_subq.c.message_id.isnot(None),
        )
        .join(User, BoardMessage.user_id == User.id)
        .outerjoin(like_count_subq, BoardMessage.id == like_count_subq.c.message_id)
        .outerjoin(liked_subq, BoardMessage.id == liked_subq.c.message_id)
        .where(BoardMessage.id.in_(ids))
    )
    return [
        BoardMessageResponse(
            id=message.id,
            user_id=message.user_id,
            username=username,
            full_name=full_name,
            avatar_url=avatar_url,
            content=message.content,
            like_count=like_count,
            liked_by_me=liked_by_me,
            can_edit=user.is_admin or message.user_id == user.id,
            created_at=message.created_at,
            updated_at=message.updated_at,
        )
        for message, username, full_name, avatar_url, like_count, liked_by_me in result.all()
    ]
