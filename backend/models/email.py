"""
Email model
"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base


class Email(Base):
    __tablename__ = "emails"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    gmail_id = Column(String, unique=True, nullable=True, index=True)  # Gmail message ID
    thread_id = Column(String, nullable=True)
    sender = Column(String, nullable=False)
    sender_name = Column(String, nullable=True)
    recipient = Column(String, nullable=True)
    subject = Column(String, nullable=False)
    body = Column(Text, nullable=False)
    snippet = Column(String, nullable=True)
    is_read = Column(Boolean, default=False)
    is_starred = Column(Boolean, default=False)
    is_processed = Column(Boolean, default=False)
    labels = Column(Text, nullable=True)               # JSON array of Gmail labels
    timestamp = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="emails")
    classification = relationship("Classification", back_populates="email", uselist=False, cascade="all, delete-orphan")
    draft_reply = relationship("DraftReply", back_populates="email", uselist=False, cascade="all, delete-orphan")
    meeting = relationship("Meeting", back_populates="email", uselist=False, cascade="all, delete-orphan")
