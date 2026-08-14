/**
 * features/tasks/components/TaskCard.tsx
 */

import React from 'react';
import { Task } from '../../../types/task.types';
import { Card } from '../../../components/ui/Card';
import { Badge, priorityVariant } from '../../../components/ui/Badge';
import { Avatar } from '../../../components/ui/Avatar';
import { formatDate } from '../../../utils/formatDate';
import { cn } from '../../../utils/cn';

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
  aiScore?: number | null;
}

export function TaskCard({ task, onClick, aiScore }: TaskCardProps) {
  const score = aiScore ?? task.aiScore;
  return (
    <Card 
      padding="sm" 
      className="cursor-pointer hover:border-brand-500/50 hover:shadow-brand-500/10 transition-all active:scale-[0.98]"
      onClick={() => onClick(task)}
    >
      <div className="flex flex-wrap gap-2 mb-2 items-center">
        <Badge variant={priorityVariant[task.priority]}>
          {task.priority}
        </Badge>
        {task.tags.map(tag => (
          <Badge key={tag} variant="purple" className="truncate max-w-[100px]">
            {tag}
          </Badge>
        ))}
        {/* AI Score chip — shows the computed AI urgency score */}
        {score != null && (
          <span
            title="AI Priority Score (0-100)"
            className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 tracking-wide"
          >
            ✨ {score}
          </span>
        )}
      </div>
      
      <h4 className="text-slate-100 font-medium text-sm mb-2 line-clamp-2">
        {task.title}
      </h4>
      
      <div className="flex items-center justify-between mt-4">
        <div className="flex -space-x-2">
          {task.assignee ? (
            <Avatar 
              name={task.assignee.name} 
              avatar={task.assignee.avatar} 
              size="sm" 
              className="border-2 border-surface-850 relative z-10"
            />
          ) : (
            <div className="h-7 w-7 rounded-full bg-surface-800 border-2 border-surface-850 flex items-center justify-center text-slate-500 relative z-10">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          )}
        </div>
        
        {task.dueDate && (
          <div className={cn(
            "text-xs flex items-center gap-1",
            new Date(task.dueDate) < new Date() && task.status !== 'done' 
              ? "text-red-400" 
              : "text-slate-500"
          )}>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDate(task.dueDate)}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
