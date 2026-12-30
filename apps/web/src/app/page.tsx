import { PotteryHeroLoader } from "@/components/hero/pottery-hero-loader";
import { ClayDripDivider } from "@/components/home/clay-drip-divider";
import { DepthShowcase } from "@/components/home/depth-showcase";
import { InteractiveCollectionStage } from "@/components/home/interactive-collection-stage";
import { BrandTrustSection } from "@/components/shop/brand-trust-section";
import { FeaturedCollection } from "@/components/shop/featured-collection";
import { WholesaleBanner } from "@/components/shop/wholesale-banner";

export default function HomePage() {
  return (
    <main className="w-full overflow-x-clip">
      <PotteryHeroLoader />

      {/* Wet turquoise glaze dripping directly OVER DepthShowcase (zero seam!) */}
      <ClayDripDivider
        variant={1}
        topColor="#5AD1C8"
        gradientStops={["#4BCBC1", "#6FE0D6", "#44BFB6"]}
      />

      <DepthShowcase />

      {/* Warm peach-lavender clay dripping OVER the 3D Lineup */}
      <ClayDripDivider
        variant={2}
        topColor="#E8D2FA"
        gradientStops={["#D9B8FF", "#FFE4B5", "#D9B8FF"]}
      />

      <InteractiveCollectionStage />

      {/* Luminous cream-mint glaze dripping OVER Featured Collection */}
      <ClayDripDivider
        variant={3}
        topColor="#E6FBF6"
        gradientStops={["#FFFDF8", "#F7EFE2", "#E6FBF6"]}
      />

      <FeaturedCollection />

      {/* Warm ivory-sand clay dripping OVER the Wholesale Bento */}
      <ClayDripDivider
        variant={1}
        topColor="#F5EFE6"
        gradientStops={["#F5EFE6", "#EFE4D4", "#F5EFE6"]}
      />

      <WholesaleBanner />

      {/* Lime-peach-turquoise glaze dripping OVER Brand Trust */}
      <ClayDripDivider
        variant={2}
        topColor="#C5FFDC"
        gradientStops={["#D8FF8A", "#FFE3B3", "#A8FFF0"]}
      />

      <BrandTrustSection />

      {/* Crisp warm ivory clay dripping OVER the dark espresso footer */}
      <ClayDripDivider variant={3} topColor="#FFFDF8" />
    </main>
  );
}
