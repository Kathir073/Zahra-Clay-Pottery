import * as THREE from "three";
import type { PotteryTimelineState } from "@/animations/pottery-timeline";

/**
 * Each profile defines a closed radial cross-section loop:
 * [radius, height] sampled from bottom-outer-center → outer wall → rim → inner wall → inner base center.
 * Fixed point count guarantees topology-consistent morphing with zero tearing or popping.
 */
export type ProfilePoint = [number, number];

function buildClosedProfile(
  outerPoints: ProfilePoint[],
  wallThickness: number,
  innerFloorHeight: number,
  stepsPerSide: number
): ProfilePoint[] {
  const sampleCurve = (pts: ProfilePoint[], count: number): ProfilePoint[] => {
    const out: ProfilePoint[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const scaled = t * (pts.length - 1);
      const idx = Math.floor(scaled);
      const next = Math.min(idx + 1, pts.length - 1);
      const f = scaled - idx;
      const p0 = pts[idx]!;
      const p1 = pts[next]!;
      out.push([p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]);
    }
    return out;
  };

  const outer = sampleCurve(outerPoints, stepsPerSide);
  const inner: ProfilePoint[] = [];

  // Walk down from rim back to interior floor center
  for (let i = outer.length - 1; i >= 0; i--) {
    const [r, y] = outer[i]!;
    if (i === outer.length - 1) {
      // Rounded rim top
      inner.push([Math.max(0.02, r - wallThickness * 0.5), y + wallThickness * 0.18]);
    } else if (i === 0) {
      // Inner center floor point
      inner.push([0.004, innerFloorHeight]);
    } else {
      const tFloor = Math.max(0, (y - innerFloorHeight) / (outer[outer.length - 1]![1] || 1));
      const innerR = Math.max(0.02, r - wallThickness);
      const innerY = innerFloorHeight + Math.max(0, y - innerFloorHeight) * (0.94 + 0.06 * tFloor);
      inner.push([innerR, innerY]);
    }
  }

  return [...outer, ...inner];
}

export interface ClayProfiles {
  lump: ProfilePoint[];
  centered: ProfilePoint[];
  opened: ProfilePoint[];
  pulled: ProfilePoint[];
  sculpted: ProfilePoint[];
  finished: ProfilePoint[];
  profilePointCount: number;
}

export function createClayProfiles(stepsPerSide = 22): ClayProfiles {
  // Stage 02: Irregular-feeling raw clay lump resting on wheel
  const lump = buildClosedProfile(
    [
      [0.004, 0],
      [0.44, 0],
      [0.48, 0.08],
      [0.46, 0.2],
      [0.39, 0.34],
      [0.26, 0.44],
      [0.08, 0.47],
      [0.01, 0.47],
    ],
    0.16,
    0.36,
    stepsPerSide
  );

  // Stage 03: Centered mound
  const centered = buildClosedProfile(
    [
      [0.004, 0],
      [0.46, 0],
      [0.49, 0.11],
      [0.46, 0.24],
      [0.38, 0.36],
      [0.25, 0.45],
      [0.12, 0.48],
      [0.02, 0.48],
    ],
    0.15,
    0.34,
    stepsPerSide
  );

  // Stage 04: Opening the central cavity
  const opened = buildClosedProfile(
    [
      [0.004, 0],
      [0.43, 0],
      [0.47, 0.12],
      [0.46, 0.28],
      [0.41, 0.42],
      [0.34, 0.52],
      [0.26, 0.56],
    ],
    0.095,
    0.12,
    stepsPerSide
  );

  // Stage 05: Pulling the walls upward
  const pulled = buildClosedProfile(
    [
      [0.004, 0],
      [0.34, 0],
      [0.42, 0.18],
      [0.47, 0.42],
      [0.42, 0.66],
      [0.32, 0.86],
      [0.27, 0.98],
    ],
    0.068,
    0.08,
    stepsPerSide
  );

  // Stage 06: Sculpting the luxury amphora silhouette
  const sculpted = buildClosedProfile(
    [
      [0.004, 0],
      [0.31, 0],
      [0.38, 0.16],
      [0.52, 0.44],
      [0.49, 0.72],
      [0.28, 0.94],
      [0.22, 1.12],
      [0.29, 1.24],
    ],
    0.052,
    0.07,
    stepsPerSide
  );

  // Stage 07–08: Final refined vessel profile
  const finished = buildClosedProfile(
    [
      [0.004, 0],
      [0.3, 0],
      [0.36, 0.16],
      [0.53, 0.46],
      [0.5, 0.74],
      [0.26, 0.96],
      [0.21, 1.16],
      [0.3, 1.28],
    ],
    0.044,
    0.065,
    stepsPerSide
  );

  return {
    lump,
    centered,
    opened,
    pulled,
    sculpted,
    finished,
    profilePointCount: stepsPerSide * 2,
  };
}

/**
 * Allocate a single reusable BufferGeometry with fixed vertex/index topology.
 */
export function createClayBufferGeometry(
  radialSegments: number,
  profilePointCount: number
): THREE.BufferGeometry {
  const ringStride = radialSegments + 1;
  const vertexCount = profilePointCount * ringStride;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i < profilePointCount; i++) {
    const v = i / (profilePointCount - 1);
    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const idx = i * ringStride + j;
      uvs[idx * 2] = u * 2;
      uvs[idx * 2 + 1] = v * 2;
    }
  }

  for (let i = 0; i < profilePointCount - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

/**
 * Mutate the existing BufferGeometry vertex positions in-place for the current scroll state.
 * Zero allocations per frame.
 */
export function updateClayGeometry(
  geometry: THREE.BufferGeometry,
  profiles: ClayProfiles,
  weights: PotteryTimelineState["profileWeights"],
  radialSegments: number,
  progress: number
): void {
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;
  const ringStride = radialSegments + 1;
  const count = profiles.profilePointCount;

  // Subtle horizontal throwing rings peak during wall-pulling & soften slightly at finish
  const ringIntensity =
    weights.pulled * 0.009 + weights.sculpted * 0.005 + weights.finished * 0.0025;
  // Subtle organic irregularity on the raw lump fades out as clay centers
  const wobbleIntensity = weights.lump * 0.045 + weights.centered * 0.012;

  for (let i = 0; i < count; i++) {
    const rBase =
      profiles.lump[i]![0] * weights.lump +
      profiles.centered[i]![0] * weights.centered +
      profiles.opened[i]![0] * weights.opened +
      profiles.pulled[i]![0] * weights.pulled +
      profiles.sculpted[i]![0] * weights.sculpted +
      profiles.finished[i]![0] * weights.finished;

    const yBase =
      profiles.lump[i]![1] * weights.lump +
      profiles.centered[i]![1] * weights.centered +
      profiles.opened[i]![1] * weights.opened +
      profiles.pulled[i]![1] * weights.pulled +
      profiles.sculpted[i]![1] * weights.sculpted +
      profiles.finished[i]![1] * weights.finished;

    const throwingRing = Math.sin(yBase * 46) * ringIntensity;

    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const organicWobble =
        wobbleIntensity > 0.0001
          ? (Math.sin(theta * 3 + yBase * 6) * 0.6 + Math.cos(theta * 2 - progress * 4) * 0.4) *
            wobbleIntensity *
            Math.min(1, rBase * 3)
          : 0;

      const r = Math.max(0.003, rBase + throwingRing + organicWobble);
      const offset = (i * ringStride + j) * 3;
      arr[offset] = Math.cos(theta) * r;
      arr[offset + 1] = yBase;
      arr[offset + 2] = Math.sin(theta) * r;
    }
  }

  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
}
