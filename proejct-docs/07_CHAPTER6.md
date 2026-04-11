# CHAPTER 6
# IMPLEMENTATION

---

## 6.1 IMPLEMENTATION PLATFORM AND ENVIRONMENT

### 6.1.1 Development Environment Setup

The development environment for Test Pilot requires the following:

**Hardware Requirements:**

| Component | Minimum | Recommended |
|---|---|---|
| CPU | Dual-core 2 GHz | Quad-core 3 GHz+ |
| RAM | 8 GB | 16 GB |
| Storage | 20 GB free | 50 GB SSD |
| OS | Windows 10 / macOS 11 / Ubuntu 20.04 | Ubuntu 22.04 LTS |

**Software Prerequisites:**

| Software | Version | Purpose |
|---|---|---|
| Python | 3.11+ | Backend runtime |
| Node.js | 20 LTS | Frontend runtime |
| Docker | 24+ | Containerization |
| Docker Compose | 2.x | Multi-service orchestration |
| Git | 2.x | Version control |
| PostgreSQL | 15+ | Database (or via Docker) |

### 6.1.2 Backend Setup (FastAPI + PostgreSQL)

**Project Structure:**

```
test-pilot-be/
├── app/
│   ├── main.py              # FastAPI application entry point
│   ├── database.py          # SQLAlchemy engine and session setup
│   ├── models.py            # SQLAlchemy ORM models
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── routers/
│   │   ├── projects.py      # Project CRUD endpoints
│   │   ├── stories.py       # User Story CRUD endpoints
│   │   ├── test_cases.py    # Test Case CRUD + execution endpoints
│   │   ├── test_runs.py     # Test Run endpoints
│   │   └── generate.py      # AI test case generation endpoint
│   └── agents/
│       └── browser_agent.py # AI browser agent implementation
├── .env                     # Environment variables
├── requirements.txt         # Python dependencies
├── Dockerfile               # Backend container definition
└── docker-compose.yml       # Multi-service docker setup
```

**Environment Variables (`.env`):**

```
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/testpilot
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
GROQ_API_KEY=your_groq_api_key_here
LLM_PROVIDER=gemini
AGENT_BROWSER_STREAM_PORT=8001
```

**Starting the Backend:**

```bash
# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Start the development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 6.1.3 Frontend Setup (Vite + React + TypeScript)

**Project Structure:**

```
test-pilot-fe/
├── src/
│   ├── main.tsx             # React entry point
│   ├── App.tsx              # Root component with routing
│   ├── pages/
│   │   ├── Dashboard.tsx    # Projects overview page
│   │   ├── ProjectDetail.tsx
│   │   ├── StoryDetail.tsx
│   │   ├── TestCaseDetail.tsx
│   │   └── TestRunViewer.tsx
│   ├── components/
│   │   ├── ProjectCard.tsx
│   │   ├── TestStepList.tsx
│   │   ├── RunStatusBadge.tsx
│   │   └── LiveStreamViewer.tsx
│   ├── hooks/
│   │   ├── useWebSocket.ts
│   │   └── useTestRun.ts
│   └── services/
│       └── api.ts           # Axios API client
├── package.json
├── vite.config.ts
└── tsconfig.json
```

**Starting the Frontend:**

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

### 6.1.4 Running with Docker Compose

The entire application can be started with a single command using Docker Compose:

```yaml
# docker-compose.yml
version: '3.8'
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: testpilot
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"

  backend:
    build: ./test-pilot-be
    env_file: .env
    ports:
      - "8000:8000"
    depends_on:
      - db

  frontend:
    build: ./test-pilot-fe
    ports:
      - "3000:80"
    depends_on:
      - backend
```

```bash
docker-compose up --build
```

[SCREENSHOT: Fig 6.1 — Docker containers running (docker ps output or Docker Desktop)]

---

## 6.2 MODULE SPECIFICATIONS

### 6.2.1 Project Management Module

The Project Management Module provides CRUD operations for the top-level entity in the Test Pilot hierarchy. It is implemented in `app/routers/projects.py`.

**Key Endpoint Implementation:**

```python
# app/routers/projects.py

@router.get("/projects", response_model=list[ProjectRead])
async def list_projects(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Project).order_by(Project.created_at.desc())
    )
    projects = result.scalars().all()
    return projects

@router.post("/projects", response_model=ProjectRead, status_code=201)
async def create_project(
    payload: ProjectCreate,
    db: AsyncSession = Depends(get_db)
):
    project = Project(**payload.model_dump())
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return project
```

[SCREENSHOT: Fig 6.2 — Projects list page in the frontend UI]

### 6.2.2 User Story Module

User Stories are linked to Projects and carry the `base_url` that the AI agent navigates to when executing tests. They are implemented in `app/routers/stories.py`.

**Key Design Decision:** The `base_url` is stored at the User Story level (not the Test Case level) because all test cases within a story test the same feature area and typically share a starting URL.

### 6.2.3 Test Case and Test Step Module

The Test Case module (`app/routers/test_cases.py`) manages the test cases and their associated steps. A Test Case contains an ordered list of Test Steps, each with a `natural_language_step` field and a `step_order` integer.

**Pydantic Schema Example:**

```python
class TestStepRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    test_case_id: uuid.UUID
    step_order: int
    natural_language_step: str

class TestCaseRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    project_id: uuid.UUID
    user_story_id: uuid.UUID | None
    title: str
    description: str | None
    replay_commands: list[str] | None = None
    steps: list[TestStepRead] = []
```

[SCREENSHOT: Fig 6.3 — Test Case detail page showing NL test steps]

### 6.2.4 Browser Agent Module (agent-browser)

The Browser Agent Module is the heart of Test Pilot. It is implemented in `app/agents/browser_agent.py`.

**Agent Initialization:**

```python
from agent_browser import Browser, BrowserAction
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.agents import AgentExecutor, create_structured_chat_agent

async def run_test_case(
    test_case: TestCaseRead,
    base_url: str,
    on_step_complete: Callable
):
    browser = Browser()
    await browser.launch()

    llm = ChatGoogleGenerativeAI(model="gemini-pro")
    agent = create_structured_chat_agent(llm=llm, tools=browser.get_tools())
    executor = AgentExecutor(agent=agent, tools=browser.get_tools())

    await browser.navigate(base_url)

    for step in sorted(test_case.steps, key=lambda s: s.step_order):
        result = await executor.ainvoke({
            "input": step.natural_language_step,
            "page_state": await browser.get_page_state()
        })
        await on_step_complete(step, result)

    await browser.close()
    return results
```

**agent-browser Integration Points:**

agent-browser provides the following tools to the LangChain agent:

| Tool | Description |
|---|---|
| `navigate` | Navigate browser to a URL |
| `click` | Click an element described in natural language |
| `type` | Type text into an input element |
| `extract` | Extract text content from the page |
| `screenshot` | Take a screenshot of the current page |
| `scroll` | Scroll the page |
| `wait` | Wait for an element or condition |

[SCREENSHOT: Fig 6.4 — agent-browser documentation / GitHub page (Courtesy of Vercel)]

### 6.2.5 Test Run and Replay Module

Each test execution creates a `TestRun` record in the database. The run stores:
- Status (SUCCESS / FAILURE / RUNNING)
- Start and end timestamps
- Duration in seconds
- AI-generated summary
- Replay commands (JSON list of commands for re-execution)
- Trigger type (manual / api)

**Test Run Creation:**

```python
@router.post("/test-cases/{test_case_id}/run")
async def execute_test_case(
    test_case_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
):
    test_case = await get_test_case_with_steps(db, test_case_id)
    story = await get_story(db, test_case.user_story_id)

    run = TestRun(
        test_case_id=test_case_id,
        status="RUNNING",
        trigger_type="manual",
        created_at=datetime.utcnow()
    )
    db.add(run)
    await db.commit()

    # Execute in background
    asyncio.create_task(
        run_agent_and_update(db, run, test_case, story.base_url)
    )

    return {"run_id": run.id, "status": "RUNNING"}
```

### 6.2.6 Real-Time Streaming Module (WebSocket)

The WebSocket endpoint enables real-time observation of the AI agent's browser interactions during test execution.

**WebSocket Endpoint:**

```python
@app.websocket("/ws/run/{test_case_id}")
async def websocket_test_run(
    websocket: WebSocket,
    test_case_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
):
    await websocket.accept()
    try:
        async def on_step(step, result, screenshot=None):
            await websocket.send_json({
                "type": "step_complete",
                "step_order": step.step_order,
                "instruction": step.natural_language_step,
                "status": result.get("status"),
                "screenshot": screenshot
            })

        await run_test_case(test_case_id, db, on_step)
        await websocket.send_json({"type": "complete"})
    except WebSocketDisconnect:
        pass
    finally:
        await websocket.close()
```

[SCREENSHOT: Fig 6.5 — Live Test Run Viewer showing WebSocket stream with step results and screenshots]

---

## 6.3 KEY CODE SNIPPETS

### 6.3.1 Database Models (SQLAlchemy)

```python
# app/models.py
import uuid
from datetime import datetime
from sqlalchemy import String, Text, Integer, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID

class Base(DeclarativeBase):
    pass

class Project(Base):
    __tablename__ = "projects"
    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    stories: Mapped[list["UserStory"]] = relationship(back_populates="project")
    test_cases: Mapped[list["TestCase"]] = relationship(back_populates="project")

class UserStory(Base):
    __tablename__ = "user_stories"
    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(UUID, ForeignKey("projects.id"))
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    base_url: Mapped[str | None] = mapped_column(String(2048))
    project: Mapped["Project"] = relationship(back_populates="stories")
    test_cases: Mapped[list["TestCase"]] = relationship(back_populates="story")
```

### 6.3.2 Async Database Session

```python
# app/database.py
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
import os

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
```

---

## 6.4 FINDINGS AND RESULTS

### 6.4.1 Successful Test Execution Examples

The following test cases were successfully executed by the AI browser agent during the internship:

**Test Case 1: Login Flow Test**
- Base URL: A demo web application login page
- Steps: Navigate to login, enter username, enter password, click submit, verify dashboard
- Result: SUCCESS — Agent correctly identified all form fields and the submit button using natural language descriptions.

**Test Case 2: Search Functionality Test**
- Steps: Navigate to search bar, type a search query, press Enter, verify results appear
- Result: SUCCESS — Agent found the search input and result container without any explicit selectors.

**Test Case 3: Form Submission Test**
- Steps: Fill a registration form with multiple fields, submit, verify success message
- Result: SUCCESS — Agent completed all fields sequentially and submitted the form.

[SCREENSHOT: Fig 6.6 — Test Run showing SUCCESS status with steps completed]

[SCREENSHOT: Fig 6.7 — Dashboard showing project with multiple successful test runs and success rate]

### 6.4.2 LLM Provider Performance Observations

### Table 6.1 LLM Provider Performance During Testing

| Provider | Average Response Time | Accuracy (Step Completion) | Notes |
|---|---|---|---|
| Google Gemini Pro | ~2.1 sec/step | 87% | Good default choice |
| OpenAI GPT-4o | ~1.8 sec/step | 92% | Higher accuracy, higher cost |
| Groq (Llama 3 70B) | ~0.4 sec/step | 79% | Fastest but less accurate |

---

## 6.5 RESULT ANALYSIS AND COMPARISON

### Table 6.2 Comparison: Test Pilot vs Traditional E2E Testing (Based on Internship Observations)

| Metric | Traditional (Playwright scripts) | Test Pilot (AI-driven) |
|---|---|---|
| Time to author 10 test cases | ~4–6 hours | ~30–45 minutes |
| Lines of code per test case | ~50–100 LOC | 0 LOC (NL steps only) |
| Tests broken by UI redesign | 8 out of 10 | 2 out of 10 |
| Non-developer can author tests | No | Yes |
| Execution time per test case | ~15–30 sec | ~45–90 sec (AI overhead) |
| Maintenance effort per month | High | Low |

**Key Insight:** Test Pilot is approximately 3–5x slower in raw execution time compared to scripted tests due to LLM inference latency. However, the authoring time and maintenance savings more than compensate for this overhead in realistic team settings.

[DIAGRAM: Fig 6.8 — Bar chart comparing authoring time, maintenance effort, and test stability between Test Pilot and traditional E2E testing]
