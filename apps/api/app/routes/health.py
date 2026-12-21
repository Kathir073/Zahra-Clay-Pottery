"""Operational health, database readiness, and version endpoints."""

from __future__ import annotations

import logging

from flask import Blueprint, Response, current_app, jsonify
from sqlalchemy import text

from app.extensions import db
from app.services.storage import R2StorageConfig

logger = logging.getLogger("zahra.api.health")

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


@api_v1_bp.get("/health/db")
def api_db_health() -> tuple[Response, int]:
    """Database readiness probe (does not expose connection strings or credentials)."""
    if not current_app.config.get("SQLALCHEMY_DATABASE_URI"):
        return jsonify({"status": "unconfigured", "database": "not_configured"}), 503

    try:
        db.session.execute(text("SELECT 1"))
    except Exception:
        logger.exception("Database readiness check failed")
        return jsonify({"status": "error", "database": "unreachable"}), 503

    return jsonify({"status": "ok", "database": "connected"}), 200


@api_v1_bp.get("/health/storage")
def api_storage_health() -> tuple[Response, int]:
    """Object storage readiness probe (does not expose R2 credentials)."""
    if not R2StorageConfig().is_configured():
        return jsonify({"status": "unconfigured", "storage": "not_configured"}), 503
    return jsonify({"status": "ok", "storage": "configured"}), 200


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
