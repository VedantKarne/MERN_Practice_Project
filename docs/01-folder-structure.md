# 01. Folder Structure

Understanding the folder structure is half the battle when navigating a new codebase. 
TaskFlow is organized into a monorepo structure with two main directories: `frontend` and `backend`.

## Root Structure

```text
/MERN_Project
├── backend/            # The Node.js/Express API (CRUD, Auth, API Gateway)
├── frontend/           # The React UI (Vite + TypeScript)
├── ai-service/         # The Python/FastAPI AI Microservice
├── docs/               # You are here!
├── package.json        # Root package.json (runs all three services concurrently)
└── README.md           # Entry point for developers
```

---

## Backend (`/backend`)

The backend follows a **Layered Architecture** (sometimes called Onion Architecture). We separate the web layer (Express) from the business logic layer and the database layer.

```text
backend/
├── src/
│   ├── app.ts                 # Express app configuration & middleware pipeline
│   ├── server.ts              # Entry point: Connects to DB and starts listening
│   │
│   ├── config/                # Environment variables and DB connection logic
│   ├── constants/             # Enums, error codes, HTTP status codes
│   ├── lib/                   # Wrappers for external libraries (e.g., bcrypt)
│   ├── utils/                 # Pure helper functions (AppError, jwt, logger)
│   ├── types/                 # Global TypeScript declarations
│   │
│   ├── models/                # Mongoose schemas (The Data layer)
│   ├── repositories/          # DB access logic (Isolates Mongoose from Services)
│   ├── services/              # Business logic (The core of the app)
│   ├── controllers/           # HTTP layer (Extracts req body, calls service, sends res)
│   ├── validators/            # Zod schemas for request validation
│   ├── routes/                # Express routers (Maps URLs to Controllers)
│   │
│   ├── middleware/            # Express middleware (Auth, Error handling, Logging)
│   │
│   └── __tests__/             # Unit and integration tests
```

### Why this structure?
If we decided to swap MongoDB for PostgreSQL tomorrow, we would only need to change the `models/` and `repositories/` folders. The `controllers/` and `services/` would remain completely untouched. This is the power of separation of concerns.

---

## Frontend (`/frontend`)

The frontend follows a **Feature-Sliced Design**. Instead of grouping files by their type (e.g., putting all components in one folder, all hooks in another), we group them by the business feature they belong to.

```text
frontend/
├── src/
│   ├── main.tsx               # React entry point
│   ├── App.tsx                # Root component (Providers, Router)
│   ├── index.css              # Global styles & Tailwind config
│   │
│   ├── api/                   # Axios instances and API route definitions
│   ├── constants/             # Routes, Query Keys
│   ├── context/               # Global state (AuthContext)
│   ├── lib/                   # Third-party library configs (TanStack Query)
│   ├── types/                 # TypeScript interfaces (matching backend models)
│   ├── utils/                 # Helper functions (date formatting, cn)
│   │
│   ├── components/            # Shared, reusable UI (Buttons, Inputs, Modals)
│   │   ├── ui/                # Dumb/Presentational components
│   │   └── Navbar.tsx         # Layout components
│   │
│   ├── layouts/               # Page wrappers (AppLayout, AuthLayout)
│   ├── pages/                 # Top-level route components (DashboardPage)
│   ├── routes/                # Router configuration (Protected/Public guards)
│   │
│   └── features/              # FEATURE-SLICED MODULES
│       ├── auth/              # Everything related to Authentication
│       │   ├── components/    # (LoginForm, RegisterForm)
│       │   └── hooks/         # (useLogin, useRegister)
│       ├── projects/          # Everything related to Projects
│       ├── tasks/             # Everything related to Tasks
│       │   ├── components/    # (TaskBoard, TaskCard, TaskForm)
│       │   └── hooks/         # (useTasks, useCreateTask, useAIPriorityHeap)
│       └── users/             # Everything related to Users
```

### Why this structure?
As an application grows, having a folder with 50 `hooks` and 100 `components` becomes unmanageable. By slicing by feature, if you need to fix a bug in the Task creation form, you know exactly where to look: `features/tasks/`.

---

## AI Service (`/ai-service`)

The AI service is a **standalone Python/FastAPI application**. It runs independently on port 8000 and is called internally by the Node.js backend. The frontend never talks to it directly.

```text
ai-service/
├── main.py                  # FastAPI app entry point (equivalent of app.ts + server.ts)
├── .env                     # GROQ_API_KEY and service config
├── requirements.txt         # Python dependencies (pip install -r requirements.txt)
├── package.json             # npm wrapper to run uvicorn via npm run dev
├── venv/                    # Python virtual environment (do NOT commit to git)
│
├── routes/
│   └── tasks.py             # FastAPI router (equivalent of Express task.routes.ts)
│
├── services/
│   └── classifier.py        # ML business logic: calls Groq API, computes ai_score
│
└── schemas/
    └── task_schemas.py      # Pydantic models (equivalent of Zod validators in Node)
```

### Why this structure?
Separating the AI logic allows us to use the Python ecosystem (LangChain, Pandas, Scikit-learn) for heavy data lifting without bloating our Node.js backend performance.
