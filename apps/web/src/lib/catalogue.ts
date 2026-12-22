import type { Locale } from "@/lib/i18n";

export interface ProductVariant {
  id: string;
  label: string;
  priceInr: number;
  stock: number;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: Record<Locale, string>;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  categorySlug: string;
  material: string;
  dimensions: string;
  priceInr: number;
  compareAtPriceInr?: number;
  image: string;
  secondaryImage?: string;
  featured: boolean;
  isNew: boolean;
  inStock: boolean;
  variants: ProductVariant[];
}

export const CATEGORIES: ProductCategory[] = [
  { id: "all", slug: "all", name: { en: "All Products", ta: "அனைத்து பொருட்கள்" } },
  {
    id: "vases",
    slug: "decorative-vases",
    name: { en: "Decorative Vases", ta: "அலங்கார குவளைகள்" },
  },
  {
    id: "cookware",
    slug: "clay-cookware",
    name: { en: "Clay Cookware", ta: "மண் சமையல் பாத்திரம்" },
  },
  { id: "tableware", slug: "tableware", name: { en: "Tableware", ta: "உணவு பாத்திரங்கள்" } },
  { id: "water-pots", slug: "water-pots", name: { en: "Water Pots", ta: "நீர் பானைகள்" } },
  { id: "planters", slug: "planters", name: { en: "Planters", ta: "செடி தொட்டிகள்" } },
  { id: "home-decor", slug: "home-decor", name: { en: "Home Decor", ta: "வீட்டு அலங்காரம்" } },
  {
    id: "gifts",
    slug: "gift-collections",
    name: { en: "Gift Collections", ta: "பரிசுத் தொகுப்புகள்" },
  },
];

/**
 * Clearly marked development preview fixtures.
 * Will be replaced by live Flask /api/v1/products + Neon PostgreSQL data.
 */
export const DEV_PRODUCTS: Product[] = [
  {
    id: "dev-zahra-amphora",
    slug: "zahra-signature-amphora",
    sku: "ZHR-VS-001",
    name: { en: "ZAHRA Signature Amphora", ta: "ZAHRA சிறப்பு கலசம்" },
    description: {
      en: "Wheel-thrown natural clay vase with a tapered neck and soft matte finish.",
      ta: "சக்கரத்தில் வனையப்பட்ட இயற்கை மண் குவளை, மென்மையான மேட் பூச்சுடன்.",
    },
    categorySlug: "decorative-vases",
    material: "Natural Brown Clay",
    dimensions: "28 cm × 16 cm",
    priceInr: 2490,
    compareAtPriceInr: 2990,
    image: "/animations/pottery/posters/final.webp",
    secondaryImage: "/animations/pottery/posters/first.webp",
    featured: true,
    isNew: true,
    inStock: true,
    variants: [
      { id: "v-natural-m", label: "Natural Matte / 28 cm", priceInr: 2490, stock: 12 },
      { id: "v-natural-l", label: "Natural Matte / 36 cm", priceInr: 3290, stock: 6 },
    ],
  },
  {
    id: "dev-earthen-table-vessel",
    slug: "earthen-table-vessel",
    sku: "ZHR-HD-002",
    name: { en: "Earthen Table Vessel", ta: "மண் மேசைப் பாத்திரம்" },
    description: {
      en: "Minimal sculptural vessel for calm dining tables and sunlit shelves.",
      ta: "அமைதியான உணவு மேசை மற்றும் வீட்டு அலங்காரத்திற்கான எளிய மண் பாத்திரம்.",
    },
    categorySlug: "home-decor",
    material: "Fired Terracotta",
    dimensions: "20 cm × 15 cm",
    priceInr: 1790,
    image: "/animations/pottery/posters/final.webp",
    featured: true,
    isNew: false,
    inStock: true,
    variants: [{ id: "v-earth-s", label: "Standard / 20 cm", priceInr: 1790, stock: 9 }],
  },
  {
    id: "dev-studio-planter",
    slug: "studio-ribbed-planter",
    sku: "ZHR-PL-003",
    name: { en: "Studio Ribbed Planter", ta: "ஸ்டுடியோ செடி தொட்டி" },
    description: {
      en: "Breathable handcrafted clay planter with subtle wheel-thrown grooves.",
      ta: "இயற்கை காற்றோட்டம் கொண்ட கைவினை மண் செடி தொட்டி.",
    },
    categorySlug: "planters",
    material: "Natural Terracotta",
    dimensions: "18 cm × 18 cm",
    priceInr: 1390,
    image: "/animations/pottery/posters/final.webp",
    featured: true,
    isNew: true,
    inStock: true,
    variants: [
      { id: "v-planter-18", label: "18 cm", priceInr: 1390, stock: 15 },
      { id: "v-planter-24", label: "24 cm", priceInr: 1890, stock: 8 },
    ],
  },
  {
    id: "dev-heritage-water-pot",
    slug: "heritage-cooling-pot",
    sku: "ZHR-WP-004",
    name: { en: "Heritage Water Pot", ta: "பாரம்பரிய நீர் பானை" },
    description: {
      en: "Naturally porous clay water vessel crafted for everyday slow living.",
      ta: "அன்றாடப் பயன்பாட்டிற்கான இயற்கை மண் நீர் பானை.",
    },
    categorySlug: "water-pots",
    material: "Unfired Porous Clay",
    dimensions: "26 cm × 22 cm",
    priceInr: 1650,
    image: "/animations/pottery/posters/final.webp",
    featured: true,
    isNew: false,
    inStock: false,
    variants: [{ id: "v-pot-5l", label: "5 Litres", priceInr: 1650, stock: 0 }],
  },
];

export type SortOption = "recommended" | "price-asc" | "price-desc" | "newest";

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function filterAndSortProducts(
  products: Product[],
  categorySlug: string,
  query: string,
  sort: SortOption
): Product[] {
  const q = query.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchesCat = categorySlug === "all" || p.categorySlug === categorySlug;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      p.name.en.toLowerCase().includes(q) ||
      p.name.ta.toLowerCase().includes(q) ||
      p.material.toLowerCase().includes(q) ||
      p.categorySlug.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q)
    );
  });

  const sorted = [...filtered];
  if (sort === "price-asc") sorted.sort((a, b) => a.priceInr - b.priceInr);
  if (sort === "price-desc") sorted.sort((a, b) => b.priceInr - a.priceInr);
  if (sort === "newest") sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  return sorted;
}
