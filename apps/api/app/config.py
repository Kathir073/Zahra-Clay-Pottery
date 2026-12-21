"""Environment-based configuration for the ZAHRA Flask API."""

from __future__ import annotations

import os


def _parse_origins(raw: str) -> list[str]:
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


def _normalize_database_url(raw: str | None) -> str | None:
    """Normalize PostgreSQL URLs to use psycopg v3 driver."""
    if not raw:
        return None
    url = raw.strip()
    if not url:
        return None
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg://", 1)
    if url.startswith("postgresql://") and "+psycopg" not in url:
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url


class BaseConfig:
    """Shared base configuration."""

    APP_NAME: str = "zahra-api"
    APP_ENV: str = os.getenv("APP_ENV", "development")
    APP_VERSION: str = os.getenv("APP_VERSION", "0.1.0")
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://127.0.0.1:3000")
    CORS_ALLOWED_ORIGINS: list[str] = _parse_origins(
        os.getenv("CORS_ALLOWED_ORIGINS", "http://127.0.0.1:3000,http://localhost:3000")
    )
    SQLALCHEMY_DATABASE_URI: str | None = _normalize_database_url(os.getenv("DATABASE_URL"))
    SQLALCHEMY_TRACK_MODIFICATIONS: bool = False
    SQLALCHEMY_ENGINE_OPTIONS: dict[str, object] = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
    }
    TESTING: bool = False
    DEBUG: bool = False


class DevelopmentConfig(BaseConfig):
    """Local development configuration."""

    DEBUG: bool = True


class TestingConfig(BaseConfig):
    """Automated testing configuration."""

    APP_ENV: str = "testing"
    TESTING: bool = True


class ProductionConfig(BaseConfig):
    """Production configuration."""

    APP_ENV: str = "production"
    DEBUG: bool = False


CONFIG_MAP: dict[str, type[BaseConfig]] = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(env_name: str | None = None) -> type[BaseConfig]:
    """Resolve configuration class from environment name."""
    selected = (env_name or os.getenv("APP_ENV", "development")).lower()
    return CONFIG_MAP.get(selected, DevelopmentConfig)
