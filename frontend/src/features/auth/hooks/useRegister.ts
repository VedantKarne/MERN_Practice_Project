/**
 * features/auth/hooks/useRegister.ts
 */

import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { RegisterCredentials } from '../../../types/auth.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';
import { ROUTES } from '../../../constants/routes.constants';

export function useRegister() {
  const { register } = useAuth();
  const navigate = useNavigate();

  return useMutation<void, AxiosError<ApiErrorResponse>, RegisterCredentials>({
    mutationFn: (credentials) => register(credentials),
    onSuccess: () => {
      navigate(ROUTES.DASHBOARD, { replace: true });
    },
  });
}
