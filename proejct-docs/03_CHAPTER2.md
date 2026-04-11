# CHAPTER 2
# OVERVIEW OF DEPARTMENTS AND TECHNICAL STACK

---

## 2.1 ENGINEERING DEPARTMENT

The Engineering Department is the primary department in which the intern was embedded. It is responsible for the design, development, and maintenance of the Test Pilot platform. The department is divided into three functional sub-teams:

### 2.1.1 Backend Sub-Team

The Backend Sub-Team is responsible for the server-side logic, database management, and API development. Key responsibilities include:

- Designing and maintaining the RESTful API using **FastAPI**.
- Managing the **PostgreSQL** database schema, migrations, and query optimization.
- Implementing the core business logic for project management, user story management, and test execution.
- Writing asynchronous Python code using **asyncio** for non-blocking I/O.
- Integrating the AI agent pipeline with the LLM providers.

**Technologies:** Python 3.11+, FastAPI, SQLAlchemy 2.0, asyncpg, Pydantic v2, Alembic (migrations), PostgreSQL.

### 2.1.2 Frontend Sub-Team

The Frontend Sub-Team is responsible for the user-facing web application. Key responsibilities include:

- Building and maintaining the **React + TypeScript** Single Page Application (SPA).
- Implementing UI components for the dashboard, project views, test case editors, and test run viewer.
- Connecting to the backend via REST API calls and WebSocket connections.
- Ensuring the UI is responsive, performant, and user-friendly.

**Technologies:** React 18, TypeScript, Vite, TailwindCSS / ShadCN UI, Axios, WebSocket API.

### 2.1.3 AI/ML Sub-Team

The AI/ML Sub-Team is responsible for the intelligence layer of the platform — the component that makes Test Pilot fundamentally different from traditional testing tools. Key responsibilities include:

- Designing and implementing the **Browser Agent** (`browser_agent.py`).
- Integrating **agent-browser** (by Vercel) for AI-driven browser automation.
- Orchestrating LLM calls using **LangChain**.
- Configuring and testing different LLM providers (Gemini, OpenAI, Groq).
- Improving prompt engineering for higher test execution accuracy.

**Technologies:** Python, LangChain, agent-browser, Playwright, Google Gemini API, OpenAI API, Groq API.

---

## 2.2 QA AND TESTING DEPARTMENT

The QA Department is responsible for ensuring the quality and reliability of the Test Pilot platform itself. In an interesting self-referential setup, Test Pilot's own QA process can leverage the platform to run E2E tests against the product.

Key responsibilities of the QA team include:

- Defining test plans and test strategies for each release.
- Writing and maintaining unit tests for backend modules.
- Writing integration tests for API endpoints.
- Conducting manual exploratory testing of new features.
- Reporting and tracking bugs through the issue tracker.

### 2.2.1 Testing Tools Used

| Tool | Purpose |
|---|---|
| **pytest** | Python unit and integration testing |
| **httpx** | Async HTTP client for API testing |
| **Playwright (direct)** | Browser-level E2E testing during development |
| **Test Pilot itself** | AI-driven E2E tests for UI testing |
| **Postman** | Manual API endpoint testing |

---

## 2.3 DEVOPS AND INFRASTRUCTURE DEPARTMENT

The DevOps team is responsible for the deployment, monitoring, and infrastructure of the Test Pilot platform. Key responsibilities include:

- Managing CI/CD pipelines using **GitHub Actions**.
- Containerizing the application using **Docker** and **Docker Compose**.
- Managing cloud deployment (e.g., Railway, Render, or AWS/GCP).
- Monitoring application health using logging and alerting tools.
- Managing environment variables and secrets securely.

### 2.3.1 Infrastructure Components

| Component | Technology |
|---|---|
| **Containerization** | Docker, Docker Compose |
| **CI/CD** | GitHub Actions |
| **Database** | PostgreSQL (managed cloud instance) |
| **Backend Hosting** | Railway / Render / Cloud VM |
| **Frontend Hosting** | Vercel / Netlify |
| **Environment Management** | `.env` files with dotenv |
| **Browser Execution** | Headless Chromium via Playwright |

---

## 2.4 TECHNICAL SPECIFICATIONS OF MAJOR TOOLS AND EQUIPMENT

This section provides the technical specifications of the major software tools used in the Test Pilot project.

### Table 2.1 Technical Specifications of Core Technologies

| # | Tool / Library | Version | Role | Key Feature |
|---|---|---|---|---|
| 1 | Python | 3.11+ | Backend language | Async support, type hints |
| 2 | FastAPI | 0.110+ | Web framework | OpenAPI auto-docs, async-native |
| 3 | SQLAlchemy | 2.0 | ORM | Async session, declarative models |
| 4 | asyncpg | 0.29 | DB driver | Async PostgreSQL driver |
| 5 | PostgreSQL | 15+ | Database | ACID, UUID support, JSONB |
| 6 | Pydantic | v2 | Data validation | Schema validation, serialization |
| 7 | LangChain | 0.1+ | LLM orchestration | Agents, chains, tool use |
| 8 | agent-browser | latest | Browser AI agent | AI-native browser control |
| 9 | Playwright | 1.40+ | Browser engine | Chromium/Firefox/WebKit |
| 10 | React | 18 | UI framework | Hooks, concurrent rendering |
| 11 | TypeScript | 5.x | Frontend language | Static typing for JavaScript |
| 12 | Vite | 5.x | Build tool | Fast HMR, ES module bundling |
| 13 | Node.js | 20 LTS | JS runtime | Frontend dev server |
| 14 | Docker | 24+ | Containerization | Portable deployment |
| 15 | GitHub Actions | — | CI/CD | Automated tests and deploys |

### Table 2.2 LLM Provider Comparison

| Provider | Model Used | Strength | Use Case in Test Pilot |
|---|---|---|---|
| **Google Gemini** | gemini-pro | Long context, multimodal | Default reasoning agent |
| **OpenAI** | gpt-4o | High accuracy | Alternative reasoning agent |
| **Groq** | llama3-70b | Ultra-fast inference | Speed-sensitive scenarios |

---

## 2.5 SCHEMATIC LAYOUT OF THE SOFTWARE DEVELOPMENT PROCESS

The software development process at the organization follows a structured pipeline from feature request to production deployment. The sequence is outlined below:

[DIAGRAM: Software Development Process Flow — Draw as a horizontal flowchart]

> Stages (left to right):
> 1. Feature Request / Bug Report (Linear/Jira)
> 2. Sprint Planning & Task Assignment
> 3. Local Development (feature branch)
> 4. Code Review (GitHub PR)
> 5. CI Pipeline (GitHub Actions — lint, test, build)
> 6. Staging Deployment (Docker Compose)
> 7. QA Testing (manual + automated)
> 8. Production Deployment
> 9. Monitoring & Feedback

---

## 2.6 EACH STAGE OF THE DEVELOPMENT PIPELINE

### 2.6.1 Stage 1 — Feature Request and Planning

All feature requests and bug reports are logged in the project management tool (Linear or Jira). Each item is prioritized by the Product Owner and assigned to a sprint. The intern participated in sprint planning meetings to estimate effort and identify dependencies.

### 2.6.2 Stage 2 — Local Development

Each developer creates a feature branch from the `main` or `develop` branch. Development is done locally with Docker Compose managing the PostgreSQL database. The FastAPI development server supports hot-reload via Uvicorn, and the Vite frontend server supports Hot Module Replacement (HMR) for instant UI updates.

### 2.6.3 Stage 3 — Code Review

Once development is complete, a Pull Request (PR) is opened on GitHub. At least one senior engineer reviews the code for correctness, code style, test coverage, and adherence to the architecture. The intern's PRs were reviewed by the senior backend and AI engineers.

### 2.6.4 Stage 4 — CI Pipeline

Upon PR creation, GitHub Actions automatically runs:
- **Linting** (ruff for Python, ESLint for TypeScript)
- **Unit Tests** (pytest for backend)
- **Build Check** (Vite build for frontend)

### 2.6.5 Stage 5 — Staging and QA

After merging, the code is deployed to a staging environment. The QA team runs manual and automated tests to verify functionality before production release.

### 2.6.6 Stage 6 — Production Deployment

The production deployment is triggered manually or via a tagged release. Docker images are built and deployed to the cloud infrastructure. Post-deployment smoke tests verify the system is functioning correctly.

[DIAGRAM: Fig 2.1 — Schematic layout showing the sequence of development operations in the company (draw as vertical pipeline or swimlane diagram)]
