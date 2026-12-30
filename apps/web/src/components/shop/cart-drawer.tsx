"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { formatInr } from "@/lib/catalogue";
import { SHOP_COPY } from "@/lib/i18n";
import { getCartCount, getCartSubtotal, useCartStore } from "@/stores/cart-store";
import { useLocaleStore } from "@/stores/locale-store";

const FREE_SHIPPING_THRESHOLD = 2000;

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
  const totalCount = getCartCount(items);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-[#14100C]/35 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={copy.cartTitle}
      onClick={closeCart}
    >
      <aside
        className="relative m-3 flex h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] max-w-[420px] flex-col overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFDF8]/95 via-[#F8F1E5]/95 to-[#EAF8F4]/95 text-[#14100C] shadow-[0_24px_64px_rgba(20,16,12,0.26)] backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle vibrant ambient mesh orbs behind frosted glass */}
        <div
          className="pointer-events-none absolute -right-14 -top-12 h-44 w-44 rounded-full bg-[#00F5D4]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-28 h-48 w-48 rounded-full bg-[#BFFF00]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-10 bottom-8 h-36 w-36 rounded-full bg-[#FF6700]/15 blur-3xl"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#14100C]/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="font-sans text-lg font-extrabold tracking-tight text-[#14100C]">
              {copy.cartTitle}
            </h2>
            {totalCount > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#BFFF00] px-2 font-sans text-xs font-extrabold text-[#14100C] shadow-sm">
                {totalCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14100C]/15 bg-white/90 text-[#14100C] shadow-sm transition-colors hover:bg-[#14100C] hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={2.4} />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {items.length > 0 && (
          <div className="relative z-10 border-b border-[#14100C]/10 bg-white/50 px-5 py-3 backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-[#14100C]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#0A9E90]" strokeWidth={2.2} />
                {remainingForFree === 0
                  ? "Free delivery unlocked!"
                  : `Add ${formatInr(remainingForFree)} more for free delivery`}
              </span>
              <span className="font-extrabold tabular-nums text-[#0A9E90]">{shippingPct}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#14100C]/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#BFFF00] to-[#00C4A7] transition-all duration-500"
                style={{ width: `${shippingPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items list */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 shadow-sm">
                <ShoppingBag className="h-8 w-8 text-[#FF6700]" strokeWidth={1.8} />
              </span>
              <p className="mt-4 font-sans text-xl font-extrabold tracking-tight text-[#14100C]">
                {copy.cartEmptyTitle}
              </p>
              <p className="mt-1.5 max-w-xs text-sm font-medium text-[#14100C]/65">
                {copy.cartEmptyBody}
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#14100C] px-7 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-md transition-colors hover:bg-[#FF6700]"
              >
                {copy.exploreCta}
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-3.5 rounded-2xl border border-[#14100C]/[0.08] bg-white/85 p-3 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-20 shrink-0 rounded-xl bg-[#E6FFF9] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-sans text-sm font-extrabold leading-snug text-[#14100C]">
                          {item.name}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-[#14100C]/[0.06] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[#14100C]/75">
                          {item.variantLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={copy.remove}
                        onClick={() => removeItem(item.productId, item.variantId)}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#14100C]/45 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-[#14100C]/15 bg-[#FFFDF8] p-0.5 shadow-sm">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantId, item.quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#14100C] transition-colors hover:bg-[#14100C] hover:text-white"
                        >
                          <Minus className="h-3 w-3" strokeWidth={2.5} />
                        </button>
                        <span className="w-7 text-center font-sans text-xs font-extrabold tabular-nums text-[#14100C]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantId, item.quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#14100C] transition-colors hover:bg-[#14100C] hover:text-white"
                        >
                          <Plus className="h-3 w-3" strokeWidth={2.5} />
                        </button>
                      </div>
                      <span className="font-sans text-[15px] font-extrabold tabular-nums text-[#14100C]">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {items.length > 0 && (
          <div className="relative z-10 border-t border-[#14100C]/10 bg-white/75 px-5 py-4 backdrop-blur-md">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#14100C]/70">
                <span>Delivery</span>
                <span className="rounded-full bg-[#BFFF00]/45 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#14100C]">
                  {remainingForFree === 0 ? "Free" : "At Checkout"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-sans text-sm font-bold text-[#14100C]">{copy.subtotal}</span>
                <span className="font-sans text-xl font-extrabold tabular-nums text-[#14100C]">
                  {formatInr(subtotal)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#14100C] px-6 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-lg transition-all hover:bg-[#FF6700] active:scale-[0.98]"
              >
                <span>{copy.proceedToCheckout}</span>
                <ArrowRight className="h-4 w-4 text-[#BFFF00]" strokeWidth={2.5} />
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="flex h-9 w-full items-center justify-center rounded-full font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#14100C]/70 transition-colors hover:text-[#14100C]"
              >
                {copy.continueShopping}
              </button>
            </div>

            <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[#14100C]/60">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0A9E90]" strokeWidth={2.2} />
              Safe Packaging · 100% Natural Clay · COD &amp; UPI
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
