/**
 * routes/ProtectedRoute.tsx
 *
 * WHY A PROTECTED ROUTE:
 * Without this, users could navigate directly to /dashboard without being
 * logged in. ProtectedRoute checks isAuthenticated and redirects to /login
 * if not. The `replace` option prevents the user from going "back" to the
 * protected page from the login page.
 *
 * LOADING STATE:
 * On first load, AuthContext checks /auth/me asynchronously. We show a
 * spinner during this time to prevent a flash-redirect to login.
 */

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/ui/Spinner';
import { ROUTES } from '../constants/routes.constants';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  // Still checking auth status — don't redirect yet
  if (isLoading) {
    return <PageLoader />;
  }

  // Not authenticated — redirect to login
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  // Authenticated — render the child route
  return <Outlet />;
}
