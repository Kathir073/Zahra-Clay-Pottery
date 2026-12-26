"use client";

import Link from "next/link";
import { SHOP_COPY } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export function WholesaleBanner() {
  const locale = useLocaleStore((s) => s.locale);
  const copy = SHOP_COPY[locale];

  return (
    <section
      id="wholesale"
      className="border-t border-sand/60 bg-espresso py-20 text-ivory sm:py-24"
    >
      <Container className="flex flex-col items-center text-center">
        <p className="text-xs font-medium uppercase tracking-[0.32em] text-gold">
          {copy.wholesaleEyebrow}
        </p>
        <h2 className="mt-4 font-serif text-3xl font-medium sm:text-5xl">
          {copy.wholesaleHeading}
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-sand/85 sm:text-base">
          {copy.wholesaleBody}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/wholesale">
            <Button variant="primary" size="lg">
              {copy.wholesaleCta}
            </Button>
          </Link>
          <Link href="/wholesale#quote-form">
            <Button
              variant="outline"
              size="lg"
              className="border-ivory/40 text-ivory hover:border-gold hover:text-gold"
            >
              {copy.wholesaleQuoteCta}
            </Button>
          </Link>
        </div>
      </Container>
    </section>
  );
}
