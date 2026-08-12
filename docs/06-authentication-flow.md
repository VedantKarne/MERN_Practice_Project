# 06. Authentication Flow

Authentication is proving *who* you are. TaskFlow uses the industry standard JWT (JSON Web Token) Access/Refresh pattern.

## Why not just one long-lived token?
If you store a token in `localStorage` that lasts for 30 days, and an attacker steals it (via an XSS attack), they have access to the user's account for a month. There is no way for the server to invalidate a standard JWT.

## The Two-Token Solution

1. **Access Token**: Short-lived (e.g., 15 minutes). Sent in the `Authorization` header. Stored *in memory* (React state/variables) so it gets wiped on a page reload. It is fast to verify because the server doesn't need to hit the database.
2. **Refresh Token**: Long-lived (e.g., 7 days). Sent automatically via an `httpOnly` secure cookie. The browser cannot read this cookie via JavaScript (thwarting XSS). Stored in the MongoDB database so it can be manually revoked if a user logs out or is compromised.

## The Complete Flow

1. **Login**:
   - User posts email/password to `/api/auth/login`.
   - Server verifies password.
   - Server generates Access Token and Refresh Token.
   - Server saves Refresh Token hash to MongoDB.
   - Server attaches Refresh Token to an `httpOnly` cookie.
   - Server sends Access Token in JSON response.
   - Frontend saves Access Token in memory (`AuthContext`).

2. **Making Requests**:
   - Frontend attaches Access Token to the `Authorization` header via Axios interceptor.
   - Server verifies Access Token signature. If valid, request proceeds.

3. **When the Access Token Expires**:
   - Frontend makes a request. Server returns `401 Unauthorized`.
   - Axios response interceptor catches the 401.
   - Axios pauses the original request.
   - Axios sends a POST to `/api/auth/refresh`. The browser automatically includes the `httpOnly` Refresh Token cookie.
   - Server verifies the Refresh Token against MongoDB.
   - Server issues a new Access Token.
   - Axios saves the new Access Token, attaches it to the paused original request, and retries it.
   - *This happens seamlessly without the user noticing.*

4. **Logout**:
   - Frontend calls `/api/auth/logout`.
   - Server deletes the Refresh Token from MongoDB.
   - Server clears the `httpOnly` cookie.
   - Frontend wipes the Access Token from memory.
