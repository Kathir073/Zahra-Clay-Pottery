"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  Hotel,
  Palette,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { SHOP_COPY } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";
import { Container } from "@/components/ui/container";

const TRADE_PARTNERS = [
  { label: "Hotels & Resorts", icon: Hotel, color: "#FF6700" },
  { label: "Restaurants & Cafes", icon: UtensilsCrossed, color: "#0A9E90" },
  { label: "Retail & Boutiques", icon: Store, color: "#8D3CD9" },
  { label: "Interior Designers", icon: Palette, color: "#FF1493" },
  { label: "Weddings & Gifting", icon: Gift, color: "#C87D00" },
];

export function WholesaleBanner() {
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];

  return (
    <section
      id="wholesale"
      className="relative overflow-hidden bg-[linear-gradient(135deg,#D8FF8A_0%,#FFE3B3_46%,#A8FFF0_100%)] py-16 sm:py-24"
    >
      {/* Ambient vibrant mesh glow orbs behind floating glass card */}
      <div
        className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#BFFF00]/65 blur-[100px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#00F5D4]/65 blur-[105px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF6700]/25 blur-[110px]"
        aria-hidden="true"
      />

      <Container className="relative z-10">
        <div className="grid items-center gap-8 rounded-[2rem] border border-white/85 bg-white/75 p-7 shadow-[0_28px_72px_rgba(20,16,12,0.12)] backdrop-blur-2xl sm:p-10 lg:grid-cols-[1.2fr_0.9fr] lg:gap-12 lg:p-12">
          {/* Left editorial CTA column */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#14100C] px-3.5 py-1 font-sans text-[10px] font-extrabold uppercase tracking-[0.26em] text-[#BFFF00] shadow-sm">
              {copy.wholesaleEyebrow}
            </span>
            <h2 className="mt-4 font-serif text-4xl font-bold leading-[1.08] text-[#14100C] sm:text-5xl">
              Craftsmanship, <span className="italic text-[#FF6700]">at scale.</span>
            </h2>
            <p className="mt-4 max-w-xl font-sans text-sm font-medium leading-relaxed text-[#14100C]/75 sm:text-base">
              {copy.wholesaleBody}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-[#14100C]/85">
              {["Custom Sizing & Finishes", "Custom Trade Pricing", "Pan-India Delivery"].map(
                (perk) => (
                  <span key={perk} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0A9E90]" strokeWidth={2.4} />
                    {perk}
                  </span>
                )
              )}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/wholesale"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#14100C] px-7 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#FF6700]"
              >
                <span>{copy.wholesaleCta}</span>
                <ArrowRight className="h-4 w-4 text-[#BFFF00]" strokeWidth={2.4} />
              </Link>
              <Link
                href="/wholesale#quote-form"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[#14100C]/20 bg-white/90 px-7 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-[#14100C] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#14100C] hover:bg-white"
              >
                {copy.wholesaleQuoteCta}
              </Link>
            </div>
          </div>

          {/* Right interactive partner chips bento */}
          <div className="flex flex-wrap gap-2.5 lg:justify-end">
            {TRADE_PARTNERS.map(({ label, icon: Icon, color }) => (
              <Link
                key={label}
                href="/wholesale"
                className="group inline-flex items-center gap-2.5 rounded-2xl border border-[#14100C]/[0.08] bg-white/90 px-4 py-3 font-sans text-xs font-extrabold text-[#14100C] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#14100C]/25 hover:bg-white hover:shadow-md sm:text-sm"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: `${color}1A`, color }}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
