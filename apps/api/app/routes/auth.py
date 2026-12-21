"""Authentication API endpoints (/api/v1/auth/*)."""

from __future__ import annotations

from flask import Blueprint, Response, current_app, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required
from pydantic import ValidationError

from app.extensions import db
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest
from app.services.auth import hash_password, verify_password

auth_bp = Blueprint("auth", __name__, url_prefix="/api/v1/auth")


def _require_database() -> tuple[Response, int] | None:
    if not current_app.config.get("SQLALCHEMY_DATABASE_URI"):
        return jsonify({"error": {"message": "Database is not configured."}}), 503
    return None


@auth_bp.post("/register")
def register() -> tuple[Response, int]:
    """Register a new customer account."""
    if db_err := _require_database():
        return db_err

    try:
        payload = RegisterRequest.model_validate(request.get_json(silent=True) or {})
    except ValidationError as exc:
        return jsonify({"error": {"message": "Validation failed", "details": exc.errors()}}), 400

    email = payload.email.lower()
    if User.query.filter_by(email=email).first():
        return jsonify({"error": {"message": "An account with this email already exists."}}), 409

    user = User(
        email=email,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        role="customer",
    )
    db.session.add(user)
    db.session.commit()

    token = create_access_token(
        identity=str(user.id),
        additional_claims={"role": user.role},
    )
    return jsonify({"access_token": token, "user": user.to_public_dict()}), 201


@auth_bp.post("/login")
def login() -> tuple[Response, int]:
    """Authenticate an existing customer or admin."""
    if db_err := _require_database():
        return db_err

    try:
        payload = LoginRequest.model_validate(request.get_json(silent=True) or {})
    except ValidationError as exc:
        return jsonify({"error": {"message": "Validation failed", "details": exc.errors()}}), 400

    user = User.query.filter_by(email=payload.email.lower()).first()
    if not user or not verify_password(user.password_hash, payload.password):
        return jsonify({"error": {"message": "Invalid email or password."}}), 401

    if not user.is_active:
        return jsonify({"error": {"message": "Account is deactivated."}}), 403

    token = create_access_token(
        identity=str(user.id),
        additional_claims={"role": user.role},
    )
    return jsonify({"access_token": token, "user": user.to_public_dict()}), 200


@auth_bp.get("/me")
@jwt_required()
def me() -> tuple[Response, int]:
    """Return the authenticated user's profile."""
    if db_err := _require_database():
        return db_err

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({"error": {"message": "User not found."}}), 404

    return jsonify({"user": user.to_public_dict()}), 200
