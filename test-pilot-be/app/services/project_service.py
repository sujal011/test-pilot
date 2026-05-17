from __future__ import annotations

import uuid

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.project import Project, UserStory
from app.models.test_case import TestCase
from app.models.test_run import TestRun
from app.schemas import ProjectCreate, UserStoryCreate


class ProjectService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create_project(self, data: ProjectCreate) -> Project:
        project = Project(name=data.name, description=data.description)
        self.db.add(project)
        await self.db.flush()
        await self.db.refresh(project)
        return project

    async def list_projects(self) -> list[Project]:
        result = await self.db.execute(
            select(Project).order_by(Project.created_at.desc())
        )
        projects = list(result.scalars().all())
        if not projects:
            return projects

        project_ids = [project.id for project in projects]

        stories_count = await self._get_story_counts(project_ids)
        total_test_cases = await self._get_project_test_case_counts(project_ids)
        passed_test_cases = await self._get_project_passed_test_case_counts(project_ids)
        last_statuses = await self._get_project_last_run_statuses(project_ids)

        for project in projects:
            project.stories_count = stories_count.get(project.id, 0)
            project.last_run_status = last_statuses.get(project.id, "no_runs")
            total = total_test_cases.get(project.id, 0)
            passed = passed_test_cases.get(project.id, 0)
            project.success_rate = (passed / total) * 100 if total else 0.0

        return projects

    async def get_project(self, project_id: uuid.UUID) -> Project | None:
        project = await self.db.get(Project, project_id)
        if not project:
            return None

        stories_count = await self._get_story_counts([project_id])
        total_test_cases = await self._get_project_test_case_counts([project_id])
        passed_test_cases = await self._get_project_passed_test_case_counts(
            [project_id]
        )
        last_statuses = await self._get_project_last_run_statuses([project_id])

        project.stories_count = stories_count.get(project_id, 0)
        project.last_run_status = last_statuses.get(project_id, "no_runs")
        total = total_test_cases.get(project_id, 0)
        passed = passed_test_cases.get(project_id, 0)
        project.success_rate = (passed / total) * 100 if total else 0.0

        return project

    async def create_story(
        self, project_id: uuid.UUID, data: UserStoryCreate
    ) -> UserStory:
        story = UserStory(
            project_id=project_id,
            title=data.title,
            description=data.description,
            base_url=data.base_url,
        )
        self.db.add(story)
        await self.db.flush()
        await self.db.refresh(story)
        return story

    async def list_stories(self, project_id: uuid.UUID) -> list[UserStory]:
        result = await self.db.execute(
            select(UserStory).where(UserStory.project_id == project_id)
        )
        stories = list(result.scalars().all())
        if not stories:
            return stories

        story_ids = [story.id for story in stories]
        test_case_counts = await self._get_story_test_case_counts(story_ids)
        passed_latest_counts = await self._get_story_latest_passed_test_case_counts(
            story_ids
        )

        for story in stories:
            total = test_case_counts.get(story.id, 0)
            passed = passed_latest_counts.get(story.id, 0)
            story.test_cases_count = total
            story.success_rate = (passed / total) * 100 if total else 0.0

        return stories

    async def get_story(self, story_id: uuid.UUID) -> UserStory | None:
        return await self.db.get(UserStory, story_id)

    async def _get_story_counts(
        self, project_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, int]:
        result = await self.db.execute(
            select(UserStory.project_id, func.count(UserStory.id))
            .where(UserStory.project_id.in_(project_ids))
            .group_by(UserStory.project_id)
        )
        return {project_id: count for project_id, count in result.all()}

    async def _get_project_test_case_counts(
        self, project_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, int]:
        result = await self.db.execute(
            select(TestCase.project_id, func.count(TestCase.id))
            .where(TestCase.project_id.in_(project_ids))
            .group_by(TestCase.project_id)
        )
        return {project_id: count for project_id, count in result.all()}

    async def _get_project_passed_test_case_counts(
        self, project_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, int]:
        passed_test_cases = (
            select(TestRun.test_case_id)
            .where(TestRun.status == "passed")
            .group_by(TestRun.test_case_id)
            .subquery()
        )
        result = await self.db.execute(
            select(TestCase.project_id, func.count(TestCase.id))
            .join(passed_test_cases, passed_test_cases.c.test_case_id == TestCase.id)
            .where(TestCase.project_id.in_(project_ids))
            .group_by(TestCase.project_id)
        )
        return {project_id: count for project_id, count in result.all()}

    async def _get_project_last_run_statuses(
        self, project_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, str]:
        ranked_runs = (
            select(
                TestCase.project_id.label("project_id"),
                TestRun.status.label("status"),
                func.row_number()
                .over(
                    partition_by=TestCase.project_id,
                    order_by=TestRun.created_at.desc(),
                )
                .label("rank"),
            )
            .join(TestRun, TestRun.test_case_id == TestCase.id)
            .where(TestCase.project_id.in_(project_ids))
            .subquery()
        )
        result = await self.db.execute(
            select(ranked_runs.c.project_id, ranked_runs.c.status).where(
                ranked_runs.c.rank == 1
            )
        )
        return {project_id: status for project_id, status in result.all()}

    async def _get_story_test_case_counts(
        self, story_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, int]:
        result = await self.db.execute(
            select(TestCase.user_story_id, func.count(TestCase.id))
            .where(TestCase.user_story_id.in_(story_ids))
            .group_by(TestCase.user_story_id)
        )
        return {
            story_id: count for story_id, count in result.all() if story_id is not None
        }

    async def _get_story_latest_passed_test_case_counts(
        self, story_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, int]:
        latest_runs = select(
            TestRun.test_case_id.label("test_case_id"),
            TestRun.status.label("status"),
            func.row_number()
            .over(
                partition_by=TestRun.test_case_id,
                order_by=TestRun.created_at.desc(),
            )
            .label("rank"),
        ).subquery()
        result = await self.db.execute(
            select(
                TestCase.user_story_id,
                func.sum(case((latest_runs.c.status == "passed", 1), else_=0)),
            )
            .join(latest_runs, latest_runs.c.test_case_id == TestCase.id)
            .where(TestCase.user_story_id.in_(story_ids))
            .where(latest_runs.c.rank == 1)
            .group_by(TestCase.user_story_id)
        )
        return {
            story_id: count or 0
            for story_id, count in result.all()
            if story_id is not None
        }
