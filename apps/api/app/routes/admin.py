"""Single-owner administrator identity route (/api/v1/admin/me)."""

from __future__ import annotations

from flask import Blueprint, Response, g, jsonify

from app.middleware.auth import require_admin

admin_bp = Blueprint("admin", __name__, url_prefix="/api/v1/admin")


@admin_bp.get("/me")
@require_admin
def admin_me() -> tuple[Response, int]:
    """Confirm the caller is the sole authorized business owner."""
    return jsonify({"admin": g.auth_user}), 200
