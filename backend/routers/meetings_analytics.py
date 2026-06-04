"""
Meetings & Analytics Routers
"""
import json
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models.meeting import Meeting
from models.email import Email
from models.classification import Classification
from models.draft_reply import DraftReply
from schemas import ScheduleMeetingRequest, MeetingOut
from auth.jwt_handler import get_or_create_demo_user
from config import settings
from services.mock_data import MOCK_EMAILS, MOCK_ANALYTICS
from datetime import datetime

meetings_router = APIRouter(prefix="/meetings", tags=["meetings"])
analytics_router = APIRouter(prefix="/analytics", tags=["analytics"])
logger = logging.getLogger(__name__)


# ─── Meetings ────────────────────────────────────────────────────────────────

@meetings_router.get("")
async def list_meetings(db: Session = Depends(get_db)):
    if settings.DEMO_MODE:
        now = datetime.utcnow()
        meetings = []
        for m in MOCK_EMAILS:
            mtg = m.get("meeting")
            if mtg and mtg.get("meeting_detected"):
                meetings.append({
                    "id": f"mtg-{m['id']}",
                    "email_id": m["id"],
                    "meeting_detected": True,
                    "title": mtg.get("title"),
                    "description": None,
                    "date": mtg.get("date"),
                    "time": mtg.get("time"),
                    "duration_minutes": mtg.get("duration_minutes"),
                    "participants": mtg.get("participants"),
                    "location": None,
                    "google_event_id": None,
                    "status": mtg.get("status", "suggested"),
                    "created_at": now.isoformat(),
                    "sender": m["sender"],
                    "sender_name": m.get("sender_name"),
                    "subject": m["subject"],
                })
        return {"meetings": meetings, "total": len(meetings)}

    user = get_or_create_demo_user(db)
    meetings = (
        db.query(Meeting)
        .join(Email, Meeting.email_id == Email.id)
        .filter(Email.user_id == user.id, Meeting.meeting_detected == True)
        .all()
    )
    return {"meetings": meetings, "total": len(meetings)}


@meetings_router.post("/schedule")
async def schedule_meeting(req: ScheduleMeetingRequest, db: Session = Depends(get_db)):
    if settings.DEMO_MODE:
        found = next((m for m in MOCK_EMAILS if m["id"] == req.email_id), None)
        if not found:
            raise HTTPException(status_code=404, detail="Email not found")
        mtg = found.get("meeting", {})
        return {
            "message": "Demo mode: Meeting would be created in Google Calendar",
            "meeting": mtg,
            "google_event_id": "demo-event-123",
        }

    meeting = db.query(Meeting).filter(Meeting.email_id == req.email_id).first()
    if not meeting or not meeting.meeting_detected:
        raise HTTPException(status_code=400, detail="No meeting detected for this email")

    user = get_or_create_demo_user(db)
    if not user.calendar_token:
        raise HTTPException(status_code=400, detail="Google Calendar not connected")

    from services.calendar_service import CalendarService
    cal = CalendarService(user.calendar_token)
    participants = json.loads(meeting.participants or "[]")
    event = cal.create_event(
        title=meeting.title or "Meeting",
        description=f"Scheduled via AI Email Assistant",
        date=meeting.date,
        time=meeting.time or "10:00",
        duration_minutes=int(meeting.duration_minutes or 60),
        participants=participants,
    )
    meeting.google_event_id = event.get("id")
    meeting.status = "confirmed"
    db.commit()
    return {"message": "Meeting created in Google Calendar", "event_id": event.get("id"), "event_link": event.get("htmlLink")}


@meetings_router.get("/detect/{email_id}")
async def detect_meeting(email_id: str, db: Session = Depends(get_db)):
    """Run meeting detection on an email."""
    if settings.DEMO_MODE:
        found = next((m for m in MOCK_EMAILS if m["id"] == email_id), None)
        if not found:
            raise HTTPException(status_code=404, detail="Email not found")
        return found.get("meeting", {"meeting_detected": False})

    email = db.query(Email).filter(Email.id == email_id).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    from agents.meeting_scheduler_agent import meeting_scheduler_node
    from agents.workflow import EmailWorkflowState
    state = EmailWorkflowState(
        email_id=email.id, sender=email.sender, subject=email.subject,
        body=email.body, timestamp=str(email.timestamp), reply_mode="professional",
        skip_reply=True, skip_meeting=False, completed=False,
    )
    result = await meeting_scheduler_node(state)
    return {"meeting_detected": result.get("meeting_detected"), "date": result.get("meeting_date"),
            "time": result.get("meeting_time"), "participants": result.get("participants")}


# ─── Analytics ───────────────────────────────────────────────────────────────

@analytics_router.get("")
async def get_analytics(db: Session = Depends(get_db)):
    if settings.DEMO_MODE:
        return MOCK_ANALYTICS

    user = get_or_create_demo_user(db)
    emails = db.query(Email).filter(Email.user_id == user.id)
    total = emails.count()

    priority_counts = (
        db.query(Classification.priority, func.count(Classification.id))
        .join(Email, Classification.email_id == Email.id)
        .filter(Email.user_id == user.id)
        .group_by(Classification.priority)
        .all()
    )
    priority_dist = {p: c for p, c in priority_counts}

    draft_counts = (
        db.query(DraftReply.status, func.count(DraftReply.id))
        .join(Email, DraftReply.email_id == Email.id)
        .filter(Email.user_id == user.id)
        .group_by(DraftReply.status)
        .all()
    )
    draft_dist = {s: c for s, c in draft_counts}

    meetings = db.query(Meeting).join(Email, Meeting.email_id == Email.id).filter(
        Email.user_id == user.id
    )
    avg_conf = db.query(func.avg(Classification.confidence_score)).join(
        Email, Classification.email_id == Email.id
    ).filter(Email.user_id == user.id).scalar() or 0.0

    return {
        "total_emails": total,
        "high_priority": priority_dist.get("high", 0),
        "medium_priority": priority_dist.get("medium", 0),
        "low_priority": priority_dist.get("low", 0),
        "spam": priority_dist.get("spam", 0),
        "pending_drafts": draft_dist.get("pending", 0),
        "approved_drafts": draft_dist.get("approved", 0),
        "rejected_drafts": draft_dist.get("rejected", 0),
        "sent_emails": draft_dist.get("sent", 0),
        "meetings_scheduled": meetings.filter(Meeting.status == "confirmed").count(),
        "meetings_detected": meetings.filter(Meeting.meeting_detected == True).count(),
        "processed_today": 0,
        "avg_confidence": round(float(avg_conf), 3),
        "priority_distribution": priority_dist,
        "daily_volume": [],
    }


@analytics_router.get("/settings")
async def get_settings(db: Session = Depends(get_db)):
    from models.setting import Setting
    user = get_or_create_demo_user(db)
    setting = db.query(Setting).filter(Setting.user_id == user.id).first()
    if not setting:
        setting = Setting(user_id=user.id)
        db.add(setting)
        db.commit()
    return setting


@analytics_router.put("/settings")
async def update_settings(updates: dict, db: Session = Depends(get_db)):
    from models.setting import Setting
    user = get_or_create_demo_user(db)
    setting = db.query(Setting).filter(Setting.user_id == user.id).first()
    if not setting:
        setting = Setting(user_id=user.id)
        db.add(setting)
    for k, v in updates.items():
        if hasattr(setting, k):
            setattr(setting, k, v)
    db.commit()
    return {"message": "Settings updated", "settings": {c.name: getattr(setting, c.name) for c in setting.__table__.columns}}
