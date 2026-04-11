# Test Pilot Project Context (for AI Agents)

This document provides a comprehensive technical overview of the **Test Pilot** project. It is intended to be used by AI agents to understand the project deeply for generating reports, documentation, or code improvements.

## 1. Project Mission
Test Pilot is an AI-driven end-to-end (E2E) testing platform. Its goal is to replace rigid, manual automation scripts with flexible AI agents that can "understand" a web application's UI and perform tests based on natural language descriptions.

---

## 2. Technical Architecture

### **Backend (FastAPI)**
- **API Framework**: FastAPI ([test-pilot-be/app/main.py](file:///d:/test-pilot/test-pilot-be/app/main.py))
- **Asynchronous Execution**: Uses `asyncio` for non-blocking I/O, including database queries and browser automation.
- **AI Integration**:
    - Uses **LangChain** to orchestrate LLM calls.
    - **Browser Agent**: A custom agent (`browser_agent.py`) that uses Playwright or similar browser commands to interact with web pages.
    - **LLM Support**: Configurable providers (Gemini, Groq, OpenAI).
- **Database Engine**: SQLAlchemy 2.0 with `asyncpg` for PostgreSQL.

### **Frontend (Vite + React)**
- **Framework**: React with TypeScript.
- **Communication**: REST API for management, WebSockets for real-time browser streaming updates.

---

## 3. Database Schema

The database consists of the following primary entities:

### **Projects**
- Represents a collection of tests for a specific application.
- `id` (UUID), `name`, `description`, `created_at`.

### **User Stories**
- Represents a high-level feature or user journey.
- `base_url`: The starting URL for tests in this story.
- Linked to a Project.

### **Test Cases**
- A specific scenario to be tested within a User Story.
- `replay_commands`: Stores JSON-based command sequences for execution.
- Linked to a Project and optional User Story.

### **Test Steps**
- Individual natural language instructions for the AI agent (e.g., "Login with admin credentials").
- `step_order`: Controls the sequence of execution.

### **Test Runs**
- Represents an execution instance of a Test Case.
- Stores the status (SUCCESS/FAILURE) and execution logs.

---

## 4. AI Agent Logic

### **Browser Agent (`app/agents/browser_agent.py`)**
- The agent is responsible for:
    1.  Navigating to the `base_url`.
    2.  Translating `natural_language_step` into browser actions (click, type, navigate).
    3.  Capturing screenshots or logs for verification.
- It uses LLMs to interpret the DOM and determine the best interactive element for a given instruction.

---

## 5. Implementation Details (Environment)

Key configuration variables in `.env`:
- `DATABASE_URL`: Async connection string (`postgresql+asyncpg://...`).
- `GEMINI_API_KEY`: Required for the primary AI logic.
- `LLM_PROVIDER`: Defaults to `gemini` but supports `openai` and `groq`.
- `AGENT_BROWSER_STREAM_PORT`: Used for the real-time browser playback feature.

---

## 6. Report Generation Guide (for College Projects)

When generating a project report using this context, focus on:
1.  **Innovation**: The shift from selector-based testing (CSS/XPath) to semantic testing (intent-based).
2.  **Scalability**: How the async architecture handles multiple concurrent test runs.
3.  **UI/UX**: How the real-time streaming provides transparency into what the AI is "doing."
4.  **Technical Challenges**: Handling dynamic web content, LLM latency, and browser state management.
