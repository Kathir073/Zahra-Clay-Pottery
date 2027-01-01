"use client";

import Link from "next/link";
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useLiveProducts } from "@/hooks/use-live-products";
import { formatInr } from "@/lib/catalogue";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { Container } from "@/components/ui/container";

export default function WishlistPage() {
  const { products: liveProducts } = useLiveProducts();
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const savedProducts = liveProducts.filter((p) => wishlistIds.includes(p.id));

  const addProductToBag = (product: (typeof liveProducts)[number]) => {
    const defaultVariant = product.variants[0];
    if (!product.inStock) return;
    addItem({
      productId: product.id,
      variantId: defaultVariant?.id ?? `${product.id}-default`,
      name: product.name.en,
      variantLabel: defaultVariant ? defaultVariant.label : product.material,
      priceInr: defaultVariant?.priceInr ?? product.priceInr,
      image: product.image,
    });
  };

  const handleAddAllToBag = () => {
    savedProducts.forEach((p) => {
      if (p.inStock) addProductToBag(p);
    });
    openCart();
  };

  return (
    <main className="min-h-[calc(100svh-4.5rem)] bg-[#F2EFE9] pb-24 pt-6 sm:pt-10">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#1A1510]/15 pb-5">
          <div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FF6700] hover:text-[#14100C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.4} />
              Back to Shop
            </Link>
            <div className="mt-2 flex items-center gap-2.5">
              <h1 className="font-serif text-3xl font-bold text-[#14100C] sm:text-4xl">
                Saved Items
              </h1>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#E6007A] px-2 text-xs font-extrabold text-white">
                {savedProducts.length}
              </span>
            </div>
          </div>

          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={handleAddAllToBag}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#14100C] px-5 text-xs font-extrabold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#FF6700]"
            >
              <ShoppingBag className="h-4 w-4 text-[#BFFF00]" strokeWidth={2.2} />
              Move All to Bag
            </button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#1A1510]/15 bg-white px-6 py-16 text-center shadow-sm">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF0F6] text-[#E6007A]">
              <Heart className="h-8 w-8" strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 font-serif text-2xl font-bold text-[#14100C]">Nothing saved yet</h2>
            <p className="mt-2 text-sm font-medium text-[#4A433A]">
              Tap the heart icon on any clay piece while browsing to keep it safe here for later.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#FF6700] px-7 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-sm transition-colors hover:bg-[#E05500]"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {savedProducts.map((product) => {
              const discountPct =
                product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr
                  ? Math.round(
                      ((product.compareAtPriceInr - product.priceInr) / product.compareAtPriceInr) *
                        100
                    )
                  : 0;
              return (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#1A1510]/20 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5EFE6]">
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-full w-full object-cover"
                    />
                    {discountPct > 0 && (
                      <span className="absolute left-2.5 top-2.5 rounded-sm bg-[#B66D48] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                        {discountPct}% Off
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${product.name.en} from saved`}
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#E6007A] shadow-sm transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#B66D48]">
                      {product.material}
                    </p>
                    <h2 className="mt-1 line-clamp-2 font-serif text-base font-bold leading-snug text-[#14100C] sm:text-lg">
                      {product.name.en}
                    </h2>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-base font-extrabold tabular-nums text-[#14100C]">
                        {formatInr(product.priceInr)}
                      </span>
                      {product.compareAtPriceInr &&
                        product.compareAtPriceInr > product.priceInr && (
                          <span className="text-xs text-[#6B655D] line-through">
                            {formatInr(product.compareAtPriceInr)}
                          </span>
                        )}
                    </div>

                    <div className="mt-auto pt-3">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => {
                          addProductToBag(product);
                          openCart();
                        }}
                        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#14100C] px-2 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#FF6700] disabled:opacity-50 sm:h-10 sm:text-[11px]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{product.inStock ? "Move to Bag" : "Out of Stock"}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </main>
  );
}
