/**
 * features/projects/hooks/useCreateProject.ts
 *
 * CACHE INVALIDATION:
 * After a project is created, we invalidate the projects list cache so
 * TanStack Query refetches and the new project appears immediately.
 * This is the standard mutation → invalidation pattern.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectApi } from '../../../api/project.api';
import { queryKeys } from '../../../constants/queryKeys';
import { Project, CreateProjectData } from '../../../types/project.types';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation<Project, AxiosError<ApiErrorResponse>, CreateProjectData>({
    mutationFn: async (data) => {
      const { data: res } = await projectApi.createProject(data);
      return res.data.project;
    },
    onSuccess: () => {
      // Invalidate the projects list so it refetches
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all() });
    },
  });
}
