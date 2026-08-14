"""
ai-service/routes/tasks.py

FastAPI router for AI task-related endpoints.
This is the Python equivalent of Express's task.routes.ts.
"""

import logging
from fastapi import APIRouter, HTTPException
from schemas.task_schemas import TaskClassifyRequest, TaskClassifyResponse
from services.classifier import classify_task_priority

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post(
    "/classify-priority",
    response_model=TaskClassifyResponse,
    summary="Classify Task Priority",
    description="Accepts a task title and description, returns an AI-suggested priority level with confidence score and reasoning.",
)
async def classify_priority(payload: TaskClassifyRequest) -> TaskClassifyResponse:
    """
    Called internally by the Node.js backend when a new task is created.
    The frontend never calls this endpoint directly.
    """
    try:
        logger.info(f"Classifying priority for task: '{payload.title}'")
        result = classify_task_priority(payload.title, payload.description or "")
        logger.info(f"Classification result: {result.priority} ({result.confidence:.0%} confidence)")
        return result

    except ValueError as e:
        # JSON parsing error from the model response
        logger.error(f"Failed to parse model response: {e}")
        raise HTTPException(status_code=502, detail="AI model returned an invalid response. Please retry.")

    except Exception as e:
        logger.error(f"Groq API error: {e}")
        raise HTTPException(status_code=503, detail="AI service is temporarily unavailable.")
