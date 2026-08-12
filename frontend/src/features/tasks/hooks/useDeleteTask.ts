/**
 * features/tasks/hooks/useDeleteTask.ts
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../../../api/task.api';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

interface DeleteTaskVariables {
  taskId: string;
  projectId: string;
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<ApiErrorResponse>, DeleteTaskVariables>({
    mutationFn: ({ taskId }) => taskApi.deleteTask(taskId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['tasks', 'project', variables.projectId],
      });
    },
  });
}
