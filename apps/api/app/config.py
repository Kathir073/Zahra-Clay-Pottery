"""Environment-based configuration for the ZAHRA Flask API."""

from __future__ import annotations

import os


def _parse_origins(raw: str) -> list[str]:
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


class BaseConfig:
    """Shared base configuration."""

    APP_NAME: str = "zahra-api"
    APP_ENV: str = os.getenv("APP_ENV", "development")
    APP_VERSION: str = os.getenv("APP_VERSION", "0.1.0")
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://127.0.0.1:3000")
    CORS_ALLOWED_ORIGINS: list[str] = _parse_origins(
        os.getenv("CORS_ALLOWED_ORIGINS", "http://127.0.0.1:3000,http://localhost:3000")
    )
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
