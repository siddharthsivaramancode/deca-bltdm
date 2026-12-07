"use client";

import { useState } from "react";
import { extend, type ThreeElement } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, SMAA, Vignette } from "@react-three/postprocessing";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* The shared look for every 3D space (lobby and rooms): warm key light with soft shadows, a cool
   fill, ambient occlusion so objects sit IN the room instead of floating, a whisper of bloom on
   lamps, and a soft vignette. Quality steps down by itself on slow devices (and the effects turn
   off entirely), so a Chromebook still gets a smooth, good-looking room.

   Kit for set builders:
     <P color=".." line={0.04}><roundedBoxGeometry args={[w, h, d, 4, r]} /></P>
   gives a soft-cornered box (furniture, cushions, panels) that reads hand-made, not blocky. */

extend({ RoundedBoxGeometry });
declare module "@react-three/fiber" {
  interface ThreeElements {
    roundedBoxGeometry: ThreeElement<typeof RoundedBoxGeometry>;
  }
}

export type Quality = "high" | "mid" | "low";

/** Lights for a room of about `half` units across (half-width of the shadow area). */
export function StageLights({ half = 9, depth = 8, warm = "#fff1dc", sky = "#fff4e4", ground = "#b6a6d9", quality = "high" }: { half?: number; depth?: number; warm?: string; sky?: string; ground?: string; quality?: Quality }) {
  const map = quality === "high" ? 2048 : quality === "mid" ? 1024 : 512;
  return (
    <>
      <hemisphereLight args={[sky, ground, 1.15]} />
      <directionalLight
        position={[6, 11, 8]}
        intensity={2.1}
        color={warm}
        castShadow={quality !== "low"}
        shadow-mapSize={[map, map]}
        shadow-camera-left={-half}
        shadow-camera-right={half}
        shadow-camera-top={depth}
        shadow-camera-bottom={-depth}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={quality === "high" ? 6 : 3}
      />
      {/* cool bounce from the other side, so shadow sides aren't flat */}
      <directionalLight position={[-7, 5, -3]} intensity={0.45} color="#c9d8ff" />
    </>
  );
}

/** Post effects; off on low quality. */
export function StageFX({ quality }: { quality: Quality }) {
  if (quality === "low") return null;
  return (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={quality === "high" ? 1.2 : 0.8} intensity={quality === "high" ? 2.2 : 1.6} distanceFalloff={0.6} halfRes={quality !== "high"} />
      <Bloom mipmapBlur intensity={0.35} luminanceThreshold={0.85} luminanceSmoothing={0.2} />
      <Vignette eskil={false} offset={0.25} darkness={0.35} />
      <SMAA />
    </EffectComposer>
  );
}

/** Watches the frame rate and steps quality down (never back up mid-session, to avoid flicker). */
export function useStageQuality(): [Quality, (q: Quality) => void, React.ReactNode] {
  const [q, setQ] = useState<Quality>(() => {
    if (typeof navigator === "undefined") return "high";
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const touch = navigator.maxTouchPoints > 0;
    return mem <= 4 ? "low" : touch ? "mid" : "high";
  });
  const monitor = (
    <PerformanceMonitor
      onDecline={() => setQ((x) => (x === "high" ? "mid" : "low"))}
      flipflops={2}
    />
  );
  return [q, setQ, monitor];
}
