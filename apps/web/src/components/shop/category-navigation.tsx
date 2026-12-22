"use client";

import type { ProductCategory } from "@/lib/catalogue";
import type { Locale } from "@/lib/i18n";

interface CategoryNavigationProps {
  categories: ProductCategory[];
  activeSlug: string;
  locale: Locale;
  onSelect: (slug: string) => void;
}

export function CategoryNavigation({
  categories,
  activeSlug,
  locale,
  onSelect,
}: CategoryNavigationProps) {
  return (
    <div
      role="tablist"
      aria-label="Product categories"
      className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {categories.map((cat) => {
        const isActive = cat.slug === activeSlug;
        return (
          <button
            key={cat.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onSelect(cat.slug)}
            className={`shrink-0 rounded-sm border px-4 py-2 text-xs font-medium tracking-[0.14em] transition-colors duration-200 ${
              isActive
                ? "border-clay bg-clay text-porcelain"
                : "border-sand bg-porcelain text-earth/80 hover:border-clay hover:text-clay"
            }`}
          >
            {cat.name[locale]}
          </button>
        );
      })}
    </div>
  );
}
