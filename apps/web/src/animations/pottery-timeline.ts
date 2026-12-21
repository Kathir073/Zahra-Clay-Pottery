export interface PotteryStage {
  id: string;
  index: number;
  start: number;
  end: number;
  eyebrow: string;
  heading: string;
  description: string;
}

export const POTTERY_STAGES: PotteryStage[] = [
  {
    id: "empty-wheel",
    index: 1,
    start: 0.0,
    end: 0.12,
    eyebrow: "Stage 01 — The Empty Wheel",
    heading: "Every masterpiece begins with earth.",
    description: "A quiet studio, a steady wheel, and the stillness before creation.",
  },
  {
    id: "arrival",
    index: 2,
    start: 0.12,
    end: 0.25,
    eyebrow: "Stage 02 — Arrival of Clay",
    heading: "Raw earth meets the wheel.",
    description: "Natural wet clay lands softly at the center, heavy with potential.",
  },
  {
    id: "centering",
    index: 3,
    start: 0.25,
    end: 0.38,
    eyebrow: "Stage 03 — Centering",
    heading: "Balance found in motion.",
    description: "Steady pressure guides the irregular mound into a calm, centered dome.",
  },
  {
    id: "opening",
    index: 4,
    start: 0.38,
    end: 0.5,
    eyebrow: "Stage 04 — Opening",
    heading: "Forming the heart within.",
    description: "A gentle depression opens the interior cavity while preserving a solid base.",
  },
  {
    id: "pulling",
    index: 5,
    start: 0.5,
    end: 0.68,
    eyebrow: "Stage 05 — Pulling the Walls",
    heading: "Rising from the wheel.",
    description: "Walls draw upward with even thickness and subtle throwing rings.",
  },
  {
    id: "sculpting",
    index: 6,
    start: 0.68,
    end: 0.82,
    eyebrow: "Stage 06 — Sculpting the Form",
    heading: "Defining shoulder, neck, and rim.",
    description: "The silhouette settles into a timeless, hand-thrown ceramic vessel.",
  },
  {
    id: "craftsmanship",
    index: 7,
    start: 0.82,
    end: 0.94,
    eyebrow: "Stage 07 — Final Craftsmanship",
    heading: "Shaped by hand. Defined by time.",
    description: "The wheel slows as every curve and rim edge reaches quiet harmony.",
  },
  {
    id: "reveal",
    index: 8,
    start: 0.94,
    end: 1.0,
    eyebrow: "ZAHRA — From Earth to Elegance",
    heading: "Earth. Art. Elegance.",
    description: "A stylized passage of time reveals the fired matte terracotta vessel.",
  },
];

export interface PotteryTimelineState {
  progress: number;
  stage: PotteryStage;
  clayVisible: boolean;
  clayDropOffset: number;
  clayScale: number;
  clayOffsetX: number;
  wheelSpeed: number;
  /** 0 = wet raw clay, 1 = fired matte terracotta (stylized reveal) */
  finishBlend: number;
  /** Normalized morph weight between the 6 vessel profiles */
  profileWeights: {
    lump: number;
    centered: number;
    opened: number;
    pulled: number;
    sculpted: number;
    finished: number;
  };
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function getActiveStage(progress: number): PotteryStage {
  const p = clamp01(progress);
  for (let i = POTTERY_STAGES.length - 1; i >= 0; i--) {
    const stage = POTTERY_STAGES[i];
    if (stage && p >= stage.start) return stage;
  }
  return POTTERY_STAGES[0]!;
}

/**
 * Deterministic, pure mapping from normalized scroll progress [0, 1]
 * to every animated property in the signature pottery wheel scene.
 */
export function evaluatePotteryTimeline(rawProgress: number): PotteryTimelineState {
  const p = clamp01(rawProgress);
  const stage = getActiveStage(p);

  // Clay arrival: invisible until 0.11, drops gently from 0.11 → 0.22
  const arrivalT = smoothstep(0.11, 0.22, p);
  const clayVisible = p >= 0.11;
  const clayDropOffset = lerp(1.35, 0, arrivalT);
  const clayScale = lerp(0.001, 1, smoothstep(0.1, 0.14, p));
  const clayOffsetX = lerp(0.22, 0, smoothstep(0.14, 0.34, p));

  // Wheel rotation: steady spin through shaping, slows to a calm stop in Stage 07–08
  const wheelSlow = smoothstep(0.8, 0.96, p);
  const wheelSpeed = lerp(1.9, 0.08, wheelSlow);

  // Stylized passage-of-time wet clay → fired terracotta reveal in Stage 08
  const finishBlend = smoothstep(0.88, 0.99, p);

  // Sequential profile blend weights (always sum to 1.0)
  const wCentered = smoothstep(0.23, 0.38, p);
  const wOpened = smoothstep(0.36, 0.5, p);
  const wPulled = smoothstep(0.48, 0.68, p);
  const wSculpted = smoothstep(0.66, 0.82, p);
  const wFinished = smoothstep(0.8, 0.94, p);

  const lump = 1 - wCentered;
  const centered = wCentered * (1 - wOpened);
  const opened = wOpened * (1 - wPulled);
  const pulled = wPulled * (1 - wSculpted);
  const sculpted = wSculpted * (1 - wFinished);
  const finished = wFinished;

  // Cinematic camera orbit & framing across the journey
  const tOpen = smoothstep(0.32, 0.52, p);
  const tSculpt = smoothstep(0.62, 0.82, p);
  const tReveal = smoothstep(0.86, 1.0, p);

  const angle = lerp(-0.35, 0.55, p) + lerp(0, 0.25, tSculpt);
  const radius = lerp(3.4, 2.75, tOpen) + lerp(0, 0.45, tReveal);
  const camY = lerp(2.05, 1.85, tOpen) - lerp(0, 0.35, tSculpt) + lerp(0, 0.1, tReveal);

  const cameraPosition: [number, number, number] = [
    Math.sin(angle) * radius,
    camY,
    Math.cos(angle) * radius,
  ];

  const targetY = lerp(0.18, 0.58, tSculpt) + lerp(0, 0.08, tReveal);
  const cameraTarget: [number, number, number] = [0, targetY, 0];

  return {
    progress: p,
    stage,
    clayVisible,
    clayDropOffset,
    clayScale,
    clayOffsetX,
    wheelSpeed,
    finishBlend,
    profileWeights: {
      lump,
      centered,
      opened,
      pulled,
      sculpted,
      finished,
    },
    cameraPosition,
    cameraTarget,
  };
}
