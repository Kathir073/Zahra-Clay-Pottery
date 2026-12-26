import { PotteryHeroLoader } from "@/components/hero/pottery-hero-loader";
import { DepthShowcase } from "@/components/home/depth-showcase";
import { InteractiveCollectionStage } from "@/components/home/interactive-collection-stage";
import { BrandTrustSection } from "@/components/shop/brand-trust-section";
import { FeaturedCollection } from "@/components/shop/featured-collection";
import { WholesaleBanner } from "@/components/shop/wholesale-banner";

export default function HomePage() {
  return (
    <main className="w-full overflow-x-hidden">
      <PotteryHeroLoader />
      <DepthShowcase />
      <InteractiveCollectionStage />
      <FeaturedCollection />
      <WholesaleBanner />
      <BrandTrustSection />
    </main>
  );
}
