import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class TestRun(Base):
    __tablename__ = "test_runs"
    __table_args__ = (
        Index("ix_test_runs_created_at", "created_at"),
        Index("ix_test_runs_test_case_created_at", "test_case_id", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    test_case_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("test_cases.id", ondelete="CASCADE"),
        nullable=False,
    )
    # pending | running | passed | failed | error
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    ended_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    # ai | replay | manual | schedule
    trigger_type: Mapped[str] = mapped_column(
        String(20), nullable=False, default="manual"
    )

    @property
    def duration_seconds(self) -> float | None:
        if self.ended_at and self.created_at:
            return (self.ended_at - self.created_at).total_seconds()
        return None

    test_case: Mapped["TestCase"] = relationship("TestCase", back_populates="runs")  # noqa: F821
    replay_commands: Mapped[list["ReplayCommand"]] = relationship(
        "ReplayCommand",
        back_populates="test_run",
        cascade="all, delete-orphan",
        order_by="ReplayCommand.timestamp",
    )


class ReplayCommand(Base):
    __tablename__ = "replay_commands"
    __table_args__ = (
        Index("ix_replay_commands_test_run_timestamp", "test_run_id", "timestamp"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    test_run_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("test_runs.id", ondelete="CASCADE"),
        nullable=False,
    )
    command: Mapped[str] = mapped_column(Text, nullable=False)
    output: Mapped[str | None] = mapped_column(Text, nullable=True)
    exit_code: Mapped[int | None] = mapped_column(nullable=True)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    test_run: Mapped[TestRun] = relationship(
        "TestRun", back_populates="replay_commands"
    )
