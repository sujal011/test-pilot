from __future__ import annotations

from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


_BACKEND_ROOT = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    """Application settings loaded from environment variables and `.env`."""

    model_config = SettingsConfigDict(
        env_file=_BACKEND_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    LLM_PROVIDER: Literal["gemini", "groq", "openai"] = "gemini"
    GEMINI_API_KEY: str | None = None
    GROQ_API_KEY: str | None = None
    OPENAI_API_KEY: str | None = None
    LLM_MODEL: str = "gemini-flash-latest"

    DATABASE_URL: str = Field(..., min_length=1)
    DB_ECHO: bool = False
    DB_POOL_SIZE: int = 3
    DB_MAX_OVERFLOW: int = 2
    DB_POOL_RECYCLE_SECONDS: int = 300
    DB_POOL_PRE_PING: bool = True
    DB_USE_NULL_POOL: bool = False
    DB_SSL_REQUIRE: bool = False
    CREATE_TABLES_ON_STARTUP: bool = False

    REDIS_URL: str | None = None
    RUNNER_POLL_INTERVAL_SECONDS: float = 2.0
    RUNNER_BATCH_SIZE: int = 1

    BROWSER_RUNTIME_MODE: Literal["local", "docker"] = "local"
    BROWSER_RUNTIME_IMAGE: str = "ghcr.io/browserless/chromium:latest"
    BROWSER_RUNTIME_NETWORK: str | None = None
    BROWSER_RUNTIME_START_TIMEOUT_SECONDS: int = 20
    BROWSER_CDP_PORT: int = 3000
    AGENT_BROWSER_REMOTE_ENV_VAR: str = "AGENT_BROWSER_CDP_URL"

    LOG_LEVEL: str = "INFO"

    AGENT_BROWSER_STREAM_PORT: int = 9223
    AGENT_BROWSER_CMD: str = "agent-browser"
    AGENT_BROWSER_COMMAND_TIMEOUT_SECONDS: int = 60

    @field_validator("DATABASE_URL")
    @classmethod
    def validate_async_postgres_url(cls, value: str) -> str:
        if not value.startswith("postgresql+asyncpg://"):
            raise ValueError(
                "DATABASE_URL must use the postgresql+asyncpg:// SQLAlchemy async dialect"
            )
        return value


settings = Settings()
