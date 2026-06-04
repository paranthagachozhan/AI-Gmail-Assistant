"""
Shared type definitions for the email workflow
"""
from typing import TypedDict, Optional, List


class EmailWorkflowState(TypedDict):
    """Shared state passed between all agents."""
    email_id: str
    sender: str
    subject: str
    body: str
    timestamp: str
    # Classification
    priority: Optional[str]
    confidence_score: Optional[float]
    reason: Optional[str]
    category: Optional[str]
    sentiment: Optional[str]
    # Reply
    draft_reply: Optional[str]
    reply_mode: str
    # Meeting
    meeting_detected: Optional[bool]
    meeting_date: Optional[str]
    meeting_time: Optional[str]
    meeting_title: Optional[str]
    participants: Optional[List[str]]
    duration_minutes: Optional[str]
    # Control flow
    skip_reply: bool
    skip_meeting: bool
    error: Optional[str]
    completed: bool
