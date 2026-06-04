"""
Agent 4: Meeting Scheduler Agent
Detects meeting requests and extracts date/time/participants
"""
import logging
from agents.types import EmailWorkflowState
from services.ollama_service import ollama_service

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert at detecting meeting requests in emails and extracting scheduling information.
Respond ONLY with valid JSON."""

MEETING_PROMPT = """Analyze this email and detect if it contains a meeting request, scheduling, or appointment.

From: {sender}
Subject: {subject}
Body: {body}

Return JSON:
{{
  "meeting_detected": true/false,
  "title": "brief meeting title or null",
  "date": "YYYY-MM-DD or null (use relative dates from today: {today})",
  "time": "HH:MM (24h) or null",
  "duration_minutes": "30|60|90|120 or null",
  "participants": ["email@example.com"] or [],
  "location": "location or 'Google Meet' or null"
}}

Only set meeting_detected=true if there is a clear request to meet, schedule a call, or set up an appointment."""


async def meeting_scheduler_node(state: EmailWorkflowState) -> EmailWorkflowState:
    """Detect and extract meeting information from email."""
    logger.info(f"[MeetingScheduler] Checking for meeting in email: {state['email_id']}")

    from datetime import datetime
    today = datetime.utcnow().strftime("%Y-%m-%d")

    prompt = MEETING_PROMPT.format(
        sender=state["sender"],
        subject=state["subject"],
        body=state["body"][:2000],
        today=today,
    )

    try:
        result = await ollama_service.generate_json(prompt, SYSTEM_PROMPT)
        state["meeting_detected"] = result.get("meeting_detected", False)

        if state["meeting_detected"]:
            state["meeting_title"] = result.get("title")
            state["meeting_date"] = result.get("date")
            state["meeting_time"] = result.get("time")
            state["duration_minutes"] = str(result.get("duration_minutes", "60"))
            participants = result.get("participants", [])
            # Always include the original sender
            if state["sender"] not in participants:
                participants.append(state["sender"])
            state["participants"] = participants
            logger.info(f"[MeetingScheduler] Meeting detected: {state['meeting_title']} on {state['meeting_date']}")
        else:
            logger.info("[MeetingScheduler] No meeting request detected")

    except Exception as e:
        logger.error(f"[MeetingScheduler] Error: {e}")
        state["meeting_detected"] = False

    return state
