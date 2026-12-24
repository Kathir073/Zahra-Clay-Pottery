"use client";

import { usePathname } from "next/navigation";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/login" || pathname.startsWith("/admin")) return null;

  return (
    <footer id="footer" className="border-t border-sand/60 bg-ivory py-12">
      <Container className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-4">
          <img
            src="/branding/zahra-logo-badge.jpg"
            alt="ZAHRA Clay Pottery emblem"
            className="h-12 w-12 rounded-full object-cover"
          />
          <div>
            <p className="font-serif text-lg font-medium tracking-[0.2em] text-earth">ZAHRA</p>
            <p className="mt-0.5 font-serif text-sm italic text-earth/70">
              Shaped by Earth. Crafted with Soul.
            </p>
          </div>
        </div>

        <p className="text-xs tracking-wider text-earth/60">
          &copy; {new Date().getFullYear()} ZAHRA Clay Pottery. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
