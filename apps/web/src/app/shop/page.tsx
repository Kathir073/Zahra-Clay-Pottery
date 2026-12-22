import type { Metadata } from "next";
import { ShopCatalogue } from "@/components/shop/shop-catalogue";

export const metadata: Metadata = {
  title: "Shop All Pottery — ZAHRA",
  description: "Explore handcrafted clay pottery, vases, cookware, planters, and tableware.",
};

export default function ShopPage() {
  return (
    <main>
      <ShopCatalogue />
    </main>
  );
}
