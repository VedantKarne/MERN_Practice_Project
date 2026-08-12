/**
 * features/projects/hooks/useProject.ts
 */

import { useQuery } from '@tanstack/react-query';
import { projectApi } from '../../../api/project.api';
import { queryKeys } from '../../../constants/queryKeys';
import { Project } from '../../../types/project.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export function useProject(projectId: string) {
  return useQuery<Project, AxiosError<ApiErrorResponse>>({
    queryKey: queryKeys.projects.detail(projectId),
    queryFn: async () => {
      const { data } = await projectApi.getProject(projectId);
      return data.data.project;
    },
    enabled: !!projectId, // Only run query when we have a projectId
  });
}
