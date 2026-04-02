from __future__ import annotations

import uuid

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.project import Project, UserStory
from app.models.test_run import TestRun
from app.models.test_case import TestCase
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
            select(Project)
            .options(selectinload(Project.stories))
            .order_by(Project.created_at.desc())
        )
        projects = list(result.scalars().all())

        for p in projects:
            p.stories_count = len(p.stories)
            
            # Subquery to find the most recent TestRun for this project
            run_result = await self.db.execute(
                select(TestRun.status)
                .join(TestCase)
                .where(TestCase.project_id == p.id)
                .order_by(TestRun.created_at.desc())
                .limit(1)
            )
            p.last_run_status = run_result.scalar_one_or_none() or "no_runs"

            # Calculate total success rate relative to total test cases
            total_tc_res = await self.db.execute(
                select(func.count(TestCase.id)).where(TestCase.project_id == p.id)
            )
            total_tc = total_tc_res.scalar() or 0
            
            if total_tc > 0:
                passed_tc_query = (
                    select(func.count(TestCase.id))
                    .where(TestCase.project_id == p.id)
                    .where(
                        TestCase.id.in_(
                            select(TestRun.test_case_id)
                            .where(TestRun.status == "passed")
                            .group_by(TestRun.test_case_id)
                            # This is a bit naive but for MVP it's okay: 
                            # checking if at least one run passed
                        )
                    )
                )
                passed_tc_res = await self.db.execute(passed_tc_query)
                passed_tc = passed_tc_res.scalar() or 0
                p.success_rate = (passed_tc / total_tc) * 100
            else:
                p.success_rate = 0.0
            
        return projects

    async def get_project(self, project_id: uuid.UUID) -> Project | None:
        project = await self.db.get(Project, project_id)
        if not project:
            return None
        
        # Load stories for stories_count
        result = await self.db.execute(
            select(func.count(UserStory.id)).where(UserStory.project_id == project_id)
        )
        project.stories_count = result.scalar() or 0

        # Last run status
        run_result = await self.db.execute(
            select(TestRun.status)
            .join(TestCase)
            .where(TestCase.project_id == project_id)
            .order_by(TestRun.created_at.desc())
            .limit(1)
        )
        project.last_run_status = run_result.scalar_one_or_none() or "no_runs"

        # Success rate
        total_tc_res = await self.db.execute(
            select(func.count(TestCase.id)).where(TestCase.project_id == project_id)
        )
        total_tc = total_tc_res.scalar() or 0
        if total_tc > 0:
            passed_tc_res = await self.db.execute(
                select(func.count(TestCase.id))
                .where(TestCase.project_id == project_id)
                .where(
                    TestCase.id.in_(
                        select(TestRun.test_case_id).where(TestRun.status == "passed")
                    )
                )
            )
            passed_tc = passed_tc_res.scalar() or 0
            project.success_rate = (passed_tc / total_tc) * 100
        else:
            project.success_rate = 0.0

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
            select(UserStory)
            .options(selectinload(UserStory.test_cases))
            .where(UserStory.project_id == project_id)
        )
        stories = list(result.scalars().all())

        for s in stories:
            s.test_cases_count = len(s.test_cases)
            
            # Calculate success rate across all test cases of this story
            # Sum up passed runs across all test cases / total runs 
            # (or just based on the last run of each test case)
            # PRD usually implies (number of passed test cases / total test cases)
            
            if s.test_cases_count > 0:
                # Let's count how many test cases have 'passed' as their latest run status
                passed_test_cases = 0
                for tc in s.test_cases:
                    run_res = await self.db.execute(
                        select(TestRun.status)
                        .where(TestRun.test_case_id == tc.id)
                        .order_by(TestRun.created_at.desc())
                        .limit(1)
                    )
                    status = run_res.scalar_one_or_none()
                    if status == "passed":
                        passed_test_cases += 1
                s.success_rate = (passed_test_cases / s.test_cases_count) * 100
            else:
                s.success_rate = 0.0

        return stories

    async def get_story(self, story_id: uuid.UUID) -> UserStory | None:
        return await self.db.get(UserStory, story_id)