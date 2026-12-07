"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { P } from "./P";
import { toon, INK } from "./toon";
import { lookOf, type Look } from "@/lib/profile";

export interface CharacterHandle {
  root: THREE.Group;
  /** phase advances with distance walked; amount = 0..1 how much it's walking */
  pose: (phase: number, amount: number, time: number) => void;
}

const GOLD = "#f7c948";
const CREAM = "#fff6e9";

let blazerGeo: THREE.LatheGeometry | null = null;
/** An open shell hugging the bean's capsule from the feet up to the collar. */
function getBlazerGeo() {
  if (blazerGeo) return blazerGeo;
  const pts: THREE.Vector2[] = [];
  const R = 0.262;
  const bottom = -0.14;
  const top = 0.31;
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const y = bottom + ((top - bottom) * i) / n;
    // body is a capsule: straight above y=0.09, round below
    const dy = Math.max(0, 0.09 - y);
    const r = Math.sqrt(Math.max(0.0004, R * R - dy * dy));
    pts.push(new THREE.Vector2(i === 0 ? 0.001 : r, y));
  }
  blazerGeo = new THREE.LatheGeometry(pts, 28);
  return blazerGeo;
}

function Blazer({ color }: { color: string }) {
  const geo = getBlazerGeo();
  const front = 0.262;
  return (
    <group>
      <P color={color} line={0.024}>
        <primitive object={geo} attach="geometry" />
      </P>
      {/* shirt panel */}
      <P color={CREAM} position={[0, 0.17, front + 0.002]} rotation={[-0.05, 0, 0]} line={0}>
        <boxGeometry args={[0.1, 0.22, 0.012]} />
      </P>
      {/* lapels */}
      {[-1, 1].map((s) => (
        <P key={s} color={color} position={[s * 0.085, 0.19, front - 0.005]} rotation={[0, -s * 0.33, s * -0.28]} line={0.012}>
          <boxGeometry args={[0.07, 0.22, 0.02]} />
        </P>
      ))}
      {/* buttons */}
      <mesh position={[0, 0.02, front - 0.004]} material={toon(INK)} scale={[1, 1, 0.5]}>
        <sphereGeometry args={[0.014, 8, 8]} />
      </mesh>
      <mesh position={[0, -0.05, front - 0.016]} material={toon(INK)} scale={[1, 1, 0.5]}>
        <sphereGeometry args={[0.014, 8, 8]} />
      </mesh>
    </group>
  );
}

function Neckwear({ kind, color, z }: { kind: Look["neck"]; color: string; z: number }) {
  if (kind === "tie")
    return (
      <group position={[0, 0, z + 0.012]}>
        <P color={color} position={[0, 0.26, 0]} line={0.01}>
          <boxGeometry args={[0.05, 0.04, 0.016]} />
        </P>
        <P color={color} position={[0, 0.14, 0]} rotation={[0, 0, Math.PI]} line={0.01}>
          <cylinderGeometry args={[0.04, 0.016, 0.17, 4, 1]} />
        </P>
      </group>
    );
  if (kind === "bow")
    return (
      <group position={[0, 0.265, z + 0.016]}>
        {[-1, 1].map((s) => (
          <P key={s} color={color} position={[s * 0.045, 0, 0]} rotation={[0, 0, (-s * Math.PI) / 2]} line={0.01}>
            <coneGeometry args={[0.045, 0.07, 4]} />
          </P>
        ))}
        <P color={color} line={0.01}>
          <sphereGeometry args={[0.028, 10, 10]} />
        </P>
      </group>
    );
  if (kind === "scarf")
    return (
      <group>
        <P color={color} position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} line={0.015}>
          <torusGeometry args={[0.262, 0.05, 8, 28]} />
        </P>
        <P color={color} position={[0.1, 0.17, z + 0.02]} rotation={[0, 0, -0.08]} line={0.015}>
          <boxGeometry args={[0.075, 0.21, 0.03]} />
        </P>
      </group>
    );
  return null;
}

function Glasses({ kind }: { kind: "round" | "square" }) {
  const sq = kind === "square";
  return (
    <group position={[0, 0.5, 0.238]}>
      {[-0.085, 0.085].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, sq ? Math.PI / 4 : 0]} material={toon(INK)}>
          <torusGeometry args={sq ? [0.058, 0.009, 6, 4] : [0.052, 0.009, 6, 18]} />
        </mesh>
      ))}
      <mesh position={[0, 0.005, 0]} material={toon(INK)}>
        <boxGeometry args={[0.04, 0.01, 0.01]} />
      </mesh>
    </group>
  );
}

function Hat({ kind, color }: { kind: Exclude<Look["hat"], "none">; color: string }) {
  if (kind === "cap")
    return (
      <group>
        <P color={color} position={[0, 0.53, 0]} line={0.02}>
          <sphereGeometry args={[0.265, 18, 10, 0, Math.PI * 2, 0, 1.05]} />
        </P>
        <P color={color} position={[0, 0.645, 0.27]} rotation={[0.18, 0, 0]} scale={[1, 1, 0.65]} line={0.015}>
          <cylinderGeometry args={[0.14, 0.14, 0.014, 18]} />
        </P>
      </group>
    );
  if (kind === "beanie")
    return (
      <group>
        <P color={color} position={[0, 0.53, 0]} line={0.02}>
          <sphereGeometry args={[0.262, 18, 10, 0, Math.PI * 2, 0, 1.25]} />
        </P>
        <P color={CREAM} position={[0, 0.614, 0]} rotation={[Math.PI / 2, 0, 0]} line={0.015}>
          <torusGeometry args={[0.249, 0.032, 8, 28]} />
        </P>
        <P color={CREAM} position={[0, 0.83, 0]} line={0.015}>
          <sphereGeometry args={[0.05, 10, 10]} />
        </P>
      </group>
    );
  return (
    <group>
      <P color={color} position={[0, 0.705, 0]} line={0.02}>
        <cylinderGeometry args={[0.22, 0.22, 0.02, 22]} />
      </P>
      <P color={color} position={[0, 0.81, 0]} line={0.02}>
        <cylinderGeometry args={[0.13, 0.14, 0.2, 18]} />
      </P>
      <P color="#f28b82" position={[0, 0.745, 0]} line={0}>
        <cylinderGeometry args={[0.1445, 0.1455, 0.045, 18]} />
      </P>
    </group>
  );
}

/** A round little case-runner with a briefcase. Original design, built from primitives.
    `look` dresses the bean (blazer, tie, glasses, DECA pin, hat). Missing fields fall back to a plain bean. */
export const Character = forwardRef<
  CharacterHandle,
  { color: string; scale?: number; briefcase?: boolean; look?: Partial<Look> | null; children?: React.ReactNode }
>(function Character({ color, scale = 1, briefcase = true, look, children }, ref) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);

  const L = useMemo(() => lookOf(look), [look]);
  const dressed = L.blazer !== "none";
  const sleeve = dressed ? L.blazer : color;
  const front = dressed ? 0.262 : 0.252;

  useImperativeHandle(ref, () => ({
    get root() {
      return root.current!;
    },
    pose(phase, amount, time) {
      const swing = Math.sin(phase) * 0.7 * amount;
      if (legL.current) legL.current.rotation.x = swing;
      if (legR.current) legR.current.rotation.x = -swing;
      if (armL.current) armL.current.rotation.x = -swing * 0.8;
      if (armR.current) armR.current.rotation.x = swing * 0.6;
      if (body.current) {
        body.current.position.y = 0.42 + Math.abs(Math.sin(phase)) * 0.07 * amount + Math.sin(time * 2) * 0.012 * (1 - amount);
        body.current.rotation.z = Math.sin(phase) * 0.06 * amount;
        body.current.rotation.x = 0.1 * amount;
      }
      // blink every few seconds
      if (eyes.current) eyes.current.scale.y = time % 3.6 < 0.12 ? 0.1 : 1;
    },
  }));

  return (
    <group ref={root} scale={scale}>
      {[
        [legL, -0.1],
        [legR, 0.1],
      ].map(([r, x]) => (
        <group key={x as number} ref={r as React.RefObject<THREE.Group>} position={[x as number, 0.32, 0]}>
          <P color={INK} position={[0, -0.16, 0]} line={0}>
            <capsuleGeometry args={[0.05, 0.18, 4, 8]} />
          </P>
          <P color="#fff6e9" position={[0, -0.25, 0.04]} line={0.015}>
            <sphereGeometry args={[0.072, 12, 12]} />
          </P>
        </group>
      ))}
      <group ref={body} position={[0, 0.42, 0]}>
        <P color={color} position={[0, 0.3, 0]} line={0.026}>
          <capsuleGeometry args={[0.25, 0.42, 8, 20]} />
        </P>
        {/* face */}
        <group ref={eyes} position={[0, 0.5, 0.225]}>
          {[-0.085, 0.085].map((x) => (
            <mesh key={x} position={[x, 0, 0]} material={toon(INK)} scale={[1, 1.35, 0.6]}>
              <sphereGeometry args={[0.04, 12, 12]} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0.38, 0.245]} material={toon("#f28b82")} scale={[1.6, 0.6, 0.5]}>
          <sphereGeometry args={[0.03, 10, 10]} />
        </mesh>
        {/* collar: it's a business event */}
        <P color="#fff6e9" position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]} line={0.015}>
          <torusGeometry args={[0.25, 0.03, 8, 28]} />
        </P>
        {/* outfit */}
        {dressed && <Blazer color={L.blazer} />}
        <Neckwear kind={L.neck} color={L.neckColor} z={front} />
        {L.pin && (
          <mesh position={[0.118, 0.17, 0.236]} rotation={[0, 0.45, 0]} material={toon(GOLD, "#8a6a10")} scale={[1, 1, 0.45]}>
            <sphereGeometry args={[0.024, 12, 12]} />
          </mesh>
        )}
        {L.glasses !== "none" && <Glasses kind={L.glasses} />}
        {L.hat !== "none" && <Hat kind={L.hat} color={L.hatColor} />}
        {/* arms */}
        <group ref={armL} position={[-0.275, 0.25, 0]}>
          <P color={sleeve} position={[0, -0.12, 0]} line={0.02}>
            <capsuleGeometry args={[0.045, 0.17, 4, 8]} />
          </P>
        </group>
        <group ref={armR} position={[0.275, 0.25, 0]}>
          <P color={sleeve} position={[0, -0.12, 0]} line={0.02}>
            <capsuleGeometry args={[0.045, 0.17, 4, 8]} />
          </P>
          {/* briefcase */}
          <group position={[0.02, -0.3, 0.02]} visible={briefcase}>
            <P color="#9a6a4f" line={0.02}>
              <boxGeometry args={[0.1, 0.18, 0.24]} />
            </P>
            <P color="#f7d774" position={[0, 0.1, 0]} line={0}>
              <boxGeometry args={[0.03, 0.03, 0.1]} />
            </P>
          </group>
        </group>
        {children}
      </group>
      {/* soft blob shadow, always readable on the curve */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.3, 24]} />
        <meshBasicMaterial color={INK} transparent opacity={0.16} depthWrite={false} />
      </mesh>
    </group>
  );
});
