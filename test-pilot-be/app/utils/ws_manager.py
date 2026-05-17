import json
import logging
from collections import defaultdict
from typing import Any

from fastapi import WebSocket
from redis.asyncio import Redis

from app.config import settings

log = logging.getLogger(__name__)

_CHANNEL = "testpilot:run-events"


class ConnectionManager:
    """Manages WebSocket connections grouped by test-run ID."""

    def __init__(self) -> None:
        # run_id -> list of active WebSockets
        self._connections: dict[str, list[WebSocket]] = defaultdict(list)
        self._redis: Redis | None = None
        self._relay_started = False

    async def start_relay(self) -> None:
        """Relay run events published by worker containers to local WS clients."""
        if self._relay_started or not settings.REDIS_URL:
            return

        self._relay_started = True
        redis = self._redis_client()
        pubsub = redis.pubsub()
        await pubsub.subscribe(_CHANNEL)
        log.info("Run-event Redis relay subscribed to %s", _CHANNEL)

        try:
            async for message in pubsub.listen():
                if message.get("type") != "message":
                    continue
                try:
                    envelope = json.loads(message["data"])
                    run_id = str(envelope["run_id"])
                    payload = envelope["payload"]
                except Exception:
                    log.exception("Invalid run-event relay message: %r", message)
                    continue
                await self.broadcast_local(run_id, payload)
        finally:
            await pubsub.aclose()

    def _redis_client(self) -> Redis:
        if self._redis is None:
            if not settings.REDIS_URL:
                raise RuntimeError("REDIS_URL is not configured")
            self._redis = Redis.from_url(settings.REDIS_URL, decode_responses=True)
        return self._redis

    async def connect(self, run_id: str, ws: WebSocket) -> None:
        await ws.accept()
        self._connections[run_id].append(ws)

    def disconnect(self, run_id: str, ws: WebSocket) -> None:
        self._connections[run_id].remove(ws)
        if not self._connections[run_id]:
            del self._connections[run_id]

    async def broadcast_local(self, run_id: str, payload: dict[str, Any]) -> None:
        dead: list[WebSocket] = []
        for ws in list(self._connections.get(run_id, [])):
            try:
                await ws.send_text(json.dumps(payload))
            except Exception:
                dead.append(ws)
        for ws in dead:
            try:
                self._connections[run_id].remove(ws)
            except ValueError:
                pass

    async def broadcast(self, run_id: str, payload: dict[str, Any]) -> None:
        await self.broadcast_local(run_id, payload)
        if not settings.REDIS_URL:
            return
        envelope = {"run_id": run_id, "payload": payload}
        try:
            await self._redis_client().publish(_CHANNEL, json.dumps(envelope))
        except Exception:
            log.exception("[run=%s] Failed to publish run event", run_id)

    async def send_log(self, run_id: str, level: str, message: str) -> None:
        await self.broadcast(
            run_id, {"type": "log", "level": level, "message": message}
        )

    async def send_command(
        self,
        run_id: str,
        command: str,
        output: str,
        exit_code: int,
    ) -> None:
        await self.broadcast(
            run_id,
            {
                "type": "command",
                "command": command,
                "output": output,
                "exit_code": exit_code,
            },
        )

    async def send_status(self, run_id: str, status: str) -> None:
        await self.broadcast(run_id, {"type": "status", "status": status})

    async def send_summary(self, run_id: str, summary: str) -> None:
        await self.broadcast(run_id, {"type": "summary", "summary": summary})


ws_manager = ConnectionManager()
