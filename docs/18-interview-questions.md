# 18. MERN Interview Questions (Based on this codebase)

If you understand this codebase, you can answer these common senior-level interview questions.

### 1. "How do you secure a MERN stack application?"
**Answer based on TaskFlow:**
- We don't store JWTs in `localStorage` to prevent XSS attacks.
- We use a dual-token system: a short-lived Access Token in memory, and a long-lived Refresh Token in a Secure, HTTP-Only cookie.
- We use `bcrypt` to hash passwords before storing them.
- We use Helmet to set secure HTTP headers.
- We validate all incoming data against strict Zod schemas before it hits our business logic.

### 2. "Explain the difference between a Controller and a Service."
**Answer based on TaskFlow:**
- A Controller handles the HTTP transport layer. It extracts data from the Express request (`req.body`, `req.params`) and sends the Express response (`res.json`). It should have no business logic.
- A Service handles the core business rules. It doesn't know about HTTP. If you need to check if a user has admin rights to delete a project, that logic goes in the Service.

### 3. "Why use TanStack Query instead of Redux for fetching data?"
**Answer based on TaskFlow:**
- Redux is a global client state manager. Using it for server data requires writing complex thunks, actions, and reducers to handle loading and error states.
- TanStack Query is specifically designed for asynchronous server state. It handles caching, background refetching (stale-while-revalidate), retries, and gives us `isLoading` flags out of the box with zero boilerplate.

### 4. "How do you handle errors in Express?"
**Answer based on TaskFlow:**
- We wrap asynchronous route handlers in a custom `asyncHandler` utility. This automatically catches any rejected promises and passes them to `next()`.
- We use a centralized error handling middleware at the bottom of the Express stack to format the error into a consistent JSON response.
- We use a custom `AppError` class so services can throw errors with specific HTTP status codes.

### 5. "Why use Mongoose instead of the native MongoDB driver?"
**Answer based on TaskFlow:**
- Mongoose provides a schema validation layer at the application level.
- It allows us to define relationships easily (e.g., populating a `project.members.user` reference).
- It provides helpful hooks (middleware) for executing logic before saving or deleting documents.
