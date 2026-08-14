/**
 * features/tasks/components/TaskBoard.tsx
 *
 * A Kanban-style board rendering tasks in columns.
 * Tasks within each column are sorted by AI score (descending) when available.
 */

import React from 'react';
import { Task, TaskStatus } from '../../../types/task.types';
import { TaskCard } from './TaskCard';
import { AIHeap } from '../hooks/useAIPriorityHeap';

interface TaskBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  aiHeap?: AIHeap;
}

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'in_review', title: 'In Review' },
  { id: 'done', title: 'Done' },
];

export function TaskBoard({ tasks, onTaskClick, aiHeap }: TaskBoardProps) {
  // Group tasks by status
  const groupedTasks = tasks.reduce(
    (acc, task) => {
      if (!acc[task.status]) acc[task.status] = [];
      acc[task.status].push(task);
      return acc;
    },
    { todo: [], in_progress: [], in_review: [], done: [] } as Record<TaskStatus, Task[]>
  );

  const getSortedTasks = (columnTasks: Task[]): Task[] => {
    if (aiHeap) return aiHeap.sortByScore(columnTasks);
    return columnTasks;
  };

  return (
    <div className="flex gap-6 overflow-x-auto pb-4 h-full min-h-[500px]">
      {COLUMNS.map((column) => {
        const sorted = getSortedTasks(groupedTasks[column.id]);
        return (
          <div key={column.id} className="flex-shrink-0 w-80 flex flex-col bg-surface-900/50 rounded-xl">
            <div className="p-4 flex items-center justify-between border-b border-white/5">
              <h3 className="font-semibold text-slate-200">{column.title}</h3>
              <span className="bg-surface-800 text-slate-400 text-xs py-0.5 px-2 rounded-full font-medium">
                {sorted.length}
              </span>
            </div>
            
            <div className="p-3 flex-1 overflow-y-auto space-y-3">
              {sorted.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onClick={onTaskClick}
                  aiScore={aiHeap?.getScore(task._id)}
                />
              ))}
              
              {sorted.length === 0 && (
                <div className="h-24 flex items-center justify-center border-2 border-dashed border-white/5 rounded-lg text-slate-500 text-sm">
                  No tasks
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
