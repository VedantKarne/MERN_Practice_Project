# 21. Complete Codebase Tour

A quick directory of where to find the most important concepts in the codebase.

## Backend
- **"Where do we connect to MongoDB?"** -> `backend/src/server.ts` and `backend/src/config/database.ts`
- **"Where are the API endpoints defined?"** -> `backend/src/routes/`
- **"Where is the JWT generated?"** -> `backend/src/utils/jwt.ts`
- **"Where is the password hashed?"** -> `backend/src/lib/bcrypt.ts`
- **"Where do we check if an email is taken?"** -> `backend/src/services/auth.service.ts`
- **"Where are the HTTP status codes defined?"** -> `backend/src/constants/httpStatus.ts`
- **"Where is the raw Mongoose query?"** -> `backend/src/repositories/`

## Frontend
- **"Where is the base API URL set?"** -> `frontend/src/api/axios.instance.ts`
- **"Where does the refresh token logic happen?"** -> `frontend/src/api/axios.instance.ts`
- **"Where is the color palette defined?"** -> `frontend/tailwind.config.js`
- **"Where are the frontend routes protected?"** -> `frontend/src/routes/ProtectedRoute.tsx`
- **"Where is the global user state?"** -> `frontend/src/context/AuthContext.tsx`
- **"Where is the TanStack Query configuration?"** -> `frontend/src/lib/queryClient.ts`

## AI Microservice (Python)
- **"Where does the FastAPI server start?"** -> `ai-service/main.py`
- **"Where is the LLM prompt and logic?"** -> `ai-service/services/classifier.py`
- **"Where are the endpoints?"** -> `ai-service/routes/`
- **"Where is the Python version of Zod?"** -> `ai-service/schemas/task_schemas.py`
- **"How does Node.js talk to this?"** -> `backend/src/services/ai.service.ts`
