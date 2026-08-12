/**
 * lib/queryClient.ts
 *
 * TanStack Query client configuration.
 *
 * WHY A GLOBAL QUERY CLIENT:
 * TanStack Query caches server state globally. By configuring defaults here
 * (retry behavior, stale time, etc.) we control caching strategy once.
 *
 * staleTime: How long data is considered fresh before a background refetch.
 * retry: How many times to retry on failure (0 = never retry 4xx errors).
 */

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is fresh for 1 minute before a background refetch runs
      staleTime: 1000 * 60,
      // Don't retry on 4xx client errors
      retry: (failureCount, error: unknown) => {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status && status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
      // Show stale data while revalidating (better UX than loading spinners)
      refetchOnWindowFocus: true,
    },
    mutations: {
      // Retry mutations once on network errors
      retry: 0,
    },
  },
});
