"use client";

interface HeroSideArtProps {
  stageIndex: number;
}

export function HeroSideArt({ stageIndex }: HeroSideArtProps) {
  return (
    <div
      key={`art-${stageIndex}`}
      className="animate-hero-stage pointer-events-none hidden sm:flex sm:w-64 sm:shrink-0 sm:flex-col sm:items-center sm:justify-center lg:w-72"
      aria-hidden="true"
    >
      {/* Stage 1: Pure Clay Card over soft animated clay-ripple & terracotta vessel backdrop */}
      {stageIndex === 1 && (
        <div className="relative flex w-60 items-center justify-center">
          <div className="absolute -inset-4 animate-pulse rounded-full bg-[#A83232]/10 blur-2xl" />
          <div className="relative w-full overflow-hidden rounded-sm border border-[#A83232]/30 bg-gradient-to-br from-[#FFF8E7]/90 via-[#F8E7CE]/80 to-[#E5C5A3]/60 p-5 text-center shadow-[0_16px_44px_rgba(120,45,60,0.14)] backdrop-blur-md">
            <svg
              viewBox="0 0 120 120"
              className="pointer-events-none absolute -bottom-2 right-1 h-24 w-24 opacity-[0.14]"
              fill="none"
              stroke="#A83232"
              strokeWidth="1.5"
            >
              <path d="M46 18h28M50 18v14l-14 18c-7 10-7 28 0 38 6 9 14 14 24 14s18-5 24-14c7-10 7-28 0-38L70 32V18" />
              <path d="M36 62c14 6 34 6 48 0" />
              <path d="M39 74c12 4 30 4 42 0" />
            </svg>
            <p className="relative text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A83232]">
              Tamil Nadu
            </p>
            <p className="relative mt-1.5 font-serif text-4xl font-semibold italic leading-none text-[#211D16]">
              Pure Clay
            </p>
            <div className="relative mx-auto my-3 h-[1.5px] w-12 bg-[#A83232]/60" />
            <p className="relative text-xs font-medium text-[#211D16]/85">River Soil Origin</p>
            <p className="relative mt-1 whitespace-nowrap font-mono text-[10px] tracking-[0.14em] text-[#A83232]/85">
              11.12° N · 78.65° E
            </p>
          </div>
        </div>
      )}

      {/* Stage 2: Colourful Pure Promise Card (Terracotta · Kumkum · Banana Leaf) */}
      {stageIndex === 2 && (
        <div className="w-60 overflow-hidden rounded-sm border border-[#526B39]/30 bg-gradient-to-br from-[#FFF8E7]/95 via-[#F7EFE0]/90 to-[#E5EFE0]/85 shadow-[0_16px_44px_rgba(33,29,22,0.12)] backdrop-blur-md">
          <div className="h-1 w-full bg-gradient-to-r from-[#E58B4B] via-[#E8B85C] to-[#526B39]" />
          <div className="p-5">
            <div className="flex items-center justify-between border-b border-[#526B39]/20 pb-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#526B39]">
                Pure Promise
              </span>
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#526B39]" />
            </div>
            <div className="mt-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="font-serif text-3xl font-semibold text-[#B65C2A]">100%</span>
                <span className="rounded-full bg-[#E58B4B]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9A471A]">
                  Natural Clay
                </span>
              </div>
              <div className="h-[1px] w-full bg-[#B89A60]/25" />
              <div className="flex items-center justify-between">
                <span className="font-serif text-3xl font-semibold text-[#A83232]">0%</span>
                <span className="rounded-full bg-[#A83232]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A83232]">
                  Chemicals
                </span>
              </div>
              <div className="h-[1px] w-full bg-[#B89A60]/25" />
              <div className="flex items-center justify-between">
                <span className="font-serif text-3xl font-semibold text-[#526B39]">Eco</span>
                <span className="rounded-full bg-[#526B39]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3F552A]">
                  Earth Safe
                </span>
              </div>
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
