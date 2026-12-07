"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { P } from "../../world/P";
import { INK, toon } from "../../world/toon";
import "../../world/Stage"; // registers <roundedBoxGeometry>

/* The furniture kit for the room sets: soft-cornered boxes, desks with legs and drawers, chairs with
   backs, wall trim, rugs, bulletin boards, bookshelves, lamps, plants, cables. All materials come
   from toon() (cached) and small repeated things (books, pins) are instanced. */

export type V3 = [number, number, number];

type MeshRest = Omit<React.ComponentProps<"mesh">, "children" | "color">;

/** A rounded box. `size` = [w, h, d], `r` = corner radius. */
export function RB({ size, r = 0.03, color, line = 0.03, emissive, ...rest }: { size: V3; r?: number; color: string; line?: number; emissive?: string } & MeshRest) {
  const rr = Math.max(0.002, Math.min(r, Math.min(size[0], size[1], size[2]) / 2 - 0.001));
  return (
    <P color={color} line={line} emissive={emissive} {...rest}>
      <roundedBoxGeometry args={[size[0], size[1], size[2], 3, rr]} />
    </P>
  );
}

/** A tapered round leg. */
function Leg({ x, z, h, color = "#8f5f40", r = 0.03 }: { x: number; z: number; h: number; color?: string; r?: number }) {
  return (
    <P color={color} position={[x, h / 2, z]} line={0.012}>
      <cylinderGeometry args={[r, r * 0.7, h, 8]} />
    </P>
  );
}

/* ---------------- seating and desks ---------------- */

/** A chair with a padded seat, a curved-corner back, rails and legs. The back is on its +z side. */
export function Chair({ position, rotation = 0, color = "#7fcfb5", wood = "#8f5f40", h = 1 }: { position: V3; rotation?: number; color?: string; wood?: string; h?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={h}>
      <RB size={[0.48, 0.07, 0.46]} r={0.03} color={color} position={[0, 0.45, 0]} line={0.025} />
      <RB size={[0.42, 0.04, 0.4]} r={0.02} color={wood} position={[0, 0.4, 0]} line={0.01} />
      <RB size={[0.46, 0.34, 0.05]} r={0.035} color={color} position={[0, 0.78, 0.21]} rotation={[-0.08, 0, 0]} line={0.025} />
      {[-0.19, 0.19].map((x) => (
        <P key={x} color={wood} position={[x, 0.66, 0.21]} line={0.01}>
          <cylinderGeometry args={[0.022, 0.022, 0.5, 6]} />
        </P>
      ))}
      {[-0.18, 0.18].map((x) => [-0.17, 0.17].map((z) => <Leg key={`${x}${z}`} x={x} z={z} h={0.42} color={wood} r={0.025} />))}
    </group>
  );
}

/** A stool: round padded seat on legs. */
export function Stool({ position, color = "#f5a9b8", h = 0.5 }: { position: V3; color?: string; h?: number }) {
  return (
    <group position={position}>
      <P color={color} position={[0, h, 0]} line={0.02}>
        <cylinderGeometry args={[0.2, 0.19, 0.08, 18]} />
      </P>
      {[0, 1, 2].map((i) => (
        <P key={i} color="#8f5f40" position={[Math.sin((i / 3) * 6.283) * 0.12, h / 2, Math.cos((i / 3) * 6.283) * 0.12]} rotation={[Math.cos((i / 3) * 6.283) * 0.12, 0, -Math.sin((i / 3) * 6.283) * 0.12]} line={0.01}>
          <cylinderGeometry args={[0.02, 0.016, h, 6]} />
        </P>
      ))}
    </group>
  );
}

/** A desk. `kind="school"` has a book rack under the top; `"office"` has a drawer pedestal on one side. */
export function Desk({
  position,
  rotation = 0,
  w = 1.2,
  d = 0.7,
  h = 0.75,
  top = "#e9c49a",
  body = "#b98560",
  kind = "school",
  side = 1,
}: {
  position: V3;
  rotation?: number;
  w?: number;
  d?: number;
  h?: number;
  top?: string;
  body?: string;
  kind?: "school" | "office";
  side?: 1 | -1;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[w, 0.06, d]} r={0.025} color={top} position={[0, h - 0.03, 0]} line={0.03} />
      {kind === "school" ? (
        <>
          {[-1, 1].map((sx) => [-1, 1].map((sz) => <Leg key={`${sx}${sz}`} x={sx * (w / 2 - 0.07)} z={sz * (d / 2 - 0.07)} h={h - 0.06} r={0.028} />))}
          {/* a rack under the top, with a book and a notebook in it */}
          <RB size={[w - 0.2, 0.025, d - 0.16]} r={0.01} color={body} position={[0, h - 0.3, 0]} line={0.012} />
          <RB size={[0.26, 0.05, 0.2]} r={0.012} color="#9fd6e8" position={[-w * 0.2, h - 0.265, 0]} line={0.01} />
          <RB size={[0.2, 0.03, 0.15]} r={0.01} color="#f5a9b8" position={[w * 0.12, h - 0.28, 0.02]} rotation={[0, 0.2, 0]} line={0.01} />
          {/* side stretchers */}
          {[-1, 1].map((sx) => (
            <RB key={sx} size={[0.025, 0.035, d - 0.2]} r={0.01} color={body} position={[sx * (w / 2 - 0.07), 0.2, 0]} line={0.008} />
          ))}
        </>
      ) : (
        <>
          {/* drawer pedestal */}
          <RB size={[w * 0.34, h - 0.06, d - 0.06]} r={0.025} color={body} position={[side * (w / 2 - w * 0.17 - 0.02), (h - 0.06) / 2, 0]} line={0.03} />
          {[0.2, 0.5, 0.78].map((f, i) => {
            const hh = (h - 0.06) * 0.27;
            return (
              <group key={i} position={[side * (w / 2 - w * 0.17 - 0.02), (h - 0.06) * (1 - f) + 0.02 - (h - 0.06) * 0.0, d / 2 - 0.02]}>
                <RB size={[w * 0.3, hh, 0.03]} r={0.012} color={top} line={0.012} />
                <mesh position={[0, 0, 0.025]} material={toon("#f7d774")}>
                  <boxGeometry args={[0.1, 0.025, 0.02]} />
                </mesh>
              </group>
            );
          })}
          {/* the open side: panel and a modesty back */}
          <RB size={[0.04, h - 0.06, d - 0.08]} r={0.015} color={body} position={[-side * (w / 2 - 0.04), (h - 0.06) / 2, 0]} line={0.02} />
          <RB size={[w * 0.6, h * 0.5, 0.03]} r={0.012} color={body} position={[-side * (w * 0.2), h * 0.55, -d / 2 + 0.06]} line={0.015} />
        </>
      )}
    </group>
  );
}

/* ---------------- things on desks ---------------- */

export function PaperStack({ position, n = 4, rotation = 0, color = "#ffffff" }: { position: V3; n?: number; rotation?: number; color?: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <RB key={i} size={[0.3, 0.012, 0.4]} r={0.004} color={i % 3 === 2 ? "#fbeedd" : color} position={[((i * 5) % 3) * 0.008 - 0.008, 0.008 + i * 0.013, 0]} rotation={[0, ((i * 7) % 5) * 0.05 - 0.1, 0]} line={0.006} />
      ))}
    </group>
  );
}

/** A desk lamp with a glowing bulb. */
export function DeskLamp({ position, rotation = 0, shade = "#e86f5b" }: { position: V3; rotation?: number; shade?: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <P color="#3a3554" position={[0, 0.02, 0]} line={0.012}>
        <cylinderGeometry args={[0.1, 0.12, 0.04, 16]} />
      </P>
      <mesh position={[0, 0.2, 0]} material={toon(INK)}>
        <cylinderGeometry args={[0.012, 0.012, 0.36, 6]} />
      </mesh>
      <group position={[0, 0.38, 0]} rotation={[0, 0, 0.5]}>
        <mesh position={[0.02, 0.0, 0]} material={toon(INK)}>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
        </mesh>
        <group position={[0.1, 0.1, 0]} rotation={[0, 0, -1.9]}>
          <P color={shade} line={0.015}>
            <coneGeometry args={[0.12, 0.2, 14, 1, true]} />
          </P>
          <mesh position={[0, -0.06, 0]} material={toon("#fff3c4", "#fff3c4")}>
            <sphereGeometry args={[0.05, 10, 8]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function Apple({ position, color = "#e86f5b" }: { position: V3; color?: string }) {
  return (
    <group position={position}>
      <P color={color} position={[0, 0.08, 0]} line={0.015}>
        <sphereGeometry args={[0.09, 14, 10]} />
      </P>
      <mesh position={[0, 0.18, 0]} rotation={[0, 0, 0.3]} material={toon("#6b4a34")}>
        <cylinderGeometry args={[0.01, 0.01, 0.06, 5]} />
      </mesh>
      <mesh position={[0.04, 0.19, 0]} scale={[1, 0.4, 0.6]} material={toon("#5fb98f")}>
        <sphereGeometry args={[0.04, 8, 6]} />
      </mesh>
    </group>
  );
}

export function PencilCup({ position, color = "#9fd6e8" }: { position: V3; color?: string }) {
  const C = ["#f7c948", "#e86f5b", "#7fcfb5", "#c4bdf2"];
  return (
    <group position={position}>
      <P color={color} position={[0, 0.07, 0]} line={0.012}>
        <cylinderGeometry args={[0.06, 0.05, 0.14, 12]} />
      </P>
      {C.map((c, i) => (
        <mesh key={c} position={[Math.sin(i * 1.7) * 0.025, 0.2, Math.cos(i * 1.7) * 0.02]} rotation={[Math.cos(i * 1.7) * 0.2, 0, Math.sin(i * 1.7) * 0.2]} material={toon(c)}>
          <cylinderGeometry args={[0.009, 0.009, 0.18, 5]} />
        </mesh>
      ))}
    </group>
  );
}

export function Bell({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <P color="#3a3554" position={[0, 0.015, 0]} line={0.01}>
        <cylinderGeometry args={[0.09, 0.1, 0.03, 14]} />
      </P>
      <P color="#f7d774" emissive="#f7d774" position={[0, 0.06, 0]} line={0.012}>
        <sphereGeometry args={[0.08, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </P>
    </group>
  );
}

/** A cable that wanders across the floor (or a desk) through the given points. */
export function Cable({ pts, color = INK, r = 0.014 }: { pts: V3[]; color?: string; r?: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts]);
  return (
    <mesh material={toon(color)} receiveShadow>
      <tubeGeometry args={[curve, 24, r, 5]} />
    </mesh>
  );
}

/* ---------------- walls and floors ---------------- */

/** Wainscoting (panelled lower wall), chair rail and crown molding along a wall. The wall's front
    faces local +z; rotate the group to put it on a side wall. `len` runs along local x. */
export function WallTrim({
  position,
  rotation = 0,
  len = 16,
  wain = 1.1,
  top = 5.4,
  color = "#e9d6c0",
  rail = "#fff6e9",
  crown = "#fff6e9",
  panelEvery = 1.5,
  crownOn = true,
}: {
  position: V3;
  rotation?: number;
  len?: number;
  wain?: number;
  top?: number;
  color?: string;
  rail?: string;
  crown?: string;
  panelEvery?: number;
  crownOn?: boolean;
}) {
  const n = Math.max(1, Math.round(len / panelEvery));
  const pw = len / n;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {wain > 0.3 && (
        <>
          <RB size={[len, wain, 0.05]} r={0.012} color={color} position={[0, wain / 2, 0.025]} line={0.02} />
          {Array.from({ length: n }, (_, i) => (
            <RB key={i} size={[pw - 0.22, wain - 0.32, 0.03]} r={0.012} color={rail} position={[-len / 2 + pw * (i + 0.5), wain / 2 - 0.02, 0.06]} line={0.012} />
          ))}
          <RB size={[len, 0.07, 0.1]} r={0.02} color={rail} position={[0, wain + 0.02, 0.05]} line={0.02} />
        </>
      )}
      {crownOn && (
        <>
          <RB size={[len, 0.14, 0.14]} r={0.04} color={crown} position={[0, top - 0.07, 0.07]} line={0.025} />
          <RB size={[len, 0.05, 0.22]} r={0.02} color={crown} position={[0, top - 0.17, 0.1]} line={0.015} />
        </>
      )}
    </group>
  );
}

/** A rug: a rounded slab with a border and an inner field. */
export function Rug({ position, w, d, field = "#f5a9b8", border = "#fff6e9", rotation = 0, stripe }: { position: V3; w: number; d: number; field?: string; border?: string; rotation?: number; stripe?: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[w, 0.014, d]} r={0.006} color={border} position={[0, 0.007, 0]} line={0} />
      <RB size={[w - 0.16, 0.018, d - 0.16]} r={0.006} color={field} position={[0, 0.009, 0]} line={0} />
      {stripe && <RB size={[w - 0.36, 0.021, d - 0.36]} r={0.006} color={stripe} position={[0, 0.0105, 0]} line={0} />}
      <RB size={[w - 0.6, 0.023, d - 0.6]} r={0.006} color={field} position={[0, 0.0115, 0]} line={0} />
    </group>
  );
}

/* ---------------- walls: boards, art, shelves ---------------- */

/** A cork board with a wooden frame and papers pinned at slight angles. */
export function Bulletin({ position, w = 1.6, h = 1.1, rotation = [0, 0, 0] as V3, seed = 1, title }: { position: V3; w?: number; h?: number; rotation?: V3; seed?: number; title?: string }) {
  const sheets = useMemo(() => {
    const out: { x: number; y: number; w: number; h: number; rot: number; c: string; pin: string }[] = [];
    const C = ["#ffffff", "#f7d774", "#f5a9b8", "#9fd6e8", "#fff6e9", "#a6dcc8"];
    const PIN = ["#e86f5b", "#3a8dde", "#f7c948"];
    let s = seed * 9301 + 49297;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const cols = Math.max(2, Math.round(w / 0.4));
    for (let i = 0; i < cols + 2; i++) {
      const row = i % 2;
      out.push({ x: -w / 2 + 0.2 + (i / (cols + 1)) * (w - 0.4) + (rnd() - 0.5) * 0.06, y: (row ? -1 : 1) * h * 0.2 + (rnd() - 0.5) * 0.06, w: 0.26 + rnd() * 0.12, h: 0.3 + rnd() * 0.12, rot: (rnd() - 0.5) * 0.3, c: C[Math.floor(rnd() * C.length)], pin: PIN[Math.floor(rnd() * 3)] });
    }
    return out;
  }, [seed, w, h]);
  return (
    <group position={position} rotation={rotation}>
      <RB size={[w + 0.14, h + 0.14, 0.06]} r={0.03} color="#a8734f" line={0.03} />
      <RB size={[w, h, 0.05]} r={0.015} color="#d9a77c" position={[0, 0, 0.012]} line={0} />
      {sheets.map((s, i) => (
        <group key={i} position={[s.x, s.y, 0.045]} rotation={[0, 0, s.rot]}>
          <mesh material={toon(s.c)}>
            <boxGeometry args={[s.w, s.h, 0.01]} />
          </mesh>
          {[0.1, 0.17, 0.24].slice(0, 2 + (i % 2)).map((o) => (
            <mesh key={o} position={[0, s.h / 2 - o * s.h * 1.4, 0.007]} material={toon("#c9b8a2")}>
              <boxGeometry args={[s.w * 0.7, 0.012, 0.004]} />
            </mesh>
          ))}
          <mesh position={[0, s.h / 2 - 0.03, 0.012]} material={toon(s.pin)}>
            <sphereGeometry args={[0.018, 6, 5]} />
          </mesh>
        </group>
      ))}
      {title && <RB size={[w * 0.5, 0.16, 0.03]} r={0.01} color="#f7d774" position={[0, h / 2 + 0.1, 0.04]} line={0.015} />}
    </group>
  );
}

/** A framed picture with a mat and a little landscape. */
export function Picture({ position, rotation = [0, 0, 0] as V3, w = 0.9, h = 0.7, sky = "#a9dcf3", hill = "#9bd3b4", sun = "#f7d774", frame = "#8f5f40" }: { position: V3; rotation?: V3; w?: number; h?: number; sky?: string; hill?: string; sun?: string; frame?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <RB size={[w, h, 0.05]} r={0.02} color={frame} line={0.025} />
      <RB size={[w - 0.1, h - 0.1, 0.03]} r={0.01} color="#fff6e9" position={[0, 0, 0.012]} line={0} />
      <mesh position={[0, 0, 0.032]} material={toon(sky)}>
        <boxGeometry args={[w - 0.22, h - 0.22, 0.01]} />
      </mesh>
      <mesh position={[(w - 0.22) * 0.22, (h - 0.22) * 0.22, 0.04]} material={toon(sun, sun)}>
        <cylinderGeometry args={[(h - 0.22) * 0.13, (h - 0.22) * 0.13, 0.008, 14]} />
      </mesh>
      <mesh position={[-(w - 0.22) * 0.15, -(h - 0.22) * 0.5, 0.04]} scale={[1, 0.55, 0.05]} material={toon(hill)}>
        <sphereGeometry args={[(w - 0.22) * 0.38, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

const BOOK_COLORS = ["#e86f5b", "#f7d774", "#9fd6e8", "#a6dcc8", "#c4bdf2", "#f5a9b8", "#ffb27a", "#8fb8f5", "#fff6e9", "#7fcfb5"];

/** Rows of books of varied heights and thicknesses, one InstancedMesh for the lot. Local origin is
    the left end of the shelf board; books stand along +x. */
export function Books({ position, rotation = 0, width = 1, seed = 1, tall = 0.34, lean = true }: { position: V3; rotation?: number; width?: number; seed?: number; tall?: number; lean?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const books = useMemo(() => {
    let s = seed * 7919 + 13;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const out: { x: number; w: number; h: number; d: number; c: string; tilt: number }[] = [];
    let x = 0.02;
    while (x < width - 0.12) {
      const bw = 0.045 + rnd() * 0.06;
      const bh = tall * (0.65 + rnd() * 0.4);
      out.push({ x: x + bw / 2, w: bw, h: bh, d: 0.2 + rnd() * 0.08, c: BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)], tilt: 0 });
      x += bw + 0.004;
    }
    if (lean && out.length > 3) {
      const last = out[out.length - 1];
      last.tilt = -0.28;
      last.x += 0.04;
    }
    return out;
  }, [seed, width, tall, lean]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    books.forEach((b, i) => {
      o.position.set(b.x, b.h / 2, 0);
      o.rotation.set(0, 0, b.tilt);
      o.scale.set(b.w, b.h, b.d);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col.set(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [books]);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <instancedMesh key={books.length} ref={ref} args={[undefined, undefined, books.length]} material={toon("#ffffff")} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  );
}

/** A bookshelf: frame, shelf boards, rows of varied books, a plant, a trinket. Faces +z. */
export function Bookshelf({ position, rotation = 0, w = 1.6, h = 1.9, rows = 4, depth = 0.38, wood = "#b98560", seed = 1 }: { position: V3; rotation?: number; w?: number; h?: number; rows?: number; depth?: number; wood?: string; seed?: number }) {
  const gap = (h - 0.08) / rows;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[w, h, 0.04]} r={0.01} color="#8f5f40" position={[0, h / 2, -depth / 2 + 0.02]} line={0.02} />
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.05, h, depth]} r={0.02} color={wood} position={[s * (w / 2 - 0.025), h / 2, 0]} line={0.03} />
      ))}
      {Array.from({ length: rows + 1 }, (_, i) => (
        <RB key={i} size={[w, 0.05, depth]} r={0.02} color={wood} position={[0, 0.025 + i * gap, 0]} line={0.025} />
      ))}
      <RB size={[w + 0.08, 0.06, depth + 0.06]} r={0.025} color="#a8734f" position={[0, h + 0.03, 0]} line={0.025} />
      {Array.from({ length: rows }, (_, i) => {
        const y = 0.05 + i * gap;
        const decor = (i + seed) % 4;
        return (
          <group key={i}>
            <Books position={[-w / 2 + 0.06, y, 0]} width={decor === 1 ? w * 0.6 : decor === 3 ? w * 0.7 : w - 0.12} seed={seed * 10 + i} tall={gap - 0.1} />
            {decor === 1 && <Plant position={[w / 2 - 0.3, y, 0]} s={0.5} />}
            {decor === 3 && (
              <group position={[w / 2 - 0.24, y, 0]}>
                <P color="#f7d774" emissive="#f7d774" position={[0, 0.14, 0]} line={0.012}>
                  <cylinderGeometry args={[0.07, 0.04, 0.12, 10]} />
                </P>
                <P color="#8f5f40" position={[0, 0.04, 0]} line={0.012}>
                  <cylinderGeometry args={[0.07, 0.08, 0.08, 10]} />
                </P>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

/** A bushy potted plant: a pot with a rim and clustered leaf blobs. */
export function Plant({ position, s = 1, pot = "#e86f5b", leaf = "#5fb98f" }: { position: V3; s?: number; pot?: string; leaf?: string }) {
  return (
    <group position={position} scale={s}>
      <P color={pot} position={[0, 0.2, 0]} line={0.025}>
        <cylinderGeometry args={[0.2, 0.15, 0.4, 14]} />
      </P>
      <P color={pot} position={[0, 0.4, 0]} line={0.02}>
        <cylinderGeometry args={[0.22, 0.2, 0.06, 14]} />
      </P>
      {[
        [0, 0.72, 0, 0.24, leaf],
        [-0.16, 0.6, 0.06, 0.16, "#7fcfb5"],
        [0.17, 0.62, -0.04, 0.17, "#4fa87f"],
        [0.04, 0.9, 0.05, 0.14, "#7fcfb5"],
        [-0.04, 0.58, -0.17, 0.14, leaf],
      ].map(([x, y, z, r, c], i) => (
        <P key={i} color={c as string} position={[x as number, y as number, z as number]} line={0.02}>
          <icosahedronGeometry args={[r as number, 1]} />
        </P>
      ))}
    </group>
  );
}

/** Tall floor plant in a big pot. */
export function FloorPlant({ position, s = 1, pot = "#c4bdf2", leaf = "#5fb98f" }: { position: V3; s?: number; pot?: string; leaf?: string }) {
  return (
    <group position={position} scale={s}>
      <P color={pot} position={[0, 0.3, 0]} line={0.03}>
        <cylinderGeometry args={[0.3, 0.22, 0.6, 16]} />
      </P>
      <P color="#6b4a34" position={[0, 0.6, 0]} line={0}>
        <cylinderGeometry args={[0.27, 0.27, 0.03, 16]} />
      </P>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <P key={i} color={i % 2 ? leaf : "#7fcfb5"} position={[Math.sin(a) * 0.2, 1.05, Math.cos(a) * 0.2]} rotation={[Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4]} scale={[1, 1, 0.5]} line={0.02}>
            <icosahedronGeometry args={[0.3, 0]} />
          </P>
        );
      })}
      <P color={leaf} position={[0, 1.35, 0]} line={0.02}>
        <icosahedronGeometry args={[0.28, 1]} />
      </P>
    </group>
  );
}

/** A small flag on a pole with a stand (court rooms, gyms). */
export function Flag({ position, color = "#e86f5b", stripe = "#fff6e9", h = 2.6, rotation = 0 }: { position: V3; color?: string; stripe?: string; h?: number; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <P color="#8f5f40" position={[0, 0.06, 0]} line={0.02}>
        <cylinderGeometry args={[0.2, 0.24, 0.12, 14]} />
      </P>
      <P color="#c99a74" position={[0, h / 2, 0]} line={0.015}>
        <cylinderGeometry args={[0.03, 0.03, h, 8]} />
      </P>
      <P color="#f7d774" emissive="#f7d774" position={[0, h + 0.04, 0]} line={0.012}>
        <sphereGeometry args={[0.06, 10, 8]} />
      </P>
      <group position={[0.34, h - 0.3, 0]}>
        <RB size={[0.62, 0.44, 0.025]} r={0.01} color={color} line={0.018} />
        {[-0.1, 0.1].map((y) => (
          <mesh key={y} position={[0, y, 0.016]} material={toon(stripe)}>
            <boxGeometry args={[0.62, 0.06, 0.006]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
