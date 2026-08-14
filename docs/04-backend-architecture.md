# 04. Backend Architecture

The backend is a Node.js REST API built with Express and TypeScript, using MongoDB for data storage. It is structured to handle scale and complexity cleanly.

## The Layered Architecture (Controller-Service-Repository)

The most important concept in this backend is the strict separation of concerns into distinct layers. Request data flows down through the layers, and responses flow back up.

### 1. Route Layer (`/routes`)
**Responsibility:** Maps HTTP verbs and URL paths to specific controllers. Applies route-level middleware (like authentication checks).
**Rule:** No business logic here.

### 2. Controller Layer (`/controllers`)
**Responsibility:** The HTTP translation layer.
- Receives the Express `req` and `res` objects.
- Extracts parameters from `req.body`, `req.params`, or `req.user`.
- Passes this pure data to the Service Layer.
- Takes the result from the Service Layer and sends it back to the client via `res.json()`.
**Rule:** Controllers should contain almost zero logic. They are just traffic cops.

### 3. Service Layer (`/services`)
**Responsibility:** The core Business Logic.
- Handles validations, permission checks, and complex orchestrations.
- E.g., "To assign a user to a task, first verify the user is a member of the project, then verify the task exists, then update the task."
**Rule:** Services know *nothing* about HTTP (no `req` or `res`). They throw standard JavaScript Errors (`AppError`) if something goes wrong.

### 4. Repository Layer (`/repositories`)
**Responsibility:** The Data Access logic.
- Directly interacts with Mongoose models.
- Contains all the `.find()`, `.aggregate()`, `.save()` calls.
**Rule:** Repositories only talk to the database. They do not check permissions or enforce business rules.

---

## Why go to all this trouble?

Why not just put the `await Task.findOne()` directly inside the Express route?

1. **Testability**: You can test the `TaskService` by passing it a mock `TaskRepository`. You don't need a real MongoDB connection or a fake HTTP request to test your business logic.
2. **Reusability**: If you add a WebSockets server or a CLI tool later, they can call `TaskService.createTask()` directly without needing an Express `req` object.
3. **Refactoring**: If you migrate from MongoDB to PostgreSQL, you only rewrite the Repository layer. The Controllers and Services remain identical.

---

## Error Handling

We use a custom `AppError` class that extends the standard JS `Error`. It attaches a `statusCode` and an `errorCode` to the error object.

When a Service throws an `AppError`, it bubbles up to the Controller. Because we wrap every controller in our `asyncHandler` utility, any thrown error is automatically passed to Express's `next(error)`.

Finally, the centralized `errorHandler` middleware catches the error, formats it cleanly into a JSON response, logs it, and sends it to the user. This ensures the client *always* receives errors in the exact same format.

---

## The AI Microservice Extension

While Node.js is incredibly fast and perfect for CRUD operations and I/O, it is not the standard ecosystem for Machine Learning. 

To bridge this gap, this backend utilizes a **Polyglot Microservice Architecture**. 
When the Service layer needs to perform specialized AI operations (like auto-suggesting a task's priority), it makes an internal HTTP call to a separate **Python FastAPI Service** (`ai-service/`). 

This keeps the Node.js backend lightweight and focused on business logic, while offloading heavy ML processing to the language built for it. See `docs/24-ai-microservice-architecture.md` for a deep dive into how this is implemented securely.
