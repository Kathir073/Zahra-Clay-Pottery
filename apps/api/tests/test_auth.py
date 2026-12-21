"""Unit tests for Argon2 hashing, Pydantic schemas, and JWT auth routes."""

from __future__ import annotations

import pytest
from flask import Flask
from flask.testing import FlaskClient
from pydantic import ValidationError

from app import create_app
from app.schemas.auth import RegisterRequest
from app.services.auth import hash_password, verify_password


@pytest.fixture()
def app(monkeypatch: pytest.MonkeyPatch) -> Flask:
    monkeypatch.setenv("JWT_SECRET_KEY", "test-secret-key-for-unit-tests-only")
    monkeypatch.delenv("DATABASE_URL", raising=False)
    instance = create_app("testing")
    instance.config["SQLALCHEMY_DATABASE_URI"] = None
    return instance


@pytest.fixture()
def client(app: Flask) -> FlaskClient:
    return app.test_client()


def test_argon2_hash_and_verify() -> None:
    hashed = hash_password("StrongClayPass123!")
    assert hashed != "StrongClayPass123!"
    assert verify_password(hashed, "StrongClayPass123!") is True
    assert verify_password(hashed, "WrongPassword") is False


def test_register_schema_rejects_short_password() -> None:
    with pytest.raises(ValidationError):
        RegisterRequest(email="user@example.com", full_name="Artisan", password="short")


def test_me_requires_jwt_token(client: FlaskClient) -> None:
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_register_returns_503_when_db_unconfigured(client: FlaskClient) -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "user@example.com",
            "full_name": "Artisan One",
            "password": "StrongClayPass123!",
        },
    )
    assert response.status_code == 503
