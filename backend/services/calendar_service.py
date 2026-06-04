"""
Google Calendar API Service — creates and manages calendar events
"""
import json
import logging
from datetime import datetime, timedelta
from typing import List, Optional
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials
from config import settings

logger = logging.getLogger(__name__)


class CalendarService:
    def __init__(self, token_json: str):
        token_data = json.loads(token_json)
        self.credentials = Credentials(
            token=token_data.get("token"),
            refresh_token=token_data.get("refresh_token"),
            token_uri="https://oauth2.googleapis.com/token",
            client_id=settings.GMAIL_CLIENT_ID,
            client_secret=settings.GMAIL_CLIENT_SECRET,
            scopes=settings.GOOGLE_CALENDAR_SCOPES,
        )
        self.service = build("calendar", "v3", credentials=self.credentials)

    def create_event(
        self,
        title: str,
        description: str,
        date: str,
        time: str,
        duration_minutes: int = 60,
        participants: List[str] = None,
        location: str = None,
    ) -> dict:
        """Create a Google Calendar event."""
        start_dt = datetime.strptime(f"{date} {time}", "%Y-%m-%d %H:%M")
        end_dt = start_dt + timedelta(minutes=duration_minutes)

        event = {
            "summary": title,
            "description": description,
            "start": {
                "dateTime": start_dt.isoformat(),
                "timeZone": "UTC",
            },
            "end": {
                "dateTime": end_dt.isoformat(),
                "timeZone": "UTC",
            },
            "reminders": {
                "useDefault": False,
                "overrides": [
                    {"method": "email", "minutes": 24 * 60},
                    {"method": "popup", "minutes": 10},
                ],
            },
        }

        if location:
            event["location"] = location

        if participants:
            event["attendees"] = [{"email": p} for p in participants]

        result = self.service.events().insert(
            calendarId="primary",
            body=event,
            sendUpdates="all",
        ).execute()
        return result

    def get_upcoming_events(self, max_results: int = 20) -> List[dict]:
        """Get upcoming calendar events."""
        now = datetime.utcnow().isoformat() + "Z"
        events_result = self.service.events().list(
            calendarId="primary",
            timeMin=now,
            maxResults=max_results,
            singleEvents=True,
            orderBy="startTime",
        ).execute()
        return events_result.get("items", [])

    def get_free_slots(self, date: str, duration_minutes: int = 60) -> List[dict]:
        """Get available time slots for a given date."""
        # Simplified free/busy check
        start = datetime.strptime(date, "%Y-%m-%d").replace(hour=9, minute=0)
        end = datetime.strptime(date, "%Y-%m-%d").replace(hour=17, minute=0)

        body = {
            "timeMin": start.isoformat() + "Z",
            "timeMax": end.isoformat() + "Z",
            "items": [{"id": "primary"}],
        }
        freebusy = self.service.freebusy().query(body=body).execute()
        busy_slots = freebusy.get("calendars", {}).get("primary", {}).get("busy", [])

        # Generate available slots (simplified)
        available = []
        current = start
        while current + timedelta(minutes=duration_minutes) <= end:
            slot_end = current + timedelta(minutes=duration_minutes)
            is_busy = any(
                datetime.fromisoformat(b["start"].replace("Z", "")) < slot_end
                and datetime.fromisoformat(b["end"].replace("Z", "")) > current
                for b in busy_slots
            )
            if not is_busy:
                available.append({
                    "start": current.strftime("%H:%M"),
                    "end": slot_end.strftime("%H:%M"),
                })
            current += timedelta(minutes=30)

        return available[:5]  # Return top 5 slots
