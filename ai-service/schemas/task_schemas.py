"""
ai-service/schemas/task_schemas.py

Pydantic models for request and response validation.
This is the Python equivalent of Zod schemas in the Node.js backend.
"""

from pydantic import BaseModel
from typing import Literal, Optional


class TaskClassifyRequest(BaseModel):
    """
    Payload sent by Node.js when asking AI to classify a task's priority.
    """
    title: str
    description: Optional[str] = ""


class TaskClassifyResponse(BaseModel):
    """
    Response returned to Node.js with the AI's priority suggestion.
    priority: one of the four values matching the Task model's enum.
    confidence: 0.0 to 1.0 — how confident the model is.
    ai_score: 0-100 integer used by the frontend max-heap to rank tasks.
      Score formula: priority_base (urgent=75, high=50, medium=25, low=0)
                   + confidence_bonus (confidence * 25)
    reasoning: a short explanation shown to the user.
    """
    priority: Literal["low", "medium", "high", "urgent"]
    confidence: float
    ai_score: int
    reasoning: str
