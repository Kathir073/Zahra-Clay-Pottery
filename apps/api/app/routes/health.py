"""Operational health and version endpoints."""

from __future__ import annotations

from flask import Blueprint, Response, current_app, jsonify

health_bp = Blueprint("health", __name__)
api_v1_bp = Blueprint("api_v1", __name__, url_prefix="/api/v1")


@health_bp.get("/health")
def root_health() -> tuple[Response, int]:
    """Basic liveness probe without sensitive infrastructure details."""
    return jsonify({"status": "ok"}), 200


@api_v1_bp.get("/health")
def api_health() -> tuple[Response, int]:
    """Versioned API health endpoint."""
    return (
        jsonify(
            {
                "status": "ok",
                "service": current_app.config["APP_NAME"],
                "version": current_app.config["APP_VERSION"],
            }
        ),
        200,
    )


@api_v1_bp.get("/version")
def api_version() -> tuple[Response, int]:
    """Return service name and semantic version."""
    return (
        jsonify(
            {
                "service": current_app.config["APP_NAME"],
                "version": current_app.config["APP_VERSION"],
            }
        ),
        200,
    )
