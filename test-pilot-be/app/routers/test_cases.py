from __future__ import annotations

from typing import List
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import TestCaseRead, TestRunRead, TestStepRead, TestStepUpdate
from app.services.test_case_service import TestCaseService

router = APIRouter(tags=["test-cases"])


@router.get(
    "/user-stories/{user_story_id}/test-cases",
    response_model=List[TestCaseRead],
)
async def list_test_cases(
    user_story_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> List[TestCaseRead]:
    service = TestCaseService(db)
    test_cases = await service.list_test_cases(user_story_id)
    return [TestCaseRead.model_validate(tc) for tc in test_cases]


@router.get("/testcases/{test_case_id}", response_model=TestCaseRead)
async def get_test_case(
    test_case_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> TestCaseRead:
    service = TestCaseService(db)
    tc = await service.get_test_case_with_steps(test_case_id)
    if tc is None:
        raise HTTPException(status_code=404, detail="Test case not found")
    return TestCaseRead.model_validate(tc)


@router.get(
    "/testcases/{test_case_id}/testruns",
    response_model=List[TestRunRead],
)
async def list_test_runs_for_test_case(
    test_case_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> List[TestRunRead]:
    from app.services.execution_service import ExecutionService

    service = ExecutionService(db)
    runs = await service.get_test_runs_for_test_case(test_case_id)
    return [TestRunRead.model_validate(r) for r in runs]


@router.put("/test-steps/{step_id}", response_model=TestStepRead)
async def update_test_step(
    step_id: uuid.UUID,
    data: TestStepUpdate,
    db: AsyncSession = Depends(get_db),
) -> TestStepRead:
    service = TestCaseService(db)
    step = await service.update_step(step_id, data.natural_language_step)
    if step is None:
        raise HTTPException(status_code=404, detail="Test step not found")
    await db.commit()
    await db.refresh(step)
    return TestStepRead.model_validate(step)


@router.post(
    "/testcases/{test_case_id}/run",
    response_model=TestRunRead,
    status_code=status.HTTP_202_ACCEPTED,
)
async def run_test_case(
    test_case_id: uuid.UUID,
    use_ai: bool = True,
    db: AsyncSession = Depends(get_db),
) -> TestRunRead:
    """
    Kick off a test run asynchronously.
    Returns the run ID immediately; connect to WS /ws/testruns/{run_id} for live logs.
    """
    import logging
    from app.models.test_run import TestRun

    log = logging.getLogger(__name__)

    tc_service = TestCaseService(db)
    tc = await tc_service.get_test_case_with_steps(test_case_id)
    if tc is None:
        raise HTTPException(status_code=404, detail="Test case not found")

    if not use_ai and not tc.replay_commands:
        raise HTTPException(
            status_code=400,
            detail="No replay commands available for this test case. Run with AI first.",
        )

    run = TestRun(
        test_case_id=test_case_id,
        status="pending",
        trigger_type="ai" if use_ai else "replay",
    )
    db.add(run)
    # flush() assigns the PK; commit below makes it visible to the runner.
    await db.flush()
    await db.refresh(run)
    run_id = run.id
    run_read = TestRunRead.model_validate(run)

    # Commit NOW so the runner process can claim this row.
    await db.commit()
    log.info(
        "[run=%s] TestRun queued for runner execution. use_ai=%s",
        run_id,
        use_ai,
    )

    return run_read
