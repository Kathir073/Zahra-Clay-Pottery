import { beforeEach, describe, expect, it } from "vitest";
import { DEV_PRODUCTS, filterAndSortProducts, formatInr } from "@/lib/catalogue";
import { getCartCount, getCartSubtotal, useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

describe("storefront catalogue and state", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isOpen: false });
    useWishlistStore.setState({ productIds: [] });
  });

  it("formats INR prices cleanly", () => {
    expect(formatInr(2490)).toContain("2,490");
  });

  it("filters by category, search query (EN & TA), and sorts by price", () => {
    const vases = filterAndSortProducts(DEV_PRODUCTS, "decorative-vases", "", "recommended");
    expect(vases).toHaveLength(1);
    expect(vases[0]?.sku).toBe("ZHR-VS-001");

    const tamilMatch = filterAndSortProducts(DEV_PRODUCTS, "all", "நீர்", "recommended");
    expect(tamilMatch).toHaveLength(1);
    expect(tamilMatch[0]?.sku).toBe("ZHR-WP-004");

    const asc = filterAndSortProducts(DEV_PRODUCTS, "all", "", "price-asc");
    expect(asc[0]!.priceInr).toBeLessThanOrEqual(asc[asc.length - 1]!.priceInr);
  });

  it("manages variant-aware cart items and totals", () => {
    const { addItem, updateQuantity, removeItem } = useCartStore.getState();
    addItem({
      productId: "p1",
      variantId: "v1",
      name: "Amphora",
      variantLabel: "28 cm",
      priceInr: 2000,
      image: "/test.webp",
    });
    addItem({
      productId: "p1",
      variantId: "v1",
      name: "Amphora",
      variantLabel: "28 cm",
      priceInr: 2000,
      image: "/test.webp",
    });

    expect(getCartCount(useCartStore.getState().items)).toBe(2);
    expect(getCartSubtotal(useCartStore.getState().items)).toBe(4000);

    updateQuantity("p1", "v1", 3);
    expect(getCartSubtotal(useCartStore.getState().items)).toBe(6000);

    removeItem("p1", "v1");
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("toggles wishlist products reactively", () => {
    const { toggle } = useWishlistStore.getState();
    toggle("p1");
    expect(useWishlistStore.getState().has("p1")).toBe(true);
    toggle("p1");
    expect(useWishlistStore.getState().has("p1")).toBe(false);
  });
});
