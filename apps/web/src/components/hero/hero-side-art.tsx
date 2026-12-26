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

      {/* Stage 3: Authentic Rotating Manual Potter's Wheel (Deep Maroon & Terracotta) */}
      {stageIndex === 3 && (
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex h-48 w-48 items-center justify-center">
            <svg
              viewBox="0 0 200 200"
              className="h-full w-full animate-[spin_10s_linear_infinite] drop-shadow-[0_10px_24px_rgba(120,45,60,0.18)]"
            >
              {/* Outer wooden/terracotta rim */}
              <circle cx="100" cy="100" r="88" fill="#F5E5CF" stroke="#782D3C" strokeWidth="8" />
              <circle cx="100" cy="100" r="78" fill="none" stroke="#B89A60" strokeWidth="2" />
              {/* 6 hand-carved wooden spokes */}
              <g stroke="#794823" strokeWidth="7" strokeLinecap="round">
                <line x1="100" y1="22" x2="100" y2="178" />
                <line x1="32" y1="61" x2="168" y2="139" />
                <line x1="168" y1="61" x2="32" y2="139" />
              </g>
              {/* Inner ring + center terracotta clay hub */}
              <circle cx="100" cy="100" r="30" fill="#B65C2A" stroke="#782D3C" strokeWidth="4" />
              <circle cx="100" cy="100" r="14" fill="#E8B85C" stroke="#FFF8E7" strokeWidth="2" />
              {/* Small rotational marker dot on rim */}
              <circle cx="100" cy="12" r="4" fill="#FFF8E7" />
            </svg>
          </div>
          <div className="text-center">
            <p className="font-serif text-2xl font-semibold italic leading-none text-[#782D3C]">
              Hand-Turned
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#211D16]/75">
              Traditional Wheel Craft
            </p>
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
