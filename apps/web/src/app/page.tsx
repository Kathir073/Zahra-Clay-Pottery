import { PotteryHeroLoader } from "@/components/hero/pottery-hero-loader";
import { DepthShowcase } from "@/components/home/depth-showcase";
import { InteractiveCollectionStage } from "@/components/home/interactive-collection-stage";
import { BrandTrustSection } from "@/components/shop/brand-trust-section";
import { FeaturedCollection } from "@/components/shop/featured-collection";
import { WholesaleBanner } from "@/components/shop/wholesale-banner";

export default function HomePage() {
  return (
    <main className="flex w-full flex-col">
      <div className="order-2 md:order-1">
        <PotteryHeroLoader />
      </div>
      <div className="order-1 md:order-2">
        <DepthShowcase />
      </div>
      <div className="order-3">
        <InteractiveCollectionStage />
      </div>
      <div className="order-4">
        <FeaturedCollection />
      </div>
      <div className="order-5">
        <WholesaleBanner />
      </div>
      <div className="order-6">
        <BrandTrustSection />
      </div>
    </main>
  );
}
