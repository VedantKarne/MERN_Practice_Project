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
