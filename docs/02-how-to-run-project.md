# 02. How to Run the Project

This guide explains how to get the project running locally on your machine.

## Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB**: You can either install MongoDB locally, use Docker, or create a free cluster on MongoDB Atlas.

## 1. Environment Setup

### Backend Environment Variables
Navigate to the `backend` folder and create a `.env` file based on the template:

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and ensure the values are correct. Specifically, check the `MONGODB_URI`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_ACCESS_SECRET=your_super_secret_access_key_change_in_production
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_in_production
CORS_ORIGIN=http://localhost:5173
```
*(If you are using MongoDB Atlas, replace the URI with your connection string).*

### Frontend Environment Variables
Navigate to the `frontend` folder and create a `.env` file:

```bash
cd ../frontend
echo "VITE_API_BASE_URL=http://localhost:5000/api" > .env
```
*(Note: In Vite, env variables must start with `VITE_` to be accessible in the browser).*

## 2. Installation

We use a root `package.json` to manage installing dependencies for both folders at once.
From the root of the project (`/MERN_Project`), run:

```bash
npm run install:all
```
This command installs the root dependencies (like `concurrently`), then installs the backend dependencies, and finally the frontend dependencies.

## 3. Running the App

To start both the frontend and backend servers simultaneously during development, run this from the root directory:

```bash
npm run dev
```

- The **Backend** will start on `http://localhost:5000`
- The **Frontend** will start on `http://localhost:5173`

You should see output indicating that MongoDB connected successfully and Vite is serving the frontend.

## 4. Testing

To run the backend test suite:
```bash
cd backend
npm test
```
This runs the Jest test suite, which includes isolated unit tests for services and integration tests for routes.

## Troubleshooting

- **MongoDB Connection Error**: Ensure your local MongoDB server is running (`mongod`), or double-check your Atlas connection string and network whitelist.
- **CORS Errors**: If the frontend complains about CORS, ensure the `CORS_ORIGIN` in `backend/.env` exactly matches the URL the frontend is running on (usually `http://localhost:5173`).
- **Ports already in use**: If port 5000 is taken (common on macOS), change the `PORT` in `backend/.env` to 5001, and update the Vite proxy in `frontend/vite.config.ts` and `frontend/.env` to match.
