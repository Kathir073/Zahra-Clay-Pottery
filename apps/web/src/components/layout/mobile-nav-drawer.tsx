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
  { href: "/", label: "Home", subtitle: "Studio & story", icon: Home, accent: "#BFFF00" },
  {
    href: "/shop",
    label: "Shop All Pottery",
    subtitle: "Browse full collection",
    icon: Store,
    accent: "#00F5D4",
  },
  {
    href: "/wholesale",
    label: "Wholesale",
    subtitle: "Bulk & trade orders",
    icon: Warehouse,
    accent: "#BF5FFF",
  },
  {
    href: "#footer",
    label: "Contact",
    subtitle: "Reach our studio",
    icon: Mail,
    accent: "#FF6700",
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
      className="fixed inset-0 z-[70] flex bg-black/75 backdrop-blur-sm md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-[86%] max-w-xs flex-col overflow-hidden bg-[#14100C] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top vibrant brand stripe */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#BFFF00] via-[#FF6700] via-[#FF1493] via-[#BF5FFF] to-[#00F5D4]" />

        {/* Drawer header */}
        <div className="flex h-16 items-center justify-between border-b border-white/15 px-5">
          <img src="/branding/zahra-logo.png" alt="ZAHRA" className="h-11 w-auto object-contain" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#BFFF00] hover:text-[#14100C]"
          >
            <X className="h-5 w-5" strokeWidth={2.2} />
          </button>
        </div>

        {/* High-contrast navigation links */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#BFFF00]">
            Explore
          </p>
          <ul className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = !item.isAnchor && pathname === item.href;
              const content = (
                <div
                  className={`flex items-center justify-between rounded-xl px-3.5 py-3 transition-all ${
                    active
                      ? "bg-[#BFFF00] text-[#14100C] shadow-md"
                      : "bg-white/[0.06] text-white hover:bg-white/15"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: active ? "#14100C" : item.accent,
                        color: active ? "#BFFF00" : "#14100C",
                      }}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="font-serif text-lg font-bold leading-none">{item.label}</p>
                      <p
                        className={`mt-1 text-xs font-medium ${
                          active ? "text-[#14100C]/80" : "text-white/70"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-5 w-5 ${active ? "text-[#14100C]" : "text-white/60"}`}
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

          {/* Vibrant quick shopping shortcuts */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5">
            <Link
              href="/shop"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-xl bg-[#FF1493] py-3.5 text-center text-white shadow-md transition-transform active:scale-95"
            >
              <Heart className="h-5 w-5" strokeWidth={2.2} />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.12em]">
                Wishlist
              </span>
            </Link>
            <Link
              href="/checkout"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-xl bg-[#00F5D4] py-3.5 text-center text-[#14100C] shadow-md transition-transform active:scale-95"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={2.2} />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.12em]">
                Checkout
              </span>
            </Link>
          </div>
        </nav>

        {/* Bold Account CTA & brand signature */}
        <div className="border-t border-white/15 bg-black/30 p-4">
          <Link
            href="/login"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6700] px-4 py-3.5 text-xs font-extrabold uppercase tracking-[0.18em] text-white shadow-lg transition-colors hover:bg-[#FF1493]"
          >
            <User className="h-4 w-4" strokeWidth={2.2} />
            <span>Login / My Account</span>
          </Link>
          <p className="mt-3 text-center font-serif text-xs italic text-[#FFF3DE]/75">
            Shaped by Earth. Crafted with Soul.
          </p>
        </div>
      </aside>
    </div>
  );
}
