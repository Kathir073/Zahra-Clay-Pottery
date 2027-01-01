"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiBaseUrl } from "@/lib/api";
import type { Product } from "@/lib/catalogue";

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

export function mapApiProduct(p: ApiProduct): Product {
  const idStr = String(p.id);
  const price = Number(p.price_inr) || 0;
  const compareAt =
    p.compare_at_price_inr && Number(p.compare_at_price_inr) > price
      ? Number(p.compare_at_price_inr)
      : undefined;
  const stockQty = Number(p.stock_qty) || 0;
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
    inStock: stockQty > 0,
    isNew: Boolean(p.is_new),
    featured: Boolean(p.is_featured),
    image: p.image_url || "/animations/pottery/posters/final.webp",
    variants: [{ id: `${idStr}-default`, label, priceInr: price, stock: stockQty }],
  };
}

export function useLiveProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/v1/products`, { cache: "no-store" });
      if (!res.ok) {
        setError("Unable to load products right now.");
        setProducts([]);
        return;
      }
      const json = await res.json();
      const rows: ApiProduct[] = Array.isArray(json?.products) ? json.products : [];
      setProducts(rows.map(mapApiProduct));
    } catch {
      setError("Could not connect to the product server.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { products, loading, error, refresh: load };
}
