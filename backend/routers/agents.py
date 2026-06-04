"""
Classify / Reply / Approve / Send routers
"""
import json
import logging
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from database import get_db
from models.email import Email
from models.classification import Classification
from models.draft_reply import DraftReply
from models.approval import ApprovalHistory
from auth.jwt_handler import get_or_create_demo_user
from schemas import ClassifyRequest, GenerateReplyRequest, ApproveRequest
from services.ollama_service import ollama_service
from agents.workflow import process_email
from config import settings
from services.mock_data import MOCK_EMAILS

router = APIRouter(tags=["agents"])
logger = logging.getLogger(__name__)


@router.post("/classify")
async def classify_email(req: ClassifyRequest, db: Session = Depends(get_db)):
    """Classify a single email using the Priority Classification Agent."""
    if settings.DEMO_MODE:
        found = next((m for m in MOCK_EMAILS if m["id"] == req.email_id), None)
        if not found:
            raise HTTPException(status_code=404, detail="Email not found")
        clf = found.get("classification")
        if clf:
            return {"email_id": req.email_id, **clf}
        raise HTTPException(status_code=422, detail="Email has no classification in demo mode")

    email = db.query(Email).filter(Email.id == req.email_id).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    from agents.priority_classifier_agent import priority_classifier_node
    from agents.workflow import EmailWorkflowState
    state = EmailWorkflowState(
        email_id=email.id, sender=email.sender, subject=email.subject,
        body=email.body, timestamp=str(email.timestamp), reply_mode="professional",
        skip_reply=True, skip_meeting=True, completed=False,
    )
    result = await priority_classifier_node(state)
    # Upsert classification
    clf = db.query(Classification).filter(Classification.email_id == email.id).first()
    if not clf:
        clf = Classification(email_id=email.id)
        db.add(clf)
    clf.priority = result["priority"]
    clf.confidence_score = result.get("confidence_score", 0.5)
    clf.reason = result.get("reason")
    clf.category = result.get("category")
    clf.sentiment = result.get("sentiment")
    db.commit()
    return {"email_id": req.email_id, "priority": clf.priority, "confidence_score": clf.confidence_score,
            "reason": clf.reason, "category": clf.category, "sentiment": clf.sentiment}


@router.post("/generate-reply")
async def generate_reply(req: GenerateReplyRequest, db: Session = Depends(get_db)):
    """Generate a draft reply using the Reply Generation Agent."""
    if settings.DEMO_MODE:
        found = next((m for m in MOCK_EMAILS if m["id"] == req.email_id), None)
        if not found:
            raise HTTPException(status_code=404, detail="Email not found")
        draft = found.get("draft_reply")
        if draft:
            return {"email_id": req.email_id, **draft, "id": f"draft-{req.email_id}"}
        raise HTTPException(status_code=422, detail="No draft for this email in demo mode")

    email = db.query(Email).filter(Email.id == req.email_id).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    from agents.reply_generator_agent import reply_generator_node
    from agents.workflow import EmailWorkflowState
    state = EmailWorkflowState(
        email_id=email.id, sender=email.sender, subject=email.subject,
        body=email.body, timestamp=str(email.timestamp),
        reply_mode=req.reply_mode, skip_reply=False, skip_meeting=True, completed=False,
    )
    result = await reply_generator_node(state)
    draft = db.query(DraftReply).filter(DraftReply.email_id == email.id).first()
    if not draft:
        draft = DraftReply(email_id=email.id)
        db.add(draft)
    draft.draft_reply = result["draft_reply"]
    draft.reply_mode = req.reply_mode
    draft.status = "pending"
    db.commit()
    return {"email_id": req.email_id, "draft_reply": draft.draft_reply, "reply_mode": draft.reply_mode, "status": draft.status}


@router.post("/approve")
async def approve_draft(req: ApproveRequest, db: Session = Depends(get_db)):
    """Human approval action: approve / reject / edit."""
    if settings.DEMO_MODE:
        return {
            "draft_id": req.draft_id,
            "action": req.action,
            "status": "approved" if req.action == "approved" else "rejected",
            "message": f"Demo mode: Draft {req.action} successfully",
        }

    draft = db.query(DraftReply).filter(DraftReply.id == req.draft_id).first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found")

    previous = draft.draft_reply
    if req.action == "approved":
        draft.status = "approved"
    elif req.action == "rejected":
        draft.status = "rejected"
    elif req.action == "edited":
        if not req.edited_content:
            raise HTTPException(status_code=400, detail="edited_content required for edit action")
        draft.edited_reply = req.edited_content
        draft.status = "approved"

    history = ApprovalHistory(
        draft_reply_id=draft.id,
        action=req.action,
        notes=req.notes,
        previous_content=previous,
        new_content=req.edited_content,
    )
    db.add(history)
    db.commit()
    return {"draft_id": req.draft_id, "action": req.action, "status": draft.status, "message": f"Draft {req.action} successfully"}


@router.post("/send-email")
async def send_email(draft_id: str, db: Session = Depends(get_db)):
    """Send an approved email via Gmail."""
    if settings.DEMO_MODE:
        return {"message": "Demo mode: Email would be sent. Connect Gmail to send real emails.", "draft_id": draft_id}

    draft = db.query(DraftReply).filter(DraftReply.id == draft_id).first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found")
    if draft.status != "approved":
        raise HTTPException(status_code=400, detail="Draft must be approved before sending")

    email = draft.email
    user = get_or_create_demo_user(db)
    if not user.gmail_token:
        raise HTTPException(status_code=400, detail="Gmail not connected")

    from services.gmail_service import GmailService
    gmail = GmailService(user.gmail_token)
    reply_content = draft.edited_reply or draft.draft_reply
    result = gmail.send_email(
        to=email.sender, subject=f"Re: {email.subject}",
        body=reply_content, thread_id=email.thread_id,
    )
    draft.is_sent = True
    draft.sent_at = datetime.utcnow()
    draft.status = "sent"
    history = ApprovalHistory(draft_reply_id=draft.id, action="sent", new_content=reply_content)
    db.add(history)
    db.commit()
    return {"message": "Email sent successfully", "gmail_message_id": result.get("id")}


@router.post("/process-email")
async def process_single_email(email_id: str, reply_mode: str = "professional", db: Session = Depends(get_db)):
    """Run the full LangGraph workflow for a specific email."""
    if settings.DEMO_MODE:
        return {"message": "Demo mode: workflow already processed for demo emails"}

    email = db.query(Email).filter(Email.id == email_id).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    result = await process_email(
        email_id=email.id, sender=email.sender, subject=email.subject,
        body=email.body, timestamp=str(email.timestamp), reply_mode=reply_mode,
    )
    return {"message": "Processing complete", "priority": result.get("priority"), "meeting_detected": result.get("meeting_detected")}


@router.get("/ollama/health")
async def ollama_health():
    """Check if Ollama is running and model is available."""
    is_healthy = await ollama_service.health_check()
    return {
        "status": "online" if is_healthy else "offline",
        "model": ollama_service.model,
        "base_url": ollama_service.base_url,
        "message": "Ollama is running" if is_healthy else "Ollama not detected. Run: ollama serve && ollama pull llama3",
    }
