"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import { getCartCount, useCartStore } from "@/stores/cart-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useWishlistStore } from "@/stores/wishlist-store";

export function SiteHeader() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishlistCount = useWishlistStore((s) => s.productIds.length);
  const locale = useLocaleStore((s) => s.locale);
  const toggleLocale = useLocaleStore((s) => s.toggleLocale);
  const cartCount = getCartCount(items);

  return (
    <header className="sticky top-0 z-40 border-b border-sand/60 bg-ivory/95 backdrop-blur-sm">
      <div className="flex h-16 w-full items-center justify-between px-4 sm:h-[4.5rem] sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label="ZAHRA Home">
          <img
            src="/branding/zahra-logo.png"
            alt="ZAHRA — Shaped by Earth. Crafted with Soul."
            className="h-12 w-auto object-contain sm:h-14"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className={`text-xs font-medium uppercase tracking-[0.2em] transition-colors hover:text-clay ${
              pathname === "/" ? "text-clay" : "text-earth/75"
            }`}
          >
            Home
          </Link>
          <Link
            href="/shop"
            className={`text-xs font-medium uppercase tracking-[0.2em] transition-colors hover:text-clay ${
              pathname === "/shop" ? "text-clay" : "text-earth/75"
            }`}
          >
            Shop
          </Link>
          <Link
            href="/#wholesale"
            className="text-xs font-medium uppercase tracking-[0.2em] text-earth/75 transition-colors hover:text-clay"
          >
            Wholesale
          </Link>
          <a
            href="#footer"
            className="text-xs font-medium uppercase tracking-[0.2em] text-earth/75 transition-colors hover:text-clay"
          >
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Switch language between English and Tamil"
            className="rounded-sm border border-sand px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-earth transition-colors hover:border-clay hover:text-clay"
          >
            {locale === "en" ? "தமிழ்" : "EN"}
          </button>

          <a
            href="#collection"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative flex h-9 w-9 items-center justify-center rounded-sm text-earth transition-colors hover:text-clay"
          >
            <Heart className="h-4 w-4" strokeWidth={1.75} />
            {wishlistCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-semibold text-porcelain">
                {wishlistCount}
              </span>
            )}
          </a>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart (${cartCount} items)`}
            className="relative flex h-9 w-9 items-center justify-center rounded-sm text-earth transition-colors hover:text-clay"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-semibold text-porcelain">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
