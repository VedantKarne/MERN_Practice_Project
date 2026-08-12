/**
 * api/project.api.ts
 */

import { apiClient } from './axios.instance';
import { Project, CreateProjectData, UpdateProjectData } from '../types/project.types';
import { ApiSuccessResponse } from '../types/api.types';

export const projectApi = {
  getProjects: () =>
    apiClient.get<ApiSuccessResponse<{ projects: Project[] }>>('/projects'),

  getProject: (id: string) =>
    apiClient.get<ApiSuccessResponse<{ project: Project }>>(`/projects/${id}`),

  createProject: (data: CreateProjectData) =>
    apiClient.post<ApiSuccessResponse<{ project: Project }>>('/projects', data),

  updateProject: (id: string, data: UpdateProjectData) =>
    apiClient.patch<ApiSuccessResponse<{ project: Project }>>(`/projects/${id}`, data),

  deleteProject: (id: string) => apiClient.delete(`/projects/${id}`),

  addMember: (projectId: string, data: { userId: string; role: 'admin' | 'member' }) =>
    apiClient.post<ApiSuccessResponse<{ project: Project }>>(
      `/projects/${projectId}/members`,
      data
    ),

  removeMember: (projectId: string, userId: string) =>
    apiClient.delete<ApiSuccessResponse<{ project: Project }>>(
      `/projects/${projectId}/members/${userId}`
    ),
};
