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
      className="fixed inset-0 z-[70] flex bg-black/75 backdrop-blur-sm md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-[86%] max-w-xs flex-col overflow-hidden border-r border-white/10 bg-[#14100C] text-[#F5EFE6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle antique gold top rule */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#B89A60]/70 to-transparent" />

        {/* Drawer header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <img src="/branding/zahra-logo.png" alt="ZAHRA" className="h-11 w-auto object-contain" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F5EFE6] transition-colors hover:border-[#B66D48] hover:bg-[#B66D48] hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Refined navigation links */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#B89A60]">
            Explore
          </p>
          <ul className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = !item.isAnchor && pathname === item.href;
              const content = (
                <div
                  className={`flex items-center justify-between rounded-lg border px-3.5 py-3 transition-all ${
                    active
                      ? "border-[#F5EFE6] bg-[#F5EFE6] text-[#14100C] shadow-sm"
                      : "border-white/[0.07] bg-white/[0.03] text-[#F5EFE6] hover:border-white/20 hover:bg-white/[0.07]"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
                        active
                          ? "border-[#14100C]/15 bg-[#14100C] text-[#F5EFE6]"
                          : "border-white/10 bg-white/[0.05] text-[#D2BCA3]"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </span>
                    <div>
                      <p className="font-serif text-[17px] font-bold leading-none">{item.label}</p>
                      <p
                        className={`mt-1 text-[11px] font-medium ${
                          active ? "text-[#14100C]/70" : "text-[#D2BCA3]/70"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 ${active ? "text-[#14100C]/70" : "text-white/40"}`}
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

          {/* Clean quick shopping shortcuts */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-5">
            <Link
              href="/shop"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] py-3.5 text-center text-[#F5EFE6] transition-colors hover:border-[#B66D48] hover:bg-white/[0.08]"
            >
              <Heart className="h-4 w-4 text-[#D2BCA3]" strokeWidth={1.8} />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                Wishlist
              </span>
            </Link>
            <Link
              href="/checkout"
              onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] py-3.5 text-center text-[#F5EFE6] transition-colors hover:border-[#B66D48] hover:bg-white/[0.08]"
            >
              <ShoppingBag className="h-4 w-4 text-[#D2BCA3]" strokeWidth={1.8} />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                Checkout
              </span>
            </Link>
          </div>
        </nav>

        {/* Refined Account CTA & brand signature */}
        <div className="border-t border-white/10 bg-black/25 p-4">
          <Link
            href="/login"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B66D48] px-4 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-sm transition-colors hover:bg-[#9E5B3A]"
          >
            <User className="h-4 w-4" strokeWidth={1.8} />
            <span>Login / My Account</span>
          </Link>
          <p className="mt-3 text-center font-serif text-xs italic text-[#D2BCA3]/75">
            Shaped by Earth. Crafted with Soul.
          </p>
        </div>
      </aside>
    </div>
  );
}
