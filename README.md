# TaskFlow — MERN Stack Educational Project

Welcome to TaskFlow, a complete, production-ready MERN (MongoDB, Express, React, Node.js) stack application designed for advanced learning and reverse engineering.

This is not a toy tutorial app. It implements architectural patterns found in enterprise codebases.

## Features
- **Secure Authentication**: JWT Access/Refresh token pattern using memory and HTTP-Only cookies.
- **Layered Backend Architecture**: Strict separation of Controllers, Services, and Repositories.
- **Feature-Sliced Frontend**: React architecture organized by business domain rather than file type.
- **Modern State Management**: TanStack Query for server state, Context API for client session.
- **Type Safety**: End-to-end TypeScript with Zod validation on both client and server.

## Getting Started

1. Set up your `.env` files in both `/backend` and `/frontend` (see `.env.example`).
2. Run `npm run install:all` from the root directory.
3. Run `npm run dev` to start both the frontend and backend servers concurrently.

## Documentation

The true value of this project is in the documentation. We have written 22 highly detailed markdown files explaining *why* the codebase is structured this way. 

**Start your learning journey here: `/docs/00-big-picture.md`**

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod, Axios, React Router v6.
- **Backend**: Node.js, Express, TypeScript, MongoDB, Mongoose, Zod, JWT, bcrypt.
