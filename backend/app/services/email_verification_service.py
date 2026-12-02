"""Server-side check that a new user really owns the email they register with.

The browser verifies the email with a one-time code through Supabase and gets back
a short-lived access token. Anyone could skip that step by calling our API directly,
so the backend asks Supabase itself whether the token is genuine, belongs to the same
email, and is confirmed. Supabase signs the token, so it cannot be forged.
"""
import logging

import httpx
from fastapi import HTTPException

from ..config import settings

log = logging.getLogger("uvicorn.error")

NEEDS_VERIFICATION = "Please verify your email with the one-time code before creating your account."
EXPIRED = "Your email verification has expired or does not match. Please verify your email again."


def require_verified_email(email: str, access_token: str | None) -> None:
    """Raise an HTTP error unless `access_token` proves ownership of `email`."""
    if not settings.REQUIRE_EMAIL_VERIFICATION:
        return
    if not access_token:
        raise HTTPException(status_code=400, detail=NEEDS_VERIFICATION)

    try:
        resp = httpx.get(
            f"{settings.SUPABASE_URL}/auth/v1/user",
            headers={"apikey": settings.SUPABASE_PUBLISHABLE_KEY, "Authorization": f"Bearer {access_token}"},
            timeout=10.0,
        )
    except httpx.HTTPError as exc:
        log.warning("Supabase verification request failed: %s", exc)
        raise HTTPException(
            status_code=503, detail="The email verification service is unreachable. Please try again in a moment."
        ) from exc

    if resp.status_code in (400, 401, 403):
        raise HTTPException(status_code=400, detail=EXPIRED)
    if resp.status_code != 200:
        log.warning("Supabase verification returned HTTP %s", resp.status_code)
        raise HTTPException(
            status_code=503, detail="The email verification service had a problem. Please try again in a moment."
        )

    try:
        user = resp.json()
    except ValueError as exc:
        raise HTTPException(status_code=503, detail="The email verification service sent an unexpected reply.") from exc

    confirmed = bool(user.get("email_confirmed_at") or user.get("confirmed_at"))
    same_email = str(user.get("email") or "").strip().lower() == email.strip().lower()
    if not (confirmed and same_email):
        raise HTTPException(status_code=400, detail=EXPIRED)
