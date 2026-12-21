import { describe, expect, it } from "vitest";
import {
  POTTERY_STAGES,
  clamp01,
  evaluatePotteryTimeline,
  getActiveStage,
} from "@/animations/pottery-timeline";
import {
  createClayBufferGeometry,
  createClayProfiles,
  updateClayGeometry,
} from "@/three/clay-geometry";

describe("pottery-timeline", () => {
  it("clamps out-of-range progress values", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(1.8)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("begins with an empty wheel and ends with the luxury reveal", () => {
    const start = evaluatePotteryTimeline(0);
    expect(start.clayVisible).toBe(false);
    expect(start.stage.id).toBe("empty-wheel");
    expect(start.finishBlend).toBe(0);

    const end = evaluatePotteryTimeline(1);
    expect(end.clayVisible).toBe(true);
    expect(end.stage.id).toBe("reveal");
    expect(end.finishBlend).toBeCloseTo(1, 3);
  });

  it("is deterministic for forward and reverse scrolling", () => {
    const forward = evaluatePotteryTimeline(0.62);
    const _later = evaluatePotteryTimeline(0.95);
    const backward = evaluatePotteryTimeline(0.62);

    expect(_later.stage.id).toBe("reveal");
    expect(backward).toEqual(forward);
  });

  it("covers all 8 stages sequentially", () => {
    expect(POTTERY_STAGES).toHaveLength(8);
    expect(getActiveStage(0.05).index).toBe(1);
    expect(getActiveStage(0.18).index).toBe(2);
    expect(getActiveStage(0.3).index).toBe(3);
    expect(getActiveStage(0.45).index).toBe(4);
    expect(getActiveStage(0.6).index).toBe(5);
    expect(getActiveStage(0.75).index).toBe(6);
    expect(getActiveStage(0.88).index).toBe(7);
    expect(getActiveStage(0.98).index).toBe(8);
  });

  it("produces consistent finite vertex positions with fixed topology", () => {
    const radialSegments = 24;
    const profiles = createClayProfiles(14);
    const geometry = createClayBufferGeometry(radialSegments, profiles.profilePointCount);
    const pos = geometry.getAttribute("position");

    const samples = [0.15, 0.32, 0.45, 0.6, 0.78, 0.96];
    for (const p of samples) {
      const state = evaluatePotteryTimeline(p);
      updateClayGeometry(geometry, profiles, state.profileWeights, radialSegments, p);

      const arr = pos.array as Float32Array;
      for (let i = 0; i < arr.length; i++) {
        expect(Number.isFinite(arr[i])).toBe(true);
      }
    }

    geometry.dispose();
  });
});
