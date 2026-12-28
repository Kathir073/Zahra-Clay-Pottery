"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Heart,
  Home,
  Mail,
  ShoppingBag,
  Store,
  User,
  Warehouse,
  X,
} from "lucide-react";

interface MobileNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Home", subtitle: "Studio & story", icon: Home },
  {
    href: "/shop",
    label: "Shop All Pottery",
    subtitle: "Browse full collection",
    icon: Store,
  },
  {
    href: "/wholesale",
    label: "Wholesale",
    subtitle: "Bulk & trade orders",
    icon: Warehouse,
  },
  {
    href: "#footer",
    label: "Contact",
    subtitle: "Reach our studio",
    icon: Mail,
    isAnchor: true,
  },
];

export function MobileNavigationDrawer({ open, onClose }: MobileNavigationDrawerProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex bg-[#14100C]/35 backdrop-blur-sm md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      onClick={onClose}
    >
      <aside
        className="relative m-3 flex h-[calc(100%-1.5rem)] w-[84%] max-w-[320px] flex-col overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFDF8]/95 via-[#F8F1E5]/95 to-[#EAF8F4]/95 text-[#14100C] shadow-[0_24px_64px_rgba(20,16,12,0.24)] backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle vibrant ambient mesh orbs behind frosted glass */}
        <div
          className="pointer-events-none absolute -right-14 -top-12 h-44 w-44 rounded-full bg-[#00F5D4]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-24 h-44 w-44 rounded-full bg-[#BFFF00]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-10 bottom-10 h-36 w-36 rounded-full bg-[#FF6700]/15 blur-3xl"
          aria-hidden="true"
        />

        {/* Drawer header */}
        <div className="relative z-10 flex h-16 items-center justify-between border-b border-[#14100C]/10 px-5">
          <img src="/branding/zahra-logo.png" alt="ZAHRA" className="h-10 w-auto object-contain" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14100C]/10 bg-white/80 text-[#14100C] shadow-sm transition-colors hover:bg-[#14100C] hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Clean vibrant frosted navigation cards */}
        <nav className="relative z-10 flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#14100C]/55">
            Explore
          </p>
          <ul className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = !item.isAnchor && pathname === item.href;
              const content = (
                <div
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 transition-all ${
                    active
                      ? "border-[#A5DE00] bg-[#BFFF00] text-[#14100C] shadow-[0_10px_24px_rgba(165,222,0,0.38)]"
                      : "border-[#14100C]/[0.07] bg-white/75 text-[#14100C] shadow-sm backdrop-blur-sm hover:border-[#14100C]/20 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        active
                          ? "bg-[#14100C] text-[#BFFF00]"
                          : "bg-[#14100C]/[0.06] text-[#14100C]"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="font-serif text-[17px] font-bold leading-none text-[#14100C]">
                        {item.label}
                      </p>
                      <p
                        className={`mt-1 text-[11px] font-medium ${
                          active ? "text-[#14100C]/75" : "text-[#14100C]/55"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 ${active ? "text-[#14100C]" : "text-[#14100C]/35"}`}
                  />
                </div>
              );
              return (
                <li key={item.href}>
                  {item.isAnchor ? (
                    <a href={item.href} onClick={onClose} className="block">
                      {content}
                    </a>
                  ) : (
                    <Link href={item.href} onClick={onClose} className="block">
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Clean frosted quick shortcuts with subtle vibrant icons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#14100C]/10 pt-4">
            <Link
              href="/shop"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#14100C]/[0.07] bg-white/80 py-3.5 text-center text-[#14100C] shadow-sm transition-all hover:border-[#FF1493]/40 hover:bg-white active:scale-95"
            >
              <Heart className="h-4 w-4 text-[#FF1493]" strokeWidth={2.1} />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em]">Wishlist</span>
            </Link>
            <Link
              href="/checkout"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#14100C]/[0.07] bg-white/80 py-3.5 text-center text-[#14100C] shadow-sm transition-all hover:border-[#FF6700]/40 hover:bg-white active:scale-95"
            >
              <ShoppingBag className="h-4 w-4 text-[#FF6700]" strokeWidth={2.1} />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em]">Checkout</span>
            </Link>
          </div>
        </nav>

        {/* Sleek floating pill Account CTA & signature */}
        <div className="relative z-10 border-t border-[#14100C]/10 bg-white/45 p-4 backdrop-blur-md">
          <Link
            href="/login"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#14100C] px-4 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-md transition-colors hover:bg-[#FF6700]"
          >
            <User className="h-4 w-4 text-[#BFFF00]" strokeWidth={2} />
            <span>Login / My Account</span>
          </Link>
          <p className="mt-2.5 text-center font-serif text-xs italic text-[#14100C]/60">
            Shaped by Earth. Crafted with Soul.
          </p>
        </div>
      </aside>
    </div>
  );
}
