"use client";

import { useState } from "react";
import Link from "next/link";
import { useLiveProducts } from "@/hooks/use-live-products";
import { type Product } from "@/lib/catalogue";
import { SHOP_COPY } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductCard } from "@/components/shop/product-card";
import { ProductQuickView } from "@/components/shop/product-quick-view";
import { Button } from "@/components/ui/button";

export function FeaturedCollection() {
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const { products: liveProducts } = useLiveProducts();
  const featuredList = liveProducts.filter((p) => p.featured);
  const featuredProducts = (featuredList.length > 0 ? featuredList : liveProducts).slice(0, 4);

  return (
    <>
      {/* Calm champagne editorial band with floating 3D-shaded clay pots, clay balls & stars */}
      <section className="relative overflow-x-clip bg-[radial-gradient(ellipse_at_50%_50%,#FAF4EA_0%,#EFE4D4_58%,#E5D4BD_100%)] py-20 sm:py-28">
        {/* Shared 3D clay gradients */}
        <svg className="sr-only" aria-hidden="true">
          <defs>
            <linearGradient id="clay3dTerracotta" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6E3319" />
              <stop offset="32%" stopColor="#D68658" />
              <stop offset="55%" stopColor="#B86439" />
              <stop offset="88%" stopColor="#5E2912" />
              <stop offset="100%" stopColor="#3B180A" />
            </linearGradient>
            <linearGradient id="clay3dHoney" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6B421A" />
              <stop offset="30%" stopColor="#E6B274" />
              <stop offset="58%" stopColor="#C18242" />
              <stop offset="92%" stopColor="#4F2E10" />
            </linearGradient>
            <linearGradient id="clay3dEspresso" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#301D14" />
              <stop offset="30%" stopColor="#8F5C3F" />
              <stop offset="60%" stopColor="#613B26" />
              <stop offset="100%" stopColor="#26150D" />
            </linearGradient>
          </defs>
        </svg>

        {/* 1. Top-left 3D Tall Amphora Vase with handles */}
        <svg
          viewBox="0 0 80 100"
          className="animate-float-slow pointer-events-none absolute left-[4%] top-8 h-16 w-14 drop-shadow-[0_14px_18px_rgba(58,28,12,0.28)] sm:left-[7%] sm:top-10 sm:h-24 sm:w-20"
          aria-hidden="true"
        >
          <path
            d="M26 24c-10 2-12 18-4 26M54 24c10 2 12 18 4 26"
            fill="none"
            stroke="#8C4A27"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M30 14h20l-2 14c12 10 14 34 4 48-4 6-8 10-12 10s-8-4-12-10c-10-14-8-38 4-48L30 14Z"
            fill="url(#clay3dTerracotta)"
          />
          <ellipse cx="40" cy="14" rx="11" ry="3.2" fill="#4A210F" />
          <path
            d="M27 52c8 3 18 3 26 0"
            stroke="#F4D3A1"
            strokeWidth="1.6"
            fill="none"
            opacity="0.6"
          />
          <ellipse cx="33" cy="40" rx="2.5" ry="9" fill="#FFFFFF" opacity="0.22" />
        </svg>

        {/* 2. Left-mid 3D Round Matka Water Pot */}
        <svg
          viewBox="0 0 80 80"
          className="animate-float-drift pointer-events-none absolute left-[17%] top-[44%] hidden h-16 w-16 drop-shadow-[0_14px_18px_rgba(58,28,12,0.26)] lg:block"
          aria-hidden="true"
        >
          <ellipse cx="40" cy="48" rx="26" ry="22" fill="url(#clay3dHoney)" />
          <path d="M28 19h24l-2 10H30l-2-10Z" fill="url(#clay3dHoney)" />
          <ellipse cx="40" cy="19" rx="13" ry="3.5" fill="#4F2E10" />
          <path
            d="M19 42c12 5 30 5 42 0"
            stroke="#FAF4EA"
            strokeWidth="1.4"
            fill="none"
            opacity="0.55"
          />
          <ellipse cx="29" cy="42" rx="4" ry="8" fill="#FFFFFF" opacity="0.24" />
        </svg>

        {/* 3. Bottom-left 3D Clay Cooking Handi / Bowl */}
        <svg
          viewBox="0 0 90 60"
          className="animate-float-slow pointer-events-none absolute bottom-10 left-[8%] h-10 w-16 drop-shadow-[0_12px_16px_rgba(58,28,12,0.26)] sm:left-[12%] sm:h-14 sm:w-20"
          aria-hidden="true"
        >
          <path d="M12 22c0 22 14 30 33 30s33-8 33-30H12Z" fill="url(#clay3dEspresso)" />
          <ellipse
            cx="45"
            cy="22"
            rx="33"
            ry="6.5"
            fill="#2A170E"
            stroke="#B66D48"
            strokeWidth="2"
          />
          <ellipse cx="28" cy="34" rx="5" ry="3" fill="#FFFFFF" opacity="0.18" />
        </svg>

        {/* 4. Top-right 3D Fluted Cylinder Planter */}
        <svg
          viewBox="0 0 70 80"
          className="animate-float-drift pointer-events-none absolute right-[6%] top-9 h-14 w-12 drop-shadow-[0_14px_18px_rgba(58,28,12,0.25)] sm:right-[9%] sm:top-12 sm:h-20 sm:w-18"
          aria-hidden="true"
        >
          <path d="M14 20h42l-5 48c-1 4-8 6-16 6s-15-2-16-6L14 20Z" fill="url(#clay3dHoney)" />
          <ellipse cx="35" cy="20" rx="21" ry="4.5" fill="#593515" />
          <g stroke="#593515" strokeWidth="1.2" opacity="0.35">
            <line x1="23" y1="26" x2="25" y2="68" />
            <line x1="35" y1="26" x2="35" y2="70" />
            <line x1="47" y1="26" x2="45" y2="68" />
          </g>
          <ellipse cx="22" cy="38" rx="2.5" ry="11" fill="#FFFFFF" opacity="0.22" />
        </svg>

        {/* 5. Right-mid 3D Ceremonial Kumbam / Narrow-Neck Pitcher */}
        <svg
          viewBox="0 0 80 100"
          className="animate-float-slow pointer-events-none absolute right-[18%] top-[36%] hidden h-20 w-16 drop-shadow-[0_14px_18px_rgba(58,28,12,0.28)] lg:block"
          aria-hidden="true"
        >
          <path
            d="M33 14h14l-1 18c13 8 18 28 8 46-4 7-9 10-14 10s-10-3-14-10c-10-18-5-38 8-46l-1-18Z"
            fill="url(#clay3dEspresso)"
          />
          <ellipse cx="40" cy="14" rx="8" ry="2.6" fill="#1F120C" />
          <path
            d="M22 54c10 4 26 4 36 0"
            stroke="#E8B85C"
            strokeWidth="1.6"
            fill="none"
            opacity="0.7"
          />
          <ellipse cx="30" cy="48" rx="3" ry="10" fill="#FFFFFF" opacity="0.2" />
        </svg>

        {/* 6. Bottom-right 3D Gourd Bottle Vase */}
        <svg
          viewBox="0 0 70 90"
          className="animate-float-drift pointer-events-none absolute bottom-10 right-[8%] h-14 w-12 drop-shadow-[0_14px_18px_rgba(58,28,12,0.26)] sm:right-[11%] sm:h-20 sm:w-16"
          aria-hidden="true"
        >
          <path
            d="M30 12h10l1 16c9 10 17 24 14 38-2 10-10 16-20 16s-18-6-20-16c-3-14 5-28 14-38l1-16Z"
            fill="url(#clay3dTerracotta)"
          />
          <ellipse cx="35" cy="12" rx="6" ry="2.2" fill="#4A210F" />
          <ellipse cx="26" cy="54" rx="3.2" ry="9" fill="#FFFFFF" opacity="0.24" />
        </svg>

        {/* Floating glossy clay balls & chrome accent */}
        <div
          className="animate-float-slow pointer-events-none absolute left-[24%] top-12 hidden h-7 w-7 rounded-full shadow-[0_10px_20px_rgba(140,72,18,0.26)] sm:block"
          style={{
            background:
              "radial-gradient(circle at 30% 28%, #FFF6D6 0%, #F5BA4B 30%, #C86E18 70%, #6E3209 100%)",
          }}
          aria-hidden="true"
        />
        <div
          className="animate-float-drift pointer-events-none absolute bottom-14 right-[24%] hidden h-8 w-8 rounded-full shadow-[0_10px_22px_rgba(33,29,22,0.20)] sm:block"
          style={{
            background:
              "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E5E5E7 24%, #9A9B9E 58%, #4F5053 84%, #C8C8CA 100%)",
          }}
          aria-hidden="true"
        />

        {/* Sparkling 4-point gold stars */}
        <svg
          viewBox="0 0 24 24"
          className="animate-pulse pointer-events-none absolute left-[13%] top-[34%] h-4 w-4 text-[#B89A60] sm:h-5 sm:w-5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="animate-pulse pointer-events-none absolute right-[15%] top-[24%] h-4 w-4 text-[#794823] sm:h-5 sm:w-5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="animate-pulse pointer-events-none absolute bottom-20 left-[28%] hidden h-4 w-4 text-[#E8B85C] sm:block"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
        </svg>

        <Container className="relative z-10 flex flex-col items-center text-center">
          <div className="flex max-w-2xl flex-col items-center text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#794823]">
              Handcrafted in Tamil Nadu
            </p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-wide text-[#211D16] sm:text-6xl">
              A Touch of <span className="italic text-[#794823]">Tradition</span> in Every Home.
            </h2>
            <div className="my-4 h-[1.5px] w-16 bg-gradient-to-r from-[#D2BCA3] via-[#B89A60] to-[#794823]" />
            <p className="max-w-md text-sm leading-relaxed text-[#5C4E42] sm:text-base">
              Discover the beauty of clay. Find something special for your home.
            </p>
            <Link href="/shop" className="mt-7">
              <Button variant="primary" size="lg" className="shadow-md">
                Shop Now
              </Button>
            </Link>
          </div>
        </Container>
      </section>

      {/* Clean curated homepage showcase (no search/filters/categories clutter) */}
      <section id="collection" className="bg-ivory py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow={copy.collectionEyebrow}
            title={copy.collectionHeading}
            description={copy.collectionBody}
          />

          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link href="/shop">
              <Button variant="secondary" size="lg">
                {copy.viewAll}
              </Button>
            </Link>
          </div>
        </Container>
      </section>

      <ProductQuickView
        product={quickViewProduct}
        locale={locale}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
