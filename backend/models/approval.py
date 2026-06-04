"""
ApprovalHistory model
"""
from sqlalchemy import Column, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base


class ApprovalHistory(Base):
    __tablename__ = "approval_history"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    draft_reply_id = Column(String, ForeignKey("draft_replies.id"), nullable=False)
    action = Column(String, nullable=False)            # approved | rejected | edited | sent
    action_by = Column(String, nullable=True)          # user ID
    notes = Column(Text, nullable=True)
    previous_content = Column(Text, nullable=True)
    new_content = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    draft_reply = relationship("DraftReply", back_populates="approval_history")
