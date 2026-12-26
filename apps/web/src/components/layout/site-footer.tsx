"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/login" || pathname.startsWith("/admin")) return null;

  return (
    <footer
      id="footer"
      className="relative overflow-hidden bg-[#211D16] text-[#FAF7F2]"
    >
      {/* Animated cultural gold & terracotta accent rule */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#782D3C] via-[#E8B85C] to-[#526B39]" />

      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#B89A60]/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Monumental subtle editorial watermark layered behind content */}
      <div
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden font-serif text-[22vw] font-bold leading-none tracking-[0.22em] text-[#E8B85C]/[0.05]"
        aria-hidden="true"
      >
        ZAHRA
      </div>

      <Container className="relative z-10 py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.2fr]">
          {/* Brand identity with slow-rotating antique gold halo */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <div className="absolute inset-0 animate-[spin_24s_linear_infinite] rounded-full border border-dashed border-[#E8B85C]/50" />
                <img
                  src="/branding/zahra-logo-badge.jpg"
                  alt="ZAHRA Clay Pottery emblem"
                  className="h-12 w-12 rounded-full object-cover shadow-lg"
                />
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold tracking-[0.22em] text-[#FFF8E7]">
                  ZAHRA
                </p>
                <p className="mt-0.5 font-serif text-sm italic text-[#FFE1B0]/85">
                  Shaped by Earth. Crafted with Soul.
                </p>
              </div>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-[#D2BCA3]/80">
              Handcrafted Tamil Nadu clay pottery designed for timeless homes, warm kitchens, and
              meaningful everyday living.
            </p>
          </div>

          {/* Explore quick links */}
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8B85C]">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm text-[#FAF7F2]/80">
              {[
                { href: "/", label: "Home" },
                { href: "/shop", label: "Shop All Pottery" },
                { href: "/#wholesale", label: "Wholesale" },
                { href: "/checkout", label: "Checkout" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-1 hover:text-[#E8B85C]"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact details */}
          <div className="space-y-3 text-sm text-[#FAF7F2]/85">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8B85C]">
              Contact Us
            </p>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E8B85C]/30 bg-[#E8B85C]/10 text-[#E8B85C]">
                <Phone className="h-3.5 w-3.5" />
              </span>
              <div className="flex flex-col gap-0.5">
                <a
                  href="tel:+919791508658"
                  className="transition-colors hover:text-[#E8B85C]"
                >
                  +91 97915 08658
                </a>
                <a
                  href="tel:+919791558658"
                  className="transition-colors hover:text-[#E8B85C]"
                >
                  +91 97915 58658
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E8B85C]/30 bg-[#E8B85C]/10 text-[#E8B85C]">
                <Mail className="h-3.5 w-3.5" />
              </span>
              <a
                href="mailto:zahrapottery@gmail.com"
                className="transition-colors hover:text-[#E8B85C]"
              >
                zahrapottery@gmail.com
              </a>
            </div>
          </div>

          {/* Studio address */}
          <div className="space-y-3 text-sm text-[#FAF7F2]/85">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8B85C]">
              Studio Address
            </p>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E8B85C]/30 bg-[#E8B85C]/10 text-[#E8B85C]">
                <MapPin className="h-3.5 w-3.5" />
              </span>
              <p className="leading-relaxed text-[#FAF7F2]/80">
                337, East Pondy Road, Salai Agaram,
                <br />
                Koliyanur (Post), Villupuram,
                <br />
                Tamil Nadu – 605103
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-[#E8B85C]/15 pt-6 text-xs tracking-wider text-[#D2BCA3]/70 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} ZAHRA Clay Pottery. All rights reserved.</p>
          <p className="font-serif italic text-[#FFE1B0]/70">Handcrafted in Tamil Nadu</p>
        </div>
      </Container>
    </footer>
  );
}
