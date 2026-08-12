/**
 * features/users/hooks/useUpdateProfile.ts
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi, UpdateProfileData } from '../../../api/user.api';
import { queryKeys } from '../../../constants/queryKeys';
import { User } from '../../../types/auth.types';
import { useAuth } from '../../../context/AuthContext';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { updateUser } = useAuth();

  return useMutation<User, AxiosError<ApiErrorResponse>, UpdateProfileData>({
    mutationFn: async (data) => {
      const { data: res } = await userApi.updateProfile(data);
      return res.data.user;
    },
    onSuccess: (updatedUser) => {
      // Update both the context AND the TanStack Query cache
      updateUser(updatedUser);
      queryClient.setQueryData(queryKeys.users.profile(), updatedUser);
    },
  });
}
