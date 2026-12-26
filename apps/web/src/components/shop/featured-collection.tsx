"use client";

import { useState } from "react";
import Link from "next/link";
import { DEV_PRODUCTS, type Product } from "@/lib/catalogue";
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

  const featuredProducts = DEV_PRODUCTS.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      {/* Calm champagne editorial band with floating clay balls, small pots & stars in space */}
      <section className="relative overflow-x-clip bg-[radial-gradient(ellipse_at_50%_50%,#FAF4EA_0%,#EFE4D4_58%,#E5D4BD_100%)] py-20 sm:py-28">
        {/* Left floating amber clay ball */}
        <div
          className="animate-float-slow pointer-events-none absolute left-[6%] top-12 h-11 w-11 rounded-full shadow-[0_14px_28px_rgba(140,72,18,0.28)] sm:left-[10%] sm:h-16 sm:w-16"
          style={{
            background:
              "radial-gradient(circle at 30% 28%, #FFF6D6 0%, #F5BA4B 28%, #C86E18 68%, #6E3209 100%)",
          }}
          aria-hidden="true"
        />

        {/* Left floating terracotta clay sphere */}
        <div
          className="animate-float-drift pointer-events-none absolute bottom-12 left-[16%] h-7 w-7 rounded-full shadow-[0_10px_20px_rgba(94,47,26,0.26)] sm:h-10 sm:w-10"
          style={{
            background:
              "radial-gradient(circle at 32% 28%, #F0B693 0%, #B66D48 40%, #5E2F1A 95%)",
          }}
          aria-hidden="true"
        />

        {/* Left floating small clay pot silhouette */}
        <svg
          viewBox="0 0 64 64"
          className="animate-float-drift pointer-events-none absolute left-[22%] top-[28%] hidden h-12 w-12 text-[#794823]/70 sm:block"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M23 12h18a2 2 0 0 1 0 4h-2v6l6 8c4 5 4 14 0 19-3 4-7 6-13 6s-10-2-13-6c-4-5-4-14 0-19l6-8v-6h-2a2 2 0 0 1 0-4Z" />
          <path d="M18 35c7 3 21 3 28 0" stroke="#FAF4EA" strokeWidth="1.8" fill="none" />
        </svg>

        {/* Sparkling 4-point gold stars */}
        <svg
          viewBox="0 0 24 24"
          className="animate-pulse pointer-events-none absolute left-[14%] top-[48%] h-5 w-5 text-[#B89A60] sm:h-6 sm:w-6"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="animate-pulse pointer-events-none absolute right-[15%] top-[26%] h-4 w-4 text-[#794823] sm:h-6 sm:w-6"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="animate-pulse pointer-events-none absolute bottom-16 right-[26%] hidden h-4 w-4 text-[#E8B85C] sm:block"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
        </svg>

        {/* Right floating chrome metallic sphere */}
        <div
          className="animate-float-drift pointer-events-none absolute right-[7%] top-14 h-10 w-10 rounded-full shadow-[0_14px_28px_rgba(33,29,22,0.22)] sm:right-[10%] sm:h-16 sm:w-16"
          style={{
            background:
              "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E5E5E7 24%, #9A9B9E 58%, #4F5053 84%, #C8C8CA 100%)",
          }}
          aria-hidden="true"
        />

        {/* Right floating amber clay ball */}
        <div
          className="animate-float-slow pointer-events-none absolute bottom-10 right-[14%] h-8 w-8 rounded-full shadow-[0_12px_24px_rgba(140,72,18,0.28)] sm:h-12 sm:w-12"
          style={{
            background:
              "radial-gradient(circle at 30% 28%, #FFF4CC 0%, #EFA733 32%, #B55B10 72%, #5C2805 100%)",
          }}
          aria-hidden="true"
        />

        {/* Right floating small terracotta pot silhouette */}
        <svg
          viewBox="0 0 64 64"
          className="animate-float-slow pointer-events-none absolute bottom-[34%] right-[22%] hidden h-11 w-11 text-[#B66D48]/75 sm:block"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M24 14h16a2 2 0 0 1 0 4h-1v4l8 11c3 5 3 13-1 18-3 4-8 5-14 5s-11-1-14-5c-4-5-4-13-1-18l8-11v-4h-1a2 2 0 0 1 0-4Z" />
          <path d="M19 38c8 3 18 3 26 0" stroke="#FAF4EA" strokeWidth="1.8" fill="none" />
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
