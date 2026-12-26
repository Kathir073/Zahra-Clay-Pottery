"""ZAHRA Flask application factory."""

from __future__ import annotations

import logging
import os

from dotenv import load_dotenv
from flask import Flask

from app.config import _normalize_database_url, get_config
from app.extensions import cors, db, jwt, migrate
from app.middleware import register_middleware
from app.routes.admin import admin_bp
from app.routes.auth import auth_bp
from app.routes.commerce_admin import commerce_admin_bp
from app.routes.health import api_v1_bp, health_bp
from app.routes.inventory import inventory_bp
from app.routes.profile import profile_bp
from app.routes.wholesale import wholesale_bp


def create_app(env_name: str | None = None) -> Flask:
    """Create and configure a Flask application instance."""
    load_dotenv()

    app = Flask(__name__)
    config_cls = get_config(env_name)
    app.config.from_object(config_cls)
    app.config["SQLALCHEMY_DATABASE_URI"] = _normalize_database_url(os.getenv("DATABASE_URL"))
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "dev-insecure-change-me")

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ALLOWED_ORIGINS"]}},
        expose_headers=["X-Request-ID"],
    )
    jwt.init_app(app)

    # Initialize SQLAlchemy & Flask-Migrate only when DATABASE_URL is configured.
    # No silent SQLite fallback is permitted in production.
    if app.config.get("SQLALCHEMY_DATABASE_URI"):
        db.init_app(app)
        migrate.init_app(app, db)

    register_middleware(app)
    app.register_blueprint(health_bp)
    app.register_blueprint(api_v1_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(inventory_bp)
    app.register_blueprint(commerce_admin_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(wholesale_bp)

    return app
