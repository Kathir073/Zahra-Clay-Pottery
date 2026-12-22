"use client";

import dynamic from "next/dynamic";
import { ZahraLogoLoader } from "@/components/ui/zahra-logo-loader";

const DynamicPotterySequenceHero = dynamic(
  () => import("@/components/hero/pottery-sequence-hero").then((mod) => mod.PotterySequenceHero),
  {
    ssr: false,
    loading: () => (
      <section className="flex h-[calc(100svh-4rem)] w-full items-center justify-center bg-cinematic px-6 text-center">
        <ZahraLogoLoader size="lg" tone="dark" label="Preparing the craft…" />
      </section>
    ),
  }
);

export function PotteryHeroLoader() {
  return <DynamicPotterySequenceHero />;
}
