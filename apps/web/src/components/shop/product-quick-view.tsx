"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { formatInr, type Product } from "@/lib/catalogue";
import { SHOP_COPY, type Locale } from "@/lib/i18n";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";

interface ProductQuickViewProps {
  product: Product | null;
  locale: Locale;
  onClose: () => void;
}

export function ProductQuickView({ product, locale, onClose }: ProductQuickViewProps) {
  const copy = SHOP_COPY[locale];
  const addItem = useCartStore((s) => s.addItem);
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

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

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
      className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/60 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name[locale]}
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-t-md border border-sand/60 bg-porcelain shadow-soft sm:grid-cols-2 sm:rounded-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-sand/60 bg-porcelain/90 text-earth hover:border-clay hover:text-clay"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-[4/3] w-full bg-limestone sm:aspect-auto sm:h-full">
          <img
            src={product.image}
            alt={product.name[locale]}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col p-6 sm:p-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-muted">
            {product.sku} &middot; {product.material}
          </p>
          <h2 className="mt-2 font-serif text-2xl font-medium text-earth sm:text-3xl">
            {product.name[locale]}
          </h2>
          <p className="mt-2 text-lg font-semibold text-earth">
            {formatInr(activeVariant?.priceInr ?? product.priceInr)}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{product.description[locale]}</p>
          <p className="mt-2 text-xs text-muted">Dimensions: {product.dimensions}</p>

          {product.variants.length > 1 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`rounded-sm border px-3 py-1.5 text-xs transition-colors ${
                    v.id === activeVariant?.id
                      ? "border-clay bg-clay text-porcelain"
                      : "border-sand text-earth hover:border-clay"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-sm border border-sand">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center text-earth hover:text-clay"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-medium text-earth">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => q + 1)}
                className="flex h-10 w-10 items-center justify-center text-earth hover:text-clay"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <Button
              variant="primary"
              size="md"
              disabled={!product.inStock}
              onClick={handleAdd}
              className="flex-1"
            >
              {product.inStock ? copy.addToCart : copy.outOfStock}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
