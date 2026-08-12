# 12. API Layer

The API layer bridges the gap between the frontend UI and the backend services.

## Backend APIs

The backend exposes RESTful APIs following standard conventions:
- `GET /api/projects`: Get a list of projects.
- `POST /api/projects`: Create a new project.
- `GET /api/projects/:id`: Get a specific project.
- `PATCH /api/projects/:id`: Update a specific project.
- `DELETE /api/projects/:id`: Delete a specific project.

### Consistent Responses
Every API route returns data in a consistent shape, defined in `backend/src/types/index.ts`.
```json
// Success
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}

// Error
{
  "success": false,
  "message": "Error description",
  "errorCode": "SPECIFIC_CODE",
  "errors": { ... } 
}
```

## Frontend API Wrapper

On the frontend, we define an API wrapper around `axios` in `frontend/src/api/`.

Instead of calling `axios.get('/api/projects')` directly inside components, we do this:
```typescript
// frontend/src/api/project.api.ts
export const projectApi = {
  getProjects: () => apiClient.get('/projects'),
  createProject: (data) => apiClient.post('/projects', data),
}
```
This centralizes all API calls. If the backend URL changes, we only update it in one place.

## TypeScript Types
We maintain exact copies of the backend payload and response types in `frontend/src/types/`. This guarantees that if the backend returns a `Project`, the frontend component receives an object typed exactly like a `Project`.
