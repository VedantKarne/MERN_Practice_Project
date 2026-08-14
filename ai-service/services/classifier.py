"""
ai-service/services/classifier.py

The ML business logic for task priority classification.

CURRENT IMPLEMENTATION: Groq API (llama-3.3-70b-versatile)
FUTURE PHASE 2: Replace the groq call with a local HuggingFace
  zero-shot-classification pipeline for free, offline inference.
FUTURE PHASE 3: Replace with a self-trained sklearn model loaded
  from a joblib file, trained on exported TaskFlow data.

WHY GROQ:
  Groq is extremely fast (low latency LLM inference) and has a
  generous free tier, making it perfect for a development/portfolio project.
"""

import json
import os
import re
from groq import Groq
from dotenv import load_dotenv
from schemas.task_schemas import TaskClassifyResponse

load_dotenv()

# Initialize the Groq client once at module load — not per request
_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

SYSTEM_PROMPT = """
You are a task priority classifier for a project management application.
Your job is to analyze a task's title and description and determine its priority level.

Priority levels (pick exactly one):
- "low": Routine, non-urgent tasks. Can wait days or weeks. Example: "Update README", "Clean up old CSS".
- "medium": Standard tasks with a normal timeline. No critical impact if slightly delayed. Example: "Add user settings page", "Write unit tests for auth".
- "high": Important tasks affecting core functionality or users. Should be done soon. Example: "Fix broken navigation", "Users cannot upload files".
- "urgent": Critical issues requiring immediate attention. Production-breaking bugs, security vulnerabilities, or hard deadlines. Example: "App crashes on login for all users", "Payment endpoint returning 500".

You MUST respond with ONLY a valid JSON object in this exact format (no extra text, no markdown):
{
  "priority": "low" | "medium" | "high" | "urgent",
  "confidence": <float between 0.0 and 1.0>,
  "reasoning": "<one sentence explaining why you chose this priority>"
}
""".strip()

# Scoring formula: base score by priority + confidence bonus
# Total range: 0 (low, 0% confidence) → 100 (urgent, 100% confidence)
PRIORITY_BASE_SCORES = {
    "low": 0,
    "medium": 25,
    "high": 50,
    "urgent": 75,
}


def classify_task_priority(title: str, description: str) -> TaskClassifyResponse:
    """
    Calls the Groq API to classify a task's priority based on its title and description.
    Returns a TaskClassifyResponse with priority, confidence, and reasoning.

    Raises:
        Exception: If the Groq API call fails or returns unparseable JSON.
    """
    user_message = f"Task Title: {title}\nTask Description: {description or 'No description provided.'}"

    chat_completion = _client.chat.completions.create(
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
        model="llama-3.3-70b-versatile",
        temperature=0.2,         # Low temperature = more deterministic, consistent outputs
        max_completion_tokens=150,
    )

    raw_content = chat_completion.choices[0].message.content.strip()

    # Strip any accidental markdown code fences the model might add
    raw_content = re.sub(r"```json|```", "", raw_content).strip()

    parsed = json.loads(raw_content)
    priority = parsed["priority"]
    confidence = float(parsed["confidence"])

    # Compute the composite ai_score (0–100)
    # Higher priority level + higher confidence = higher score
    base = PRIORITY_BASE_SCORES.get(priority, 0)
    ai_score = round(base + confidence * 25)

    return TaskClassifyResponse(
        priority=priority,
        confidence=confidence,
        ai_score=ai_score,
        reasoning=parsed["reasoning"],
    )
