"""Public message board endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.database import get_session
from backend.app.core.deps import get_current_user
from backend.app.models.user import User
from backend.app.schemas.message_board import (
    BoardMessageCreate,
    BoardMessageResponse,
    BoardMessageUpdate,
)
from backend.app.services import message_board_service

router = APIRouter(prefix="/message-board", tags=["Message Board"])


@router.get("/", response_model=list[BoardMessageResponse])
async def list_messages(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    return await message_board_service.list_messages(
        user, session, limit=limit, offset=offset
    )


@router.post("/", response_model=BoardMessageResponse, status_code=201)
async def create_message(
    req: BoardMessageCreate,
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    return await message_board_service.create_message(req.content, user, session)


@router.patch("/{message_id}", response_model=BoardMessageResponse)
async def update_message(
    message_id: int,
    req: BoardMessageUpdate,
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    return await message_board_service.update_message(
        message_id, req.content, user, session
    )


@router.delete("/{message_id}", status_code=204)
async def delete_message(
    message_id: int,
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    await message_board_service.delete_message(message_id, user, session)


@router.post("/{message_id}/like", response_model=BoardMessageResponse)
async def toggle_like(
    message_id: int,
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    return await message_board_service.toggle_like(message_id, user, session)
