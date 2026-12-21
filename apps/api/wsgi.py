"""WSGI entry point for Gunicorn and local Flask development."""

from __future__ import annotations

from app import create_app

app = create_app()
