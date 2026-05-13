"""
Orchestrates a full test-case run.

NOTE: WebSocket streaming/logging is intentionally disabled here so we can
focus on executing the agent-browser CLI and inspecting results via standard
logs / HTTP instead of live websockets.

Execution order:
  1. Load TestCase → TestSteps + UserStory.base_url
  2. If base_url is set, run  `agent-browser open <base_url>`  FIRST as a
     guaranteed step-0 before any AI-generated steps. This ensures the browser
     is always on the correct starting page regardless of what the LLM wrote.
  3. Send each natural-language step to the BrowserAgent (LangChain ReAct agent).
  4. Persist every CLI command as a ReplayCommand.
  5. Generate an LLM summary and update TestRun.status.
"""
from __future__ import annotations

import logging
import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.agents.browser_agent import browser_agent
from app.config import settings
from app.models.test_case import TestCase
from app.models.test_run import ReplayCommand, TestRun
from app.services.ai_service import generate_run_summary
from app.services.streaming_service import viewport_registry
from app.utils.cli_runner import run_cli
from app.utils.ws_manager import ws_manager

log = logging.getLogger(__name__)


class ExecutionService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def run_test_case(self, test_case_id: uuid.UUID) -> TestRun:
        run = TestRun(test_case_id=test_case_id, status="pending")
        self.db.add(run)
        await self.db.flush()
        await self.db.refresh(run)
        return await self._run_existing(run, test_case_id)

    async def _run_existing(self, run: TestRun, test_case_id: uuid.UUID) -> TestRun:
        # Load test case with steps AND the parent user story (for base_url)
        result = await self.db.execute(
            select(TestCase)
            .options(
                selectinload(TestCase.steps),
                selectinload(TestCase.user_story),
            )
            .where(TestCase.id == test_case_id)
        )
        test_case = result.scalar_one_or_none()
        if test_case is None:
            run.status = "error"
            run.summary = f"TestCase {test_case_id} not found."
            await self.db.flush()
            return run

        base_url: str | None = (
            test_case.user_story.base_url if test_case.user_story else None
        )

        run.status = "running"
        await self.db.flush()

        run_id_str = str(run.id)
        msg_start = (
            f"Starting test run: {test_case.title} "
            f"({len(test_case.steps)} steps"
            + (f"  |  base URL: {base_url}" if base_url else "")
            + ")"
        )
        log.info("[run=%s] %s", run_id_str, msg_start)
        await ws_manager.send_status(run_id_str, "running")
        await ws_manager.send_log(run_id_str, "info", msg_start)

        step_outputs: list[str] = []
        overall_success = True
        chat_history: list = []

        # ── Step 0: guaranteed browser open ──────────────────────────────────
        if base_url:
            msg0 = f"[step 0] Opening base URL: {base_url}"
            log.info("[run=%s] %s", run_id_str, msg0)
            await ws_manager.send_log(run_id_str, "info", msg0)

            open_result = await run_cli(f"open {base_url}")
            rc0 = ReplayCommand(
                test_run_id=run.id,
                command=open_result.command,
                output=open_result.combined_output,
                exit_code=open_result.exit_code,
                timestamp=datetime.utcnow(),
            )
            self.db.add(rc0)
            step_outputs.append(f"$ {open_result.command}\n{open_result.combined_output}")
            log.info(
                "[run=%s] CLI: %s\n%s",
                run_id_str,
                open_result.command,
                open_result.combined_output,
            )
            await ws_manager.send_command(
                run_id_str,
                open_result.command,
                open_result.combined_output,
                open_result.exit_code,
            )

            if not open_result.success:
                overall_success = False
                err_msg = (
                    f"Failed to open base URL (exit {open_result.exit_code}): "
                    f"{open_result.stderr}"
                )
                log.error("[run=%s] %s", run_id_str, err_msg)
                await ws_manager.send_log(run_id_str, "error", err_msg)
                # Don't proceed if we can't even open the page
                await self.db.flush()
                run.status = "failed"
                run.summary = f"Could not open base URL {base_url}: {open_result.stderr}"
                await self.db.flush()
                await self.db.refresh(run)
                await ws_manager.send_status(run_id_str, "failed")
                log.info(
                    "[run=%s] Marking run as failed (could not open base URL).",
                    run_id_str,
                )
                return run

            # ── Ensure viewport stream is enabled on the correct port ──────────
            # Reset the stream to ensure it uses the configured port (9223)
            await run_cli("stream disable")
            await run_cli(f"stream enable --port {settings.AGENT_BROWSER_STREAM_PORT}")

            # ── Start viewport proxy ──────────────────────────────────────────
            stream_ok = await viewport_registry.start(run_id_str)
            if stream_ok:
                log.info("[run=%s] Viewport stream started on port %s.", run_id_str, settings.AGENT_BROWSER_STREAM_PORT)
            else:
                log.warning(
                    "[run=%s] Could not start viewport proxy (agent-browser not streaming).",
                    run_id_str,
                )

        # ── Steps 1-N: AI agent executes each natural-language step ──────────
        for step in sorted(test_case.steps, key=lambda s: s.step_order):
            msg_step = (
                f"[{step.step_order}/{len(test_case.steps)}] "
                f"{step.natural_language_step}"
            )
            log.info("[run=%s] %s", run_id_str, msg_step)
            await ws_manager.send_log(run_id_str, "info", msg_step)

            try:
                agent_result = await browser_agent.execute_step(
                    step=step.natural_language_step,
                    run_id=run_id_str,
                    base_url=base_url,
                    chat_history=chat_history,
                )

                for action, tool_output in agent_result.get("intermediate_steps", []):
                    cmd_str = _extract_command_str(action)
                    rc = ReplayCommand(
                        test_run_id=run.id,
                        command=cmd_str,
                        output=str(tool_output),
                        exit_code=0,
                        timestamp=datetime.utcnow(),
                    )
                    self.db.add(rc)
                    step_outputs.append(f"$ {cmd_str}\n{tool_output}")
                    log.info("[run=%s] CLI: %s\n%s", run_id_str, cmd_str, tool_output)
                    await ws_manager.send_command(
                        run_id_str, cmd_str, str(tool_output), 0
                    )

                from langchain_core.messages import AIMessage, HumanMessage
                chat_history.append(HumanMessage(content=step.natural_language_step))
                chat_history.append(AIMessage(content=agent_result.get("output", "")))

            except Exception as exc:
                overall_success = False
                error_msg = str(exc)
                log.error("[run=%s] Step failed: %s", run_id_str, error_msg)
                await ws_manager.send_log(run_id_str, "error", f"Step failed: {error_msg}")

                rc = ReplayCommand(
                    test_run_id=run.id,
                    command=f"[step {step.step_order} error]",
                    output=f"ERROR: {error_msg}",
                    exit_code=1,
                    timestamp=datetime.utcnow(),
                )
                self.db.add(rc)
                step_outputs.append(f"[Step {step.step_order}] ERROR: {error_msg}")
                break

        await self.db.flush()

        # ── LLM summary ───────────────────────────────────────────────────────
        try:
            summary = await generate_run_summary(
                test_case_title=test_case.title,
                steps_output="\n\n".join(step_outputs) or "No commands executed.",
                base_url=base_url,
            )
        except Exception as exc:
            summary = f"Could not generate summary: {exc}"

        run.status = "passed" if overall_success else "failed"
        run.summary = summary
        run.ended_at = datetime.utcnow()
        
        if overall_success:
            await self.db.flush()
            result = await self.db.execute(
                select(ReplayCommand)
                .where(ReplayCommand.test_run_id == run.id)
                .order_by(ReplayCommand.timestamp)
            )
            all_rc = result.scalars().all()
            # Store the sequence of commands in the test case for quick replay
            test_case.replay_commands = [
                rc.command for rc in all_rc 
                if not rc.command.startswith("[step ")
            ]
            self.db.add(test_case)

        await self.db.flush()
        await self.db.refresh(run)

        await ws_manager.send_summary(run_id_str, summary)
        await ws_manager.send_status(run_id_str, run.status)

        log.info("[run=%s] Completed with status=%s", run_id_str, run.status)
        log.debug("[run=%s] Summary: %s", run_id_str, summary)

        # Clean up the viewport proxy now that the run is done
        await viewport_registry.stop(run_id_str)

        return run

    async def get_run(self, run_id: uuid.UUID) -> TestRun | None:
        return await self.db.get(TestRun, run_id)

    async def _run_existing_fast(self, run: TestRun, test_case: TestCase) -> TestRun:
        run.status = "running"
        await self.db.flush()

        run_id_str = str(run.id)
        msg_start = (
            f"Starting FAST test run: {test_case.title} "
            f"({len(test_case.replay_commands or [])} commands)"
        )
        log.info("[run=%s] %s", run_id_str, msg_start)
        await ws_manager.send_status(run_id_str, "running")
        await ws_manager.send_log(run_id_str, "info", msg_start)

        if not test_case.replay_commands:
            run.status = "failed"
            run.summary = "No replay commands found for this test case."
            await self.db.flush()
            await ws_manager.send_status(run_id_str, "failed")
            return run

        step_outputs: list[str] = []
        overall_success = True

        for i, cmd_str in enumerate(test_case.replay_commands):
            msg_step = f"[{i+1}/{len(test_case.replay_commands)}] {cmd_str}"
            log.info("[run=%s] %s", run_id_str, msg_step)
            await ws_manager.send_log(run_id_str, "info", msg_step)

            try:
                raw_cmd = cmd_str.removeprefix("agent-browser ").strip()
                result = await run_cli(raw_cmd)
                rc = ReplayCommand(
                    test_run_id=run.id,
                    command=cmd_str,
                    output=result.combined_output,
                    exit_code=result.exit_code,
                    timestamp=datetime.utcnow(),
                )
                self.db.add(rc)
                step_outputs.append(f"$ {cmd_str}\n{result.combined_output}")
                await ws_manager.send_command(
                    run_id_str, cmd_str, result.combined_output, result.exit_code
                )
                if not result.success:
                    overall_success = False
                    break
            except Exception as exc:
                overall_success = False
                error_msg = str(exc)
                log.error("[run=%s] Command failed: %s", run_id_str, error_msg)
                await ws_manager.send_log(run_id_str, "error", f"Command failed: {error_msg}")

                rc = ReplayCommand(
                    test_run_id=run.id,
                    command=cmd_str,
                    output=f"ERROR: {error_msg}",
                    exit_code=1,
                    timestamp=datetime.utcnow(),
                )
                self.db.add(rc)
                step_outputs.append(f"[Command {i+1}] ERROR: {error_msg}")
                break

        run.status = "passed" if overall_success else "failed"
        run.summary = "Fast replay finished."
        run.ended_at = datetime.utcnow()
        await self.db.flush()
        await self.db.refresh(run)

        await ws_manager.send_summary(run_id_str, run.summary)
        await ws_manager.send_status(run_id_str, run.status)
        return run

    async def get_test_runs_for_test_case(self, test_case_id: uuid.UUID) -> list[TestRun]:
        result = await self.db.execute(
            select(TestRun)
            .where(TestRun.test_case_id == test_case_id)
            .order_by(TestRun.created_at.desc())
        )
        return list(result.scalars().all())

    async def get_recent_runs(self, limit: int = 10) -> list[TestRun]:
        result = await self.db.execute(
            select(TestRun)
            .order_by(TestRun.created_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_replay_commands(self, run_id: uuid.UUID) -> list[ReplayCommand]:
        result = await self.db.execute(
            select(ReplayCommand)
            .where(ReplayCommand.test_run_id == run_id)
            .order_by(ReplayCommand.timestamp)
        )
        return list(result.scalars().all())

    async def replay_run(self, run_id: uuid.UUID) -> list[str]:
        """Re-run stored commands without AI involvement."""
        commands = await self.get_replay_commands(run_id)
        outputs: list[str] = []
        for rc in commands:
            raw = rc.command.removeprefix("agent-browser ").strip()
            if raw.startswith("["):
                continue
            result = await run_cli(raw)
            outputs.append(result.combined_output)
        return outputs


def _extract_command_str(action) -> str:
    try:
        tool_input = action.tool_input
        if isinstance(tool_input, dict):
            args = (
                tool_input.get("args")
                or tool_input.get("action")
                or tool_input.get("url", "")
            )
            return f"agent-browser {args}"
        return f"agent-browser {tool_input}"
    except Exception:
        return str(action)