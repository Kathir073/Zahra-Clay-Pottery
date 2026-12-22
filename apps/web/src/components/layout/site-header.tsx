"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { CATEGORIES } from "@/lib/catalogue";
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
  const [megaOpen, setMegaOpen] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      setCompact(y > 520);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // State A: over homepage hero (subtle dark scrim with warm ivory text)
  // State B: shopping/inner pages (warm ivory with deep earth text)
  const useDarkTone = isHome && !scrolled && !megaOpen;

  const headerSurface = useDarkTone
    ? "border-transparent bg-cinematic/90 text-ivory backdrop-blur-sm"
    : "border-sand/60 bg-ivory/95 text-earth backdrop-blur-sm";

  const linkClass = (active: boolean) =>
    `relative text-xs font-medium uppercase tracking-[0.2em] transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:bg-current after:transition-all after:duration-200 ${
      active
        ? useDarkTone
          ? "text-gold after:w-full"
          : "text-clay after:w-full"
        : "opacity-85 hover:opacity-100 after:w-0 hover:after:w-full"
    }`;

  return (
    <>
      <AnnouncementBar />

      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${headerSurface}`}
        onMouseLeave={() => setMegaOpen(false)}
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

          {/* Logo: centered on mobile, far-left on desktop */}
          <Link
            href="/"
            className="absolute left-1/2 flex shrink-0 -translate-x-1/2 items-center md:static md:translate-x-0"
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
            <button
              type="button"
              aria-expanded={megaOpen}
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((v) => !v)}
              className={`${linkClass(megaOpen)} inline-flex items-center gap-1`}
            >
              <span>Collections</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  megaOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            <Link href="/#wholesale" className={linkClass(false)}>
              Wholesale
            </Link>
            <a href="#footer" className={linkClass(false)}>
              Contact
            </a>
          </nav>

          {/* Right utility actions */}
          <div className="flex items-center gap-1 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex h-10 w-10 items-center justify-center rounded-sm transition-opacity hover:opacity-75"
            >
              <Search className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Switch language between English and Tamil"
              className={`hidden rounded-sm border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors sm:inline-flex ${
                useDarkTone
                  ? "border-ivory/35 text-ivory hover:border-gold hover:text-gold"
                  : "border-sand text-earth hover:border-clay hover:text-clay"
              }`}
            >
              {locale === "en" ? "தமிழ்" : "EN"}
            </button>

            <Link
              href="/shop"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-sm transition-opacity hover:opacity-75 sm:flex"
            >
              <Heart className="h-4 w-4" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-semibold text-porcelain">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-sm transition-opacity hover:opacity-75"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-semibold text-porcelain">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu for Collections */}
        {megaOpen && (
          <div className="hidden border-t border-sand/60 bg-ivory text-earth shadow-soft md:block">
            <div className="mx-auto grid max-w-6xl grid-cols-[1fr_280px] gap-10 px-8 py-8">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
                  Explore by Category
                </p>
                <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      href="/shop"
                      onClick={() => setMegaOpen(false)}
                      className="py-1.5 font-serif text-lg text-earth transition-colors hover:text-clay"
                    >
                      {cat.name[locale]}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href="/shop"
                onClick={() => setMegaOpen(false)}
                className="group overflow-hidden rounded-sm border border-sand/60 bg-porcelain"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-limestone">
                  <img
                    src="/animations/pottery/posters/final.webp"
                    alt="ZAHRA Signature Collection"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <p className="font-serif text-base font-medium text-earth">
                    Signature Amphora Collection
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-clay">
                    View All Products &rarr;
                  </p>
                </div>
              </Link>
            </div>
          </div>
        )}
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileNavigationDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
