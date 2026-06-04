"""
Classification model
"""
from sqlalchemy import Column, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base


class Classification(Base):
    __tablename__ = "classifications"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email_id = Column(String, ForeignKey("emails.id"), nullable=False, unique=True)
    priority = Column(String, nullable=False)          # high | medium | low | spam
    confidence_score = Column(Float, nullable=False, default=0.0)
    reason = Column(Text, nullable=True)
    category = Column(String, nullable=True)           # work | personal | marketing | etc.
    sentiment = Column(String, nullable=True)          # positive | neutral | negative
    created_at = Column(DateTime, default=datetime.utcnow)

    email = relationship("Email", back_populates="classification")
