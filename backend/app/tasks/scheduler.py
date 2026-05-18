"""
APScheduler — in-process scheduled tasks.

Integrated into the FastAPI lifespan; no external broker needed.
"""

from __future__ import annotations

import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from apscheduler.triggers.cron import CronTrigger

from backend.app.core.timezone import BEIJING_TZ

logger = logging.getLogger(__name__)


async def _daily_assistant_run() -> None:
    """Run AssistantGraph for every active user (full recompute + recommendations)."""
    from sqlmodel import select

    from backend.app.core.database import async_session_factory
    from backend.app.graphs.assistant.graph import assistant_graph
    from backend.app.models.user import User
    from backend.app.services import config_service

    async with async_session_factory() as session:
        enabled_val = await config_service.get_config("DAILY_ASSISTANT_ENABLED", session)
    if enabled_val == "false":
        logger.info("Daily assistant run: skipped (DAILY_ASSISTANT_ENABLED=false)")
        return

    async with async_session_factory() as session:
        result = await session.execute(select(User.id).where(User.is_active.is_(True)))
        user_ids: list[int] = [row[0] for row in result.all()]

    logger.info("Daily assistant run: processing %d users", len(user_ids))
    for uid in user_ids:
        try:
            await assistant_graph.ainvoke(
                {
                    "user_id": uid,
                    "session_id": None,
                    "trigger_type": "scheduled",
                }
            )
        except Exception:
            logger.exception("Assistant graph failed for user %d", uid)


async def _purge_expired_deleted_users() -> None:
    """Permanently remove users whose 30-day deletion retention has expired."""
    from backend.app.core.database import async_session_factory
    from backend.app.services.user_deletion_service import purge_expired_deleted_users

    async with async_session_factory() as session:
        count = await purge_expired_deleted_users(session)
        await session.commit()
    if count:
        logger.info("Purged %d expired deleted users", count)


def create_scheduler() -> AsyncIOScheduler:
    """Build and return a configured AsyncIOScheduler (not yet started)."""
    scheduler = AsyncIOScheduler(timezone=BEIJING_TZ)
    scheduler.add_job(
        _daily_assistant_run,
        trigger=CronTrigger(hour=0, minute=0, timezone=BEIJING_TZ),  # every day at 00:00 Beijing time
        id="daily_assistant",
        name="Daily full profile recompute",
        replace_existing=True,
    )
    scheduler.add_job(
        _purge_expired_deleted_users,
        trigger=CronTrigger(hour=1, minute=0, timezone=BEIJING_TZ),  # every day at 01:00 Beijing time
        id="purge_deleted_users",
        name="Permanently purge users after deletion retention",
        replace_existing=True,
    )
    return scheduler
