"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { evaluatePotteryTimeline } from "@/animations/pottery-timeline";
import {
  createClayBufferGeometry,
  createClayProfiles,
  updateClayGeometry,
} from "@/three/clay-geometry";
import { createClayBumpTexture } from "@/three/clay-textures";
import { PotteryWheel } from "@/three/pottery-wheel";

const WET_CLAY_COLOR = new THREE.Color("#7E4D36");
const FIRED_TERRACOTTA_COLOR = new THREE.Color("#B66D48");

interface SceneContentProps {
  progressRef: MutableRefObject<number>;
  isMobile: boolean;
}

function SceneContent({ progressRef, isMobile }: SceneContentProps) {
  const { camera } = useThree();
  const wheelRef = useRef<THREE.Group>(null);
  const clayMeshRef = useRef<THREE.Mesh>(null);
  const clayMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const lastProgressRef = useRef<number>(-1);
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const colorScratch = useMemo(() => new THREE.Color(), []);

  const radialSegments = isMobile ? 36 : 64;
  const stepsPerSide = isMobile ? 16 : 22;

  const profiles = useMemo(() => createClayProfiles(stepsPerSide), [stepsPerSide]);
  const clayGeometry = useMemo(
    () => createClayBufferGeometry(radialSegments, profiles.profilePointCount),
    [radialSegments, profiles.profilePointCount]
  );
  const bumpTexture = useMemo(() => createClayBumpTexture(), []);

  useEffect(() => {
    return () => {
      clayGeometry.dispose();
      bumpTexture?.dispose();
    };
  }, [clayGeometry, bumpTexture]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const state = evaluatePotteryTimeline(progressRef.current);

    // Continuous smooth rotation on the pottery wheel
    if (wheelRef.current) {
      wheelRef.current.rotation.y += state.wheelSpeed * delta;
    }

    // Update clay transform and vertex buffer only when progress meaningfully changes
    if (clayMeshRef.current) {
      clayMeshRef.current.visible = state.clayVisible;
      clayMeshRef.current.position.set(state.clayOffsetX, state.clayDropOffset, 0);
      clayMeshRef.current.scale.setScalar(state.clayScale);
      clayMeshRef.current.rotation.y += state.wheelSpeed * delta;
    }

    if (Math.abs(state.progress - lastProgressRef.current) > 0.0005) {
      updateClayGeometry(
        clayGeometry,
        profiles,
        state.profileWeights,
        radialSegments,
        state.progress
      );
      lastProgressRef.current = state.progress;
    }

    // Stylized passage-of-time wet clay → fired matte terracotta material transition
    if (clayMaterialRef.current) {
      colorScratch.copy(WET_CLAY_COLOR).lerp(FIRED_TERRACOTTA_COLOR, state.finishBlend);
      clayMaterialRef.current.color.copy(colorScratch);
      clayMaterialRef.current.roughness = 0.34 + state.finishBlend * 0.46;
      clayMaterialRef.current.metalness = 0.04 * (1 - state.finishBlend);
    }

    // Smooth camera orbit & framing
    camera.position.lerp(
      targetVec.set(state.cameraPosition[0], state.cameraPosition[1], state.cameraPosition[2]),
      Math.min(1, delta * 5)
    );
    camera.lookAt(state.cameraTarget[0], state.cameraTarget[1], state.cameraTarget[2]);
  });

  return (
    <>
      <color attach="background" args={["#F5EFE6"]} />
      <fog attach="fog" args={["#F5EFE6", 6.5, 13]} />

      {/* Warm balanced artisan studio lighting */}
      <hemisphereLight args={["#FFF8EE", "#C9B39A", 0.72]} />
      <directionalLight
        position={[3.8, 5.2, 3.4]}
        intensity={2.1}
        color="#FFF1DC"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={15}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-3.5, 2.2, -2.5]} intensity={0.65} color="#E6D6C2" />

      {/* Procedural studio environment reflections (no external HDRI download) */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.8}
          position={[0, 5, 2]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[6, 4, 1]}
          color="#FFF5E6"
        />
        <Lightformer
          form="circle"
          intensity={1.2}
          position={[-4, 2, -2]}
          scale={3}
          color="#E7D3BA"
        />
      </Environment>

      <PotteryWheel wheelRef={wheelRef} />

      <mesh ref={clayMeshRef} geometry={clayGeometry} castShadow receiveShadow visible={false}>
        <meshStandardMaterial
          ref={clayMaterialRef}
          color="#7E4D36"
          roughness={0.34}
          metalness={0.04}
          bumpMap={bumpTexture}
          bumpScale={0.012}
          side={THREE.DoubleSide}
        />
      </mesh>

      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.34}
        scale={3.6}
        blur={2.2}
        far={2.2}
        color="#38271F"
        resolution={isMobile ? 256 : 512}
      />
    </>
  );
}

interface PotterySceneProps {
  progressRef: MutableRefObject<number>;
  isMobile: boolean;
  onContextLost?: () => void;
}

export function PotteryScene({ progressRef, isMobile, onContextLost }: PotterySceneProps) {
  return (
    <Canvas
      shadows={!isMobile}
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [-1.15, 2.05, 3.2], fov: 36, near: 0.1, far: 30 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost?.();
        });
      }}
    >
      <SceneContent progressRef={progressRef} isMobile={isMobile} />
    </Canvas>
  );
}
