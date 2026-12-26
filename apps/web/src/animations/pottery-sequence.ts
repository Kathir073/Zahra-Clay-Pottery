export interface AnimationVariant {
  path: string;
  width: number;
  height: number;
  totalBytes: number;
}

export interface AnimationManifest {
  id: string;
  frameCount: number;
  framePattern: string;
  padLength: number;
  startIndex: number;
  fpsEstimate: number;
  durationSeconds: number;
  backgroundColor: string;
  assetBaseUrl: string;
  variants: {
    desktop: AnimationVariant;
    mobile: AnimationVariant;
  };
  posters: {
    first: string;
    final: string;
  };
  boundary?: {
    exactHashMatch: boolean;
    meanPixelDiff: number;
    duplicatesRemoved: number;
  };
}

export interface SequenceStage {
  id: string;
  index: number;
  start: number;
  end: number;
  label: string;
  heading: string;
  accentWord?: string;
  accentColor?: string;
  description: string;
  tamil: string;
}

export const SEQUENCE_STAGES: SequenceStage[] = [
  {
    id: "our-earth",
    index: 1,
    start: 0.0,
    end: 0.14,
    label: "ROOTED IN OUR SOIL",
    heading: "Everything Begins with Earth.",
    accentWord: "Earth",
    accentColor: "#E58B4B",
    description: "From the soil we love, something beautiful begins.",
    tamil: "மண்ணில் தொடங்கும் அழகு",
  },
  {
    id: "natural-clay",
    index: 2,
    start: 0.14,
    end: 0.34,
    label: "A GIFT FROM NATURE",
    heading: "From Nature, With Love.",
    accentWord: "Love",
    accentColor: "#E8B85C",
    description: "Bringing the beauty of clay into our everyday lives.",
    tamil: "மண்ணின் மணம்",
  },
  {
    id: "craftsmanship",
    index: 3,
    start: 0.34,
    end: 0.58,
    label: "MADE WITH CARE",
    heading: "Shaped by Hand. Made with Love.",
    accentWord: "Love",
    accentColor: "#FFE1B0",
    description: "Every curve tells a story of care and tradition.",
    tamil: "அன்பால் உருவாகும் கலை",
  },
  {
    id: "our-tradition",
    index: 4,
    start: 0.58,
    end: 0.84,
    label: "OUR SOIL. OUR CULTURE.",
    heading: "Old Traditions. New Beginnings.",
    accentWord: "Traditions",
    accentColor: "#E8B85C",
    description: "Bringing the beauty of our traditions into today's homes.",
    tamil: "நம் மண். நம் மரபு.",
  },
  {
    id: "your-home",
    index: 5,
    start: 0.84,
    end: 1.0,
    label: "FROM OUR SOIL TO YOUR HOME",
    heading: "Bring Tradition Home.",
    accentWord: "Tradition",
    accentColor: "#E58B4B",
    description: "Beautiful clay products for your kitchen, home and everyday life.",
    tamil: "ஒவ்வொரு வீட்டிலும் நம் மரபு",
  },
];

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function getFrameIndex(progress: number, totalFrames: number): number {
  if (totalFrames <= 1) return 0;
  const p = clamp01(progress);
  return Math.max(0, Math.min(totalFrames - 1, Math.round(p * (totalFrames - 1))));
}

export function getSequenceStage(progress: number): SequenceStage {
  const p = clamp01(progress);
  for (let i = SEQUENCE_STAGES.length - 1; i >= 0; i--) {
    const stage = SEQUENCE_STAGES[i];
    if (stage && p >= stage.start) return stage;
  }
  return SEQUENCE_STAGES[0]!;
}

export function getAssetBaseUrl(manifest: AnimationManifest): string {
  const override = process.env.NEXT_PUBLIC_ANIMATION_ASSET_BASE_URL?.trim();
  if (override && override.length > 0) {
    return override.replace(/\/+$/, "");
  }
  return manifest.assetBaseUrl.replace(/\/+$/, "");
}

export function buildFrameUrl(
  manifest: AnimationManifest,
  variant: "desktop" | "mobile",
  zeroBasedIndex: number
): string {
  const base = getAssetBaseUrl(manifest);
  const frameNumber = manifest.startIndex + zeroBasedIndex;
  const padded = String(frameNumber).padStart(manifest.padLength, "0");
  const filename = manifest.framePattern.replace("{index}", padded);
  return `${base}/${manifest.variants[variant].path}/${filename}`;
}
