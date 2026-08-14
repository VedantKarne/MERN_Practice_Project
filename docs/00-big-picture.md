# 00. The Big Picture

Welcome to TaskFlow! This document explains the high-level architecture of this application. If you are reverse-engineering this codebase to learn the MERN stack, start here.

## What is TaskFlow?

TaskFlow is a project and task management application. It allows users to:
1. Create an account and log in securely.
2. Create projects and invite other users.
3. Create tasks within projects, assign them to members, and move them across statuses (To Do, In Progress, Review, Done).
4. Update their profile information.

## The Polyglot Microservice Architecture

This application uses a decoupled client-server architecture with a **Polyglot Microservice** backend:

1. **The Primary Backend (Node.js + Express + MongoDB)**
   - Exposes a RESTful API over HTTP.
   - Manages business logic, authentication, and authorization.
   - Interacts with the MongoDB database using Mongoose (an ODM - Object Document Mapper).
   - Entirely stateless (except for refresh tokens stored in the DB).

2. **The AI Sidecar Service (Python + FastAPI)**
   - A specialized microservice handling Machine Learning and AI tasks.
   - Accessed internally by the Node.js backend; completely hidden from the frontend.
   - Uses the Groq API for rapid LLM inference (Task Priority Classification).

3. **The Frontend (React + Vite + TypeScript)**
   - A Single Page Application (SPA).
   - Consumes the primary backend API via Axios.
   - Manages UI state and caching using TanStack Query (React Query).
   - Handles client-side routing using React Router.

## How they communicate

The frontend and backend run on different ports during development (Vite on `5173`, Express on `5000`). 
When the frontend needs data, it sends an HTTP request to the backend.

```
+----------------+                       +-------------------+                   +-------------------+
|                |  HTTP POST /api/tasks |                   |  Internal HTTP    |                   |
|  React Client  | --------------------> |  Express Backend  | ----------------> |  FastAPI Service  |
|   (Frontend)   | <-------------------- |     (Node.js)     | <---------------- |     (Python)      |
|                |    JSON Response      |                   |   JSON Response   |                   |
+----------------+                       +-------------------+                   +-------------------+
                                                  |
                                                  | Mongoose queries
                                                  v
                                         +-------------------+
                                         |                   |
                                         |     MongoDB       |
                                         |    Database       |
                                         |                   |
                                         +-------------------+
```

## Core Patterns Used

To make this a "production-ready" example, several design patterns are implemented:

1. **Layered Architecture (Backend)**: Code is split into Routes, Controllers, Services, and Repositories to enforce a clear separation of concerns.
2. **Feature-Sliced Design (Frontend)**: React components are grouped by business feature (`auth`, `projects`, `tasks`) rather than by technical role, making the codebase scale better.
3. **JWT Authentication**: We use a short-lived Access Token in memory and a long-lived Refresh Token in an HTTP-Only cookie. This is the modern standard for SPA security.
4. **Centralized Error Handling**: Errors are caught in one place and formatted consistently before being sent to the client.

Continue to `01-folder-structure.md` to see where everything lives.
