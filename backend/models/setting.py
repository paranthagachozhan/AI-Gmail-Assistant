"""
Setting model — per-user preferences
"""
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base


class Setting(Base):
    __tablename__ = "settings"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, unique=True)
    ollama_model = Column(String, default="llama3")
    reply_mode = Column(String, default="professional")
    auto_classify = Column(Boolean, default=True)
    auto_generate_reply = Column(Boolean, default=True)
    max_emails_fetch = Column(String, default="50")
    gmail_connected = Column(Boolean, default=False)
    calendar_connected = Column(Boolean, default=False)
    notification_email = Column(Boolean, default=True)
    theme = Column(String, default="dark")
    timezone = Column(String, default="UTC")
    extra = Column(Text, nullable=True)                # JSON blob for future settings
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="settings")
