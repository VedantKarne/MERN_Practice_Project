/**
 * context/AuthContext.tsx
 *
 * WHY A CONTEXT:
 * Authentication state (current user, access token) must be accessible by
 * many components — Navbar, ProtectedRoute, profile page, etc. Passing it
 * as props everywhere (prop drilling) would be messy. Context solves this.
 *
 * WHAT THIS CONTEXT MANAGES:
 * - user: the current User object (or null)
 * - accessToken: stored in memory (NOT localStorage) for security
 * - isAuthenticated: derived from user
 * - isLoading: true while checking if user is still logged in on page load
 *
 * ON MOUNT BEHAVIOR:
 * When the page loads, we call /auth/me to check if the user is still
 * authenticated. The httpOnly cookie is sent automatically. If the access
 * token has expired but the refresh token is valid, the Axios interceptor
 * handles the refresh transparently.
 *
 * STATE CATEGORY: Authentication State
 * This is NOT server state (managed by TanStack Query) because:
 * - It needs to be accessible globally without a query hook
 * - It's tightly coupled to the Axios interceptor
 * - Login/logout are imperative operations, not queries
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { authApi } from '../api/auth.api';
import { setAccessToken } from '../api/axios.instance';
import { User, LoginCredentials, RegisterCredentials } from '../types/auth.types';
import { queryClient } from '../lib/queryClient';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ─── Initialize: check if user is already logged in ─────────────────────

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // This call uses the httpOnly cookie. If the access token is expired,
        // the Axios interceptor will refresh it automatically.
        const { data } = await authApi.getMe();
        setUser(data.data.user);
      } catch {
        // Not authenticated — that's fine, just set to null
        setUser(null);
        setAccessToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // ─── Login ───────────────────────────────────────────────────────────────

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { data } = await authApi.login(credentials);
    const { user: loggedInUser, accessToken } = data.data;
    setUser(loggedInUser);
    setAccessToken(accessToken);
  }, []);

  // ─── Register ─────────────────────────────────────────────────────────────

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const { data } = await authApi.register(credentials);
    const { user: newUser, accessToken } = data.data;
    setUser(newUser);
    setAccessToken(accessToken);
  }, []);

  // ─── Logout ───────────────────────────────────────────────────────────────

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the server call fails, clear client state
    }
    setUser(null);
    setAccessToken(null);
    // Clear all cached server state on logout
    queryClient.clear();
  }, []);

  // ─── Update user locally (after profile update) ──────────────────────────

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
  }, []);

  const value: AuthContextValue = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook — always use this instead of useContext(AuthContext)
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
