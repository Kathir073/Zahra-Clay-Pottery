"use client";

import { useRef, useState, type MouseEvent, type TouchEvent } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from "lucide-react";
import { useLiveProducts } from "@/hooks/use-live-products";
import { formatInr } from "@/lib/catalogue";
import { useCartStore } from "@/stores/cart-store";
import { Container } from "@/components/ui/container";

/**
 * Interactive 3D Coverflow Pottery Stage:
 * - True CSS 3D perspective carousel (rotateY + translateZ depth layering)
 * - Real-time pointer magnetic 3D tilt + moving glossy light glare on the active piece
 * - Floating ground reflection shadow ellipse underneath the active vessel
 * - Touch swipe support on mobile & keyboard/button navigation on desktop
 * - Matching bright frosted-glass vibrant detail card wired directly to Cart
 */
export function InteractiveCollectionStage() {
  const { products: liveProducts } = useLiveProducts();
  const items = liveProducts.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  const touchStartX = useRef<number | null>(null);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const active = items[activeIndex] ?? items[0];
  if (!active) return null;
  const variant = active.variants[selectedVariantIdx] ?? active.variants[0];
  const discountPct =
    active.compareAtPriceInr && active.compareAtPriceInr > active.priceInr
      ? Math.round(((active.compareAtPriceInr - active.priceInr) / active.compareAtPriceInr) * 100)
      : 0;

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    setSelectedVariantIdx(0);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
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
      priceInr: variant?.priceInr ?? active.priceInr,
      image: active.image,
    });
    openCart();
  };

  const handleCardMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 20,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    });
  };

  const handleCardLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const getCircularOffset = (idx: number) => {
    const total = items.length;
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      aria-label="Interactive 3D pottery lineup"
      className="relative w-full overflow-x-clip bg-gradient-to-br from-[#FFFDF8] via-[#F7EFE2] to-[#E6FBF6] py-16 sm:py-24"
    >
      {/* Ambient vibrant mesh glow orbs behind the 3D stage */}
      <div
        className="pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#BFFF00]/30 blur-[100px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-6 h-80 w-80 rounded-full bg-[#00F5D4]/30 blur-[100px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/3 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#FF6700]/15 blur-[110px]"
        aria-hidden="true"
      />

      <Container className="relative z-10">
        {/* Section header */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#14100C] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#BFFF00] shadow-sm">
              <Sparkles className="h-3 w-3" />
              3D Interactive Showcase
            </p>
            <h2 className="mt-3 font-serif text-4xl font-bold leading-none text-[#14100C] sm:text-5xl">
              Explore the <span className="italic text-[#FF6700]">Lineup.</span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-white/80 px-3 py-1.5 font-sans text-xs font-extrabold tabular-nums text-[#14100C] shadow-sm backdrop-blur-sm">
              0{activeIndex + 1} / 0{items.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous piece"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#14100C]/15 bg-white/90 text-[#14100C] shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#14100C] hover:text-[#BFFF00]"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next piece"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#14100C]/15 bg-white/90 text-[#14100C] shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#14100C] hover:text-[#BFFF00]"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <div className="grid min-w-0 items-center gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
          {/* True 3D Coverflow Turntable Stage */}
          <div className="flex min-w-0 flex-col items-center">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative flex h-[340px] w-full items-center justify-center sm:h-[420px]"
              style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
            >
              {/* Soft elliptical 3D floor shadow directly beneath the center card */}
              <div
                className="pointer-events-none absolute bottom-3 left-1/2 h-8 w-52 -translate-x-1/2 rounded-full bg-[#14100C]/20 blur-xl sm:bottom-4 sm:w-72"
                aria-hidden="true"
              />

              {items.map((product, idx) => {
                const offset = getCircularOffset(idx);
                const isActive = offset === 0;
                const absOffset = Math.abs(offset);

                // Responsive 3D transform positions (tighter spread on mobile)
                const translateXDesktop = offset * 170;
                const translateZ = isActive ? 70 : -absOffset * 90;
                const rotateY = isActive ? 0 : offset < 0 ? 28 : -28;
                const scale = isActive ? 1 : Math.max(0.7, 0.85 - (absOffset - 1) * 0.12);
                const opacity = isActive ? 1 : Math.max(0.32, 0.68 - (absOffset - 1) * 0.28);

                const activeTransform = isActive
                  ? `translate3d(0px, 0px, ${translateZ}px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.hovering ? 1.03 : 1})`
                  : `translate3d(${translateXDesktop}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;

                return (
                  <div
                    key={product.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${product.name.en}`}
                    onClick={() => handleSelect(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") handleSelect(idx);
                    }}
                    onMouseMove={isActive ? handleCardMove : undefined}
                    onMouseLeave={isActive ? handleCardLeave : undefined}
                    className={`group absolute h-[290px] w-[220px] cursor-pointer select-none overflow-hidden rounded-3xl border sm:h-[360px] sm:w-[270px] ${
                      isActive
                        ? "z-30 border-white/90 shadow-[0_30px_70px_rgba(20,16,12,0.28)]"
                        : "z-10 border-white/50 shadow-[0_14px_34px_rgba(20,16,12,0.14)]"
                    } ${absOffset >= 2 ? "hidden sm:block" : ""}`}
                    style={{
                      transform: activeTransform,
                      opacity,
                      transition:
                        isActive && tilt.hovering
                          ? "transform 90ms ease-out, opacity 500ms ease, box-shadow 300ms ease"
                          : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease, box-shadow 300ms ease",
                      transformStyle: "preserve-3d",
                      willChange: "transform, opacity",
                    }}
                  >
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      draggable={false}
                    />

                    {/* Subtle top-left badge on active card */}
                    {isActive && (
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-[#BFFF00] px-2.5 py-1 font-sans text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#14100C] shadow-md">
                        {product.isNew ? "New" : "Featured"}
                      </span>
                    )}

                    {/* Dynamic cursor-tracked glossy light sheen on active card */}
                    {isActive && (
                      <div
                        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                        style={{
                          opacity: tilt.hovering ? 1 : 0,
                          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 60%)`,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Interactive progress dots */}
            <div className="mt-4 flex items-center gap-2.5">
              {items.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Select ${p.name.en}`}
                  onClick={() => handleSelect(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-9 bg-[#14100C] shadow-sm"
                      : "w-2.5 bg-[#14100C]/20 hover:bg-[#14100C]/45"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right-side Bright Frosted-Glass Detail Card */}
          <aside className="w-full min-w-0 rounded-3xl border border-white/80 bg-white/80 p-6 shadow-[0_24px_60px_rgba(20,16,12,0.12)] backdrop-blur-2xl sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <p className="font-sans text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#FF6700]">
                Selected Piece
              </p>
              {discountPct > 0 && (
                <span className="rounded-full bg-[#FF1493] px-2.5 py-0.5 font-sans text-[10px] font-extrabold uppercase tracking-[0.1em] text-white shadow-sm">
                  {discountPct}% Off
                </span>
              )}
            </div>

            <h3 className="mt-2 font-serif text-3xl font-bold leading-tight text-[#14100C]">
              {active.name.en}
            </h3>
            <p className="mt-1 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#14100C]/60">
              {active.material}
            </p>

            <div className="mt-4 flex items-baseline gap-2.5 border-y border-[#14100C]/10 py-3.5">
              <span className="font-sans text-3xl font-extrabold tabular-nums text-[#14100C]">
                {formatInr(variant?.priceInr ?? active.priceInr)}
              </span>
              {active.compareAtPriceInr && active.compareAtPriceInr > active.priceInr && (
                <span className="font-sans text-sm font-medium text-[#14100C]/45 line-through">
                  {formatInr(active.compareAtPriceInr)}
                </span>
              )}
            </div>

            {active.variants.length > 0 && (
              <div className="mt-4">
                <p className="font-sans text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#14100C]/65">
                  Finish &amp; Size
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {active.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`rounded-full border px-3.5 py-1.5 font-sans text-xs font-bold transition-all ${
                        idx === selectedVariantIdx
                          ? "border-[#9CD600] bg-[#BFFF00] text-[#14100C] shadow-sm"
                          : "border-[#14100C]/15 bg-white/90 text-[#14100C] hover:border-[#14100C]/40"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={!active.inStock}
                onClick={handleAdd}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#14100C] px-6 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-lg transition-all hover:bg-[#FF6700] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4 text-[#BFFF00]" strokeWidth={2.2} />
                <span>{active.inStock ? "Add to Bag" : "Out of Stock"}</span>
              </button>
              <Link
                href="/shop"
                className="flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[#14100C]/20 bg-white/90 px-6 font-sans text-xs font-extrabold uppercase tracking-[0.14em] text-[#14100C] shadow-sm transition-colors hover:border-[#14100C] hover:bg-white"
              >
                <span>View All Products</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
