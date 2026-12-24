"use client";

import { useEffect } from "react";
import Link from "next/link";
import { User, X } from "lucide-react";
import { useLocaleStore } from "@/stores/locale-store";

interface MobileNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavigationDrawer({ open, onClose }: MobileNavigationDrawerProps) {
  const locale = useLocaleStore((s) => s.locale);
  const toggleLocale = useLocaleStore((s) => s.toggleLocale);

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
      className="fixed inset-0 z-50 flex bg-espresso/60 backdrop-blur-[2px] md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xs flex-col border-r border-sand/60 bg-ivory shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-16 items-center justify-between border-b border-sand/60 px-5">
          <img src="/branding/zahra-logo.png" alt="ZAHRA" className="h-10 w-auto object-contain" />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-earth hover:bg-limestone"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-6">
          <ul className="space-y-1 text-sm font-medium uppercase tracking-[0.18em] text-earth">
            <li>
              <Link href="/" onClick={onClose} className="block py-3 hover:text-clay">
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop" onClick={onClose} className="block py-3 hover:text-clay">
                Shop
              </Link>
            </li>
            <li>
              <Link href="/#wholesale" onClick={onClose} className="block py-3 hover:text-clay">
                Wholesale
              </Link>
            </li>
            <li>
              <a href="#footer" onClick={onClose} className="block py-3 hover:text-clay">
                Contact
              </a>
            </li>
            <li className="border-t border-sand/60 pt-3">
              <Link
                href="/login"
                onClick={onClose}
                className="flex items-center gap-2.5 py-3 text-clay hover:text-earth"
              >
                <User className="h-4 w-4" />
                <span>Login / Profile</span>
              </Link>
            </li>
          </ul>
        </nav>

        <div className="border-t border-sand/60 p-5">
          <button
            type="button"
            onClick={toggleLocale}
            className="w-full rounded-sm border border-sand bg-porcelain px-4 py-3 text-xs font-medium uppercase tracking-[0.18em] text-earth hover:border-clay hover:text-clay"
          >
            {locale === "en" ? "Switch to தமிழ்" : "Switch to English"}
          </button>
        </div>
      </aside>
    </div>
  );
}
