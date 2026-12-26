"use client";

import { useEffect } from "react";
import Link from "next/link";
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
  { href: "/shop", label: "Shop All Pottery", subtitle: "Browse full collection", icon: Store },
  { href: "/#wholesale", label: "Wholesale", subtitle: "Bulk & trade orders", icon: Warehouse },
  { href: "#footer", label: "Contact", subtitle: "Reach our studio", icon: Mail, isAnchor: true },
];

export function MobileNavigationDrawer({ open, onClose }: MobileNavigationDrawerProps) {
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
      className="fixed inset-0 z-50 flex bg-[#211D16]/65 backdrop-blur-[3px] md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-[86%] max-w-xs flex-col overflow-hidden bg-gradient-to-b from-[#FAF7F2] via-[#F5EFE6] to-[#EDE2D2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cultural accent strip */}
        <div className="h-1 w-full bg-gradient-to-r from-[#782D3C] via-[#E8B85C] to-[#526B39]" />

        {/* Drawer header */}
        <div className="flex h-16 items-center justify-between border-b border-[#D2BCA3]/70 px-5">
          <img
            src="/branding/zahra-logo.png"
            alt="ZAHRA"
            className="h-11 w-auto object-contain"
          />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D2BCA3] bg-[#FFF8E7] text-[#38271F] transition-colors hover:bg-[#38271F] hover:text-[#FFF8E7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Expressive navigation links */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#794823]">
            Explore
          </p>
          <ul className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const content = (
                <div className="flex items-center justify-between rounded-sm border border-transparent px-3 py-3 transition-colors hover:border-[#D2BCA3]/80 hover:bg-[#FFF8E7]/85">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#38271F]/8 text-[#794823]">
                      <Icon className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <div>
                      <p className="font-serif text-lg font-semibold leading-none text-[#211D16]">
                        {item.label}
                      </p>
                      <p className="mt-1 text-[11px] text-[#75685D]">{item.subtitle}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#B89A60]" />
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

          {/* Quick shopping shortcuts */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#D2BCA3]/60 pt-5">
            <Link
              href="/shop"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-sm border border-[#D2BCA3]/70 bg-[#FFF8E7]/80 py-3 text-center transition-colors hover:border-[#794823]"
            >
              <Heart className="h-4 w-4 text-[#782D3C]" />
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#211D16]">
                Wishlist
              </span>
            </Link>
            <Link
              href="/checkout"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-sm border border-[#D2BCA3]/70 bg-[#FFF8E7]/80 py-3 text-center transition-colors hover:border-[#794823]"
            >
              <ShoppingBag className="h-4 w-4 text-[#526B39]" />
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#211D16]">
                Checkout
              </span>
            </Link>
          </div>
        </nav>

        {/* Elevated account CTA & brand signature */}
        <div className="border-t border-[#D2BCA3]/70 bg-[#FAF7F2]/90 p-4">
          <Link
            href="/login"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#794823] px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF8E7] shadow-sm transition-colors hover:bg-[#38271F]"
          >
            <User className="h-4 w-4" />
            <span>Login / My Account</span>
          </Link>
          <p className="mt-3 text-center font-serif text-xs italic text-[#75685D]">
            Shaped by Earth. Crafted with Soul.
          </p>
        </div>
      </aside>
    </div>
  );
}
