"use client";

import Link from "next/link";

interface HeroStoryScenesProps {
  /** Normalized master scroll progress 0 -> 1 synchronized with the 285-frame canvas */
  progress: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Returns smooth overlapping scene opacity + progress for a given [start, end] range.
 * 18% fade-in and 18% fade-out overlap adjacent scenes for one continuous motion sequence.
 */
function sceneCurve(p: number, start: number, end: number) {
  const span = Math.max(0.01, end - start);
  const fade = span * 0.1;
  const local = clamp01((p - start) / span);
  let opacity = 0;
  if (p >= start && p <= end) {
    if (p < start + fade) {
      opacity = (p - start) / fade;
    } else if (p > end - fade) {
      opacity = (end - p) / fade;
    } else {
      opacity = 1;
    }
  }
  const enter = clamp01((p - start) / (span * 0.32));
  const exit = clamp01((p - (end - fade)) / fade);
  return { opacity, local, enter, exit, active: opacity > 0.01 };
}

const DISPLAY_FONT = "'Anton', 'Manrope', sans-serif";
const ITALIC_FONT = "'Playfair Display', Georgia, serif";

/**
 * 7-scene continuous scroll-synchronized brand storytelling overlay for ZAHRA.
 * Uses pure GPU transforms (translate3d, scale, rotate), crisp vector SVG icons,
 * vibrant accent palette (#BFFF00, #FF1493, #FF6700, #BF5FFF, #00F5D4, #FFF3DE),
 * and overlapping transitions tied directly to the master ScrollTrigger progress.
 */
export function HeroStoryScenes({ progress }: HeroStoryScenesProps) {
  // Non-overlapping clean scene windows so adjacent headlines never collide on mobile
  const s1 = sceneCurve(progress, 0.07, 0.19); // Brand Intro (after logo clears)
  const s2 = sceneCurve(progress, 0.19, 0.31); // Material Purity
  const s3 = sceneCurve(progress, 0.31, 0.46); // Natural Living
  const s4 = sceneCurve(progress, 0.46, 0.59); // Traditional Manufacturing
  const s5 = sceneCurve(progress, 0.59, 0.72); // Premium Quality
  const s6 = sceneCurve(progress, 0.72, 0.87); // Packaging & Delivery
  const s7 = sceneCurve(progress, 0.87, 1.01); // Retail, Bulk & Wholesale

  // Keep the opening frames (0 -> 0.07) pure so only the transparent header + centered ZAHRA logo show
  const s1Opacity = progress < 0.07 ? 0 : s1.opacity;
  const s7Opacity = progress >= 0.96 ? 1 : s7.opacity;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Innovative tactile scroll cue (visible at top of hero, fades out smoothly on scroll) */}
      {progress < 0.08 && (
        <button
          type="button"
          onClick={() => window.scrollBy({ top: window.innerHeight * 0.9, behavior: "smooth" })}
          aria-label="Scroll to start pottery animation"
          className="pointer-events-auto absolute bottom-[88px] left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/25 bg-[#1A1510]/68 px-5 py-2.5 text-[#FFF3DE] shadow-[0_14px_38px_rgba(0,0,0,0.34)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#BFFF00] sm:bottom-9"
          style={{ opacity: Math.max(0, 1 - progress / 0.07) }}
        >
          {/* Animated mouse capsule with falling Radium Lime bead */}
          <span className="relative flex h-8 w-5 justify-center rounded-full border-2 border-[#BFFF00]/90 pt-1.5">
            <span className="animate-scroll-bead h-1.5 w-1.5 rounded-full bg-[#BFFF00] shadow-[0_0_8px_#BFFF00]" />
          </span>

          <span className="flex flex-col items-start text-left leading-none">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-[#BFFF00]">
              Shape the Clay
            </span>
            <span className="mt-1 text-[10px] font-medium tracking-[0.14em] text-[#FFF3DE]/80">
              Scroll to experience
            </span>
          </span>

          {/* Cascading animated downward chevrons */}
          <span className="flex flex-col items-center -space-y-1.5" aria-hidden="true">
            <svg
              viewBox="0 0 16 10"
              className="animate-chevron-1 h-2.5 w-3.5 text-[#BFFF00]"
              fill="none"
            >
              <path
                d="M2 2l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <svg
              viewBox="0 0 16 10"
              className="animate-chevron-2 h-2.5 w-3.5 text-[#FFF3DE]"
              fill="none"
            >
              <path
                d="M2 2l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <svg
              viewBox="0 0 16 10"
              className="animate-chevron-3 h-2.5 w-3.5 text-[#FF6700]"
              fill="none"
            >
              <path
                d="M2 2l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      )}

      {/* SCENE 01 — Brand Introduction (Left) */}
      {s1Opacity > 0.01 && (
        <div
          className="absolute inset-x-4 top-24 flex flex-col items-start text-left sm:inset-x-auto sm:left-10 sm:top-1/2 sm:max-w-lg sm:-translate-y-1/2 lg:left-14"
          style={{ opacity: s1Opacity }}
        >
          {/* Floating leaf SVG */}
          <svg
            viewBox="0 0 64 64"
            className="mb-1 h-8 w-8 text-[#BFFF00] drop-shadow-[0_4px_10px_rgba(0,0,0,0.28)] sm:h-11 sm:w-11"
            style={{
              transform: `translate3d(${(1 - s1.enter) * -30}px, ${Math.sin(s1.local * Math.PI) * -10}px, 0) rotate(${s1.local * 26}deg)`,
            }}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M52 10C30 12 14 26 12 52c26-2 40-18 40-42Z" />
            <path d="M16 48 44 20" stroke="#1A1510" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          <h2
            className="uppercase leading-[0.9] tracking-tight text-[#FFF3DE] [text-shadow:0_6px_22px_rgba(20,14,10,0.48)]"
            style={{ fontFamily: DISPLAY_FONT }}
          >
            <span
              className="block text-[44px] sm:text-[76px] lg:text-[96px]"
              style={{ transform: `translate3d(${(1 - s1.enter) * -70}px, 0, 0)` }}
            >
              GOOD LIVING
            </span>
            <span
              className="block text-[32px] text-[#00F5D4] sm:text-[54px] lg:text-[66px]"
              style={{ transform: `translate3d(0, ${(1 - s1.enter) * 32}px, 0)` }}
            >
              BEGINS WITH
            </span>
            <span
              className="relative inline-block text-[60px] text-[#BFFF00] sm:text-[108px] lg:text-[134px]"
              style={{
                transform: `scale(${0.86 + s1.enter * 0.14})`,
                transformOrigin: "left center",
              }}
            >
              CLAY.
              <svg
                viewBox="0 0 220 18"
                className="absolute -bottom-2 left-0 w-full"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 12 C60 4, 150 4, 216 10"
                  stroke="#FF6700"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="220"
                  strokeDashoffset={220 * (1 - clamp01(s1.enter * 1.15))}
                />
              </svg>
            </span>
          </h2>
          <p className="mt-4 max-w-xs text-xs font-semibold text-[#FFF3DE] [text-shadow:0_2px_10px_rgba(0,0,0,0.55)] sm:text-base">
            Traditional craftsmanship for modern Indian homes.
          </p>
        </div>
      )}

      {/* SCENE 02 — Material Purity (Mobile: center, Desktop: right center) */}
      {s2.active && (
        <div
          className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-end text-right sm:inset-x-auto sm:right-10 sm:max-w-lg lg:right-14"
          style={{ opacity: s2.opacity }}
        >
          <div style={{ fontFamily: DISPLAY_FONT }} className="uppercase leading-[0.88]">
            <span
              className="block text-[68px] text-[#BFFF00] [text-shadow:0_6px_24px_rgba(0,0,0,0.45)] sm:text-[124px] lg:text-[152px]"
              style={{
                transform: `scale(${0.75 + s2.enter * 0.25})`,
                transformOrigin: "right center",
              }}
            >
              100%
            </span>
            <span className="relative inline-block px-2 text-[42px] text-[#1A1510] sm:text-[78px] lg:text-[96px]">
              <span
                className="absolute inset-0 -skew-x-6 rounded-sm bg-[#00F5D4]"
                style={{
                  transform: `scaleX(${s2.enter}) skewX(-6deg)`,
                  transformOrigin: "right center",
                }}
              />
              <span className="relative">PURE CLAY.</span>
            </span>
          </div>

          <ul className="mt-4 flex flex-col items-end gap-2 text-xs font-bold text-[#FFF3DE] [text-shadow:0_2px_10px_rgba(0,0,0,0.6)] sm:text-sm">
            {[
              { icon: "leaf", label: "Natural Clay", color: "#BFFF00", delay: 0 },
              { icon: "ban", label: "No Added Chemical Colours", color: "#FF1493", delay: 0.14 },
              { icon: "palette", label: "Natural Colour", color: "#FF6700", delay: 0.28 },
            ].map((item) => {
              const show = clamp01((s2.local - item.delay) / 0.25);
              return (
                <li
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1A1510]/65 px-3.5 py-1.5 backdrop-blur-sm"
                  style={{
                    opacity: show,
                    transform: `translate3d(${(1 - show) * 32}px, 0, 0)`,
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* SCENE 03 — Natural Living (Left) */}
      {s3.active && (
        <div
          className="absolute inset-x-4 top-24 flex flex-col items-start text-left sm:inset-x-auto sm:left-10 sm:top-1/2 sm:max-w-lg sm:-translate-y-1/2 lg:left-14"
          style={{ opacity: s3.opacity }}
        >
          <div className="mb-2 flex items-center gap-3">
            {/* Animated steaming pot vector */}
            <svg viewBox="0 0 64 64" className="h-10 w-10 sm:h-12 sm:w-12" fill="none">
              <path
                d="M22 20c0-6 6-6 6-12M34 20c0-6 6-6 6-12"
                stroke="#FFF3DE"
                strokeWidth="3"
                strokeLinecap="round"
                style={{
                  transform: `translate3d(0, ${Math.sin(s3.local * Math.PI * 3) * -4}px, 0)`,
                }}
              />
              <path d="M12 30h40v8c0 12-9 18-20 18s-20-6-20-18v-8Z" fill="#FF6700" />
              <ellipse cx="32" cy="30" rx="20" ry="4.5" fill="#BFFF00" />
            </svg>
            {/* Animated water droplet */}
            <svg viewBox="0 0 48 60" className="h-9 w-8 sm:h-11 sm:w-9" fill="none">
              <path
                d="M24 6C24 6 8 25 8 37a16 16 0 0 0 32 0C40 25 24 6 24 6Z"
                fill="#00F5D4"
                style={{
                  transform: `translate3d(0, ${Math.sin(s3.local * Math.PI * 2) * 5}px, 0)`,
                }}
              />
            </svg>
          </div>

          <h2 className="uppercase leading-[0.9]" style={{ fontFamily: DISPLAY_FONT }}>
            <span
              className="block text-[38px] text-[#FFF3DE] [text-shadow:0_6px_22px_rgba(0,0,0,0.48)] sm:text-[68px] lg:text-[82px]"
              style={{ transform: `translate3d(0, ${(1 - s3.enter) * 38}px, 0)` }}
            >
              COOK NATURALLY.
            </span>
            <span
              className="block text-[52px] italic text-[#00F5D4] [text-shadow:0_6px_22px_rgba(0,0,0,0.45)] sm:text-[86px] lg:text-[106px]"
              style={{
                fontFamily: ITALIC_FONT,
                transform: `scale(${0.9 + s3.enter * 0.1})`,
                transformOrigin: "left center",
              }}
            >
              Live Better.
            </span>
          </h2>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-[#1A1510]">
            <span className="rounded-full bg-[#BFFF00] px-3 py-1">Traditional Cooking</span>
            <span className="rounded-full bg-[#00F5D4] px-3 py-1">Naturally Cool Water</span>
            <span className="rounded-full bg-[#FFF3DE] px-3 py-1">Natural Living</span>
          </div>
        </div>
      )}

      {/* Animated realistic traditional steaming clay cooking pot (Manpanai) in Scene 03 — desktop only */}
      {s3.active && (
        <div
          className="pointer-events-none hidden sm:absolute sm:bottom-10 sm:right-14 sm:z-20 sm:block"
          style={{
            opacity: s3.opacity,
            transform: `translate3d(0, ${(1 - s3.enter) * 24}px, 0)`,
          }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 220 220"
            className="h-36 w-36 drop-shadow-[0_18px_28px_rgba(0,0,0,0.4)] sm:h-56 sm:w-56"
            fill="none"
          >
            <defs>
              <linearGradient id="cookPotBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#D67C42" />
                <stop offset="50%" stopColor="#8C421A" />
                <stop offset="100%" stopColor="#3B1909" />
              </linearGradient>
              <radialGradient id="coolSteam" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF3DE" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FFF3DE" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Rising aromatic steam curls tied to scroll */}
            <g stroke="#FFF3DE" strokeWidth="4.5" strokeLinecap="round" opacity="0.8">
              <path
                d="M84 74 c-10-18 12-26 2-46"
                style={{ transform: `translate3d(0, ${-s3.local * 20}px, 0)` }}
              />
              <path
                d="M110 70 c10-20-12-28 0-48"
                style={{ transform: `translate3d(0, ${-s3.local * 28}px, 0)` }}
              />
              <path
                d="M136 74 c-8-16 12-24 2-42"
                style={{ transform: `translate3d(0, ${-s3.local * 16}px, 0)` }}
              />
            </g>

            {/* Ground shadow */}
            <ellipse cx="110" cy="186" rx="74" ry="8" fill="#000" opacity="0.34" />

            {/* Subtle warm flame under clay pot */}
            <g
              style={{
                transform: `scale(${0.92 + Math.sin(s3.local * Math.PI * 5) * 0.1})`,
                transformOrigin: "110px 180px",
              }}
            >
              <path d="M84 182 c6-14 14-14 26-26 c12 12 20 12 26 26 Z" fill="#00F5D4" />
              <path d="M95 182 c5-9 10-9 15-16 c5 7 10 7 15 16 Z" fill="#BFFF00" />
            </g>

            {/* Wooden ladle gently bobbing */}
            <g
              style={{
                transform: `rotate(${-18 + Math.sin(s3.local * Math.PI * 3) * 6}deg)`,
                transformOrigin: "130px 104px",
              }}
            >
              <rect
                x="128"
                y="42"
                width="7"
                height="68"
                rx="3.5"
                fill="#E8B85C"
                stroke="#38271F"
                strokeWidth="1.5"
              />
            </g>

            {/* Wide traditional terracotta cooking pot body */}
            <path
              d="M46 108 C36 146, 62 178, 110 178 C158 178, 184 146, 174 108 Z"
              fill="url(#cookPotBody)"
              stroke="#1A1510"
              strokeWidth="2.5"
            />
            {/* Decorative cream ring band */}
            <path
              d="M52 136 c32 10 84 10 116 0"
              stroke="#FFF3DE"
              strokeWidth="2"
              fill="none"
              opacity="0.65"
            />
            {/* Gloss highlight */}
            <ellipse
              cx="74"
              cy="134"
              rx="8"
              ry="18"
              fill="#FFFFFF"
              opacity="0.18"
              transform="rotate(-12 74 134)"
            />

            {/* Flared clay rim & simmering mouth */}
            <ellipse
              cx="110"
              cy="106"
              rx="68"
              ry="16"
              fill="#B65C2A"
              stroke="#1A1510"
              strokeWidth="2.5"
            />
            <ellipse cx="110" cy="106" rx="56" ry="10" fill="#4A1D0A" />

            {/* Subtle simmering bubbles inside pot */}
            <circle
              cx="94"
              cy="106"
              r="3.5"
              fill="#BFFF00"
              style={{
                transform: `scale(${0.6 + Math.abs(Math.sin(s3.local * 12)) * 0.6})`,
                transformOrigin: "94px 106px",
              }}
            />
            <circle
              cx="118"
              cy="108"
              r="3"
              fill="#00F5D4"
              style={{
                transform: `scale(${0.6 + Math.abs(Math.cos(s3.local * 10)) * 0.6})`,
                transformOrigin: "118px 108px",
              }}
            />
            <circle
              cx="132"
              cy="104"
              r="2.5"
              fill="#FFF3DE"
              style={{
                transform: `scale(${0.6 + Math.abs(Math.sin(s3.local * 14)) * 0.6})`,
                transformOrigin: "132px 104px",
              }}
            />
          </svg>
        </div>
      )}

      {/* SCENE 04 — Traditional Manufacturing (Mobile: center, Desktop: right center) */}
      {s4.active && (
        <div
          className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-end text-right sm:inset-x-auto sm:right-10 sm:max-w-lg lg:right-14"
          style={{ opacity: s4.opacity }}
        >
          {/* Animated flame SVG */}
          <svg
            viewBox="0 0 64 64"
            className="mb-1 h-11 w-11 drop-shadow-[0_6px_16px_rgba(255,103,0,0.55)] sm:h-14 sm:w-14"
            style={{ transform: `scale(${0.95 + Math.sin(s4.local * Math.PI * 4) * 0.08})` }}
            fill="none"
          >
            <path
              d="M32 6c9 14 20 21 20 35a20 20 0 0 1-40 0c0-10 7-17 12-23 1 5 4 7 6 7-1-7 1-14 2-19Z"
              fill="#FF6700"
            />
            <path d="M32 24c5 8 11 12 11 20a11 11 0 0 1-22 0c0-6 4-10 11-20Z" fill="#BFFF00" />
          </svg>

          <h2 className="uppercase leading-[0.9]" style={{ fontFamily: DISPLAY_FONT }}>
            <span
              className="block text-[42px] text-[#FFF3DE] [text-shadow:0_6px_22px_rgba(0,0,0,0.5)] sm:text-[74px] lg:text-[90px]"
              style={{ transform: `translate3d(${(1 - s4.enter) * 56}px, 0, 0)` }}
            >
              HANDCRAFTED.
            </span>
            <span
              className="block text-[48px] text-[#FF6700] [text-shadow:0_6px_24px_rgba(0,0,0,0.55)] sm:text-[88px] lg:text-[108px]"
              style={{
                transform: `scale(${0.86 + s4.enter * 0.14})`,
                transformOrigin: "right center",
              }}
            >
              WOOD-FIRED.
            </span>
          </h2>
          <p className="mt-3 max-w-xs text-xs font-semibold text-[#FFF3DE] [text-shadow:0_2px_10px_rgba(0,0,0,0.55)] sm:text-base">
            Traditional craftsmanship. Authentic clay products.
          </p>
        </div>
      )}

      {/* Detailed realistic traditional wood-fired clay kiln animation in Scene 04 */}
      {s4.active && (
        <div
          className="pointer-events-none absolute right-4 top-[29%] z-20 sm:bottom-6 sm:left-12 sm:right-auto sm:top-auto"
          style={{
            opacity: s4.opacity,
            transform: `translate3d(0, ${(1 - s4.enter) * 20}px, 0)`,
          }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 220 220"
            className="h-28 w-28 drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] sm:h-56 sm:w-56"
            fill="none"
          >
            <defs>
              <linearGradient id="kilnBrick" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#B65C2A" />
                <stop offset="52%" stopColor="#7A3A1B" />
                <stop offset="100%" stopColor="#3B1A0B" />
              </linearGradient>
              <radialGradient id="fireGlow" cx="50%" cy="72%" r="55%">
                <stop offset="0%" stopColor="#BFFF00" stopOpacity="0.95" />
                <stop offset="40%" stopColor="#FF6700" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#4A1205" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Rising warm smoke curls tied to scroll progress */}
            <g stroke="#FFF3DE" strokeWidth="4" strokeLinecap="round" opacity="0.5">
              <path
                d="M112 46 c-8-14 10-20 2-36"
                style={{ transform: `translate3d(0, ${-s4.local * 18}px, 0)` }}
              />
              <path
                d="M130 44 c10-12-8-22 2-36"
                style={{ transform: `translate3d(0, ${-s4.local * 24}px, 0)` }}
              />
            </g>

            {/* Floating golden ember sparks */}
            <g fill="#BFFF00">
              <circle
                cx="96"
                cy="34"
                r="2.8"
                style={{
                  transform: `translate3d(${Math.sin(s4.local * 10) * 6}px, ${-s4.local * 26}px, 0)`,
                }}
              />
              <circle
                cx="144"
                cy="28"
                r="2.2"
                fill="#FF6700"
                style={{
                  transform: `translate3d(${Math.cos(s4.local * 9) * -6}px, ${-s4.local * 32}px, 0)`,
                }}
              />
              <circle
                cx="120"
                cy="22"
                r="2.5"
                style={{
                  transform: `translate3d(${Math.sin(s4.local * 12) * 5}px, ${-s4.local * 22}px, 0)`,
                }}
              />
            </g>

            {/* Ground shadow */}
            <ellipse cx="120" cy="186" rx="96" ry="8" fill="#000" opacity="0.38" />

            {/* Top chimney vent */}
            <rect
              x="96"
              y="48"
              width="48"
              height="22"
              rx="3"
              fill="#5C2B14"
              stroke="#1A1510"
              strokeWidth="2"
            />
            <rect
              x="90"
              y="44"
              width="60"
              height="8"
              rx="2"
              fill="#3B1A0B"
              stroke="#1A1510"
              strokeWidth="2"
            />

            {/* Curved brick dome kiln body */}
            <path
              d="M30 184 C30 98, 70 64, 120 64 C170 64, 210 98, 210 184 Z"
              fill="url(#kilnBrick)"
              stroke="#1A1510"
              strokeWidth="2.5"
            />

            {/* Subtle brick row texture lines */}
            <g stroke="#2B1208" strokeWidth="1.2" opacity="0.45">
              <path d="M52 106 h136M40 128 h160M34 150 h172M32 170 h176" />
              <path d="M84 86 v20M120 86 v20M156 86 v20M68 106 v22M172 106 v22M54 128 v22M186 128 v22" />
            </g>

            {/* Arched kiln fire mouth */}
            <path
              d="M78 184 V142 C78 112, 162 112, 162 142 V184 Z"
              fill="#220B05"
              stroke="#1A1510"
              strokeWidth="3"
            />
            <ellipse cx="120" cy="158" rx="44" ry="34" fill="url(#fireGlow)" />

            {/* Clay pots visible glowing inside the kiln */}
            <g opacity="0.82">
              <ellipse
                cx="102"
                cy="152"
                rx="10"
                ry="12"
                fill="#6E2E14"
                stroke="#FF6700"
                strokeWidth="1.2"
              />
              <ellipse
                cx="138"
                cy="152"
                rx="10"
                ry="12"
                fill="#6E2E14"
                stroke="#FF6700"
                strokeWidth="1.2"
              />
              <ellipse
                cx="120"
                cy="144"
                rx="11"
                ry="13"
                fill="#8C3E1B"
                stroke="#BFFF00"
                strokeWidth="1.2"
              />
            </g>

            {/* Crossed burning wood logs */}
            <g stroke="#1A1510" strokeWidth="1.5">
              <rect
                x="86"
                y="170"
                width="68"
                height="9"
                rx="4"
                transform="rotate(-7 120 174)"
                fill="#4A2511"
              />
              <rect
                x="86"
                y="170"
                width="68"
                height="9"
                rx="4"
                transform="rotate(8 120 174)"
                fill="#381A0B"
              />
            </g>

            {/* Multi-layered dancing flames tied to scroll progress */}
            <g
              style={{
                transform: `scale(${0.92 + Math.sin(s4.local * Math.PI * 5) * 0.1})`,
                transformOrigin: "120px 176px",
              }}
            >
              <path
                d="M120 120 C138 142, 148 156, 142 178 C134 184, 106 184, 98 178 C92 156, 102 142, 120 120 Z"
                fill="#FF6700"
              />
              <path
                d="M120 134 C132 150, 137 160, 133 176 C127 180, 113 180, 107 176 C103 160, 108 150, 120 134 Z"
                fill="#FF1493"
                opacity="0.7"
              />
              <path
                d="M120 144 C128 156, 131 164, 128 175 C124 178, 116 178, 112 175 C109 164, 112 156, 120 144 Z"
                fill="#BFFF00"
              />
            </g>
          </svg>
        </div>
      )}

      {/* SCENE 05 — Premium Quality (Mobile: center, Desktop: left center) */}
      {s5.active && (
        <div
          className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-start text-left sm:inset-x-auto sm:left-10 sm:max-w-lg lg:left-14"
          style={{ opacity: s5.opacity }}
        >
          {/* Rotating quality seal (outer dashed ring rotates; text stays upright) */}
          <div className="relative mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#1A1510]/85 text-[11px] font-extrabold uppercase tracking-wider text-[#BFFF00] shadow-lg sm:h-16 sm:w-16">
            <span
              className="absolute inset-0 rounded-full border-2 border-dashed border-[#BFFF00]"
              style={{ transform: `rotate(${s5.local * 180}deg)` }}
            />
            <span className="relative">100%</span>
          </div>

          <h2 className="uppercase leading-[0.9]" style={{ fontFamily: DISPLAY_FONT }}>
            <span className="block text-[36px] text-[#1A1510] [text-shadow:0_2px_14px_rgba(255,243,222,0.7)] sm:text-[64px] lg:text-[78px]">
              PURE EARTH.
            </span>
            <span
              className="block text-[46px] text-[#FFF3DE] [text-shadow:0_6px_24px_rgba(0,0,0,0.55)] sm:text-[84px] lg:text-[104px]"
              style={{
                transform: `scale(${0.86 + s5.enter * 0.14})`,
                transformOrigin: "left center",
              }}
            >
              PREMIUM QUALITY.
            </span>
          </h2>

          <ul className="mt-4 space-y-2 text-xs font-bold text-[#FFF3DE] sm:text-sm">
            {["Carefully Selected Clay", "Fine Craftsmanship", "Quality Finish"].map((label, i) => {
              const show = clamp01((s5.local - i * 0.12) / 0.22);
              return (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-full bg-[#1A1510]/65 px-3.5 py-1.5 backdrop-blur-sm"
                  style={{ opacity: show, transform: `translate3d(${(1 - show) * -24}px, 0, 0)` }}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#BFFF00]" fill="none">
                    <path
                      d="M4 12l5 5L20 6"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="28"
                      strokeDashoffset={28 * (1 - show)}
                    />
                  </svg>
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* SCENE 06 — Packaging & Delivery (Mobile: center, Desktop: right center) */}
      {s6.active && (
        <div
          className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-end text-right sm:inset-x-auto sm:right-10 sm:max-w-xl lg:right-14"
          style={{ opacity: s6.opacity }}
        >
          <h2 className="uppercase leading-[0.9]" style={{ fontFamily: DISPLAY_FONT }}>
            <span className="block text-[34px] text-[#FFF3DE] [text-shadow:0_4px_18px_rgba(0,0,0,0.48)] sm:text-[62px] lg:text-[74px]">
              PACKED WITH CARE.
            </span>
            <span className="relative inline-block px-2 text-[40px] text-[#1A1510] sm:text-[74px] lg:text-[88px]">
              <span
                className="absolute inset-0 -skew-x-6 rounded-sm bg-[#FF1493]"
                style={{
                  transform: `scaleX(${s6.enter}) skewX(-6deg)`,
                  transformOrigin: "right center",
                }}
              />
              <span className="relative text-[#FFF3DE]">DELIVERED</span>
            </span>
            <span className="mt-1 block text-[28px] text-[#BFFF00] [text-shadow:0_4px_14px_rgba(0,0,0,0.48)] sm:text-[48px]">
              TO YOUR DOOR.
            </span>
          </h2>

          <div className="mt-4 flex flex-wrap justify-end gap-2 text-xs font-bold text-[#1A1510]">
            <span className="rounded-full bg-[#BFFF00] px-3 py-1">Protective Packaging</span>
            <span className="rounded-full bg-[#00F5D4] px-3 py-1">Secure Handling</span>
            <span className="rounded-full bg-[#FFF3DE] px-3 py-1">Reliable Delivery</span>
          </div>
        </div>
      )}

      {/* Full-width animated realistic ZAHRA delivery truck lane driving across bottom in Scene 06 */}
      {s6.active && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[76px] z-20 overflow-hidden sm:bottom-7"
          style={{ opacity: s6.opacity }}
          aria-hidden="true"
        >
          {/* Subtle road line */}
          <div className="absolute inset-x-0 bottom-2 h-[2px] bg-gradient-to-r from-transparent via-[#FFF3DE]/55 to-transparent" />
          <div
            className="will-change-transform"
            style={{
              transform: `translate3d(${-20 + s6.local * 105}vw, 0, 0)`,
            }}
          >
            <svg
              viewBox="0 0 260 110"
              className="h-28 w-64 drop-shadow-[0_16px_26px_rgba(0,0,0,0.45)] sm:h-40 sm:w-96"
              fill="none"
            >
              <defs>
                <linearGradient id="truckBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF8C2A" />
                  <stop offset="65%" stopColor="#FF6700" />
                  <stop offset="100%" stopColor="#C94800" />
                </linearGradient>
                <linearGradient id="truckCab" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2A2033" />
                  <stop offset="100%" stopColor="#120D16" />
                </linearGradient>
                <linearGradient id="headlightBeam" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#BFFF00" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#BFFF00" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Road contact shadow */}
              <ellipse cx="122" cy="96" rx="108" ry="6" fill="#000" opacity="0.38" />
              {/* Headlight glow */}
              <path d="M228 66 L260 56 L260 80 L228 74 Z" fill="url(#headlightBeam)" />
              {/* Trailing speed lines */}
              <g stroke="#BFFF00" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
                <line x1="2" y1="32" x2="22" y2="32" />
                <line x1="8" y1="48" x2="26" y2="48" />
                <line x1="0" y1="64" x2="18" y2="64" />
              </g>
              {/* Cargo box */}
              <rect
                x="28"
                y="18"
                width="128"
                height="62"
                rx="6"
                fill="url(#truckBody)"
                stroke="#1A1510"
                strokeWidth="2"
              />
              {/* Cargo accent stripe & ZAHRA branding */}
              <rect x="28" y="64" width="128" height="8" fill="#BFFF00" />
              <text
                x="92"
                y="48"
                textAnchor="middle"
                fill="#FFF3DE"
                fontSize="22"
                fontWeight="800"
                fontFamily="Georgia, serif"
                letterSpacing="4"
              >
                ZAHRA
              </text>
              <text
                x="92"
                y="59"
                textAnchor="middle"
                fill="#1A1510"
                fontSize="6.5"
                fontWeight="800"
                letterSpacing="2"
              >
                CLAY POTTERY
              </text>
              {/* Tail light */}
              <rect x="28" y="68" width="5" height="9" rx="1" fill="#FF1493" />
              {/* Chassis */}
              <rect x="28" y="76" width="194" height="8" rx="2" fill="#211D16" />
              {/* Cab */}
              <path
                d="M158 34 h36 c4 0 8 3 10 7 l14 19 c4 4 6 8 6 14 v6 H158 V34 Z"
                fill="url(#truckCab)"
                stroke="#211D16"
                strokeWidth="2"
              />
              {/* Windshield with gloss */}
              <path
                d="M168 41 h23 l12 16 h-35 V41 Z"
                fill="#00F5D4"
                fillOpacity="0.82"
                stroke="#211D16"
                strokeWidth="1.5"
              />
              <path d="M174 41 l-4 16 h5 l4-16 Z" fill="#FFFFFF" opacity="0.45" />
              {/* Door handle & headlight */}
              <rect x="164" y="63" width="8" height="2.5" rx="1" fill="#E8B85C" />
              <rect x="219" y="64" width="6" height="8" rx="1.5" fill="#BFFF00" />
              {/* Rear spinning wheel */}
              <g transform={`rotate(${s6.local * 960} 68 84)`}>
                <circle cx="68" cy="84" r="14" fill="#1A1510" stroke="#38271F" strokeWidth="2" />
                <circle cx="68" cy="84" r="8" fill="#D2BCA3" />
                <circle cx="68" cy="84" r="3" fill="#1A1510" />
                <line x1="60" y1="84" x2="76" y2="84" stroke="#1A1510" strokeWidth="1.6" />
                <line x1="68" y1="76" x2="68" y2="92" stroke="#1A1510" strokeWidth="1.6" />
              </g>
              {/* Front spinning wheel */}
              <g transform={`rotate(${s6.local * 960} 192 84)`}>
                <circle cx="192" cy="84" r="14" fill="#1A1510" stroke="#38271F" strokeWidth="2" />
                <circle cx="192" cy="84" r="8" fill="#D2BCA3" />
                <circle cx="192" cy="84" r="3" fill="#1A1510" />
                <line x1="184" y1="84" x2="200" y2="84" stroke="#1A1510" strokeWidth="1.6" />
                <line x1="192" y1="76" x2="192" y2="92" stroke="#1A1510" strokeWidth="1.6" />
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* SCENE 07 — Retail, Bulk & Wholesale (Centered final lockup with CTAs) */}
      {s7Opacity > 0.01 && (
        <div
          className="pointer-events-auto absolute inset-x-4 top-1/2 flex -translate-y-1/2 flex-col items-center pb-14 text-center sm:pb-0"
          style={{ opacity: s7Opacity }}
        >
          <h2 className="uppercase leading-[0.9]" style={{ fontFamily: DISPLAY_FONT }}>
            <span
              className="block text-[44px] text-[#FFF3DE] [text-shadow:0_6px_26px_rgba(0,0,0,0.65)] sm:text-[98px] lg:text-[124px]"
              style={{ transform: `scale(${0.86 + s7.enter * 0.14})` }}
            >
              ONE POT.
            </span>
            <span className="block text-[32px] text-[#BFFF00] [text-shadow:0_6px_26px_rgba(0,0,0,0.65)] sm:text-[74px] lg:text-[92px]">
              OR A THOUSAND.
            </span>
          </h2>

          <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[11px] font-bold text-[#1A1510] sm:mt-4 sm:gap-2 sm:text-xs">
            <span className="rounded-full bg-[#FFF3DE] px-3 py-1 sm:px-3.5">Retail Orders</span>
            <span className="rounded-full bg-[#00F5D4] px-3 py-1 sm:px-3.5">Bulk Orders</span>
            <span className="rounded-full bg-[#BF5FFF] px-3 py-1 text-white sm:px-3.5">
              Wholesale Supply
            </span>
          </div>

          <p className="mt-2.5 max-w-md text-xs font-semibold text-[#FFF3DE] [text-shadow:0_2px_12px_rgba(0,0,0,0.75)] sm:mt-3 sm:text-base">
            For homes, retailers, hotels, businesses and special occasions.
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:mt-6 sm:gap-3">
            <Link
              href="/shop"
              className="inline-flex min-h-[42px] items-center justify-center rounded-sm bg-[#FF6700] px-5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white shadow-lg transition-colors hover:bg-[#FF1493] sm:min-h-[46px] sm:px-7 sm:text-xs"
            >
              Shop Now
            </Link>
            <Link
              href="/wholesale"
              className="inline-flex min-h-[42px] items-center justify-center rounded-sm border-2 border-[#BFFF00] bg-[#1A1510]/85 px-5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#BFFF00] shadow-lg backdrop-blur-sm transition-colors hover:bg-[#BFFF00] hover:text-[#1A1510] sm:min-h-[46px] sm:px-7 sm:text-xs"
            >
              Wholesale Enquiry
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
