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
- **Database**: PostgreSQL (via [Neon DB](https://neon.tech/))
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
- Python 3.12+
- Node.js & npm
- [uv](https://github.com/astral-sh/uv) (recommended for Python package management)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd test-pilot
```

### 2. Backend Setup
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

### 3. Frontend Setup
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