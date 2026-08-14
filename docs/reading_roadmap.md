# Reading Roadmap

This document serves as your guide to reverse-engineer this project step-by-step. It maps each documentation file to the corresponding code files and folders in the codebase.

```
                  +--------------------------------+
                  |  00-big-picture.md             |
                  |  (Start Here - Overview)       |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  01-folder-structure.md        |
                  |  (Where everything lives)      |
                  +--------------------------------+
                                  |
         +------------------------+------------------------+
         |                                                 |
         v                                                 v
+-----------------------------+                  +-----------------------------+
| BACKEND TRACK               |                  | FRONTEND TRACK              |
|                             |                  |                             |
| 1. 04-backend-architecture  |                  | 1. 03-frontend-architecture |
|    -> backend/src/          |                  |    -> frontend/src/         |
|                             |                  |                             |
| 2. 09-express-flow          |                  | 2. 12-api-layer             |
|    -> backend/src/app.ts    |                  |    -> frontend/src/api/     |
|    -> backend/src/server.ts |                  |                             |
|                             |                  | 3. 13-state-management      |
| 3. 11-middleware            |                  |    -> frontend/src/context/ |
|    -> backend/src/middleware|                  |    -> frontend/src/lib/     |
|                             |                  |                             |
| 4. 10-mongodb-flow          |                  | 4. 08-react-flow            |
|    -> backend/src/models/   |                  |    -> frontend/src/features/|
|    -> backend/src/repos/    |                  |    -> frontend/src/pages/   |
+-----------------------------+                  +-----------------------------+
         |                                                 |
         +------------------------+------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  05-request-response-lifecycle |
                  |  06-authentication-flow        |
                  |  07-authorization-flow         |
                  |  (Deep integration concepts)   |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  15-feature-walkthrough        |
                  |  16-how-to-add-a-feature       |
                  |  (Practical Application)       |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  24-ai-microservice-architecture|
                  |  (Advanced: Python Polyglot)   |
                  +--------------------------------+


---

## Step-by-Step Mapping

### Step 1: The Big Picture & Structure
* **Read First**: [00-big-picture.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/00-big-picture.md) & [01-folder-structure.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/01-folder-structure.md)
* **Code to Inspect**:
  * [README.md](file:///Users/ADMIN/Desktop/MERN_Project/README.md) - Project metadata.
  * [package.json](file:///Users/ADMIN/Desktop/MERN_Project/package.json) - Root workspace configuration.

---

### Step 2: The Backend Foundation
* **Read First**: [04-backend-architecture.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/04-backend-architecture.md) & [09-express-flow.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/09-express-flow.md)
* **Code to Inspect**:
  * [backend/src/server.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/server.ts) - Application entry point.
  * [backend/src/app.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/app.ts) - Express app configuration.
  * [backend/src/config/env.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/config/env.ts) - Environment variable validation with Zod.

---

### Step 3: Backend Database & Business Logic
* **Read First**: [10-mongodb-flow.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/10-mongodb-flow.md)
* **Code to Inspect**:
  * **Schemas**: Check [backend/src/models/User.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/models/User.ts) and [backend/src/models/Project.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/models/Project.ts).
  * **Repositories**: Look at [backend/src/repositories/user.repository.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/repositories/user.repository.ts) to see isolated query logic.
  * **Services**: Inspect [backend/src/services/project.service.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/services/project.service.ts) to see how permissions and business rules are handled.

---

### Step 4: Express Middleware & Routing Pipeline
* **Read First**: [11-middleware.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/11-middleware.md) & [14-error-handling.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/14-error-handling.md)
* **Code to Inspect**:
  * [backend/src/middleware/errorHandler.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/middleware/errorHandler.ts) - Centralized error formatting.
  * [backend/src/middleware/validate.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/middleware/validate.ts) - Schema validation using Zod.
  * [backend/src/routes/project.routes.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/routes/project.routes.ts) - Route pipeline mapping.

---

### Step 5: Authentication & Authorization Flow
* **Read First**: [06-authentication-flow.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/06-authentication-flow.md) & [07-authorization-flow.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/07-authorization-flow.md)
* **Code to Inspect**:
  * [backend/src/middleware/authenticate.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/middleware/authenticate.ts) - JWT extractor.
  * [backend/src/services/auth.service.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/services/auth.service.ts) - Access and refresh token generation, verification, and revocation.

---

### Step 6: Frontend Architecture & API Integration
* **Read First**: [03-frontend-architecture.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/03-frontend-architecture.md) & [12-api-layer.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/12-api-layer.md)
* **Code to Inspect**:
  * [frontend/src/api/axios.instance.ts](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/api/axios.instance.ts) - Request headers and automatic 401 token refresh queue.
  * [frontend/src/api/project.api.ts](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/api/project.api.ts) - Frontend endpoints declarations.

---

### Step 7: Frontend State & React Rendering
* **Read First**: [13-state-management.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/13-state-management.md) & [08-react-flow.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/08-react-flow.md)
* **Code to Inspect**:
  * **Global Session State**: [frontend/src/context/AuthContext.tsx](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/context/AuthContext.tsx).
  * **Server State**: [frontend/src/features/projects/hooks/useProjects.ts](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/features/projects/hooks/useProjects.ts).
  * **Forms**: Look at [frontend/src/features/auth/components/LoginForm.tsx](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/features/auth/components/LoginForm.tsx) for React Hook Form + Zod.
  * **Routing**: Inspect [frontend/src/routes/AppRouter.tsx](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/routes/AppRouter.tsx) and [frontend/src/routes/ProtectedRoute.tsx](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/routes/ProtectedRoute.tsx).

---

### Step 8: End-to-End Tracing & Practice
* **Read First**: [15-feature-walkthrough.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/15-feature-walkthrough.md) & [16-how-to-add-a-feature.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/16-how-to-add-a-feature.md)
* **Code to Inspect**:
  * [frontend/src/pages/ProjectDetailPage.tsx](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/pages/ProjectDetailPage.tsx)
  * [frontend/src/features/tasks/components/TaskBoard.tsx](file:///Users/ADMIN/Desktop/MERN_Project/frontend/src/features/tasks/components/TaskBoard.tsx)

---

### Step 9: Polyglot Microservices (Advanced AI)
* **Read First**: [24-ai-microservice-architecture.md](file:///Users/ADMIN/Desktop/MERN_Project/docs/24-ai-microservice-architecture.md)
* **Code to Inspect**:
  * **Node.js Client**: [backend/src/services/ai.service.ts](file:///Users/ADMIN/Desktop/MERN_Project/backend/src/services/ai.service.ts) - Shows how graceful degradation is implemented.
  * **FastAPI Server**: [ai-service/main.py](file:///Users/ADMIN/Desktop/MERN_Project/ai-service/main.py) and [ai-service/routes/tasks.py](file:///Users/ADMIN/Desktop/MERN_Project/ai-service/routes/tasks.py).
  * **ML Logic**: [ai-service/services/classifier.py](file:///Users/ADMIN/Desktop/MERN_Project/ai-service/services/classifier.py).
