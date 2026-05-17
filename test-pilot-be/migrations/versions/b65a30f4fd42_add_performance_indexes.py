"""add performance indexes

Revision ID: b65a30f4fd42
Revises: 99f8764012e5
Create Date: 2026-05-15 00:00:00.000000

"""

from typing import Sequence, Union

from alembic import op


revision: str = "b65a30f4fd42"
down_revision: Union[str, Sequence[str], None] = "99f8764012e5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_index("ix_projects_created_at", "projects", ["created_at"])
    op.create_index("ix_user_stories_project_id", "user_stories", ["project_id"])
    op.create_index("ix_test_cases_project_id", "test_cases", ["project_id"])
    op.create_index("ix_test_cases_user_story_id", "test_cases", ["user_story_id"])
    op.create_unique_constraint(
        "uq_test_steps_case_order", "test_steps", ["test_case_id", "step_order"]
    )
    op.create_index("ix_test_steps_test_case_id", "test_steps", ["test_case_id"])
    op.create_index("ix_test_runs_created_at", "test_runs", ["created_at"])
    op.create_index(
        "ix_test_runs_test_case_created_at", "test_runs", ["test_case_id", "created_at"]
    )
    op.create_index(
        "ix_replay_commands_test_run_timestamp",
        "replay_commands",
        ["test_run_id", "timestamp"],
    )


def downgrade() -> None:
    op.drop_index("ix_replay_commands_test_run_timestamp", table_name="replay_commands")
    op.drop_index("ix_test_runs_test_case_created_at", table_name="test_runs")
    op.drop_index("ix_test_runs_created_at", table_name="test_runs")
    op.drop_index("ix_test_steps_test_case_id", table_name="test_steps")
    op.drop_constraint("uq_test_steps_case_order", "test_steps", type_="unique")
    op.drop_index("ix_test_cases_user_story_id", table_name="test_cases")
    op.drop_index("ix_test_cases_project_id", table_name="test_cases")
    op.drop_index("ix_user_stories_project_id", table_name="user_stories")
    op.drop_index("ix_projects_created_at", table_name="projects")
