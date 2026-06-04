"""
Emails Router — CRUD + Gmail fetch + agent processing
"""
import json
import logging
import uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from database import get_db
from models.email import Email
from models.classification import Classification
from models.draft_reply import DraftReply
from models.meeting import Meeting
from models.setting import Setting
from auth.jwt_handler import get_or_create_demo_user
from schemas import EmailOut, EmailListOut, ClassifyRequest, GenerateReplyRequest
from config import settings
from services.mock_data import MOCK_EMAILS

router = APIRouter(prefix="/emails", tags=["emails"])
logger = logging.getLogger(__name__)


def _mock_email_to_out(m: dict, idx: int = 0) -> dict:
    """Convert mock dict to EmailOut-compatible dict."""
    clf = m.get("classification")
    draft = m.get("draft_reply")
    meeting = m.get("meeting")
    now = datetime.utcnow()
    return {
        "id": m["id"],
        "gmail_id": m.get("gmail_id"),
        "sender": m["sender"],
        "sender_name": m.get("sender_name"),
        "subject": m["subject"],
        "body": m["body"],
        "snippet": m.get("snippet"),
        "is_read": m.get("is_read", False),
        "is_starred": m.get("is_starred", False),
        "is_processed": m.get("is_processed", False),
        "timestamp": m.get("timestamp", now).isoformat() if isinstance(m.get("timestamp"), datetime) else str(m.get("timestamp", now)),
        "created_at": now.isoformat(),
        "classification": {
            "id": f"clf-{m['id']}",
            "priority": clf["priority"],
            "confidence_score": clf["confidence_score"],
            "reason": clf.get("reason"),
            "category": clf.get("category"),
            "sentiment": clf.get("sentiment"),
            "created_at": now.isoformat(),
        } if clf else None,
        "draft_reply": {
            "id": f"draft-{m['id']}",
            "draft_reply": draft["draft_reply"],
            "edited_reply": draft.get("edited_reply"),
            "reply_mode": draft.get("reply_mode", "professional"),
            "status": draft.get("status", "pending"),
            "is_sent": draft.get("is_sent", False),
            "sent_at": None,
            "created_at": now.isoformat(),
        } if draft else None,
        "meeting": {
            "id": f"mtg-{m['id']}",
            "email_id": m["id"],
            "meeting_detected": meeting.get("meeting_detected", False),
            "title": meeting.get("title"),
            "description": None,
            "date": meeting.get("date"),
            "time": meeting.get("time"),
            "duration_minutes": meeting.get("duration_minutes"),
            "participants": meeting.get("participants"),
            "location": None,
            "google_event_id": None,
            "status": meeting.get("status", "suggested"),
            "created_at": now.isoformat(),
        } if meeting else None,
    }


@router.get("", response_model=EmailListOut)
async def list_emails(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    priority: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    if settings.DEMO_MODE:
        emails = [_mock_email_to_out(m) for m in MOCK_EMAILS]
        if priority:
            emails = [e for e in emails if e["classification"] and e["classification"]["priority"] == priority]
        if search:
            s = search.lower()
            emails = [e for e in emails if s in e["subject"].lower() or s in e["sender"].lower() or s in e["body"].lower()]
        total = len(emails)
        start = (page - 1) * page_size
        return {"emails": emails[start:start + page_size], "total": total, "page": page, "page_size": page_size}

    user = get_or_create_demo_user(db)
    query = db.query(Email).filter(Email.user_id == user.id)
    if priority:
        query = query.join(Classification).filter(Classification.priority == priority)
    if search:
        query = query.filter(
            Email.subject.ilike(f"%{search}%") | Email.sender.ilike(f"%{search}%")
        )
    total = query.count()
    emails = query.order_by(Email.timestamp.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return {"emails": emails, "total": total, "page": page, "page_size": page_size}


@router.get("/{email_id}")
async def get_email(email_id: str, db: Session = Depends(get_db)):
    if settings.DEMO_MODE:
        found = next((m for m in MOCK_EMAILS if m["id"] == email_id), None)
        if not found:
            raise HTTPException(status_code=404, detail="Email not found")
        return _mock_email_to_out(found)
    email = db.query(Email).filter(Email.id == email_id).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    return email


@router.post("/fetch-gmail")
async def fetch_gmail_emails(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Trigger Gmail email fetch — requires Gmail OAuth token."""
    if settings.DEMO_MODE:
        return {"message": "Demo mode: using mock emails. Configure Gmail OAuth to fetch real emails.", "count": len(MOCK_EMAILS)}
    user = get_or_create_demo_user(db)
    if not user.gmail_token:
        raise HTTPException(status_code=400, detail="Gmail not connected. Please authenticate via /auth/gmail")
    background_tasks.add_task(_fetch_and_store_emails, user.id, user.gmail_token, db)
    return {"message": "Email fetch started in background"}


async def _fetch_and_store_emails(user_id: str, gmail_token: str, db: Session):
    """Background task: fetch Gmail emails and store in DB."""
    from services.gmail_service import GmailService
    from agents.workflow import process_email
    try:
        gmail = GmailService(gmail_token)
        user_settings = db.query(Setting).filter(Setting.user_id == user_id).first()
        max_results = int(getattr(user_settings, "max_emails_fetch", "50"))
        emails = gmail.fetch_unread_emails(max_results)
        for email_data in emails:
            existing = db.query(Email).filter(Email.gmail_id == email_data["gmail_id"]).first()
            if existing:
                continue
            email = Email(
                id=str(uuid.uuid4()),
                user_id=user_id,
                **{k: v for k, v in email_data.items() if k != "is_read" or True},
            )
            db.add(email)
            db.flush()
            if getattr(user_settings, "auto_classify", True):
                reply_mode = getattr(user_settings, "reply_mode", "professional")
                result = await process_email(
                    email_id=email.id,
                    sender=email.sender,
                    subject=email.subject,
                    body=email.body,
                    timestamp=str(email.timestamp),
                    reply_mode=reply_mode,
                )
                _save_workflow_results(db, email.id, result)
        db.commit()
    except Exception as e:
        logger.error(f"Background email fetch error: {e}")
        db.rollback()


def _save_workflow_results(db: Session, email_id: str, result: dict):
    if result.get("priority"):
        clf = Classification(
            email_id=email_id,
            priority=result["priority"],
            confidence_score=result.get("confidence_score", 0.5),
            reason=result.get("reason"),
            category=result.get("category"),
            sentiment=result.get("sentiment"),
        )
        db.add(clf)
    if result.get("draft_reply"):
        draft = DraftReply(
            email_id=email_id,
            draft_reply=result["draft_reply"],
            reply_mode=result.get("reply_mode", "professional"),
            status="pending",
        )
        db.add(draft)
    if result.get("meeting_detected"):
        meeting = Meeting(
            email_id=email_id,
            meeting_detected=True,
            title=result.get("meeting_title"),
            date=result.get("meeting_date"),
            time=result.get("meeting_time"),
            duration_minutes=result.get("duration_minutes"),
            participants=json.dumps(result.get("participants", [])),
            status="suggested",
        )
        db.add(meeting)
