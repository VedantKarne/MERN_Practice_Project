/**
 * features/tasks/hooks/useCreateTask.ts
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../../../api/task.api';
import { queryKeys } from '../../../constants/queryKeys';
import { Task, CreateTaskData } from '../../../types/task.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation<Task, AxiosError<ApiErrorResponse>, CreateTaskData>({
    mutationFn: async (data) => {
      const { data: res } = await taskApi.createTask(projectId, data);
      return res.data.task;
    },
    onSuccess: () => {
      // Invalidate all task queries for this project (including filtered ones)
      queryClient.invalidateQueries({
        queryKey: ['tasks', 'project', projectId],
      });
    },
  });
}
