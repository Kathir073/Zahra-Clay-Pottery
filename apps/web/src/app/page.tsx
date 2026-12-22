import { PotteryHeroLoader } from "@/components/hero/pottery-hero-loader";
import { BrandTrustSection } from "@/components/shop/brand-trust-section";
import { FeaturedCollection } from "@/components/shop/featured-collection";
import { WholesaleBanner } from "@/components/shop/wholesale-banner";

export default function HomePage() {
  return (
    <main>
      <PotteryHeroLoader />
      <FeaturedCollection />
      <WholesaleBanner />
      <BrandTrustSection />
    </main>
  );
}
