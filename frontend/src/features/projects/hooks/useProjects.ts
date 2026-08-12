/**
 * features/projects/hooks/useProjects.ts
 *
 * TANSTACK QUERY FOR SERVER STATE:
 * useQuery caches the project list. When the user navigates between pages,
 * they see the cached list immediately while TanStack Query checks for
 * updates in the background (stale-while-revalidate pattern).
 */

import { useQuery } from '@tanstack/react-query';
import { projectApi } from '../../../api/project.api';
import { queryKeys } from '../../../constants/queryKeys';
import { Project } from '../../../types/project.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export function useProjects() {
  return useQuery<Project[], AxiosError<ApiErrorResponse>>({
    queryKey: queryKeys.projects.all(),
    queryFn: async () => {
      const { data } = await projectApi.getProjects();
      return data.data.projects;
    },
  });
}
