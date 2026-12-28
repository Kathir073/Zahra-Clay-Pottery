"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingCart, User } from "lucide-react";
import { getCartCount, useCartStore } from "@/stores/cart-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { MobileNavigationDrawer } from "@/components/layout/mobile-nav-drawer";
import { SearchOverlay } from "@/components/layout/search-overlay";

export function SiteHeader() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishlistCount = useWishlistStore((s) => s.productIds.length);
  const locale = useLocaleStore((s) => s.locale);
  const toggleLocale = useLocaleStore((s) => s.toggleLocale);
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

  const useDarkTone = isHome && !scrolled;

  const headerSurface = useDarkTone
    ? "border-transparent bg-transparent text-[#1A1510]"
    : "border-sand/60 bg-ivory/95 text-earth backdrop-blur-sm";

  const linkClass = (active: boolean) =>
    `relative text-xs font-semibold uppercase tracking-[0.2em] transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:bg-current after:transition-all after:duration-200 ${
      active
        ? useDarkTone
          ? "text-[#1A1510] after:w-full"
          : "text-clay after:w-full"
        : "opacity-85 hover:opacity-100 after:w-0 hover:after:w-full"
    }`;

  return (
    <>
      {!isHome && <AnnouncementBar />}

      <header
        className={`${
          isHome ? "fixed inset-x-0 top-0" : "sticky top-0"
        } z-40 border-b transition-colors duration-300 ${headerSurface}`}
      >
        <div
          className={`flex w-full items-center justify-between px-4 transition-[height] duration-300 sm:px-6 lg:px-8 ${
            compact ? "h-14 sm:h-16" : "h-16 sm:h-[4.5rem]"
          }`}
        >
          {/* Mobile left: Hamburger */}
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-sm md:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </button>

          {/* Logo: centered on mobile, far-left on desktop (hidden initially on homepage until hero logo docks) */}
          <Link
            href="/"
            id="zahra-header-logo"
            className={`absolute left-1/2 flex shrink-0 -translate-x-1/2 items-center transition-opacity duration-200 md:static md:translate-x-0 ${
              pathname === "/" ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
            aria-label="ZAHRA Home"
          >
            <img
              src="/branding/zahra-logo.png"
              alt="ZAHRA — Shaped by Earth. Crafted with Soul."
              className={`w-auto object-contain transition-[height] duration-300 ${
                compact ? "h-10 sm:h-11" : "h-11 sm:h-14"
              }`}
            />
          </Link>

          {/* Desktop primary navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            <Link href="/" className={linkClass(pathname === "/")}>
              Home
            </Link>
            <Link href="/shop" className={linkClass(pathname === "/shop")}>
              Shop
            </Link>
            <Link href="/wholesale" className={linkClass(pathname === "/wholesale")}>
              Wholesale
            </Link>
            <a href="#footer" className={linkClass(false)}>
              Contact
            </a>
          </nav>

          {/* Right utility actions (icon stacked above label) */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex flex-col items-center gap-0.5 text-[10px] font-medium tracking-[0.04em] transition-opacity hover:opacity-75"
            >
              <Search className="h-5 w-5" strokeWidth={1.6} />
              <span className="hidden sm:block">Search</span>
            </button>

            <Link
              href="/login"
              aria-label="Log in"
              className="hidden flex-col items-center gap-0.5 text-[10px] font-medium tracking-[0.04em] transition-opacity hover:opacity-75 sm:flex"
            >
              <User className="h-5 w-5" strokeWidth={1.6} />
              <span>Log in</span>
            </Link>

            <Link
              href="/shop"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative hidden flex-col items-center gap-0.5 text-[10px] font-medium tracking-[0.04em] transition-opacity hover:opacity-75 sm:flex"
            >
              <span className="relative">
                <Heart className="h-5 w-5" strokeWidth={1.6} />
                {wishlistCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-semibold text-porcelain">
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
              className="relative flex flex-col items-center gap-0.5 text-[10px] font-medium tracking-[0.04em] transition-opacity hover:opacity-75"
            >
              <span className="relative">
                <ShoppingCart className="h-5 w-5" strokeWidth={1.6} />
                {cartCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-semibold text-porcelain">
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
