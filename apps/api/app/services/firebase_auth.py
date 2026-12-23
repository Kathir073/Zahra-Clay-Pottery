"""Single-owner Firebase Authentication verification service."""

from __future__ import annotations

import hmac
import json
import os
from typing import Any


class FirebaseNotConfiguredError(RuntimeError):
    """Raised when Firebase Admin SDK credentials are missing or unavailable."""


def get_admin_firebase_uid() -> str:
    """Return the configured sole administrator Firebase UID (empty if unset)."""
    return os.getenv("ADMIN_FIREBASE_UID", "").strip()


def is_admin_uid(uid: str | None) -> bool:
    """Constant-time check matching a verified Firebase UID against ADMIN_FIREBASE_UID.

    Fails closed when ADMIN_FIREBASE_UID is missing or blank.
    """
    configured = get_admin_firebase_uid()
    if not configured or not uid:
        return False
    return hmac.compare_digest(configured, uid)


def verify_firebase_token(id_token: str, check_revoked: bool = False) -> dict[str, Any]:
    """Verify a Firebase ID token using firebase-admin.

    Lazily initializes the SDK only when FIREBASE_SERVICE_ACCOUNT_JSON is provided.
    Never logs or returns secret credentials.
    """
    try:
        import firebase_admin
        from firebase_admin import auth as fb_auth
        from firebase_admin import credentials
    except ImportError as exc:
        raise FirebaseNotConfiguredError(
            "firebase-admin package is not installed in this environment."
        ) from exc

    if not firebase_admin._apps:
        raw_creds = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
        project_id = os.getenv("FIREBASE_PROJECT_ID", "").strip()
        if not raw_creds:
            raise FirebaseNotConfiguredError("FIREBASE_SERVICE_ACCOUNT_JSON is not configured.")
        cred_info = json.loads(raw_creds)
        cred = credentials.Certificate(cred_info)
        options = {"projectId": project_id} if project_id else None
        firebase_admin.initialize_app(cred, options)

    return dict(fb_auth.verify_id_token(id_token, check_revoked=check_revoked))
