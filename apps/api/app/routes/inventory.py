"""Public catalogue and admin inventory management endpoints."""

from __future__ import annotations

import re
from decimal import Decimal

from flask import Blueprint, Response, current_app, jsonify, request
from sqlalchemy import desc

from app.extensions import db
from app.middleware.auth import require_admin
from app.models.product import InventoryMovement, Product

inventory_bp = Blueprint("inventory", __name__, url_prefix="/api/v1")


def _require_db() -> tuple[Response, int] | None:
    if not current_app.config.get("SQLALCHEMY_DATABASE_URI"):
        return jsonify({"error": {"message": "Database is not configured."}}), 503
    return None


def _slugify(value: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", value.lower().strip())
    return cleaned.strip("-") or "product"


@inventory_bp.get("/products")
def list_public_products() -> tuple[Response, int]:
    """List active products for the public storefront."""
    if db_err := _require_db():
        return db_err
    products = Product.query.filter_by(is_active=True).order_by(desc(Product.created_at)).all()
    return jsonify({"products": [p.to_dict() for p in products]}), 200


@inventory_bp.get("/admin/overview")
@require_admin
def admin_inventory_overview() -> tuple[Response, int]:
    """Return real database-driven inventory overview metrics."""
    if db_err := _require_db():
        return db_err

    products = Product.query.all()
    active_products = sum(1 for p in products if p.is_active)
    out_of_stock = sum(1 for p in products if p.stock_qty <= 0)
    low_stock = sum(1 for p in products if 0 < p.stock_qty <= p.low_stock_threshold)
    total_units = sum(max(0, p.stock_qty) for p in products)
    inventory_value = sum(float(p.price_inr) * max(0, p.stock_qty) for p in products)

    return (
        jsonify(
            {
                "status": "ok",
                "metrics": {
                    "total_products": len(products),
                    "active_products": active_products,
                    "low_stock_count": low_stock,
                    "out_of_stock_count": out_of_stock,
                    "total_stock_units": total_units,
                    "total_inventory_value_inr": round(inventory_value, 2),
                },
            }
        ),
        200,
    )


@inventory_bp.get("/admin/products")
@require_admin
def admin_list_products() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    products = Product.query.order_by(desc(Product.updated_at)).all()
    return jsonify({"products": [p.to_dict() for p in products]}), 200


@inventory_bp.post("/admin/products")
@require_admin
def admin_create_product() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err

    data = request.get_json(silent=True) or {}
    sku = str(data.get("sku", "")).strip().upper()
    name_en = str(data.get("name_en", "")).strip()
    if not sku or not name_en:
        return jsonify({"error": {"message": "SKU and product name are required."}}), 400

    if Product.query.filter_by(sku=sku).first():
        return jsonify({"error": {"message": f"SKU '{sku}' already exists."}}), 409

    base_slug = _slugify(str(data.get("slug") or name_en))
    slug = base_slug
    counter = 1
    while Product.query.filter_by(slug=slug).first():
        counter += 1
        slug = f"{base_slug}-{counter}"

    stock_qty = max(0, int(data.get("stock_qty", 0)))
    product = Product(
        sku=sku,
        slug=slug,
        name_en=name_en,
        name_ta=str(data.get("name_ta", "")).strip(),
        description_en=str(data.get("description_en", "")).strip(),
        description_ta=str(data.get("description_ta", "")).strip(),
        category=str(data.get("category", "decorative-vases")).strip(),
        material=str(data.get("material", "Natural Clay")).strip(),
        dimensions=str(data.get("dimensions", "")).strip(),
        price_inr=Decimal(str(data.get("price_inr", 0))),
        compare_at_price_inr=(
            Decimal(str(data["compare_at_price_inr"]))
            if data.get("compare_at_price_inr") not in (None, "")
            else None
        ),
        stock_qty=stock_qty,
        low_stock_threshold=max(0, int(data.get("low_stock_threshold", 5))),
        image_url=str(data.get("image_url") or "/animations/pottery/posters/final.webp").strip(),
        is_active=bool(data.get("is_active", True)),
        is_featured=bool(data.get("is_featured", False)),
        is_new=bool(data.get("is_new", True)),
    )
    db.session.add(product)
    db.session.flush()

    if stock_qty > 0:
        db.session.add(
            InventoryMovement(
                product_id=product.id,
                delta=stock_qty,
                stock_before=0,
                stock_after=stock_qty,
                reason="Initial stock",
            )
        )

    db.session.commit()
    return jsonify({"product": product.to_dict()}), 201


@inventory_bp.put("/admin/products/<int:product_id>")
@require_admin
def admin_update_product(product_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err

    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"error": {"message": "Product not found."}}), 404

    data = request.get_json(silent=True) or {}
    if "sku" in data:
        new_sku = str(data["sku"]).strip().upper()
        if new_sku and new_sku != product.sku:
            if Product.query.filter_by(sku=new_sku).first():
                return jsonify({"error": {"message": f"SKU '{new_sku}' already exists."}}), 409
            product.sku = new_sku

    for field in (
        "name_en",
        "name_ta",
        "description_en",
        "description_ta",
        "category",
        "material",
        "dimensions",
        "image_url",
    ):
        if field in data:
            setattr(product, field, str(data[field] or "").strip())

    if "price_inr" in data:
        product.price_inr = Decimal(str(data["price_inr"]))
    if "compare_at_price_inr" in data:
        val = data["compare_at_price_inr"]
        product.compare_at_price_inr = Decimal(str(val)) if val not in (None, "") else None
    if "low_stock_threshold" in data:
        product.low_stock_threshold = max(0, int(data["low_stock_threshold"]))
    for flag in ("is_active", "is_featured", "is_new"):
        if flag in data:
            setattr(product, flag, bool(data[flag]))

    db.session.commit()
    return jsonify({"product": product.to_dict()}), 200


@inventory_bp.delete("/admin/products/<int:product_id>")
@require_admin
def admin_delete_product(product_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err

    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"error": {"message": "Product not found."}}), 404

    db.session.delete(product)
    db.session.commit()
    return jsonify({"deleted": True, "id": product_id}), 200


@inventory_bp.post("/admin/products/<int:product_id>/stock")
@require_admin
def admin_adjust_stock(product_id: int) -> tuple[Response, int]:
    """Adjust stock using mode: 'add', 'remove', or 'set', recording an audit movement."""
    if db_err := _require_db():
        return db_err

    product = db.session.get(Product, product_id)
    if not product:
        return jsonify({"error": {"message": "Product not found."}}), 404

    data = request.get_json(silent=True) or {}
    mode = str(data.get("mode", "add")).lower()
    quantity = int(data.get("quantity", 0))
    reason = str(data.get("reason") or "Manual adjustment").strip()[:255]

    if quantity < 0:
        return jsonify({"error": {"message": "Quantity must be non-negative."}}), 400

    before = product.stock_qty
    if mode == "add":
        after = before + quantity
    elif mode == "remove":
        after = max(0, before - quantity)
    elif mode == "set":
        after = quantity
    else:
        return jsonify({"error": {"message": "Invalid mode. Use add, remove, or set."}}), 400

    product.stock_qty = after
    movement = InventoryMovement(
        product_id=product.id,
        delta=after - before,
        stock_before=before,
        stock_after=after,
        reason=reason,
    )
    db.session.add(movement)
    db.session.commit()

    return jsonify({"product": product.to_dict(), "movement": movement.to_dict()}), 200


@inventory_bp.get("/admin/inventory/movements")
@require_admin
def admin_list_movements() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    movements = (
        InventoryMovement.query.order_by(desc(InventoryMovement.created_at)).limit(100).all()
    )
    return jsonify({"movements": [m.to_dict() for m in movements]}), 200
