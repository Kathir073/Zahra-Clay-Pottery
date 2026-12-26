"use client";

import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/login" || pathname.startsWith("/admin")) return null;

  return (
    <footer id="footer" className="border-t border-sand/70 bg-ivory py-12">
      <Container>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.3fr]">
          {/* Brand identity */}
          <div className="flex items-start gap-4">
            <img
              src="/branding/zahra-logo-badge.jpg"
              alt="ZAHRA Clay Pottery emblem"
              className="h-12 w-12 shrink-0 rounded-full object-cover"
            />
            <div>
              <p className="font-serif text-xl font-semibold tracking-[0.2em] text-earth">ZAHRA</p>
              <p className="mt-1 font-serif text-sm italic text-earth/75">
                Shaped by Earth. Crafted with Soul.
              </p>
            </div>
          </div>

          {/* Contact details */}
          <div className="space-y-3 text-sm text-earth/85">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-clay">
              Contact Us
            </p>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
              <div className="flex flex-col gap-0.5">
                <a href="tel:+919791508658" className="hover:text-clay">
                  +91 97915 08658
                </a>
                <a href="tel:+919791558658" className="hover:text-clay">
                  +91 97915 58658
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-clay" />
              <a href="mailto:zahrapottery@gmail.com" className="hover:text-clay">
                zahrapottery@gmail.com
              </a>
            </div>
          </div>

          {/* Studio address */}
          <div className="space-y-3 text-sm text-earth/85">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-clay">
              Studio Address
            </p>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
              <p className="leading-relaxed">
                337, East Pondy Road, Salai Agaram,
                <br />
                Koliyanur (Post), Villupuram,
                <br />
                Tamil Nadu – 605103
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-sand/60 pt-6 text-center text-xs tracking-wider text-earth/60">
          &copy; {new Date().getFullYear()} ZAHRA Clay Pottery. All rights reserved.
        </div>
      </Container>
    </footer>
  );
}
