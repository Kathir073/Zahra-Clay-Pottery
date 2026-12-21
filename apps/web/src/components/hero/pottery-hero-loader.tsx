"use client";

import dynamic from "next/dynamic";

const DynamicPotteryHero = dynamic(
  () => import("@/components/hero/pottery-hero").then((mod) => mod.PotteryHero),
  {
    ssr: false,
    loading: () => (
      <section className="flex h-[calc(100vh-4rem)] w-full flex-col items-center justify-center bg-ivory px-6 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.35em] text-terracotta">
          Preparing Studio
        </p>
        <h1 className="mt-4 font-serif text-5xl font-medium tracking-[0.18em] text-earth sm:text-6xl">
          ZAHRA
        </h1>
        <p className="mt-3 font-serif text-lg italic text-earth/75">Earth. Art. Elegance.</p>
      </section>
    ),
  }
);

export function PotteryHeroLoader() {
  return <DynamicPotteryHero />;
}
