"""
Auth Router — demo login + Google OAuth flow
"""
import json
import logging
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from google_auth_oauthlib.flow import Flow
from database import get_db
from models.user import User
from models.setting import Setting
from auth.jwt_handler import create_access_token, get_or_create_demo_user
from schemas import TokenOut, UserOut
from config import settings

router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger(__name__)


@router.post("/demo-login", response_model=TokenOut)
async def demo_login(db: Session = Depends(get_db)):
    """Login as demo user — no credentials needed for portfolio showcase."""
    user = get_or_create_demo_user(db)
    token = create_access_token({"sub": user.id, "email": user.email})
    return TokenOut(
        access_token=token,
        user=UserOut(
            id=user.id,
            email=user.email,
            name=user.name or "Demo User",
            picture=user.picture,
            is_active=user.is_active,
            role=user.role,
            created_at=user.created_at,
        ),
    )


@router.get("/gmail")
async def gmail_auth_start():
    """Start Gmail OAuth2 flow."""
    if not settings.GMAIL_CLIENT_ID or not settings.GMAIL_CLIENT_SECRET:
        raise HTTPException(
            status_code=501,
            detail="Gmail OAuth not configured. Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET in .env",
        )
    flow = Flow.from_client_config(
        {
            "web": {
                "client_id": settings.GMAIL_CLIENT_ID,
                "client_secret": settings.GMAIL_CLIENT_SECRET,
                "redirect_uris": [settings.GMAIL_REDIRECT_URI],
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
        },
        scopes=settings.GMAIL_SCOPES + settings.GOOGLE_CALENDAR_SCOPES,
    )
    flow.redirect_uri = settings.GMAIL_REDIRECT_URI
    auth_url, _ = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        prompt="consent",
    )
    return {"auth_url": auth_url}


@router.get("/gmail/callback")
async def gmail_auth_callback(code: str, state: str = None, db: Session = Depends(get_db)):
    """Handle Gmail OAuth callback."""
    if not settings.GMAIL_CLIENT_ID:
        raise HTTPException(status_code=501, detail="Gmail OAuth not configured")
    try:
        flow = Flow.from_client_config(
            {
                "web": {
                    "client_id": settings.GMAIL_CLIENT_ID,
                    "client_secret": settings.GMAIL_CLIENT_SECRET,
                    "redirect_uris": [settings.GMAIL_REDIRECT_URI],
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                }
            },
            scopes=settings.GMAIL_SCOPES + settings.GOOGLE_CALENDAR_SCOPES,
        )
        flow.redirect_uri = settings.GMAIL_REDIRECT_URI
        flow.fetch_token(code=code)
        credentials = flow.credentials
        token_data = {
            "token": credentials.token,
            "refresh_token": credentials.refresh_token,
            "token_uri": credentials.token_uri,
        }
        # Get user info
        import httpx
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {credentials.token}"},
            )
            user_info = resp.json()

        user = db.query(User).filter(User.email == user_info["email"]).first()
        if not user:
            user = User(email=user_info["email"], name=user_info.get("name"), picture=user_info.get("picture"))
            db.add(user)
            db.flush()
            db.add(Setting(user_id=user.id, gmail_connected=True, calendar_connected=True))
        else:
            user.name = user_info.get("name", user.name)
            user.picture = user_info.get("picture", user.picture)
            if user.settings:
                user.settings.gmail_connected = True
                user.settings.calendar_connected = True

        user.gmail_token = json.dumps(token_data)
        user.calendar_token = json.dumps(token_data)
        db.commit()

        token = create_access_token({"sub": user.id, "email": user.email})
        return RedirectResponse(url=f"http://localhost:5173/?token={token}")
    except Exception as e:
        logger.error(f"Gmail callback error: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/me", response_model=UserOut)
async def get_me(db: Session = Depends(get_db)):
    user = get_or_create_demo_user(db)
    return UserOut(
        id=user.id, email=user.email, name=user.name or "Demo User",
        picture=user.picture, is_active=user.is_active, role=user.role,
        created_at=user.created_at,
    )
