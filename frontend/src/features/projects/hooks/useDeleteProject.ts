/**
 * features/projects/hooks/useDeleteProject.ts
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../../../api/project.api';
import { queryKeys } from '../../../constants/queryKeys';
import { ROUTES } from '../../../constants/routes.constants';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '../../../types/api.types';

export function useDeleteProject() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation<void, AxiosError<ApiErrorResponse>, string>({
    mutationFn: (projectId) => projectApi.deleteProject(projectId),
    onSuccess: (_data, projectId) => {
      // Remove from cache and navigate away
      queryClient.removeQueries({ queryKey: queryKeys.projects.detail(projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all() });
      navigate(ROUTES.PROJECTS);
    },
  });
}
