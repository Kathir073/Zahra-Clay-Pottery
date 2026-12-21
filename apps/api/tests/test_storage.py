"""Unit tests for Cloudflare R2 object storage service and readiness endpoint."""

from __future__ import annotations

import pytest
from flask import Flask
from flask.testing import FlaskClient

from app import create_app
from app.services.storage import (
    R2StorageConfig,
    generate_presigned_upload_url,
    get_public_url,
)


@pytest.fixture()
def app() -> Flask:
    return create_app("testing")


@pytest.fixture()
def client(app: Flask) -> FlaskClient:
    return app.test_client()


def test_storage_health_returns_503_when_unconfigured(
    client: FlaskClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    for var in ("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME"):
        monkeypatch.delenv(var, raising=False)

    response = client.get("/api/v1/health/storage")
    assert response.status_code == 503
    assert response.get_json() == {"status": "unconfigured", "storage": "not_configured"}


def test_storage_health_returns_200_when_configured(
    client: FlaskClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("R2_ACCOUNT_ID", "test-account")
    monkeypatch.setenv("R2_ACCESS_KEY_ID", "test-key")
    monkeypatch.setenv("R2_SECRET_ACCESS_KEY", "test-secret")
    monkeypatch.setenv("R2_BUCKET_NAME", "zahra-media")

    response = client.get("/api/v1/health/storage")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok", "storage": "configured"}


def test_rejects_unsupported_content_type() -> None:
    with pytest.raises(ValueError, match="Unsupported media content type"):
        generate_presigned_upload_url("test.exe", "application/x-msdownload")


def test_get_public_url(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("R2_PUBLIC_BASE_URL", "https://media.zahra.example/")
    cfg = R2StorageConfig()
    assert get_public_url("/products/vase.webp", cfg) == (
        "https://media.zahra.example/products/vase.webp"
    )
