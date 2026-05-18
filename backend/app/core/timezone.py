"""Timezone helpers for user-facing Beijing time."""

from __future__ import annotations

from datetime import datetime, timezone
from zoneinfo import ZoneInfo

BEIJING_TZ = ZoneInfo("Asia/Shanghai")


def as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def to_beijing(dt: datetime) -> datetime:
    return as_utc(dt).astimezone(BEIJING_TZ)


def beijing_now() -> datetime:
    return datetime.now(BEIJING_TZ)


def beijing_date_key(dt: datetime | None = None) -> str:
    return (to_beijing(dt) if dt else beijing_now()).strftime("%Y-%m-%d")
