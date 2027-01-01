"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useLiveProducts } from "@/hooks/use-live-products";
import { filterAndSortProducts, formatInr } from "@/lib/catalogue";
import { SHOP_COPY } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const { products: liveProducts } = useLiveProducts();
  const matches = useMemo(
    () => filterAndSortProducts(liveProducts, "all", query, "recommended"),
    [liveProducts, query]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-espresso/60 pt-14 backdrop-blur-[2px] sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Search ZAHRA catalogue"
      onClick={onClose}
    >
      <div
        className="mx-4 w-full max-w-2xl overflow-hidden rounded-sm border border-sand/70 bg-porcelain shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-sand/60 px-4 py-3.5 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="flex-1 bg-transparent text-sm text-earth placeholder:text-muted/80 focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-earth hover:bg-limestone"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5">
          {matches.length === 0 ? (
            <p className="py-10 text-center font-serif text-xl text-earth">{copy.emptySearch}</p>
          ) : (
            <ul className="divide-y divide-sand/40">
              {matches.map((product) => (
                <li key={product.id}>
                  <Link
                    href="/shop"
                    onClick={onClose}
                    className="flex items-center gap-4 py-3 transition-colors hover:bg-limestone/40"
                  >
                    <img
                      src={product.image}
                      alt={product.name[locale]}
                      className="h-14 w-12 shrink-0 rounded-sm bg-limestone object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-base font-medium text-earth">
                        {product.name[locale]}
                      </p>
                      <p className="text-xs text-muted">{product.material}</p>
                    </div>
                    <span className="text-sm font-semibold text-earth">
                      {formatInr(product.priceInr)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 border-t border-sand/60 pt-3 text-right">
            <Link
              href="/shop"
              onClick={onClose}
              className="text-xs font-medium uppercase tracking-[0.18em] text-clay hover:text-earth"
            >
              {copy.viewAll} &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
