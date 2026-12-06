"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { P } from "../world/P";
import { toon } from "../world/toon";
import { DECA_BOOKS, SHELVES } from "@/lib/data/library";

/* The Library room: a warm reading room with three bookcases on the back wall, climbing in height
   from District to State to ICDC, and the librarian's desk by the window. */

export const LIB_SHELVES = [
  { level: "district" as const, x: -4.8, h: 2.5 },
  { level: "state" as const, x: -1.6, h: 3.1 },
  { level: "icdc" as const, x: 1.6, h: 3.7 },
];
export const LIB_Z = -3.7;
export const LIB_DESK: [number, number] = [5.2, -0.5];

/** Text painted on a canvas, so signs use the page's own font with no font download. */
export function Sign({ text, w, h, color = "#2b2440", position }: { text: string; w: number; h: number; color?: string; position: [number, number, number] }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    const g = c.getContext("2d")!;
    const font = getComputedStyle(document.body).fontFamily || "sans-serif";
    let size = c.height * 0.62;
    g.font = `800 ${size}px ${font}`;
    while (g.measureText(text).width > c.width * 0.86 && size > 10) g.font = `800 ${(size -= 4)}px ${font}`;
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text, w, h, color]);
  return (
    <mesh position={position}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

const FILL = ["#e9c49a", "#c4bdf2", "#9fd6e8", "#f5a9b8", "#a6dcc8", "#f7d774", "#ffb27a", "#8fb8f5"];

function Bookcase({ level, x, h }: (typeof LIB_SHELVES)[number]) {
  const shelf = SHELVES.find((s) => s.level === level)!;
  const real = DECA_BOOKS.filter((b) => b.level === level).length;
  const rows = Math.round(h / 0.78);
  const W = 2.4;
  return (
    <group position={[x, 0, LIB_Z]}>
      {/* the case */}
      <P color="#a8714b" position={[0, h / 2, -0.32]} line={0.04}>
        <boxGeometry args={[W, h, 0.1]} />
      </P>
      {[-1, 1].map((s) => (
        <P key={s} color="#b98560" position={[(s * W) / 2, h / 2, 0]} line={0.035}>
          <boxGeometry args={[0.12, h, 0.7]} />
        </P>
      ))}
      {Array.from({ length: rows + 1 }, (_, r) => (
        <P key={r} color="#c99a74" position={[0, (r * h) / rows + 0.03, 0]} line={0.03}>
          <boxGeometry args={[W, 0.08, 0.7]} />
        </P>
      ))}
      {/* books on every row; the eye-level row in this level's colours holds DECA's real years */}
      {Array.from({ length: rows }, (_, r) => {
        const y0 = (r * h) / rows + 0.07;
        const eye = r === Math.min(1, rows - 1);
        const count = eye ? Math.max(real, 6) : 7 + ((r * 3) % 4);
        let cx = -W / 2 + 0.16;
        return Array.from({ length: count }, (_, k) => {
          const w = 0.14 + ((k * 7 + r * 3) % 4) * 0.025;
          const bh = 0.42 + ((k * 5 + r) % 4) * 0.06;
          const lean = !eye && k === count - 1 ? 0.25 : 0;
          const px = cx + w / 2;
          cx += w + 0.02;
          if (cx > W / 2 - 0.08) return null;
          const c = eye ? shelf.spines[k % shelf.spines.length] : FILL[(k + r * 2) % FILL.length];
          return (
            <P key={`${r}-${k}`} color={c} position={[px, y0 + bh / 2, 0.02]} rotation={[0, 0, lean]} line={0.018}>
              <boxGeometry args={[w, bh, 0.5]} />
            </P>
          );
        });
      })}
      {/* the level's sign on top */}
      <P color={shelf.color} position={[0, h + 0.38, 0.05]} line={0.035}>
        <boxGeometry args={[1.5, 0.55, 0.1]} />
      </P>
      <Sign text={shelf.name} w={1.4} h={0.48} position={[0, h + 0.38, 0.11]} />
    </group>
  );
}

export function LibrarySet() {
  return (
    <group>
      {/* floor, walls, rug */}
      <P color="#c99068" position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      <P color="#e7dcf7" position={[0, 2.8, -4.6]} line={0.05}>
        <boxGeometry args={[16, 6, 0.25]} />
      </P>
      {[-1, 1].map((s) => (
        <P key={s} color="#efe4fb" position={[s * 8.1, 1.4, -0.6]} line={0.05}>
          <boxGeometry args={[0.25, 2.8, 12]} />
        </P>
      ))}
      <P color="#8fb8f5" position={[-1.6, 0.02, 1.4]} line={0.03}>
        <cylinderGeometry args={[2.6, 2.6, 0.04, 40]} />
      </P>
      <P color="#c4d8fa" position={[-1.6, 0.04, 1.4]} line={0}>
        <cylinderGeometry args={[1.9, 1.9, 0.04, 40]} />
      </P>
      {LIB_SHELVES.map((s) => (
        <Bookcase key={s.level} {...s} />
      ))}
      {/* window behind the librarian */}
      <group position={[5.2, 3.0, -4.45]}>
        <P color="#ffffff" line={0.04}>
          <boxGeometry args={[2.0, 1.6, 0.08]} />
        </P>
        <P color="#bfe3f5" position={[0, 0, 0.05]} line={0}>
          <boxGeometry args={[1.8, 1.4, 0.02]} />
        </P>
        <mesh position={[0, 0, 0.07]} material={toon("#ffffff")}>
          <boxGeometry args={[0.07, 1.4, 0.02]} />
        </mesh>
      </group>
      {/* the librarian's desk, a lamp and a stack of returns */}
      <group position={[LIB_DESK[0], 0, LIB_DESK[1]]}>
        <P color="#b98560" position={[0, 0.5, 0]} line={0.04}>
          <boxGeometry args={[2.2, 1.0, 0.8]} />
        </P>
        <P color="#8f5f40" position={[0, 1.03, 0]} line={0.03}>
          <boxGeometry args={[2.4, 0.07, 0.95]} />
        </P>
        {["#f5a9b8", "#f7d774", "#a6dcc8"].map((c, i) => (
          <P key={c} color={c} position={[-0.7, 1.13 + i * 0.1, 0.05]} rotation={[0, i * 0.3, 0]} line={0.015}>
            <boxGeometry args={[0.55, 0.09, 0.4]} />
          </P>
        ))}
        <P color="#2f9b78" position={[0.75, 1.35, -0.1]} line={0.02}>
          <coneGeometry args={[0.22, 0.25, 16]} />
        </P>
        <P color="#8f5f40" position={[0.75, 1.15, -0.1]} line={0.015}>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
        </P>
      </group>
      {/* a reading armchair and plant */}
      <group position={[-6.5, 0, 2.6]} rotation={[0, 0.9, 0]}>
        <P color="#f5a9b8" position={[0, 0.35, 0]} line={0.035}>
          <boxGeometry args={[1.0, 0.5, 0.9]} />
        </P>
        <P color="#f5a9b8" position={[0, 0.85, -0.38]} line={0.035}>
          <boxGeometry args={[1.0, 0.8, 0.2]} />
        </P>
      </group>
      <group position={[6.9, 0, 2.8]}>
        <P color="#e86f5b" position={[0, 0.3, 0]} line={0.03}>
          <cylinderGeometry args={[0.3, 0.24, 0.6, 16]} />
        </P>
        <P color="#7fcfb5" position={[0, 0.95, 0]} line={0.03}>
          <sphereGeometry args={[0.5, 16, 12]} />
        </P>
      </group>
    </group>
  );
}
