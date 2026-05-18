"""Message board schemas."""

from datetime import datetime

from pydantic import BaseModel, Field


class BoardMessageCreate(BaseModel):
    content: str = Field(min_length=1, max_length=1000)


class BoardMessageUpdate(BaseModel):
    content: str = Field(min_length=1, max_length=1000)


class BoardMessageResponse(BaseModel):
    id: int
    user_id: int
    username: str
    full_name: str
    avatar_url: str | None = None
    content: str
    like_count: int = 0
    liked_by_me: bool = False
    can_edit: bool = False
    created_at: datetime
    updated_at: datetime
