# 24. Polyglot AI Microservice Architecture

As applications grow in complexity, a single monolithic backend (like our Node.js/Express server) might not be the best tool for every job. 

This codebase demonstrates a **Polyglot Microservice Architecture**, where we use the best language for the job:
- **Node.js (TypeScript)** for the main backend (fast, asynchronous I/O, perfect for CRUD, Auth, and websockets).
- **Python (FastAPI)** for a specialized AI/ML sidecar service (excellent ecosystem for machine learning, data science, and AI).

## The Architecture Flow

The React frontend **never** talks to the Python service directly. This is a critical security and architectural decision. The Node.js server acts as the "API Gateway" for the frontend, ensuring all authentication and rate-limiting is handled centrally.

```mermaid
sequenceDiagram
    participant React as React (Frontend)
    participant Node as Node.js (Main API)
    participant Python as FastAPI (AI Service)
    participant LLM as Groq / LLM

    React->>Node: POST /api/projects/:id/tasks (Create Task)
    
    rect rgb(20, 20, 30)
    Note over Node,Python: Internal Microservice Communication
    Node->>Python: POST /ai/classify-priority
    Python->>LLM: Prompt (Task Title/Desc)
    LLM-->>Python: JSON Response
    Python-->>Node: { priority, confidence }
    end
    
    Node->>Node: Save Task to MongoDB
    Node-->>React: 201 Created + AI Suggestion
```

## Core Principles Demonstrated

### 1. Separation of Concerns
The AI service (`ai-service/`) has its own dependencies (`requirements.txt`), its own entry point (`main.py`), and its own port (`8000`). It is completely unaware of MongoDB or user authentication. It simply takes text and returns predictions.

### 2. Graceful Degradation
What happens if the Python server crashes or the AI API goes down? **The app must still work.**

In `backend/src/services/ai.service.ts`, the internal call to the Python service is wrapped in a `try/catch` with a strict `timeout`. If it fails, Node.js logs a warning and returns a `null` AI suggestion. The task is still successfully created, and the user experiences no downtime.

### 3. Pydantic ↔ Zod Parity
In Node.js, we use `zod` to validate incoming JSON payloads. In Python FastAPI, we use `pydantic` (see `ai-service/schemas/task_schemas.py`). This guarantees that both services strongly validate the data passing between them, preventing silent failures.

## Future ML Expansions
This architecture allows any Python data science work to be instantly plugged into the MERN app. Future endpoints could include:
- `POST /ai/cluster-tasks`: Grouping similar tasks automatically.
- `POST /ai/predict-delay`: Using historical task completion times to predict project delays.
