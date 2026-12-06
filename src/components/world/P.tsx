"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { hullGeometry, outlineMaterial, toon } from "./toon";

/** A cel-shaded mesh with a hand-inked outline. `line` is the outline width (0 for none). */
export function P({
  children,
  color,
  emissive,
  line = 0.035,
  ...props
}: { children: ReactNode; color: string; emissive?: string; line?: number } & Omit<
  React.ComponentProps<"mesh">,
  "children"
>) {
  const ref = useRef<THREE.Mesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m || line <= 0) return;
    const hull = new THREE.Mesh(hullGeometry(m.geometry), outlineMaterial(line * 0.9));
    hull.raycast = () => {};
    m.add(hull);
    return () => {
      m.remove(hull);
    };
  }, [line]);
  return (
    <mesh ref={ref} castShadow receiveShadow material={toon(color, emissive)} {...props}>
      {children}
    </mesh>
  );
}
