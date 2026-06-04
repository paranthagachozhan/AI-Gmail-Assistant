"""
LangGraph Agent Workflow — orchestrates all 5 agents as a state machine
"""
from typing import Annotated
from langgraph.graph import StateGraph, END
from agents.types import EmailWorkflowState
import logging

logger = logging.getLogger(__name__)

# Import agent nodes (after types to avoid circular imports)
from agents.email_reader_agent import email_reader_node
from agents.priority_classifier_agent import priority_classifier_node
from agents.reply_generator_agent import reply_generator_node
from agents.meeting_scheduler_agent import meeting_scheduler_node
from agents.approval_agent import approval_node


def should_skip_reply(state: EmailWorkflowState) -> str:
    """Route: skip reply generation for spam emails."""
    if state.get("priority") == "spam" or state.get("skip_reply"):
        return "skip_to_end"
    return "generate_reply"


def should_check_meeting(state: EmailWorkflowState) -> str:
    """Route: only check meetings for non-spam emails."""
    if state.get("priority") == "spam" or state.get("skip_meeting"):
        return "skip_meeting"
    return "check_meeting"


def build_email_workflow() -> StateGraph:
    """Build and compile the LangGraph email processing workflow."""
    workflow = StateGraph(EmailWorkflowState)

    # Add nodes
    workflow.add_node("read_email", email_reader_node)
    workflow.add_node("classify_priority", priority_classifier_node)
    workflow.add_node("generate_reply", reply_generator_node)
    workflow.add_node("check_meeting", meeting_scheduler_node)
    workflow.add_node("approval", approval_node)

    # Entry point
    workflow.set_entry_point("read_email")

    # Edges
    workflow.add_edge("read_email", "classify_priority")

    # Conditional routing after classification
    workflow.add_conditional_edges(
        "classify_priority",
        should_skip_reply,
        {
            "generate_reply": "generate_reply",
            "skip_to_end": "approval",
        },
    )

    # Conditional routing after reply generation
    workflow.add_conditional_edges(
        "generate_reply",
        should_check_meeting,
        {
            "check_meeting": "check_meeting",
            "skip_meeting": "approval",
        },
    )

    workflow.add_edge("check_meeting", "approval")
    workflow.add_edge("approval", END)

    return workflow.compile()


# Compiled workflow instance
email_workflow = build_email_workflow()


async def process_email(
    email_id: str,
    sender: str,
    subject: str,
    body: str,
    timestamp: str,
    reply_mode: str = "professional",
) -> EmailWorkflowState:
    """Run the full email processing workflow."""
    initial_state: EmailWorkflowState = {
        "email_id": email_id,
        "sender": sender,
        "subject": subject,
        "body": body,
        "timestamp": timestamp,
        "priority": None,
        "confidence_score": None,
        "reason": None,
        "category": None,
        "sentiment": None,
        "draft_reply": None,
        "reply_mode": reply_mode,
        "meeting_detected": None,
        "meeting_date": None,
        "meeting_time": None,
        "meeting_title": None,
        "participants": None,
        "duration_minutes": None,
        "skip_reply": False,
        "skip_meeting": False,
        "error": None,
        "completed": False,
    }

    logger.info(f"Starting workflow for email: {email_id}")
    try:
        result = await email_workflow.ainvoke(initial_state)
        logger.info(f"Workflow completed for email: {email_id}, priority: {result.get('priority')}")
        return result
    except Exception as e:
        logger.error(f"Workflow error for email {email_id}: {e}")
        initial_state["error"] = str(e)
        return initial_state
