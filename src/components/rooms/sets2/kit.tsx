"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { P } from "../../world/P";
import { toon, toonGradient } from "../../world/toon";
import { useView } from "../../world/view";
import "../../world/Stage"; // registers <roundedBoxGeometry />

/* Shared furniture kit for the Library, Study Nook, Prep Room and Trophy Room. Everything is soft-cornered
   and built from a few meshes; repeated small things (book spines, bulbs) are instanced. */

export type V3 = [number, number, number];
type PProps = Omit<React.ComponentProps<typeof P>, "children">;

/** Text painted on a canvas, so signs use the page's own font with no font download. */
export function Sign({ text, w, h, color = "#2b2440", position, rotation }: { text: string; w: number; h: number; color?: string; position: V3; rotation?: V3 }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.max(24, Math.round((512 * h) / w));
    const g = c.getContext("2d")!;
    const font = getComputedStyle(document.body).fontFamily || "sans-serif";
    let size = c.height * 0.62;
    g.font = `800 ${size}px ${font}`;
    while (g.measureText(text).width > c.width * 0.9 && size > 10) g.font = `800 ${(size -= 4)}px ${font}`;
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
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

/** A rounded box: soft corners, hand-made look. */
export function RB({ size, r = 0.04, ...p }: PProps & { size: V3; r?: number }) {
  const rr = Math.min(r, size[0] / 2.05, size[1] / 2.05, size[2] / 2.05);
  return (
    <P {...p}>
      <roundedBoxGeometry args={[size[0], size[1], size[2], 3, rr]} />
    </P>
  );
}

/** A plain toon mesh with no outline, for tiny details. */
export function Dot({ color, emissive, children, ...p }: { color: string; emissive?: string; children: React.ReactNode } & Omit<React.ComponentProps<"mesh">, "children">) {
  return (
    <mesh material={toon(color, emissive)} {...p}>
      {children}
    </mesh>
  );
}

/** A glowing, see-through disc or quad (light pools, beams). Never blocks clicks. */
export function Glow({ color = "#ffe9a8", opacity = 0.18, position, rotation, children }: { color?: string; opacity?: number; position: V3; rotation?: V3; children: React.ReactNode }) {
  return (
    <mesh position={position} rotation={rotation} raycast={() => {}}>
      {children}
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ---------------- instanced spines ---------------- */

export interface Spine {
  p: V3;
  s: V3;
  c: string;
  rz?: number;
  ry?: number;
}
let spineMat: THREE.MeshToonMaterial | null = null;
function spineMaterial() {
  if (!spineMat) spineMat = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: toonGradient() });
  return spineMat;
}

/** Many books, binders or bulbs in one draw call. */
export function Spines({ items, geo = "box" }: { items: Spine[]; geo?: "box" | "sphere" }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((b, i) => {
      o.position.set(b.p[0], b.p[1], b.p[2]);
      o.rotation.set(0, b.ry ?? 0, b.rz ?? 0);
      o.scale.set(b.s[0], b.s[1], b.s[2]);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col.set(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  if (!items.length) return null;
  return (
    <instancedMesh key={items.length} ref={ref} args={[undefined, undefined, items.length]} material={spineMaterial()} castShadow receiveShadow frustumCulled={false}>
      {geo === "box" ? <boxGeometry args={[1, 1, 1]} /> : <sphereGeometry args={[1, 10, 8]} />}
    </instancedMesh>
  );
}

/* ---------------- the room shell ---------------- */

export function Shell({ floor, wall, side, plank, wain, trim = "#fff6e9", rail = "#c99a74" }: { floor: string; wall: string; side: string; plank: string; wain: string; trim?: string; rail?: string }) {
  const planks = useMemo(() => Array.from({ length: 15 }, (_, i) => -7 + i), []);
  const close = useView() !== "top";
  return (
    <>
      <P color={floor} position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      {planks.map((x) => (
        <mesh key={x} position={[x, 0.004, 0.2]} material={toon(plank)} raycast={() => {}}>
          <boxGeometry args={[0.035, 0.008, 12.4]} />
        </mesh>
      ))}
      {/* back wall, wainscot, rail and skirting */}
      <P color={wall} position={[0, 2.8, -4.6]} line={0.05}>
        <boxGeometry args={[16, 6, 0.25]} />
      </P>
      <RB color={wain} position={[0, 0.62, -4.44]} size={[15.8, 1.08, 0.07]} r={0.02} line={0.02} />
      {Array.from({ length: 8 }, (_, i) => (
        <Dot key={i} color={trim} position={[-6.8 + i * 1.95, 0.64, -4.4]}>
          <boxGeometry args={[1.6, 0.66, 0.02]} />
        </Dot>
      ))}
      <RB color={rail} position={[0, 1.22, -4.42]} size={[15.9, 0.1, 0.12]} r={0.03} line={0.025} />
      <RB color={rail} position={[0, 0.11, -4.4]} size={[15.9, 0.22, 0.14]} r={0.03} line={0.025} />
      <RB color={rail} position={[0, 4.3, -4.45]} size={[15.9, 0.1, 0.1]} r={0.03} line={0.02} />
      {/* side walls */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <P color={side} position={[s * 8.1, 1.4, -0.6]} line={0.05}>
            <boxGeometry args={[0.25, 2.8, 12]} />
          </P>
          <RB color={wain} position={[s * 7.93, 0.55, -0.6]} size={[0.07, 0.95, 11.8]} r={0.02} line={0.02} />
          <RB color={rail} position={[s * 7.9, 1.08, -0.6]} size={[0.12, 0.09, 11.9]} r={0.03} line={0.02} />
          <RB color={rail} position={[s * 7.9, 0.1, -0.6]} size={[0.14, 0.2, 11.9]} r={0.03} line={0.02} />
          <RB color={trim} position={[s * 8.1, 2.84, -0.6]} size={[0.42, 0.12, 12.2]} r={0.04} line={0.03} />
          {/* in the close views the side walls run all the way to the front wall: the same wainscot, rail and skirting, butted exactly against the ones above */}
          {close && (
            <>
              <RB color={wain} position={[s * 7.93, 0.55, 5.825]} size={[0.07, 0.95, 1.05]} r={0.02} line={0.02} />
              <RB color={rail} position={[s * 7.9, 1.08, 5.875]} size={[0.12, 0.09, 1.05]} r={0.03} line={0.02} />
              <RB color={rail} position={[s * 7.9, 0.1, 5.875]} size={[0.14, 0.2, 1.05]} r={0.03} line={0.02} />
            </>
          )}
        </group>
      ))}
    </>
  );
}

/* ---------------- floors and rugs ---------------- */

export function Rug({ x, z, r, a, b, c, ring }: { x: number; z: number; r: number; a: string; b: string; c: string; ring: string }) {
  return (
    <group position={[x, 0, z]}>
      <P color={a} position={[0, 0.02, 0]} line={0.03}>
        <cylinderGeometry args={[r, r, 0.04, 44]} />
      </P>
      <Dot color={ring} position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => {}}>
        <ringGeometry args={[r * 0.82, r * 0.88, 44]} />
      </Dot>
      <Dot color={b} position={[0, 0.043, 0]} raycast={() => {}}>
        <cylinderGeometry args={[r * 0.74, r * 0.74, 0.01, 44]} />
      </Dot>
      <Dot color={c} position={[0, 0.05, 0]} raycast={() => {}}>
        <cylinderGeometry args={[r * 0.4, r * 0.4, 0.01, 32]} />
      </Dot>
      <Dot color={ring} position={[0, 0.058, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => {}}>
        <ringGeometry args={[r * 0.4, r * 0.45, 32]} />
      </Dot>
    </group>
  );
}

export function RugRect({ x, z, w, d, a, b, ring, ry = 0 }: { x: number; z: number; w: number; d: number; a: string; b: string; ring: string; ry?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <RB color={a} position={[0, 0.025, 0]} size={[w, 0.05, d]} r={0.02} line={0.03} />
      <RB color={ring} position={[0, 0.052, 0]} size={[w - 0.3, 0.012, d - 0.3]} r={0.01} line={0} />
      <RB color={b} position={[0, 0.06, 0]} size={[w - 0.46, 0.012, d - 0.46]} r={0.01} line={0} />
      {[-1, 1].map((s) => (
        <group key={s}>
          {Array.from({ length: Math.round(d / 0.14) }, (_, i) => (
            <Dot key={i} color={ring} position={[s * (w / 2 + 0.05), 0.02, -d / 2 + 0.07 + i * 0.14]} raycast={() => {}}>
              <boxGeometry args={[0.1, 0.02, 0.04]} />
            </Dot>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ---------------- seats ---------------- */

/** Sofa or armchair, facing +z. `w` is the width: about 1 for an armchair, 2.2 for a sofa. */
export function Seat({ w = 1.1, color, accent, pillow, position, rotation }: { w?: number; color: string; accent: string; pillow: string; position: V3; rotation?: V3 }) {
  const n = Math.max(1, Math.round(w / 0.85));
  const cw = (w - 0.4) / n;
  return (
    <group position={position} rotation={rotation}>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Dot key={`${sx}${sz}`} color="#8f5f40" position={[sx * (w / 2 - 0.1), 0.07, sz * 0.33]}>
        <cylinderGeometry args={[0.045, 0.035, 0.14, 8]} />
      </Dot>))}
      <RB color={accent} position={[0, 0.24, 0]} size={[w, 0.22, 0.86]} r={0.06} line={0.03} />
      {Array.from({ length: n }, (_, i) => (
        <RB key={i} color={color} position={[-w / 2 + 0.2 + cw * (i + 0.5), 0.46, 0.07]} size={[cw - 0.02, 0.22, 0.66]} r={0.09} line={0.03} />
      ))}
      <RB color={color} position={[0, 0.74, -0.34]} size={[w - 0.04, 0.6, 0.22]} r={0.1} line={0.035} />
      {[-1, 1].map((s) => (
        <RB key={s} color={accent} position={[s * (w / 2 - 0.1), 0.52, 0]} size={[0.2, 0.5, 0.86]} r={0.08} line={0.03} />
      ))}
      <RB color={pillow} position={[-w / 2 + 0.38, 0.72, 0.0]} rotation={[-0.25, 0.3, 0.2]} size={[0.34, 0.34, 0.12]} r={0.05} line={0.02} />
      {w > 1.6 && <RB color={accent} position={[w / 2 - 0.4, 0.7, 0.02]} rotation={[-0.25, -0.3, -0.15]} size={[0.32, 0.32, 0.12]} r={0.05} line={0.02} />}
    </group>
  );
}

/** A beanbag with a seam and a little handle. */
export function Beanbag({ position, color, dark }: { position: V3; color: string; dark: string }) {
  return (
    <group position={position}>
      <P color={color} position={[0, 0.4, 0]} scale={[1, 0.72, 1]} line={0.04}>
        <sphereGeometry args={[0.66, 20, 14]} />
      </P>
      <P color={dark} position={[0, 0.42, 0.0]} scale={[1, 0.18, 1]} line={0} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.55, 0.03, 6, 24]} />
      </P>
      <Dot color={dark} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.03, 6, 12]} />
      </Dot>
    </group>
  );
}

export function Chair({ position, rotation, color = "#e86f5b", wood = "#a8714b" }: { position: V3; rotation?: V3; color?: string; wood?: string }) {
  return (
    <group position={position} rotation={rotation}>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} color={wood} position={[sx * 0.2, 0.22, sz * 0.2]} line={0.02}>
        <cylinderGeometry args={[0.035, 0.028, 0.44, 8]} />
      </P>))}
      <RB color={color} position={[0, 0.47, 0]} size={[0.5, 0.1, 0.5]} r={0.04} line={0.03} />
      <RB color={wood} position={[0, 0.8, -0.23]} size={[0.46, 0.14, 0.05]} r={0.02} line={0.02} />
      <RB color={wood} position={[0, 0.98, -0.23]} size={[0.46, 0.14, 0.05]} r={0.02} line={0.02} />
      {[-0.2, 0.2].map((x) => (
        <P key={x} color={wood} position={[x, 0.72, -0.23]} line={0.02}>
          <cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />
        </P>
      ))}
    </group>
  );
}

/* ---------------- small things ---------------- */

export function Plant({ x, z, s = 1, pot = "#e86f5b", leaf = "#7fcfb5", leaf2 = "#5fb899" }: { x: number; z: number; s?: number; pot?: string; leaf?: string; leaf2?: string }) {
  const leaves = [
    [0, 1.1, 0, 0.3, 0.52],
    [0.22, 0.9, 0.08, 0.24, 0.4],
    [-0.22, 0.88, -0.06, 0.24, 0.4],
    [0.06, 0.88, 0.24, 0.22, 0.36],
    [-0.08, 0.9, -0.24, 0.22, 0.36],
    [0.18, 1.22, -0.1, 0.2, 0.34],
    [-0.16, 1.2, 0.12, 0.2, 0.34],
  ];
  return (
    <group position={[x, 0, z]} scale={s}>
      <P color={pot} position={[0, 0.28, 0]} line={0.03}>
        <cylinderGeometry args={[0.3, 0.22, 0.56, 16]} />
      </P>
      <P color={pot} position={[0, 0.58, 0]} line={0.03}>
        <cylinderGeometry args={[0.34, 0.32, 0.1, 16]} />
      </P>
      <Dot color="#6b4a36" position={[0, 0.63, 0]}>
        <cylinderGeometry args={[0.29, 0.29, 0.02, 14]} />
      </Dot>
      {leaves.map(([lx, ly, lz, r, h], i) => (
        <P key={i} color={i % 2 ? leaf2 : leaf} position={[lx, ly, lz]} scale={[1, h / r, 1]} rotation={[lz * 0.8, 0, -lx * 0.8]} line={0.02}>
          <sphereGeometry args={[r, 10, 8]} />
        </P>
      ))}
    </group>
  );
}

/** A banker's lamp: green shade, brass stem. Glows. */
export function BankerLamp({ position, rotation, shade = "#2f9b78" }: { position: V3; rotation?: V3; shade?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <RB color="#c9a24a" position={[0, 0.03, 0]} size={[0.26, 0.06, 0.22]} r={0.025} line={0.02} />
      <P color="#c9a24a" position={[0, 0.21, 0]} line={0.015}>
        <cylinderGeometry args={[0.02, 0.025, 0.34, 8]} />
      </P>
      <P color={shade} position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]} line={0.02}>
        <cylinderGeometry args={[0.13, 0.13, 0.34, 18, 1, false, Math.PI / 2, Math.PI]} />
      </P>
      <Dot color="#ffe9a0" emissive="#ffe08a" position={[0, 0.4, 0]}>
        <sphereGeometry args={[0.065, 10, 8]} />
      </Dot>
      <Glow position={[0, 0.012, 0.18]} rotation={[-Math.PI / 2, 0, 0]} opacity={0.22}>
        <circleGeometry args={[0.5, 24]} />
      </Glow>
    </group>
  );
}

export function Mug({ position, color = "#fff6e9", coffee = "#6b4a36" }: { position: V3; color?: string; coffee?: string }) {
  return (
    <group position={position}>
      <P color={color} position={[0, 0.07, 0]} line={0.012}>
        <cylinderGeometry args={[0.065, 0.055, 0.14, 12]} />
      </P>
      <Dot color={coffee} position={[0, 0.138, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.008, 12]} />
      </Dot>
      <Dot color={color} position={[0.075, 0.075, 0]}>
        <torusGeometry args={[0.032, 0.012, 6, 10]} />
      </Dot>
    </group>
  );
}

export function Laptop({ position, rotation, body = "#cfd2e0", glow = "#bfe3f5" }: { position: V3; rotation?: V3; body?: string; glow?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <RB color={body} position={[0, 0.012, 0]} size={[0.44, 0.024, 0.3]} r={0.01} line={0.015} />
      <group position={[0, 0.024, -0.14]} rotation={[-0.35, 0, 0]}>
        <RB color={body} position={[0, 0.15, 0]} size={[0.44, 0.3, 0.02]} r={0.01} line={0.015} />
        <Dot color={glow} emissive={glow} position={[0, 0.15, 0.012]}>
          <boxGeometry args={[0.38, 0.24, 0.004]} />
        </Dot>
      </group>
    </group>
  );
}

/** An open book lying flat. */
export function OpenBook({ position, rotation, cover = "#e86f5b" }: { position: V3; rotation?: V3; cover?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <RB color={cover} position={[0, 0.01, 0]} size={[0.5, 0.02, 0.32]} r={0.01} line={0.012} />
      {[-1, 1].map((s) => (
        <Dot key={s} color="#fffaf0" position={[s * 0.123, 0.03, 0]} rotation={[0, 0, s * 0.05]}>
          <boxGeometry args={[0.23, 0.03, 0.29]} />
        </Dot>
      ))}
    </group>
  );
}

export function Frame({ position, rotation, w = 0.9, h = 1.2, wood = "#8f5f40", paper = "#fff6e9", lines = 3, accent = "#e86f5b" }: { position: V3; rotation?: V3; w?: number; h?: number; wood?: string; paper?: string; lines?: number; accent?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <RB color={wood} size={[w, h, 0.07]} r={0.03} line={0.03} />
      <Dot color={paper} position={[0, 0, 0.04]}>
        <boxGeometry args={[w - 0.14, h - 0.14, 0.012]} />
      </Dot>
      {Array.from({ length: lines }, (_, i) => (
        <Dot key={i} color="#b9b2c9" position={[0, h * 0.18 - i * h * 0.12, 0.05]}>
          <boxGeometry args={[(w - 0.3) * (i === 0 ? 0.7 : 1 - (i % 2) * 0.2), 0.025, 0.004]} />
        </Dot>
      ))}
      <Dot color={accent} position={[w * 0.22, -h * 0.28, 0.052]}>
        <circleGeometry args={[Math.min(w, h) * 0.09, 14]} />
      </Dot>
    </group>
  );
}

export function Sconce({ position, rotation, color = "#c9a24a" }: { position: V3; rotation?: V3; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <RB color={color} position={[0, 0, 0.03]} size={[0.16, 0.3, 0.06]} r={0.03} line={0.02} />
      <P color="#fff1c8" emissive="#ffd978" position={[0, 0.2, 0.12]} line={0.02}>
        <coneGeometry args={[0.16, 0.3, 14, 1, true]} />
      </P>
      <Dot color="#ffe9a0" emissive="#ffe08a" position={[0, 0.18, 0.12]}>
        <sphereGeometry args={[0.05, 8, 6]} />
      </Dot>
      <Glow position={[0, 0.2, 0.02]} opacity={0.2}>
        <circleGeometry args={[0.55, 20]} />
      </Glow>
    </group>
  );
}

/** A string of fairy lights sagging between two points (x only), on the wall plane. */
export function StringLights({ x0, x1, y, z, sag = 0.35, count = 18, colors = ["#ffd978", "#ffb27a", "#fff1c8", "#f5a9b8"] }: { x0: number; x1: number; y: number; z: number; sag?: number; count?: number; colors?: string[] }) {
  const { bulbs, wire } = useMemo(() => {
    const bulbs: Spine[] = [];
    const wire: Spine[] = [];
    const at = (t: number): V3 => [x0 + (x1 - x0) * t, y - Math.sin(Math.PI * t) * sag, z];
    for (let i = 0; i < count; i++) {
      const p = at((i + 0.5) / count);
      bulbs.push({ p: [p[0], p[1] - 0.06, p[2]], s: [0.055, 0.075, 0.055], c: colors[i % colors.length] });
    }
    const segs = 14;
    for (let i = 0; i < segs; i++) {
      const a = at(i / segs);
      const b = at((i + 1) / segs);
      wire.push({ p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], s: [Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.01, 0.015, 0.015], c: "#3a3350", rz: Math.atan2(b[1] - a[1], b[0] - a[0]) });
    }
    return { bulbs, wire };
  }, [x0, x1, y, z, sag, count, colors]);
  return (
    <group>
      <Spines items={wire} />
      <Spines items={bulbs} geo="sphere" />
      {/* a soft glow under the bulbs; the instanced bulbs themselves stay toon-lit */}
      {bulbs.map((b, i) => (
        <Glow key={i} color={b.c} position={[b.p[0], b.p[1], z + 0.02]} opacity={0.16}>
          <circleGeometry args={[0.16, 10]} />
        </Glow>
      ))}
    </group>
  );
}

/** A line (string, cord) between two points in a wall's local xy plane. */
export function Cord({ a, b, color = "#e86f5b", z = 0, w = 0.012 }: { a: [number, number]; b: [number, number]; color?: string; z?: number; w?: number }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return (
    <Dot color={color} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]} raycast={() => {}}>
      <boxGeometry args={[len, w, w]} />
    </Dot>
  );
}

/** A thumbtack. */
export function Pin({ position, color = "#e86f5b" }: { position: V3; color?: string }) {
  return (
    <Dot color={color} position={position}>
      <sphereGeometry args={[0.03, 8, 6]} />
    </Dot>
  );
}

/* ---------------- wall units ---------------- */

const BOOKS = ["#e9c49a", "#c4bdf2", "#9fd6e8", "#f5a9b8", "#a6dcc8", "#f7d774", "#ffb27a", "#8fb8f5", "#e86f5b", "#7fcfb5"];

/** A bookcase (or a trophy display) standing against a wall. `position` is the point on the wall, `ry` turns it so
    its local +z points into the room: pi/2 on the left wall, -pi/2 on the right, pi on the front wall. */
export function WallCase({ position, ry = 0, w = 2, h = 2.2, seed = 0, fill = "books", wood = "#b98560", dark = "#8f5f40", glass = false, topColor = "#c99a74" }: { position: V3; ry?: number; w?: number; h?: number; seed?: number; fill?: "books" | "trophies" | "binders"; wood?: string; dark?: string; glass?: boolean; topColor?: string }) {
  const D = 0.46;
  const rows = Math.max(2, Math.round(h / 0.55));
  const slot = (h - 0.16) / rows;
  const { books, bases, cups } = useMemo(() => {
    const rnd = (i: number) => (((i + 1) * 9301 + 49297 + seed * 233) % 233280) / 233280;
    const books: Spine[] = [];
    const bases: Spine[] = [];
    const cups: Spine[] = [];
    for (let r = 0; r < rows; r++) {
      const y0 = 0.16 + r * slot + 0.025;
      if (fill === "trophies") {
        const n = Math.max(2, Math.floor((w - 0.3) / 0.5));
        for (let k = 0; k < n; k++) {
          const x = -w / 2 + 0.15 + ((k + 0.5) * (w - 0.3)) / n;
          const gold = (k + r + seed) % 3 === 0 ? "#d9deea" : "#f7c948";
          const tall = 0.14 + rnd(k + r * 7) * 0.12;
          bases.push({ p: [x, y0 + 0.03, 0.26], s: [0.2, 0.06, 0.2], c: "#8f5f40" });
          bases.push({ p: [x, y0 + 0.09 + tall / 2, 0.26], s: [0.04, tall, 0.04], c: gold });
          cups.push({ p: [x, y0 + 0.09 + tall + 0.07, 0.26], s: [0.1, 0.1, 0.1], c: gold });
        }
      } else {
        let x = -w / 2 + 0.1;
        let k = 0;
        while (x < w / 2 - 0.14) {
          const bw = (fill === "binders" ? 0.1 : 0.06) + rnd(k + r * 13) * 0.05;
          const bh = Math.min(slot - 0.1, (fill === "binders" ? 0.38 : 0.28) + rnd(k * 3 + r) * 0.2);
          if (rnd(k + r * 5 + 3) > 0.93) x += 0.22; // a small gap
          if (x + bw > w / 2 - 0.1) break;
          books.push({ p: [x + bw / 2, y0 + bh / 2, 0.26], s: [bw, bh, 0.3], c: BOOKS[(k + r * 3 + seed) % BOOKS.length] });
          x += bw + 0.012;
          k++;
        }
      }
    }
    return { books, bases, cups };
  }, [w, rows, slot, fill, seed]);
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <RB color={dark} position={[0, h / 2, 0.05]} size={[w, h, 0.06]} r={0.02} line={0.03} />
      {[-1, 1].map((s) => (
        <RB key={s} color={wood} position={[(s * (w - 0.1)) / 2, h / 2, D / 2 + 0.02]} size={[0.1, h, D]} r={0.03} line={0.03} />
      ))}
      <RB color={dark} position={[0, 0.08, D / 2 + 0.04]} size={[w + 0.04, 0.16, D + 0.04]} r={0.03} line={0.03} />
      <RB color={topColor} position={[0, h + 0.04, D / 2 + 0.04]} size={[w + 0.12, 0.09, D + 0.1]} r={0.03} line={0.03} />
      {Array.from({ length: rows - 1 }, (_, i) => (
        <RB key={i} color={wood} position={[0, 0.16 + (i + 1) * slot, D / 2 + 0.03]} size={[w - 0.1, 0.05, D - 0.04]} r={0.015} line={0.025} />
      ))}
      <Spines items={books} />
      <Spines items={bases} />
      <Spines items={cups} geo="sphere" />
      {glass && (
        <mesh position={[0, h / 2 + 0.08, D + 0.01]} raycast={() => {}}>
          <boxGeometry args={[w - 0.2, h - 0.1, 0.02]} />
          <meshBasicMaterial color="#cfeaf7" transparent opacity={0.16} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
