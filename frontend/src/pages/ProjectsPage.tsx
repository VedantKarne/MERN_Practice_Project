/**
 * pages/ProjectsPage.tsx
 */

import React, { useState } from 'react';
import { useProjects } from '../features/projects/hooks/useProjects';
import { useCreateProject } from '../features/projects/hooks/useCreateProject';
import { ProjectCard } from '../features/projects/components/ProjectCard';
import { ProjectForm } from '../features/projects/components/ProjectForm';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { PageLoader } from '../components/ui/Spinner';

export function ProjectsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { data: projects, isLoading, error } = useProjects();
  const { mutate: createProject, isPending: isCreating } = useCreateProject();

  if (isLoading) return <PageLoader />;
  if (error) return <div className="text-red-400">Failed to load projects.</div>;

  const handleCreateProject = (data: Parameters<typeof createProject>[0]) => {
    createProject(data, {
      onSuccess: () => {
        setIsCreateModalOpen(false);
      },
    });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Projects</h1>
          <p className="text-sm text-slate-400">Manage your team's projects and tasks.</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} leftIcon={
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        }>
          New Project
        </Button>
      </div>

      {projects && projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-xl bg-surface-900/50">
          <div className="mx-auto w-16 h-16 bg-surface-800 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-slate-200 mb-2">No projects yet</h3>
          <p className="text-slate-400 mb-6 max-w-sm mx-auto">
            Create your first project to start organizing tasks and collaborating with your team.
          </p>
          <Button onClick={() => setIsCreateModalOpen(true)}>Create Project</Button>
        </div>
      )}

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => !isCreating && setIsCreateModalOpen(false)}
        title="Create New Project"
      >
        <ProjectForm
          onSubmit={handleCreateProject}
          isLoading={isCreating}
          submitText="Create Project"
        />
      </Modal>
    </div>
  );
}
