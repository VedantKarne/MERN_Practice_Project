/**
 * services/ai.service.ts
 *
 * Encapsulates all communication with the FastAPI AI Microservice.
 * Includes graceful degradation so the Node.js backend continues to function
 * perfectly even if the Python AI service is down.
 */

import { env } from '../config/env';

export interface AIClassifyResult {
  priority: 'low' | 'medium' | 'high' | 'urgent' | null;
  confidence: number;
  aiScore: number | null;
  reasoning: string;
}

export const aiService = {
  /**
   * Calls the FastAPI microservice to classify task priority.
   * Fails silently (graceful degradation) on error.
   */
  async classifyTaskPriority(title: string, description: string): Promise<AIClassifyResult> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      const response = await fetch(`${env.AI_SERVICE_URL}/ai/classify-priority`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const rawData = await response.json();
      return {
        priority: rawData.priority,
        confidence: rawData.confidence,
        aiScore: rawData.ai_score ?? null,
        reasoning: rawData.reasoning,
      };
    } catch (error: any) {
      // Log the error but don't throw it (graceful degradation)
      console.error(`[WARN] AI Service unavailable or failed: ${error.message}`);
      return {
        priority: null,
        confidence: 0,
        aiScore: null,
        reasoning: 'AI service unavailable',
      };
    }
  },
};
