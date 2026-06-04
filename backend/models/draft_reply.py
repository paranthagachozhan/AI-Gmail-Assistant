"""
DraftReply model
"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base


class DraftReply(Base):
    __tablename__ = "draft_replies"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email_id = Column(String, ForeignKey("emails.id"), nullable=False, unique=True)
    draft_reply = Column(Text, nullable=False)
    edited_reply = Column(Text, nullable=True)         # user-edited version
    reply_mode = Column(String, default="professional") # professional | formal | friendly | concise
    status = Column(String, default="pending")         # pending | approved | rejected | sent
    is_sent = Column(Boolean, default=False)
    sent_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    email = relationship("Email", back_populates="draft_reply")
    approval_history = relationship("ApprovalHistory", back_populates="draft_reply", cascade="all, delete-orphan")
