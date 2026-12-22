"use client";

import dynamic from "next/dynamic";

const DynamicPotterySequenceHero = dynamic(
  () => import("@/components/hero/pottery-sequence-hero").then((mod) => mod.PotterySequenceHero),
  {
    ssr: false,
    loading: () => (
      <section className="flex h-[calc(100svh-4rem)] w-full flex-col items-center justify-center bg-[#211B17] px-6 text-center text-ivory">
        <p className="text-xs font-medium uppercase tracking-[0.35em] text-gold">
          Preparing the craft&hellip;
        </p>
        <h1 className="mt-4 font-serif text-5xl font-medium tracking-[0.18em] sm:text-6xl">
          ZAHRA
        </h1>
        <p className="mt-3 font-serif text-lg italic text-ivory/75">Earth. Art. Elegance.</p>
      </section>
    ),
  }
);

export function PotteryHeroLoader() {
  return <DynamicPotterySequenceHero />;
}
