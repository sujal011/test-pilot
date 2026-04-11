# CHAPTER 4
# SYSTEM ANALYSIS

---

## 4.1 STUDY OF CURRENT SYSTEM

The current system for End-to-End testing in most software organizations relies on manually authored test scripts written using frameworks such as Selenium, Cypress, or Playwright. The workflow of a typical current system is as follows:

**Step 1 — Test Script Authoring:** A QA engineer or developer writes test scripts in a programming language (JavaScript, Python, Java). These scripts contain explicit instructions such as `driver.findElement(By.id("username")).sendKeys("admin")`, which reference specific DOM elements by their IDs, class names, or XPaths.

**Step 2 — Test Execution:** The test suite is executed either locally or on a CI server. The browser automation framework launches a browser, executes the script commands in sequence, and reports pass/fail results.

**Step 3 — Test Maintenance:** When the application's UI changes (e.g., a button is redesigned, an ID changes), the test script breaks and must be manually updated. This is the most significant pain point of current systems.

**Step 4 — Result Reporting:** Test results are typically reported via terminal output, HTML reports (e.g., Allure, Mochawesome), or CI dashboard integrations.

[DIAGRAM: Fig 4.1 — Current System Workflow Diagram (showing script-based E2E testing pipeline)]

---

## 4.2 PROBLEMS AND WEAKNESSES OF CURRENT SYSTEM

### Table 4.1 Problems and Weaknesses of Current E2E Testing Systems

| # | Problem | Description | Impact |
|---|---|---|---|
| 1 | **Script Fragility** | Tests break when DOM elements change (ID, class, XPath changes) | High — frequent failures on minor UI changes |
| 2 | **High Authoring Effort** | Writing test scripts requires programming expertise | High — limits who can write tests |
| 3 | **High Maintenance Cost** | Large test suites require continuous upkeep | High — teams spend 30–50% of QA time on maintenance |
| 4 | **No Natural Language Support** | Tests must be written in code, not in human language | Medium — non-technical stakeholders cannot contribute |
| 5 | **Slow Feedback Loop** | Complex test setup slows down the dev cycle | Medium — reduces CI/CD efficiency |
| 6 | **Limited Adaptability** | Scripts cannot adapt to unexpected UI states | High — requires manual intervention on failures |
| 7 | **No AI Reasoning** | Current tools cannot interpret intent, only execute exact commands | High — unable to handle dynamic or context-dependent pages |
| 8 | **Tooling Complexity** | Multiple tools required (test runner + assertion lib + reporter) | Medium — steep learning curve |

---

## 4.3 REQUIREMENTS OF THE NEW SYSTEM

### 4.3.1 Functional Requirements

### Table 4.2 Functional Requirements

| FR# | Requirement | Description |
|---|---|---|
| FR-01 | Project Management | Users can create, update, view, and delete Projects |
| FR-02 | User Story Management | Users can create, update, view, and delete User Stories linked to Projects |
| FR-03 | Test Case Management | Users can create, update, view, and delete Test Cases within User Stories |
| FR-04 | Test Step Authoring | Users can define natural language Test Steps for each Test Case |
| FR-05 | Test Execution | Users can trigger AI-driven execution of a Test Case |
| FR-06 | Test Run History | The system stores and displays all past Test Runs with status and logs |
| FR-07 | Live Streaming | Users can observe live browser actions via a real-time WebSocket stream |
| FR-08 | Multi-LLM Support | The system supports switching between Gemini, OpenAI, and Groq |
| FR-09 | Replay Commands | Each Test Run stores replay commands for re-execution |
| FR-10 | Dashboard | The dashboard shows project health metrics (success rate, last run status) |

### 4.3.2 Non-Functional Requirements

### Table 4.3 Non-Functional Requirements

| NFR# | Category | Requirement |
|---|---|---|
| NFR-01 | Performance | API response time < 500ms for CRUD operations |
| NFR-02 | Scalability | Backend supports concurrent test executions via async execution |
| NFR-03 | Reliability | Test runs must persist even if the WebSocket connection is lost |
| NFR-04 | Security | API endpoints should support authentication (JWT-based) |
| NFR-05 | Portability | The application must be containerized using Docker |
| NFR-06 | Maintainability | Codebase must follow PEP-8 (Python) and ESLint (TypeScript) standards |
| NFR-07 | Usability | UI must be intuitive enough for non-developers to author test cases |
| NFR-08 | Extensibility | New LLM providers must be addable without major code changes |

---

## 4.4 SYSTEM FEASIBILITY

### 4.4.1 Technical Feasibility

The proposed system is technically feasible based on the following assessments:

**AI Browser Automation:** agent-browser by Vercel has been validated as a production-grade library capable of driving browser sessions using LLM-generated actions. Combined with Playwright's mature browser engine, this provides a reliable foundation for AI-driven testing.

**LLM Availability:** All three LLM providers (Google Gemini, OpenAI, Groq) offer REST APIs with Python SDKs. LangChain provides a unified abstraction layer, reducing the effort to switch between providers.

**Backend Capability:** FastAPI is one of the highest-performance Python web frameworks, with native async support. It has been used in production by large-scale systems and is well-suited for this application's requirements.

**Database:** PostgreSQL is a mature, open-source relational database with excellent support for UUIDs, JSONB, and async drivers (asyncpg). It meets all data storage and querying requirements.

**Conclusion:** The system is technically feasible with the current state of open-source tools and LLM APIs.

### 4.4.2 Economic Feasibility

**Development Cost:** The primary cost is developer time (internship contribution). LLM API costs are pay-per-use and minimal during development (Gemini offers a generous free tier). PostgreSQL and FastAPI are open-source with zero licensing cost. React, Vite, and TypeScript are also free and open-source.

**Operational Cost (Estimated Monthly):**
- LLM API calls (Gemini/OpenAI): ~$5–20 depending on usage
- Cloud hosting (Railway/Render): ~$5–20/month
- Database (managed PostgreSQL): ~$5–15/month
- Total: ~$15–55/month for a small team

**ROI:** A team spending 20+ hours/month maintaining brittle test scripts can eliminate most of that effort by adopting Test Pilot. Even at a fully loaded engineering cost, the system pays for itself within the first month of use.

**Conclusion:** The system is economically feasible and offers strong return on investment.

### 4.4.3 Operational Feasibility

**Integration with Existing Workflows:** Test Pilot can be integrated into existing CI/CD pipelines via its REST API. Test runs can be triggered programmatically alongside existing automated build processes.

**Adoption:** The natural language interface significantly lowers the barrier to entry. QA teams can start writing test cases immediately without learning a programming language or a testing framework's API.

**Conclusion:** The system is operationally feasible and can be adopted incrementally alongside existing testing processes.

---

## 4.5 ACTIVITY / PROCESS IN PROPOSED SYSTEM

The proposed system introduces the following workflow for AI-driven E2E testing:

[DIAGRAM: Fig 4.2 — Activity Diagram for Test Pilot (Proposed System)]

> Suggested Activity Diagram flow:
> User creates Project → Adds User Story (with base_url) → Adds Test Case → Adds Test Steps (in NL) → Triggers Execution → AI Agent reads steps → For each step: Agent sends to LLM → LLM decides action → agent-browser executes action → Result logged → Test Run stored → User views result

**Detailed Process Description:**

1. **Project Creation:** The user creates a Project representing the web application under test.
2. **User Story Definition:** The user creates a User Story with a `base_url` (e.g., `https://myapp.com/login`).
3. **Test Case Authoring:** The user creates a Test Case and adds Test Steps in plain English.
4. **Execution Trigger:** The user triggers test execution via the UI or API.
5. **Agent Initialization:** The AI browser agent is initialized with the base URL and test steps.
6. **Step Processing:** For each Test Step, the agent sends the natural language instruction to the LLM along with the current page state (DOM snapshot via agent-browser).
7. **Action Generation:** The LLM reasons about the instruction and current page state, generating an action (e.g., `click("Submit button")`).
8. **Browser Execution:** agent-browser executes the action in the browser.
9. **Result Capture:** Screenshots, logs, and exit codes are captured after each step.
10. **Test Run Storage:** The final result (SUCCESS/FAILURE), summary, duration, and replay commands are stored in PostgreSQL.
11. **Result Display:** The user views the Test Run in the dashboard.

---

## 4.6 FEATURES OF THE PROPOSED SYSTEM

The proposed Test Pilot system offers the following features:

1. **Natural Language Test Authoring:** Write test steps in plain English without any programming knowledge.
2. **AI-Adaptive Execution:** The AI agent adapts to the current state of the web page, not brittle selectors.
3. **Multi-LLM Support:** Switch between Gemini, OpenAI, and Groq without code changes.
4. **Hierarchical Test Organization:** Organize tests as Projects > User Stories > Test Cases > Test Steps.
5. **Real-Time Streaming:** Watch the AI browser agent interact with the application live.
6. **Test Run History:** Full audit trail of all test executions with timestamps and results.
7. **Replay Commands:** Store and replay test executions using saved command sequences.
8. **REST API:** Full API access enables CI/CD integration.
9. **Containerized Deployment:** Docker-based deployment for portability.
10. **OpenAPI Documentation:** Automatically generated API documentation via FastAPI.

---

## 4.7 MAIN MODULES AND COMPONENTS

### Table 4.4 Main Modules of Test Pilot

| Module | Description | Technology |
|---|---|---|
| **Project Module** | CRUD operations for Projects | FastAPI + SQLAlchemy |
| **User Story Module** | CRUD for User Stories linked to Projects | FastAPI + SQLAlchemy |
| **Test Case Module** | CRUD for Test Cases and associated steps | FastAPI + SQLAlchemy |
| **Test Step Module** | CRUD for individual NL test steps | FastAPI + SQLAlchemy |
| **Browser Agent Module** | AI-driven browser execution pipeline | LangChain + agent-browser |
| **LLM Provider Module** | Abstraction layer for Gemini/OpenAI/Groq | LangChain + provider SDKs |
| **Test Run Module** | Storing and retrieving execution records | FastAPI + SQLAlchemy |
| **WebSocket Module** | Real-time browser streaming | FastAPI WebSocket |
| **Replay Module** | Replaying stored command sequences | FastAPI + agent-browser |
| **Frontend Dashboard** | UI for all management and viewing functions | React + TypeScript + Vite |

[DIAGRAM: Fig 4.3 — Module Interaction Diagram showing how all modules connect]

---

## 4.8 SELECTION OF HARDWARE / SOFTWARE / ALGORITHMS AND JUSTIFICATION

### Table 4.5 Technology Selection and Justification

| Category | Selected Technology | Alternatives Considered | Justification |
|---|---|---|---|
| **Backend Framework** | FastAPI | Django, Flask, Express.js | Native async support, auto-generated OpenAPI docs, Pydantic integration, high performance |
| **Database** | PostgreSQL | MySQL, MongoDB, SQLite | ACID compliance, UUID support, JSONB for flexible data, mature async driver (asyncpg) |
| **ORM** | SQLAlchemy 2.0 | Tortoise-ORM, Prisma | Industry standard, excellent async support in v2, rich feature set |
| **Browser Automation** | agent-browser + Playwright | Selenium, Puppeteer | agent-browser is AI-native; Playwright is modern and multi-browser |
| **LLM Orchestration** | LangChain | Custom agent code, LlamaIndex | Mature framework, provider-agnostic, active community |
| **Primary LLM** | Google Gemini | GPT-4, Claude | Generous free tier, strong instruction following, multimodal capability |
| **Frontend Framework** | React + TypeScript | Vue.js, Angular, Svelte | Largest ecosystem, TypeScript for type safety, strong component library support |
| **Build Tool** | Vite | Webpack, Parcel | Fastest dev server with HMR, ES module native, minimal config |
| **Containerization** | Docker | Podman, virtual machines | Industry standard, excellent documentation, Docker Compose for multi-service |
| **CI/CD** | GitHub Actions | Jenkins, GitLab CI | Free for public repos, tight GitHub integration, large action marketplace |
