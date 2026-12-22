"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, X } from "lucide-react";
import { CATEGORIES } from "@/lib/catalogue";
import { useLocaleStore } from "@/stores/locale-store";

interface MobileNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavigationDrawer({ open, onClose }: MobileNavigationDrawerProps) {
  const locale = useLocaleStore((s) => s.locale);
  const toggleLocale = useLocaleStore((s) => s.toggleLocale);
  const [collectionsOpen, setCollectionsOpen] = useState(false);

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
              <button
                type="button"
                aria-expanded={collectionsOpen}
                onClick={() => setCollectionsOpen((v) => !v)}
                className="flex w-full items-center justify-between py-3 uppercase tracking-[0.18em] hover:text-clay"
              >
                <span>Collections</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${collectionsOpen ? "rotate-180" : ""}`}
                />
              </button>
              {collectionsOpen && (
                <ul className="mb-2 ml-3 space-y-1 border-l border-sand/70 pl-4 text-xs tracking-[0.12em] text-muted">
                  {CATEGORIES.map((cat) => (
                    <li key={cat.id}>
                      <Link href="/shop" onClick={onClose} className="block py-2 hover:text-clay">
                        {cat.name[locale]}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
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
