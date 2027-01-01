"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, SlidersHorizontal, X } from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";
import { CATEGORIES, DEV_PRODUCTS, type Product, type SortOption } from "@/lib/catalogue";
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

interface ApiProduct {
  id: string | number;
  sku: string;
  slug?: string;
  name_en: string;
  name_ta?: string;
  description_en?: string;
  category: string;
  material?: string;
  dimensions?: string;
  price_inr: number;
  compare_at_price_inr?: number | null;
  stock_qty: number;
  image_url?: string;
  is_new?: boolean;
  is_featured?: boolean;
}

function mapApiProduct(p: ApiProduct): Product {
  const idStr = String(p.id);
  const price = Number(p.price_inr) || 0;
  const compareAt =
    p.compare_at_price_inr && Number(p.compare_at_price_inr) > price
      ? Number(p.compare_at_price_inr)
      : undefined;
  const label = p.dimensions ? `${p.material || "Natural Clay"} / ${p.dimensions}` : "Standard";
  return {
    id: idStr,
    sku: p.sku || `ZAH-${idStr}`,
    slug: p.slug || idStr,
    name: { en: p.name_en, ta: p.name_ta || p.name_en },
    description: { en: p.description_en || "", ta: p.description_en || "" },
    categorySlug: p.category || "decorative-vases",
    material: p.material || "Natural Clay",
    dimensions: p.dimensions || "Standard",
    priceInr: price,
    compareAtPriceInr: compareAt,
    inStock: (Number(p.stock_qty) || 0) > 0,
    isNew: Boolean(p.is_new),
    featured: Boolean(p.is_featured),
    image: p.image_url || "/animations/pottery/posters/final.webp",
    variants: [{ id: `${idStr}-default`, label, priceInr: price, stock: Number(p.stock_qty) || 0 }],
  };
}

export function ShopCatalogue() {
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];

  const [allProducts, setAllProducts] = useState<Product[]>(DEV_PRODUCTS);
  const [query, setQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState("all");
  const [priceRangeId, setPriceRangeId] = useState("all");
  const [material, setMaterial] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("recommended");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    const loadLiveProducts = async () => {
      try {
        const res = await fetch(`${getApiBaseUrl()}/api/v1/products`, { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        const live: ApiProduct[] = Array.isArray(json?.products) ? json.products : [];
        if (active && live.length > 0) {
          setAllProducts(live.map(mapApiProduct));
        }
      } catch {
        // Keep preview catalogue if API is offline.
      }
    };
    loadLiveProducts();
    return () => {
      active = false;
    };
  }, []);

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

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center gap-2 rounded-sm border border-[#1A1510]/55 bg-porcelain px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1510] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-sm border border-[#1A1510]/55 bg-porcelain px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1510] focus:border-[#FF6700] focus:outline-none"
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

      {/* Mobile bottom-sheet filter drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-espresso/60 backdrop-blur-[2px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-md border-t border-sand bg-porcelain p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between border-b border-sand/60 pb-3">
              <h2 className="font-serif text-xl font-medium text-earth">Filters</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-sand text-earth"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterPanel}
            <Button
              variant="primary"
              size="lg"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full"
            >
              Apply Filters ({results.length})
            </Button>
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
