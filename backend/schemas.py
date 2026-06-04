"""
Pydantic schemas for all models
"""
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ─── User ────────────────────────────────────────────────────────────────────
class UserBase(BaseModel):
    email: str
    name: Optional[str] = None
    picture: Optional[str] = None

class UserCreate(UserBase):
    pass

class UserOut(UserBase):
    id: str
    is_active: bool
    role: str
    created_at: datetime
    class Config:
        from_attributes = True

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ─── Email ───────────────────────────────────────────────────────────────────
class EmailOut(BaseModel):
    id: str
    gmail_id: Optional[str]
    sender: str
    sender_name: Optional[str]
    subject: str
    body: str
    snippet: Optional[str]
    is_read: bool
    is_starred: bool
    is_processed: bool
    timestamp: datetime
    created_at: datetime
    classification: Optional["ClassificationOut"] = None
    draft_reply: Optional["DraftReplyOut"] = None
    meeting: Optional["MeetingOut"] = None
    class Config:
        from_attributes = True

class EmailListOut(BaseModel):
    emails: List[EmailOut]
    total: int
    page: int
    page_size: int


# ─── Classification ───────────────────────────────────────────────────────────
class ClassificationOut(BaseModel):
    id: str
    priority: str
    confidence_score: float
    reason: Optional[str]
    category: Optional[str]
    sentiment: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True

class ClassifyRequest(BaseModel):
    email_id: str


# ─── Draft Reply ─────────────────────────────────────────────────────────────
class DraftReplyOut(BaseModel):
    id: str
    draft_reply: str
    edited_reply: Optional[str]
    reply_mode: str
    status: str
    is_sent: bool
    sent_at: Optional[datetime]
    created_at: datetime
    class Config:
        from_attributes = True

class GenerateReplyRequest(BaseModel):
    email_id: str
    reply_mode: str = "professional"  # professional | formal | friendly | concise

class ApproveRequest(BaseModel):
    draft_id: str
    action: str                        # approved | rejected | edited
    edited_content: Optional[str] = None
    notes: Optional[str] = None


# ─── Meeting ──────────────────────────────────────────────────────────────────
class MeetingOut(BaseModel):
    id: str
    email_id: str
    meeting_detected: bool
    title: Optional[str]
    description: Optional[str]
    date: Optional[str]
    time: Optional[str]
    duration_minutes: Optional[str]
    participants: Optional[str]
    location: Optional[str]
    google_event_id: Optional[str]
    status: str
    created_at: datetime
    class Config:
        from_attributes = True

class ScheduleMeetingRequest(BaseModel):
    email_id: str


# ─── Analytics ────────────────────────────────────────────────────────────────
class AnalyticsOut(BaseModel):
    total_emails: int
    high_priority: int
    medium_priority: int
    low_priority: int
    spam: int
    pending_drafts: int
    approved_drafts: int
    rejected_drafts: int
    sent_emails: int
    meetings_scheduled: int
    meetings_detected: int
    processed_today: int
    avg_confidence: float
    priority_distribution: dict
    daily_volume: List[dict]


# ─── Settings ─────────────────────────────────────────────────────────────────
class SettingOut(BaseModel):
    id: str
    ollama_model: str
    reply_mode: str
    auto_classify: bool
    auto_generate_reply: bool
    max_emails_fetch: str
    gmail_connected: bool
    calendar_connected: bool
    notification_email: bool
    theme: str
    timezone: str
    class Config:
        from_attributes = True

class SettingUpdate(BaseModel):
    ollama_model: Optional[str] = None
    reply_mode: Optional[str] = None
    auto_classify: Optional[bool] = None
    auto_generate_reply: Optional[bool] = None
    max_emails_fetch: Optional[str] = None
    notification_email: Optional[bool] = None
    theme: Optional[str] = None
    timezone: Optional[str] = None


# ─── Agent State ──────────────────────────────────────────────────────────────
class AgentState(BaseModel):
    email_id: str
    sender: str
    subject: str
    body: str
    timestamp: str
    priority: Optional[str] = None
    confidence_score: Optional[float] = None
    reason: Optional[str] = None
    draft_reply: Optional[str] = None
    reply_mode: str = "professional"
    meeting_detected: Optional[bool] = None
    meeting_date: Optional[str] = None
    meeting_time: Optional[str] = None
    participants: Optional[List[str]] = None
    error: Optional[str] = None


# Allow forward refs
EmailOut.model_rebuild()
