/**
 * features/auth/hooks/useLogin.ts
 *
 * WHY A CUSTOM HOOK:
 * The LoginForm component needs to call login(), show loading state, and
 * handle errors. Putting all of this in the component makes it hard to
 * read and test. A custom hook extracts the logic and keeps the component
 * focused on rendering.
 *
 * useMutation vs useQuery:
 * - useQuery: for GET operations (fetching data, runs automatically)
 * - useMutation: for POST/PATCH/DELETE operations (runs on user action)
 */

import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { LoginCredentials } from '../../../types/auth.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';
import { ROUTES } from '../../../constants/routes.constants';

export function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation<void, AxiosError<ApiErrorResponse>, LoginCredentials>({
    mutationFn: (credentials) => login(credentials),
    onSuccess: () => {
      navigate(ROUTES.DASHBOARD, { replace: true });
    },
  });
}
