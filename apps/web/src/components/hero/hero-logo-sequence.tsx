"use client";

import { useEffect, useRef, useState } from "react";

const DESKTOP_SCROLL_DISTANCE = 400; // px over which the desktop logo shrinks & docks
const MOBILE_EXIT_DISTANCE = 150; // px over which the mobile hero logo lifts & dissolves cleanly

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Scroll-linked ZAHRA logo transition:
 * - Desktop (>= 640px): full unified logo smoothly shrinks and glides along a subtle diagonal
 *   arc directly into #zahra-header-logo over 400px, then hands off seamlessly.
 * - Mobile (< 640px): innovative zero-collision cinematic handoff — the large centered hero
 *   logo gracefully rises, blooms slightly, and softly dissolves BEFORE Scene 01 enters,
 *   while the frosted-ivory header logo pill springs cleanly down into the top navbar slot.
 */
export function HeroLogoSequence() {
  const logoRef = useRef<HTMLDivElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const dockedRef = useRef(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    let rafId = 0;

    const getStartRect = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 640;
      const width = isMobile ? Math.min(280, vw * 0.72) : Math.min(480, vw * 0.38);
      const height = width / 2.4;
      const left = (vw - width) / 2;
      const top = isMobile ? vh * 0.32 : vh * 0.25;
      return { left, top, width, height, cx: left + width / 2, cy: top + height / 2 };
    };

    const update = () => {
      const headerLogo = document.getElementById("zahra-header-logo");
      const floating = logoRef.current;
      if (!floating) return;

      const vw = window.innerWidth;
      const isMobile = vw < 640;
      const scrollY = window.scrollY || 0;
      const start = getStartRect();

      floating.style.width = `${start.width}px`;
      floating.style.left = `${start.left}px`;
      floating.style.top = `${start.top}px`;

      const ambient = ambientRef.current;

      if (isMobile) {
        // Stage 1: Hero logo rises, gently blooms, and dissolves out of the way (0 -> 150px)
        const exitRaw = clamp01(scrollY / MOBILE_EXIT_DISTANCE);
        const exitEased = easeOutCubic(exitRaw);
        const liftY = -28 * exitEased;
        const heroScale = 1 + 0.08 * exitEased;
        const heroBlur = 8 * exitEased;

        floating.style.transform = `translate3d(0px, ${liftY}px, 0) scale(${heroScale})`;
        floating.style.opacity = `${1 - exitEased}`;
        floating.style.filter = heroBlur > 0.1 ? `blur(${heroBlur.toFixed(1)}px)` : "none";

        if (ambient) {
          ambient.style.opacity = `${1 - exitEased}`;
        }

        // Stage 2: Header frosted logo pill drops in cleanly right into the top bar (80 -> 190px)
        if (headerLogo) {
          const enterRaw = clamp01((scrollY - 80) / 110);
          const enterEased = easeOutCubic(enterRaw);
          const dropY = -16 * (1 - enterEased);
          const pillScale = 0.78 + 0.22 * enterEased;

          headerLogo.style.opacity = `${enterEased}`;
          headerLogo.style.transform = `translate3d(-50%, ${dropY}px, 0) scale(${pillScale})`;
          headerLogo.style.pointerEvents = enterRaw > 0.5 ? "auto" : "none";
        }

        dockedRef.current = exitRaw >= 0.99;
        return;
      }

      // Desktop: keep exact shrink-and-dock diagonal glide into header slot
      floating.style.filter = "none";
      const rawProgress = clamp01(scrollY / DESKTOP_SCROLL_DISTANCE);
      const p = easeOutCubic(rawProgress);

      if (ambient) {
        ambient.style.opacity = `${Math.max(0, 1 - rawProgress * 2.2)}`;
      }

      const actualHeight = floating.offsetHeight || start.height;
      const startCy = start.top + actualHeight / 2;

      let tx = 0;
      let ty = 0;
      let scale = 1;

      if (headerLogo) {
        const targetEl = headerLogo.querySelector("img") ?? headerLogo;
        const target = targetEl.getBoundingClientRect();
        const targetCx = target.left + target.width / 2;
        const targetCy = target.top + target.height / 2;
        tx = (targetCx - start.cx) * p;
        ty = (targetCy - startCy) * p;
        const targetScale = target.width > 0 ? target.width / start.width : 0.22;
        scale = 1 + (targetScale - 1) * p;
      }

      floating.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;

      const isNowDocked = rawProgress >= 0.99;
      if (isNowDocked !== dockedRef.current) {
        dockedRef.current = isNowDocked;
      }
      floating.style.opacity = isNowDocked ? "0" : "1";

      if (headerLogo) {
        headerLogo.style.transform = "";
        headerLogo.style.opacity = isNowDocked ? "1" : "0";
        headerLogo.style.pointerEvents = isNowDocked ? "auto" : "none";
      }
    };

    const schedule = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      const headerLogo = document.getElementById("zahra-header-logo");
      if (headerLogo) {
        headerLogo.style.transform = "";
        headerLogo.style.opacity = "1";
        headerLogo.style.pointerEvents = "auto";
      }
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <>
      {/* Ambient living frame (zero text): fades out immediately on scroll */}
      <div
        ref={ambientRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[55] overflow-hidden will-change-transform"
      >
        {/* Soft breathing halo rings centered behind the logo */}
        <div className="absolute left-1/2 top-[39%] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FFF7E2]/35 bg-[#FFF7E2]/[0.06] sm:top-[36%] sm:h-[420px] sm:w-[420px]" />
        <div className="absolute left-1/2 top-[39%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 animate-[ping_4.2s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full border border-[#FFF7E2]/25 sm:top-[36%] sm:h-[520px] sm:w-[520px]" />
        <div className="absolute left-1/2 top-[39%] h-[180px] w-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE9B5]/20 blur-3xl sm:top-[36%] sm:h-[260px] sm:w-[260px]" />

        {/* Subtle drifting golden clay motes */}
        <span className="absolute left-[18%] top-[24%] h-2 w-2 animate-pulse rounded-full bg-[#FFF0C2]/75 shadow-[0_0_10px_rgba(255,240,194,0.7)]" />
        <span className="absolute right-[20%] top-[20%] h-2.5 w-2.5 animate-pulse rounded-full bg-[#BFFF00]/55 shadow-[0_0_12px_rgba(191,255,0,0.5)] [animation-delay:0.8s]" />
        <span className="absolute left-[14%] top-[56%] h-2 w-2 animate-pulse rounded-full bg-[#FFCC8F]/70 shadow-[0_0_10px_rgba(255,204,143,0.65)] [animation-delay:1.4s]" />
        <span className="absolute right-[16%] top-[60%] h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFF7E2]/80 [animation-delay:0.4s]" />
        <span className="absolute left-[30%] bottom-[26%] h-2 w-2 animate-pulse rounded-full bg-[#FFE2A8]/65 [animation-delay:1.9s]" />
        <span className="absolute right-[28%] bottom-[24%] h-2 w-2 animate-pulse rounded-full bg-[#FFF0C2]/65 [animation-delay:1.1s]" />

        {/* Delicate floating leaves near corners (mobile-first visual balance) */}
        <svg
          viewBox="0 0 64 64"
          className="absolute -left-3 top-[16%] h-16 w-16 rotate-[28deg] opacity-55 drop-shadow-[0_6px_14px_rgba(20,40,10,0.18)] sm:left-[6%] sm:h-20 sm:w-20"
        >
          <path d="M10 54C12 24 30 10 54 10 54 34 40 52 10 54Z" fill="#A6E244" fillOpacity="0.85" />
          <path
            d="M12 52C26 36 38 24 52 12"
            stroke="#537A1E"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.6"
          />
        </svg>

        <svg
          viewBox="0 0 64 64"
          className="absolute -right-2 top-[52%] h-14 w-14 -rotate-[145deg] opacity-50 drop-shadow-[0_6px_14px_rgba(20,40,10,0.16)] sm:right-[7%] sm:h-20 sm:w-20"
        >
          <path d="M10 54C12 24 30 10 54 10 54 34 40 52 10 54Z" fill="#D8F56B" fillOpacity="0.85" />
          <path
            d="M12 52C26 36 38 24 52 12"
            stroke="#5E8520"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
        </svg>

        <svg
          viewBox="0 0 64 64"
          className="absolute left-[10%] bottom-[16%] h-11 w-11 rotate-[110deg] opacity-45 sm:hidden"
        >
          <path d="M10 54C12 24 30 10 54 10 54 34 40 52 10 54Z" fill="#FFF0C2" fillOpacity="0.7" />
          <path
            d="M12 52C26 36 38 24 52 12"
            stroke="#7A9431"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.5"
          />
        </svg>
      </div>

      <div
        ref={logoRef}
        className="pointer-events-none fixed z-[60] flex flex-col items-center will-change-transform"
        style={{ transformOrigin: "center center" }}
      >
        <img
          src="/branding/zahra-logo.png"
          alt="ZAHRA — Shaped by Earth. Crafted with Soul."
          className="block w-full select-none object-contain drop-shadow-[0_12px_28px_rgba(56,39,31,0.20)]"
        />
      </div>
    </>
  );
}
