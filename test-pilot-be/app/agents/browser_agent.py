"""
LangChain agent that translates natural-language test steps into agent-browser
CLI tool calls.

`base_url` is injected into the system prompt so the agent knows the root of the
application under test and can build correct URLs without guessing.
"""

from __future__ import annotations

import asyncio
import re
from typing import Any, TypedDict

from langchain.agents import create_agent

from app.llm_factory import get_llm
from app.tools.browser_tools import ALL_TOOLS
from app.utils.ws_manager import ws_manager

_BASE_SYSTEM = """\
You are a browser automation agent executing a test case against a web application.

Base URL of the application under test: {base_url}

Available agent-browser CLI patterns:
  agent-browser open <url>
  agent-browser snapshot                     # get accessibility tree with element refs
  agent-browser click <ref|selector>
  agent-browser fill <ref|selector> "<text>"
  agent-browser get text <ref|selector>
  agent-browser screenshot <filename>
  agent-browser assert-visible <selector>
  agent-browser find role <role> click --name "<name>"
  agent-browser close

Rules:
1. The browser is already on {base_url} — do NOT call open_browser again unless
   the step explicitly says to navigate to a different page.
2. Before clicking or filling, call execute_browser_action with "snapshot" to
   discover element refs (@e1, @e2 …). Prefer refs over CSS selectors.
3. If a step says "verify" or "assert", use assert-visible or get text to confirm.
4. Build sub-page URLs using the base URL, e.g. {base_url}/login, {base_url}/dashboard.
5. If a command fails, retry once with an alternative selector before giving up.
6. Use direct local agent-browser CLI actions through the provided tools. Do not
   assume a sandboxed browser-control environment or ask for sandboxed execution.
7. After each action briefly state what happened.
"""


class BrowserToolCall(TypedDict):
    command: str
    output: str
    exit_code: int


def _system_prompt(base_url: str | None) -> str:
    url = base_url or "unknown (no base URL provided — use your best judgment)"
    return _BASE_SYSTEM.format(base_url=url)


def _build_executor(base_url: str | None) -> Any:
    return create_agent(
        model=get_llm(),
        tools=ALL_TOOLS,
        system_prompt=_system_prompt(base_url),
    )


class BrowserAgent:
    """
    Stateless wrapper around a LangChain agent.

    A new executor is built per-step so the base URL is baked into the system
    prompt without sharing mutable state across concurrent runs.
    """

    async def execute_step(
        self,
        step: str,
        run_id: str,
        base_url: str | None = None,
        chat_history: list | None = None,
    ) -> dict[str, Any]:
        """
        Execute one natural-language test step.

        The returned `tool_calls` are normalized agent-browser commands that the
        execution service can persist as replay commands.
        """
        await ws_manager.send_log(run_id, "info", f"▶ Step: {step}")

        executor = _build_executor(base_url)
        messages = [*(chat_history or []), ("user", step)]

        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(
            None,
            lambda: executor.invoke({"messages": messages}),
        )

        messages_out = result.get("messages", [])
        output = _extract_final_output(messages_out)
        tool_calls = _extract_tool_calls(messages_out)

        for tool_call in tool_calls:
            await ws_manager.send_log(
                run_id,
                "debug",
                f"  ↳ {tool_call['command']}\n{tool_call['output']}",
            )

        await ws_manager.send_log(run_id, "info", f"✓ {output}")
        return {"output": output, "messages": messages_out, "tool_calls": tool_calls}


def _extract_final_output(messages: list[Any]) -> str:
    if not messages:
        return ""

    content = getattr(messages[-1], "content", "")
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        parts: list[str] = []
        for part in content:
            if isinstance(part, dict):
                parts.append(str(part.get("text") or part.get("content") or part))
            else:
                parts.append(str(getattr(part, "text", part)))
        return "".join(parts)

    return str(content)


def _extract_tool_calls(messages: list[Any]) -> list[BrowserToolCall]:
    tool_results_by_id = _tool_results_by_id(messages)
    calls: list[BrowserToolCall] = []

    for message in messages:
        for tool_call in getattr(message, "tool_calls", []) or []:
            command = _extract_command(tool_call)
            output = str(tool_results_by_id.get(tool_call.get("id", ""), ""))
            calls.append(
                {
                    "command": command,
                    "output": output,
                    "exit_code": _extract_exit_code(output),
                }
            )

    return calls


def _tool_results_by_id(messages: list[Any]) -> dict[str, str]:
    results: dict[str, str] = {}
    for message in messages:
        if getattr(message, "type", "") != "tool":
            continue
        tool_call_id = getattr(message, "tool_call_id", "")
        if tool_call_id:
            results[tool_call_id] = str(getattr(message, "content", ""))
    return results


def _extract_exit_code(output: str) -> int:
    match = re.search(r"\[exit (\d+)\]", output)
    return int(match.group(1)) if match else 0


def _extract_command(tool_call: dict[str, Any]) -> str:
    name = tool_call.get("name", "")
    args = tool_call.get("args") or {}

    if name == "open_browser":
        return f"agent-browser open {args.get('url', '')}".strip()

    if name == "execute_browser_action":
        return f"agent-browser {args.get('action', '')}".strip()

    if name == "run_cli_command":
        return f"agent-browser {args.get('args', '')}".strip()

    return f"{name} {args}".strip()


browser_agent = BrowserAgent()
