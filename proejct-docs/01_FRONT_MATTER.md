# FRONT MATTER
## Abstract & List of Abbreviations
> Paste these pages BEFORE Chapter 1 in your Word document.
> Font: Times New Roman Italics 14pt, 1.5 line spacing (for Abstract)

---

# ABSTRACT

*The rapid growth of web applications has created an urgent need for efficient, reliable, and maintainable software testing frameworks. Traditional End-to-End (E2E) testing tools such as Selenium and Cypress depend on rigid, manually written scripts that require constant maintenance as application interfaces evolve. This internship report presents **Test Pilot**, an AI-driven End-to-End testing platform developed to address these limitations by replacing script-based automation with intelligent AI agents capable of understanding and interacting with web application interfaces using natural language instructions.*

*Test Pilot was built using a modern technology stack comprising FastAPI for the backend, React with TypeScript for the frontend, PostgreSQL as the relational database, and LangChain for orchestrating Large Language Model (LLM) interactions. The platform integrates **agent-browser** — a browser automation library for AI agents developed by Vercel — to enable AI agents to navigate, inspect, and interact with live web applications. The system supports multiple LLM providers including Google Gemini, OpenAI, and Groq, making it configurable and provider-agnostic.*

*The platform organizes testing through a hierarchical structure of Projects, User Stories, Test Cases, and Test Steps. Each Test Step is written in plain English (e.g., "Click the login button"), which the AI agent interprets and translates into browser actions at runtime. Test executions are logged as Test Runs, complete with status, duration, and replay commands. A real-time WebSocket stream allows users to observe live browser interactions during test execution.*

*This report documents the complete lifecycle of the project including system analysis, architecture design, database schema design, API design, implementation details, testing strategy, and conclusions. The outcomes demonstrate that AI-driven testing can significantly reduce the effort required to maintain test suites, improve test coverage, and make E2E testing accessible to non-technical stakeholders.*

*Keywords: AI Testing, End-to-End Testing, Browser Automation, LangChain, agent-browser, FastAPI, LLM, Natural Language Testing, Test Automation*

---

# LIST OF ABBREVIATIONS

| Abbreviation | Full Form |
|---|---|
| **AI** | Artificial Intelligence |
| **API** | Application Programming Interface |
| **CRUD** | Create, Read, Update, Delete |
| **CSS** | Cascading Style Sheets |
| **DB** | Database |
| **DOM** | Document Object Model |
| **DX** | Developer Experience |
| **E2E** | End-to-End |
| **FastAPI** | Fast Application Programming Interface (Python Web Framework) |
| **GEMINI** | Google's Large Language Model |
| **GPT** | Generative Pre-trained Transformer |
| **Groq** | Groq LPU AI Inference Engine |
| **HTML** | HyperText Markup Language |
| **HTTP** | HyperText Transfer Protocol |
| **IDE** | Integrated Development Environment |
| **JSON** | JavaScript Object Notation |
| **LangChain** | A framework for developing applications powered by LLMs |
| **LLM** | Large Language Model |
| **MVC** | Model-View-Controller |
| **NL / NLP** | Natural Language / Natural Language Processing |
| **ORM** | Object-Relational Mapping |
| **OS** | Operating System |
| **Playwright** | Browser Automation Library by Microsoft |
| **PostgreSQL** | Post Structured Query Language (Open-source RDBMS) |
| **QA** | Quality Assurance |
| **RDBMS** | Relational Database Management System |
| **REST** | Representational State Transfer |
| **SDLC** | Software Development Life Cycle |
| **SQL** | Structured Query Language |
| **SPA** | Single Page Application |
| **SSE** | Server-Sent Events |
| **TypeScript** | Typed superset of JavaScript |
| **UI** | User Interface |
| **URL** | Uniform Resource Locator |
| **UUID** | Universally Unique Identifier |
| **UX** | User Experience |
| **Vite** | Next-generation Frontend Build Tool |
| **WS / WebSocket** | WebSocket (full-duplex communication protocol) |
