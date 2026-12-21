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
  description: string;
}

export const SEQUENCE_STAGES: SequenceStage[] = [
  {
    id: "empty-wheel",
    index: 1,
    start: 0.0,
    end: 0.14,
    label: "01 / THE BEGINNING",
    heading: "Every masterpiece begins with earth.",
    description: "Before form, there is possibility.",
  },
  {
    id: "raw-clay",
    index: 2,
    start: 0.14,
    end: 0.34,
    label: "02 / BORN FROM EARTH",
    heading: "Nature is our first material.",
    description: "Honest materials. Infinite possibilities.",
  },
  {
    id: "formation",
    index: 3,
    start: 0.34,
    end: 0.58,
    label: "03 / THE ART OF MAKING",
    heading: "Where earth finds its form.",
    description: "Every curve tells a story of craftsmanship.",
  },
  {
    id: "construction",
    index: 4,
    start: 0.58,
    end: 0.84,
    label: "04 / SHAPED WITH PURPOSE",
    heading: "Crafted slowly. Made to last.",
    description: "A timeless expression of natural beauty.",
  },
  {
    id: "final-vase",
    index: 5,
    start: 0.84,
    end: 1.0,
    label: "05 / EARTH TO ELEGANCE",
    heading: "Earth. Art. Elegance.",
    description: "Handcrafted pottery for a life beautifully lived.",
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
