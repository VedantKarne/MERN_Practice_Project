/**
 * api/auth.api.ts
 *
 * All auth-related API calls.
 *
 * WHY A SEPARATE API MODULE:
 * Components and hooks should not contain raw Axios calls. The API layer
 * separates "how to call the API" from "what to do with the result".
 * This makes it easy to change the endpoint or add parameters in one place.
 */

import { apiClient } from './axios.instance';
import { User, LoginCredentials, RegisterCredentials, AuthResponse } from '../types/auth.types';
import { ApiSuccessResponse } from '../types/api.types';

export const authApi = {
  register: (data: RegisterCredentials) =>
    apiClient.post<ApiSuccessResponse<AuthResponse>>('/auth/register', data),

  login: (data: LoginCredentials) =>
    apiClient.post<ApiSuccessResponse<AuthResponse>>('/auth/login', data),

  logout: () => apiClient.post<ApiSuccessResponse<null>>('/auth/logout'),

  refresh: () =>
    apiClient.post<ApiSuccessResponse<{ accessToken: string }>>('/auth/refresh'),

  getMe: () =>
    apiClient.get<ApiSuccessResponse<{ user: User }>>('/auth/me'),
};
