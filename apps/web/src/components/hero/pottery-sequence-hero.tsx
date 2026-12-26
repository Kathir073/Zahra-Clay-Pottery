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

          {/* Initial ZAHRA logo floating above the empty wheel; fades out smoothly on scroll */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[26%] flex justify-center transition-opacity duration-500 sm:top-[12%]"
            style={{ opacity: progressPct < 4 ? 1 : progressPct < 10 ? 1 - (progressPct - 4) / 6 : 0 }}
          >
            <img
              src="/branding/zahra-logo.png"
              alt="ZAHRA Clay Pottery"
              className="w-72 object-contain drop-shadow-[0_12px_28px_rgba(56,39,31,0.22)] sm:w-[540px] lg:w-[640px]"
            />
          </div>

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

        {/* Dynamic stage overlay: vertically centered on sides (desktop), top-anchored clean copy (mobile) */}
        {(() => {
          const isRight = activeStage.index === 2 || activeStage.index === 4;
          const isCenter = activeStage.index === 5;
          const darkAccent =
            activeStage.index === 1
              ? "#A83232"
              : activeStage.index === 2
                ? "#526B39"
                : activeStage.index === 3
                  ? "#782D3C"
                  : activeStage.index === 4
                    ? "#176B87"
                    : "#782D3C";

          const positionClass = isCenter
            ? "sm:items-center sm:text-center sm:mx-auto"
            : isRight
              ? "sm:items-end sm:text-right sm:ml-auto"
              : "sm:items-start sm:text-left sm:mr-auto";

          const sideNote =
            activeStage.index === 1
              ? { title: "Pure River Clay", sub: "From Tamil Nadu soil" }
              : activeStage.index === 2
                ? { title: "100% Natural", sub: "Eco-friendly & toxin-free" }
                : activeStage.index === 3
                  ? { title: "Wheel-Thrown", sub: "Shaped slowly by hand" }
                  : { title: "Timeless Craft", sub: "Traditional village heritage" };

          return (
            <div className="relative z-10 flex w-full flex-1 flex-col justify-between px-5 pb-5 pt-2 sm:justify-center sm:px-12 sm:pb-0 sm:pt-0">
              {/* Opposite-side clay pottery craft emblem on desktop to balance the composition */}
              {!isCenter && (
                <div
                  key={`${activeStage.id}-crest`}
                  className={`animate-hero-stage pointer-events-none hidden sm:flex sm:flex-col sm:items-center sm:gap-2.5 sm:absolute sm:top-1/2 sm:-translate-y-1/2 ${
                    isRight ? "sm:left-14" : "sm:right-14"
                  }`}
                >
                  <div
                    className="flex h-20 w-20 items-center justify-center rounded-full border border-dashed bg-[#FFF8E7]/55 backdrop-blur-[2px]"
                    style={{ borderColor: darkAccent }}
                  >
                    <svg
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ color: darkAccent }}
                    >
                      <path d="M9 3h6" />
                      <path d="M10 3v3l-3 4c-1.5 2-1.5 6 0 8 1.2 1.6 2.8 3 5 3s3.8-1.4 5-3c1.5-2 1.5-6 0-8l-3-4V3" />
                      <path d="M7.5 13c2.5 1 6.5 1 9 0" />
                    </svg>
                  </div>
                  <p
                    className="font-serif text-lg font-semibold tracking-wide"
                    style={{ color: darkAccent }}
                  >
                    {sideNote.title}
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#211D16]/75">
                    {sideNote.sub}
                  </p>
                </div>
              )}

              <div
                key={activeStage.id}
                className={`animate-hero-stage mx-auto flex w-full max-w-xs flex-col items-center text-center sm:mx-0 sm:max-w-sm ${positionClass}`}
              >
                {/* Kolam-inspired decorative motif (no numbers) */}
                <div className="mb-1.5 flex items-center gap-2 sm:mb-2.5 sm:gap-2.5" aria-hidden="true">
                  <span className="h-[1.5px] w-6 sm:w-7" style={{ backgroundColor: darkAccent }} />
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="shrink-0 sm:h-3.5 sm:w-3.5"
                    style={{ color: darkAccent }}
                  >
                    <path
                      d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      fill="currentColor"
                      fillOpacity="0.18"
                    />
                  </svg>
                  <span className="h-[1.5px] w-6 sm:w-7" style={{ backgroundColor: darkAccent }} />
                </div>

                <h1 className="font-serif text-[26px] font-semibold leading-[1.12] tracking-wide text-[#211D16] drop-shadow-[0_2px_10px_rgba(255,248,231,0.95)] sm:text-5xl">
                  {activeStage.accentWord &&
                    activeStage.heading.includes(activeStage.accentWord) ? (
                    <>
                      {activeStage.heading.split(activeStage.accentWord)[0]}
                      <span className="italic" style={{ color: darkAccent }}>
                        {activeStage.accentWord}
                      </span>
                      {activeStage.heading.split(activeStage.accentWord)[1]}
                    </>
                  ) : (
                    activeStage.heading
                  )}
                </h1>

                <p
                  className="mt-1.5 inline-block rounded-full bg-[#FFF8E7]/95 px-3.5 py-0.5 text-xs font-semibold shadow-sm sm:mt-2 sm:rounded-none sm:bg-transparent sm:p-0 sm:text-lg sm:shadow-none sm:drop-shadow-[0_1px_8px_rgba(255,248,231,0.95)]"
                  style={{ color: darkAccent }}
                >
                  {activeStage.tamil}
                </p>

                <p className="mt-1 hidden text-xs font-medium leading-relaxed text-[#211D16]/85 drop-shadow-[0_1px_8px_rgba(255,248,231,0.95)] sm:mt-1.5 sm:block sm:text-sm">
                  {activeStage.description}
                </p>

                {isCenter && (
                  <div className="mt-4 hidden flex-wrap justify-center gap-3 sm:mt-6 sm:flex">
                    <a href="#collection">
                      <Button variant="primary" size="md">
                        Explore Collection
                      </Button>
                    </a>
                    <a href="/shop">
                      <Button
                        variant="outline"
                        size="md"
                        className="border-[#211D16]/50 bg-[#FFF8E7] text-[#211D16] hover:border-[#782D3C] hover:bg-[#782D3C] hover:text-[#FFF8E7]"
                      >
                        Our Story
                      </Button>
                    </a>
                  </div>
                )}
              </div>

              {/* Mobile Stage 5 CTAs + minimal progress bar anchored cleanly at bottom */}
              <div className="flex w-full flex-col items-center gap-3 sm:absolute sm:bottom-6 sm:right-12 sm:w-auto sm:flex-row sm:justify-end">
                {isCenter && (
                  <div className="flex w-full justify-center gap-2.5 sm:hidden">
                    <a href="#collection">
                      <Button variant="primary" size="sm">
                        Explore Collection
                      </Button>
                    </a>
                    <a href="/shop">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-[#211D16]/50 bg-[#FFF8E7]/90 text-[#211D16]"
                      >
                        Our Story
                      </Button>
                    </a>
                  </div>
                )}
                <div className="flex items-center justify-center gap-2.5" />
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
}
