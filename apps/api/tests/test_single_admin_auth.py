"""Security tests for single-owner Firebase administrator authorization."""

from __future__ import annotations

from typing import Any

import pytest
from flask import Flask
from flask.testing import FlaskClient

from app import create_app
from app.services.firebase_auth import is_admin_uid


@pytest.fixture()
def app(monkeypatch: pytest.MonkeyPatch) -> Flask:
    monkeypatch.setenv("ADMIN_FIREBASE_UID", "owner-firebase-uid-123")
    monkeypatch.delenv("DATABASE_URL", raising=False)
    instance = create_app("testing")
    return instance


@pytest.fixture()
def client(app: Flask) -> FlaskClient:
    return app.test_client()


def test_is_admin_uid_fails_closed_when_unset(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("ADMIN_FIREBASE_UID", raising=False)
    assert is_admin_uid("owner-firebase-uid-123") is False


def test_admin_me_returns_503_when_admin_uid_missing(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("ADMIN_FIREBASE_UID", raising=False)
    isolated = create_app("testing")
    response = isolated.test_client().get("/api/v1/admin/me")
    assert response.status_code == 503


def test_admin_me_requires_bearer_token(client: FlaskClient) -> None:
    response = client.get("/api/v1/admin/me")
    assert response.status_code == 401


def test_customer_uid_denied_admin_access(
    client: FlaskClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fake_verify(token: str, check_revoked: bool = False) -> dict[str, Any]:
        return {"uid": "customer-uid-999", "email": "buyer@example.com", "email_verified": True}

    monkeypatch.setattr("app.middleware.auth.verify_firebase_token", fake_verify)
    response = client.get("/api/v1/admin/me", headers={"Authorization": "Bearer customer-token"})
    assert response.status_code == 403


def test_unverified_owner_email_denied_admin_access(
    client: FlaskClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fake_verify(token: str, check_revoked: bool = False) -> dict[str, Any]:
        return {
            "uid": "owner-firebase-uid-123",
            "email": "owner@example.com",
            "email_verified": False,
        }

    monkeypatch.setattr("app.middleware.auth.verify_firebase_token", fake_verify)
    response = client.get("/api/v1/admin/me", headers={"Authorization": "Bearer owner-token"})
    assert response.status_code == 403


def test_verified_owner_uid_granted_admin_access(
    client: FlaskClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fake_verify(token: str, check_revoked: bool = False) -> dict[str, Any]:
        assert check_revoked is True
        return {
            "uid": "owner-firebase-uid-123",
            "email": "owner@example.com",
            "email_verified": True,
        }

    monkeypatch.setattr("app.middleware.auth.verify_firebase_token", fake_verify)
    response = client.get("/api/v1/admin/me", headers={"Authorization": "Bearer owner-token"})
    assert response.status_code == 200
    assert response.get_json()["admin"]["is_admin"] is True
