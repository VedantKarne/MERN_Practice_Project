# 13. State Management

Handling state efficiently is crucial for a responsive SPA.

## TanStack Query (Server State)

We use TanStack Query (React Query) for 95% of the data you see on screen. It is an asynchronous state manager.

**How it works:**
1. You define a `useQuery` hook with a unique key (e.g., `['projects']`).
2. The hook fetches the data via our API layer.
3. It caches the data.
4. When you navigate away and come back, TanStack immediately shows the cached data, and does a silent background refetch.
5. If the refetch returns new data, the UI updates.

**Mutations:**
When creating or updating data, we use `useMutation`. On success, we call `queryClient.invalidateQueries(['projects'])`. This tells TanStack Query: "The projects list is now stale. Fetch it again."

## AuthContext (Client State)

The only piece of global client state is the authenticated user. We store this in a React Context (`frontend/src/context/AuthContext.tsx`).

Why Context and not Redux?
- Redux is overkill for a single `user` object.
- The context handles the initialization logic (checking `/auth/me` on load).
- It provides `login`, `register`, and `logout` functions directly to any component that needs them via the `useAuth()` custom hook.
