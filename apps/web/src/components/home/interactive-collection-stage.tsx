"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { DEV_PRODUCTS, formatInr } from "@/lib/catalogue";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/**
 * Inspired by interactive "Try the Look" stages:
 * Tap/click any pottery piece to smoothly focus & scale it forward while
 * the right-side panel updates with finish options and 1-tap Add to Cart.
 */
export function InteractiveCollectionStage() {
  const items = DEV_PRODUCTS.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const active = items[activeIndex] ?? items[0]!;
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const variant = active.variants[selectedVariantIdx] ?? active.variants[0];

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    setSelectedVariantIdx(0);
  };

  const handlePrev = () => handleSelect((activeIndex - 1 + items.length) % items.length);
  const handleNext = () => handleSelect((activeIndex + 1) % items.length);

  const handleAdd = () => {
    if (!active.inStock) return;
    addItem({
      productId: active.id,
      variantId: variant?.id ?? `${active.id}-default`,
      name: active.name.en,
      variantLabel: variant ? variant.label : active.material,
      priceInr: active.priceInr,
      image: active.image,
    });
    openCart();
  };

  return (
    <section
      aria-label="Interactive pottery collection stage"
      className="w-full overflow-x-clip border-y border-sand/60 bg-[#FAF7F2] py-14 sm:py-24"
    >
      <Container>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#794823]">
              Interactive Showcase
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#211D16] sm:text-5xl">
              Explore the <span className="italic text-[#794823]">Lineup.</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous piece"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-ivory text-earth transition-colors hover:border-clay hover:text-clay"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next piece"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-ivory text-earth transition-colors hover:border-clay hover:text-clay"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid min-w-0 items-center gap-6 lg:grid-cols-[1fr_340px] lg:gap-8">
          {/* Mobile: single crisp centered active piece with smooth transition */}
          <div className="flex min-w-0 flex-col items-center">
            <div className="relative flex w-full items-center justify-center sm:hidden">
              <div
                key={active.id}
                className="animate-hero-stage relative h-72 w-full max-w-[280px] overflow-hidden rounded-sm border border-clay/50 bg-ivory shadow-[0_18px_44px_rgba(33,29,22,0.16)]"
              >
                <img
                  src={active.image}
                  alt={active.name.en}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>

            {/* Desktop: full 4-piece lineup where focused piece scales smoothly forward */}
            <div className="hidden w-full items-center justify-center gap-5 overflow-hidden py-4 sm:flex">
              {items.map((product, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    className={`group relative overflow-hidden rounded-sm border transition-all duration-500 ease-out ${
                      isActive
                        ? "z-10 h-80 w-60 shrink-0 scale-105 border-clay bg-ivory shadow-[0_24px_54px_rgba(33,29,22,0.18)]"
                        : "h-64 w-36 shrink-0 scale-95 border-sand/60 bg-limestone/40 opacity-50 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  </button>
                );
              })}
            </div>

            {/* Selector dots */}
            <div className="mt-4 flex items-center gap-2">
              {items.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Select ${p.name.en}`}
                  onClick={() => handleSelect(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex ? "w-7 bg-clay" : "w-2 bg-sand"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right-side "In This Piece" detail panel */}
          <aside className="w-full min-w-0 rounded-sm border border-sand bg-ivory p-5 shadow-subtle sm:p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-clay">
              Selected Piece
            </p>
            <h3 className="mt-2 font-serif text-2xl font-medium leading-tight text-earth">
              {active.name.en}
            </h3>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted">{active.material}</p>

            <div className="mt-4 flex items-baseline gap-2.5 border-y border-sand/60 py-3">
              <span className="font-serif text-3xl font-semibold text-earth">
                {formatInr(active.priceInr)}
              </span>
              {active.compareAtPriceInr && active.compareAtPriceInr > active.priceInr && (
                <span className="text-sm text-muted line-through">
                  {formatInr(active.compareAtPriceInr)}
                </span>
              )}
            </div>

            {active.variants.length > 0 && (
              <div className="mt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Finish &amp; Size
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {active.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`rounded-sm border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                        idx === selectedVariantIdx
                          ? "border-clay bg-clay text-porcelain"
                          : "border-sand bg-porcelain text-earth hover:border-clay"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <Button
                variant="primary"
                size="lg"
                disabled={!active.inStock}
                onClick={handleAdd}
                className="w-full gap-2"
              >
                <ShoppingBag className="h-4 w-4" />
                {active.inStock ? "Add to Bag" : "Out of Stock"}
              </Button>
              <Link href="/shop" className="w-full">
                <Button variant="outline" size="md" className="w-full">
                  View All Products
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
