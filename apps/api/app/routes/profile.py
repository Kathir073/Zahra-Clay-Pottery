"""Customer delivery profile endpoints backed by Neon PostgreSQL."""

from __future__ import annotations

import re

from flask import Blueprint, Response, current_app, g, jsonify, request

from app.extensions import db
from app.middleware.auth import require_auth
from app.models.commerce import Customer

profile_bp = Blueprint("profile", __name__, url_prefix="/api/v1/profile")

_PHONE_RE = re.compile(r"^[6-9]\d{9}$")
_PINCODE_RE = re.compile(r"^[1-9]\d{5}$")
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


@profile_bp.get("/delivery")
@require_auth
def get_delivery_profile() -> tuple[Response, int]:
    """Return the signed-in customer's saved delivery details."""
    if db_err := _require_db():
        return db_err
    db.create_all()

    claims = getattr(g, "firebase_user", {}) or {}
    uid = str(claims.get("uid", "")).strip()
    email = str(claims.get("email", "")).strip()
    name = str(claims.get("name", "")).strip()

    customer = Customer.query.filter_by(firebase_uid=uid).first()
    if not customer and email:
        customer = Customer.query.filter_by(email=email).first()

    if customer:
        return jsonify({"delivery": customer.to_dict()}), 200

    return (
        jsonify(
            {
                "delivery": {
                    "name": name,
                    "email": email,
                    "phone": "",
                    "address": "",
                    "city": "",
                    "state": "Tamil Nadu",
                    "pincode": "",
                    "landmark": "",
                }
            }
        ),
        200,
    )


@profile_bp.put("/delivery")
@require_auth
def upsert_delivery_profile() -> tuple[Response, int]:
    """Validate and save essential delivery details for the signed-in customer."""
    if db_err := _require_db():
        return db_err
    db.create_all()

    claims = getattr(g, "firebase_user", {}) or {}
    uid = str(claims.get("uid", "")).strip()
    if not uid:
        return jsonify({"error": {"message": "Unauthorized."}}), 401

    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email") or claims.get("email") or "").strip()
    phone = _normalize_phone(str(data.get("phone", "")))
    address = str(data.get("address", "")).strip()
    city = str(data.get("city", "")).strip()
    state = str(data.get("state", "Tamil Nadu")).strip() or "Tamil Nadu"
    pincode = re.sub(r"\D+", "", str(data.get("pincode", "")))
    landmark = str(data.get("landmark", "")).strip()[:120]

    errors: dict[str, str] = {}
    if len(name) < 2:
        errors["name"] = "Enter your full name."
    if not _PHONE_RE.match(phone):
        errors["phone"] = "Enter a valid 10-digit mobile number."
    if not email or not _EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    if len(address) < 10:
        errors["address"] = "Enter your complete street address."
    if len(city) < 2:
        errors["city"] = "Enter your city or district."
    if not _PINCODE_RE.match(pincode):
        errors["pincode"] = "Enter a valid 6-digit PIN code."

    if errors:
        return (
            jsonify(
                {
                    "error": {
                        "message": "Please fill all required delivery details correctly.",
                        "fields": errors,
                    }
                }
            ),
            400,
        )

    customer = Customer.query.filter_by(firebase_uid=uid).first()
    if not customer and email:
        customer = Customer.query.filter_by(email=email).first()

    if customer:
        customer.firebase_uid = uid
        customer.name = name
        customer.email = email
        customer.phone = phone
        customer.address = address
        customer.city = city
        customer.state = state
        customer.pincode = pincode
        customer.landmark = landmark
    else:
        customer = Customer(
            firebase_uid=uid,
            name=name,
            email=email,
            phone=phone,
            address=address,
            city=city,
            state=state,
            pincode=pincode,
            landmark=landmark,
            customer_type="retail",
        )
        db.session.add(customer)

    db.session.commit()
    return jsonify({"delivery": customer.to_dict(), "saved": True}), 200
