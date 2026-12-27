"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatInr } from "@/lib/catalogue";
import { SHOP_COPY } from "@/lib/i18n";
import { getCartSubtotal, useCartStore } from "@/stores/cart-store";
import { useLocaleStore } from "@/stores/locale-store";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem } = useCartStore();
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const subtotal = getCartSubtotal(items);

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-espresso/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={copy.cartTitle}
      onClick={closeCart}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-sand/60 bg-porcelain shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sand/60 px-6 py-4">
          <h2 className="font-serif text-xl font-medium text-earth">{copy.cartTitle}</h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-sand/60 text-earth hover:border-clay hover:text-clay"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-sand" strokeWidth={1.25} />
              <p className="mt-4 font-serif text-2xl font-medium text-earth">
                {copy.cartEmptyTitle}
              </p>
              <p className="mt-2 max-w-xs text-sm text-muted">{copy.cartEmptyBody}</p>
              <Button variant="primary" size="md" onClick={closeCart} className="mt-6">
                {copy.exploreCta}
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-sand/50">
              {items.map((item) => (
                <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 py-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-16 shrink-0 rounded-sm bg-limestone object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-serif text-base font-medium leading-tight text-earth">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={copy.remove}
                        onClick={() => removeItem(item.productId, item.variantId)}
                        className="text-muted hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-sm border border-sand">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantId, item.quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-earth hover:text-clay"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium text-earth">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantId, item.quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-earth hover:text-clay"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-earth">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-sand/60 px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">{copy.subtotal}</span>
              <span className="font-serif text-xl font-semibold text-earth">
                {formatInr(subtotal)}
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/checkout" onClick={closeCart} className="w-full">
                <Button variant="primary" size="lg" className="w-full">
                  {copy.proceedToCheckout}
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={closeCart} className="w-full">
                {copy.continueShopping}
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
