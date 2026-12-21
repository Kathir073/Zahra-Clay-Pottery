import { BackendStatus } from "@/components/backend-status";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const BRAND_SWATCHES = [
  { name: "Ivory", hex: "#F5EFE6", className: "bg-ivory border border-sand" },
  { name: "Sand", hex: "#D2BCA3", className: "bg-sand" },
  { name: "Terracotta", hex: "#B66D48", className: "bg-terracotta" },
  { name: "Muted Gold", hex: "#B89A60", className: "bg-gold" },
  { name: "Earth Brown", hex: "#38271F", className: "bg-earth" },
];

export default function HomePage() {
  return (
    <main>
      <section className="py-24 sm:py-32">
        <Container className="flex flex-col items-center text-center">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-terracotta">
            Handcrafted Clay &amp; Ceramics
          </p>

          <h1 className="mt-4 font-serif text-6xl font-medium tracking-[0.18em] text-earth sm:text-7xl md:text-8xl">
            ZAHRA
          </h1>

          <p className="mt-4 font-serif text-xl italic tracking-wide text-earth/80 sm:text-2xl">
            Earth. Art. Elegance.
          </p>

          <div className="mt-10 h-px w-24 bg-gold/70" aria-hidden="true" />

          <p className="mt-8 max-w-lg text-sm leading-relaxed text-earth/75 sm:text-base">
            Luxury handcrafted clay pottery shaped by heritage and calm minimalism. Our cinematic 3D
            storefront and collection catalogue are coming in upcoming phases.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a href="#craft">
              <Button variant="primary" size="lg">
                Explore Craft
              </Button>
            </a>
            <a href="#palette">
              <Button variant="outline" size="lg">
                Design System
              </Button>
            </a>
          </div>
        </Container>
      </section>

      <section id="craft" className="border-t border-sand/60 py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Philosophy"
            title="Quiet Luxury in Every Vessel"
            description="Built with generous whitespace, editorial typography, natural earth tones, and accessible contrast across desktop, tablet, and mobile."
          />
        </Container>
      </section>

      <section id="palette" className="border-t border-sand/60 py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Visual Identity"
            title="Approved Brand Palette"
            description="Consistent color tokens shared across the storefront, interactive 3D scenes, and administrative tools."
          />

          <div className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {BRAND_SWATCHES.map((swatch) => (
              <div key={swatch.name} className="flex flex-col items-center text-center">
                <div className={`h-24 w-full rounded-sm ${swatch.className}`} aria-hidden="true" />
                <p className="mt-3 font-serif text-base font-medium text-earth">{swatch.name}</p>
                <p className="text-xs uppercase tracking-widest text-earth/60">{swatch.hex}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="status" className="border-t border-sand/60 py-16">
        <Container className="flex flex-col items-center text-center">
          <SectionHeading eyebrow="Platform Status" title="Live API Connectivity" />
          <BackendStatus />
        </Container>
      </section>
    </main>
  );
}
