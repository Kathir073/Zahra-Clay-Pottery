"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, SlidersHorizontal, X } from "lucide-react";
import { useLiveProducts } from "@/hooks/use-live-products";
import { CATEGORIES, type Product, type SortOption } from "@/lib/catalogue";
import { SHOP_COPY } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";
import { ProductQuickView } from "@/components/shop/product-quick-view";

const PRICE_RANGES = [
  { id: "all", label: "All Prices", min: 0, max: Infinity },
  { id: "under-1500", label: "Under ₹1,500", min: 0, max: 1499 },
  { id: "1500-2500", label: "₹1,500 – ₹2,500", min: 1500, max: 2500 },
  { id: "above-2500", label: "Above ₹2,500", min: 2501, max: Infinity },
] as const;

export function ShopCatalogue() {
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];
  const { products: allProducts } = useLiveProducts();

  const [query, setQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState("all");
  const [priceRangeId, setPriceRangeId] = useState("all");
  const [material, setMaterial] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("recommended");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<
    "sort" | "category" | "price" | "material" | "stock"
  >("category");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const MATERIALS = useMemo(
    () => Array.from(new Set(allProducts.map((p) => p.material).filter(Boolean))),
    [allProducts]
  );

  const activeFilterCount =
    (categorySlug !== "all" ? 1 : 0) +
    (priceRangeId !== "all" ? 1 : 0) +
    (material !== "all" ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const resetFilters = () => {
    setCategorySlug("all");
    setPriceRangeId("all");
    setMaterial("all");
    setInStockOnly(false);
    setQuery("");
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const range = PRICE_RANGES.find((r) => r.id === priceRangeId) ?? PRICE_RANGES[0];

    const filtered = allProducts.filter((p) => {
      if (categorySlug !== "all" && p.categorySlug !== categorySlug) return false;
      if (p.priceInr < range.min || p.priceInr > range.max) return false;
      if (material !== "all" && p.material !== material) return false;
      if (inStockOnly && !p.inStock) return false;
      if (!q) return true;
      return (
        p.name.en.toLowerCase().includes(q) ||
        p.name.ta.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => a.priceInr - b.priceInr);
    if (sort === "price-desc") sorted.sort((a, b) => b.priceInr - a.priceInr);
    if (sort === "newest") sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    return sorted;
  }, [allProducts, query, categorySlug, priceRangeId, material, inStockOnly, sort]);

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">Category</h3>
        <div className="mt-3 flex flex-col gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategorySlug(cat.slug)}
              className={`rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
                categorySlug === cat.slug
                  ? "bg-[#14100C] font-semibold text-[#F5EFE6] shadow-sm"
                  : "text-earth/80 hover:bg-[#B66D48]/10 hover:text-earth"
              }`}
            >
              {cat.name[locale]}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-sand/60 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">Price Range</h3>
        <div className="mt-3 flex flex-col gap-1.5">
          {PRICE_RANGES.map((range) => (
            <button
              key={range.id}
              type="button"
              onClick={() => setPriceRangeId(range.id)}
              className={`rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
                priceRangeId === range.id
                  ? "bg-[#14100C] font-semibold text-[#F5EFE6] shadow-sm"
                  : "text-earth/80 hover:bg-[#B66D48]/10 hover:text-earth"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-sand/60 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">Material</h3>
        <div className="mt-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setMaterial("all")}
            className={`rounded-sm px-2.5 py-1.5 text-left text-sm transition-colors ${
              material === "all"
                ? "bg-clay/10 font-medium text-clay"
                : "text-earth/80 hover:bg-limestone/60 hover:text-earth"
            }`}
          >
            All Materials
          </button>
          {MATERIALS.map((mat) => (
            <button
              key={mat}
              type="button"
              onClick={() => setMaterial(mat)}
              className={`rounded-sm px-2.5 py-1.5 text-left text-sm transition-colors ${
                material === mat
                  ? "bg-clay/10 font-medium text-clay"
                  : "text-earth/80 hover:bg-limestone/60 hover:text-earth"
              }`}
            >
              {mat}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-sand/60 pt-6">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-earth">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded-sm border-sand accent-clay"
          />
          In Stock Only
        </label>
      </div>

      {activeFilterCount > 0 && (
        <Button variant="outline" size="sm" onClick={resetFilters} className="w-full">
          Reset Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory py-10 sm:py-14">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center justify-between gap-4 text-xs"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium uppercase tracking-[0.16em] text-earth transition-colors hover:text-clay"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <span className="text-muted">Home / Shop</span>
        </nav>

        {/* Top search & sort toolbar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FF6700]" />
            <input
              id="shop-search"
              name="shop-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="w-full rounded-full border border-[#1A1510]/55 bg-porcelain py-2.5 pl-9 pr-9 text-sm text-[#1A1510] placeholder:text-muted focus:border-[#FF6700] focus:outline-none"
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

          <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex shrink-0 items-center gap-2 rounded-full border border-[#1A1510]/30 bg-white px-3.5 py-2 text-xs font-bold text-[#14100C] shadow-sm transition-colors hover:border-[#FF6700] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF6700]" />
              <span>Sort &amp; Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveFilterTab("category");
                setMobileFiltersOpen(true);
              }}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold shadow-sm transition-colors lg:hidden ${
                categorySlug !== "all"
                  ? "border-[#FF6700] bg-[#FFF2E8] text-[#FF6700]"
                  : "border-[#1A1510]/20 bg-white text-[#14100C]"
              }`}
            >
              {categorySlug === "all"
                ? "Category"
                : CATEGORIES.find((c) => c.slug === categorySlug)?.name[locale]}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveFilterTab("price");
                setMobileFiltersOpen(true);
              }}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold shadow-sm transition-colors lg:hidden ${
                priceRangeId !== "all"
                  ? "border-[#FF6700] bg-[#FFF2E8] text-[#FF6700]"
                  : "border-[#1A1510]/20 bg-white text-[#14100C]"
              }`}
            >
              {priceRangeId === "all"
                ? "Price"
                : PRICE_RANGES.find((r) => r.id === priceRangeId)?.label}
            </button>

            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold shadow-sm transition-colors lg:hidden ${
                inStockOnly
                  ? "border-[#FF6700] bg-[#FFF2E8] text-[#FF6700]"
                  : "border-[#1A1510]/20 bg-white text-[#14100C]"
              }`}
            >
              In Stock
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="hidden rounded-sm border border-[#1A1510]/55 bg-porcelain px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1510] focus:border-[#FF6700] focus:outline-none lg:block"
            >
              <option value="recommended">{copy.sortRecommended}</option>
              <option value="newest">{copy.sortNewest}</option>
              <option value="price-asc">{copy.sortPriceAsc}</option>
              <option value="price-desc">{copy.sortPriceDesc}</option>
            </select>
          </div>
        </div>

        {/* Active filter chips & result count */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="font-medium text-earth">
            {results.length} {results.length === 1 ? "product" : "products"}
          </span>
          {categorySlug !== "all" && (
            <button
              type="button"
              onClick={() => setCategorySlug("all")}
              className="inline-flex items-center gap-1 rounded-sm border border-sand bg-porcelain px-2.5 py-1 text-earth hover:border-clay"
            >
              {CATEGORIES.find((c) => c.slug === categorySlug)?.name[locale]}
              <X className="h-3 w-3" />
            </button>
          )}
          {priceRangeId !== "all" && (
            <button
              type="button"
              onClick={() => setPriceRangeId("all")}
              className="inline-flex items-center gap-1 rounded-sm border border-sand bg-porcelain px-2.5 py-1 text-earth hover:border-clay"
            >
              {PRICE_RANGES.find((r) => r.id === priceRangeId)?.label}
              <X className="h-3 w-3" />
            </button>
          )}
          {material !== "all" && (
            <button
              type="button"
              onClick={() => setMaterial("all")}
              className="inline-flex items-center gap-1 rounded-sm border border-sand bg-porcelain px-2.5 py-1 text-earth hover:border-clay"
            >
              {material}
              <X className="h-3 w-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => setInStockOnly(false)}
              className="inline-flex items-center gap-1 rounded-sm border border-sand bg-porcelain px-2.5 py-1 text-earth hover:border-clay"
            >
              In Stock
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Main layout: Desktop Filter Sidebar + Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="hidden rounded-sm border border-sand/60 bg-porcelain p-5 lg:block">
            {filterPanel}
          </aside>

          <div>
            {results.length === 0 ? (
              <div className="rounded-sm border border-sand/60 bg-porcelain px-6 py-20 text-center">
                <p className="font-serif text-2xl text-earth">{copy.emptySearch}</p>
                <Button variant="outline" size="sm" onClick={resetFilters} className="mt-5">
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
                {results.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    locale={locale}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* Full-screen Flipkart-style split-pane mobile Filters screen */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-white lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          {/* Top header bar */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#1A1510]/12 px-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#14100C] hover:bg-[#F2EFE9]"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.2} />
              </button>
              <h2 className="font-sans text-lg font-extrabold text-[#14100C]">Filters</h2>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#14100C] hover:text-[#FF6700]"
            >
              Clear All Filters
            </button>
          </div>

          {/* Split pane: Left vertical rail + Right live-count options */}
          <div className="flex min-h-0 flex-1">
            {/* Left category tabs rail */}
            <aside className="w-[36%] shrink-0 overflow-y-auto border-r border-[#1A1510]/10 bg-[#F4F3F0]">
              {(
                [
                  { id: "sort", label: "Sort" },
                  { id: "category", label: "Category" },
                  { id: "price", label: "Price" },
                  { id: "material", label: "Material" },
                  { id: "stock", label: "Availability" },
                ] as const
              ).map((t) => {
                const active = activeFilterTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveFilterTab(t.id)}
                    className={`relative flex w-full items-center px-4 py-4 text-left text-sm transition-colors ${
                      active
                        ? "bg-white font-extrabold text-[#FF6700]"
                        : "font-medium text-[#3D362E] hover:bg-white/60"
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute inset-y-0 left-0 w-1 bg-[#FF6700]"
                        aria-hidden="true"
                      />
                    )}
                    {t.label}
                  </button>
                );
              })}
            </aside>

            {/* Right options pane */}
            <div className="flex-1 overflow-y-auto bg-white p-4">
              {activeFilterTab === "sort" && (
                <div className="space-y-1">
                  {(
                    [
                      { id: "recommended", label: copy.sortRecommended },
                      { id: "newest", label: copy.sortNewest },
                      { id: "price-asc", label: copy.sortPriceAsc },
                      { id: "price-desc", label: copy.sortPriceDesc },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSort(opt.id)}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-3 text-left text-sm hover:bg-[#FAF9F7]"
                    >
                      <span
                        className={sort === opt.id ? "font-bold text-[#FF6700]" : "text-[#14100C]"}
                      >
                        {opt.label}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                          sort === opt.id ? "border-[#FF6700]" : "border-[#1A1510]/30"
                        }`}
                      >
                        {sort === opt.id && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF6700]" />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeFilterTab === "category" && (
                <div className="space-y-1">
                  {CATEGORIES.map((cat) => {
                    const checked = categorySlug === cat.slug;
                    const count =
                      cat.slug === "all"
                        ? allProducts.length
                        : allProducts.filter((p) => p.categorySlug === cat.slug).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategorySlug(cat.slug)}
                        className="flex w-full items-center justify-between rounded-lg px-2 py-3 text-left text-sm hover:bg-[#FAF9F7]"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
                              checked
                                ? "border-[#FF6700] bg-[#FF6700] text-white"
                                : "border-[#1A1510]/35"
                            }`}
                          >
                            {checked && <span className="text-[11px] font-bold">✓</span>}
                          </span>
                          <span className={checked ? "font-bold text-[#14100C]" : "text-[#14100C]"}>
                            {cat.name[locale]}
                          </span>
                        </span>
                        <span className="text-xs font-medium tabular-nums text-[#6B655D]">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeFilterTab === "price" && (
                <div className="space-y-1">
                  {PRICE_RANGES.map((range) => {
                    const checked = priceRangeId === range.id;
                    const count = allProducts.filter(
                      (p) => p.priceInr >= range.min && p.priceInr <= range.max
                    ).length;
                    return (
                      <button
                        key={range.id}
                        type="button"
                        onClick={() => setPriceRangeId(range.id)}
                        className="flex w-full items-center justify-between rounded-lg px-2 py-3 text-left text-sm hover:bg-[#FAF9F7]"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
                              checked
                                ? "border-[#FF6700] bg-[#FF6700] text-white"
                                : "border-[#1A1510]/35"
                            }`}
                          >
                            {checked && <span className="text-[11px] font-bold">✓</span>}
                          </span>
                          <span className={checked ? "font-bold text-[#14100C]" : "text-[#14100C]"}>
                            {range.label}
                          </span>
                        </span>
                        <span className="text-xs font-medium tabular-nums text-[#6B655D]">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeFilterTab === "material" && (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setMaterial("all")}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-3 text-left text-sm hover:bg-[#FAF9F7]"
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
                          material === "all"
                            ? "border-[#FF6700] bg-[#FF6700] text-white"
                            : "border-[#1A1510]/35"
                        }`}
                      >
                        {material === "all" && <span className="text-[11px] font-bold">✓</span>}
                      </span>
                      <span className="text-[#14100C]">All Materials</span>
                    </span>
                    <span className="text-xs font-medium tabular-nums text-[#6B655D]">
                      {allProducts.length}
                    </span>
                  </button>
                  {MATERIALS.map((mat) => {
                    const checked = material === mat;
                    const count = allProducts.filter((p) => p.material === mat).length;
                    return (
                      <button
                        key={mat}
                        type="button"
                        onClick={() => setMaterial(mat)}
                        className="flex w-full items-center justify-between rounded-lg px-2 py-3 text-left text-sm hover:bg-[#FAF9F7]"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
                              checked
                                ? "border-[#FF6700] bg-[#FF6700] text-white"
                                : "border-[#1A1510]/35"
                            }`}
                          >
                            {checked && <span className="text-[11px] font-bold">✓</span>}
                          </span>
                          <span className="text-[#14100C]">{mat}</span>
                        </span>
                        <span className="text-xs font-medium tabular-nums text-[#6B655D]">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeFilterTab === "stock" && (
                <button
                  type="button"
                  onClick={() => setInStockOnly((v) => !v)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-3 text-left text-sm hover:bg-[#FAF9F7]"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
                        inStockOnly
                          ? "border-[#FF6700] bg-[#FF6700] text-white"
                          : "border-[#1A1510]/35"
                      }`}
                    >
                      {inStockOnly && <span className="text-[11px] font-bold">✓</span>}
                    </span>
                    <span className="font-medium text-[#14100C]">In Stock Only</span>
                  </span>
                  <span className="text-xs font-medium tabular-nums text-[#6B655D]">
                    {allProducts.filter((p) => p.inStock).length}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom sticky apply bar */}
          <div className="shrink-0 border-t border-[#1A1510]/12 bg-white p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-[#FF6700] font-sans text-sm font-extrabold text-white shadow-md transition-colors hover:bg-[#E05500]"
            >
              See {results.length} {results.length === 1 ? "product" : "products"}
            </button>
          </div>
        </div>
      )}

      <ProductQuickView
        product={quickViewProduct}
        locale={locale}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
