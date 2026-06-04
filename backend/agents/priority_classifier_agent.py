"""
Agent 2: Priority Classification Agent
Uses Ollama LLM to classify email priority: high | medium | low | spam
"""
import logging
from agents.types import EmailWorkflowState
from services.ollama_service import ollama_service

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert email priority classifier for professionals.
Classify emails into: high, medium, low, or spam.

Rules:
- high: Job opportunities, client requests, urgent deadlines, important business
- medium: Meetings, collaborations, follow-ups, informational
- low: Personal/social, newsletters with value, FYI emails
- spam: Marketing, promotions, unsolicited bulk emails

Respond with ONLY valid JSON."""

CLASSIFY_PROMPT = """Classify this email:

From: {sender}
Subject: {subject}
Body: {body}

Return JSON:
{{
  "priority": "high|medium|low|spam",
  "confidence_score": 0.0-1.0,
  "reason": "one sentence explanation",
  "category": "work|personal|academic|career|marketing|finance|social|other",
  "sentiment": "positive|neutral|negative"
}}"""


async def priority_classifier_node(state: EmailWorkflowState) -> EmailWorkflowState:
    """Use LLM to classify email priority."""
    logger.info(f"[PriorityClassifier] Classifying email: {state['email_id']}")

    prompt = CLASSIFY_PROMPT.format(
        sender=state["sender"],
        subject=state["subject"],
        body=state["body"][:2000],
    )

    try:
        result = await ollama_service.generate_json(prompt, SYSTEM_PROMPT)
        state["priority"] = result.get("priority", "medium")
        state["confidence_score"] = float(result.get("confidence_score", 0.5))
        state["reason"] = result.get("reason", "")
        state["category"] = result.get("category", "other")
        state["sentiment"] = result.get("sentiment", "neutral")
        logger.info(f"[PriorityClassifier] Priority: {state['priority']} ({state['confidence_score']:.2f})")
    except Exception as e:
        logger.error(f"[PriorityClassifier] Error: {e}")
        # Fallback classification
        state["priority"] = "medium"
        state["confidence_score"] = 0.5
        state["reason"] = "Classification failed, defaulting to medium"
        state["category"] = "other"
        state["sentiment"] = "neutral"

    return state
