# 17. Debugging Guide

When things go wrong, here is how you track down the issue.

## 1. Network Issues (Frontend)
Open the browser's Developer Tools and go to the **Network** tab.
- Is the request firing?
- Is the URL correct? (`http://localhost:5000/api/...`)
- Look at the Request Headers. Is `Authorization: Bearer ...` attached?
- Look at the Response. Is it a 400? 500? What does the JSON error message say?

## 2. Server Logs (Backend)
Look at your terminal running the backend.
- Thanks to the `requestLogger` middleware, every request is printed (e.g., `[INFO] POST /api/projects`).
- If a 500 error occurs, the `errorHandler` will print the full stack trace to the console. Look for the file in `src/` where it originated.

## 3. Database State (MongoDB)
Sometimes the code is fine, but the data is weird.
- Use MongoDB Compass to visually inspect the database.
- Does the user exist?
- Did the refresh token actually save?
- Is the `objectId` reference correct?

## 4. React State (React DevTools)
- Install the React Developer Tools extension.
- Inspect the component. Is the local state what you expect?
- We included the `@tanstack/react-query-devtools`. You can click the floating icon in the bottom right of the screen to see the exact state of your server cache in real-time.
