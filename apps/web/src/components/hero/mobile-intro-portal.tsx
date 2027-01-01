"use client";

import Link from "next/link";

interface MobileIntroPortalProps {
  /** Normalized hero scroll progress 0 -> 1 */
  progress: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Mobile-only seamless 3D opening portal layered directly OVER the empty green opening frames.
 * - At scrollY = 0: shows the full luxury ZAHRA showcase (circular terracotta pot, glossy spheres,
 *   editorial tagline) so mobile opens with instant brand impact — zero empty green frame.
 * - Scrolling 0 -> 11%: the portal zooms forward, spheres part outward in 3D parallax, and the
 *   surface dissolves directly into the live clay pottery wheel animation underneath.
 */
export function MobileIntroPortal({ progress }: MobileIntroPortalProps) {
  if (progress >= 0.13) return null;

  const raw = clamp01(progress / 0.11);
  const t = easeOutCubic(raw);
  const bgOpacity = Math.max(0, 1 - Math.pow(raw, 1.35));
  const contentOpacity = Math.max(0, 1 - raw * 1.45);
  const potScale = 1 + t * 0.44;
  const potBlur = t * 6;
  const wordY = -t * 42;
  const copyY = t * 34;

  return (
    <div
      aria-hidden={raw > 0.5}
      className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden px-5 pt-14 md:hidden"
      style={{
        opacity: bgOpacity,
        background: "radial-gradient(ellipse at 50% 42%, #FFF3DE 0%, #FFE4B5 54%, #D9B8FF 100%)",
        willChange: "opacity",
      }}
    >
      {/* Monumental ZAHRA wordmark behind circular vessel */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[29%] text-center font-serif text-[21vw] font-bold leading-none tracking-[0.06em] text-white/90 select-none will-change-transform"
        style={{
          transform: `translate3d(0, ${wordY}px, 0) scale(${1 + t * 0.08})`,
          opacity: contentOpacity,
        }}
      >
        ZAHRA
      </div>

      {/* Neon Turquoise glossy sphere (parts outward on scroll) */}
      <div
        className="pointer-events-none absolute left-[7%] top-[34%] h-12 w-12 rounded-full shadow-[0_14px_28px_rgba(0,245,212,0.4)] will-change-transform"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #E6FFF9 0%, #00F5D4 35%, #00B39A 75%, #005C4F 100%)",
          transform: `translate3d(${-t * 78}px, ${-t * 44}px, 0) scale(${1 + t * 0.35})`,
          opacity: contentOpacity,
        }}
      />

      {/* Electric Pink glossy sphere (parts outward opposite side on scroll) */}
      <div
        className="pointer-events-none absolute right-[7%] top-[31%] h-10 w-10 rounded-full shadow-[0_14px_28px_rgba(255,20,147,0.4)] will-change-transform"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #FFE6F4 0%, #FF1493 38%, #B80060 76%, #59002E 100%)",
          transform: `translate3d(${t * 74}px, ${-t * 36}px, 0) scale(${1 + t * 0.32})`,
          opacity: contentOpacity,
        }}
      />

      {/* Center circular terracotta pot — zooms smoothly toward camera as you scroll into the wheel */}
      <div
        className="relative z-10 flex flex-col items-center will-change-transform"
        style={{
          transform: `translate3d(0, ${-t * 16}px, 0) scale(${potScale})`,
          filter: potBlur > 0.2 ? `blur(${potBlur.toFixed(1)}px)` : "none",
          opacity: bgOpacity,
        }}
      >
        <div className="h-56 w-56 overflow-hidden rounded-full border-[5px] border-white bg-[#E8DFD2] shadow-[0_24px_60px_rgba(56,39,31,0.28)]">
          <img
            src="/branding/heritage-pot.jpg"
            alt="Handcrafted ZAHRA terracotta cookware pot"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="mt-3 h-4 w-40 rounded-[100%] bg-gradient-to-b from-[#38271F]/25 to-transparent blur-sm" />
      </div>

      {/* Editorial tagline & quick CTA */}
      <div
        className="relative z-10 mt-6 flex flex-col items-center text-center will-change-transform"
        style={{
          transform: `translate3d(0, ${copyY}px, 0)`,
          opacity: contentOpacity,
        }}
      >
        <p className="font-sans text-[11px] font-bold uppercase tracking-[0.26em] text-[#5C3A24]">
          Timeless Form &amp; Earth
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-[#211D16]">
          Crafted for <span className="italic text-[#794823]">Everyday</span> Luxury
        </h2>
        <Link
          href="/shop"
          className="pointer-events-auto mt-5 inline-flex h-11 items-center justify-center rounded-sm bg-[#6E4021] px-7 font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] shadow-md transition-colors hover:bg-[#523018]"
        >
          Explore Collection
        </Link>
      </div>
    </div>
  );
}
