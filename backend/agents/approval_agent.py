"""
Agent 5: Approval Agent
Prepares the final state for human review — does NOT auto-send
"""
import logging
from agents.types import EmailWorkflowState

logger = logging.getLogger(__name__)


async def approval_node(state: EmailWorkflowState) -> EmailWorkflowState:
    """
    Marks the workflow as ready for human approval.
    This agent intentionally does NOT send emails automatically.
    All send actions require explicit user approval via the UI.
    """
    logger.info(f"[ApprovalAgent] Preparing approval for email: {state['email_id']}")

    state["completed"] = True

    summary_parts = [f"Priority: {state.get('priority', 'unknown').upper()}"]
    if state.get("draft_reply"):
        summary_parts.append("Draft reply generated ✓")
    if state.get("meeting_detected"):
        summary_parts.append(f"Meeting detected: {state.get('meeting_title', 'Unknown')} on {state.get('meeting_date', 'TBD')}")

    logger.info(f"[ApprovalAgent] Ready for review — {' | '.join(summary_parts)}")
    return state


from agents.email_reader_agent import email_reader_node  # noqa — ensure importable
from agents.priority_classifier_agent import priority_classifier_node  # noqa
from agents.reply_generator_agent import reply_generator_node  # noqa
from agents.meeting_scheduler_agent import meeting_scheduler_node  # noqa
