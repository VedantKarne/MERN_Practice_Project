# 16. How to Add a Feature

Want to add a new feature, like "Comments" on a task? Follow these steps from the database up to the UI.

## Step 1: The Database Model (Backend)
1. Create `backend/src/models/Comment.ts` defining the Mongoose schema (referencing the Task and User).

## Step 2: The Repository (Backend)
1. Create `backend/src/repositories/comment.repository.ts`.
2. Add methods like `create`, `findByTaskId`, `delete`.

## Step 3: The Validation Schema (Backend)
1. Create `backend/src/validators/comment.schemas.ts`.
2. Define a Zod schema requiring `text` and `taskId`.

## Step 4: The Service (Backend)
1. Create `backend/src/services/comment.service.ts`.
2. Write the business logic (e.g., ensure the user is a member of the project before they can comment on its tasks).

## Step 5: The Controller & Route (Backend)
1. Create `backend/src/controllers/comment.controller.ts`.
2. Create `backend/src/routes/comment.routes.ts`.
3. Wire the route into `routes/index.ts` (e.g., `app.use('/tasks/:taskId/comments', commentRoutes)`).

## Step 6: Types & API Layer (Frontend)
1. Define the `Comment` interface in `frontend/src/types/comment.types.ts`.
2. Add API calls to `frontend/src/api/comment.api.ts`.

## Step 7: React Query Hooks (Frontend)
1. Create `frontend/src/features/comments/hooks/useComments.ts` (for fetching).
2. Create `frontend/src/features/comments/hooks/useAddComment.ts` (for creating).

## Step 8: The UI Components (Frontend)
1. Build `CommentList.tsx` and `CommentForm.tsx` in `frontend/src/features/comments/components/`.
2. Integrate them into the `TaskForm` or a new `TaskDetail` modal.
