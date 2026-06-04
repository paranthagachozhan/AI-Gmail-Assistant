"""
Agent 1: Email Reader Agent
Reads and validates email data, stores to DB if needed.
"""
import logging
from agents.types import EmailWorkflowState

logger = logging.getLogger(__name__)


async def email_reader_node(state: EmailWorkflowState) -> EmailWorkflowState:
    """
    Validates and enriches email data.
    In a live setup this fetches from Gmail; in workflow mode the data is pre-loaded.
    """
    logger.info(f"[EmailReaderAgent] Processing email: {state['email_id']}")

    # Basic validation
    if not state.get("body"):
        state["error"] = "Email body is empty"
        state["skip_reply"] = True
        state["skip_meeting"] = True
        return state

    # Clean up body
    body = state["body"].strip()
    # Truncate very long emails to avoid LLM token limits
    if len(body) > 4000:
        body = body[:4000] + "\n\n[... email truncated ...]"
        state["body"] = body

    logger.info(f"[EmailReaderAgent] Email validated — sender: {state['sender']}, subject: {state['subject']}")
    return state
