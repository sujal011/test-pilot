# CHAPTER 1
# OVERVIEW OF THE COMPANY

> Font: Chapter Heading — Times New Roman 16pt, Bold, ALL CAPS
> Section Headings — Times New Roman 14pt, Bold, ALL CAPS
> Body Text — Times New Roman 12pt, 1.5 line spacing

---

## 1.1 COMPANY HISTORY AND BACKGROUND

Test Pilot is a software product developed as part of a focused internship engagement with a technology-driven development team specializing in AI-powered developer tools. The organization operates in the Software-as-a-Service (SaaS) and developer tooling domain, with a core mission of leveraging Artificial Intelligence to automate repetitive and error-prone software engineering tasks.

The internship was undertaken at an organization building cutting-edge solutions in the quality assurance and software testing space. The team recognized a significant gap in the market: while automated testing frameworks such as Selenium, Cypress, and Playwright have existed for years, they all require engineers to write and maintain brittle, code-heavy test scripts. As web applications evolve rapidly, these scripts break frequently, creating a costly maintenance burden.

The company was founded with the vision of making software testing intelligent — allowing teams to describe what they want to test in plain English and letting an AI agent figure out how to execute it. This vision led to the creation of Test Pilot, an AI-driven End-to-End (E2E) testing platform.

The organization follows modern software engineering practices including Agile development, Continuous Integration/Continuous Deployment (CI/CD), and test-driven development. The working environment is fully remote-friendly, collaborative, and places a strong emphasis on developer experience and clean code architecture.

[SCREENSHOT: Company/team workspace or product landing page]

---

## 1.2 PRODUCTS AND SCOPE OF WORK

The primary product developed during this internship is **Test Pilot**, an AI-powered E2E testing platform. The product can be understood through the following dimensions:

### 1.2.1 Core Product — Test Pilot Platform

Test Pilot is a full-stack web application that allows software teams to:

- Define **Projects** that correspond to web applications under test.
- Create **User Stories** that represent high-level features or user journeys.
- Define **Test Cases** with natural language **Test Steps** describing actions to perform (e.g., "Navigate to the login page", "Enter username and password", "Click submit and verify dashboard loads").
- Execute test cases using an embedded **AI Browser Agent** that interprets natural language steps and performs the corresponding browser actions.
- View **Test Run** histories, statuses, logs, and replay commands.
- Watch live browser interactions through a real-time streaming interface.

### 1.2.2 Technology Products Used / Integrated

| Product / Technology | Role in Test Pilot |
|---|---|
| **agent-browser (Vercel)** | Browser automation library for AI agents |
| **LangChain** | LLM orchestration framework |
| **Google Gemini / OpenAI / Groq** | LLM providers for AI reasoning |
| **FastAPI** | Backend REST API framework |
| **PostgreSQL** | Relational database for persistent storage |
| **React + TypeScript + Vite** | Frontend SPA framework |
| **Playwright** | Underlying browser control engine |

### 1.2.3 Scope of Work During Internship

The intern's contribution during the internship included:

- Design and implementation of the backend API (FastAPI, PostgreSQL schema, Pydantic models).
- Integration of the AI browser agent using agent-browser and LangChain.
- Development of the frontend interface for project, story, and test case management.
- Implementation of real-time WebSocket streaming for live test observation.
- Testing and documentation of the system.

[DIAGRAM: Product overview diagram showing Test Pilot's components and user interaction flow]

---

## 1.3 ORGANIZATION CHART

The internship was conducted within a small, cross-functional product team. The typical organizational structure during the project was as follows:

[DIAGRAM: Organization Chart]

> Suggested structure for the diagram:
> - Project Lead / Product Owner
>   - Backend Developer (Intern + Senior Dev)
>   - Frontend Developer
>   - AI/ML Engineer
>   - QA Engineer

The team operated on a flat hierarchy with daily stand-ups, weekly sprint reviews, and an open culture of technical discussion and peer code reviews. The intern worked closely with the backend engineer and AI/ML engineer to build the core agent execution pipeline.

---

## 1.4 TEAM CAPACITY AND WORK CULTURE

### 1.4.1 Team Size

The core team consisted of approximately 4–6 engineers across backend, frontend, and AI domains. The intern was embedded as a full team member and contributed to production-ready features under mentorship.

### 1.4.2 Development Methodology

The team followed **Agile Scrum** methodology with two-week sprint cycles. Key practices included:

- Daily stand-up meetings (15 minutes) to share progress and blockers.
- Sprint planning at the start of each cycle to prioritize features.
- Sprint retrospectives at the end of each cycle to identify improvements.
- Pull Request (PR) reviews before merging any code to the main branch.
- Feature branches following the naming convention: `feature/<ticket-id>-<short-description>`.

### 1.4.3 Tools and Collaboration

| Tool | Purpose |
|---|---|
| **GitHub** | Version control and code reviews |
| **Linear / Jira** | Sprint and task management |
| **Slack / Discord** | Team communication |
| **Notion** | Documentation and knowledge base |
| **Postman** | API testing and documentation |
| **Figma** | UI/UX design and prototyping |

### 1.4.4 Work Environment

The internship was conducted in a professional software development environment with access to modern development tools, cloud infrastructure, and collaborative platforms. The team placed a strong emphasis on code quality, documentation, and developer experience. The intern was encouraged to take ownership of features end-to-end, from design through implementation and testing.

[SCREENSHOT: Screenshot of project management board (Jira/Linear/Notion) with tasks — optional, anonymize if needed]
