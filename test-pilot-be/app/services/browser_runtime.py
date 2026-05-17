from __future__ import annotations

import asyncio
import logging
import time
from contextlib import asynccontextmanager
from typing import AsyncIterator

import docker
from docker.errors import DockerException

from app.config import settings
from app.utils.cli_runner import reset_agent_browser_env, set_agent_browser_env

log = logging.getLogger(__name__)


@asynccontextmanager
async def browser_runtime(run_id: str) -> AsyncIterator[None]:
    """
    Provide an isolated browser runtime for a test run.

    `local` keeps the current MVP behavior where agent-browser owns its browser.
    `docker` starts one browser container per run and passes its endpoint to the
    agent-browser subprocess environment using AGENT_BROWSER_REMOTE_ENV_VAR.
    """
    if settings.BROWSER_RUNTIME_MODE == "local":
        yield
        return

    container_name = f"testpilot-browser-{run_id[:12]}"
    client = docker.from_env()
    container = None
    token = None

    try:
        container = await asyncio.to_thread(
            client.containers.run,
            settings.BROWSER_RUNTIME_IMAGE,
            detach=True,
            name=container_name,
            labels={"app": "test-pilot", "test_run_id": run_id},
            network=settings.BROWSER_RUNTIME_NETWORK or None,
            remove=True,
            shm_size="1g",
        )
        await asyncio.to_thread(_wait_until_running, container)

        endpoint = f"http://{container_name}:{settings.BROWSER_CDP_PORT}"
        token = set_agent_browser_env({settings.AGENT_BROWSER_REMOTE_ENV_VAR: endpoint})
        log.info(
            "[run=%s] Started browser container %s (%s=%s)",
            run_id,
            container_name,
            settings.AGENT_BROWSER_REMOTE_ENV_VAR,
            endpoint,
        )
        yield
    except DockerException:
        log.exception("[run=%s] Could not start browser runtime", run_id)
        raise
    finally:
        if token is not None:
            reset_agent_browser_env(token)
        if container is not None:
            try:
                await asyncio.to_thread(container.stop, timeout=5)
                log.info("[run=%s] Stopped browser container %s", run_id, container_name)
            except Exception:
                log.exception("[run=%s] Failed to stop browser container", run_id)


def _wait_until_running(container) -> None:
    deadline = time.monotonic() + settings.BROWSER_RUNTIME_START_TIMEOUT_SECONDS
    while time.monotonic() < deadline:
        container.reload()
        if container.status == "running":
            return
        time.sleep(0.5)
    raise RuntimeError(f"Browser container did not start: {container.status}")
