/**
 * api/task.api.ts
 */

import { apiClient } from './axios.instance';
import { Task, CreateTaskData, UpdateTaskData, TaskFilters } from '../types/task.types';
import { ApiSuccessResponse } from '../types/api.types';

export const taskApi = {
  getTasks: (projectId: string, filters?: TaskFilters) => {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.priority) params.set('priority', filters.priority);
    if (filters?.assignee) params.set('assignee', filters.assignee);
    if (filters?.search) params.set('search', filters.search);

    return apiClient.get<ApiSuccessResponse<{ tasks: Task[] }>>(
      `/projects/${projectId}/tasks?${params.toString()}`
    );
  },

  createTask: (projectId: string, data: CreateTaskData) =>
    apiClient.post<ApiSuccessResponse<{ task: Task; aiScore: number | null; aiPriority: string | null; aiReasoning: string | null }>>(
      `/projects/${projectId}/tasks`,
      data
    ),

  updateTask: (id: string, data: UpdateTaskData) =>
    apiClient.patch<ApiSuccessResponse<{ task: Task }>>(`/tasks/${id}`, data),

  deleteTask: (id: string) => apiClient.delete(`/tasks/${id}`),
};
