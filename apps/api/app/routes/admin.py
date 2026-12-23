"""Single-owner administrator API routes (/api/v1/admin/*)."""

from __future__ import annotations

from flask import Blueprint, Response, g, jsonify

from app.middleware.auth import require_admin

admin_bp = Blueprint("admin", __name__, url_prefix="/api/v1/admin")


@admin_bp.get("/me")
@require_admin
def admin_me() -> tuple[Response, int]:
    """Confirm the caller is the sole authorized business owner."""
    return jsonify({"admin": g.auth_user}), 200


@admin_bp.get("/overview")
@require_admin
def admin_overview() -> tuple[Response, int]:
    """Return real overview state (no fabricated metrics)."""
    return (
        jsonify(
            {
                "status": "ok",
                "metrics": {
                    "total_orders": 0,
                    "total_revenue_inr": 0,
                    "active_products": 0,
                    "pending_leads": 0,
                },
                "note": "Connect commerce tables in future milestones for live database totals.",
            }
        ),
        200,
    )
