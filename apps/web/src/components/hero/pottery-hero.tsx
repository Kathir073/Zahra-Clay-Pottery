"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { POTTERY_STAGES, getActiveStage, type PotteryStage } from "@/animations/pottery-timeline";
import { Button } from "@/components/ui/button";
import { PotteryScene } from "@/three/pottery-scene";

gsap.registerPlugin(ScrollTrigger);

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function PotteryHero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const [activeStage, setActiveStage] = useState<PotteryStage>(POTTERY_STAGES[0]!);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    setIsMobile(mobileQuery.matches);
    setReducedMotion(motionQuery.matches);
    setWebglReady(checkWebGLSupport());

    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mobileQuery.addEventListener("change", onMobileChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      mobileQuery.removeEventListener("change", onMobileChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !webglReady || !sectionRef.current) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const rafCallback = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    let lastStageId = POTTERY_STAGES[0]!.id;
    let lastPct = 0;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;

        const nextStage = getActiveStage(p);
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
      trigger.kill();
      gsap.ticker.remove(rafCallback);
      lenis.destroy();
    };
  }, [reducedMotion, webglReady]);

  if (reducedMotion || !webglReady) {
    return (
      <section className="relative flex min-h-[82vh] items-center justify-center bg-ivory px-6 py-24 text-center">
        <div className="max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-terracotta">
            ZAHRA &mdash; From Earth to Elegance
          </p>
          <h1 className="mt-4 font-serif text-5xl font-medium tracking-[0.14em] text-earth sm:text-7xl">
            Earth. Art. Elegance.
          </h1>
          <div className="mx-auto mt-8 h-px w-20 bg-gold/70" aria-hidden="true" />
          <p className="mt-6 text-sm leading-relaxed text-earth/75 sm:text-base">
            Handcrafted clay pottery shaped by heritage and quiet minimalism.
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

  const heightClass = isMobile ? "h-[260vh]" : "h-[360vh]";

  return (
    <section
      ref={sectionRef}
      aria-label="Scroll-controlled pottery creation"
      className={`relative w-full bg-ivory ${heightClass}`}
    >
      <div className="sticky top-0 flex h-[calc(100vh-4rem)] w-full flex-col justify-between overflow-hidden">
        {/* Live 3D canvas (pointer-events-none so native mobile scroll stays effortless) */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <PotteryScene
            progressRef={progressRef}
            isMobile={isMobile}
            onContextLost={() => setWebglReady(false)}
          />
        </div>

        {/* Top bar: Skip to Collection escape hatch */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-5 sm:px-10">
          <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-earth/60">
            {activeStage.eyebrow}
          </span>
          <a
            href="#craft"
            className="rounded-full border border-earth/20 bg-ivory/85 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-earth/80 transition-colors hover:border-terracotta hover:text-terracotta"
          >
            Skip to Collection
          </a>
        </div>

        {/* Bottom editorial overlay */}
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 px-6 pb-8 sm:flex-row sm:items-end sm:px-10 sm:pb-12">
          <div className="max-w-lg rounded-sm bg-ivory/75 p-5 backdrop-blur-[2px] sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <h1 className="font-serif text-3xl font-medium leading-tight tracking-wide text-earth sm:text-5xl">
              {activeStage.heading}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-earth/75 sm:mt-3 sm:text-sm">
              {activeStage.description}
            </p>
            {activeStage.index === 8 && (
              <div className="mt-5">
                <a href="#craft">
                  <Button variant="primary" size="md">
                    Explore Collection
                  </Button>
                </a>
              </div>
            )}
          </div>

          {/* Subtle scroll progress bar */}
          <div className="flex w-full items-center gap-3 sm:w-44 sm:flex-col sm:items-end sm:gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-earth/60">
              {progressPct === 0 ? "Scroll to throw clay" : `${progressPct}%`}
            </span>
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-sand/70 sm:w-full">
              <div
                className="h-full bg-terracotta transition-[width] duration-100"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
