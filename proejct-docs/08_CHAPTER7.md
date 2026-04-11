# CHAPTER 7
# TESTING

---

## 7.1 TESTING PLAN AND STRATEGY

The testing strategy for Test Pilot was designed to ensure the reliability and correctness of the platform at multiple levels. Given that Test Pilot is itself a testing tool, the testing approach had an interesting self-referential quality — the platform was used to run E2E tests against its own frontend during later stages of development.

**Overall Testing Philosophy:**
- **Test early, test often:** Testing was integrated into the development workflow from the first sprint.
- **Automate where possible:** Unit tests and integration tests were automated in the CI pipeline.
- **AI accuracy as a metric:** Beyond traditional pass/fail testing, the accuracy of the AI agent in completing test steps was measured and tracked.

**Testing Levels:**
1. Unit Testing — Individual functions and components
2. Integration Testing — API endpoint behavior with database
3. End-to-End Testing — Full user flows using the browser
4. AI Agent Accuracy Testing — Measuring LLM step completion rates

---

## 7.2 TYPES OF TESTING APPLIED

### 7.2.1 Unit Testing

Unit tests were written using **pytest** for the backend Python code. Key areas covered:

- Pydantic schema validation (input/output models)
- Utility functions (UUID generation, timestamp handling)
- Individual service functions (data transformation logic)

**Sample Unit Test:**

```python
# tests/test_schemas.py
import pytest
from app.schemas import ProjectCreate, ProjectRead
import uuid
from datetime import datetime

def test_project_create_requires_name():
    with pytest.raises(Exception):
        ProjectCreate()  # Missing required 'name' field

def test_project_create_valid():
    project = ProjectCreate(name="My Project", description="Test")
    assert project.name == "My Project"
    assert project.description == "Test"

def test_project_read_from_attributes():
    data = {
        "id": uuid.uuid4(),
        "name": "Test Project",
        "description": None,
        "created_at": datetime.utcnow()
    }
    project = ProjectRead.model_validate(data)
    assert project.name == "Test Project"
```

### 7.2.2 Integration Testing

Integration tests verified the behavior of FastAPI endpoints with a real (test) database. These tests used `httpx.AsyncClient` and a dedicated test PostgreSQL instance.

**Sample Integration Test:**

```python
# tests/test_projects_api.py
import pytest
import httpx
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_create_and_retrieve_project():
    async with AsyncClient(app=app, base_url="http://test") as client:
        # Create project
        create_resp = await client.post("/projects", json={
            "name": "Integration Test Project",
            "description": "Created during testing"
        })
        assert create_resp.status_code == 201
        project_id = create_resp.json()["id"]

        # Retrieve project
        get_resp = await client.get(f"/projects/{project_id}")
        assert get_resp.status_code == 200
        assert get_resp.json()["name"] == "Integration Test Project"

@pytest.mark.asyncio
async def test_project_not_found():
    async with AsyncClient(app=app, base_url="http://test") as client:
        import uuid
        resp = await client.get(f"/projects/{uuid.uuid4()}")
        assert resp.status_code == 404
```

### 7.2.3 End-to-End Testing

E2E testing was conducted at two levels:

**Level 1 — Manual E2E Testing:** The QA team manually tested all user flows (creating projects, stories, test cases, running tests, viewing results) through the frontend UI on each sprint review.

**Level 2 — AI-Driven Self-Test (Test Pilot testing Test Pilot):** In a notable demonstration of the platform's capability, Test Pilot itself was configured as a target application. A User Story was created for the "Project Management" flow with the base URL pointing to the Test Pilot frontend. The following test case was executed:

*Test Case: Create a Project via the UI*
- Step 1: Navigate to the projects page
- Step 2: Click the "New Project" button
- Step 3: Enter the project name "Self-Test Project"
- Step 4: Click the "Create" button
- Step 5: Verify the new project appears in the project list

Result: **SUCCESS** — The AI agent successfully completed all 5 steps, demonstrating the platform's ability to test itself.

[SCREENSHOT: Fig 7.1 — Test Pilot running an E2E test against its own frontend interface]

### 7.2.4 AI Agent Accuracy Testing

Since the core value of Test Pilot depends on the AI agent correctly interpreting and executing natural language test steps, a dedicated accuracy evaluation was conducted.

**Methodology:**
- 30 test cases were authored, each with 4–7 test steps (total: ~150 steps).
- Each test case was executed 3 times using each LLM provider.
- A step was marked "accurate" if the agent performed the correct browser action and the step completed without an error.

### Table 7.1 AI Agent Accuracy Test Results

| LLM Provider | Total Steps Executed | Steps Completed Correctly | Accuracy Rate |
|---|---|---|---|
| Google Gemini Pro | 450 | 392 | 87.1% |
| OpenAI GPT-4o | 450 | 414 | 92.0% |
| Groq (Llama 3 70B) | 450 | 356 | 79.1% |

[DIAGRAM: Fig 7.2 — Bar chart showing accuracy rates per LLM provider]

**Analysis:** GPT-4o demonstrated the highest accuracy, particularly on complex steps involving multi-element forms and conditional page states. Groq (Llama 3 70B) was the fastest but had a lower accuracy rate, likely due to the model being smaller and less capable of nuanced instruction following. Gemini Pro offered a good balance of accuracy and speed for production use.

---

## 7.3 TEST RESULTS AND ANALYSIS

### 7.3.1 Test Case Table

#### Table 7.2 — Backend Unit & Integration Test Cases

| Test ID | Test Condition | Expected Output | Actual Output | Result |
|---|---|---|---|---|
| TC-BE-01 | Create project with valid payload | 201 Created, project returned | 201 Created, project returned | PASS |
| TC-BE-02 | Create project without name | 422 Unprocessable Entity | 422 Unprocessable Entity | PASS |
| TC-BE-03 | Get project by valid UUID | 200 OK, project data | 200 OK, project data | PASS |
| TC-BE-04 | Get project by invalid UUID | 404 Not Found | 404 Not Found | PASS |
| TC-BE-05 | Create user story with valid project_id | 201 Created | 201 Created | PASS |
| TC-BE-06 | Create test case linked to story | 201 Created with steps=[] | 201 Created | PASS |
| TC-BE-07 | Add test steps in order | Steps returned in step_order | Steps in correct order | PASS |
| TC-BE-08 | Trigger test execution | 200 OK with run_id | 200 OK with run_id | PASS |
| TC-BE-09 | Get test run after execution | Run with status COMPLETE | Run status COMPLETE | PASS |
| TC-BE-10 | List test runs for a test case | Array of test run objects | Array returned | PASS |
| TC-BE-11 | Update test step NL instruction | Updated step returned | Updated correctly | PASS |
| TC-BE-12 | Delete project (cascade) | 204, all children deleted | 204, cascade worked | PASS |

#### Table 7.3 — Frontend / E2E Test Cases

| Test ID | Test Condition | Expected Output | Actual Output | Result |
|---|---|---|---|---|
| TC-FE-01 | Load dashboard with projects | Project cards visible | Project cards rendered | PASS |
| TC-FE-02 | Create project via UI form | New project in list | Project added | PASS |
| TC-FE-03 | Navigate to project detail | Story list visible | Correct stories shown | PASS |
| TC-FE-04 | Add test step to test case | Step appears in list | Step added in order | PASS |
| TC-FE-05 | Trigger test run from UI | Run status shows RUNNING | Status shown | PASS |
| TC-FE-06 | WebSocket connection during run | Live updates received | Updates streaming | PASS |
| TC-FE-07 | View completed test run | Status shows SUCCESS/FAIL | Correct status displayed | PASS |
| TC-FE-08 | View run history table | All past runs listed | Runs listed with timestamps | PASS |

#### Table 7.4 — AI Agent Execution Test Cases

| Test ID | Test Scenario | LLM Used | Expected | Actual | Result |
|---|---|---|---|---|---|
| TC-AI-01 | Login with valid credentials | Gemini | SUCCESS | SUCCESS | PASS |
| TC-AI-02 | Search for a keyword | Gemini | SUCCESS | SUCCESS | PASS |
| TC-AI-03 | Fill and submit a form | GPT-4o | SUCCESS | SUCCESS | PASS |
| TC-AI-04 | Navigate to a specific page | Gemini | SUCCESS | SUCCESS | PASS |
| TC-AI-05 | Click a specific button by text | Groq | SUCCESS | SUCCESS | PASS |
| TC-AI-06 | Verify page title after navigation | Gemini | SUCCESS | SUCCESS | PASS |
| TC-AI-07 | Handle page with dynamic content | GPT-4o | SUCCESS | SUCCESS | PASS |
| TC-AI-08 | Complete multi-step checkout flow | Gemini | SUCCESS | FAILURE* | FAIL |
| TC-AI-09 | Interact with dropdown menu | Gemini | SUCCESS | SUCCESS | PASS |
| TC-AI-10 | Verify error message on invalid input | GPT-4o | SUCCESS | SUCCESS | PASS |

*TC-AI-08 failed because the checkout flow required handling a payment gateway iframe, which is beyond agent-browser's current scope.

### 7.3.2 Test Success Rate Summary

#### Table 7.5 — Overall Test Results Summary

| Test Category | Total Tests | Passed | Failed | Pass Rate |
|---|---|---|---|---|
| Backend Unit Tests | 12 | 12 | 0 | 100% |
| Frontend / E2E Tests | 8 | 8 | 0 | 100% |
| AI Agent Tests | 10 | 9 | 1 | 90% |
| **Total** | **30** | **29** | **1** | **96.7%** |

[DIAGRAM: Fig 7.3 — Pie chart showing overall test pass/fail distribution]

The single failure (TC-AI-08) was a known limitation related to iframe handling in the current version of agent-browser. This is documented as a future enhancement item.
