/**
 * pages/ProjectDetailPage.tsx
 *
 * This page acts as the dashboard for a single project.
 * It fetches the project details and its tasks, and provides the TaskBoard view.
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../features/projects/hooks/useProject';
import { useDeleteProject } from '../features/projects/hooks/useDeleteProject';
import { useTasks } from '../features/tasks/hooks/useTasks';
import { useCreateTask } from '../features/tasks/hooks/useCreateTask';
import { useUpdateTask } from '../features/tasks/hooks/useUpdateTask';
import { useDeleteTask } from '../features/tasks/hooks/useDeleteTask';
import { TaskBoard } from '../features/tasks/components/TaskBoard';
import { TaskForm } from '../features/tasks/components/TaskForm';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { PageLoader, Spinner } from '../components/ui/Spinner';
import { Task } from '../types/task.types';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Queries
  const { data: project, isLoading: isProjectLoading, error: projectError } = useProject(projectId!);
  const { data: tasks, isLoading: isTasksLoading } = useTasks(projectId!);

  // Mutations
  const { mutate: deleteProject, isPending: isDeletingProject } = useDeleteProject();
  const { mutate: createTask, isPending: isCreatingTask } = useCreateTask(projectId!);
  const { mutate: updateTask, isPending: isUpdatingTask } = useUpdateTask();
  const { mutate: deleteTask, isPending: isDeletingTask } = useDeleteTask();

  if (isProjectLoading || isTasksLoading) return <PageLoader />;
  if (projectError || !project) return <div className="text-red-400">Failed to load project details.</div>;

  const isAdmin = project.members.find(m => m.user._id === user?._id)?.role === 'admin';

  const handleCreateTask = (data: Parameters<typeof createTask>[0]) => {
    createTask(data, {
      onSuccess: () => setIsTaskModalOpen(false),
    });
  };

  const handleUpdateTask = (data: Parameters<typeof createTask>[0]) => {
    if (!selectedTask) return;
    updateTask({ taskId: selectedTask._id, projectId: projectId!, data }, {
      onSuccess: () => {
        setIsTaskModalOpen(false);
        setSelectedTask(null);
      },
    });
  };

  const handleDeleteTask = () => {
    if (!selectedTask) return;
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask({ taskId: selectedTask._id, projectId: projectId! }, {
        onSuccess: () => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        },
      });
    }
  };

  const handleDeleteProject = () => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      deleteProject(projectId!);
    }
  };

  const openNewTaskModal = () => {
    setSelectedTask(null);
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  return (
    <div className="animate-fade-in flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <div 
            className="w-5 h-5 rounded-md shadow-sm" 
            style={{ backgroundColor: project.color }} 
          />
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">{project.name}</h1>
            <p className="text-sm text-slate-400">{project.description || 'No description'}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isAdmin && (
            <Button 
              variant="danger" 
              size="sm" 
              onClick={handleDeleteProject}
              isLoading={isDeletingProject}
            >
              Delete Project
            </Button>
          )}
          <Button onClick={openNewTaskModal} leftIcon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }>
            New Task
          </Button>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 min-h-0">
        <TaskBoard 
          tasks={tasks || []} 
          onTaskClick={openEditTaskModal}
        />
      </div>

      {/* Create/Edit Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => {
          if (!isCreatingTask && !isUpdatingTask) {
            setIsTaskModalOpen(false);
            setSelectedTask(null);
          }
        }}
        title={selectedTask ? 'Edit Task' : 'Create New Task'}
        size="lg"
      >
        <TaskForm
          initialData={selectedTask || undefined}
          projectMembers={project.members}
          onSubmit={selectedTask ? handleUpdateTask : handleCreateTask}
          isLoading={isCreatingTask || isUpdatingTask}
          submitText={selectedTask ? 'Save Changes' : 'Create Task'}
        />
        
        {/* Delete task button inside edit modal */}
        {selectedTask && (
          <div className="mt-4 pt-4 border-t border-white/10 flex justify-start">
            <Button 
              variant="danger" 
              size="sm" 
              onClick={handleDeleteTask}
              isLoading={isDeletingTask}
              type="button"
            >
              Delete Task
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
