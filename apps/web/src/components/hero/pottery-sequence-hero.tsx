"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  SEQUENCE_STAGES,
  buildFrameUrl,
  getAssetBaseUrl,
  getFrameIndex,
  getSequenceStage,
  type AnimationManifest,
  type SequenceStage,
} from "@/animations/pottery-sequence";
import { Button } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_POSTER_BG = "#211B17";

function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  mode: "cover" | "contain"
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const scale =
    mode === "cover"
      ? Math.max(canvasWidth / iw, canvasHeight / ih)
      : Math.min(canvasWidth / iw, canvasHeight / ih);

  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (canvasWidth - dw) / 2;
  // Fill the entire viewport on BOTH desktop and mobile for an immersive full-screen feel.
  // On portrait mobile, bias slightly lower horizontally centered so the wheel + tall vase stay framed.
  const dy = mode === "cover" ? (canvasHeight - dh) * 0.14 : (canvasHeight - dh) / 2;

  ctx.drawImage(img, dx, dy, dw, dh);
}

function findNearestLoaded(
  cache: Map<number, HTMLImageElement>,
  target: number
): HTMLImageElement | null {
  const direct = cache.get(target);
  if (direct && direct.complete && direct.naturalWidth > 0) return direct;

  for (let delta = 1; delta <= 25; delta++) {
    const prev = cache.get(target - delta);
    if (prev && prev.complete && prev.naturalWidth > 0) return prev;
    const next = cache.get(target + delta);
    if (next && next.complete && next.naturalWidth > 0) return next;
  }
  return null;
}

export function PotterySequenceHero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cacheRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const inFlightRef = useRef<Set<number>>(new Set());
  const targetFrameRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);
  const manifestRef = useRef<AnimationManifest | null>(null);
  const variantRef = useRef<"desktop" | "mobile">("desktop");
  const isMobileRef = useRef<boolean>(false);

  const [manifest, setManifest] = useState<AnimationManifest | null>(null);
  const [activeStage, setActiveStage] = useState<SequenceStage>(SEQUENCE_STAGES[0]!);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    setIsMobile(mobileQuery.matches);
    isMobileRef.current = mobileQuery.matches;
    variantRef.current = mobileQuery.matches ? "mobile" : "desktop";
    setReducedMotion(motionQuery.matches);

    const onMobileChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      isMobileRef.current = e.matches;
    };
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mobileQuery.addEventListener("change", onMobileChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      mobileQuery.removeEventListener("change", onMobileChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  // Load manifest.json
  useEffect(() => {
    let cancelled = false;
    const base =
      process.env.NEXT_PUBLIC_ANIMATION_ASSET_BASE_URL?.trim().replace(/\/+$/, "") ||
      "/animations/pottery";

    fetch(`${base}/manifest.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Manifest fetch failed (${res.status})`);
        return res.json() as Promise<AnimationManifest>;
      })
      .then((data) => {
        if (cancelled) return;
        manifestRef.current = data;
        setManifest(data);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Progressive frame loader & Canvas renderer
  useEffect(() => {
    if (!manifest || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cache = cacheRef.current;
    const inFlight = inFlightRef.current;
    const variant = variantRef.current;
    let disposed = false;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobileRef.current ? 1.5 : 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawnFrameRef.current = -1;
      }
    };

    const drawFrame = (index: number) => {
      const img = findNearestLoaded(cache, index);
      if (!img) return;
      ctx.fillStyle = manifest.backgroundColor || FALLBACK_POSTER_BG;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Full-screen immersive cover on both desktop and mobile
      drawImageFitted(ctx, img, canvas.width, canvas.height, "cover");
      lastDrawnFrameRef.current = index;
    };

    const loadFrame = (index: number) => {
      if (disposed || index < 0 || index >= manifest.frameCount) return;
      if (cache.has(index) || inFlight.has(index)) return;

      inFlight.add(index);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        inFlight.delete(index);
        if (disposed) return;
        cache.set(index, img);
        setLoadedCount(cache.size);
        if (index === targetFrameRef.current || lastDrawnFrameRef.current === -1) {
          drawFrame(targetFrameRef.current);
        }
      };
      img.onerror = () => {
        inFlight.delete(index);
      };
      img.src = buildFrameUrl(manifest, variant, index);
    };

    const prefetchAround = (center: number) => {
      const windowSize = isMobileRef.current ? 12 : 24;
      loadFrame(center);
      for (let d = 1; d <= windowSize; d++) {
        loadFrame(center + d);
        loadFrame(center - d);
      }
    };

    resizeCanvas();
    const ro = new ResizeObserver(() => {
      resizeCanvas();
      drawFrame(targetFrameRef.current);
    });
    ro.observe(canvas);

    // Priority 01: Load first frame and keyframes immediately
    loadFrame(0);
    prefetchAround(0);
    const keyframeStep = Math.max(1, Math.floor(manifest.frameCount / 16));
    let bgCursor = 0;
    const bgTimer = window.setInterval(() => {
      if (disposed) return;
      let loadedInBatch = 0;
      while (bgCursor < manifest.frameCount && loadedInBatch < 4) {
        const idx =
          bgCursor % 2 === 0
            ? Math.min(manifest.frameCount - 1, Math.floor(bgCursor / 2) * keyframeStep)
            : bgCursor;
        if (idx < manifest.frameCount && !cache.has(idx) && !inFlight.has(idx)) {
          loadFrame(idx);
          loadedInBatch++;
        }
        bgCursor++;
      }
      if (cache.size >= manifest.frameCount || bgCursor >= manifest.frameCount + 20) {
        window.clearInterval(bgTimer);
      }
    }, 120);

    // Single authoritative scroll controller: Lenis + GSAP ScrollTrigger
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const rafLenis = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(rafLenis);
    gsap.ticker.lagSmoothing(0);

    let lastStageId = SEQUENCE_STAGES[0]!.id;
    let lastPct = 0;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.35,
      onUpdate: (self) => {
        const p = self.progress;
        const idx = getFrameIndex(p, manifest.frameCount);
        targetFrameRef.current = idx;

        if (idx !== lastDrawnFrameRef.current) {
          drawFrame(idx);
          prefetchAround(idx);
        }

        const nextStage = getSequenceStage(p);
        if (nextStage.id !== lastStageId) {
          lastStageId = nextStage.id;
          setActiveStage(nextStage);
        }

        const pct = Math.round(p * 100);
        if (Math.abs(pct - lastPct) >= 1) {
          lastPct = pct;
          setProgressPct(pct);
        }
      },
    });

    return () => {
      disposed = true;
      window.clearInterval(bgTimer);
      ro.disconnect();
      trigger.kill();
      gsap.ticker.remove(rafLenis);
      lenis.destroy();
    };
  }, [manifest, reducedMotion]);

  const baseUrl = manifest ? getAssetBaseUrl(manifest) : "/animations/pottery";
  const posterBg = manifest?.backgroundColor || FALLBACK_POSTER_BG;
  const loadPct = manifest
    ? Math.min(100, Math.round((loadedCount / manifest.frameCount) * 100))
    : 0;

  if (reducedMotion || loadFailed) {
    return (
      <section
        className="relative flex min-h-[82vh] items-center justify-center px-6 py-24 text-center text-ivory"
        style={{ backgroundColor: posterBg }}
      >
        <div className="max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-gold">
            05 / EARTH TO ELEGANCE
          </p>
          <h1 className="mt-4 font-serif text-5xl font-medium tracking-[0.14em] sm:text-7xl">
            Earth. Art. Elegance.
          </h1>
          <div className="mx-auto mt-8 h-px w-20 bg-gold/70" aria-hidden="true" />
          <p className="mt-6 text-sm leading-relaxed text-ivory/80 sm:text-base">
            Handcrafted pottery for a life beautifully lived.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a href="#craft">
              <Button variant="primary" size="lg">
                Explore Collection
              </Button>
            </a>
          </div>
        </div>
      </section>
    );
  }

  const heightClass = isMobile ? "h-[240vh]" : "h-[460vh]";

  return (
    <section
      ref={sectionRef}
      aria-label="Scroll-controlled pottery formation animation"
      className={`relative w-full ${heightClass}`}
      style={{ backgroundColor: posterBg }}
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden">
        {/* Full-bleed visual stage with extra top clearance for the vase rim */}
        <div
          className="pointer-events-none absolute inset-x-0 -top-2 bottom-8 sm:-top-2 sm:bottom-12"
          aria-hidden="true"
        >
          {/* Immediate first-frame poster behind canvas (prevents black/empty flash) */}
          {manifest && (
            <img
              src={`${baseUrl}/${manifest.posters.first}`}
              alt="Empty stainless steel pottery wheel ready for clay"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          )}

          {/* Live HTML5 Canvas renderer */}
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

          {/* Subtle seamless edge blending so the frame melts into the studio background */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, ${posterBg} 0%, transparent 10%, transparent 92%, ${posterBg} 100%)`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 92% 90% at 50% 48%, transparent 58%, ${posterBg} 100%)`,
            }}
          />
        </div>

        {/* Subtle bottom scrim for crisp ivory editorial typography */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/50 via-black/15 to-transparent"
          aria-hidden="true"
        />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-5 sm:px-10">
          <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-ivory/85">
            {activeStage.label}
          </span>
          <a
            href="#craft"
            className="rounded-full border border-ivory/35 bg-black/25 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
          >
            Skip to Collection
          </a>
        </div>

        {/* Bottom editorial overlay */}
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 px-6 pb-8 sm:flex-row sm:items-end sm:px-10 sm:pb-12">
          <div className="max-w-lg text-[#FFF8E7]">
            <h1 className="font-serif text-3xl font-medium leading-tight tracking-wide sm:text-5xl">
              {activeStage.accentWord && activeStage.heading.includes(activeStage.accentWord) ? (
                <>
                  {activeStage.heading.split(activeStage.accentWord)[0]}
                  <span className="italic" style={{ color: activeStage.accentColor || "#E8B85C" }}>
                    {activeStage.accentWord}
                  </span>
                  {activeStage.heading.split(activeStage.accentWord)[1]}
                </>
              ) : (
                activeStage.heading
              )}
            </h1>
            <p className="mt-2 font-sans text-sm text-[#FFE1B0] sm:text-base">
              {activeStage.tamil}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ivory/80 sm:mt-3 sm:text-sm">
              {activeStage.description}
            </p>
            {activeStage.index === 5 && (
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="#craft">
                  <Button variant="primary" size="md">
                    Explore Collection
                  </Button>
                </a>
                <a href="#palette">
                  <Button
                    variant="outline"
                    size="md"
                    className="border-ivory/50 text-ivory hover:border-gold hover:text-gold"
                  >
                    Discover Our Story
                  </Button>
                </a>
              </div>
            )}
          </div>

          {/* Subtle progress & loading indicator */}
          <div className="flex w-full items-center gap-3 sm:w-48 sm:flex-col sm:items-end sm:gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-ivory/75">
              {loadPct < 15
                ? `Preparing the craft... ${loadPct}%`
                : progressPct === 0
                  ? "Scroll to create"
                  : `${progressPct}%`}
            </span>
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-ivory/25 sm:w-full">
              <div
                className="h-full bg-gold transition-[width] duration-100"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
