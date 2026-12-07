"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { P } from "./P";
import { toon, INK } from "./toon";

export interface CharacterHandle {
  root: THREE.Group;
  /** phase advances with distance walked; amount = 0..1 how much it's walking */
  pose: (phase: number, amount: number, time: number) => void;
}

/** A round little case-runner with a briefcase. Original design, built from primitives. */
export const Character = forwardRef<
  CharacterHandle,
  { color: string; scale?: number; briefcase?: boolean; children?: React.ReactNode }
>(function Character({ color, scale = 1, briefcase = true, children }, ref) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);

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
        {/* arms */}
        <group ref={armL} position={[-0.275, 0.25, 0]}>
          <P color={color} position={[0, -0.12, 0]} line={0.02}>
            <capsuleGeometry args={[0.045, 0.17, 4, 8]} />
          </P>
        </group>
        <group ref={armR} position={[0.275, 0.25, 0]}>
          <P color={color} position={[0, -0.12, 0]} line={0.02}>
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
