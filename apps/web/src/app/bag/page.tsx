"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { formatInr } from "@/lib/catalogue";
import { getCartCount, getCartSubtotal, useCartStore } from "@/stores/cart-store";
import { Container } from "@/components/ui/container";

const FREE_SHIPPING_THRESHOLD = 2000;

export default function BagPage() {
  const { items, updateQuantity, removeItem } = useCartStore();

  const subtotal = getCartSubtotal(items);
  const totalCount = getCartCount(items);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <main className="min-h-[calc(100svh-4.5rem)] bg-[#F2EFE9] pb-28 pt-6 sm:pt-10">
      <Container>
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#1A1510]/15 pb-5">
          <div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FF6700] hover:text-[#14100C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.4} />
              Continue Shopping
            </Link>
            <div className="mt-2 flex items-center gap-2.5">
              <h1 className="font-serif text-3xl font-bold text-[#14100C] sm:text-4xl">Your Bag</h1>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#FF6700] px-2 text-xs font-extrabold text-white">
                {totalCount}
              </span>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#1A1510]/15 bg-white px-6 py-16 text-center shadow-sm">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF2E8] text-[#FF6700]">
              <ShoppingBag className="h-8 w-8" strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 font-serif text-2xl font-bold text-[#14100C]">Your bag is empty</h2>
            <p className="mt-2 text-sm font-medium text-[#4A433A]">
              Explore handcrafted Tamil Nadu clay pottery and add your favorites here.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#FF6700] px-7 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-sm transition-colors hover:bg-[#E05500]"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* Left column: Free delivery progress + items list */}
            <div className="space-y-4">
              {/* Free Delivery Progress Card */}
              <div className="rounded-xl border border-[#1A1510]/15 bg-white px-5 py-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-[#14100C]">
                  <span className="inline-flex items-center gap-2">
                    <Truck className="h-4 w-4 text-[#0A9E90]" strokeWidth={2.2} />
                    {remainingForFree === 0
                      ? "Free delivery unlocked!"
                      : `Add ${formatInr(remainingForFree)} more for free delivery`}
                  </span>
                  <span className="tabular-nums text-[#0A9E90]">{shippingPct}%</span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#1A1510]/10">
                  <div
                    className="h-full rounded-full bg-[#0A9E90] transition-all duration-500"
                    style={{ width: `${shippingPct}%` }}
                  />
                </div>
              </div>

              {/* Cart Item Cards */}
              <ul className="divide-y divide-[#1A1510]/12 overflow-hidden rounded-xl border border-[#1A1510]/15 bg-white shadow-sm">
                {items.map((item) => (
                  <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 p-4 sm:p-5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-24 w-20 shrink-0 rounded-lg bg-[#F5EFE6] object-cover sm:h-28 sm:w-24"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="truncate font-serif text-base font-bold text-[#14100C] sm:text-lg">
                            {item.name}
                          </h2>
                          <p className="mt-0.5 text-xs font-medium text-[#4A433A]">
                            {item.variantLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeItem(item.productId, item.variantId)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1A1510]/15 text-[#4A433A] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-lg border border-[#1A1510]/20 bg-[#FAF9F7]">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateQuantity(item.productId, item.variantId, item.quantity - 1)
                            }
                            className="flex h-8 w-8 items-center justify-center text-[#14100C] hover:text-[#FF6700]"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={2.4} />
                          </button>
                          <span className="w-8 text-center text-xs font-extrabold tabular-nums text-[#14100C]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateQuantity(item.productId, item.variantId, item.quantity + 1)
                            }
                            className="flex h-8 w-8 items-center justify-center text-[#14100C] hover:text-[#FF6700]"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
                          </button>
                        </div>

                        <span className="text-base font-extrabold tabular-nums text-[#14100C] sm:text-lg">
                          {formatInr(item.priceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right column: Order Summary Card */}
            <aside className="h-fit rounded-xl border border-[#1A1510]/20 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="border-b border-[#1A1510]/12 pb-3 font-sans text-sm font-extrabold uppercase tracking-[0.12em] text-[#14100C]">
                Order Summary
              </h2>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-[#4A433A]">
                  <span>Items ({totalCount})</span>
                  <span className="font-bold tabular-nums text-[#14100C]">
                    {formatInr(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#4A433A]">
                  <span>Delivery</span>
                  <span className="rounded-sm bg-[#EEFCF9] px-2 py-0.5 text-xs font-extrabold uppercase text-[#0A9E90]">
                    {remainingForFree === 0 ? "Free" : "At Checkout"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#1A1510]/12 pt-3 text-base font-extrabold text-[#14100C]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatInr(subtotal)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FF6700] px-6 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-sm transition-colors hover:bg-[#E05500]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
              </Link>

              <Link
                href="/shop"
                className="mt-2.5 flex h-10 w-full items-center justify-center rounded-lg border border-[#1A1510]/20 text-xs font-bold uppercase tracking-[0.12em] text-[#14100C] transition-colors hover:bg-[#FAF9F7]"
              >
                Continue Shopping
              </Link>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#4A433A]">
                <ShieldCheck className="h-4 w-4 text-[#0A9E90]" />
                Safe Packaging · 100% Natural Clay · COD &amp; UPI
              </p>
            </aside>
          </div>
        )}
      </Container>
    </main>
  );
}
