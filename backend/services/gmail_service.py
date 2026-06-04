"""
Gmail API Service — fetches emails using OAuth2 credentials
"""
import base64
import json
import logging
from datetime import datetime
from typing import List, Optional
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials
from config import settings

logger = logging.getLogger(__name__)


class GmailService:
    def __init__(self, token_json: str):
        """Initialize with a JSON token string."""
        token_data = json.loads(token_json)
        self.credentials = Credentials(
            token=token_data.get("token"),
            refresh_token=token_data.get("refresh_token"),
            token_uri="https://oauth2.googleapis.com/token",
            client_id=settings.GMAIL_CLIENT_ID,
            client_secret=settings.GMAIL_CLIENT_SECRET,
            scopes=settings.GMAIL_SCOPES,
        )
        self.service = build("gmail", "v1", credentials=self.credentials)

    def fetch_unread_emails(self, max_results: int = 50) -> List[dict]:
        """Fetch unread emails from Gmail inbox."""
        try:
            results = self.service.users().messages().list(
                userId="me",
                labelIds=["INBOX", "UNREAD"],
                maxResults=max_results,
            ).execute()

            messages = results.get("messages", [])
            emails = []
            for msg in messages:
                email_data = self._get_email_details(msg["id"])
                if email_data:
                    emails.append(email_data)
            return emails
        except Exception as e:
            logger.error(f"Error fetching emails: {e}")
            raise

    def _get_email_details(self, message_id: str) -> Optional[dict]:
        """Get full details of a single email."""
        try:
            message = self.service.users().messages().get(
                userId="me",
                id=message_id,
                format="full",
            ).execute()

            headers = {h["name"]: h["value"] for h in message["payload"].get("headers", [])}
            body = self._extract_body(message["payload"])
            timestamp_ms = int(message.get("internalDate", 0))
            timestamp = datetime.utcfromtimestamp(timestamp_ms / 1000)

            return {
                "gmail_id": message_id,
                "thread_id": message.get("threadId"),
                "sender": self._extract_email(headers.get("From", "")),
                "sender_name": self._extract_name(headers.get("From", "")),
                "recipient": headers.get("To", ""),
                "subject": headers.get("Subject", "(No Subject)"),
                "body": body,
                "snippet": message.get("snippet", ""),
                "labels": json.dumps(message.get("labelIds", [])),
                "timestamp": timestamp,
                "is_read": "UNREAD" not in message.get("labelIds", []),
            }
        except Exception as e:
            logger.error(f"Error getting email details for {message_id}: {e}")
            return None

    def _extract_body(self, payload: dict) -> str:
        """Recursively extract plain text body from email payload."""
        if payload.get("mimeType") == "text/plain":
            data = payload.get("body", {}).get("data", "")
            if data:
                return base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")

        parts = payload.get("parts", [])
        for part in parts:
            if part.get("mimeType") == "text/plain":
                data = part.get("body", {}).get("data", "")
                if data:
                    return base64.urlsafe_b64decode(data).decode("utf-8", errors="replace")
            elif part.get("parts"):
                result = self._extract_body(part)
                if result:
                    return result
        return ""

    def _extract_email(self, from_header: str) -> str:
        """Extract email address from 'Name <email>' format."""
        if "<" in from_header:
            return from_header.split("<")[1].rstrip(">").strip()
        return from_header.strip()

    def _extract_name(self, from_header: str) -> str:
        """Extract display name from 'Name <email>' format."""
        if "<" in from_header:
            return from_header.split("<")[0].strip().strip('"')
        return ""

    def send_email(self, to: str, subject: str, body: str, thread_id: str = None) -> dict:
        """Send an email reply."""
        import email.mime.text
        msg = email.mime.text.MIMEText(body)
        msg["To"] = to
        msg["Subject"] = subject
        if thread_id:
            msg["In-Reply-To"] = thread_id
        raw = base64.urlsafe_b64encode(msg.as_bytes()).decode()
        payload = {"raw": raw}
        if thread_id:
            payload["threadId"] = thread_id
        result = self.service.users().messages().send(userId="me", body=payload).execute()
        return result

    def mark_as_read(self, message_id: str):
        """Mark an email as read."""
        self.service.users().messages().modify(
            userId="me",
            id=message_id,
            body={"removeLabelIds": ["UNREAD"]},
        ).execute()
