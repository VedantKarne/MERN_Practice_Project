# 05. Request-Response Lifecycle

What exactly happens when a user clicks "Create Project" in the browser? 
Here is the step-by-step journey of that request through the entire MERN stack.

## The Frontend Journey

1. **User Action**: The user fills out the `ProjectForm` and clicks submit.
2. **Component Level**: React Hook Form validates the input against the Zod schema (`projectSchema`). If valid, it triggers the `onSubmit` function.
3. **Hook Level**: The component calls the `createProject(data)` mutation provided by the `useCreateProject` TanStack Query hook.
4. **API Layer**: The hook calls `projectApi.createProject(data)`.
5. **Axios Interceptor**: Before the HTTP POST request leaves the browser, the Axios request interceptor attaches the user's JWT Access Token to the headers: `Authorization: Bearer eyJhb...`
6. **The Network**: The browser sends an `HTTP POST /api/projects` request to the backend server.

---

## The Backend Journey

7. **Express Entry**: The request hits the Node.js server (`server.ts` -> `app.ts`).
8. **Global Middleware**: The request passes through global middleware: `helmet` (adds security headers), `cors` (checks origin), `express.json()` (parses the JSON body), and `requestLogger` (logs the request).
9. **Router**: Express routes the request to the `/api/projects` router (`routes/index.ts` -> `routes/project.routes.ts`).
10. **Auth Middleware**: The route dictates this is a protected endpoint. The `authenticate` middleware intercepts the request. It extracts the JWT from the header, verifies the signature, finds the user in the database, and attaches the user object to `req.user`. It then calls `next()`.
11. **Validation Middleware**: The route applies `validate(projectSchemas.create)`. This middleware uses Zod to ensure the request body perfectly matches the expected types (e.g., name is a string, color is a hex code). If invalid, it immediately returns a 422 error. Otherwise, it calls `next()`.
12. **Controller**: The request finally reaches `ProjectController.create`. The controller extracts the validated body and the user ID (`req.user.id`).
13. **Service**: The controller passes this pure data to `ProjectService.create(userId, payload)`.
14. **Repository**: The service applies any business logic, then calls `ProjectRepository.create(data)`.
15. **Database**: The repository executes `Project.create()` which sends a command to MongoDB via Mongoose. MongoDB saves the document and returns the newly created record.
16. **Response Unwinding**: The Repository returns the data to the Service. The Service returns it to the Controller.
17. **HTTP Response**: The Controller wraps the data in a standard success format and sends it back: `res.status(201).json({ success: true, data: { project } })`.

---

## The Return to Frontend

18. **The Network**: The JSON response travels back over HTTP to the browser.
19. **Axios**: The `projectApi` receives the response and returns the data.
20. **Hook Level (TanStack Query)**: The `useCreateProject` mutation is marked as `success`. Its `onSuccess` callback fires, which invalidates the `queryKeys.projects.all()` cache.
21. **Background Refetch**: Because the cache was invalidated, TanStack Query automatically triggers a background GET request to fetch the updated list of projects.
22. **Component Level**: The modal closes, and the UI re-renders to display the newly created project in the list.
