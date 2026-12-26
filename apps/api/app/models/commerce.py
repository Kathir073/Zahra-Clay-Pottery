"""Commerce ORM models for ZAHRA's 13-module admin dashboard."""

from __future__ import annotations

from datetime import UTC, datetime

from app.extensions import db


def _utcnow() -> datetime:
    return datetime.now(UTC)


class Category(db.Model):
    """Product category with bilingual EN/TA labels."""

    __tablename__ = "categories"

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(80), unique=True, nullable=False, index=True)
    name_en = db.Column(db.String(120), nullable=False)
    name_ta = db.Column(db.String(120), nullable=True, default="")
    description = db.Column(db.Text, nullable=True, default="")
    image_url = db.Column(db.String(500), nullable=True, default="")
    sort_order = db.Column(db.Integer, nullable=False, default=0)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    def to_dict(self, product_count: int = 0) -> dict[str, object]:
        return {
            "id": self.id,
            "slug": self.slug,
            "name_en": self.name_en,
            "name_ta": self.name_ta or "",
            "description": self.description or "",
            "image_url": self.image_url or "",
            "sort_order": self.sort_order,
            "is_active": self.is_active,
            "product_count": product_count,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Customer(db.Model):
    """Customer directory record for online, wholesale, and POS buyers."""

    __tablename__ = "customers"

    id = db.Column(db.Integer, primary_key=True)
    firebase_uid = db.Column(db.String(128), unique=True, nullable=True, index=True)
    name = db.Column(db.String(140), nullable=False)
    email = db.Column(db.String(180), nullable=True, index=True)
    phone = db.Column(db.String(40), nullable=True, index=True)
    city = db.Column(db.String(100), nullable=True, default="")
    state = db.Column(db.String(100), nullable=True, default="Tamil Nadu")
    pincode = db.Column(db.String(10), nullable=True, default="")
    landmark = db.Column(db.String(120), nullable=True, default="")
    address = db.Column(db.Text, nullable=True, default="")
    customer_type = db.Column(db.String(32), nullable=False, default="retail")
    notes = db.Column(db.Text, nullable=True, default="")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    def to_dict(self, order_count: int = 0, total_spent: float = 0.0) -> dict[str, object]:
        return {
            "id": self.id,
            "firebase_uid": self.firebase_uid or "",
            "name": self.name,
            "email": self.email or "",
            "phone": self.phone or "",
            "city": self.city or "",
            "state": self.state or "",
            "pincode": self.pincode or "",
            "landmark": self.landmark or "",
            "address": self.address or "",
            "customer_type": self.customer_type,
            "notes": self.notes or "",
            "order_count": order_count,
            "total_spent_inr": round(total_spent, 2),
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Order(db.Model):
    """Unified order record for storefront and Counter Billing (POS)."""

    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(40), unique=True, nullable=False, index=True)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=True, index=True)
    customer_name = db.Column(db.String(140), nullable=False, default="Walk-in Customer")
    customer_phone = db.Column(db.String(40), nullable=True, default="")
    customer_email = db.Column(db.String(180), nullable=True, default="")
    shipping_address = db.Column(db.Text, nullable=True, default="")
    channel = db.Column(db.String(20), nullable=False, default="online")  # online | pos
    status = db.Column(
        db.String(32), nullable=False, default="pending", index=True
    )  # pending | confirmed | packed | shipped | delivered | cancelled
    payment_method = db.Column(db.String(32), nullable=False, default="cash")
    payment_status = db.Column(db.String(32), nullable=False, default="pending")
    coupon_code = db.Column(db.String(40), nullable=True, default="")
    subtotal_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    discount_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    tax_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    total_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    notes = db.Column(db.Text, nullable=True, default="")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow, index=True)
    updated_at = db.Column(
        db.DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow
    )

    items = db.relationship(
        "OrderItem",
        backref="order",
        lazy="joined",
        cascade="all, delete-orphan",
    )

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "order_number": self.order_number,
            "customer_id": self.customer_id,
            "customer_name": self.customer_name,
            "customer_phone": self.customer_phone or "",
            "customer_email": self.customer_email or "",
            "shipping_address": self.shipping_address or "",
            "channel": self.channel,
            "status": self.status,
            "payment_method": self.payment_method,
            "payment_status": self.payment_status,
            "coupon_code": self.coupon_code or "",
            "subtotal_inr": float(self.subtotal_inr),
            "discount_inr": float(self.discount_inr),
            "tax_inr": float(self.tax_inr),
            "total_inr": float(self.total_inr),
            "notes": self.notes or "",
            "items": [item.to_dict() for item in self.items],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class OrderItem(db.Model):
    """Line item belonging to an Order."""

    __tablename__ = "order_items"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False, index=True)
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"), nullable=True, index=True)
    product_sku = db.Column(db.String(64), nullable=False, default="")
    product_name = db.Column(db.String(180), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    line_total_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "product_id": self.product_id,
            "product_sku": self.product_sku,
            "product_name": self.product_name,
            "quantity": self.quantity,
            "unit_price_inr": float(self.unit_price_inr),
            "line_total_inr": float(self.line_total_inr),
        }


class Coupon(db.Model):
    """Promotional discount coupon."""

    __tablename__ = "coupons"

    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(40), unique=True, nullable=False, index=True)
    discount_type = db.Column(db.String(16), nullable=False, default="percent")  # percent | flat
    discount_value = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    min_order_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    usage_limit = db.Column(db.Integer, nullable=True)
    used_count = db.Column(db.Integer, nullable=False, default=0)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    expires_at = db.Column(db.String(32), nullable=True, default="")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "code": self.code,
            "discount_type": self.discount_type,
            "discount_value": float(self.discount_value),
            "min_order_inr": float(self.min_order_inr),
            "usage_limit": self.usage_limit,
            "used_count": self.used_count,
            "is_active": self.is_active,
            "expires_at": self.expires_at or "",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Banner(db.Model):
    """Storefront announcement bar, banner, or promotional popup."""

    __tablename__ = "banners"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(160), nullable=False)
    subtitle = db.Column(db.String(280), nullable=True, default="")
    placement = db.Column(
        db.String(32), nullable=False, default="announcement"
    )  # announcement | hero_banner | popup
    cta_label = db.Column(db.String(80), nullable=True, default="")
    cta_url = db.Column(db.String(300), nullable=True, default="")
    image_url = db.Column(db.String(500), nullable=True, default="")
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "title": self.title,
            "subtitle": self.subtitle or "",
            "placement": self.placement,
            "cta_label": self.cta_label or "",
            "cta_url": self.cta_url or "",
            "image_url": self.image_url or "",
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class PaymentRecord(db.Model):
    """Payment transaction log for Cashfree, UPI, Cash, or COD."""

    __tablename__ = "payments"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=True, index=True)
    order_number = db.Column(db.String(40), nullable=False, default="")
    customer_name = db.Column(db.String(140), nullable=False, default="")
    method = db.Column(db.String(32), nullable=False, default="cash")
    amount_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    status = db.Column(db.String(32), nullable=False, default="paid")  # paid | pending | refunded
    reference = db.Column(db.String(120), nullable=True, default="")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "order_id": self.order_id,
            "order_number": self.order_number,
            "customer_name": self.customer_name,
            "method": self.method,
            "amount_inr": float(self.amount_inr),
            "status": self.status,
            "reference": self.reference or "",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class ReturnRequest(db.Model):
    """Customer return / refund / damage replacement request."""

    __tablename__ = "returns"

    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(40), nullable=False, index=True)
    customer_name = db.Column(db.String(140), nullable=False, default="")
    reason = db.Column(db.String(255), nullable=False)
    amount_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    status = db.Column(
        db.String(32), nullable=False, default="requested"
    )  # requested | approved | refunded | rejected
    notes = db.Column(db.Text, nullable=True, default="")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "order_number": self.order_number,
            "customer_name": self.customer_name,
            "reason": self.reason,
            "amount_inr": float(self.amount_inr),
            "status": self.status,
            "notes": self.notes or "",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class StoreSetting(db.Model):
    """Key-value store configuration managed by the single business owner."""

    __tablename__ = "store_settings"

    key = db.Column(db.String(80), primary_key=True)
    value = db.Column(db.Text, nullable=False, default="")
    updated_at = db.Column(
        db.DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow
    )


class WholesaleLead(db.Model):
    """B2B wholesale quote request submitted from /wholesale."""

    __tablename__ = "wholesale_leads"

    id = db.Column(db.Integer, primary_key=True)
    contact_name = db.Column(db.String(140), nullable=False)
    company_name = db.Column(db.String(160), nullable=False)
    phone = db.Column(db.String(32), nullable=False)
    email = db.Column(db.String(180), nullable=False)
    city = db.Column(db.String(120), nullable=False)
    business_type = db.Column(db.String(60), nullable=False, default="retail")
    items_json = db.Column(db.Text, nullable=False, default="[]")
    notes = db.Column(db.Text, nullable=True, default="")
    status = db.Column(
        db.String(32), nullable=False, default="new", index=True
    )  # new | quoted | confirmed | closed
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    def to_dict(self) -> dict[str, object]:
        import json

        try:
            items = json.loads(self.items_json or "[]")
        except ValueError:
            items = []
        return {
            "id": self.id,
            "contact_name": self.contact_name,
            "company_name": self.company_name,
            "phone": self.phone,
            "email": self.email,
            "city": self.city,
            "business_type": self.business_type,
            "items": items,
            "notes": self.notes or "",
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
