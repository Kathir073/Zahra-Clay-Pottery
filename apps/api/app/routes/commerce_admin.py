"""End-to-end admin endpoints for ZAHRA's 13-module dashboard."""

from __future__ import annotations

import re
from collections import defaultdict
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from flask import Blueprint, Response, current_app, jsonify, request
from sqlalchemy import desc

from app.extensions import db
from app.middleware.auth import require_admin
from app.models.commerce import (
    Banner,
    Category,
    Coupon,
    Customer,
    Order,
    OrderItem,
    PaymentRecord,
    ReturnRequest,
    StoreSetting,
)
from app.models.product import InventoryMovement, Product

commerce_admin_bp = Blueprint("commerce_admin", __name__, url_prefix="/api/v1/admin")

DEFAULT_SETTINGS: dict[str, str] = {
    "store_name": "ZAHRA Clay Pottery",
    "tagline": "Shaped by Earth. Crafted with Soul.",
    "support_email": "",
    "support_phone": "",
    "whatsapp_number": "",
    "gst_number": "",
    "currency": "INR",
    "default_low_stock_threshold": "5",
    "address": "",
}


def _require_db() -> tuple[Response, int] | None:
    if not current_app.config.get("SQLALCHEMY_DATABASE_URI"):
        return jsonify({"error": {"message": "Database is not configured."}}), 503
    return None


def _slugify(value: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", value.lower().strip())
    return cleaned.strip("-") or "item"


def _ensure_tables() -> None:
    """Create missing commerce tables safely if migrations haven't run yet."""
    db.create_all()


@commerce_admin_bp.get("/dashboard-summary")
@require_admin
def dashboard_summary() -> tuple[Response, int]:
    """Unified KPI, 30-day revenue series, recent orders, and best sellers."""
    if db_err := _require_db():
        return db_err
    _ensure_tables()

    products = Product.query.all()
    orders = Order.query.order_by(desc(Order.created_at)).all()
    customers_count = Customer.query.count()

    valid_orders = [o for o in orders if o.status != "cancelled"]
    total_sales = sum(float(o.total_inr) for o in valid_orders)
    pending_orders = sum(1 for o in orders if o.status == "pending")
    low_stock_count = sum(1 for p in products if 0 < p.stock_qty <= p.low_stock_threshold)
    out_of_stock_count = sum(1 for p in products if p.stock_qty <= 0)
    total_units = sum(max(0, p.stock_qty) for p in products)
    inventory_value = sum(float(p.price_inr) * max(0, p.stock_qty) for p in products)

    # 30-day revenue series
    today = datetime.now(UTC).date()
    daily_totals: dict[str, float] = {
        (today - timedelta(days=i)).isoformat(): 0.0 for i in range(29, -1, -1)
    }
    for order in valid_orders:
        if order.created_at:
            day_key = order.created_at.date().isoformat()
            if day_key in daily_totals:
                daily_totals[day_key] += float(order.total_inr)
    revenue_series = [
        {"date": day, "revenue": round(amount, 2)} for day, amount in daily_totals.items()
    ]

    # Best sellers aggregation
    product_stats: dict[str, dict[str, float | int | str]] = defaultdict(
        lambda: {"product": "", "sku": "", "units": 0, "revenue": 0.0}
    )
    for order in valid_orders:
        for item in order.items:
            key = item.product_sku or item.product_name
            product_stats[key]["product"] = item.product_name
            product_stats[key]["sku"] = item.product_sku
            product_stats[key]["units"] = int(product_stats[key]["units"]) + item.quantity
            product_stats[key]["revenue"] = round(
                float(product_stats[key]["revenue"]) + float(item.line_total_inr), 2
            )
    best_sellers = sorted(product_stats.values(), key=lambda x: float(x["revenue"]), reverse=True)[
        :6
    ]

    return (
        jsonify(
            {
                "kpis": {
                    "total_sales_inr": round(total_sales, 2),
                    "total_orders": len(orders),
                    "total_products": len(products),
                    "total_customers": customers_count,
                    "pending_orders": pending_orders,
                    "low_stock_count": low_stock_count + out_of_stock_count,
                    "out_of_stock_count": out_of_stock_count,
                    "total_stock_units": total_units,
                    "inventory_value_inr": round(inventory_value, 2),
                },
                "revenue_series": revenue_series,
                "recent_orders": [o.to_dict() for o in orders[:8]],
                "best_sellers": best_sellers,
            }
        ),
        200,
    )


# ---------------- Categories ----------------
@commerce_admin_bp.get("/categories")
@require_admin
def list_categories() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    cats = Category.query.order_by(Category.sort_order.asc(), Category.name_en.asc()).all()
    counts = defaultdict(int)
    for p in Product.query.all():
        counts[p.category] += 1
    return jsonify({"categories": [c.to_dict(counts[c.slug]) for c in cats]}), 200


@commerce_admin_bp.post("/categories")
@require_admin
def create_category() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    data = request.get_json(silent=True) or {}
    name_en = str(data.get("name_en", "")).strip()
    if not name_en:
        return jsonify({"error": {"message": "Category name is required."}}), 400
    slug = _slugify(str(data.get("slug") or name_en))
    if Category.query.filter_by(slug=slug).first():
        return jsonify({"error": {"message": f"Category '{slug}' already exists."}}), 409
    cat = Category(
        slug=slug,
        name_en=name_en,
        name_ta=str(data.get("name_ta", "")).strip(),
        description=str(data.get("description", "")).strip(),
        sort_order=int(data.get("sort_order", 0)),
        is_active=bool(data.get("is_active", True)),
    )
    db.session.add(cat)
    db.session.commit()
    return jsonify({"category": cat.to_dict(0)}), 201


@commerce_admin_bp.delete("/categories/<int:cat_id>")
@require_admin
def delete_category(cat_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    cat = db.session.get(Category, cat_id)
    if not cat:
        return jsonify({"error": {"message": "Category not found."}}), 404
    db.session.delete(cat)
    db.session.commit()
    return jsonify({"deleted": True, "id": cat_id}), 200


# ---------------- Customers ----------------
@commerce_admin_bp.get("/customers")
@require_admin
def list_customers() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    customers = Customer.query.order_by(desc(Customer.created_at)).all()
    order_stats: dict[int, tuple[int, float]] = defaultdict(lambda: (0, 0.0))
    for order in Order.query.all():
        if order.customer_id and order.status != "cancelled":
            cnt, spent = order_stats[order.customer_id]
            order_stats[order.customer_id] = (cnt + 1, spent + float(order.total_inr))
    return (
        jsonify(
            {
                "customers": [
                    c.to_dict(order_stats[c.id][0], order_stats[c.id][1]) for c in customers
                ]
            }
        ),
        200,
    )


@commerce_admin_bp.post("/customers")
@require_admin
def create_customer() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    if not name:
        return jsonify({"error": {"message": "Customer name is required."}}), 400
    customer = Customer(
        name=name,
        email=str(data.get("email", "")).strip(),
        phone=str(data.get("phone", "")).strip(),
        city=str(data.get("city", "")).strip(),
        address=str(data.get("address", "")).strip(),
        customer_type=str(data.get("customer_type", "retail")).strip() or "retail",
        notes=str(data.get("notes", "")).strip(),
    )
    db.session.add(customer)
    db.session.commit()
    return jsonify({"customer": customer.to_dict()}), 201


@commerce_admin_bp.delete("/customers/<int:customer_id>")
@require_admin
def delete_customer(customer_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    customer = db.session.get(Customer, customer_id)
    if not customer:
        return jsonify({"error": {"message": "Customer not found."}}), 404
    db.session.delete(customer)
    db.session.commit()
    return jsonify({"deleted": True, "id": customer_id}), 200


# ---------------- Orders & Counter Billing (POS) ----------------
@commerce_admin_bp.get("/orders")
@require_admin
def list_orders() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    orders = Order.query.order_by(desc(Order.created_at)).limit(200).all()
    return jsonify({"orders": [o.to_dict() for o in orders]}), 200


@commerce_admin_bp.post("/orders")
@require_admin
def create_order() -> tuple[Response, int]:
    """Create an order or POS bill, deduct stock, and record payment."""
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    data = request.get_json(silent=True) or {}
    raw_items = data.get("items") or []
    if not isinstance(raw_items, list) or len(raw_items) == 0:
        return jsonify({"error": {"message": "Add at least one item to create an order."}}), 400

    stamp = datetime.now(UTC).strftime("%y%m%d")
    seq = Order.query.count() + 1
    order_number = f"ZHR-{stamp}-{seq:04d}"

    subtotal = Decimal("0.00")
    order_items: list[OrderItem] = []

    for entry in raw_items:
        product_id = entry.get("product_id")
        qty = max(1, int(entry.get("quantity", 1)))
        product = db.session.get(Product, int(product_id)) if product_id else None
        if not product:
            return jsonify({"error": {"message": "One or more products were not found."}}), 404
        if product.stock_qty < qty:
            return (
                jsonify(
                    {
                        "error": {
                            "message": (
                                f"Insufficient stock for {product.name_en} "
                                f"(available: {product.stock_qty})."
                            )
                        }
                    }
                ),
                409,
            )

        before = product.stock_qty
        product.stock_qty = before - qty
        db.session.add(
            InventoryMovement(
                product_id=product.id,
                delta=-qty,
                stock_before=before,
                stock_after=product.stock_qty,
                reason=f"Order {order_number}",
            )
        )

        unit_price = Decimal(str(product.price_inr))
        line_total = unit_price * qty
        subtotal += line_total
        order_items.append(
            OrderItem(
                product_id=product.id,
                product_sku=product.sku,
                product_name=product.name_en,
                quantity=qty,
                unit_price_inr=unit_price,
                line_total_inr=line_total,
            )
        )

    discount = Decimal(str(data.get("discount_inr", 0) or 0))
    coupon_code = str(data.get("coupon_code", "")).strip().upper()
    if coupon_code:
        coupon = Coupon.query.filter_by(code=coupon_code, is_active=True).first()
        if coupon and subtotal >= Decimal(str(coupon.min_order_inr)):
            if coupon.discount_type == "percent":
                discount = (subtotal * Decimal(str(coupon.discount_value))) / Decimal("100")
            else:
                discount = Decimal(str(coupon.discount_value))
            coupon.used_count += 1

    discount = min(subtotal, max(Decimal("0.00"), discount))
    total = max(Decimal("0.00"), subtotal - discount)
    channel = str(data.get("channel", "pos")).strip() or "pos"
    payment_method = str(data.get("payment_method", "cash")).strip() or "cash"
    payment_status = "paid" if channel == "pos" else str(data.get("payment_status", "pending"))
    status = "confirmed" if channel == "pos" else str(data.get("status", "pending"))

    order = Order(
        order_number=order_number,
        customer_id=data.get("customer_id") or None,
        customer_name=str(data.get("customer_name") or "Walk-in Customer").strip(),
        customer_phone=str(data.get("customer_phone") or "").strip(),
        customer_email=str(data.get("customer_email") or "").strip(),
        shipping_address=str(data.get("shipping_address") or "").strip(),
        channel=channel,
        status=status,
        payment_method=payment_method,
        payment_status=payment_status,
        coupon_code=coupon_code,
        subtotal_inr=subtotal,
        discount_inr=discount,
        tax_inr=Decimal("0.00"),
        total_inr=total,
        notes=str(data.get("notes") or "").strip(),
    )
    order.items = order_items
    db.session.add(order)
    db.session.flush()

    db.session.add(
        PaymentRecord(
            order_id=order.id,
            order_number=order.order_number,
            customer_name=order.customer_name,
            method=payment_method,
            amount_inr=total,
            status=payment_status,
            reference=f"{payment_method.upper()}-{order_number}",
        )
    )
    db.session.commit()
    return jsonify({"order": order.to_dict()}), 201


@commerce_admin_bp.patch("/orders/<int:order_id>/status")
@require_admin
def update_order_status(order_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    order = db.session.get(Order, order_id)
    if not order:
        return jsonify({"error": {"message": "Order not found."}}), 404
    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "")).strip().lower()
    allowed = {"pending", "confirmed", "packed", "shipped", "delivered", "cancelled"}
    if new_status not in allowed:
        return jsonify({"error": {"message": "Invalid order status."}}), 400

    # Restore stock when cancelling a previously active order
    if new_status == "cancelled" and order.status != "cancelled":
        for item in order.items:
            if item.product_id:
                product = db.session.get(Product, item.product_id)
                if product:
                    before = product.stock_qty
                    product.stock_qty = before + item.quantity
                    db.session.add(
                        InventoryMovement(
                            product_id=product.id,
                            delta=item.quantity,
                            stock_before=before,
                            stock_after=product.stock_qty,
                            reason=f"Cancelled {order.order_number}",
                        )
                    )

    order.status = new_status
    db.session.commit()
    return jsonify({"order": order.to_dict()}), 200


# ---------------- Coupons ----------------
@commerce_admin_bp.get("/coupons")
@require_admin
def list_coupons() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    coupons = Coupon.query.order_by(desc(Coupon.created_at)).all()
    return jsonify({"coupons": [c.to_dict() for c in coupons]}), 200


@commerce_admin_bp.post("/coupons")
@require_admin
def create_coupon() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    data = request.get_json(silent=True) or {}
    code = str(data.get("code", "")).strip().upper()
    if not code:
        return jsonify({"error": {"message": "Coupon code is required."}}), 400
    if Coupon.query.filter_by(code=code).first():
        return jsonify({"error": {"message": f"Coupon '{code}' already exists."}}), 409
    coupon = Coupon(
        code=code,
        discount_type="flat" if data.get("discount_type") == "flat" else "percent",
        discount_value=Decimal(str(data.get("discount_value", 0))),
        min_order_inr=Decimal(str(data.get("min_order_inr", 0) or 0)),
        usage_limit=int(data["usage_limit"]) if data.get("usage_limit") not in (None, "") else None,
        is_active=bool(data.get("is_active", True)),
        expires_at=str(data.get("expires_at", "")).strip(),
    )
    db.session.add(coupon)
    db.session.commit()
    return jsonify({"coupon": coupon.to_dict()}), 201


@commerce_admin_bp.delete("/coupons/<int:coupon_id>")
@require_admin
def delete_coupon(coupon_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    coupon = db.session.get(Coupon, coupon_id)
    if not coupon:
        return jsonify({"error": {"message": "Coupon not found."}}), 404
    db.session.delete(coupon)
    db.session.commit()
    return jsonify({"deleted": True, "id": coupon_id}), 200


# ---------------- Banners & Popups ----------------
@commerce_admin_bp.get("/banners")
@require_admin
def list_banners() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    banners = Banner.query.order_by(desc(Banner.created_at)).all()
    return jsonify({"banners": [b.to_dict() for b in banners]}), 200


@commerce_admin_bp.post("/banners")
@require_admin
def create_banner() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    if not title:
        return jsonify({"error": {"message": "Title is required."}}), 400
    banner = Banner(
        title=title,
        subtitle=str(data.get("subtitle", "")).strip(),
        placement=str(data.get("placement", "announcement")).strip(),
        cta_label=str(data.get("cta_label", "")).strip(),
        cta_url=str(data.get("cta_url", "")).strip(),
        is_active=bool(data.get("is_active", True)),
    )
    db.session.add(banner)
    db.session.commit()
    return jsonify({"banner": banner.to_dict()}), 201


@commerce_admin_bp.delete("/banners/<int:banner_id>")
@require_admin
def delete_banner(banner_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    banner = db.session.get(Banner, banner_id)
    if not banner:
        return jsonify({"error": {"message": "Banner not found."}}), 404
    db.session.delete(banner)
    db.session.commit()
    return jsonify({"deleted": True, "id": banner_id}), 200


# ---------------- Payments ----------------
@commerce_admin_bp.get("/payments")
@require_admin
def list_payments() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    payments = PaymentRecord.query.order_by(desc(PaymentRecord.created_at)).limit(200).all()
    return jsonify({"payments": [p.to_dict() for p in payments]}), 200


# ---------------- Returns ----------------
@commerce_admin_bp.get("/returns")
@require_admin
def list_returns() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    returns = ReturnRequest.query.order_by(desc(ReturnRequest.created_at)).all()
    return jsonify({"returns": [r.to_dict() for r in returns]}), 200


@commerce_admin_bp.post("/returns")
@require_admin
def create_return() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    data = request.get_json(silent=True) or {}
    order_number = str(data.get("order_number", "")).strip()
    reason = str(data.get("reason", "")).strip()
    if not order_number or not reason:
        return jsonify({"error": {"message": "Order number and reason are required."}}), 400
    ret = ReturnRequest(
        order_number=order_number,
        customer_name=str(data.get("customer_name", "")).strip(),
        reason=reason,
        amount_inr=Decimal(str(data.get("amount_inr", 0) or 0)),
        status="requested",
        notes=str(data.get("notes", "")).strip(),
    )
    db.session.add(ret)
    db.session.commit()
    return jsonify({"return_request": ret.to_dict()}), 201


@commerce_admin_bp.patch("/returns/<int:return_id>")
@require_admin
def update_return_status(return_id: int) -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    ret = db.session.get(ReturnRequest, return_id)
    if not ret:
        return jsonify({"error": {"message": "Return request not found."}}), 404
    data = request.get_json(silent=True) or {}
    status = str(data.get("status", "")).strip().lower()
    if status not in {"requested", "approved", "refunded", "rejected"}:
        return jsonify({"error": {"message": "Invalid return status."}}), 400
    ret.status = status
    db.session.commit()
    return jsonify({"return_request": ret.to_dict()}), 200


# ---------------- Settings ----------------
@commerce_admin_bp.get("/settings")
@require_admin
def get_settings() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    rows = StoreSetting.query.all()
    settings = dict(DEFAULT_SETTINGS)
    for row in rows:
        settings[row.key] = row.value
    return jsonify({"settings": settings}), 200


@commerce_admin_bp.put("/settings")
@require_admin
def update_settings() -> tuple[Response, int]:
    if db_err := _require_db():
        return db_err
    _ensure_tables()
    data = request.get_json(silent=True) or {}
    for key in DEFAULT_SETTINGS:
        if key in data:
            val = str(data[key] if data[key] is not None else "").strip()
            existing = db.session.get(StoreSetting, key)
            if existing:
                existing.value = val
            else:
                db.session.add(StoreSetting(key=key, value=val))
    db.session.commit()
    rows = StoreSetting.query.all()
    settings = dict(DEFAULT_SETTINGS)
    for row in rows:
        settings[row.key] = row.value
    return jsonify({"settings": settings}), 200
