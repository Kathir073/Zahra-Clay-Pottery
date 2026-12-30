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
    `relative flex h-12 flex-col items-center justify-center gap-0.5 rounded-2xl transition-all duration-200 ${
      active ? "bg-[#FFF2E8] text-[#FF6700]" : "text-[#5A5248] hover:text-[#14100C] active:scale-95"
    }`;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.65rem+env(safe-area-inset-bottom))] md:hidden"
      aria-label="Mobile bottom navigation"
    >
      <nav className="pointer-events-auto mx-auto grid h-16 max-w-md grid-cols-5 items-center gap-1 rounded-[22px] border border-[#1A1510]/10 bg-white/90 px-2 shadow-[0_12px_34px_rgba(20,16,12,0.12)] backdrop-blur-2xl">
        <Link href="/" className={itemCls(pathname === "/")}>
          <Home className="h-[19px] w-[19px]" strokeWidth={pathname === "/" ? 2.4 : 1.9} />
          <span className="font-sans text-[10px] font-bold">Home</span>
          {pathname === "/" && (
            <span className="h-1 w-4 rounded-full bg-[#FF6700]" aria-hidden="true" />
          )}
        </Link>

        <Link href="/shop" className={itemCls(pathname === "/shop")}>
          <Store className="h-[19px] w-[19px]" strokeWidth={pathname === "/shop" ? 2.4 : 1.9} />
          <span className="font-sans text-[10px] font-bold">Shop</span>
          {pathname === "/shop" && (
            <span className="h-1 w-4 rounded-full bg-[#FF6700]" aria-hidden="true" />
          )}
        </Link>

        <Link
          href="/wishlist"
          aria-label={`Wishlist (${wishlistCount} items)`}
          className={itemCls(pathname === "/wishlist")}
        >
          <span className="relative">
            <Heart
              className="h-[19px] w-[19px]"
              strokeWidth={pathname === "/wishlist" ? 2.4 : 1.9}
              fill={pathname === "/wishlist" ? "#FF6700" : "none"}
            />
            {wishlistCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E6007A] px-1 text-[9px] font-extrabold text-white ring-2 ring-white">
                {wishlistCount}
              </span>
            )}
          </span>
          <span className="font-sans text-[10px] font-bold">Saved</span>
          {pathname === "/wishlist" && (
            <span className="h-1 w-4 rounded-full bg-[#FF6700]" aria-hidden="true" />
          )}
        </Link>

        <Link
          href="/bag"
          aria-label={`Bag (${cartCount} items)`}
          className={itemCls(pathname === "/bag")}
        >
          <span className="relative">
            <ShoppingBag
              className="h-[19px] w-[19px]"
              strokeWidth={pathname === "/bag" ? 2.4 : 1.9}
            />
            {cartCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF6700] px-1 text-[9px] font-extrabold text-white ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </span>
          <span className="font-sans text-[10px] font-bold">Bag</span>
          {pathname === "/bag" && (
            <span className="h-1 w-4 rounded-full bg-[#FF6700]" aria-hidden="true" />
          )}
        </Link>

        <Link href="/login" className={itemCls(pathname === "/login")}>
          <User className="h-[19px] w-[19px]" strokeWidth={pathname === "/login" ? 2.4 : 1.9} />
          <span className="font-sans text-[10px] font-bold">Account</span>
          {pathname === "/login" && (
            <span className="h-1 w-4 rounded-full bg-[#FF6700]" aria-hidden="true" />
          )}
        </Link>
      </nav>
    </div>
  );
}
