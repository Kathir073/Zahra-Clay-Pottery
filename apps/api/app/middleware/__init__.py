"""Request correlation ID and structured error handling middleware."""

from __future__ import annotations

import logging
import uuid

from flask import Flask, Response, g, jsonify, request
from werkzeug.exceptions import HTTPException

logger = logging.getLogger("zahra.api")


def register_middleware(app: Flask) -> None:
    """Attach request lifecycle hooks and JSON error handlers."""

    @app.before_request
    def attach_request_id() -> None:
        incoming_id = request.headers.get("X-Request-ID", "").strip()
        g.request_id = incoming_id[:64] if incoming_id else uuid.uuid4().hex

    @app.after_request
    def add_response_headers(response: Response) -> Response:
        request_id = getattr(g, "request_id", None)
        if request_id:
            response.headers["X-Request-ID"] = request_id
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        return response

    @app.errorhandler(HTTPException)
    def handle_http_exception(exc: HTTPException) -> tuple[Response, int]:
        return (
            jsonify(
                {
                    "error": {
                        "code": exc.code or 500,
                        "name": exc.name,
                        "message": exc.description,
                        "request_id": getattr(g, "request_id", None),
                    }
                }
            ),
            exc.code or 500,
        )

    @app.errorhandler(Exception)
    def handle_unexpected_exception(exc: Exception) -> tuple[Response, int]:
        logger.exception(
            "Unhandled exception [request_id=%s]",
            getattr(g, "request_id", "unknown"),
        )
        return (
            jsonify(
                {
                    "error": {
                        "code": 500,
                        "name": "Internal Server Error",
                        "message": "An unexpected error occurred.",
                        "request_id": getattr(g, "request_id", None),
                    }
                }
            ),
            500,
        )
