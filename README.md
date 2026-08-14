# TaskFlow — MERN + AI Educational Project

Welcome to TaskFlow, a complete, production-ready MERN (MongoDB, Express, React, Node.js) stack application enhanced with a **Python AI Microservice**. It is designed for advanced learning and reverse engineering.

This is not a toy tutorial app. It implements architectural patterns found in enterprise codebases, including polyglot microservice architectures and LLM integration.

## Features
- **Secure Authentication**: JWT Access/Refresh token pattern using memory and HTTP-Only cookies.
- **AI Task Prioritization**: A standalone Python/FastAPI microservice uses Groq/LLaMA to intelligently classify task descriptions and generate urgency scores.
- **Smart Max-Heap UI**: Tasks are automatically ranked and sorted on the Kanban board using a two-tier sorting algorithm combining manual priorities and AI scores.
- **Layered Backend Architecture**: Strict separation of Controllers, Services, and Repositories in Node.js.
- **Feature-Sliced Frontend**: React architecture organized by business domain rather than file type.
- **Type Safety**: End-to-end TypeScript with Zod validation on both client and server, matched with Pydantic models in Python.

## Getting Started

1. Set up your `.env` files in `/backend`, `/frontend`, and `/ai-service` (see `.env.example`).
   - *Note: You will need a free Groq API key for the AI service.*
2. Create your Python virtual environment in `/ai-service`:
   ```bash
   cd ai-service
   python3 -m venv venv
   . venv/bin/activate
   pip install -r requirements.txt
   ```
3. Run `npm run install:all` from the root directory.
4. Run `npm run dev` from the root to start the React frontend, Node.js backend, and Python FastAPI server concurrently.

## Documentation

The true value of this project is in the documentation. We have written **26 highly detailed markdown files** explaining *why* the codebase is structured this way, including deep dives into system architecture, Max-Heap data structures, and Polyglot Microservices.

**Start your learning journey here: `/docs/00-big-picture.md`**

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod, Axios, React Router v6.
- **Backend (API Gateway)**: Node.js, Express, TypeScript, MongoDB, Mongoose, Zod, JWT, bcrypt.
- **AI Microservice**: Python, FastAPI, Pydantic, Groq SDK (llama-3.3-70b-versatile).
