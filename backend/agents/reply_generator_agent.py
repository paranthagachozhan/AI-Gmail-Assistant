"""
Agent 3: Reply Generation Agent
Uses Ollama LLM to generate a professional draft reply
"""
import logging
from agents.types import EmailWorkflowState
from services.ollama_service import ollama_service

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert email writer who crafts professional, contextually appropriate email replies.
Write replies that are clear, concise, and match the requested tone."""

REPLY_PROMPTS = {
    "professional": """Write a professional email reply to the following email.
Keep it business-appropriate, clear, and action-oriented.
Do NOT include a subject line or "Subject:" prefix.
Start with a proper greeting. End with a professional closing.

Original Email:
From: {sender}
Subject: {subject}
Body: {body}

Write the reply body only (no subject line):""",

    "formal": """Write a highly formal, respectful email reply.
Use formal language, proper titles, and maintain strict professional etiquette.
Do NOT include a subject line.

Original Email:
From: {sender}
Subject: {subject}
Body: {body}

Write the formal reply body only:""",

    "friendly": """Write a warm, friendly, and conversational email reply.
Be personable and approachable while remaining appropriate.
Do NOT include a subject line.

Original Email:
From: {sender}
Subject: {subject}
Body: {body}

Write the friendly reply body only:""",

    "concise": """Write an extremely concise, to-the-point email reply in 3-5 sentences max.
Only include the most essential information.
Do NOT include a subject line.

Original Email:
From: {sender}
Subject: {subject}
Body: {body}

Write the concise reply body only:""",
}


async def reply_generator_node(state: EmailWorkflowState) -> EmailWorkflowState:
    """Generate a draft reply using LLM."""
    logger.info(f"[ReplyGenerator] Generating reply for email: {state['email_id']}")

    reply_mode = state.get("reply_mode", "professional")
    prompt_template = REPLY_PROMPTS.get(reply_mode, REPLY_PROMPTS["professional"])

    prompt = prompt_template.format(
        sender=state["sender"],
        subject=state["subject"],
        body=state["body"][:2000],
    )

    try:
        reply = await ollama_service.generate(prompt, SYSTEM_PROMPT)
        # Clean up common artifacts
        reply = reply.strip()
        if reply.startswith("Subject:"):
            lines = reply.split("\n")
            reply = "\n".join(lines[1:]).strip()
        state["draft_reply"] = reply
        logger.info(f"[ReplyGenerator] Reply generated ({len(reply)} chars)")
    except Exception as e:
        logger.error(f"[ReplyGenerator] Error: {e}")
        state["draft_reply"] = (
            f"Thank you for your email regarding '{state['subject']}'. "
            "I will review your message and get back to you shortly.\n\nBest regards"
        )

    return state
