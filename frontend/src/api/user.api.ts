/**
 * api/user.api.ts
 */

import { apiClient } from './axios.instance';
import { User } from '../types/auth.types';
import { ApiSuccessResponse } from '../types/api.types';

export interface UpdateProfileData {
  name?: string;
  bio?: string;
  avatar?: string | null;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const userApi = {
  getProfile: () =>
    apiClient.get<ApiSuccessResponse<{ user: User }>>('/users/profile'),

  updateProfile: (data: UpdateProfileData) =>
    apiClient.patch<ApiSuccessResponse<{ user: User }>>('/users/profile', data),

  changePassword: (data: ChangePasswordData) =>
    apiClient.patch<ApiSuccessResponse<null>>('/users/password', data),
};
