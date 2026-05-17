# Test Pilot: AI-Powered Browser Automation Testing

Test Pilot is a state-of-the-art automated testing platform that leverages AI agents to perform browser-based end-to-end testing. It combines the power of FastAPI, LangChain, and modern frontend technologies to provide a seamless experience for defining, managing, and running automated tests.

## 🚀 Key Features

- **AI-Driven Automation**: Uses advanced LLMs (Gemini, Groq, OpenAI) to navigate and interact with web applications.
- **Project Management**: Organize your testing efforts into logical projects.
- **Smart Test Cases**: Effortlessly CRUD test cases designed for AI execution.
- **Real-time Streaming**: Watch your AI agent execute tests in real-time through browser streaming.
- **Async Architecture**: Built with high-performance asynchronous Python (FastAPI + SQLAlchemy + asyncpg).
- **Modern UI**: A sleek, responsive dashboard built with React and Vite.

## 🛠 Tech Stack

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Database**: PostgreSQL, local by default through Docker Compose
- **ORM**: [SQLAlchemy 2.0 (Async)](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)
- **AI Framework**: [LangChain](https://www.langchain.com/)
- **Dependency Management**: [uv](https://github.com/astral-sh/uv)

### Frontend
- **Framework**: [React](https://reactjs.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

---

## 🚦 Getting Started

### Prerequisites
- Docker + Docker Compose
- Python 3.12+
- Node.js & npm
- [uv](https://github.com/astral-sh/uv) (recommended for Python package management)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd test-pilot
```

### 2. One-command local stack
Set at least one LLM key in your shell, then start the full stack:

```bash
export GEMINI_API_KEY=...
docker compose up --build
```

The compose stack starts:

```text
frontend       React/Vite UI on http://localhost:5173
backend        FastAPI API on http://localhost:8000
runner         queue worker that executes pending test runs
postgres       local PostgreSQL on localhost:5432
redis          run-event pub/sub for live logs
browser        one browser container per test run, started by the runner
```

Execution flow:

```text
Run with AI
  -> backend creates TestRun(status=pending, trigger_type=ai)
  -> runner claims the pending run from Postgres
  -> runner starts an isolated browser container
  -> agent-browser runs inside the runner and receives the browser endpoint
  -> LangChain executes each natural-language step
  -> runner stores commands/results and publishes logs through Redis
  -> backend relays Redis events to frontend WebSocket clients
```

### 3. Manual Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd test-pilot-be
   ```
2. Install dependencies:
   ```bash
   uv sync
   ```
3. Configure Environment Variables:
   Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in your `GEMINI_API_KEY` and `DATABASE_URL`.
4. Run the Dev Server:
   ```bash
   uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

For local Postgres without Docker Compose, use:

```env
DATABASE_URL=postgresql+asyncpg://agenttest:agenttest@localhost:5432/agenttest
DB_SSL_REQUIRE=false
```

Run the API and runner separately:

```bash
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
uv run python -m app.runner
```

### 4. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../test-pilot-fe
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Development Server:
   ```bash
   npm run dev
   ```

---

## 📂 Project Structure

- `/test-pilot-be`: FastAPI backend containing AI agents, database models, and API routers.
- `/test-pilot-fe`: Vite-powered React frontend for the user dashboard.
- `app/agents`: Logic for AI-driven browser interaction.
- `app/routers`: API endpoints for projects, test cases, and streaming.

## 🛡 License
Distributed under the MIT License. See `LICENSE` for more information.
