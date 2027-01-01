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
        const progress = Math.max(
          -1,
          Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh)
        );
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
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-x-clip bg-[radial-gradient(ellipse_at_50%_40%,#FFF3DE_0%,#FFE4B5_52%,#D9B8FF_100%)] px-5 pb-16 pt-24 sm:min-h-[88vh] sm:py-28"
    >
      {/* Neon Turquoise sphere (left) */}
      <div
        className="pointer-events-none absolute left-[7%] top-[24%] h-10 w-10 rounded-full shadow-[0_14px_28px_rgba(0,245,212,0.35)] transition-transform duration-150 ease-out will-change-transform sm:left-[12%] sm:top-[30%] sm:h-20 sm:w-20"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #E6FFF9 0%, #00F5D4 35%, #00B39A 75%, #005C4F 100%)",
          transform: `translate3d(0, ${offset * -46}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Electric Pink sphere (right top) */}
      <div
        className="pointer-events-none absolute right-[8%] top-[20%] h-9 w-9 rounded-full shadow-[0_12px_26px_rgba(255,20,147,0.35)] transition-transform duration-150 ease-out will-change-transform sm:right-[15%] sm:top-[22%] sm:h-16 sm:w-16"
        style={{
          background:
            "radial-gradient(circle at 30% 28%, #FFD6EC 0%, #FF1493 38%, #B0005E 78%, #590030 100%)",
          transform: `translate3d(0, ${offset * 38}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Radium Lime sphere (lower left) */}
      <div
        className="pointer-events-none absolute bottom-[24%] left-[14%] hidden h-11 w-11 rounded-full shadow-[0_10px_22px_rgba(191,255,0,0.40)] transition-transform duration-150 ease-out will-change-transform sm:block"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #F7FFCC 0%, #BFFF00 40%, #76A800 80%, #3A5400 100%)",
          transform: `translate3d(0, ${offset * 30}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Electric Lavender sphere (lower right) */}
      <div
        className="pointer-events-none absolute bottom-[20%] right-[12%] hidden h-14 w-14 rounded-full shadow-[0_14px_28px_rgba(191,95,255,0.35)] transition-transform duration-150 ease-out will-change-transform sm:block"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #F5E6FF 0%, #BF5FFF 38%, #7B22C4 78%, #3B0C63 100%)",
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
