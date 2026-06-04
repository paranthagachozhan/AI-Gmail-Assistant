"""
Mock data for demo mode — used when Gmail credentials are not configured
"""
from datetime import datetime, timedelta
import uuid

MOCK_EMAILS = [
    {
        "id": "email-001",
        "gmail_id": "mock-001",
        "thread_id": "thread-001",
        "sender": "john.recruiter@techcorp.com",
        "sender_name": "John Smith",
        "subject": "Exciting Senior AI Engineer Opportunity at TechCorp",
        "body": """Hi,

I came across your profile on LinkedIn and I'm very impressed with your background in AI and machine learning. We have an exciting Senior AI Engineer position at TechCorp that I believe would be a perfect fit for you.

The role involves:
- Building production ML systems at scale
- Working with LLMs and agentic AI systems
- Leading a team of 4-5 engineers

Compensation: $180K - $220K + equity

Would you be available for a 30-minute call this week to discuss further? I have slots open on Thursday at 2 PM or Friday at 10 AM EST.

Best regards,
John Smith
Senior Recruiter, TechCorp""",
        "snippet": "I came across your profile on LinkedIn and I'm very impressed...",
        "is_read": False,
        "is_starred": True,
        "is_processed": True,
        "timestamp": datetime.utcnow() - timedelta(hours=2),
        "classification": {
            "priority": "high",
            "confidence_score": 0.94,
            "reason": "Job opportunity with salary details and interview request from recruiter",
            "category": "career",
            "sentiment": "positive",
        },
        "draft_reply": {
            "draft_reply": """Dear John,

Thank you for reaching out! I'm very interested in the Senior AI Engineer opportunity at TechCorp. Your description of the role aligns perfectly with my experience in building production LLM systems and agentic AI architectures.

I would love to schedule a call to discuss further. Thursday at 2 PM EST works well for me.

Could you please share more details about the team structure and the specific AI challenges you're tackling?

Looking forward to connecting!

Best regards""",
            "reply_mode": "professional",
            "status": "pending",
            "is_sent": False,
        },
        "meeting": {
            "meeting_detected": True,
            "title": "TechCorp Senior AI Engineer Discussion",
            "date": (datetime.utcnow() + timedelta(days=2)).strftime("%Y-%m-%d"),
            "time": "14:00",
            "duration_minutes": "30",
            "participants": '["john.recruiter@techcorp.com"]',
            "status": "suggested",
        },
    },
    {
        "id": "email-002",
        "gmail_id": "mock-002",
        "thread_id": "thread-002",
        "sender": "sarah.client@startup.io",
        "sender_name": "Sarah Chen",
        "subject": "Project Update Request — Q4 Deliverables",
        "body": """Hello,

I hope this email finds you well. I wanted to follow up on the Q4 project deliverables we discussed last week.

Could you please provide an update on:
1. The API integration status
2. The dashboard completion timeline
3. Any blockers you're currently facing

We have a client presentation on Friday and need to confirm the demo is ready.

Thanks,
Sarah Chen
Product Manager, Startup.io""",
        "snippet": "I wanted to follow up on the Q4 project deliverables...",
        "is_read": False,
        "is_starred": False,
        "is_processed": True,
        "timestamp": datetime.utcnow() - timedelta(hours=5),
        "classification": {
            "priority": "high",
            "confidence_score": 0.89,
            "reason": "Client requesting project update with an upcoming deadline",
            "category": "work",
            "sentiment": "neutral",
        },
        "draft_reply": {
            "draft_reply": """Dear Sarah,

Thank you for following up. Here's a quick status update on the Q4 deliverables:

1. **API Integration**: 85% complete — core endpoints are functional, authentication layer finalizing
2. **Dashboard**: On track for completion by Thursday EOD
3. **Current Blockers**: Minor delay in third-party API credentials, being resolved today

The demo will be ready for Friday's presentation. I'll send a preview link by tomorrow afternoon.

Please let me know if you need any specific features highlighted for the client demo.

Best regards""",
            "reply_mode": "professional",
            "status": "pending",
            "is_sent": False,
        },
        "meeting": {
            "meeting_detected": False,
            "status": "suggested",
        },
    },
    {
        "id": "email-003",
        "gmail_id": "mock-003",
        "thread_id": "thread-003",
        "sender": "newsletter@marketing-updates.com",
        "sender_name": "Marketing Updates",
        "subject": "🔥 50% OFF All Plans — This Weekend Only!",
        "body": "Don't miss our biggest sale of the year! Get 50% off all premium plans...",
        "snippet": "Don't miss our biggest sale of the year!",
        "is_read": True,
        "is_starred": False,
        "is_processed": True,
        "timestamp": datetime.utcnow() - timedelta(hours=8),
        "classification": {
            "priority": "spam",
            "confidence_score": 0.97,
            "reason": "Promotional marketing email with discount offers",
            "category": "marketing",
            "sentiment": "positive",
        },
        "draft_reply": None,
        "meeting": None,
    },
    {
        "id": "email-004",
        "gmail_id": "mock-004",
        "thread_id": "thread-004",
        "sender": "prof.martinez@university.edu",
        "sender_name": "Prof. Martinez",
        "subject": "Research Collaboration Opportunity — NLP Paper",
        "body": """Dear Researcher,

I am Professor Martinez from the Computer Science department at State University. I have been following your work on large language models and agentic AI systems.

We are currently working on a research paper on "Agentic AI Systems for Enterprise Automation" and would love to invite you as a co-author.

The paper targets submission to NeurIPS 2025. Could we schedule a meeting to discuss the collaboration details?

Regards,
Prof. Martinez""",
        "snippet": "I have been following your work on large language models...",
        "is_read": False,
        "is_starred": False,
        "is_processed": True,
        "timestamp": datetime.utcnow() - timedelta(hours=12),
        "classification": {
            "priority": "medium",
            "confidence_score": 0.81,
            "reason": "Academic collaboration invitation for research paper",
            "category": "academic",
            "sentiment": "positive",
        },
        "draft_reply": {
            "draft_reply": """Dear Professor Martinez,

Thank you for your kind words and for considering me for this collaboration. The research topic on Agentic AI Systems for Enterprise Automation is closely aligned with my current work.

I would be delighted to discuss the potential collaboration further. Could you share the current outline or abstract of the paper?

I'm available for a meeting next week — please feel free to suggest a time that works for you.

Best regards""",
            "reply_mode": "formal",
            "status": "approved",
            "is_sent": False,
        },
        "meeting": {
            "meeting_detected": True,
            "title": "Research Collaboration Discussion — NLP Paper",
            "date": (datetime.utcnow() + timedelta(days=5)).strftime("%Y-%m-%d"),
            "time": "10:00",
            "duration_minutes": "60",
            "participants": '["prof.martinez@university.edu"]',
            "status": "confirmed",
        },
    },
    {
        "id": "email-005",
        "gmail_id": "mock-005",
        "thread_id": "thread-005",
        "sender": "alex@friendgroup.com",
        "sender_name": "Alex Johnson",
        "subject": "Weekend BBQ at my place — Saturday!",
        "body": "Hey! Having a BBQ this Saturday at 5 PM. Bring drinks! Let me know if you can make it.",
        "snippet": "Having a BBQ this Saturday at 5 PM. Bring drinks!",
        "is_read": True,
        "is_starred": False,
        "is_processed": True,
        "timestamp": datetime.utcnow() - timedelta(days=1),
        "classification": {
            "priority": "low",
            "confidence_score": 0.76,
            "reason": "Personal social invitation with no urgent action required",
            "category": "personal",
            "sentiment": "positive",
        },
        "draft_reply": {
            "draft_reply": "Hey Alex! Sounds great, count me in! I'll bring some drinks. See you Saturday at 5! 🎉",
            "reply_mode": "friendly",
            "status": "pending",
            "is_sent": False,
        },
        "meeting": {
            "meeting_detected": True,
            "title": "BBQ at Alex's",
            "date": (datetime.utcnow() + timedelta(days=1)).strftime("%Y-%m-%d"),
            "time": "17:00",
            "duration_minutes": "180",
            "participants": '["alex@friendgroup.com"]',
            "status": "suggested",
        },
    },
    {
        "id": "email-006",
        "gmail_id": "mock-006",
        "thread_id": "thread-006",
        "sender": "billing@saasplatform.com",
        "sender_name": "SaaS Platform Billing",
        "subject": "Invoice #INV-2025-089 — Payment Due",
        "body": "Your invoice for $299/month is due on December 15, 2025. Please update your payment method.",
        "snippet": "Your invoice for $299/month is due on December 15, 2025.",
        "is_read": False,
        "is_starred": False,
        "is_processed": False,
        "timestamp": datetime.utcnow() - timedelta(hours=3),
        "classification": None,
        "draft_reply": None,
        "meeting": None,
    },
]

MOCK_ANALYTICS = {
    "total_emails": 127,
    "high_priority": 23,
    "medium_priority": 41,
    "low_priority": 38,
    "spam": 25,
    "pending_drafts": 8,
    "approved_drafts": 34,
    "rejected_drafts": 5,
    "sent_emails": 29,
    "meetings_scheduled": 12,
    "meetings_detected": 18,
    "processed_today": 14,
    "avg_confidence": 0.86,
    "priority_distribution": {
        "high": 23,
        "medium": 41,
        "low": 38,
        "spam": 25,
    },
    "daily_volume": [
        {"date": (datetime.utcnow() - timedelta(days=6)).strftime("%Y-%m-%d"), "count": 12},
        {"date": (datetime.utcnow() - timedelta(days=5)).strftime("%Y-%m-%d"), "count": 19},
        {"date": (datetime.utcnow() - timedelta(days=4)).strftime("%Y-%m-%d"), "count": 15},
        {"date": (datetime.utcnow() - timedelta(days=3)).strftime("%Y-%m-%d"), "count": 22},
        {"date": (datetime.utcnow() - timedelta(days=2)).strftime("%Y-%m-%d"), "count": 17},
        {"date": (datetime.utcnow() - timedelta(days=1)).strftime("%Y-%m-%d"), "count": 28},
        {"date": datetime.utcnow().strftime("%Y-%m-%d"), "count": 14},
    ],
}
