"use client";

import { useMemo } from "react";
import * as THREE from "three";

export interface LabelLine {
  t: string;
  /** Line height as a fraction of the label height. */
  size: number;
  color?: string;
}

const cache = new Map<string, THREE.CanvasTexture>();

function makeTexture(lines: LabelLine[], bg: string, ratio: number): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = JSON.stringify([lines, bg, Math.round(ratio * 100)]);
  const hit = cache.get(key);
  if (hit) return hit;
  const W = 512;
  const H = Math.max(32, Math.round(W / ratio));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const total = lines.reduce((a, l) => a + l.size * 1.2, 0) * H;
  let y = (H - total) / 2;
  for (const l of lines) {
    const px = l.size * H;
    g.font = `800 ${px}px ui-rounded, "Nunito", system-ui, sans-serif`;
    g.fillStyle = l.color ?? "#2b2540";
    const wide = g.measureText(l.t).width;
    if (wide > W * 0.92) g.font = `800 ${(px * W * 0.92) / wide}px ui-rounded, "Nunito", system-ui, sans-serif`;
    g.fillText(l.t, W / 2, y + px * 0.6);
    y += px * 1.2;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}

/** A flat sign with painted text, facing +z. */
export function Label({ w, h, lines, bg = "#fff6e9", ...props }: { w: number; h: number; lines: LabelLine[]; bg?: string } & Omit<React.ComponentProps<"mesh">, "children">) {
  const tex = useMemo(() => makeTexture(lines, bg, w / h), [lines, bg, w, h]);
  return (
    <mesh raycast={() => {}} {...props}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} color={tex ? "#ffffff" : bg} toneMapped={false} />
    </mesh>
  );
}
