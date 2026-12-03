# LimFlow

LimFlow is a full-stack agile project management platform for running software projects with **Kanban** and **Scrum** workflows. It combines projects, boards, tasks, subtasks, comments, sprint lifecycles, and project-level Role-Based Access Control (RBAC) with **Google Gemini AI** assistance for requirements, scope definition, task breakdown, and priority recommendations.

---

## Features

- **JWT Authentication:** Email and password registration/login using `bcrypt` hashing and 7-day JWT access tokens.
- **Role-Based Access Control (RBAC):** Project-scoped membership with three roles enforced by middleware and service-layer ownership checks:
  - **Project Manager (`PROJECT_MANAGER`):** Full project CRUD, member management, sprint management, any task/subtask/comment management, and AI suggestion review/application.
  - **Team Lead (`TEAM_LEAD`):** Manage sprints, move or delete any task, manage any subtask, and generate/view AI suggestions.
  - **Team Member (`TEAM_MEMBER`):** Create and edit tasks, move only assigned tasks, delete only tasks they created, manage subtasks on assigned tasks, and post/delete their own comments.
- **Auto-Provisioned Boards:**
  - **Scrum:** `Backlog` -> `Todo` -> `In Progress` -> `Review` -> `Done`
  - **Kanban:** `Todo` -> `In Progress` -> `Review` -> `Done`
- **Server-Side Workflow State Machines:**
  - **Tasks:** Enforces valid column/status transitions (`BACKLOG -> TODO`, `TODO -> IN_PROGRESS`, `IN_PROGRESS -> IN_REVIEW | TODO`, `IN_REVIEW -> DONE | IN_PROGRESS`; `DONE` is terminal).
  - **Sprints (Scrum only):** Enforces `PLANNED -> ACTIVE -> COMPLETED`, allows only one active sprint per project, and moves unfinished tasks to `Backlog` when completing with `moveIncompleteTasks: true`.
  - **AI Suggestions:** Enforces `PENDING -> APPROVED | REJECTED` and `APPROVED -> APPLIED` inside a row-locked (`SELECT ... FOR UPDATE`) transaction to prevent duplicate application.
- **Task Collaboration:** Ordered subtasks with completion tracking and reordering, plus chronological task comments.
- **AI Planning Assistant (Google Gemini):** Generates structured JSON suggestions (`REQUIREMENTS`, `SCOPE`, `TASK_BREAKDOWN`, `PRIORITY`) validated against Zod schemas on both input and output, with a human review-before-apply workflow.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Backend** | Node.js, Express 5 (`^5.2.1`), Zod (`^4.4.3`) |
| **Database & ORM** | PostgreSQL, Prisma (`^6.19.3`) |
| **Authentication** | `jsonwebtoken` (`^9.0.3`), `bcrypt` (`^6.0.0`) |
| **AI Integration** | Google Gemini (`@google/genai` `^2.10.0`, default `gemini-2.5-flash`) |
| **Frontend** | React 19 (`^19.2.7`), Vite 5 (`^5.4.11`), React Router 7 (`^7.18.1`) |
| **Frontend HTTP & UI** | Axios (`^1.18.1`), Lucide React (`^1.23.0`), custom CSS design tokens |

---

## Architecture & Project Structure

The backend follows a layered monolith pattern:

```text
Route -> Controller -> Service -> Repository -> Prisma -> PostgreSQL
```

```text
limflow/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       # PostgreSQL models & enums
│   ├── src/
│   │   ├── config/             # Environment loader & Prisma client
│   │   ├── enums/              # Frozen domain constants
│   │   ├── middleware/         # JWT auth, RBAC, Zod validation, error handling
│   │   ├── modules/            # auth, project, board, task, subtask, comment, sprint, ai
│   │   ├── services/           # Google Gemini wrapper
│   │   ├── stateMachines/      # Task, sprint, and AI suggestion transitions
│   │   └── utils/              # JWT, bcrypt, AppError, response helpers, prompt safety
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/         # Navbar, TaskModal, CreateTaskModal, SprintManager, AIAssistant
    │   ├── constants/          # Board action constants
    │   ├── pages/              # Login, Register, Dashboard, ProjectView
    │   ├── services/           # Axios client with JWT & 401 interceptors
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

### Data Model

```mermaid
erDiagram
    User ||--o{ Project : creates
    User ||--o{ ProjectMember : joins
    Project ||--o{ ProjectMember : has
    Project ||--o| Board : has
    Board ||--o{ Column : contains
    Column ||--o{ Task : contains
    User ||--o{ Task : "assigned to"
    User ||--o{ Task : creates
    Sprint ||--o{ Task : contains
    Task ||--o{ Subtask : has
    Task ||--o{ Comment : has
    User ||--o{ Comment : authors
    Project ||--o{ Sprint : has
    Project ||--o{ AISuggestion : has
    User ||--o{ AISuggestion : creates
```

### Task Lifecycle

```mermaid
stateDiagram-v2
    [*] --> BACKLOG : SCRUM task created
    [*] --> TODO : KANBAN task created
    BACKLOG --> TODO
    TODO --> IN_PROGRESS
    IN_PROGRESS --> IN_REVIEW
    IN_PROGRESS --> TODO
    IN_REVIEW --> DONE
    IN_REVIEW --> IN_PROGRESS
    DONE --> [*]
```

---

## API Overview

All endpoints are served under `/api` (health check at `GET /api/health`):

| Area | Endpoints |
| --- | --- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Projects** | `POST /api/projects`, `GET /api/projects`, `GET/PATCH/DELETE /api/projects/:projectId` |
| **Members** | `POST /api/projects/:projectId/members`, `DELETE /api/projects/:projectId/members/:userId` |
| **Board** | `GET /api/projects/:projectId/board` |
| **Tasks** | `POST/GET /api/projects/:projectId/tasks`, `GET/PATCH/DELETE /api/projects/:projectId/tasks/:taskId`, `PATCH /api/projects/:projectId/tasks/:taskId/move` |
| **Subtasks** | `GET/POST /api/projects/:projectId/tasks/:taskId/subtasks`, `PATCH/DELETE /api/projects/:projectId/tasks/:taskId/subtasks/:subtaskId`, `PATCH .../reorder` |
| **Comments** | `GET/POST /api/projects/:projectId/tasks/:taskId/comments`, `DELETE /api/projects/:projectId/tasks/:taskId/comments/:commentId` |
| **Sprints** | `POST/GET /api/projects/:projectId/sprints`, `GET/PATCH/DELETE /api/projects/:projectId/sprints/:sprintId`, `PATCH .../start`, `PATCH .../complete` |
| **AI Assistant** | `POST /api/projects/:projectId/ai/generate`, `GET /api/projects/:projectId/ai/suggestions`, `PATCH .../review`, `POST .../apply` |

---

## Getting Started

### Prerequisites

- Node.js & npm
- PostgreSQL database
- Google Gemini API key (or set `MOCK_GEMINI=true` in `backend/.env` for local testing without an API key)

### 1. Clone the Repository

```bash
git clone https://github.com/laksh1t/limflow.git
cd limflow
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create `.env` from `.env.example` and configure `PORT`, `DATABASE_URL`, `JWT_SECRET`, and `GEMINI_API_KEY`:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Generate the Prisma client, push the schema to PostgreSQL, and start the server:

```bash
npx prisma generate
npx prisma db push
node server.js
```

> For development auto-reload, run `npx nodemon server.js`.

### 3. Setup Frontend

```bash
cd ../frontend
npm install
npm run dev
```

- **Backend API:** `http://localhost:3000` (health check: `GET http://localhost:3000/api/health`)
- **Frontend App:** `http://localhost:5173` (Vite proxies `/api` requests to `http://localhost:3000`)
