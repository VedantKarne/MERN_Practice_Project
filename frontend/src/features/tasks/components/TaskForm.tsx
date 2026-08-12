/**
 * features/tasks/components/TaskForm.tsx
 */

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { TaskStatus, TaskPriority, CreateTaskData } from '../../../types/task.types';
import { ProjectMember } from '../../../types/project.types';

const taskSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(200),
  description: z.string().max(2000).optional(),
  assignee: z.string().optional().nullable(),
  status: z.enum(['todo', 'in_progress', 'in_review', 'done']).default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  dueDate: z.string().optional().nullable(),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskFormProps {
  initialData?: Partial<TaskFormData>;
  projectMembers: ProjectMember[];
  onSubmit: (data: CreateTaskData) => void;
  isLoading: boolean;
  submitText: string;
}

export function TaskForm({
  initialData,
  projectMembers,
  onSubmit,
  isLoading,
  submitText,
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      assignee: initialData?.assignee || '',
      status: (initialData?.status as TaskStatus) || 'todo',
      priority: (initialData?.priority as TaskPriority) || 'medium',
      // Format date to YYYY-MM-DD for input type="date"
      dueDate: initialData?.dueDate
        ? new Date(initialData.dueDate).toISOString().split('T')[0]
        : '',
    },
  });

  const handleFormSubmit = (data: TaskFormData) => {
    // Convert empty string back to null for the API
    const formattedData: CreateTaskData = {
      ...data,
      assignee: data.assignee || null,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : null,
      tags: [], // Keep it simple for this form
    };
    onSubmit(formattedData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        id="title"
        label="Task Title"
        placeholder="What needs to be done?"
        {...register('title')}
        error={errors.title?.message}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-slate-300">
          Description (Optional)
        </label>
        <textarea
          id="description"
          rows={3}
          className="w-full rounded-lg border border-white/10 bg-surface-800 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all resize-none"
          placeholder="Add more details..."
          {...register('description')}
        />
        {errors.description && (
          <p className="text-xs text-red-400">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="status" className="text-sm font-medium text-slate-300">
            Status
          </label>
          <select
            id="status"
            className="w-full rounded-lg border border-white/10 bg-surface-800 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            {...register('status')}
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="in_review">In Review</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="priority" className="text-sm font-medium text-slate-300">
            Priority
          </label>
          <select
            id="priority"
            className="w-full rounded-lg border border-white/10 bg-surface-800 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            {...register('priority')}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="assignee" className="text-sm font-medium text-slate-300">
            Assignee
          </label>
          <select
            id="assignee"
            className="w-full rounded-lg border border-white/10 bg-surface-800 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            {...register('assignee')}
          >
            <option value="">Unassigned</option>
            {projectMembers.map((m) => (
              <option key={m.user._id} value={m.user._id}>
                {m.user.name}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="dueDate"
          type="date"
          label="Due Date"
          {...register('dueDate')}
        />
      </div>

      <div className="pt-4 flex justify-end">
        <Button type="submit" isLoading={isLoading}>
          {submitText}
        </Button>
      </div>
    </form>
  );
}
