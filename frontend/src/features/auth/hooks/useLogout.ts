/**
 * features/auth/hooks/useLogout.ts
 */

import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ROUTES } from '../../../constants/routes.constants';

export function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return useMutation<void, Error, void>({
    mutationFn: () => logout(),
    onSuccess: () => {
      navigate(ROUTES.LOGIN, { replace: true });
    },
  });
}
