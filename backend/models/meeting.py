"""
Meeting model
"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email_id = Column(String, ForeignKey("emails.id"), nullable=False, unique=True)
    meeting_detected = Column(Boolean, default=False)
    title = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    date = Column(String, nullable=True)               # ISO date string
    time = Column(String, nullable=True)               # HH:MM
    duration_minutes = Column(String, nullable=True)
    participants = Column(Text, nullable=True)          # JSON array
    location = Column(String, nullable=True)
    google_event_id = Column(String, nullable=True)    # Google Calendar event ID
    status = Column(String, default="suggested")       # suggested | confirmed | cancelled
    created_at = Column(DateTime, default=datetime.utcnow)

    email = relationship("Email", back_populates="meeting")
