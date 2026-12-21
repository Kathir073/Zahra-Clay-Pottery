import Link from "next/link";
import { Container } from "@/components/ui/container";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-sand/60 bg-ivory/95 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-3" aria-label="ZAHRA Home">
          <img
            src="/branding/zahra-logo-horizontal.jpg"
            alt="ZAHRA — Shaped by Earth. Crafted with Soul."
            className="h-11 w-auto rounded-sm object-contain mix-blend-multiply"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 sm:flex">
          <a
            href="#craft"
            className="text-xs font-medium uppercase tracking-[0.2em] text-earth/75 transition-colors hover:text-terracotta"
          >
            Craft
          </a>
          <a
            href="#palette"
            className="text-xs font-medium uppercase tracking-[0.2em] text-earth/75 transition-colors hover:text-terracotta"
          >
            Palette
          </a>
          <a
            href="#status"
            className="text-xs font-medium uppercase tracking-[0.2em] text-earth/75 transition-colors hover:text-terracotta"
          >
            Status
          </a>
        </nav>
      </Container>
    </header>
  );
}
