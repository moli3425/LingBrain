"""Test fixtures for LingBrain backend tests."""

import re

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker, create_async_engine
from sqlmodel import SQLModel

TEST_DB_URL = "postgresql+asyncpg://lingbrain:test@localhost:5432/lingbrain_test"


async def captcha_payload(client: AsyncClient) -> dict[str, str]:
    """Return a valid one-use CAPTCHA payload for auth requests."""
    resp = await client.get("/api/v2/auth/captcha")
    data = resp.json()
    answer = "".join(re.findall(r">([A-Z0-9])</text>", data["svg"]))
    return {"captcha_id": data["captcha_id"], "captcha_answer": answer}


@pytest_asyncio.fixture
async def engine() -> AsyncEngine:
    e = create_async_engine(TEST_DB_URL, echo=False)
    async with e.begin() as conn:
        await conn.run_sync(SQLModel.metadata.drop_all)
        await conn.run_sync(SQLModel.metadata.create_all)
    yield e
    async with e.begin() as conn:
        await conn.run_sync(SQLModel.metadata.drop_all)
    await e.dispose()


@pytest_asyncio.fixture
async def client(engine: AsyncEngine):
    """HTTP test client with app's DB overridden to the test DB."""
    from backend.app.core import config as cfg_module
    from backend.app.core import database as db_module
    from backend.app.core import redis_pubsub as redis_module

    test_factory = async_sessionmaker(engine, expire_on_commit=False)
    original_factory = db_module.async_session_factory
    original_redis_url = cfg_module.settings.REDIS_URL
    original_redis = redis_module._redis
    db_module.async_session_factory = test_factory
    cfg_module.settings.REDIS_URL = "redis://localhost:6379/0"
    redis_module._redis = None

    from backend.app.main import app

    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as c:
        yield c

    if redis_module._redis is not None:
        await redis_module._redis.aclose()
    db_module.async_session_factory = original_factory
    cfg_module.settings.REDIS_URL = original_redis_url
    redis_module._redis = original_redis


@pytest_asyncio.fixture
async def auth_headers(client: AsyncClient) -> dict[str, str]:
    """Register a test user and return Authorization headers."""
    payload = {
        "username": "testuser",
        "email": "test@example.com",
        "password": "testpassword123",
        "full_name": "Test User",
    }
    # Register (may already exist)
    await client.post(
        "/api/v2/auth/register",
        json={**payload, **await captcha_payload(client)},
    )
    # Login
    resp = await client.post(
        "/api/v2/auth/login",
        json={
            "username": payload["username"],
            "password": payload["password"],
            **await captcha_payload(client),
        },
    )
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
