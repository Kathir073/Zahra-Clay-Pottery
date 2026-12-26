"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Inspired by luxury editorial depth showcases:
 * Giant Cormorant Garamond typography sits behind the clay vessel
 * with smooth scroll-linked parallax and floating terracotta/gold spheres.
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
        // -1 (below viewport) to +1 (above viewport)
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
      className="relative flex min-h-[64vh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FAF7F2] via-[#F2E9DB] to-[#E6D9C5] px-5 py-16 sm:min-h-[84vh] sm:py-28"
    >
      {/* Floating minimal spheres inspired by studio depth compositions */}
      <div
        className="pointer-events-none absolute left-[6%] top-[18%] h-8 w-8 rounded-full bg-gradient-to-br from-[#F7EFE2] via-[#D2BCA3] to-[#8C7055] opacity-90 shadow-md transition-transform duration-150 ease-out will-change-transform sm:left-[10%] sm:top-[22%] sm:h-16 sm:w-16"
        style={{ transform: `translate3d(0, ${offset * -48}px, 0)` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-[6%] top-[24%] h-7 w-7 rounded-full bg-gradient-to-br from-[#E2C9AE] via-[#9C6C49] to-[#4A2E1B] opacity-90 shadow-md transition-transform duration-150 ease-out will-change-transform sm:right-[12%] sm:top-[28%] sm:h-14 sm:w-14"
        style={{ transform: `translate3d(0, ${offset * 40}px, 0)` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-[28%] left-[8%] hidden h-6 w-6 rounded-full bg-gradient-to-br from-[#FAF7F2] via-[#E3D5C1] to-[#9E876C] opacity-85 shadow-sm transition-transform duration-150 ease-out will-change-transform sm:block sm:h-10 sm:w-10"
        style={{ transform: `translate3d(0, ${offset * 32}px, 0)` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-[18%] right-[8%] hidden h-7 w-7 rounded-full bg-gradient-to-br from-[#EFE3D0] via-[#B89A60] to-[#6E5631] opacity-85 shadow-sm transition-transform duration-150 ease-out will-change-transform sm:block sm:h-12 sm:w-12"
        style={{ transform: `translate3d(0, ${offset * -36}px, 0)` }}
        aria-hidden="true"
      />

      {/* Giant oversized editorial word moving behind the product */}
      <div
        className="pointer-events-none select-none font-serif text-[23vw] font-semibold leading-none tracking-[0.06em] text-[#211D16]/[0.09] transition-transform duration-150 ease-out will-change-transform sm:text-[21vw]"
        style={{ transform: `translate3d(0, ${offset * 42}px, 0)` }}
        aria-hidden="true"
      >
        ZAHRA
      </div>

      {/* Centerpiece handcrafted clay pot floating in front of the giant word */}
      <div
        className="relative z-10 -mt-[11vw] flex flex-col items-center transition-transform duration-150 ease-out will-change-transform sm:-mt-[16vw]"
        style={{ transform: `translate3d(0, ${offset * -28}px, 0)` }}
      >
        <div className="relative overflow-hidden rounded-full border-4 border-[#FFF8E7] bg-[#E8DFD2] shadow-[0_24px_60px_rgba(33,29,22,0.22)]">
          <img
            src="/branding/heritage-pot.jpg"
            alt="Handcrafted ZAHRA terracotta cookware pot"
            className="h-52 w-52 object-cover object-center sm:h-80 sm:w-80 lg:h-96 lg:w-96"
          />
        </div>
        {/* Soft studio pedestal shadow */}
        <div
          className="mt-3 h-3 w-36 rounded-full bg-[#211D16]/20 blur-md sm:mt-4 sm:h-4 sm:w-64"
          aria-hidden="true"
        />
      </div>

      {/* Minimal editorial caption & CTA */}
      <div className="relative z-10 mt-8 flex flex-col items-center text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#794823]">
          Timeless Form &amp; Earth
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-[#211D16] sm:text-5xl">
          Crafted for <span className="italic text-[#794823]">Everyday</span> Luxury
        </h2>
        <Link href="/shop" className="mt-6">
          <Button variant="primary" size="lg">
            Explore Collection
          </Button>
        </Link>
      </div>
    </section>
  );
}
