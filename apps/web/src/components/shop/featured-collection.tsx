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
      {/* Seamless dark cinematic → warm ivory editorial transition */}
      <section className="relative bg-gradient-to-b from-cinematic via-[#6e5c4a] to-ivory py-24 sm:py-28">
        <Container className="flex flex-col items-center text-center">
          <p className="text-xs font-medium uppercase tracking-[0.32em] text-ivory/85">
            {copy.transitionEyebrow}
          </p>
          <h2 className="mt-4 max-w-2xl font-serif text-4xl font-medium leading-tight text-earth sm:text-5xl">
            {copy.transitionHeading}
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-earth/80 sm:text-base">
            {copy.transitionBody}
          </p>
          <Link href="/shop" className="mt-8">
            <Button variant="primary" size="lg">
              {copy.exploreCta}
            </Button>
          </Link>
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
