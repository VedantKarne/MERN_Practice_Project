# 08. React Flow

This document explains the core principles used to build the React frontend.

## 1. Avoid Prop Drilling with Context
Instead of passing `user` and `logout()` down through 5 levels of components, we use `AuthContext`. Any component can simply call `const { user, logout } = useAuth()` to access global authentication state.

## 2. Separate Smart vs. Dumb Components
- **Smart Components (Features/Pages)**: E.g., `ProjectForm`. These know about business logic, validation schemas, API hooks, and routing.
- **Dumb Components (UI)**: E.g., `Button`, `Input`, `Card`. These know nothing about the app's business logic. They just take props (like `variant="primary"`) and render JSX. This makes them highly reusable.

## 3. The Power of Custom Hooks
Look at `frontend/src/features/auth/hooks/useLogin.ts`. 

We extracted the TanStack Query mutation into its own custom hook.
Why?
- It removes clutter from the component. The `LoginForm` only worries about rendering the UI.
- We can easily mock the hook for testing the component.
- The hook handles the side-effect of redirecting to the dashboard on success, keeping the component pure.

## 4. Stale-While-Revalidate Caching
When you navigate back to the `ProjectsPage`, TanStack Query immediately renders the projects from its cache (instant UI). In the background, it fetches the latest list. If the list changed, the UI updates automatically. 
This is configured in `frontend/src/lib/queryClient.ts`.
