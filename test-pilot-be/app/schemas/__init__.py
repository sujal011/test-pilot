from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# ── Project ──────────────────────────────────────────────────────────────────


class ProjectCreate(BaseModel):
    name: str
    description: str | None = None


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    description: str | None
    created_at: datetime
    stories_count: int | None = None
    last_run_status: str | None = None
    success_rate: float | None = None


# ── UserStory ─────────────────────────────────────────────────────────────────


class UserStoryCreate(BaseModel):
    title: str
    description: str | None = None
    base_url: str | None = None  # e.g. "https://myapp.com"


class UserStoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: uuid.UUID
    title: str
    description: str | None
    base_url: str | None
    test_cases_count: int | None = None
    success_rate: float | None = None


# ── TestStep ──────────────────────────────────────────────────────────────────


class TestStepRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    test_case_id: uuid.UUID
    step_order: int
    natural_language_step: str


class TestStepUpdate(BaseModel):
    natural_language_step: str


# ── TestCase ──────────────────────────────────────────────────────────────────


class TestCaseRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: uuid.UUID
    user_story_id: uuid.UUID | None
    title: str
    description: str | None
    replay_commands: list[str] | None = None
    steps: list[TestStepRead] = Field(default_factory=list)


# ── TestRun ───────────────────────────────────────────────────────────────────


class TestRunRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    test_case_id: uuid.UUID
    status: str
    summary: str | None
    created_at: datetime
    ended_at: datetime | None = None
    trigger_type: str | None = None
    duration_seconds: float | None = None


# ── ReplayCommand ─────────────────────────────────────────────────────────────


class ReplayCommandRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    test_run_id: uuid.UUID
    command: str
    output: str | None
    exit_code: int | None
    timestamp: datetime


# ── AI Generation ─────────────────────────────────────────────────────────────


class GeneratedStep(BaseModel):
    step: str


class GeneratedTestCase(BaseModel):
    title: str
    description: str
    steps: list[str]


class GenerateTestsResponse(BaseModel):
    test_cases: list[TestCaseRead]
