"""Foundation and database readiness tests for the ZAHRA Flask API."""

from __future__ import annotations

import pytest
from flask import Flask
from flask.testing import FlaskClient

from app import create_app


@pytest.fixture()
def app() -> Flask:
    return create_app("testing")


@pytest.fixture()
def client(app: Flask) -> FlaskClient:
    return app.test_client()


def test_app_initializes_in_testing_mode(app: Flask) -> None:
    assert app.config["TESTING"] is True
    assert app.config["APP_ENV"] == "testing"


def test_root_health(client: FlaskClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}
    assert "X-Request-ID" in response.headers


def test_api_v1_health(client: FlaskClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.get_json()
    assert payload["status"] == "ok"
    assert payload["service"] == "zahra-api"
    assert "version" in payload


def test_api_v1_version(client: FlaskClient) -> None:
    response = client.get("/api/v1/version")
    assert response.status_code == 200
    payload = response.get_json()
    assert payload["service"] == "zahra-api"
    assert "version" in payload


def test_db_health_returns_503_when_unconfigured(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    isolated_app = create_app("testing")
    isolated_app.config["SQLALCHEMY_DATABASE_URI"] = None
    response = isolated_app.test_client().get("/api/v1/health/db")
    assert response.status_code == 503
    assert response.get_json() == {"status": "unconfigured", "database": "not_configured"}


def test_structured_404_error(client: FlaskClient) -> None:
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
    payload = response.get_json()
    assert payload["error"]["code"] == 404
    assert payload["error"]["request_id"]
