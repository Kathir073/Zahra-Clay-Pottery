"use client";

interface HeroSideArtProps {
  stageIndex: number;
  side: "left" | "right";
}

export function HeroSideArt({ stageIndex, side }: HeroSideArtProps) {
  const posClass = side === "left" ? "sm:left-[6%] lg:left-[8%]" : "sm:right-[6%] lg:right-[8%]";

  return (
    <div
      key={`art-${stageIndex}`}
      className={`animate-hero-stage pointer-events-none hidden sm:flex sm:w-64 sm:flex-col sm:items-center sm:justify-center sm:absolute sm:top-1/2 sm:-translate-y-1/2 lg:w-72 ${posClass}`}
      aria-hidden="true"
    >
      {/* Stage 1: Architectural Tamil Nadu Origin Seal (Kumkum Red) */}
      {stageIndex === 1 && (
        <div className="relative flex h-56 w-56 flex-col items-center justify-center">
          <div className="absolute inset-0 animate-[spin_28s_linear_infinite] rounded-full border border-dashed border-[#A83232]/45" />
          <div className="absolute inset-3 rounded-full border border-[#A83232]/25" />
          <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full bg-[#FFF8E7]/70 px-4 text-center shadow-[0_12px_40px_rgba(168,50,50,0.12)] backdrop-blur-sm">
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A83232]">
              Tamil Nadu
            </span>
            <span className="mt-1 font-serif text-3xl font-semibold italic leading-none text-[#211D16]">
              Pure Clay
            </span>
            <span className="my-2 h-[1px] w-10 bg-[#A83232]/60" />
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#211D16]/75">
              11.12° N · 78.65° E
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#A83232]/85">
              River Soil Origin
            </span>
          </div>
        </div>
      )}

      {/* Stage 2: Editorial Purity Metrics Card (Banana Leaf Green) */}
      {stageIndex === 2 && (
        <div className="w-60 rounded-sm border border-[#526B39]/35 bg-[#FFF8E7]/80 p-5 shadow-[0_16px_44px_rgba(33,29,22,0.10)] backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-[#526B39]/25 pb-2.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#526B39]">
              Pure Promise
            </span>
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#526B39]" />
          </div>
          <div className="mt-4 space-y-3.5">
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-3xl font-semibold text-[#211D16]">100%</span>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#526B39]">
                Natural Clay
              </span>
            </div>
            <div className="h-[1px] w-full bg-[#526B39]/15" />
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-3xl font-semibold text-[#211D16]">0%</span>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#526B39]">
                Chemicals
              </span>
            </div>
            <div className="h-[1px] w-full bg-[#526B39]/15" />
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-3xl font-semibold text-[#211D16]">Eco</span>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#526B39]">
                Earth Safe
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Stage 3: Slow-Spinning Potter's Wheel Dial (Deep Maroon) */}
      {stageIndex === 3 && (
        <div className="relative flex h-60 w-60 items-center justify-center">
          <div className="absolute inset-0 animate-[spin_22s_linear_infinite] rounded-full border border-[#782D3C]/35">
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#782D3C]" />
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#B89A60]" />
          </div>
          <div className="absolute inset-5 animate-[spin_16s_linear_infinite_reverse] rounded-full border border-dashed border-[#782D3C]/40" />
          <div className="absolute inset-10 rounded-full border border-[#B89A60]/50" />
          <div className="relative flex flex-col items-center rounded-full bg-[#FFF8E7]/75 px-5 py-6 text-center shadow-[0_12px_36px_rgba(120,45,60,0.12)] backdrop-blur-sm">
            <span className="font-serif text-2xl font-semibold italic leading-tight text-[#782D3C]">
              Hand-Turned
            </span>
            <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#211D16]/75">
              Slow Wheel Craft
            </span>
          </div>
        </div>
      )}

      {/* Stage 4: Arched Heritage Portrait Medallion (Peacock Blue) */}
      {stageIndex === 4 && (
        <div className="flex flex-col items-center">
          <div className="relative overflow-hidden rounded-t-full border-2 border-[#176B87]/45 bg-[#FFF8E7]/85 p-2 shadow-[0_20px_50px_rgba(23,107,135,0.16)] backdrop-blur-sm">
            <div className="overflow-hidden rounded-t-full border border-[#B89A60]/55">
              <img
                src="/animations/pottery/posters/final.webp"
                alt="Completed handcrafted clay vessel"
                className="h-52 w-40 object-cover object-center"
              />
            </div>
            <div className="bg-[#FFF8E7]/95 px-3 py-2.5 text-center">
              <p className="font-serif text-lg font-semibold leading-none text-[#176B87]">
                Village Heritage
              </p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#211D16]/75">
                Timeless Form
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
