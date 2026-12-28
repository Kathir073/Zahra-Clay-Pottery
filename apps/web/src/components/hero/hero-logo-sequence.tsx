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
  );
}
