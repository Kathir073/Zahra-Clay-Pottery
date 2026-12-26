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
      {/* Calm champagne editorial band with balanced floating pottery visuals */}
      <section className="relative overflow-x-clip bg-[radial-gradient(ellipse_at_50%_50%,#FAF4EA_0%,#EFE4D4_58%,#E5D4BD_100%)] py-16 sm:py-24">
        {/* Ambient glossy spheres */}
        <div
          className="pointer-events-none absolute left-[20%] top-10 hidden h-8 w-8 animate-pulse rounded-full shadow-[0_10px_22px_rgba(140,72,18,0.28)] lg:block"
          style={{
            background:
              "radial-gradient(circle at 30% 28%, #FFF6D6 0%, #F5BA4B 30%, #C86E18 68%, #6E3209 100%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-10 right-[20%] hidden h-9 w-9 animate-pulse rounded-full shadow-[0_12px_24px_rgba(33,29,22,0.20)] lg:block"
          style={{
            background:
              "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E3E3E5 25%, #96979A 60%, #4A4B4E 88%, #C4C4C6 100%)",
          }}
          aria-hidden="true"
        />

        <Container className="relative z-10 flex items-center justify-center gap-8 lg:justify-between lg:gap-10">
          {/* Left floating terracotta cookware medallion (desktop) */}
          <div className="hidden shrink-0 flex-col items-center lg:flex">
            <div className="overflow-hidden rounded-t-full border-[3px] border-white bg-[#FAF7F2] p-1.5 shadow-[0_24px_54px_rgba(58,36,18,0.20)] transition-transform duration-700 hover:-translate-y-2">
              <img
                src="/branding/heritage-pot.jpg"
                alt="Handcrafted terracotta cookware"
                className="h-52 w-40 rounded-t-full object-cover object-center"
              />
            </div>
          </div>

          {/* Center headline & CTA */}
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

          {/* Right spinning realistic potter's wheel medallion (desktop) */}
          <div className="hidden shrink-0 flex-col items-center lg:flex">
            <div className="relative h-48 w-48 overflow-hidden rounded-full border-[3px] border-white bg-[#211D16] p-1 shadow-[0_24px_54px_rgba(58,36,18,0.22)]">
              <div className="h-full w-full overflow-hidden rounded-full border border-[#B89A60]/70">
                <img
                  src="/branding/manual-wheel.jpg"
                  alt="Traditional Tamil Nadu manual potter's wheel"
                  className="h-full w-full animate-[spin_18s_linear_infinite] scale-[1.35] object-cover object-[50%_62%]"
                />
              </div>
            </div>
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
