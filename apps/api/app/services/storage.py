"""Cloudflare R2 S3-compatible object storage service."""

from __future__ import annotations

import os
from typing import Any

import boto3
from botocore.config import Config

ALLOWED_MEDIA_CONTENT_TYPES: frozenset[str] = frozenset(
    {
        "image/webp",
        "image/avif",
        "image/jpeg",
        "image/png",
        "model/gltf-binary",
        "application/octet-stream",
    }
)


class R2StorageConfig:
    """Reads Cloudflare R2 configuration from environment variables."""

    def __init__(self) -> None:
        self.account_id = os.getenv("R2_ACCOUNT_ID", "").strip()
        self.access_key_id = os.getenv("R2_ACCESS_KEY_ID", "").strip()
        self.secret_access_key = os.getenv("R2_SECRET_ACCESS_KEY", "").strip()
        self.bucket_name = os.getenv("R2_BUCKET_NAME", "").strip()
        self.public_base_url = os.getenv("R2_PUBLIC_BASE_URL", "").strip().rstrip("/")

    @property
    def endpoint_url(self) -> str:
        return f"https://{self.account_id}.r2.cloudflarestorage.com"

    def is_configured(self) -> bool:
        return all(
            [
                self.account_id,
                self.access_key_id,
                self.secret_access_key,
                self.bucket_name,
            ]
        )


def _create_s3_client(config: R2StorageConfig) -> Any:
    return boto3.client(
        "s3",
        endpoint_url=config.endpoint_url,
        aws_access_key_id=config.access_key_id,
        aws_secret_access_key=config.secret_access_key,
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )


def generate_presigned_upload_url(
    object_key: str,
    content_type: str,
    expires_in: int = 300,
    config: R2StorageConfig | None = None,
) -> str:
    """Generate a presigned PUT URL for uploading media directly to Cloudflare R2."""
    if content_type not in ALLOWED_MEDIA_CONTENT_TYPES:
        raise ValueError(f"Unsupported media content type: {content_type}")

    cfg = config or R2StorageConfig()
    if not cfg.is_configured():
        raise RuntimeError("Cloudflare R2 storage is not configured.")

    client = _create_s3_client(cfg)
    return str(
        client.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": cfg.bucket_name,
                "Key": object_key,
                "ContentType": content_type,
            },
            ExpiresIn=expires_in,
        )
    )


def generate_presigned_download_url(
    object_key: str,
    expires_in: int = 300,
    config: R2StorageConfig | None = None,
) -> str:
    """Generate a presigned GET URL for private media in Cloudflare R2."""
    cfg = config or R2StorageConfig()
    if not cfg.is_configured():
        raise RuntimeError("Cloudflare R2 storage is not configured.")

    client = _create_s3_client(cfg)
    return str(
        client.generate_presigned_url(
            ClientMethod="get_object",
            Params={"Bucket": cfg.bucket_name, "Key": object_key},
            ExpiresIn=expires_in,
        )
    )


def get_public_url(object_key: str, config: R2StorageConfig | None = None) -> str | None:
    """Return the public CDN URL for an object if R2_PUBLIC_BASE_URL is configured."""
    cfg = config or R2StorageConfig()
    if not cfg.public_base_url:
        return None
    return f"{cfg.public_base_url}/{object_key.lstrip('/')}"
