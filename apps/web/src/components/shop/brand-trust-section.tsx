import { Leaf, PackageCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";

const COMMITMENTS = [
  {
    icon: Sparkles,
    title: "Handcrafted Pottery",
    description: "Shaped on the wheel with calm precision and quiet individuality.",
  },
  {
    icon: Leaf,
    title: "Natural Clay Materials",
    description: "Honest earth tones and tactile matte finishes built for slow living.",
  },
  {
    icon: PackageCheck,
    title: "Thoughtful Packaging",
    description: "Carefully cushioned for safe delivery to your doorstep.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Checkout",
    description: "Protected server-verified ordering when payments go live.",
  },
];

export function BrandTrustSection() {
  return (
    <section className="border-t border-sand/60 bg-limestone/60 py-16 sm:py-20">
      <Container>
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {COMMITMENTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <Icon className="h-6 w-6 text-clay" strokeWidth={1.5} />
              <h3 className="mt-3 font-serif text-lg font-medium text-earth">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">{description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
