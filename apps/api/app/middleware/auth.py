"""Authentication and single-owner administrator authorization decorators."""

from __future__ import annotations

from collections.abc import Callable
from functools import wraps
from typing import Any

from flask import Response, g, jsonify, request

from app.services.firebase_auth import (
    FirebaseNotConfiguredError,
    get_admin_firebase_uid,
    is_admin_uid,
    verify_firebase_token,
)

ViewFunc = Callable[..., tuple[Response, int] | Response]


def _extract_bearer_token() -> str | None:
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    token = header[7:].strip()
    return token or None


def require_auth(fn: ViewFunc) -> ViewFunc:
    """Verify a Firebase ID token for authenticated customer requests."""

    @wraps(fn)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        token = _extract_bearer_token()
        if not token:
            return jsonify({"error": {"message": "Authentication required."}}), 401

        try:
            claims = verify_firebase_token(token, check_revoked=False)
        except FirebaseNotConfiguredError:
            return (
                jsonify({"error": {"message": "Authentication service is not configured."}}),
                503,
            )
        except Exception:
            return jsonify({"error": {"message": "Invalid or expired token."}}), 401

        uid = str(claims.get("uid") or claims.get("sub") or "")
        if not uid:
            return jsonify({"error": {"message": "Invalid token identity."}}), 401

        g.auth_user = {
            "uid": uid,
            "email": claims.get("email"),
            "email_verified": bool(claims.get("email_verified", False)),
            "is_admin": is_admin_uid(uid),
        }
        return fn(*args, **kwargs)

    return wrapper


def require_admin(fn: ViewFunc) -> ViewFunc:
    """Authorize ONLY the sole business owner configured via ADMIN_FIREBASE_UID.

    Enforces:
    - Non-empty ADMIN_FIREBASE_UID (fails closed if missing)
    - Valid, non-revoked Firebase ID token
    - Verified email address
    - Exact constant-time UID match against ADMIN_FIREBASE_UID
    """

    @wraps(fn)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        if not get_admin_firebase_uid():
            return (
                jsonify({"error": {"message": "Administrator identity is not configured."}}),
                503,
            )

        token = _extract_bearer_token()
        if not token:
            return jsonify({"error": {"message": "Authentication required."}}), 401

        try:
            claims = verify_firebase_token(token, check_revoked=True)
        except FirebaseNotConfiguredError:
            return (
                jsonify({"error": {"message": "Authentication service is not configured."}}),
                503,
            )
        except Exception:
            return jsonify({"error": {"message": "Invalid, expired, or revoked token."}}), 401

        uid = str(claims.get("uid") or claims.get("sub") or "")
        if not claims.get("email_verified", False):
            return (
                jsonify({"error": {"message": "Verified administrator email is required."}}),
                403,
            )

        if not is_admin_uid(uid):
            return jsonify({"error": {"message": "Administrator access denied."}}), 403

        g.auth_user = {
            "uid": uid,
            "email": claims.get("email"),
            "email_verified": True,
            "is_admin": True,
        }
        return fn(*args, **kwargs)

    return wrapper
