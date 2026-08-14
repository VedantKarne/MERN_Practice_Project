# 26. System Architecture Mindmap

A complete visual reference for the entire TaskFlow system — from the database layer to the browser, including the AI microservice.

---

## Full System Architecture Mindmap

```mermaid
graph TD
    %% Define styles
    classDef frontend fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:white;
    classDef backend fill:#10b981,stroke:#047857,stroke-width:2px,color:white;
    classDef ai fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:white;
    classDef database fill:#6366f1,stroke:#4338ca,stroke-width:2px,color:white;
    classDef external fill:#6b7280,stroke:#374151,stroke-width:2px,color:white;

    subgraph "Frontend Layer (React + Vite + TypeScript)"
        Browser["User Browser"]
        
        subgraph "React Application"
            Pages["Pages & Layouts<br/>(Dashboard, Project, Auth)"]
            Hooks["Feature Hooks<br/>(useTasks, useProjects, useAIPriorityHeap)"]
            UI["UI Components<br/>(TaskBoard, TaskCard, Modal)"]
            State["State Management<br/>(TanStack Query, AuthContext)"]
            Axios["Axios API Client<br/>(Interceptors, JWT Auth)"]
            
            Browser --> Pages
            Pages --> UI
            UI --> Hooks
            Hooks --> State
            State --> Axios
        end
    end

    subgraph "Backend Layer (Node.js + Express)"
        Gateway["Express API Gateway & Router"]
        Middleware["Middleware<br/>(authenticate, validate)"]
        Controllers["Controllers<br/>(auth, project, task)"]
        Services["Service Layer<br/>(Business Logic, task.service, ai.service)"]
        Repositories["Repository Layer<br/>(Mongoose Operations)"]
        
        Axios -- "HTTP Requests (JWT)" --> Gateway
        Gateway --> Middleware
        Middleware --> Controllers
        Controllers --> Services
        Services --> Repositories
    end

    subgraph "AI Microservice (Python + FastAPI)"
        FastAPI["FastAPI App<br/>(port 8000)"]
        Classifier["Classifier Service<br/>(scorer logic)"]
        Schemas["Pydantic Schemas<br/>(validation)"]
        
        Services -- "POST /ai/classify-priority" --> FastAPI
        FastAPI --> Schemas
        Schemas --> Classifier
    end

    subgraph "Database Layer (MongoDB Atlas)"
        Mongoose["Mongoose Models"]
        Collections[("Collections<br/>(users, projects, tasks)")]
        
        Repositories --> Mongoose
        Mongoose --> Collections
    end

    subgraph "External Services"
        Groq["Groq API<br/>(LLaMA 3.3 70B)"]
        
        Classifier -- "LLM Inference" --> Groq
    end

    %% Apply styles
    class Browser,Pages,Hooks,UI,State,Axios frontend;
    class Gateway,Middleware,Controllers,Services,Repositories backend;
    class FastAPI,Classifier,Schemas ai;
    class Mongoose,Collections database;
    class Groq external;
```

---

## Full Request-Response Sequence (Task Creation)

```mermaid
sequenceDiagram
    participant Browser
    participant Vite as React Vite App
    participant Node as Node.js :5000
    participant Mongo as MongoDB Atlas
    participant FastAPI as FastAPI :8000
    participant Groq as Groq Cloud API

    Browser->>Vite: Click "Create Task"
    Vite->>Node: POST /api/projects/:id/tasks + JWT Bearer Token
    Node->>Node: authenticate.ts verifies JWT
    Node->>Node: validate.ts checks Zod schema
    Node->>FastAPI: POST /ai/classify-priority { title, desc }
    FastAPI->>Groq: Chat completion request
    Groq-->>FastAPI: { priority, confidence }
    FastAPI-->>Node: { priority, confidence, ai_score }
    Node->>Mongo: Task.create({ ...data, aiScore })
    Mongo-->>Node: Saved Task document
    Node-->>Vite: 201 { task, aiScore, aiPriority, aiReasoning }
    Vite->>Vite: aiHeap.push(task._id, aiScore)
    Vite->>Vite: TaskBoard re-sorts columns
    Vite-->>Browser: Board auto-updates with task at correct rank
```

---

## Port Map (Development)

| Service | Port | Start Command |
|---|---|---|
| React (Vite) | 5173 | `npm run dev --prefix frontend` |
| Node.js (Express) | 5000 | `npm run dev --prefix backend` |
| Python (FastAPI) | 8000 | `npm run dev --prefix ai-service` |
| MongoDB | Atlas (Cloud) | Auto-connected on server start |

---

## Technology Mapping (Concepts across the Stack)

| Concept | Node.js | Python FastAPI |
|---|---|---|
| App framework | Express | FastAPI |
| Schema validation | Zod | Pydantic |
| Environment loading | dotenv + env.ts | python-dotenv |
| Routing | Express Router | APIRouter |
| HTTP client (internal) | native `fetch` | httpx |
| Types | TypeScript interfaces | Pydantic BaseModel |
| Entry point | server.ts | main.py |
