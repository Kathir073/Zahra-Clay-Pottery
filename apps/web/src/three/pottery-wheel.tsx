"use client";

import type { RefObject } from "react";
import type { Group } from "three";

interface PotteryWheelProps {
  wheelRef: RefObject<Group | null>;
}

/**
 * Multi-part artisan pottery wheel with seasoned wood/stone disc,
 * concentric centering grooves, bronze/iron rim, and grounded studio base.
 */
export function PotteryWheel({ wheelRef }: PotteryWheelProps) {
  return (
    <group position={[0, -0.06, 0]}>
      {/* Static studio pedestal / table */}
      <mesh position={[0, -0.44, 0]} receiveShadow>
        <cylinderGeometry args={[1.45, 1.55, 0.72, 48]} />
        <meshStandardMaterial color="#D8CBB8" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Splash pan outer rim */}
      <mesh position={[0, -0.05, 0]} receiveShadow castShadow>
        <torusGeometry args={[1.08, 0.055, 16, 64]} />
        <meshStandardMaterial color="#4A3A31" roughness={0.78} metalness={0.08} />
      </mesh>

      {/* Rotating wheel head group */}
      <group ref={wheelRef}>
        {/* Primary wheel head disc */}
        <mesh position={[0, 0, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.98, 1.0, 0.12, 64]} />
          <meshStandardMaterial color="#8A7663" roughness={0.82} metalness={0.08} />
        </mesh>

        {/* Subtle clay slip residue inner disc */}
        <mesh position={[0, 0.061, 0]} receiveShadow>
          <cylinderGeometry args={[0.72, 0.72, 0.004, 48]} />
          <meshStandardMaterial color="#A38368" roughness={0.88} metalness={0.02} />
        </mesh>

        {/* Concentric centering grooves */}
        {[0.32, 0.52, 0.72, 0.86].map((radius) => (
          <mesh key={radius} position={[0, 0.063, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius - 0.006, radius + 0.006, 48]} />
            <meshStandardMaterial color="#5F4F42" roughness={0.95} />
          </mesh>
        ))}

        {/* Muted bronze outer wheel collar */}
        <mesh position={[0, -0.01, 0]}>
          <cylinderGeometry args={[1.005, 1.005, 0.04, 64, 1, true]} />
          <meshStandardMaterial color="#B89A60" roughness={0.42} metalness={0.55} />
        </mesh>
      </group>
    </group>
  );
}
