"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, X } from "lucide-react";

interface MobileNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
}

function Icon3DHome() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 drop-shadow-[0_4px_6px_rgba(20,16,12,0.18)]">
      <defs>
        <linearGradient id="h-roof" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF8A3D" />
          <stop offset="100%" stopColor="#C84B14" />
        </linearGradient>
        <linearGradient id="h-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7E8" />
          <stop offset="100%" stopColor="#E6CFB0" />
        </linearGradient>
      </defs>
      <rect x="9" y="18" width="22" height="16" rx="3" fill="url(#h-wall)" />
      <rect x="17" y="24" width="6" height="10" rx="2" fill="#3B2316" />
      <path d="M5 20L20 7l15 13a2 2 0 0 1-1.3 3.5H6.3A2 2 0 0 1 5 20Z" fill="url(#h-roof)" />
      <path
        d="M10 18.5L20 9.8l5 4.3"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Icon3DShop() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 drop-shadow-[0_4px_6px_rgba(20,16,12,0.18)]">
      <defs>
        <linearGradient id="s-pot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#35F5DC" />
          <stop offset="100%" stopColor="#0A9E90" />
        </linearGradient>
        <linearGradient id="s-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D97B48" />
          <stop offset="100%" stopColor="#8F3F1B" />
        </linearGradient>
      </defs>
      <rect
        x="8"
        y="17"
        width="24"
        height="16"
        rx="3"
        fill="#FFF7E8"
        stroke="#E0C8A8"
        strokeWidth="1.2"
      />
      <path
        d="M6 17L9 9h22l3 8a4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1-4 4 4 4 0 0 1-4-4Z"
        fill="url(#s-pot)"
      />
      <rect x="16" y="23" width="8" height="10" rx="2" fill="url(#s-base)" />
      <path d="M11 11h18" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function Icon3DWholesale() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 drop-shadow-[0_4px_6px_rgba(20,16,12,0.18)]">
      <defs>
        <linearGradient id="w-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D99BFF" />
          <stop offset="100%" stopColor="#8D3CD9" />
        </linearGradient>
        <linearGradient id="w-left" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9B47E8" />
          <stop offset="100%" stopColor="#5D229E" />
        </linearGradient>
        <linearGradient id="w-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C178FF" />
          <stop offset="100%" stopColor="#7A2EC4" />
        </linearGradient>
      </defs>
      <path d="M20 7l13 7-13 7-13-7 13-7Z" fill="url(#w-top)" />
      <path d="M7 14l13 7v13L7 27V14Z" fill="url(#w-left)" />
      <path d="M33 14l-13 7v13l13-7V14Z" fill="url(#w-right)" />
      <path
        d="M14 10.5l13 7"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Icon3DContact() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 drop-shadow-[0_4px_6px_rgba(20,16,12,0.18)]">
      <defs>
        <linearGradient id="c-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE17D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="c-flap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="100%" stopColor="#F5B32E" />
        </linearGradient>
      </defs>
      <rect x="6" y="10" width="28" height="20" rx="4" fill="url(#c-body)" />
      <path
        d="M7 12l13 10L33 12"
        fill="url(#c-flap)"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="12" r="4" fill="#FF2E88" stroke="#FFFDF8" strokeWidth="1.5" />
    </svg>
  );
}

function Icon3DHeart() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 drop-shadow-[0_3px_5px_rgba(255,20,147,0.35)]">
      <defs>
        <radialGradient id="ht-g" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FF7BBF" />
          <stop offset="55%" stopColor="#FF1493" />
          <stop offset="100%" stopColor="#B80060" />
        </radialGradient>
      </defs>
      <path
        d="M16 27.5s-11-6.8-11-14.2C5 9 8.2 6 11.8 6c2 0 3.6 1 4.2 2.2C16.6 7 18.2 6 20.2 6 23.8 6 27 9 27 13.3c0 7.4-11 14.2-11 14.2Z"
        fill="url(#ht-g)"
      />
      <ellipse
        cx="11.5"
        cy="11.5"
        rx="2.6"
        ry="1.6"
        transform="rotate(-25 11.5 11.5)"
        fill="rgba(255,255,255,0.65)"
      />
    </svg>
  );
}

function Icon3DBag() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 drop-shadow-[0_3px_5px_rgba(255,103,0,0.35)]">
      <defs>
        <linearGradient id="bg-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF9B42" />
          <stop offset="100%" stopColor="#D94B00" />
        </linearGradient>
      </defs>
      <path
        d="M11 11V9a5 5 0 0 1 10 0v2"
        stroke="#14100C"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="6" y="10" width="20" height="17" rx="4" fill="url(#bg-g)" />
      <path
        d="M10 13.5h12"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Icon3DUser() {
  return (
    <svg viewBox="0 0 28 28" className="h-6 w-6">
      <defs>
        <linearGradient id="u-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D9FF5C" />
          <stop offset="100%" stopColor="#94C900" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="9.5" r="5" fill="url(#u-g)" />
      <path d="M5.5 23.5c0-4.4 3.8-7.5 8.5-7.5s8.5 3.1 8.5 7.5" fill="url(#u-g)" />
    </svg>
  );
}

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  subtitle: string;
  icon: ReactNode;
  isAnchor?: boolean;
}> = [
  { href: "/", label: "Home", subtitle: "Studio & story", icon: <Icon3DHome /> },
  {
    href: "/shop",
    label: "Shop All Pottery",
    subtitle: "Browse full collection",
    icon: <Icon3DShop />,
  },
  {
    href: "/wholesale",
    label: "Wholesale",
    subtitle: "Bulk & trade orders",
    icon: <Icon3DWholesale />,
  },
  {
    href: "#footer",
    label: "Contact",
    subtitle: "Reach our studio",
    icon: <Icon3DContact />,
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
        className="relative m-3 flex h-[calc(100%-1.5rem)] w-[85%] max-w-[330px] flex-col overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFDF8]/95 via-[#F8F1E5]/95 to-[#EAF8F4]/95 text-[#14100C] shadow-[0_24px_64px_rgba(20,16,12,0.24)] backdrop-blur-2xl"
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
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14100C]/15 bg-white/90 text-[#14100C] shadow-sm transition-colors hover:bg-[#14100C] hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={2.4} />
          </button>
        </div>

        {/* Crisp bold typography with 3D sculpted icons */}
        <nav className="relative z-10 flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-2 text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#14100C]/75">
            Explore
          </p>
          <ul className="space-y-2.5">
            {NAV_ITEMS.map((item) => {
              const active = !item.isAnchor && pathname === item.href;
              const content = (
                <div
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 transition-all ${
                    active
                      ? "border-[#9CD600] bg-[#BFFF00] text-[#14100C] shadow-[0_10px_24px_rgba(165,222,0,0.4)]"
                      : "border-[#14100C]/10 bg-white/85 text-[#14100C] shadow-sm backdrop-blur-sm hover:border-[#14100C]/25 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                      {item.icon}
                    </span>
                    <div>
                      <p className="font-sans text-[16px] font-extrabold leading-tight tracking-tight text-[#14100C]">
                        {item.label}
                      </p>
                      <p
                        className={`mt-0.5 font-sans text-xs font-semibold ${
                          active ? "text-[#14100C]/85" : "text-[#14100C]/70"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-5 w-5 ${active ? "text-[#14100C]" : "text-[#14100C]/55"}`}
                    strokeWidth={2.4}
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

          {/* Quick shortcuts with 3D sculpted icons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#14100C]/10 pt-4">
            <Link
              href="/shop"
              onClick={onClose}
              className="flex flex-col items-center gap-1 rounded-2xl border border-[#14100C]/10 bg-white/90 py-3.5 text-center text-[#14100C] shadow-sm transition-all hover:border-[#FF1493]/40 hover:bg-white active:scale-95"
            >
              <Icon3DHeart />
              <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#14100C]">
                Wishlist
              </span>
            </Link>
            <Link
              href="/checkout"
              onClick={onClose}
              className="flex flex-col items-center gap-1 rounded-2xl border border-[#14100C]/10 bg-white/90 py-3.5 text-center text-[#14100C] shadow-sm transition-all hover:border-[#FF6700]/40 hover:bg-white active:scale-95"
            >
              <Icon3DBag />
              <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#14100C]">
                Checkout
              </span>
            </Link>
          </div>
        </nav>

        {/* Sleek floating pill Account CTA & crisp bold signature */}
        <div className="relative z-10 border-t border-[#14100C]/10 bg-white/60 p-4 backdrop-blur-md">
          <Link
            href="/login"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#14100C] px-4 py-3.5 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-md transition-colors hover:bg-[#FF6700]"
          >
            <Icon3DUser />
            <span>Login / My Account</span>
          </Link>
          <p className="mt-2.5 text-center font-sans text-xs font-semibold text-[#14100C]/75">
            Shaped by Earth. Crafted with Soul.
          </p>
        </div>
      </aside>
    </div>
  );
}
