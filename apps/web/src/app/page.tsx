import { PotteryHeroLoader } from "@/components/hero/pottery-hero-loader";
import { ClayDripDivider } from "@/components/home/clay-drip-divider";
import { DepthShowcase } from "@/components/home/depth-showcase";
import { InteractiveCollectionStage } from "@/components/home/interactive-collection-stage";
import { BrandTrustSection } from "@/components/shop/brand-trust-section";
import { FeaturedCollection } from "@/components/shop/featured-collection";
import { WholesaleBanner } from "@/components/shop/wholesale-banner";

export default function HomePage() {
  return (
    <main className="w-full">
      <PotteryHeroLoader />

      {/* Organic dripping turquoise clay glaze pouring from hero into DepthShowcase */}
      <ClayDripDivider
        variant={1}
        topColor="#5AD1C8"
        bgColor="#E9CCFA"
        gradientStops={["#48CBC1", "#6FE0D6", "#42BEB5"]}
      />

      <DepthShowcase />

      {/* Warm peach-lavender clay pouring from DepthShowcase into the 3D Lineup */}
      <ClayDripDivider
        variant={2}
        topColor="#E8D2FA"
        bgColor="#FFFDF8"
        gradientStops={["#D9B8FF", "#FFE4B5", "#D9B8FF"]}
      />

      <InteractiveCollectionStage />

      {/* Luminous mint-cream glaze pouring into the terracotta Featured Collection */}
      <ClayDripDivider
        variant={3}
        topColor="#E6FBF6"
        bgColor="#EAE0D1"
        gradientStops={["#FFF7E8", "#F4EFE4", "#E6FBF6"]}
      />

      <FeaturedCollection />

      {/* Rich warm terracotta-sand clay dripping into the Wholesale Bento */}
      <ClayDripDivider
        variant={1}
        topColor="#F5EFE6"
        bgColor="#E3FFBA"
        gradientStops={["#F5EFE6", "#EFE4D4", "#F5EFE6"]}
      />

      <WholesaleBanner />

      {/* Turquoise-lime glaze melting smoothly into Brand Trust */}
      <ClayDripDivider
        variant={2}
        topColor="#C5FFDC"
        bgColor="#FFFDF8"
        gradientStops={["#D8FF8A", "#FFE3B3", "#A8FFF0"]}
      />

      <BrandTrustSection />

      {/* Warm ivory clay dripping smoothly into the dark espresso footer */}
      <ClayDripDivider variant={3} topColor="#FFFDF8" bgColor="#211D16" />
    </main>
  );
}
