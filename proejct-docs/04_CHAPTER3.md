# CHAPTER 3
# INTRODUCTION TO PROJECT AND PROJECT MANAGEMENT

---

## 3.1 PROJECT SUMMARY

**Test Pilot** is an AI-driven End-to-End (E2E) web application testing platform. The core innovation of Test Pilot lies in replacing traditional code-based test scripts with natural language instructions that are interpreted and executed by an AI agent at runtime. Rather than writing `page.locator('#login-btn').click()` in code, a tester can simply write "Click the login button" as a test step, and the AI agent performs the action intelligently against the live web application.

The platform is built as a full-stack web application with a FastAPI-powered backend, a React + TypeScript frontend, a PostgreSQL database for persistent storage, and an AI execution layer powered by LangChain, agent-browser (Vercel), and configurable LLM providers including Google Gemini, OpenAI, and Groq.

Test Pilot addresses a fundamental pain point in software quality assurance: the fragility and high maintenance cost of traditional E2E testing. It makes E2E testing more resilient to UI changes, more accessible to non-engineers, and more expressive by leveraging the power of Large Language Models.

---

## 3.2 PURPOSE

The purpose of this project is to:

1. **Reduce E2E test maintenance overhead** by removing the dependency on CSS selectors, XPaths, and other brittle DOM identifiers that break with every UI update.
2. **Democratize test authoring** by allowing QA engineers, product managers, and even non-technical stakeholders to write test cases in plain English.
3. **Leverage AI for intelligent test execution** by enabling the system to understand the intent of a test step and adapt to the current state of the UI.
4. **Provide a centralized test management platform** where teams can organize tests by project and user story, track execution history, and analyze results.
5. **Enable real-time test observability** through live browser streaming so developers can watch AI-driven test execution as it happens.

---

## 3.3 OBJECTIVES

The specific objectives of the Test Pilot project are:

1. Design and implement a multi-tenant project management system supporting Projects, User Stories, Test Cases, and Test Steps.
2. Build a RESTful API using FastAPI with full asynchronous support for handling concurrent test executions.
3. Integrate agent-browser (by Vercel) as the AI-native browser automation layer.
4. Integrate LangChain to orchestrate multi-step reasoning and action by the AI browser agent.
5. Support multiple LLM providers (Gemini, OpenAI, Groq) with a configurable provider selection mechanism.
6. Implement a WebSocket-based real-time streaming endpoint for live browser observation.
7. Build a React + TypeScript frontend for managing all entities and observing test runs.
8. Persist test execution results, logs, and replay commands for later analysis.
9. Ensure the system is containerized using Docker for easy deployment.
10. Document the system thoroughly for future maintainability and extensibility.

---

## 3.4 SCOPE

### 3.4.1 What Test Pilot Can Do

- Create and manage multiple Projects for different web applications under test.
- Define User Stories and associate Test Cases with them.
- Author Test Steps using plain English natural language instructions.
- Execute test cases against any publicly accessible web URL using the AI browser agent.
- Support multiple LLM providers for the AI reasoning layer.
- Stream live browser interactions to the user interface via WebSocket.
- Log and store test run results including status, duration, summary, and replay commands.
- Provide a dashboard view of test health, success rates, and run history.

### 3.4.2 What Test Pilot Cannot Do (Current Limitations)

- Test Pilot does not currently support testing **native mobile applications** — it is web-only.
- It does not support **authenticated sessions with complex OAuth flows** without manual configuration.
- The AI agent cannot interpret **CAPTCHAs** or **bot-detection mechanisms**.
- It does not provide **visual regression testing** (pixel-level comparison) in the current version.
- **Parallel test execution** across multiple browser instances simultaneously is not supported in the v1 release.
- The system does not currently support **on-premise / self-hosted LLM providers**.

---

## 3.5 TECHNOLOGY AND LITERATURE REVIEW

### 3.5.1 Traditional E2E Testing Tools

Before Test Pilot, the dominant paradigms for E2E testing were:

**Selenium (2004–present):** The pioneer of browser automation. Selenium WebDriver controls browsers programmatically using language bindings in Python, Java, JavaScript, and others. While powerful, Selenium requires significant setup effort, produces verbose test code, and is highly sensitive to DOM changes.

**Cypress (2014–present):** A JavaScript-only E2E framework built specifically for modern web applications. Cypress runs directly in the browser, providing faster test execution and better developer experience than Selenium. However, it still requires JavaScript/TypeScript coding and has limited cross-browser support.

**Playwright (2020–present):** Developed by Microsoft, Playwright is a modern browser automation library supporting Chromium, Firefox, and WebKit. It provides a cleaner API than Selenium, supports async/await patterns, and has excellent cross-browser support. Test Pilot uses Playwright internally as the browser engine beneath the AI layer.

### Table 3.1 Comparison of E2E Testing Tools

| Feature | Selenium | Cypress | Playwright | Test Pilot |
|---|---|---|---|---|
| Language | Multi-language | JS/TS only | Multi-language | Natural Language |
| Browser Support | All | Chromium+ | All | Chromium (via agent-browser) |
| Test Authoring | Code | Code | Code | Plain English |
| Maintenance Effort | High | Medium | Medium | Low (AI-adaptive) |
| AI Integration | None | None | None | Native |
| Real-time Streaming | No | No | Trace Viewer | WebSocket |
| Non-technical Friendly | No | No | No | Yes |

### 3.5.2 Large Language Models (LLMs)

Large Language Models are neural networks trained on vast corpora of text data that can understand and generate human language. In the context of Test Pilot, LLMs serve as the reasoning engine that interprets natural language test steps and determines the appropriate browser actions to take.

Key LLMs used in the project:
- **Google Gemini Pro:** Google's multimodal LLM with strong reasoning and long-context capabilities. Selected as the default provider due to its generous API limits and strong instruction-following ability.
- **GPT-4o (OpenAI):** One of the most capable instruction-following models, used as an alternative provider.
- **Llama 3 70B (via Groq):** An open-weights model served through Groq's LPU (Language Processing Unit) inference engine, offering exceptionally fast response times.

### 3.5.3 LangChain Framework

LangChain is an open-source Python and JavaScript framework for building applications powered by Large Language Models. It provides abstractions for:

- **Chains:** Sequential steps of LLM calls and data transformations.
- **Agents:** LLM-powered decision-makers that can use tools (e.g., browser actions, search) to complete tasks.
- **Tools:** Functions that agents can call to interact with external systems.
- **Memory:** Mechanisms for persisting context across multiple turns of a conversation.

In Test Pilot, LangChain is used to orchestrate the browser agent. Each test step is processed by a LangChain agent that selects the appropriate browser action (click, type, navigate, assert) and executes it via agent-browser.

### 3.5.4 agent-browser by Vercel

**agent-browser** is a browser automation library developed by Vercel specifically designed for AI agents. Unlike Playwright's programmatic API, agent-browser exposes a high-level interface that is natural for LLMs to interact with. It abstracts browser state as a structured representation that LLMs can reason about, and it supports actions like:

- `navigate(url)` — Navigate to a URL
- `click(description)` — Click an element described in natural language
- `type(description, text)` — Type text into a field described in natural language
- `extract(description)` — Extract content from the page
- `screenshot()` — Capture the current page state

This abstraction is key to Test Pilot's design: rather than the LLM generating raw Playwright code (which is brittle and potentially unsafe), it uses agent-browser's structured action space.

[DIAGRAM: Fig 3.1 — Comparison diagram showing Traditional E2E Testing vs AI-driven Testing (Test Pilot) workflow]

### 3.5.5 Asynchronous Python with asyncio

Test Pilot's backend is built on Python's `asyncio` library, which enables concurrent execution without threads. This is critical for a testing platform because multiple test runs may need to execute simultaneously. Using `asyncio` with FastAPI and `asyncpg` allows the server to handle thousands of concurrent connections efficiently.

---

## 3.6 PROJECT PLANNING

### 3.6.1 Development Approach and Justification

Test Pilot was developed using the **Agile Scrum** methodology. This approach was chosen for the following reasons:

- **Iterative development:** The AI integration was experimental at the outset, requiring frequent iteration based on test results.
- **Flexibility:** Requirements evolved as the team discovered the capabilities and limitations of agent-browser and different LLM providers.
- **Stakeholder feedback:** Regular sprint reviews allowed the product vision to be refined based on team feedback.
- **Risk management:** Short sprint cycles (2 weeks) allowed early identification and resolution of technical risks.

The development was divided into the following phases:

| Phase | Duration | Focus |
|---|---|---|
| Phase 1 — Foundation | Week 1–2 | DB schema, FastAPI skeleton, basic CRUD |
| Phase 2 — AI Integration | Week 3–4 | Browser agent, LangChain, agent-browser |
| Phase 3 — Frontend | Week 5–6 | React UI, API integration, WebSocket |
| Phase 4 — Testing & Polish | Week 7–8 | Testing, bug fixes, documentation |

### 3.6.2 Effort, Time, and Cost Estimation

### Table 3.2 Effort and Time Estimation

| Module | Estimated Effort (Hours) | Actual Effort (Hours) |
|---|---|---|
| Database Schema Design | 8 | 10 |
| FastAPI Backend (CRUD) | 20 | 24 |
| AI Browser Agent Integration | 30 | 40 |
| WebSocket Streaming | 10 | 12 |
| React Frontend | 25 | 28 |
| Testing & QA | 15 | 18 |
| Documentation | 10 | 12 |
| **Total** | **118** | **144** |

The overrun in the AI Browser Agent Integration phase was due to the learning curve associated with agent-browser's API and tuning LLM prompts for higher test execution accuracy.

### 3.6.3 Roles and Responsibilities

### Table 3.3 Team Roles and Responsibilities

| Role | Responsibilities | Team Member |
|---|---|---|
| Project Lead | Sprint planning, architecture decisions, code reviews | Senior Engineer |
| Backend Developer (Intern) | API design, DB schema, AI agent integration, async logic | Intern (You) |
| Frontend Developer | React UI, WebSocket integration, state management | Frontend Engineer |
| AI/ML Engineer | LLM provider configuration, prompt engineering | AI Engineer |
| QA Engineer | Test planning, manual testing, bug reporting | QA Engineer |

### 3.6.4 Group Dependencies

The following dependencies between modules were identified:

- The **Frontend** depends on the **Backend API** being stable before UI integration can begin.
- The **AI Agent** depends on the **Backend** providing correct Test Step data.
- **WebSocket streaming** depends on both the **AI Agent execution pipeline** and the **Frontend WebSocket client**.
- **Test Run storage** depends on the **AI Agent** producing structured results.

---

## 3.7 PROJECT SCHEDULING

[DIAGRAM: Fig 3.2 — Gantt Chart for Test Pilot Development]

> Suggested Gantt Chart rows (draw manually or using a tool like GanttProject / Excel):
>
> Week:         | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
> DB Design     |███|███|   |   |   |   |   |   |
> Backend CRUD  |   |███|███|   |   |   |   |   |
> AI Integration|   |   |███|███|   |   |   |   |
> WebSocket     |   |   |   |███|███|   |   |   |
> Frontend Dev  |   |   |   |   |███|███|   |   |
> Testing       |   |   |   |   |   |███|███|   |
> Documentation |   |   |   |   |   |   |███|███|

The project was completed over an 8-week internship period. The Gantt chart above illustrates the planned timeline. Some tasks overlapped, particularly backend development and AI integration, as the agent required a functional API to test against.
