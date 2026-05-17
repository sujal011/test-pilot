from __future__ import annotations

import ssl
from collections.abc import AsyncIterator
from typing import Any

from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.pool import NullPool

from app.config import settings


def _engine_kwargs() -> dict[str, Any]:
    kwargs: dict[str, Any] = {
        "echo": settings.DB_ECHO,
        "pool_pre_ping": settings.DB_POOL_PRE_PING,
        "pool_recycle": settings.DB_POOL_RECYCLE_SECONDS,
    }

    url_query = make_url(settings.DATABASE_URL).query
    if settings.DB_SSL_REQUIRE and "ssl" not in url_query:
        kwargs["connect_args"] = {"ssl": ssl.create_default_context()}

    if settings.DB_USE_NULL_POOL:
        kwargs["poolclass"] = NullPool
    else:
        kwargs["pool_size"] = settings.DB_POOL_SIZE
        kwargs["max_overflow"] = settings.DB_MAX_OVERFLOW

    return kwargs


engine = create_async_engine(settings.DATABASE_URL, **_engine_kwargs())

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncIterator[AsyncSession]:
    """
    Provide a request-scoped session.

    The dependency deliberately does not auto-commit. Write handlers/services must
    commit explicitly, while read-only requests avoid an unnecessary COMMIT round
    trip to remote/serverless Postgres.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise


async def init_db() -> None:
    """Create tables only for local/dev bootstrapping when explicitly enabled."""
    if not settings.CREATE_TABLES_ON_STARTUP:
        return

    async with engine.begin() as conn:
        from app.models import project, test_case, test_run  # noqa: F401

        await conn.run_sync(Base.metadata.create_all)
