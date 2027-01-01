"use client";

import { useEffect, useState } from "react";
import { Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck, X } from "lucide-react";
import { formatInr, type Product } from "@/lib/catalogue";
import { SHOP_COPY, type Locale } from "@/lib/i18n";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

interface ProductQuickViewProps {
  product: Product | null;
  locale: Locale;
  onClose: () => void;
}

export function ProductQuickView({ product, locale, onClose }: ProductQuickViewProps) {
  const copy = SHOP_COPY[locale];
  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [qty, setQty] = useState<number>(1);

  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(product.variants[0]?.id ?? "");
    setQty(1);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const isWishlisted = wishlistIds.includes(product.id);
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const price = activeVariant?.priceInr ?? product.priceInr;
  const discountPct =
    product.compareAtPriceInr && product.compareAtPriceInr > price
      ? Math.round(((product.compareAtPriceInr - price) / product.compareAtPriceInr) * 100)
      : 0;

  const handleAdd = () => {
    if (!product.inStock || !activeVariant) return;
    addItem(
      {
        productId: product.id,
        variantId: activeVariant.id,
        name: product.name[locale],
        variantLabel: activeVariant.label,
        priceInr: activeVariant.priceInr,
        image: product.image,
      },
      qty
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#14100C]/60 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name[locale]}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:grid sm:max-h-[85vh] sm:grid-cols-2 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle mobile drag handle */}
        <div
          className="absolute inset-x-0 top-2 z-20 flex justify-center sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-white/80 shadow-sm" />
        </div>

        {/* Top-right close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#14100C] shadow-md transition-colors hover:bg-[#14100C] hover:text-white"
        >
          <X className="h-4 w-4" strokeWidth={2.4} />
        </button>

        {/* Image Panel — clean full-bleed framing */}
        <div className="relative h-72 w-full shrink-0 overflow-hidden bg-[#F5F2EC] sm:h-full sm:min-h-[420px]">
          <img
            src={product.image}
            alt={product.name[locale]}
            className="h-full w-full object-contain sm:object-cover"
          />

          <button
            type="button"
            aria-label={isWishlisted ? "Remove from saved" : "Save item"}
            onClick={() => toggleWishlist(product.id)}
            className="absolute bottom-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#14100C] shadow-md transition-colors hover:text-[#E6007A]"
          >
            <Heart
              className="h-5 w-5"
              fill={isWishlisted ? "#E6007A" : "none"}
              stroke={isWishlisted ? "#E6007A" : "currentColor"}
              strokeWidth={2}
            />
          </button>

          {product.isNew && (
            <span className="absolute left-3.5 top-3.5 rounded-md bg-[#14100C] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white shadow-sm">
              New
            </span>
          )}
        </div>

        {/* Details Panel */}
        <div className="flex flex-1 flex-col overflow-y-auto p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#F2EFE9] px-2 py-0.5 font-mono text-[10px] font-bold text-[#4A433A]">
              {product.sku}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] ${
                product.inStock ? "bg-[#EEFCF9] text-[#0A9E90]" : "bg-red-50 text-red-700"
              }`}
            >
              {product.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <h2 className="mt-2.5 font-serif text-2xl font-bold leading-tight text-[#14100C] sm:text-3xl">
            {product.name[locale]}
          </h2>
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FF6700]">
            {product.material}
          </p>

          <div className="mt-3 flex items-baseline gap-2.5 border-y border-[#1A1510]/10 py-3">
            <span className="font-sans text-2xl font-extrabold tabular-nums text-[#14100C]">
              {formatInr(price)}
            </span>
            {product.compareAtPriceInr && product.compareAtPriceInr > price && (
              <>
                <span className="text-sm text-[#6B655D] line-through">
                  {formatInr(product.compareAtPriceInr)}
                </span>
                <span className="text-xs font-extrabold text-[#0A9E90]">{discountPct}% off</span>
              </>
            )}
          </div>

          {product.description[locale] && (
            <p className="mt-3 text-sm leading-relaxed text-[#4A433A]">
              {product.description[locale]}
            </p>
          )}
          <p className="mt-2 text-xs font-medium text-[#6B655D]">
            Dimensions: {product.dimensions}
          </p>

          {product.variants.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    v.id === activeVariant?.id
                      ? "border-[#FF6700] bg-[#FFF2E8] text-[#FF6700]"
                      : "border-[#1A1510]/20 text-[#14100C] hover:border-[#14100C]"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          {/* Subtle reassurance row */}
          <div className="mt-4 flex flex-wrap gap-4 text-[11px] font-semibold text-[#4A433A]">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#0A9E90]" />
              Safe Delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0A9E90]" />
              100% Natural Clay
            </span>
          </div>

          {/* Sticky-style bottom actions */}
          <div className="mt-auto flex items-center gap-3 pt-5">
            <div className="flex h-11 items-center rounded-xl border border-[#1A1510]/25 bg-[#FAF9F7]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-10 items-center justify-center text-[#14100C] hover:text-[#FF6700]"
              >
                <Minus className="h-4 w-4" strokeWidth={2.4} />
              </button>
              <span className="w-7 text-center text-sm font-extrabold tabular-nums text-[#14100C]">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => q + 1)}
                className="flex h-11 w-10 items-center justify-center text-[#14100C] hover:text-[#FF6700]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF6700] px-5 font-sans text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-md transition-colors hover:bg-[#E05500] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={2.2} />
              <span>{product.inStock ? copy.addToCart : copy.outOfStock}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
