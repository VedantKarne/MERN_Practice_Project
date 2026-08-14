# 25. AI Priority Scoring & Heap-Based Task Ranking

This document explains the complete implementation of the **AI Priority Scoring System** — one of the most advanced features in TaskFlow. It combines a Python/LLM AI service, a Node.js backend that stores scores in MongoDB, and a client-side data structure in React to produce a live auto-ranked Kanban board.

---

## The Problem

A standard Kanban board shows tasks in the order they were created. In a real project, a task titled *"App completely down"* created at 9AM might appear *below* a task titled *"Review README"* created at 8AM simply because of when it was added. This is dangerous.

We want: **the most critical tasks always float to the top of each column, automatically.**

---

## The Solution: AI Score + Max-Heap

Every time a task is created:
1. Its title and description are sent to the **FastAPI AI Microservice**.
2. The LLM (Groq/Llama-3.3-70b) classifies the urgency as `low`, `medium`, `high`, or `urgent`.
3. An **`ai_score`** (integer 0–100) is computed and stored on the task document in MongoDB.
4. The React frontend maintains a client-side **max-heap** (priority queue) keyed by `taskId → aiScore`.
5. The `TaskBoard` reads the heap and renders tasks using a **two-tier sorting algorithm**:
   - **Tier 1:** Tasks are grouped by their manually assigned priority (`Urgent`, `High`, `Medium`, `Low`).
   - **Tier 2:** Within each group, tasks are ranked strictly by their `ai_score` (descending).

---

## The Scoring Formula

The `ai_score` is a composite of two signals:

```
ai_score = priority_base + round(confidence × 25)

Priority base:
  urgent  →  75
  high    →  50
  medium  →  25
  low     →   0

Confidence bonus:
  confidence is 0.0–1.0, multiplied by 25
  So a task with 99% confidence gets +24 extra points.
```

**Result:**
| Label | 0% conf | 50% conf | 99% conf |
|---|---|---|---|
| urgent | 75 | 87 | 99 |
| high | 50 | 62 | 74 |
| medium | 25 | 37 | 49 |
| low | 0 | 12 | 24 |

This ensures that a highly-confident `high` task (score 74) ranks **above** a low-confidence `urgent` task (score 75) only by a thin margin — the AI's confidence in its own classification is factored in.

---

## Data Flow (End-to-End)

```mermaid
sequenceDiagram
    participant User as User (Browser)
    participant React as React (Frontend)
    participant Node as Node.js (Backend)
    participant FastAPI as FastAPI (AI Service)
    participant LLM as Groq / Llama

    User->>React: Fills task form & submits
    React->>Node: POST /api/projects/:id/tasks
    Node->>FastAPI: POST /ai/classify-priority { title, description }
    FastAPI->>LLM: Prompt with task content
    LLM-->>FastAPI: { priority, confidence }
    FastAPI-->>Node: { priority, confidence, ai_score }
    Node->>Node: Save task + ai_score to MongoDB
    Node-->>React: { task, aiScore, aiPriority, aiReasoning }
    React->>React: aiHeap.push(task._id, aiScore)
    React->>React: TaskBoard re-renders, columns re-sort
    User->>User: Sees task at correct rank ✨
```

---

## Key Files and Their Roles

### Python (FastAPI)
- **`ai-service/services/classifier.py`**: Calls Groq, computes `ai_score`.
- **`ai-service/schemas/task_schemas.py`**: Pydantic model with `ai_score: int` field.

### Node.js (Express)
- **`backend/src/models/Task.ts`**: `aiScore: { type: Number, default: null }` field in Mongoose.
- **`backend/src/services/task.service.ts`**: `createTask(projectId, input, userId, aiScore?)` — accepts and saves the score.
- **`backend/src/controllers/task.controller.ts`**: Calls `aiService`, passes `ai_score` to `taskService`, returns all three AI fields in the response.

### React (Frontend)
- **`src/features/tasks/hooks/useAIPriorityHeap.ts`**: The custom hook. Holds `Map<taskId, aiScore>`. Exposes `push()`, `seed()`, and `sortByScore()`.
- **`src/features/tasks/components/TaskBoard.tsx`**: Calls `aiHeap.sortByScore()` per column before rendering.
- **`src/features/tasks/components/TaskCard.tsx`**: Displays a subtle `✨ 87` chip showing the raw score.
- **`src/pages/ProjectDetailPage.tsx`**: Instantiates the heap, seeds it from loaded tasks on mount, pushes new scores on task creation.

---

## The `useAIPriorityHeap` Hook

```typescript
// Usage
const aiHeap = useAIPriorityHeap();

// Seed from server data on load
useEffect(() => {
  if (tasks) aiHeap.seed(tasks);
}, [tasks]);

// Push a live score on task creation
aiHeap.push(task._id, 92);

// Sort any array of tasks by manual priority first, then AI score (descending)
const sorted = aiHeap.sortByScore(columnTasks);

// Get raw score for a single task
const score = aiHeap.getScore(task._id); // → 92 | null
```

**Why `Map` and not a proper binary heap?**
A binary heap gives `O(log n)` inserts but `O(n log n)` for a sorted output. Since we need a *sorted array* for rendering anyway, a `Map` + array sort achieves the same output in `O(n log n)` with far simpler code. For 10–500 tasks, this is imperceptible.

---

## Future Enhancements (Roadmap)
- **Phase 2**: Replace Groq API with a local HuggingFace zero-shot classification pipeline (offline, no API cost).
- **Phase 3**: Train a fine-tuned `XGBoost` classifier on exported TaskFlow task/priority data. Load via `joblib`. This gives a fully self-trained, deterministic ML model with no external API dependencies.
- **Persistent Re-ranking**: Expose a `POST /ai/re-rank-all` endpoint that bulk-scores all tasks in a project and updates the database (useful when the model is upgraded).
