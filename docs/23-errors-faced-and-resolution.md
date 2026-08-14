# Errors Faced and Resolutions

## 1. MongoDB Connection Error (IP Whitelist)
**Error Message:**
```text
[ERROR] Failed to connect to MongoDB:
MongooseServerSelectionError: Could not connect to any servers in your MongoDB Atlas cluster. One common reason is that you're trying to access the database from an IP that isn't whitelisted. Make sure your current IP address is on your Atlas cluster's IP whitelist: https://www.mongodb.com/docs/atlas/security-whitelist/
```

**Cause:**
The local IP address was not whitelisted in the MongoDB Atlas Network Access configuration. Because the database connection failed, the backend server repeatedly crashed on startup.

**Resolution:**
Logged into MongoDB Atlas, navigated to **Network Access** (under the Security tab), and added the current IP address to the whitelist.

---

## 2. Frontend Infinite Reload Loop on Authentication Failure
**Error Symptoms:**
The frontend page was "blinking and wobbling" continuously. The backend terminal was flooded with repeated `401 Unauthorized` requests to `/api/auth/me` and `/api/auth/refresh`.

**Cause:**
1. When the frontend started, it automatically called `/api/auth/me` to check the user's authentication status.
2. Since the user was not logged in, this returned a `401 Unauthorized` error.
3. An Axios interceptor in the frontend caught the `401` error and attempted to refresh the access token by calling `/api/auth/refresh`.
4. The refresh request also failed with a `401` error because there was no valid refresh cookie.
5. In its failure block, the interceptor executed `window.location.href = '/login'`. 
6. Because `window.location.href` triggers a **hard page reload**, the application restarted, checked auth again, failed, and triggered another hard reload. This created an infinite loop.

**Resolution:**
Updated `frontend/src/api/axios.instance.ts` to check the current URL path before forcing a redirect. The interceptor now only executes the hard redirect if the user is not already on `/login` or `/register`:

```typescript
// Redirect to login only if not already on an auth page to prevent infinite reload loops
const publicRoutes = ['/login', '/register'];
if (!publicRoutes.includes(window.location.pathname)) {
  window.location.href = '/login';
}
```

---

## 3. React Hook Form "Required" Error on Filled Inputs
**Error Symptoms:**
When attempting to submit the registration form, the form displayed "⚠ Required" validation errors for fields (like Full Name, Email, Password) even though text was entered into them.

**Cause:**
The form uses `react-hook-form` to manage state. The fields were registered using `{...register('fieldname')}`, which passes down important props including a `ref` so the library can track the input's value. 
However, the custom `Input` component (`frontend/src/components/ui/Input.tsx`) was a standard functional component and did not use `React.forwardRef`. Because of this, the `ref` was dropped, `react-hook-form` could not attach to the input element, and it incorrectly perceived the inputs as completely empty.

**Resolution:**
Updated `frontend/src/components/ui/Input.tsx` to wrap the component in `React.forwardRef<HTMLInputElement, InputProps>(...)`. This properly forwards the `ref` to the underlying HTML `<input>` tag, allowing `react-hook-form` to correctly read the user's input and validate the form.

---

## 4. Unwanted Automatic Login After Registration
**Error Symptoms:**
After successfully registering a new account, the application immediately logged the user in and redirected them to the dashboard, rather than providing a success message and requiring a manual login.

**Cause:**
The backend `auth.service.ts` and `auth.controller.ts` were configured to generate and return access and refresh tokens upon registration, including setting an HTTP-only refresh cookie. The frontend's `AuthContext` consumed these tokens immediately (`setUser` and `setAccessToken`), resulting in an automatic login state. 

**Resolution:**
To enforce a standard manual login flow:
1. **Backend**: Modified `auth.service.ts` to only create the user (without calling `generateTokens`), and updated `auth.controller.ts` to stop setting the refresh cookie and sending the access token.
2. **Frontend**: Removed `setUser` and `setAccessToken` from the `register` function in `AuthContext.tsx`. Updated `useRegister.ts` to `alert` a success message and `navigate` the user to the `/login` page instead of `/dashboard`.

---

## 5. Missing Axios Module in Backend
**Error Symptoms:**
When attempting to start the backend Node.js server, the process crashed immediately with:
```text
Error: Cannot find module 'axios'
```

**Cause:**
During the integration of the AI microservice, `axios` was imported in `backend/src/services/ai.service.ts` to make HTTP requests to the FastAPI Python service. However, while `axios` was installed in the `frontend` project, it was never installed in the `backend` project's `package.json`. 

**Resolution:**
Rather than installing an external HTTP client library, `backend/src/services/ai.service.ts` was refactored to use the native `fetch` API. Since the backend is running Node.js v26, `fetch` is built-in and fully supported natively. The `axios.post` call was replaced with a standard `fetch` call including an `AbortController` to handle timeouts for graceful degradation.

---

## 6. FastAPI ModuleNotFoundError When Running via NPM
**Error Symptoms:**
When launching the AI service via npm (`npm run dev`), uvicorn failed to start, throwing:
```text
ModuleNotFoundError: No module named 'fastapi'
```

**Cause:**
Simply executing `./venv/bin/uvicorn` directly does not alter the shell's environment variables (`PATH` and `VIRTUAL_ENV`). As a result, Python resolved dependency lookups using the system's global environment (e.g., Homebrew path `/opt/homebrew/...`) rather than looking inside the local virtual environment folder, missing `fastapi` and other local packages.

**Resolution:**
Modified the `dev` script in `ai-service/package.json` to explicitly activate the virtual environment using the POSIX dot operator before running Uvicorn:
```json
"scripts": {
  "dev": ". venv/bin/activate && uvicorn main:app --reload --port 8000"
}
```
This updates the environment path dynamically inside the runner shell session, ensuring uvicorn and python resolve imports correctly from the local virtual environment.

---

## 7. AI Feature Not Appearing Despite All Services Running
**Error Symptoms:**
The AI priority suggestion never appeared on the task board even after all three services (Node.js, React, FastAPI) were running correctly. The FastAPI logs confirmed that `POST /ai/classify-priority` was being called and returning results (e.g., `urgent 99% confidence`), but the frontend showed nothing.

**Cause:**
A **TypeScript type mismatch** in `frontend/src/api/task.api.ts`. The return type of the `createTask` API call was declared as:
```typescript
apiClient.post<ApiSuccessResponse<{ task: Task }>>( ... )
```
The backend was returning `{ task, aiScore, aiPriority, aiReasoning }`, but because TypeScript's generic type only declared `{ task: Task }`, the compiler silently discarded all the AI fields. `res.data.aiSuggestion` was always `undefined` at runtime.

**Resolution:**
Updated the return type generic to include all AI fields:
```typescript
apiClient.post<ApiSuccessResponse<{
  task: Task;
  aiScore: number | null;
  aiPriority: string | null;
  aiReasoning: string | null;
}>>( ... )
```

**Key Learning:** TypeScript generics for API responses must **exactly** match what the backend returns. Missing fields are silently dropped — there is no runtime error, which makes this class of bug particularly tricky to spot.

---

## 8. AI Heap Not Seeding from Previously Created Tasks
**Error Symptoms:**
When navigating to a project page that already has tasks with stored `aiScore` values, the tasks were not pre-sorted by AI score. The heap only sorted tasks created in the current session.

**Cause:**
The `useAIPriorityHeap` hook was initialized empty and only received scores when a new task was created in the current session. Tasks loaded from the MongoDB database (via `useTasks`) had `aiScore` values stored in them, but nothing was calling `aiHeap.seed()` to load these into the heap on page load.

**Resolution:**
Added a `useEffect` in `ProjectDetailPage.tsx` that calls `aiHeap.seed(tasks)` whenever the tasks array is loaded from the server:
```typescript
useEffect(() => {
  if (tasks && tasks.length > 0) {
    aiHeap.seed(tasks);
  }
}, [tasks]);
```
The `seed()` function populates the score map from stored `task.aiScore` values, ensuring the board is correctly ranked even for previously created tasks.

---

## 9. AI Score Showing as Null (Snake_case vs CamelCase Mismatch)
**Error Symptoms:**
Even after fixing the TypeScript interface (Error 7), new tasks were not showing the `✨ score` chip in the UI. Checking the database revealed that `aiScore` was being saved as `null`.

**Cause:**
A classic cross-language casing mismatch. The Python FastAPI service was returning `{ "ai_score": 92 }` (snake_case). The Node.js TypeScript backend was blindly casting the JSON response using `as AIClassifyResult`, which expected a camelCase `aiScore` property. Because `data.aiScore` was `undefined`, it defaulted to `null` in the database.

**Resolution:**
Updated `backend/src/services/ai.service.ts` to explicitly map the Python key to the TypeScript key when parsing the JSON:
```typescript
const rawData = await response.json();
return {
  priority: rawData.priority,
  confidence: rawData.confidence,
  aiScore: rawData.ai_score ?? null, // Explicit mapping!
  reasoning: rawData.reasoning,
};
```

---

## 10. AI Score Overriding Manual User Priority
**Error Symptoms:**
A task manually labeled as "High" priority with an AI score of 99 ("Database crash") was appearing *above* a task manually labeled as "Urgent" priority with an AI score of 98. The user expected Urgent tasks to always appear above High tasks.

**Cause:**
The custom hook `useAIPriorityHeap` was sorting the React state array strictly by `aiScore` descending. It completely ignored the `task.priority` field (the dropdown priority the user manually selected during task creation).

**Resolution:**
Rewrote the `sortByScore` callback in `useAIPriorityHeap.ts` to apply a two-tier sorting algorithm:
1. It compares a numeric weight assigned to the manual priority (`urgent: 4, high: 3, medium: 2, low: 1`).
2. If the manual priorities are identical, it uses the `aiScore` as a smart tie-breaker.
This satisfies the core business requirement: group by manual priority first, rank intelligently within those groups second.
