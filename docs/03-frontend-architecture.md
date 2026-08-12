# 03. Frontend Architecture

The frontend is built with React, TypeScript, and Vite. It is designed to be highly maintainable, type-safe, and visually polished.

## Core Technologies

1. **React 18**: For UI rendering.
2. **TypeScript**: Provides static typing, catching errors at compile time and enabling autocomplete.
3. **Vite**: A lightning-fast build tool and dev server. Replaces Create React App.
4. **Tailwind CSS**: For styling. We use a utility-first approach to build a custom design system.
5. **TanStack Query (React Query)**: For server state management (data fetching, caching, synchronization).
6. **React Hook Form & Zod**: For form state management and schema validation.
7. **Axios**: For making HTTP requests to the backend API.
8. **React Router DOM v6**: For client-side routing.

---

## State Management Philosophy

In modern React, we divide state into two categories:

### 1. Server State (Managed by TanStack Query)
Data that lives on the server and is displayed in the UI (e.g., lists of projects, task details). 
We **do not** use `useState` or Redux to store this. Instead, TanStack Query handles fetching, caching, background updating, and providing `isLoading`/`isError` flags.

### 2. Client State (Managed by React Context / Local State)
Data that only exists in the browser.
- **Global Client State**: The authenticated user's session (`AuthContext`).
- **Local Client State**: UI toggles (e.g., `isModalOpen`, managed by local `useState`).
- **Form State**: Managed entirely by `react-hook-form`.

---

## The API Layer (Axios Interceptors)

We never call `fetch` or `axios` directly inside components. Instead, we have a dedicated API layer (`src/api/`).

The `axios.instance.ts` is the heart of our frontend-backend communication. It uses **interceptors** to automatically:
1. Attach the `Authorization: Bearer <token>` header to every outgoing request.
2. Catch `401 Unauthorized` responses.
3. Pause the failed request.
4. Ping the `/auth/refresh` endpoint to get a new token.
5. Resume the original request with the new token.

This means components can fetch data completely unaware of the complex JWT refresh logic happening in the background.

---

## UI Components & Design System

The application uses a custom design system built with Tailwind CSS, located in `src/components/ui/`.

We use a utility function called `cn` (combining `clsx` and `tailwind-merge`) to conditionally apply classes safely.

```tsx
// Example of a reusable component architecture
export function Button({ variant = 'primary', className, ...props }) {
  return (
    <button 
      className={cn(
        "base-styles", 
        variantStyles[variant], 
        className // Allows overrides
      )} 
      {...props} 
    />
  );
}
```

This ensures visual consistency across the app. If we want to change the primary brand color, we just update `tailwind.config.js` and the `Button` component, and it applies everywhere.
