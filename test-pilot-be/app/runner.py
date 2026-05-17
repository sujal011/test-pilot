from __future__ import annotations

import asyncio
import logging
import uuid

from sqlalchemy import select

from app.config import settings
from app.database import AsyncSessionLocal
from app.models.test_case import TestCase
from app.models.test_run import TestRun
from app.services.browser_runtime import browser_runtime
from app.services.execution_service import ExecutionService
from app.utils.ws_manager import ws_manager

log = logging.getLogger(__name__)


async def claim_next_run() -> tuple[uuid.UUID, uuid.UUID, str] | None:
    async with AsyncSessionLocal() as session:
        async with session.begin():
            result = await session.execute(
                select(TestRun)
                .where(TestRun.status == "pending")
                .order_by(TestRun.created_at)
                .with_for_update(skip_locked=True)
                .limit(1)
            )
            run = result.scalar_one_or_none()
            if run is None:
                return None

            run.status = "running"
            await session.flush()
            log.info(
                "[run=%s] Claimed pending run for execution (%s)",
                run.id,
                run.trigger_type,
            )
            return run.id, run.test_case_id, run.trigger_type


async def execute_claimed_run(
    run_id: uuid.UUID, test_case_id: uuid.UUID, trigger_type: str
) -> None:
    async with AsyncSessionLocal() as session:
        try:
            run = await session.get(TestRun, run_id)
            if run is None:
                log.error("[run=%s] Claimed run disappeared before execution", run_id)
                return

            service = ExecutionService(session)
            async with browser_runtime(str(run_id)):
                if trigger_type == "replay":
                    test_case = await session.get(TestCase, test_case_id)
                    if test_case is None:
                        raise RuntimeError(f"TestCase {test_case_id} not found")
                    await service._run_existing_fast(run, test_case)
                else:
                    await service._run_existing(run, test_case_id)

            await session.commit()
            log.info("[run=%s] Runner committed execution result", run_id)
        except Exception as exc:
            log.exception("[run=%s] Runner execution crashed: %s", run_id, exc)
            await session.rollback()
            crashed_run = await session.get(TestRun, run_id)
            if crashed_run is not None:
                crashed_run.status = "error"
                crashed_run.summary = f"Runner crashed: {exc}"
                await session.commit()
            await ws_manager.send_log(str(run_id), "error", f"Runner crashed: {exc}")
            await ws_manager.send_status(str(run_id), "error")


async def run_forever() -> None:
    logging.basicConfig(
        level=getattr(logging, settings.LOG_LEVEL, logging.INFO),
        format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
    )
    log.info("Test Pilot runner started")

    while True:
        claimed = await claim_next_run()
        if claimed is None:
            await asyncio.sleep(settings.RUNNER_POLL_INTERVAL_SECONDS)
            continue

        await execute_claimed_run(*claimed)


def main() -> None:
    asyncio.run(run_forever())


if __name__ == "__main__":
    main()
