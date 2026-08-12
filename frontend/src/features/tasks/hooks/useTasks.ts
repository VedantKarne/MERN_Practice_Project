/**
 * features/tasks/hooks/useTasks.ts
 */

import { useQuery } from '@tanstack/react-query';
import { taskApi } from '../../../api/task.api';
import { queryKeys } from '../../../constants/queryKeys';
import { Task, TaskFilters } from '../../../types/task.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export function useTasks(projectId: string, filters?: TaskFilters) {
  const filterRecord = filters
    ? Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')
      )
    : undefined;

  return useQuery<Task[], AxiosError<ApiErrorResponse>>({
    queryKey: queryKeys.tasks.byProject(projectId, filterRecord),
    queryFn: async () => {
      const { data } = await taskApi.getTasks(projectId, filters);
      return data.data.tasks;
    },
    enabled: !!projectId,
  });
}
