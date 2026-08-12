# 20. Reverse Engineering Roadmap

If you want to truly understand this codebase, don't just read it. Read it in a specific order.

## Day 1: The Foundation
1. Read `package.json` at the root, then in frontend and backend. Understand how the app starts.
2. Read `backend/src/server.ts` and `app.ts`. See how the Express app is born.
3. Read `backend/src/config/env.ts`. See how we strictly validate environment variables using Zod before the app even boots.

## Day 2: The Data Layer
1. Open `backend/src/models/`. Look at how the MongoDB collections are shaped. Notice the relationships (ObjectId refs).
2. Open `backend/src/repositories/`. See how we isolated the ugly Mongoose syntax from the rest of the app.

## Day 3: The Request Pipeline
1. Pick one route: e.g., `POST /api/projects`.
2. Follow it from `routes/project.routes.ts` -> `validate()` middleware -> `ProjectController.create` -> `ProjectService.create` -> `ProjectRepository.create`.
3. Read `backend/src/middleware/errorHandler.ts` to see what happens if that process fails.

## Day 4: Authentication
1. Read `backend/src/controllers/auth.controller.ts` (Login).
2. Look at how the two tokens are generated and sent (one in JSON, one in a cookie).
3. Switch to the frontend: Read `frontend/src/context/AuthContext.tsx`. See how the frontend holds the user state.
4. The most complex file: Read `frontend/src/api/axios.instance.ts`. Understand how the interceptor catches a 401 and refreshes the token automatically.

## Day 5: Frontend State
1. Read `frontend/src/features/projects/hooks/useProjects.ts`. See how simple it is to fetch data with TanStack query.
2. Read `frontend/src/features/projects/components/ProjectForm.tsx`. See how React Hook Form and Zod work together to manage form state without a single `useState`.

## Day 6: Build a feature
Following `16-how-to-add-a-feature.md`, try adding a new "Comments" feature yourself. If you can do this, you understand the architecture.
