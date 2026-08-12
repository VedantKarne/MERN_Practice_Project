/**
 * constants/routes.constants.ts
 *
 * Frontend route path constants.
 * Using constants prevents typos in navigation and link components.
 */

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROJECTS: '/projects',
  PROJECT_DETAIL: (id: string) => `/projects/${id}`,
  PROJECT_TASKS: (id: string) => `/projects/${id}/tasks`,
  PROFILE: '/profile',
  NOT_FOUND: '*',
} as const;
