"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import {
  CATEGORIES,
  DEV_PRODUCTS,
  filterAndSortProducts,
  type Product,
  type SortOption,
} from "@/lib/catalogue";
import { SHOP_COPY } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { CategoryNavigation } from "@/components/shop/category-navigation";
import { ProductCard } from "@/components/shop/product-card";
import { ProductQuickView } from "@/components/shop/product-quick-view";
import { Button } from "@/components/ui/button";

export function FeaturedCollection() {
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];

  const [categorySlug, setCategorySlug] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [sort, setSort] = useState<SortOption>("recommended");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const visibleProducts = useMemo(
    () => filterAndSortProducts(DEV_PRODUCTS, categorySlug, query, sort),
    [categorySlug, query, sort]
  );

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
          <a href="#collection" className="mt-8">
            <Button variant="primary" size="lg">
              {copy.exploreCta}
            </Button>
          </a>
        </Container>
      </section>

      {/* Main collection section */}
      <section id="collection" className="bg-ivory py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow={copy.collectionEyebrow}
            title={copy.collectionHeading}
            description={copy.collectionBody}
          />

          <p className="mt-4 text-center text-[11px] uppercase tracking-[0.18em] text-muted">
            {copy.devNotice}
          </p>

          {/* Controls: Search + Sort */}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="w-full rounded-sm border border-sand bg-porcelain py-2.5 pl-9 pr-9 text-sm text-earth placeholder:text-muted/80 focus:border-clay focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-earth"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-sm border border-sand bg-porcelain px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-earth focus:border-clay focus:outline-none"
            >
              <option value="recommended">{copy.sortRecommended}</option>
              <option value="newest">{copy.sortNewest}</option>
              <option value="price-asc">{copy.sortPriceAsc}</option>
              <option value="price-desc">{copy.sortPriceDesc}</option>
            </select>
          </div>

          <div className="mt-6">
            <CategoryNavigation
              categories={CATEGORIES}
              activeSlug={categorySlug}
              locale={locale}
              onSelect={setCategorySlug}
            />
          </div>

          {visibleProducts.length === 0 ? (
            <div className="mt-14 rounded-sm border border-sand/60 bg-porcelain px-6 py-16 text-center">
              <p className="font-serif text-2xl text-earth">{copy.emptySearch}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCategorySlug("all");
                  setQuery("");
                }}
                className="mt-5"
              >
                {CATEGORIES[0]!.name[locale]}
              </Button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  locale={locale}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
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
