# CHAPTER 5
# SYSTEM DESIGN

---

## 5.1 SYSTEM ARCHITECTURE AND METHODOLOGY

Test Pilot follows a **three-tier client-server architecture** with an additional AI execution layer. The four primary tiers are:

1. **Presentation Tier:** React + TypeScript frontend (SPA)
2. **Application Tier:** FastAPI backend (REST API + WebSocket)
3. **AI Execution Tier:** LangChain + agent-browser + LLM providers
4. **Data Tier:** PostgreSQL database

[DIAGRAM: Fig 5.1 — Overall System Architecture Diagram]

> Draw a layered architecture diagram with the following components:
>
> [Browser / User] ← HTTP/WS → [React SPA (Vite)] ← REST/WS → [FastAPI Backend]
>                                                                      |
>                                                          [SQLAlchemy ORM]
>                                                                      |
>                                                          [PostgreSQL DB]
>                                                                      |
>                                                     [Browser Agent Module]
>                                                          |            |
>                                              [LangChain Agent]  [agent-browser]
>                                                          |            |
>                                                [LLM Provider]  [Playwright]
>                                          (Gemini/OpenAI/Groq)   [Chromium]

### 5.1.1 Backend Architecture

The backend follows a **layered architecture** pattern:
- **Router Layer:** FastAPI route handlers (in `app/routers/`) — receive HTTP requests and delegate to service logic.
- **Service Layer:** Business logic for executing tests, managing entities.
- **Repository/DB Layer:** SQLAlchemy ORM models and database queries.
- **Agent Layer:** The AI browser agent (`app/agents/browser_agent.py`) handles execution.

### 5.1.2 Frontend Architecture

The frontend follows a **component-based architecture**:
- **Pages:** Top-level views (Dashboard, Project Detail, Test Case Detail, Test Run Viewer).
- **Components:** Reusable UI elements (test step list, run status badge, streaming viewer).
- **Hooks:** Custom React hooks for API calls, WebSocket management, and state.
- **Services:** Axios-based API client functions.

---

## 5.2 DATABASE DESIGN

### 5.2.1 Entity-Relationship Diagram

[DIAGRAM: Fig 5.2 — Entity-Relationship (ER) Diagram]

> Draw an ER diagram with the following entities and relationships:
>
> PROJECT (1) ——< (many) USER_STORY
> PROJECT (1) ——< (many) TEST_CASE
> USER_STORY (1) ——< (many) TEST_CASE (optional — a test case may have no user story)
> TEST_CASE (1) ——< (many) TEST_STEP
> TEST_CASE (1) ——< (many) TEST_RUN
> TEST_RUN (1) ——< (many) REPLAY_COMMAND

### 5.2.2 Schema Details

#### Table 5.1 — Projects Table

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique identifier |
| name | VARCHAR | NOT NULL | Project name |
| description | TEXT | NULLABLE | Optional description |
| created_at | TIMESTAMP | DEFAULT now() | Creation timestamp |

#### Table 5.2 — User Stories Table

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PRIMARY KEY | Unique identifier |
| project_id | UUID | FK → projects.id | Parent project |
| title | VARCHAR | NOT NULL | Story title |
| description | TEXT | NULLABLE | Optional description |
| base_url | VARCHAR | NULLABLE | Starting URL for tests |

#### Table 5.3 — Test Cases Table

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PRIMARY KEY | Unique identifier |
| project_id | UUID | FK → projects.id | Parent project |
| user_story_id | UUID | FK → user_stories.id, NULLABLE | Associated story |
| title | VARCHAR | NOT NULL | Test case title |
| description | TEXT | NULLABLE | Optional description |
| replay_commands | JSONB | NULLABLE | Stored replay commands |

#### Table 5.4 — Test Steps Table

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PRIMARY KEY | Unique identifier |
| test_case_id | UUID | FK → test_cases.id | Parent test case |
| step_order | INTEGER | NOT NULL | Sequence number |
| natural_language_step | TEXT | NOT NULL | NL instruction for AI agent |

#### Table 5.5 — Test Runs Table

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PRIMARY KEY | Unique identifier |
| test_case_id | UUID | FK → test_cases.id | Executed test case |
| status | VARCHAR | NOT NULL | SUCCESS / FAILURE / RUNNING |
| summary | TEXT | NULLABLE | AI-generated summary |
| created_at | TIMESTAMP | DEFAULT now() | Execution start time |
| ended_at | TIMESTAMP | NULLABLE | Execution end time |
| trigger_type | VARCHAR | NULLABLE | manual / api / scheduled |
| duration_seconds | FLOAT | NULLABLE | Total execution duration |

#### Table 5.6 — Replay Commands Table

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PRIMARY KEY | Unique identifier |
| test_run_id | UUID | FK → test_runs.id | Associated test run |
| command | TEXT | NOT NULL | Command string |
| output | TEXT | NULLABLE | Command output |
| exit_code | INTEGER | NULLABLE | Exit code (0 = success) |
| timestamp | TIMESTAMP | NOT NULL | When command was executed |

---

## 5.3 API DESIGN

### 5.3.1 REST API Endpoints

#### Table 5.7 — REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | List all projects |
| POST | `/projects` | Create a new project |
| GET | `/projects/{id}` | Get project by ID |
| PUT | `/projects/{id}` | Update project |
| DELETE | `/projects/{id}` | Delete project |
| GET | `/projects/{id}/stories` | List user stories for a project |
| POST | `/projects/{id}/stories` | Create a user story |
| GET | `/stories/{id}` | Get user story by ID |
| PUT | `/stories/{id}` | Update user story |
| DELETE | `/stories/{id}` | Delete user story |
| GET | `/stories/{id}/test-cases` | List test cases for a story |
| POST | `/test-cases` | Create a test case |
| GET | `/test-cases/{id}` | Get test case with steps |
| PUT | `/test-cases/{id}` | Update test case |
| DELETE | `/test-cases/{id}` | Delete test case |
| POST | `/test-cases/{id}/steps` | Add a test step |
| PUT | `/steps/{id}` | Update a test step |
| DELETE | `/steps/{id}` | Delete a test step |
| POST | `/test-cases/{id}/run` | Trigger AI test execution |
| GET | `/test-cases/{id}/runs` | Get run history |
| GET | `/test-runs/{id}` | Get a specific test run |
| GET | `/generate/{story_id}` | AI-generate test cases for a story |

### 5.3.2 WebSocket Design

The WebSocket endpoint `/ws/run/{test_case_id}` provides a real-time stream of the browser agent's actions during test execution.

**WebSocket Message Format:**
```json
{
  "type": "action" | "screenshot" | "log" | "complete" | "error",
  "step": 1,
  "description": "Clicking the login button",
  "screenshot_base64": "<base64 encoded PNG>",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

[SCREENSHOT: Fig 5.3 — FastAPI Auto-generated OpenAPI Documentation page (Swagger UI)]

---

## 5.4 UI / UX AND INTERFACE DESIGN

### 5.4.1 Page Structure

The frontend application consists of the following main pages:

1. **Dashboard / Home:** Grid of all projects with success rate, last run status, and story count.
2. **Project Detail:** List of user stories within the project with summary metrics.
3. **User Story Detail:** List of test cases for the story with execution controls.
4. **Test Case Detail / Editor:** List of test steps (editable), run history, and execution button.
5. **Test Run Viewer:** Live streaming viewer with step-by-step status and screenshots.
6. **Run History:** Table of all past test runs with filtering and status badges.

[SCREENSHOT: Fig 5.4 — Dashboard/Home page showing project cards]

[SCREENSHOT: Fig 5.5 — Test Case Editor showing natural language test steps]

[SCREENSHOT: Fig 5.6 — Live Test Run Viewer with browser streaming]

### 5.4.2 User Flow Diagram

[DIAGRAM: Fig 5.7 — User Flow Diagram]

> Draw a flowchart showing:
> Login/Home → Create Project → Add User Story → Add Test Case → Add Test Steps → Run Test → View Live Stream → View Results

---

## 5.5 AI AGENT DESIGN

### 5.5.1 Browser Agent Architecture

The Browser Agent is the core intelligence of Test Pilot. It is implemented in `app/agents/browser_agent.py`.

[DIAGRAM: Fig 5.8 — Browser Agent Architecture Diagram]

> Show these components and their flow:
>
> [Test Steps (NL)] → [Browser Agent]
>                          |
>                    [LangChain Agent Executor]
>                          |
>               [LLM (Gemini/OpenAI/Groq)]
>                          |
>               [agent-browser Tool Wrapper]
>                          |
>               [agent-browser Library (Vercel)]
>                          |
>                    [Playwright / Chromium]
>                          |
>                    [Target Web Application]

**Execution Flow:**

1. The agent receives the list of natural language test steps and the `base_url`.
2. It initializes an agent-browser session, launching a headless Chromium browser.
3. It navigates to the `base_url`.
4. For each test step, it constructs a prompt combining the step instruction with the current page state (obtained from agent-browser).
5. The LLM generates an action plan (e.g., "Click the button with text 'Login'").
6. agent-browser executes the action.
7. The result (success/failure, screenshot) is captured and streamed via WebSocket.
8. After all steps complete, the agent generates a summary and the test run is stored.

### 5.5.2 LLM Prompt Design

The prompt sent to the LLM for each test step follows this structure:

```
You are a browser automation agent. Your task is to perform the following action on the current web page.

Current Page URL: {url}
Current Page Title: {title}
Available Interactive Elements: {elements_list}

Test Step Instruction: {natural_language_step}

Based on the current page state and the instruction, determine the best action to take.
Respond with a structured action object.
```

[SCREENSHOT: Fig 5.9 — Example LLM prompt and response for a test step]

---

## 5.6 SECURITY AND ACCESS CONTROL

### 5.6.1 API Security

The current implementation uses environment variable-based configuration for sensitive credentials:
- LLM API keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`) are stored in `.env` files and never committed to version control.
- The database connection string (`DATABASE_URL`) uses environment variables.

Future enhancement (noted in scope limitations): JWT-based authentication for multi-user access control.

### 5.6.2 Browser Agent Security

The browser agent operates in a sandboxed headless browser environment. It can only interact with URLs explicitly provided by the user. No arbitrary code execution is permitted outside the agent-browser action space.

### 5.6.3 Database Security

- All database credentials are passed via environment variables.
- SQLAlchemy ORM is used for all database interactions, preventing raw SQL injection vulnerabilities.
- UUIDs are used as primary keys instead of sequential integers to prevent enumeration attacks.
