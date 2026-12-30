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
  { href: "/", label: "Home", icon: Home },
  { href: "/shop", label: "Shop", icon: Store },
  { href: "/wholesale", label: "Wholesale", icon: Warehouse },
  { href: "#footer", label: "Contact", icon: Mail, isAnchor: true },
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
      className="fixed inset-0 z-[70] flex bg-[#14100C]/50 backdrop-blur-[2px] md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-[82%] max-w-[320px] flex-col bg-white text-[#14100C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top brand accent hairline */}
        <div className="h-1 w-full bg-[#FF6700]" />

        {/* Drawer header */}
        <div className="flex h-16 items-center justify-between border-b border-[#1A1510]/12 px-5">
          <img src="/branding/zahra-logo.png" alt="ZAHRA" className="h-10 w-auto object-contain" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1A1510]/15 text-[#14100C] transition-colors hover:bg-[#F2EFE9]"
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Clean divided navigation list (real production app style) */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B655D]">
            Menu
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon, isAnchor }) => {
              const active = !isAnchor && pathname === href;
              const inner = (
                <div
                  className={`flex items-center justify-between rounded-xl px-3.5 py-3.5 transition-colors ${
                    active ? "bg-[#FFF2E8] text-[#FF6700]" : "text-[#14100C] hover:bg-[#F6F5F2]"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.3 : 1.8} />
                    <span className="font-sans text-[15px] font-bold">{label}</span>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 ${active ? "text-[#FF6700]" : "text-[#9B9489]"}`}
                    strokeWidth={2.2}
                  />
                </div>
              );
              return (
                <li key={href}>
                  {isAnchor ? (
                    <a href={href} onClick={onClose} className="block">
                      {inner}
                    </a>
                  ) : (
                    <Link href={href} onClick={onClose} className="block">
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Clean quick actions */}
          <div className="mt-5 border-t border-[#1A1510]/12 pt-4">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B655D]">
              Quick Links
            </p>
            <div className="grid grid-cols-2 gap-2.5 px-1">
              <Link
                href="/wishlist"
                onClick={onClose}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-[#1A1510]/15 bg-[#FAF9F7] py-3.5 text-center text-[#14100C] transition-colors hover:border-[#FF6700] hover:bg-[#FFF2E8]"
              >
                <Heart className="h-5 w-5 text-[#E6007A]" strokeWidth={1.9} />
                <span className="font-sans text-xs font-bold">Saved</span>
              </Link>
              <Link
                href="/bag"
                onClick={onClose}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-[#1A1510]/15 bg-[#FAF9F7] py-3.5 text-center text-[#14100C] transition-colors hover:border-[#FF6700] hover:bg-[#FFF2E8]"
              >
                <ShoppingBag className="h-5 w-5 text-[#FF6700]" strokeWidth={1.9} />
                <span className="font-sans text-xs font-bold">Bag</span>
              </Link>
            </div>
          </div>
        </nav>

        {/* Clean footer CTA */}
        <div className="border-t border-[#1A1510]/12 bg-[#FAF9F7] p-4">
          <Link
            href="/login"
            onClick={onClose}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#14100C] px-4 font-sans text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#FF6700]"
          >
            <User className="h-4 w-4" strokeWidth={2} />
            <span>My Account</span>
          </Link>
          <p className="mt-2.5 text-center font-serif text-xs italic text-[#6B655D]">
            Shaped by Earth. Crafted with Soul.
          </p>
        </div>
      </aside>
    </div>
  );
}
