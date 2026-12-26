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
      <section className="relative bg-gradient-to-b from-cinematic via-[#4e3d2f] to-ivory py-24 sm:py-32">
        <Container className="flex flex-col items-center text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[#E8B85C]">
            THE ZAHRA COLLECTION
          </p>
          <h2 className="mt-4 max-w-3xl font-serif text-5xl font-bold leading-[1.08] tracking-wide text-[#FFF8E7] [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] sm:text-6xl">
            A Touch of <span className="italic text-[#E8B85C]">Tradition</span> in Every{" "}
            <span className="italic text-[#FFE1B0]">Home</span>.
          </h2>
          <p className="mt-5 inline-block rounded-full border border-[#E8B85C]/45 bg-[#211D16]/45 px-5 py-1.5 text-base font-semibold tracking-wide text-[#FFE1B0] backdrop-blur-sm">
            மண்ணின் அழகு, உங்கள் இல்லத்தில்
          </p>
          <p className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-[#FFF8E7]/90 sm:text-base">
            Discover the beauty of clay. Find something special for your home.
          </p>
          <Link href="/shop" className="mt-8">
            <Button variant="primary" size="lg" className="shadow-lg">
              Shop Now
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
