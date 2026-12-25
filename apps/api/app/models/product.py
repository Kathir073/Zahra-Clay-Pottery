"""Product and InventoryMovement ORM models for ZAHRA commerce."""

from __future__ import annotations

from datetime import UTC, datetime

from app.extensions import db


class Product(db.Model):
    """Storefront pottery product with stock & low-stock alert tracking."""

    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True)
    sku = db.Column(db.String(64), unique=True, nullable=False, index=True)
    slug = db.Column(db.String(160), unique=True, nullable=False, index=True)
    name_en = db.Column(db.String(180), nullable=False)
    name_ta = db.Column(db.String(180), nullable=True, default="")
    description_en = db.Column(db.Text, nullable=True, default="")
    description_ta = db.Column(db.Text, nullable=True, default="")
    category = db.Column(db.String(80), nullable=False, default="decorative-vases", index=True)
    material = db.Column(db.String(120), nullable=True, default="Natural Clay")
    dimensions = db.Column(db.String(120), nullable=True, default="")
    price_inr = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    compare_at_price_inr = db.Column(db.Numeric(10, 2), nullable=True)
    stock_qty = db.Column(db.Integer, nullable=False, default=0)
    low_stock_threshold = db.Column(db.Integer, nullable=False, default=5)
    image_url = db.Column(
        db.String(500), nullable=True, default="/animations/pottery/posters/final.webp"
    )
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    is_featured = db.Column(db.Boolean, nullable=False, default=False)
    is_new = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(UTC),
    )
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
    )

    movements = db.relationship(
        "InventoryMovement",
        backref="product",
        lazy="dynamic",
        cascade="all, delete-orphan",
    )

    @property
    def stock_status(self) -> str:
        if self.stock_qty <= 0:
            return "out_of_stock"
        if self.stock_qty <= self.low_stock_threshold:
            return "low_stock"
        return "in_stock"

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "sku": self.sku,
            "slug": self.slug,
            "name_en": self.name_en,
            "name_ta": self.name_ta or "",
            "description_en": self.description_en or "",
            "description_ta": self.description_ta or "",
            "category": self.category,
            "material": self.material or "",
            "dimensions": self.dimensions or "",
            "price_inr": float(self.price_inr),
            "compare_at_price_inr": (
                float(self.compare_at_price_inr) if self.compare_at_price_inr is not None else None
            ),
            "stock_qty": self.stock_qty,
            "low_stock_threshold": self.low_stock_threshold,
            "stock_status": self.stock_status,
            "image_url": self.image_url or "/animations/pottery/posters/final.webp",
            "is_active": self.is_active,
            "is_featured": self.is_featured,
            "is_new": self.is_new,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class InventoryMovement(db.Model):
    """Audit log entry for every stock adjustment."""

    __tablename__ = "inventory_movements"

    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"), nullable=False, index=True)
    delta = db.Column(db.Integer, nullable=False)
    stock_before = db.Column(db.Integer, nullable=False)
    stock_after = db.Column(db.Integer, nullable=False)
    reason = db.Column(db.String(255), nullable=False, default="Manual adjustment")
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(UTC),
    )

    def to_dict(self) -> dict[str, object]:
        return {
            "id": self.id,
            "product_id": self.product_id,
            "product_name": self.product.name_en if self.product else None,
            "product_sku": self.product.sku if self.product else None,
            "delta": self.delta,
            "stock_before": self.stock_before,
            "stock_after": self.stock_after,
            "reason": self.reason,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
