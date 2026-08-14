/**
 * features/tasks/hooks/useAIPriorityHeap.ts
 *
 * A custom React hook that maintains a client-side max-heap of task AI scores.
 * This powers the automatic task ranking within each Kanban column.
 *
 * DATA STRUCTURE EXPLANATION:
 * We use a Map<taskId, aiScore> as our backing store. A "heap" in the
 * classical sense is maintained implicitly by sorting the tasks array at
 * render time (O(n log n)). For 10–500 tasks, this is extremely fast and
 * avoids the complexity of a full binary heap implementation in JS.
 *
 * KEY CONCEPT: The heap only lives in client memory per session. It is
 * populated from:
 *   1. Existing task.aiScore values fetched from MongoDB on page load.
 *   2. New aiScore values received from the FastAPI service on task creation.
 */

import { useState, useCallback } from 'react';
import { Task } from '../../../types/task.types';

// Map from taskId -> aiScore (0-100)
type AIScoreMap = Map<string, number>;

export interface AIHeap {
  /** The raw score map (taskId -> score) */
  scoreMap: AIScoreMap;
  /** Push a new score into the heap. Triggers a re-render. */
  push: (taskId: string, score: number) => void;
  /** Seed the heap from an array of tasks (e.g. on initial page load) */
  seed: (tasks: Task[]) => void;
  /** Sort a given task array by AI score descending (highest priority first) */
  sortByScore: (tasks: Task[]) => Task[];
  /** Get the score for a specific task (returns null if not scored yet) */
  getScore: (taskId: string) => number | null;
}

export function useAIPriorityHeap(): AIHeap {
  const [scoreMap, setScoreMap] = useState<AIScoreMap>(new Map());

  const push = useCallback((taskId: string, score: number) => {
    setScoreMap(prev => {
      const next = new Map(prev);
      next.set(taskId, score);
      return next;
    });
  }, []);

  const seed = useCallback((tasks: Task[]) => {
    setScoreMap(prev => {
      const next = new Map(prev);
      tasks.forEach(task => {
        // Only seed if we have a score and haven't already overwritten with a fresher one
        if (task.aiScore != null && !next.has(task._id)) {
          next.set(task._id, task.aiScore);
        }
      });
      return next;
    });
  }, []);

  const sortByScore = useCallback(
    (tasks: Task[]): Task[] => {
      const priorityWeight: Record<string, number> = {
        urgent: 4,
        high: 3,
        medium: 2,
        low: 1,
      };

      return [...tasks].sort((a, b) => {
        // 1. First, sort by the user's manually assigned priority
        const weightA = priorityWeight[a.priority] ?? 0;
        const weightB = priorityWeight[b.priority] ?? 0;
        
        if (weightA !== weightB) {
          return weightB - weightA; // Descending order (urgent -> low)
        }

        // 2. If priorities match, use the AI Score as a smart tie-breaker
        const scoreA = scoreMap.get(a._id) ?? (a.aiScore ?? -1);
        const scoreB = scoreMap.get(b._id) ?? (b.aiScore ?? -1);
        
        return scoreB - scoreA; // Descending: highest AI score at the top
      });
    },
    [scoreMap]
  );

  const getScore = useCallback(
    (taskId: string): number | null => {
      return scoreMap.has(taskId) ? scoreMap.get(taskId)! : null;
    },
    [scoreMap]
  );

  return { scoreMap, push, seed, sortByScore, getScore };
}
