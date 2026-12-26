"""Public wholesale quote submission & admin lead management endpoints."""

from __future__ import annotations

import json
import re

from flask import Blueprint, Response, current_app, jsonify, request
from sqlalchemy import desc

from app.extensions import db
from app.middleware.auth import require_admin
from app.models.commerce import WholesaleLead

wholesale_bp = Blueprint("wholesale", __name__, url_prefix="/api/v1")

_PHONE_RE = re.compile(r"^[6-9]\d{9}$")
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _normalize_phone(raw: str) -> str:
    digits = re.sub(r"\D+", "", raw or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return digits


def _require_db() -> tuple[Response, int] | None:
    if not current_app.config.get("SQLALCHEMY_DATABASE_URI"):
        return jsonify({"error": {"message": "Database is not configured."}}), 503
    return None


@wholesale_bp.post("/wholesale/leads")
def submit_wholesale_lead() -> tuple[Response, int]:
    """Submit a price-free B2B wholesale quote request."""
    if db_err := _require_db():
        return db_err
    db.create_all()

    data = request.get_json(silent=True) or {}
    contact_name = str(data.get("contact_name", "")).strip()
    company_name = str(data.get("company_name", "")).strip()
    phone = _normalize_phone(str(data.get("phone", "")))
    email = str(data.get("email", "")).strip()
    city = str(data.get("city", "")).strip()
    business_type = str(data.get("business_type", "retail")).strip() or "retail"
    notes = str(data.get("notes", "")).strip()[:1000]
    raw_items = data.get("items") or []

    errors: dict[str, str] = {}
    if len(contact_name) < 2:
        errors["contact_name"] = "Enter your full name."
    if len(company_name) < 2:
        errors["company_name"] = "Enter your business name."
    if not _PHONE_RE.match(phone):
        errors["phone"] = "Enter a valid 10-digit mobile number."
    if not _EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    if len(city) < 2:
        errors["city"] = "Enter your city or state."

    if errors:
        return (
            jsonify(
                {
                    "error": {
                        "message": "Please fill all required wholesale enquiry fields.",
                        "fields": errors,
                    }
                }
            ),
            400,
        )

    cleaned_items = []
    if isinstance(raw_items, list):
        for entry in raw_items[:50]:
            if isinstance(entry, dict) and entry.get("name"):
                cleaned_items.append(
                    {
                        "name": str(entry.get("name", ""))[:120],
                        "quantity": max(1, int(entry.get("quantity", 1) or 1)),
                    }
                )

    lead = WholesaleLead(
        contact_name=contact_name,
        company_name=company_name,
        phone=phone,
        email=email,
        city=city,
        business_type=business_type,
        items_json=json.dumps(cleaned_items),
        notes=notes,
        status="new",
    )
    db.session.add(lead)
    db.session.commit()
    return jsonify({"lead": lead.to_dict(), "submitted": True}), 201


@wholesale_bp.get("/admin/wholesale/leads")
@require_admin
def list_wholesale_leads() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    db.create_all()
    leads = WholesaleLead.query.order_by(desc(WholesaleLead.created_at)).all()
    return jsonify({"leads": [lead.to_dict() for lead in leads]}), 200


@wholesale_bp.patch("/admin/wholesale/leads/<int:lead_id>")
@require_admin
def update_wholesale_lead_status(lead_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    lead = db.session.get(WholesaleLead, lead_id)
    if not lead:
        return jsonify({"error": {"message": "Wholesale lead not found."}}), 404
    data = request.get_json(silent=True) or {}
    status = str(data.get("status", "")).strip().lower()
    if status not in {"new", "quoted", "confirmed", "closed"}:
        return jsonify({"error": {"message": "Invalid status."}}), 400
    lead.status = status
    db.session.commit()
    return jsonify({"lead": lead.to_dict()}), 200
