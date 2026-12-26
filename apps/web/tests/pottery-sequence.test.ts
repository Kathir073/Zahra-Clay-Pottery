import { describe, expect, it } from "vitest";
import {
  SEQUENCE_STAGES,
  buildFrameUrl,
  clamp01,
  getFrameIndex,
  getSequenceStage,
  type AnimationManifest,
} from "@/animations/pottery-sequence";

const MOCK_MANIFEST: AnimationManifest = {
  id: "zahra-pottery-formation",
  frameCount: 360,
  framePattern: "frame_{index}.webp",
  padLength: 4,
  startIndex: 1,
  fpsEstimate: 24,
  durationSeconds: 15,
  backgroundColor: "#211B17",
  assetBaseUrl: "/animations/pottery",
  variants: {
    desktop: { path: "desktop", width: 1600, height: 900, totalBytes: 1000 },
    mobile: { path: "mobile", width: 960, height: 540, totalBytes: 500 },
  },
  posters: {
    first: "posters/first.webp",
    final: "posters/final.webp",
  },
};

describe("pottery-sequence", () => {
  it("clamps scroll progress safely", () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("maps scroll progress deterministically to frame indices", () => {
    expect(getFrameIndex(0, 360)).toBe(0);
    expect(getFrameIndex(1, 360)).toBe(359);
    expect(getFrameIndex(0.5, 360)).toBe(180);
    // Reverse scroll returns exact same index
    const forward = getFrameIndex(0.42, 360);
    const _after = getFrameIndex(0.95, 360);
    expect(_after).toBeGreaterThan(forward);
    expect(getFrameIndex(0.42, 360)).toBe(forward);
  });

  it("builds padded desktop and mobile frame URLs", () => {
    expect(buildFrameUrl(MOCK_MANIFEST, "desktop", 0)).toBe(
      "/animations/pottery/desktop/frame_0001.webp"
    );
    expect(buildFrameUrl(MOCK_MANIFEST, "mobile", 359)).toBe(
      "/animations/pottery/mobile/frame_0360.webp"
    );
  });

  it("covers all 5 editorial storytelling stages", () => {
    expect(SEQUENCE_STAGES).toHaveLength(5);
    expect(getSequenceStage(0.05).id).toBe("our-earth");
    expect(getSequenceStage(0.25).id).toBe("natural-clay");
    expect(getSequenceStage(0.45).id).toBe("craftsmanship");
    expect(getSequenceStage(0.7).id).toBe("our-tradition");
    expect(getSequenceStage(0.95).id).toBe("your-home");
  });
});
