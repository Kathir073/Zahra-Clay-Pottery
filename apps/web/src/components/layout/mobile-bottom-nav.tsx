"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, ShoppingBag, Store, User } from "lucide-react";
import { getCartCount, useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

export function MobileBottomNavigation() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishlistCount = useWishlistStore((s) => s.productIds.length);
  const cartCount = getCartCount(items);

  const [visible, setVisible] = useState(pathname !== "/");

  useEffect(() => {
    if (pathname !== "/") {
      setVisible(true);
      return;
    }

    const onScroll = () => {
      // Reveal naturally after the visitor scrolls past the initial hero screen
      setVisible(window.scrollY > window.innerHeight * 0.75);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (!visible) return null;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-sand/70 bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      <div className="grid h-16 grid-cols-5 items-center text-[10px] font-medium uppercase tracking-[0.08em]">
        <Link
          href="/"
          className={`flex flex-col items-center gap-1 ${
            pathname === "/" ? "text-clay" : "text-earth/75"
          }`}
        >
          <Home className="h-4 w-4" strokeWidth={1.75} />
          <span>Home</span>
        </Link>

        <Link
          href="/shop"
          className={`flex flex-col items-center gap-1 ${
            pathname === "/shop" ? "text-clay" : "text-earth/75"
          }`}
        >
          <Store className="h-4 w-4" strokeWidth={1.75} />
          <span>Shop</span>
        </Link>

        <Link
          href="/wishlist"
          aria-label={`Wishlist (${wishlistCount} items)`}
          className={`relative flex flex-col items-center gap-1 ${
            pathname === "/wishlist" ? "text-[#E6007A]" : "text-earth/75"
          }`}
        >
          <span className="relative">
            <Heart className="h-4 w-4" strokeWidth={1.75} />
            {wishlistCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-clay px-0.5 text-[8px] font-semibold text-porcelain">
                {wishlistCount}
              </span>
            )}
          </span>
          <span>Saved</span>
        </Link>

        <button
          type="button"
          onClick={openCart}
          aria-label={`Open bag (${cartCount} items)`}
          className="relative flex flex-col items-center gap-1 text-earth/75"
        >
          <span className="relative">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-clay px-0.5 text-[8px] font-semibold text-porcelain">
                {cartCount}
              </span>
            )}
          </span>
          <span>Bag</span>
        </button>

        <Link
          href="/login"
          className={`flex flex-col items-center gap-1 ${
            pathname === "/login" ? "text-clay" : "text-earth/75"
          }`}
        >
          <User className="h-4 w-4" strokeWidth={1.75} />
          <span>Account</span>
        </Link>
      </div>
    </nav>
  );
}
