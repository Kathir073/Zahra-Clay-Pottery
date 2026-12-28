"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingCart, User } from "lucide-react";
import { getCartCount, useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { MobileNavigationDrawer } from "@/components/layout/mobile-nav-drawer";
import { SearchOverlay } from "@/components/layout/search-overlay";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "#footer", label: "Contact", isAnchor: true },
];

export function SiteHeader() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishlistCount = useWishlistStore((s) => s.productIds.length);
  const cartCount = getCartCount(items);

  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (isHome) {
        const hero = document.querySelector<HTMLElement>(
          'section[aria-label*="pottery formation"]'
        );
        const pastHero = hero ? hero.getBoundingClientRect().bottom <= 80 : y > 60;
        setScrolled(pastHero);
        setCompact(pastHero);
      } else {
        setScrolled(y > 60);
        setCompact(y > 520);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  // Floating frosted pill dock used consistently across ALL pages (desktop & mobile)
  const overHero = isHome && !scrolled;

  const pillSurface = overHero
    ? "bg-[#14100C]/45 text-white shadow-[0_10px_32px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl"
    : "bg-[#14100C]/75 text-white shadow-[0_10px_30px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl";

  return (
    <>
      {!isHome && <AnnouncementBar />}

      <header
        className={`${isHome ? "fixed inset-x-0 top-0" : "sticky top-0"} z-40 border-b-0 border-transparent transition-all duration-300 ${
          overHero ? "bg-transparent" : "bg-ivory/95 text-earth backdrop-blur-md"
        }`}
      >
        <div
          className={`flex w-full items-center justify-between px-4 transition-[height] duration-300 sm:px-6 lg:px-8 ${
            compact ? "h-16" : "h-[4.5rem] sm:h-20"
          }`}
        >
          {/* Mobile left: Hamburger inside crisp floating frosted pill over hero */}
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors md:hidden ${pillSurface}`}
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>

          {/* Logo target slot: centered on mobile, far-left on desktop (hidden initially on homepage until hero logo docks) */}
          <Link
            href="/"
            id="zahra-header-logo"
            className={`absolute left-1/2 flex shrink-0 -translate-x-1/2 items-center rounded-full px-3 py-1 transition-all duration-200 md:static md:translate-x-0 ${
              overHero
                ? "bg-[#FFFDF8]/85 shadow-[0_8px_24px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md"
                : ""
            } ${isHome ? "pointer-events-none opacity-0" : "opacity-100"}`}
            aria-label="ZAHRA Home"
          >
            <img
              src="/branding/zahra-logo.png"
              alt="ZAHRA — Shaped by Earth. Crafted with Soul."
              className={`w-auto object-contain transition-[height] duration-300 ${
                compact ? "h-9 sm:h-10" : "h-10 sm:h-12"
              }`}
            />
          </Link>

          {/* Desktop center: floating sculpted pill navigation dock */}
          <nav
            aria-label="Primary"
            className={`hidden items-center gap-1 rounded-full px-2.5 py-1.5 transition-all duration-300 md:flex ${pillSurface}`}
          >
            {NAV_LINKS.map((link) => {
              const active = !link.isAnchor && pathname === link.href;
              const cls = `rounded-full px-4 py-2 font-serif text-[13px] font-bold uppercase tracking-[0.14em] transition-all duration-200 ${
                active
                  ? "bg-[#BFFF00] text-[#14100C] shadow-md"
                  : "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] hover:bg-white/15 hover:text-[#BFFF00]"
              }`;

              return link.isAnchor ? (
                <a key={link.href} href={link.href} className={cls}>
                  {link.label}
                </a>
              ) : (
                <Link key={link.href} href={link.href} className={cls}>
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right utility dock: frosted pill on hero, clean minimal icons on storefront */}
          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-all duration-300 sm:gap-4 sm:px-4 ${pillSurface}`}
          >
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex h-9 w-9 flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold tracking-[0.04em] transition-colors hover:opacity-80 sm:h-auto sm:w-auto"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span className="hidden sm:block">Search</span>
            </button>

            <Link
              href="/login"
              aria-label="Log in"
              className="hidden flex-col items-center gap-0.5 text-[10px] font-semibold tracking-[0.04em] transition-opacity hover:opacity-80 sm:flex"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>Log in</span>
            </Link>

            <Link
              href="/shop"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative hidden flex-col items-center gap-0.5 text-[10px] font-semibold tracking-[0.04em] transition-opacity hover:opacity-80 sm:flex"
            >
              <span className="relative">
                <Heart className="h-[18px] w-[18px]" strokeWidth={1.9} />
                {wishlistCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF1493] px-1 text-[9px] font-bold text-white shadow-sm">
                    {wishlistCount}
                  </span>
                )}
              </span>
              <span>Wishlist</span>
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart (${cartCount} items)`}
              className="relative flex h-9 w-9 flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold tracking-[0.04em] transition-opacity hover:opacity-80 sm:h-auto sm:w-auto"
            >
              <span className="relative">
                <ShoppingCart className="h-[18px] w-[18px]" strokeWidth={1.9} />
                {cartCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF6700] px-1 text-[9px] font-bold text-white shadow-sm">
                    {cartCount}
                  </span>
                )}
              </span>
              <span className="hidden sm:block">Cart</span>
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileNavigationDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
