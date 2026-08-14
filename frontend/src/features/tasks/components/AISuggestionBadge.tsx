import React, { useState } from 'react';
import { AISuggestion } from '../../../types/ai.types';
import { Task } from '../../../types/task.types';

interface AISuggestionBadgeProps {
  suggestion: AISuggestion;
  task: Task;
  onApply: (taskId: string, newPriority: AISuggestion['priority']) => void;
  onDismiss: () => void;
}

export function AISuggestionBadge({ suggestion, task, onApply, onDismiss }: AISuggestionBadgeProps) {
  const [isApplying, setIsApplying] = useState(false);

  // If the user already set it to the suggested priority manually, don't show the badge
  if (task.priority === suggestion.priority) {
    return null;
  }

  const handleApply = async () => {
    setIsApplying(true);
    await onApply(task._id, suggestion.priority);
    setIsApplying(false);
  };

  const formatPriority = (p: string) => p.charAt(0).toUpperCase() + p.slice(1);
  const confidencePercent = Math.round(suggestion.confidence * 100);

  return (
    <div className="mt-4 p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 flex items-start justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">✨</span>
          <h4 className="text-sm font-semibold text-indigo-300">
            AI Priority Suggestion: {formatPriority(suggestion.priority)}
          </h4>
          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-medium">
            {confidencePercent}% match
          </span>
        </div>
        <p className="text-sm text-slate-300 italic mb-3">"{suggestion.reasoning}"</p>
        
        <div className="flex gap-2">
          <button
            onClick={handleApply}
            disabled={isApplying}
            className="text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {isApplying ? 'Applying...' : 'Apply Suggestion'}
          </button>
          <button
            onClick={onDismiss}
            disabled={isApplying}
            className="text-xs px-3 py-1.5 bg-surface-700 hover:bg-surface-600 text-slate-300 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
