import { BackendStatus } from "@/components/backend-status";
import { PotteryHeroLoader } from "@/components/hero/pottery-hero-loader";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const BRAND_SWATCHES = [
  { name: "Dark Espresso", hex: "#211D16", className: "bg-espresso" },
  { name: "Deep Earth", hex: "#38271F", className: "bg-earth" },
  { name: "Natural Clay", hex: "#794823", className: "bg-clay" },
  { name: "Antique Gold", hex: "#B89A60", className: "bg-gold" },
  { name: "Warm Sand", hex: "#D2BCA3", className: "bg-sand" },
  { name: "Warm Ivory", hex: "#F5EFE6", className: "bg-ivory border border-sand" },
  { name: "Soft Limestone", hex: "#E8DFD2", className: "bg-limestone border border-sand/60" },
  { name: "Porcelain White", hex: "#FAF7F2", className: "bg-porcelain border border-sand/60" },
  { name: "Muted Text", hex: "#75685D", className: "bg-muted" },
];

export default function HomePage() {
  return (
    <main>
      <PotteryHeroLoader />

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
