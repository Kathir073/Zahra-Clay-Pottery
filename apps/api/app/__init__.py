"""ZAHRA Flask application factory."""

from __future__ import annotations

import logging

from dotenv import load_dotenv
from flask import Flask

from app.config import get_config
from app.extensions import cors
from app.middleware import register_middleware
from app.routes.health import api_v1_bp, health_bp


def create_app(env_name: str | None = None) -> Flask:
    """Create and configure a Flask application instance."""
    load_dotenv()

    app = Flask(__name__)
    config_cls = get_config(env_name)
    app.config.from_object(config_cls)

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ALLOWED_ORIGINS"]}},
        expose_headers=["X-Request-ID"],
    )

    register_middleware(app)
    app.register_blueprint(health_bp)
    app.register_blueprint(api_v1_bp)

    return app
