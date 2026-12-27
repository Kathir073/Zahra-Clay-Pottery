"use client";

import { useEffect, useRef, useState } from "react";

const SCROLL_DISTANCE = 400; // px over which the joined logo docks into the header

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Two-stage ZAHRA Hero Logo Sequence:
 * Stage 1 (On Load): Split-merge entrance — Left half (ZA + left pot) and Right half
 *   (RA + right pot) glide inward using CSS clip-path: inset(...) and meet seamlessly,
 *   then reveal the tagline. Skipped if page loads already scrolled (scrollY > 50).
 * Stage 2 (On Scroll 0 -> 400px): Unified logo translates and scales via GPU transform
 *   directly into the exact getBoundingClientRect() of #zahra-header-logo, then hands
 *   off cleanly to the header logo. Reverses smoothly when scrolling back up.
 */
export function HeroLogoSequence() {
  const logoRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  const [mounted, setMounted] = useState(false);
  const [skipEntrance, setSkipEntrance] = useState(false);
  const [merged, setMerged] = useState(false);
  const [taglineVisible, setTaglineVisible] = useState(false);
  const [docked, setDocked] = useState(false);

  // Measure target header logo slot & update transform on scroll/resize
  useEffect(() => {
    setMounted(true);
    const initialScrolled = window.scrollY > 50;
    if (initialScrolled) {
      setSkipEntrance(true);
      setMerged(true);
      setTaglineVisible(false);
      setDocked(true);
      const headerLogo = document.getElementById("zahra-header-logo");
      if (headerLogo) {
        headerLogo.style.opacity = "1";
        headerLogo.style.pointerEvents = "auto";
      }
    } else {
      const headerLogo = document.getElementById("zahra-header-logo");
      if (headerLogo) {
        headerLogo.style.opacity = "0";
        headerLogo.style.pointerEvents = "none";
      }
      // Trigger Stage 1 split-merge shortly after paint
      const raf = requestAnimationFrame(() => setMerged(true));
      const tagTimer = window.setTimeout(() => setTaglineVisible(true), 750);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(tagTimer);
      };
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    let rafId = 0;

    const getStartRect = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 640;
      const width = isMobile ? Math.min(280, vw * 0.72) : Math.min(440, vw * 0.36);
      // Match aspect ratio of cropped zahra-logo.png (~2.4:1)
      const height = width / 2.4;
      const left = (vw - width) / 2;
      const top = isMobile ? vh * 0.32 : vh * 0.25;
      return { left, top, width, height, cx: left + width / 2, cy: top + height / 2 };
    };

    const update = () => {
      const headerLogo = document.getElementById("zahra-header-logo");
      const floating = logoRef.current;
      const tagline = taglineRef.current;
      if (!floating) return;

      const scrollY = window.scrollY || 0;
      const rawProgress = clamp01(scrollY / SCROLL_DISTANCE);
      const p = easeOutCubic(rawProgress);

      const start = getStartRect();
      let tx = 0;
      let ty = 0;
      let scale = 1;

      if (headerLogo) {
        const target = headerLogo.getBoundingClientRect();
        const targetCx = target.left + target.width / 2;
        const targetCy = target.top + target.height / 2;
        tx = (targetCx - start.cx) * p;
        ty = (targetCy - start.cy) * p;
        const targetScale = target.width > 0 ? target.width / start.width : 0.25;
        scale = 1 + (targetScale - 1) * p;
      }

      // Position floating container centered at start rect, transform into target rect
      floating.style.width = `${start.width}px`;
      floating.style.left = `${start.left}px`;
      floating.style.top = `${start.top}px`;
      floating.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;

      // Fade out tagline during first 35% of scroll
      if (tagline) {
        const tagFade = clamp01(1 - rawProgress / 0.35);
        tagline.style.opacity = rawProgress > 0.01 ? String(tagFade) : "";
        tagline.style.transform =
          rawProgress > 0.01 ? `translate3d(0, ${rawProgress * -12}px, 0)` : "";
      }

      // Hand off cleanly to the fixed header logo at progress === 1
      const isNowDocked = rawProgress >= 0.99;
      setDocked(isNowDocked);
      floating.style.opacity = isNowDocked ? "0" : "1";

      if (headerLogo) {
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
      // Restore header logo visibility if navigating away from homepage
      const headerLogo = document.getElementById("zahra-header-logo");
      if (headerLogo) {
        headerLogo.style.opacity = "1";
        headerLogo.style.pointerEvents = "auto";
      }
    };
  }, [mounted]);

  if (!mounted) return null;

  const mergeTransition = skipEntrance
    ? "none"
    : "transform 0.95s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1)";

  return (
    <div
      ref={logoRef}
      aria-hidden={docked}
      className="pointer-events-none fixed z-[60] flex flex-col items-center will-change-transform"
      style={{ transformOrigin: "center center" }}
    >
      {/* Unified container holding the two seamlessly clipped halves */}
      <div className="relative w-full">
        {/* Sizing spacer image (keeps exact natural aspect ratio, invisible) */}
        <img
          src="/branding/zahra-logo.png"
          alt=""
          className="invisible block w-full select-none object-contain"
        />

        {/* Left Half: ZA + left side of the clay vessel */}
        <img
          src="/branding/zahra-logo.png"
          alt="ZAHRA"
          className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_12px_28px_rgba(56,39,31,0.20)] will-change-transform"
          style={{
            clipPath: "inset(0 50% 0 0)",
            transform: merged ? "translate3d(0, 0, 0)" : "translate3d(-120px, 0, 0)",
            opacity: merged ? 1 : 0,
            transition: mergeTransition,
          }}
        />

        {/* Right Half: RA + right side of the clay vessel */}
        <img
          src="/branding/zahra-logo.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_12px_28px_rgba(56,39,31,0.20)] will-change-transform"
          style={{
            clipPath: "inset(0 0 0 50%)",
            transform: merged ? "translate3d(0, 0, 0)" : "translate3d(120px, 0, 0)",
            opacity: merged ? 1 : 0,
            transition: mergeTransition,
          }}
        />
      </div>

      {/* Tagline reveals once both clay halves meet (~0.75s) and fades out on scroll */}
      <p
        ref={taglineRef}
        className="mt-2 text-center font-serif text-xs italic tracking-[0.16em] text-[#5C3A1E] will-change-transform sm:text-sm"
        style={{
          opacity: taglineVisible && !docked ? 1 : 0,
          transform: taglineVisible ? "translate3d(0, 0, 0)" : "translate3d(0, 10px, 0)",
          transition: skipEntrance
            ? "none"
            : "opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        Shaped by Earth. Crafted with Soul.
      </p>
    </div>
  );
}
