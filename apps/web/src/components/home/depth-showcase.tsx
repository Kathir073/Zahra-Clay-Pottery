"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Exact color & depth formula from the reference video:
 * - Warm champagne/sandstone studio canvas (#EDE1CF -> #E2D0B8)
 * - Giant crisp PURE WHITE serif typography behind the product (full contrast, not faint!)
 * - Glossy amber-honey glass spheres + brushed silver chrome spheres with specular highlights
 * - Clean minimal cylindrical studio pedestal beneath the clay vessel
 */
export function DepthShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const progress = Math.max(-1, Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh));
        setOffset(progress);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="ZAHRA editorial pottery showcase"
      className="relative flex min-h-[70vh] w-full flex-col items-center justify-center overflow-x-clip bg-[radial-gradient(ellipse_at_50%_40%,#F4ECE0_0%,#E7D7C2_52%,#D8C2A6_100%)] px-5 py-16 sm:min-h-[88vh] sm:py-28"
    >
      {/* Glossy brushed silver chrome sphere (left) */}
      <div
        className="pointer-events-none absolute left-[7%] top-[24%] h-10 w-10 rounded-full shadow-[0_14px_28px_rgba(33,29,22,0.22)] transition-transform duration-150 ease-out will-change-transform sm:left-[12%] sm:top-[30%] sm:h-20 sm:w-20"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E5E5E7 24%, #9A9B9E 58%, #4F5053 84%, #C8C8CA 100%)",
          transform: `translate3d(0, ${offset * -46}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Glossy translucent amber-honey sphere (right top) */}
      <div
        className="pointer-events-none absolute right-[8%] top-[20%] h-9 w-9 rounded-full shadow-[0_12px_26px_rgba(140,72,18,0.32)] transition-transform duration-150 ease-out will-change-transform sm:right-[15%] sm:top-[22%] sm:h-16 sm:w-16"
        style={{
          background:
            "radial-gradient(circle at 30% 28%, #FFF6D6 0%, #F5BA4B 28%, #C86E18 66%, #6E3209 100%)",
          transform: `translate3d(0, ${offset * 38}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Small amber droplet sphere (lower left) */}
      <div
        className="pointer-events-none absolute bottom-[24%] left-[14%] hidden h-11 w-11 rounded-full shadow-[0_10px_22px_rgba(140,72,18,0.28)] transition-transform duration-150 ease-out will-change-transform sm:block"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #FFF4CC 0%, #EFA733 32%, #B55B10 72%, #5C2805 100%)",
          transform: `translate3d(0, ${offset * 30}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Brushed silver chrome sphere (lower right) */}
      <div
        className="pointer-events-none absolute bottom-[20%] right-[12%] hidden h-14 w-14 rounded-full shadow-[0_14px_28px_rgba(33,29,22,0.22)] transition-transform duration-150 ease-out will-change-transform sm:block"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E1E1E3 22%, #8C8D90 60%, #434447 86%, #BFC0C2 100%)",
          transform: `translate3d(0, ${offset * -34}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Giant crisp PURE WHITE editorial word behind the pot (like 'Discovery' in ref video) */}
      <div
        className="pointer-events-none select-none font-serif text-[23vw] font-semibold leading-none tracking-[0.04em] text-white/95 drop-shadow-[0_4px_24px_rgba(120,88,54,0.12)] transition-transform duration-150 ease-out will-change-transform sm:text-[20vw]"
        style={{ transform: `translate3d(0, ${offset * 40}px, 0)` }}
        aria-hidden="true"
      >
        ZAHRA
      </div>

      {/* Centerpiece handcrafted terracotta pot resting on a clean cream pedestal */}
      <div
        className="relative z-10 -mt-[12vw] flex flex-col items-center transition-transform duration-150 ease-out will-change-transform sm:-mt-[15.5vw]"
        style={{ transform: `translate3d(0, ${offset * -24}px, 0)` }}
      >
        <div className="relative overflow-hidden rounded-full border-[5px] border-white bg-[#E8DFD2] shadow-[0_32px_70px_rgba(58,36,18,0.28)]">
          <img
            src="/branding/heritage-pot.jpg"
            alt="Handcrafted ZAHRA terracotta cookware pot"
            className="h-52 w-52 object-cover object-center sm:h-80 sm:w-80 lg:h-96 lg:w-96"
          />
        </div>
        {/* Clean minimal studio pedestal disc */}
        <div
          className="mt-2 h-5 w-44 rounded-[100%] bg-gradient-to-b from-[#FAF3E8] to-[#D8C5AD] shadow-[0_12px_24px_rgba(58,36,18,0.20)] sm:h-7 sm:w-72"
          aria-hidden="true"
        />
      </div>

      {/* Crisp deep espresso caption & CTA */}
      <div className="relative z-10 mt-8 flex flex-col items-center text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#5C3A1E]">
          Timeless Form &amp; Earth
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1E1914] sm:text-5xl">
          Crafted for <span className="italic text-[#794823]">Everyday</span> Luxury
        </h2>
        <Link href="/shop" className="mt-6">
          <Button variant="primary" size="lg" className="shadow-md">
            Explore Collection
          </Button>
        </Link>
      </div>
    </section>
  );
}
