/**
 * features/tasks/hooks/useCreateTask.ts
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../../../api/task.api';
import { queryKeys } from '../../../constants/queryKeys';
import { Task, CreateTaskData } from '../../../types/task.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export interface CreateTaskResult {
  task: Task;
  aiScore: number | null;
  aiPriority: string | null;
  aiReasoning: string | null;
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation<CreateTaskResult, AxiosError<ApiErrorResponse>, CreateTaskData>({
    mutationFn: async (data) => {
      const { data: res } = await taskApi.createTask(projectId, data);
      return {
        task: res.data.task,
        aiScore: res.data.aiScore ?? null,
        aiPriority: res.data.aiPriority ?? null,
        aiReasoning: res.data.aiReasoning ?? null,
      };
    },
    onSuccess: () => {
      // Invalidate all task queries for this project (including filtered ones)
      queryClient.invalidateQueries({
        queryKey: ['tasks', 'project', projectId],
      });
    },
  });
}
