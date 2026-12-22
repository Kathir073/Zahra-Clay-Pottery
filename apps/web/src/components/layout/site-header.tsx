import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-sand/60 bg-ivory/95 backdrop-blur-sm">
      <div className="flex h-16 w-full items-center justify-between px-4 sm:h-[4.5rem] sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label="ZAHRA Home">
          <img
            src="/branding/zahra-logo.png"
            alt="ZAHRA — Shaped by Earth. Crafted with Soul."
            className="h-12 w-auto object-contain sm:h-14"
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
      </div>
    </header>
  );
}
