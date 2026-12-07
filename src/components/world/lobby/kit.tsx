"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { P } from "../P";
import { toon, toonGradient } from "../toon";
import type { Stage } from "@/lib/xp";

export type V3 = [number, number, number];
export type { Stage };

/** A soft-cornered, inked box: the basic furniture block. */
export function RB({
  size,
  r = 0.05,
  color,
  emissive,
  line = 0.03,
  ...props
}: { size: V3; r?: number; color: string; emissive?: string; line?: number } & Omit<React.ComponentProps<"mesh">, "children">) {
  return (
    <P color={color} emissive={emissive} line={line} {...props}>
      <roundedBoxGeometry args={[size[0], size[1], size[2], 3, Math.min(r, size[0] / 2.1, size[1] / 2.1, size[2] / 2.1)]} />
    </P>
  );
}

/** A flat, un-lit sheet (light patches, beams). */
export function Glow({ color, opacity, children, ...props }: { color: string; opacity: number; children: ReactNode } & Omit<React.ComponentProps<"mesh">, "children">) {
  return (
    <mesh renderOrder={2} raycast={() => {}} {...props}>
      {children}
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
}

export interface Item {
  p: V3;
  s?: V3;
  r?: V3;
  c?: string;
}

let twoSided: THREE.MeshToonMaterial | null = null;
export function twoSidedToon() {
  if (!twoSided) twoSided = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: toonGradient(), side: THREE.DoubleSide });
  return twoSided;
}

/** Instanced copies of one geometry (pass the geometry as the child). `items` must be stable. */
export function Inst({ items, color = "#ffffff", double = false, shadow = true, children }: { items: Item[]; color?: string; double?: boolean; shadow?: boolean; children: ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const colored = items.some((i) => i.c);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(...(it.r ?? [0, 0, 0]));
      o.scale.set(...(it.s ?? [1, 1, 1]));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (it.c) m.setColorAt(i, c.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh
      key={items.length + (colored ? "c" : "")}
      ref={ref}
      args={[undefined, undefined, items.length]}
      material={double ? twoSidedToon() : toon(colored ? "#ffffff" : color)}
      castShadow={shadow}
      receiveShadow
      frustumCulled={false}
    >
      {children}
    </instancedMesh>
  );
}

/* ---------------- small set pieces ---------------- */

const LEAVES = [0, 1, 2, 3, 4, 5, 6].map((i) => (i / 7) * Math.PI * 2);

export function Plant({ pot = "#c4bdf2", kind = "bush", s = 1 }: { pot?: string; kind?: "bush" | "palm"; s?: number }) {
  return (
    <group scale={s}>
      <P color={pot} position={[0, 0.28, 0]} line={0.03}>
        <cylinderGeometry args={[0.3, 0.23, 0.56, 16]} />
      </P>
      <P color={pot} position={[0, 0.58, 0]} line={0.025}>
        <cylinderGeometry args={[0.34, 0.34, 0.1, 16]} />
      </P>
      <mesh position={[0, 0.63, 0]} material={toon("#6b4b3a")}>
        <cylinderGeometry args={[0.28, 0.28, 0.02, 14]} />
      </mesh>
      {kind === "bush" ? (
        [[0, 0.98, 0, 0.42], [0.26, 1.28, 0.05, 0.3], [-0.24, 1.32, -0.05, 0.3], [0.02, 1.52, 0.02, 0.24]].map(([px, py, pz, r], j) => (
          <P key={j} color={j % 2 ? "#6fb488" : "#8cc98a"} position={[px, py, pz]} line={0.025}>
            <icosahedronGeometry args={[r, 1]} />
          </P>
        ))
      ) : (
        <>
          <mesh position={[0, 1.0, 0]} material={toon("#8a6a4a")}>
            <cylinderGeometry args={[0.05, 0.07, 0.8, 8]} />
          </mesh>
          {LEAVES.map((a, i) => (
            <group key={i} rotation={[0, a, 0]} position={[0, 1.38, 0]}>
              <P color={i % 2 ? "#6fb488" : "#8cc98a"} position={[0.3, -0.06, 0]} rotation={[0, 0, -0.75]} scale={[0.5, 1.35, 0.16]} line={0.02}>
                <sphereGeometry args={[0.22, 10, 8]} />
              </P>
            </group>
          ))}
        </>
      )}
    </group>
  );
}

/** Framed picture, drawn flat on a wall facing +z. */
export function Art({ w = 0.8, h = 0.95, kind = 0, frame = "#c99a74" }: { w?: number; h?: number; kind?: number; frame?: string }) {
  const sky = ["#9fd6e8", "#f5a9b8", "#c4bdf2"][kind % 3];
  return (
    <group>
      <RB size={[w, h, 0.07]} r={0.03} color={frame} line={0.03} />
      <RB size={[w - 0.14, h - 0.14, 0.04]} r={0.01} color="#fff6e9" position={[0, 0, 0.03]} line={0} />
      <mesh position={[0, 0.02, 0.055]} material={toon(sky)}>
        <planeGeometry args={[w - 0.24, h - 0.24]} />
      </mesh>
      {kind % 3 === 0 && (
        <>
          <mesh position={[-0.08, 0.14, 0.06]} material={toon("#f7d774")}>
            <circleGeometry args={[0.13, 20]} />
          </mesh>
          <mesh position={[0, -0.22, 0.062]} material={toon("#8cc98a")} scale={[1.6, 0.7, 1]}>
            <circleGeometry args={[0.22, 20, 0, Math.PI]} />
          </mesh>
        </>
      )}
      {kind % 3 === 1 && (
        <>
          <mesh position={[0, 0.08, 0.06]} material={toon("#e86f5b")}>
            <circleGeometry args={[0.18, 4]} />
          </mesh>
          <mesh position={[0, -0.2, 0.062]} material={toon("#fff6e9")} scale={[2, 0.4, 1]}>
            <circleGeometry args={[0.12, 16]} />
          </mesh>
        </>
      )}
      {kind % 3 === 2 && (
        <>
          <mesh position={[-0.1, 0.0, 0.06]} material={toon("#7fcfb5")}>
            <circleGeometry args={[0.16, 20]} />
          </mesh>
          <mesh position={[0.1, -0.1, 0.062]} material={toon("#f7d774")}>
            <circleGeometry args={[0.12, 20]} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Hanging pendant lamp with a glowing bulb. */
export function Pendant({ y = 3.5, rod = 4, shade = "#f7d774", s = 1 }: { y?: number; rod?: number; shade?: string; s?: number }) {
  return (
    <group position={[0, y, 0]} scale={s}>
      <mesh position={[0, rod / 2 + 0.2, 0]} material={toon("#2b2540")}>
        <cylinderGeometry args={[0.012, 0.012, rod, 6]} />
      </mesh>
      <P color={shade} position={[0, 0.12, 0]} line={0.02}>
        <cylinderGeometry args={[0.1, 0.4, 0.3, 20, 1, true]} />
      </P>
      <mesh position={[0, 0.0, 0]} material={toon("#fff3c4", "#ffd978")}>
        <sphereGeometry args={[0.16, 14, 12]} />
      </mesh>
    </group>
  );
}

/** Chandelier: ring with glowing candle bulbs. */
export function Chandelier({ y = 3.7, rod = 3.2, metal = "#f7c948", arms = 6, s = 1 }: { y?: number; rod?: number; metal?: string; arms?: number; s?: number }) {
  return (
    <group position={[0, y, 0]} scale={s}>
      <mesh position={[0, rod / 2, 0]} material={toon("#2b2540")}>
        <cylinderGeometry args={[0.014, 0.014, rod, 6]} />
      </mesh>
      <P color={metal} line={0.02} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.05, 8, 28]} />
      </P>
      <P color={metal} position={[0, -0.12, 0]} line={0.02}>
        <coneGeometry args={[0.16, 0.34, 10]} />
      </P>
      {Array.from({ length: arms }).map((_, i) => {
        const a = (i / arms) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62]}>
            <mesh position={[0, 0.12, 0]} material={toon("#fff6e9")}>
              <cylinderGeometry args={[0.035, 0.035, 0.18, 8]} />
            </mesh>
            <mesh position={[0, 0.27, 0]} material={toon("#fff3c4", "#ffd978")}>
              <sphereGeometry args={[0.07, 10, 8]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
