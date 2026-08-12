/**
 * features/tasks/hooks/useUpdateTask.ts
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../../../api/task.api';
import { Task, UpdateTaskData } from '../../../types/task.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

interface UpdateTaskVariables {
  taskId: string;
  projectId: string;
  data: UpdateTaskData;
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation<Task, AxiosError<ApiErrorResponse>, UpdateTaskVariables>({
    mutationFn: async ({ taskId, data }) => {
      const { data: res } = await taskApi.updateTask(taskId, data);
      return res.data.task;
    },
    onSuccess: (_data, variables) => {
      // Invalidate all task queries for the project
      queryClient.invalidateQueries({
        queryKey: ['tasks', 'project', variables.projectId],
      });
    },
  });
}
