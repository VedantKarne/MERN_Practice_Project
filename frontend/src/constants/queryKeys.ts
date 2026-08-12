/**
 * constants/queryKeys.ts
 *
 * TanStack Query cache keys.
 *
 * WHY CONSTANTS:
 * Query keys must be consistent for cache invalidation to work. If you
 * type 'projects' in one place and 'project' in another, invalidation
 * doesn't fire. Using factory functions guarantees consistency.
 */

export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  projects: {
    all: () => ['projects'] as const,
    detail: (id: string) => ['projects', id] as const,
  },
  tasks: {
    byProject: (projectId: string, filters?: Record<string, string>) =>
      ['tasks', 'project', projectId, filters] as const,
    detail: (id: string) => ['tasks', id] as const,
  },
  users: {
    profile: () => ['users', 'profile'] as const,
  },
} as const;
