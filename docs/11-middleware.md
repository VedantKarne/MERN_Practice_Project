# 11. Middleware

Middleware functions are the backbone of Express. They run sequentially before the final controller is executed.

## Global Middleware
Configured in `app.ts` and run on *every* request:
- `helmet()`: Sets HTTP headers to protect against common web vulnerabilities.
- `cors()`: Allows the frontend (running on a different port) to make API requests.
- `express.json()`: Parses incoming JSON payloads and attaches them to `req.body`.
- `cookieParser()`: Parses incoming cookies (for the refresh token) and attaches them to `req.cookies`.
- `requestLogger`: A custom middleware that logs the HTTP method and path for debugging.

## Route-Specific Middleware

1. **`authenticate`**
   - Verifies the JWT Access Token.
   - If valid, fetches the user from the DB and attaches it to `req.user`.
   - Used to protect routes (e.g., you must be logged in to create a project).

2. **`validate(schema)`**
   - A factory function that takes a Zod schema.
   - Runs `schema.parse(req.body)`.
   - If the payload is invalid, it throws a validation error before the controller is ever hit.

## Error-Handling Middleware

The final middleware in the stack (`errorHandler`). 
Express knows a middleware is an error handler if it takes 4 arguments: `(err, req, res, next)`.
It formats the error into a consistent JSON shape:
```json
{
  "success": false,
  "message": "Invalid email format",
  "errorCode": "VALIDATION_ERROR",
  "errors": {
    "email": ["Invalid email format"]
  }
}
```
