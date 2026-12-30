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

  const itemCls = (active: boolean) =>
    `relative flex flex-col items-center justify-center gap-0.5 rounded-full py-2 transition-all duration-300 ${
      active
        ? "-translate-y-1.5 scale-105 bg-[#BFFF00] text-[#14100C] shadow-[0_8px_22px_rgba(191,255,0,0.48),inset_0_1px_0_rgba(255,255,255,0.65)]"
        : "text-white/85 hover:text-white active:scale-95"
    }`;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
      aria-label="Mobile bottom navigation"
    >
      <nav className="pointer-events-auto mx-auto grid h-16 max-w-md grid-cols-5 items-center gap-1 rounded-full bg-[#14100C]/90 px-2 shadow-[0_18px_42px_rgba(0,0,0,0.36),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl">
        <Link href="/" className={itemCls(pathname === "/")}>
          <Home className="h-[18px] w-[18px]" strokeWidth={pathname === "/" ? 2.4 : 1.9} />
          <span className="font-sans text-[10px] font-extrabold tracking-[0.04em]">Home</span>
        </Link>

        <Link href="/shop" className={itemCls(pathname === "/shop")}>
          <Store className="h-[18px] w-[18px]" strokeWidth={pathname === "/shop" ? 2.4 : 1.9} />
          <span className="font-sans text-[10px] font-extrabold tracking-[0.04em]">Shop</span>
        </Link>

        <Link
          href="/wishlist"
          aria-label={`Wishlist (${wishlistCount} items)`}
          className={itemCls(pathname === "/wishlist")}
        >
          <span className="relative">
            <Heart
              className="h-[18px] w-[18px]"
              strokeWidth={pathname === "/wishlist" ? 2.4 : 1.9}
              fill={pathname === "/wishlist" ? "#14100C" : "none"}
            />
            {wishlistCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF1493] px-1 text-[9px] font-extrabold text-white shadow-sm">
                {wishlistCount}
              </span>
            )}
          </span>
          <span className="font-sans text-[10px] font-extrabold tracking-[0.04em]">Saved</span>
        </Link>

        <button
          type="button"
          onClick={openCart}
          aria-label={`Open bag (${cartCount} items)`}
          className={itemCls(false)}
        >
          <span className="relative">
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.9} />
            {cartCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF6700] px-1 text-[9px] font-extrabold text-white shadow-sm">
                {cartCount}
              </span>
            )}
          </span>
          <span className="font-sans text-[10px] font-extrabold tracking-[0.04em]">Bag</span>
        </button>

        <Link href="/login" className={itemCls(pathname === "/login")}>
          <User className="h-[18px] w-[18px]" strokeWidth={pathname === "/login" ? 2.4 : 1.9} />
          <span className="font-sans text-[10px] font-extrabold tracking-[0.04em]">Account</span>
        </Link>
      </nav>
    </div>
  );
}
