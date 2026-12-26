"use client";

import { Eye, Heart, ShoppingBag } from "lucide-react";
import { formatInr, type Product } from "@/lib/catalogue";
import { SHOP_COPY, type Locale } from "@/lib/i18n";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

interface ProductCardProps {
  product: Product;
  locale: Locale;
  onQuickView: (product: Product) => void;
}

export function ProductCard({ product, locale, onQuickView }: ProductCardProps) {
  const copy = SHOP_COPY[locale];
  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  const isWishlisted = wishlistIds.includes(product.id);
  const defaultVariant = product.variants[0];

  const handleAdd = () => {
    if (!product.inStock || !defaultVariant) return;
    addItem({
      productId: product.id,
      variantId: defaultVariant.id,
      name: product.name[locale],
      variantLabel: defaultVariant.label,
      priceInr: defaultVariant.priceInr,
      image: product.image,
    });
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-sand/60 bg-porcelain transition-shadow duration-300 hover:shadow-soft">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-limestone">
        <img
          src={product.image}
          alt={product.name[locale]}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {product.isNew && (
          <span className="absolute left-3 top-3 rounded-sm bg-espresso/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory">
            New
          </span>
        )}

        <button
          type="button"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => toggleWishlist(product.id)}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-sand/60 bg-porcelain/90 text-earth transition-colors hover:border-clay hover:text-clay"
        >
          <Heart className="h-4 w-4" fill={isWishlisted ? "#794823" : "none"} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
          {product.material}
        </p>

        <h3 className="mt-1.5 line-clamp-2 font-serif text-base font-medium leading-snug text-earth sm:text-lg">
          {product.name[locale]}
        </h3>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-earth">{formatInr(product.priceInr)}</span>
          {product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr && (
            <span className="text-xs text-muted line-through">
              {formatInr(product.compareAtPriceInr)}
            </span>
          )}
        </div>

        <div className="mt-auto flex min-w-0 items-center gap-1.5 pt-3 sm:gap-2 sm:pt-4">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAdd}
            className="flex h-9 min-w-0 flex-1 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-sm bg-clay px-2 text-[9.5px] font-medium uppercase tracking-[0.04em] text-porcelain transition-colors hover:bg-clay-hover disabled:cursor-not-allowed disabled:bg-muted/50 sm:h-10 sm:gap-1.5 sm:px-3 sm:text-[11px] sm:tracking-[0.14em]"
          >
            <ShoppingBag className="hidden h-3 w-3 shrink-0 sm:block sm:h-3.5 sm:w-3.5" />
            <span className="truncate">{product.inStock ? copy.addToCart : copy.outOfStock}</span>
          </button>

          <button
            type="button"
            aria-label={copy.quickView}
            onClick={() => onQuickView(product)}
            className="flex h-9 w-8 shrink-0 items-center justify-center rounded-sm border border-sand text-earth transition-colors hover:border-clay hover:text-clay sm:h-10 sm:w-10"
          >
            <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
