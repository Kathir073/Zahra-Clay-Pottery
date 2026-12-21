import * as THREE from "three";

/**
 * Generates lightweight procedural clay bump and roughness textures in memory.
 * Zero external asset downloads required.
 */
export function createClayBumpTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal wheel-throwing bands
  for (let y = 0; y < size; y++) {
    const wave = Math.sin(y * 0.55) * 18 + Math.sin(y * 0.19) * 10;
    const tone = Math.max(0, Math.min(255, Math.round(128 + wave)));
    ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Fine mineral grain pores
  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = Math.random() > 0.5 ? 105 : 148;
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}
