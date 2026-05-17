"""
Low-level wrapper around the agent-browser CLI.

AGENT_BROWSER_STREAM_PORT is injected into every subprocess environment so
agent-browser automatically starts its viewport WebSocket server on that port,
enabling live pair-browsing without any extra configuration.
"""

from __future__ import annotations

import asyncio
import contextvars
import os
import shlex
import subprocess
import sys
from dataclasses import dataclass

from app.config import settings

_extra_env: contextvars.ContextVar[dict[str, str]] = contextvars.ContextVar(
    "agent_browser_extra_env", default={}
)


@dataclass
class CLIResult:
    command: str  # full command string that was executed
    stdout: str
    stderr: str
    exit_code: int

    @property
    def success(self) -> bool:
        return self.exit_code == 0

    @property
    def combined_output(self) -> str:
        parts = []
        if self.stdout:
            parts.append(self.stdout)
        if self.stderr:
            parts.append(f"[stderr] {self.stderr}")
        return "\n".join(parts) or "(no output)"


def _subprocess_env() -> dict[str, str]:
    """Build env for agent-browser subprocesses, injecting the stream port."""
    env = os.environ.copy()
    if settings.AGENT_BROWSER_STREAM_PORT:
        env["AGENT_BROWSER_STREAM_PORT"] = str(settings.AGENT_BROWSER_STREAM_PORT)
    env.update(_extra_env.get())
    return env


def set_agent_browser_env(env: dict[str, str]) -> contextvars.Token:
    """Set per-run environment variables for agent-browser subprocesses."""
    return _extra_env.set(env)


def reset_agent_browser_env(token: contextvars.Token) -> None:
    _extra_env.reset(token)


async def run_cli(args: str) -> CLIResult:
    """
    Run:  agent-browser <args>

    args  – everything after the binary name, e.g. "open https://example.com"

    AGENT_BROWSER_STREAM_PORT is injected into the subprocess environment so that
    agent-browser starts its viewport WebSocket server on the configured port,
    enabling live viewport streaming to the frontend with no extra setup.
    """
    full_cmd = f"{settings.AGENT_BROWSER_CMD} {args}"
    tokens = shlex.split(full_cmd)

    def _run_subprocess() -> subprocess.CompletedProcess:
        # On Windows, npm installs global binaries as .cmd scripts, requiring shell=True
        # Or alternatively resolve the explicit path, but shell=True is simpler.
        return subprocess.run(
            full_cmd if sys.platform == "win32" else tokens,
            shell=sys.platform == "win32",
            capture_output=True,
            env=_subprocess_env(),
            timeout=settings.AGENT_BROWSER_COMMAND_TIMEOUT_SECONDS,
        )

    try:
        proc = await asyncio.to_thread(_run_subprocess)
        stdout_bytes, stderr_bytes = proc.stdout, proc.stderr
    except FileNotFoundError:
        return CLIResult(
            command=full_cmd,
            stdout="",
            stderr="agent-browser binary not found. Install it with: npm install -g agent-browser",
            exit_code=127,
        )
    except subprocess.TimeoutExpired as exc:
        stdout = (exc.stdout or b"").decode("utf-8", errors="replace").strip()
        stderr = (exc.stderr or b"").decode("utf-8", errors="replace").strip()
        timeout_message = (
            f"agent-browser command timed out after "
            f"{settings.AGENT_BROWSER_COMMAND_TIMEOUT_SECONDS} seconds"
        )
        return CLIResult(
            command=full_cmd,
            stdout=stdout,
            stderr="\n".join(part for part in [stderr, timeout_message] if part),
            exit_code=124,
        )

    return CLIResult(
        command=full_cmd,
        stdout=stdout_bytes.decode("utf-8", errors="replace").strip(),
        stderr=stderr_bytes.decode("utf-8", errors="replace").strip(),
        exit_code=proc.returncode or 0,
    )
