/**
 * types/ai.types.ts
 */

import { TaskPriority } from './task.types';

export interface AISuggestion {
  priority: TaskPriority;
  confidence: number;
  reasoning: string;
}
