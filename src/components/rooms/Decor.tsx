"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { P } from "../world/P";
import { INK, toon } from "../world/toon";
import { Sign } from "./LibrarySet";
import { Bookshelf, Bulletin, Cable, Chair, DeskLamp, Flag, FloorPlant, PaperStack, PencilCup, Picture, Plant, RB, Rug, Stool, WallTrim } from "./sets/Kit";
import { useView } from "../world/view";
import { BuzzFill, CourtFill, DrillFill, TestFill } from "./sets/ExamFill";
import type { Variant } from "./RoomStage";

/* Set dressing for the walk-in rooms: windows with drifting clouds, clocks that tell the real
   time, posters, pendant lamps, plants that sway, a sleeping cat. Purely decorative; anything
   you could bump into is listed in DECOR_BOXES so the walk engine steers around it. */

type V3 = [number, number, number];

/* ---------------- the kit ---------------- */

export function Clock({ position, r = 0.45, rim = "#e86f5b" }: { position: V3; r?: number; rim?: string }) {
  const h = useRef<THREE.Group>(null);
  const m = useRef<THREE.Group>(null);
  const s = useRef<THREE.Group>(null);
  useFrame(() => {
    const d = new Date();
    const sec = d.getSeconds() + d.getMilliseconds() / 1000;
    const min = d.getMinutes() + sec / 60;
    const hr = (d.getHours() % 12) + min / 60;
    if (s.current) s.current.rotation.z = -(sec / 60) * Math.PI * 2;
    if (m.current) m.current.rotation.z = -(min / 60) * Math.PI * 2;
    if (h.current) h.current.rotation.z = -(hr / 12) * Math.PI * 2;
  });
  return (
    <group position={position}>
      <P color={rim} rotation={[Math.PI / 2, 0, 0]} line={0.04}>
        <cylinderGeometry args={[r, r, 0.1, 36]} />
      </P>
      <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]} material={toon("#fff6e9")}>
        <cylinderGeometry args={[r * 0.84, r * 0.84, 0.02, 36]} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * r * 0.7, Math.cos((i / 12) * Math.PI * 2) * r * 0.7, 0.07]} material={toon(INK)}>
          <boxGeometry args={[i % 3 ? 0.025 : 0.05, i % 3 ? 0.025 : 0.08, 0.01]} />
        </mesh>
      ))}
      <group ref={h} position={[0, 0, 0.08]}>
        <mesh position={[0, r * 0.22, 0]} material={toon(INK)}>
          <boxGeometry args={[0.045, r * 0.45, 0.01]} />
        </mesh>
      </group>
      <group ref={m} position={[0, 0, 0.09]}>
        <mesh position={[0, r * 0.32, 0]} material={toon(INK)}>
          <boxGeometry args={[0.03, r * 0.64, 0.01]} />
        </mesh>
      </group>
      <group ref={s} position={[0, 0, 0.1]}>
        <mesh position={[0, r * 0.3, 0]} material={toon("#e86f5b")}>
          <boxGeometry args={[0.012, r * 0.7, 0.01]} />
        </mesh>
      </group>
    </group>
  );
}

/** A window: frame, sky, a cloud drifting past, a sun beam into the room, sill and optional curtains. */
export function Window({ position, rotation = [0, 0, 0], w = 1.8, h = 1.4, curtains }: { position: V3; rotation?: V3; w?: number; h?: number; curtains?: string }) {
  const cloud = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (cloud.current) cloud.current.position.x = (((clock.elapsedTime * 0.08 + position[0] * 0.13) % 1) - 0.5) * (w * 0.8);
  });
  return (
    <group position={position} rotation={rotation}>
      <RB size={[w + 0.2, h + 0.2, 0.08]} r={0.04} color="#ffffff" line={0.035} />
      <mesh position={[0, -h * 0.22, 0.045]} material={toon("#cfeaf7")}>
        <boxGeometry args={[w, h * 0.56, 0.01]} />
      </mesh>
      <mesh position={[0, h * 0.28, 0.045]} material={toon("#a9dcf3")}>
        <boxGeometry args={[w, h * 0.44, 0.01]} />
      </mesh>
      {/* far hills */}
      <mesh position={[-w * 0.2, -h * 0.42, 0.05]} scale={[1, 1, 0.03]} material={toon("#9bd3b4")}>
        <sphereGeometry args={[w * 0.32, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <group ref={cloud} position={[0, h * 0.2, 0.06]}>
        {[
          [-0.14, 0, 0.12],
          [0.04, 0.05, 0.15],
          [0.2, 0, 0.11],
        ].map(([x, y, r], i) => (
          <mesh key={i} position={[x, y, 0]} scale={[1, 0.75, 0.2]} material={toon("#ffffff")}>
            <sphereGeometry args={[r, 12, 8]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0, 0.09]} material={toon("#ffffff")}>
        <boxGeometry args={[0.06, h, 0.03]} />
      </mesh>
      <mesh position={[0, 0, 0.09]} material={toon("#ffffff")}>
        <boxGeometry args={[w, 0.06, 0.03]} />
      </mesh>
      {/* sill, with a little pot on it */}
      <RB size={[w + 0.44, 0.07, 0.24]} r={0.025} color="#ffffff" position={[0, -h / 2 - 0.14, 0.1]} line={0.025} />
      <Plant position={[-w * 0.3, -h / 2 - 0.1, 0.1]} s={0.28} pot="#f5a9b8" />
      {/* a header above */}
      <RB size={[w + 0.36, 0.1, 0.14]} r={0.03} color="#ffffff" position={[0, h / 2 + 0.16, 0.06]} line={0.02} />
      {/* warm light falling into the room */}
      <mesh position={[0, -h * 0.3, 1.25]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[w * 0.95, h * 0.9, 2.4]} />
        <meshBasicMaterial color="#fff1c2" transparent opacity={0.05} depthWrite={false} />
      </mesh>
      {curtains &&
        [-1, 1].map((sd) => (
          <group key={sd} position={[sd * (w / 2 + 0.16), 0.02, 0.14]}>
            <RB size={[0.34, h + 0.5, 0.07]} r={0.03} color={curtains} line={0.025} />
            {[-0.1, 0.1].map((o) => (
              <mesh key={o} position={[o, 0, 0.04]} material={toon("#ffffff")}>
                <boxGeometry args={[0.012, h + 0.3, 0.005]} />
              </mesh>
            ))}
          </group>
        ))}
      <mesh position={[0, h / 2 + 0.3, 0.14]} rotation={[0, 0, Math.PI / 2]} material={toon("#8f5f40")}>
        <cylinderGeometry args={[0.025, 0.025, w + 0.9, 8]} />
      </mesh>
    </group>
  );
}

export function Poster({ position, rotation = [0, 0, 0], w, h, bg, text, ink = INK, stripe }: { position: V3; rotation?: V3; w: number; h: number; bg: string; text: string; ink?: string; stripe?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <P color={bg} line={0.03}>
        <boxGeometry args={[w, h, 0.04]} />
      </P>
      {stripe && (
        <mesh position={[0, -h * 0.32, 0.025]} material={toon(stripe)}>
          <boxGeometry args={[w * 0.8, h * 0.12, 0.01]} />
        </mesh>
      )}
      <Sign text={text} w={w * 0.86} h={Math.min(h * 0.4, w * 0.3)} color={ink} position={[0, stripe ? h * 0.08 : 0, 0.03]} />
      {/* tape at the corners */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * (w / 2 - 0.06), h / 2 - 0.04, 0.03]} rotation={[0, 0, sd * 0.6]} material={toon("#fff6e9")}>
          <boxGeometry args={[0.2, 0.06, 0.01]} />
        </mesh>
      ))}
    </group>
  );
}

export function Pendant({ position, shade = "#f7d774", drop = 1.6 }: { position: V3; shade?: string; drop?: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + position[0]) * 0.025;
  });
  return (
    <group position={[position[0], position[1] + drop, position[2]]}>
      <group ref={g}>
        <mesh position={[0, -drop / 2, 0]} material={toon(INK)}>
          <cylinderGeometry args={[0.012, 0.012, drop, 6]} />
        </mesh>
        <P color={shade} position={[0, -drop, 0]} line={0.03}>
          <cylinderGeometry args={[0.12, 0.42, 0.36, 22, 1, true]} />
        </P>
        <mesh position={[0, -drop - 0.14, 0]} material={toon("#fff3c4", "#fff3c4")}>
          <sphereGeometry args={[0.1, 12, 10]} />
        </mesh>
      </group>
    </group>
  );
}

export function Baseboard({ z, color, y = 0.09, w = 16 }: { z: number; color: string; y?: number; w?: number }) {
  return (
    <P color={color} position={[0, y, z]} line={0.02}>
      <boxGeometry args={[w, 0.18, 0.06]} />
    </P>
  );
}

/** Floorboard seams (or tile grout when `tiles`). */
export function Boards({ color, step = 0.75, tiles = false, z0 = -4.5, z1 = 6.4 }: { color: string; step?: number; tiles?: boolean; z0?: number; z1?: number }) {
  const lines: React.ReactNode[] = [];
  for (let z = z0 + step; z < z1; z += step)
    lines.push(
      <mesh key={`z${z}`} position={[0, 0.004, z]} material={toon(color)}>
        <boxGeometry args={[16, 0.004, 0.025]} />
      </mesh>,
    );
  if (tiles)
    for (let x = -8 + step * 1.5; x < 8; x += step * 1.5)
      lines.push(
        <mesh key={`x${x}`} position={[x, 0.004, (z0 + z1) / 2]} material={toon(color)}>
          <boxGeometry args={[0.025, 0.004, z1 - z0]} />
        </mesh>,
      );
  return <group>{lines}</group>;
}

export function Fern({ position, scale = 1, pot = "#e86f5b", leaf = "#5fb98f" }: { position: V3; scale?: number; pot?: string; leaf?: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.z = Math.sin(clock.elapsedTime * 1.1 + position[0] * 2) * 0.04;
  });
  return (
    <group position={position} scale={scale}>
      <P color={pot} position={[0, 0.28, 0]} line={0.03}>
        <cylinderGeometry args={[0.3, 0.22, 0.56, 16]} />
      </P>
      <group ref={g} position={[0, 0.56, 0]}>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <P key={i} color={i % 2 ? leaf : "#7fcfb5"} position={[Math.sin(a) * 0.22, 0.35, Math.cos(a) * 0.22]} rotation={[Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6]} line={0.02}>
              <coneGeometry args={[0.12, 0.8, 6]} />
            </P>
          );
        })}
      </group>
    </group>
  );
}

export function Mug({ position, color = "#9fd6e8" }: { position: V3; color?: string }) {
  const steam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    steam.current?.children.forEach((c, i) => {
      const t = (clock.elapsedTime * 0.5 + i / 3) % 1;
      c.position.y = 0.14 + t * 0.35;
      c.position.x = Math.sin(t * 6 + i) * 0.03;
      c.scale.setScalar(0.6 + t * 0.8);
      ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - t);
    });
  });
  return (
    <group position={position}>
      <P color={color} position={[0, 0.06, 0]} line={0.015}>
        <cylinderGeometry args={[0.06, 0.055, 0.12, 14]} />
      </P>
      <mesh position={[0.07, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} material={toon(color)}>
        <torusGeometry args={[0.03, 0.012, 6, 12]} />
      </mesh>
      <group ref={steam}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.035, 8, 6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function BookStack({ position, n = 4, rotation = 0 }: { position: V3; n?: number; rotation?: number }) {
  const C = ["#f5a9b8", "#9fd6e8", "#f7d774", "#a6dcc8", "#c4bdf2", "#ffb27a"];
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <P key={i} color={C[(i + Math.round(position[0] * 3)) % C.length]} position={[((i * 7) % 3) * 0.02 - 0.02, 0.05 + i * 0.1, 0]} rotation={[0, ((i * 5) % 4) * 0.12 - 0.18, 0]} line={0.012}>
          <boxGeometry args={[0.5 - (i % 2) * 0.06, 0.09, 0.36]} />
        </P>
      ))}
    </group>
  );
}

/** A sleeping cat. It breathes. */
export function Cat({ position, rotation = 0, color = "#ffb27a" }: { position: V3; rotation?: number; color?: string }) {
  const body = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (body.current) body.current.scale.y = 1 + Math.sin(clock.elapsedTime * 1.8) * 0.06;
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <group ref={body}>
        <P color={color} position={[0, 0.12, 0]} scale={[1.4, 0.75, 1]} line={0.02}>
          <sphereGeometry args={[0.2, 16, 12]} />
        </P>
      </group>
      <P color={color} position={[0.25, 0.13, 0.04]} line={0.02}>
        <sphereGeometry args={[0.12, 14, 10]} />
      </P>
      {[-0.06, 0.06].map((z) => (
        <P key={z} color={color} position={[0.28, 0.24, 0.04 + z]} line={0.012}>
          <coneGeometry args={[0.04, 0.08, 4]} />
        </P>
      ))}
      {/* closed eyes */}
      {[-0.04, 0.05].map((z) => (
        <mesh key={z} position={[0.36, 0.14, 0.04 + z]} material={toon(INK)}>
          <boxGeometry args={[0.01, 0.01, 0.035]} />
        </mesh>
      ))}
      <P color={color} position={[-0.2, 0.06, 0.16]} rotation={[0, 0.6, Math.PI / 2]} line={0.012}>
        <capsuleGeometry args={[0.035, 0.3, 4, 8]} />
      </P>
    </group>
  );
}

/** A string of bulbs that sags and twinkles. */
export function StringLights({ x0, x1, y, z, n = 18 }: { x0: number; x1: number; y: number; z: number; n?: number }) {
  const g = useRef<THREE.Group>(null);
  const C = ["#f7d774", "#f5a9b8", "#9fd6e8", "#a6dcc8", "#ffb27a"];
  useFrame(({ clock }) => {
    g.current?.children.forEach((c, i) => {
      const m = (c as THREE.Mesh).material as THREE.MeshToonMaterial;
      if (m.emissiveIntensity !== undefined) m.emissiveIntensity = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.2 + i * 1.7));
    });
  });
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const seg = (t * 3) % 1; // three swags
    return [x0 + (x1 - x0) * t, y - Math.sin(seg * Math.PI) * 0.35, z] as V3;
  });
  return (
    <group>
      {pts.slice(1).map((p, i) => {
        const a = pts[i];
        const mid: V3 = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2, z];
        const len = Math.hypot(p[0] - a[0], p[1] - a[1]);
        return (
          <mesh key={i} position={mid} rotation={[0, 0, Math.atan2(p[1] - a[1], p[0] - a[0]) + Math.PI / 2]} material={toon(INK)}>
            <cylinderGeometry args={[0.01, 0.01, len, 4]} />
          </mesh>
        );
      })}
      <group ref={g}>
        {pts.map((p, i) => (
          <mesh key={i} position={[p[0], p[1] - 0.07, z + 0.02]}>
            <sphereGeometry args={[0.065, 10, 8]} />
            <meshToonMaterial color={C[i % C.length]} emissive={C[i % C.length]} emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Pennants({ x0, x1, y, z, n = 14 }: { x0: number; x1: number; y: number; z: number; n?: number }) {
  const C = ["#e86f5b", "#f7d774", "#9fd6e8", "#a6dcc8", "#c4bdf2"];
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, y, z]} rotation={[0, 0, Math.PI / 2]} material={toon(INK)}>
        <cylinderGeometry args={[0.012, 0.012, x1 - x0, 4]} />
      </mesh>
      {Array.from({ length: n }, (_, i) => (
        <P key={i} color={C[i % C.length]} position={[x0 + ((i + 0.5) / n) * (x1 - x0), y - 0.2, z + 0.02]} rotation={[0, 0, Math.PI]} line={0.012}>
          <coneGeometry args={[0.16, 0.36, 3]} />
        </P>
      ))}
    </group>
  );
}

export function Bench({ position, rotation = 0, len = 2.4, color = "#c99a74" }: { position: V3; rotation?: number; len?: number; color?: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[len, 0.09, 0.5]} r={0.035} color={color} position={[0, 0.45, 0]} line={0.03} />
      <RB size={[len - 0.1, 0.46, 0.07]} r={0.035} color={color} position={[0, 0.82, 0.24]} rotation={[-0.06, 0, 0]} line={0.03} />
      {[-0.25, 0, 0.25].map((x) => (
        <RB key={x} size={[0.03, 0.34, 0.03]} r={0.01} color="#8f5f40" position={[x * len * 0.7, 0.6, 0.22]} line={0.01} />
      ))}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[(sd * (len - 0.2)) / 2, 0, 0]}>
          <RB size={[0.08, 0.44, 0.45]} r={0.03} color="#8f5f40" position={[0, 0.22, 0]} line={0.02} />
          <RB size={[0.1, 0.07, 0.5]} r={0.03} color="#8f5f40" position={[0, 0.66, 0.02]} line={0.02} />
        </group>
      ))}
    </group>
  );
}

export function Globe({ position }: { position: V3 }) {
  const ball = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ball.current) ball.current.rotation.y += dt * 0.4;
  });
  return (
    <group position={position}>
      <P color="#8f5f40" position={[0, 0.45, 0]} line={0.02}>
        <cylinderGeometry args={[0.04, 0.2, 0.9, 10]} />
      </P>
      <group ref={ball} position={[0, 1.15, 0]} rotation={[0, 0, 0.4]}>
        <P color="#8fb8f5" line={0.025}>
          <sphereGeometry args={[0.32, 20, 14]} />
        </P>
        {[
          [0.2, 0.1, 0.22],
          [-0.18, -0.08, 0.24],
          [0.05, 0.22, -0.2],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1, 0.7, 0.4]} material={toon("#7fcfb5")}>
            <sphereGeometry args={[0.11, 10, 8]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0.4, 0]} material={toon("#f7d774")}>
        <torusGeometry args={[0.38, 0.02, 6, 28, Math.PI * 1.3]} />
      </mesh>
    </group>
  );
}

export function Backpack({ position, color, rotation = 0 }: { position: V3; color: string; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <P color={color} position={[0, 0.22, 0]} line={0.02}>
        <boxGeometry args={[0.36, 0.44, 0.22]} />
      </P>
      <P color={color} position={[0, 0.14, 0.13]} line={0.015}>
        <boxGeometry args={[0.26, 0.18, 0.06]} />
      </P>
      <mesh position={[0, 0.46, 0]} rotation={[0, Math.PI / 2, 0]} material={toon(INK)}>
        <torusGeometry args={[0.08, 0.015, 4, 10, Math.PI]} />
      </mesh>
    </group>
  );
}

export function Trophy({ position, color = "#f7d774", s = 1 }: { position: V3; color?: string; s?: number }) {
  return (
    <group position={position} scale={s}>
      <P color="#8f5f40" position={[0, 0.06, 0]} line={0.015}>
        <boxGeometry args={[0.22, 0.12, 0.22]} />
      </P>
      <P color={color} position={[0, 0.2, 0]} line={0.012}>
        <cylinderGeometry args={[0.03, 0.05, 0.16, 8]} />
      </P>
      <P color={color} emissive={color} position={[0, 0.38, 0]} line={0.015}>
        <cylinderGeometry args={[0.14, 0.06, 0.22, 14]} />
      </P>
    </group>
  );
}

function Rail({ x0, x1, z, h = 0.9, color = "#a8734f" }: { x0: number; x1: number; z: number; h?: number; color?: string }) {
  const posts = Math.max(2, Math.round((x1 - x0) / 0.5) + 1);
  return (
    <group>
      <P color={color} position={[(x0 + x1) / 2, h, z]} line={0.025}>
        <boxGeometry args={[x1 - x0, 0.09, 0.12]} />
      </P>
      {Array.from({ length: posts }, (_, i) => (
        <P key={i} color="#c99a74" position={[x0 + ((x1 - x0) * i) / (posts - 1), h / 2, z]} line={0.012}>
          <cylinderGeometry args={[0.035, 0.035, h, 8]} />
        </P>
      ))}
    </group>
  );
}

export function StudioCam({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (head.current) head.current.rotation.y = Math.sin(clock.elapsedTime * 0.4 + position[0]) * 0.25;
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.sin((i / 3) * Math.PI * 2) * 0.22, 0.6, Math.cos((i / 3) * Math.PI * 2) * 0.22]} rotation={[Math.cos((i / 3) * Math.PI * 2) * -0.35, 0, Math.sin((i / 3) * Math.PI * 2) * 0.35]} material={toon(INK)}>
          <cylinderGeometry args={[0.025, 0.025, 1.25, 6]} />
        </mesh>
      ))}
      <group ref={head} position={[0, 1.3, 0]}>
        <P color="#3a3554" line={0.02}>
          <boxGeometry args={[0.36, 0.32, 0.6]} />
        </P>
        <P color="#2b2540" position={[0, 0, -0.38]} rotation={[Math.PI / 2, 0, 0]} line={0.015}>
          <cylinderGeometry args={[0.12, 0.14, 0.2, 14]} />
        </P>
        <mesh position={[0.12, 0.2, 0.2]} material={toon("#ff5a4a", "#ff5a4a")}>
          <sphereGeometry args={[0.035, 8, 6]} />
        </mesh>
      </group>
    </group>
  );
}

function Spotlight({ position, aim = 0 }: { position: V3; aim?: number }) {
  return (
    <group position={position} rotation={[0, aim, 0]}>
      <mesh position={[0, 1.2, 0]} material={toon(INK)}>
        <cylinderGeometry args={[0.03, 0.03, 2.4, 6]} />
      </mesh>
      <group position={[0, 2.45, 0]} rotation={[-0.5, 0, 0]}>
        <P color="#3a3554" line={0.02}>
          <cylinderGeometry args={[0.18, 0.24, 0.42, 14]} />
        </P>
        <mesh position={[0, -0.22, 0]} material={toon("#fff3c4", "#fff3c4")}>
          <cylinderGeometry args={[0.2, 0.2, 0.02, 14]} />
        </mesh>
        {/* a soft beam */}
        <mesh position={[0, -1.6, 0]}>
          <cylinderGeometry args={[0.2, 0.9, 2.8, 18, 1, true]} />
          <meshBasicMaterial color="#fff3c4" transparent opacity={0.09} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

export function Laptop({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <P color="#c0c6cf" position={[0, 0.015, 0]} line={0.012}>
        <boxGeometry args={[0.46, 0.03, 0.32]} />
      </P>
      <group position={[0, 0.03, -0.16]} rotation={[-0.3, 0, 0]}>
        <P color="#c0c6cf" position={[0, 0.15, 0]} line={0.012}>
          <boxGeometry args={[0.46, 0.3, 0.02]} />
        </P>
        <mesh position={[0, 0.15, 0.012]} material={toon("#9fd6e8", "#9fd6e8")}>
          <boxGeometry args={[0.4, 0.24, 0.005]} />
        </mesh>
      </group>
    </group>
  );
}

export function WaterCooler({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <P color="#fff6e9" position={[0, 0.55, 0]} line={0.03}>
        <boxGeometry args={[0.5, 1.1, 0.5]} />
      </P>
      <mesh position={[0, 1.42, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.6, 18]} />
        <meshToonMaterial color="#9fd6e8" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0.08, 0.8, 0.26]} material={toon("#e86f5b")}>
        <boxGeometry args={[0.06, 0.06, 0.04]} />
      </mesh>
      <mesh position={[-0.08, 0.8, 0.26]} material={toon("#8fb8f5")}>
        <boxGeometry args={[0.06, 0.06, 0.04]} />
      </mesh>
    </group>
  );
}

export function CoatRack({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <P color="#8f5f40" position={[0, 0.9, 0]} line={0.02}>
        <cylinderGeometry args={[0.04, 0.05, 1.8, 8]} />
      </P>
      <P color="#8f5f40" position={[0, 0.03, 0]} line={0.02}>
        <cylinderGeometry args={[0.28, 0.3, 0.06, 14]} />
      </P>
      <P color="#e86f5b" position={[0.12, 1.45, 0.04]} line={0.02}>
        <boxGeometry args={[0.18, 0.55, 0.32]} />
      </P>
      <P color="#2b2540" position={[0, 1.86, 0]} line={0.015}>
        <cylinderGeometry args={[0.16, 0.18, 0.1, 14]} />
      </P>
    </group>
  );
}

function Bin({ position, color = "#8fb8f5" }: { position: V3; color?: string }) {
  return (
    <group position={position}>
      <P color={color} position={[0, 0.25, 0]} line={0.025}>
        <cylinderGeometry args={[0.22, 0.18, 0.5, 14, 1, true]} />
      </P>
      <P color={color} position={[0, 0.5, 0]} line={0.015} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.02, 6, 16]} />
      </P>
      <mesh position={[0.02, 0.42, 0.03]} material={toon("#ffffff")}>
        <icosahedronGeometry args={[0.08, 0]} />
      </mesh>
      <mesh position={[-0.06, 0.38, -0.02]} material={toon("#f7d774")}>
        <icosahedronGeometry args={[0.06, 0]} />
      </mesh>
    </group>
  );
}

function Cushion({ position, color }: { position: V3; color: string }) {
  return (
    <P color={color} position={position} scale={[1, 0.38, 1]} line={0.025}>
      <sphereGeometry args={[0.38, 16, 12]} />
    </P>
  );
}

/* ---------------- what each room gets ---------------- */

export const DECOR_BOXES: Partial<Record<Variant, [number, number, number, number][]>> = {
  library: [
    [-7.1, -1.6, -6.1, -0.8], // book cart
    [6.6, -2.2, 7.3, -1.4], // globe
    [-4.22, 4.45, -2.98, 5.2], // carrels
    [-2.82, 4.45, -1.58, 5.2],
    [2.38, 4.45, 3.62, 5.2],
    [3.78, 4.45, 5.02, 5.2],
    [5.75, 4.2, 6.85, 5.0], // returns cart
    [-6.15, 5.6, -5.05, 6.1], // newspaper rack
  ],
  trophy: [
    [-6.45, 3.1, -3.95, 3.7], // bench
    [-7.4, -4.1, -6.7, -3.4], // fern
    [3.8, 4.1, 6.2, 4.7], // right bench
  ],
  nook: [
    [-2.65, 0.45, -1.95, 1.15],
    [1.95, 0.4, 2.65, 1.1],
    [-5.4, 2.5, -4.6, 3.3], // floor cushion
    [-5.8, 5.45, -3.4, 6.4], // front sofa
    [4.1, 4.6, 5.1, 5.6], // snack table
    [6.1, 5.65, 6.9, 6.4], // mini fridge
    [2.35, 3.95, 3.65, 5.25], // beanbag
  ],
  prep: [
    [6.9, -2.9, 7.5, -2.3],
    [-7.5, -3.1, -6.9, -2.5],
    [-1.35, -1.25, 1.35, -0.75],
    [-2.3, -0.05, -1.8, 0.45], // end chairs
    [1.8, -0.05, 2.3, 0.45],
    [-7.9, 0.9, -6.9, 3.1], // lounge sofa
    [-7.65, 3.4, -7.05, 4.0], // side table
    [6.35, 0.95, 7.65, 2.25], // beanbags
    [6.15, 2.55, 7.45, 3.85],
    [6.05, 5.65, 7.35, 6.4], // printer station
  ],
  test: [
    [-7.5, -2.1, -6.9, -1.5],
    [-8.0, 3.2, -7.45, 5.8], // lockers
    [-7.4, 2.65, -6.8, 3.25], // recycling bin
    [6.45, 0.4, 7.4, 1.3], // supply cart
    [6.75, 4.9, 7.4, 5.5], // recycling bin
    [-5.4, 4.85, -3.8, 5.65], // sign-in table
    [-2.1, 5.7, -1.3, 6.3], // plant
    [1.3, 5.7, 2.1, 6.3], // plant
    [4.65, 5.15, 5.15, 5.65], // flag stand
  ],
  drill: [
    [-7.0, -0.4, -6.2, 2.4], // bench
    [-6.1, 2.8, -5.1, 4.0], // rolled mats
    [4.95, 3.45, 5.65, 3.95], // ball crate
    [6.4, -1.5, 7.4, -0.5], // trophy shelf
    [6.1, 3.75, 7.9, 5.75], // bleachers
    [-2.9, 5.65, -2.3, 6.25], // water cooler
    [-4.85, 4.35, -3.35, 5.15], // jump boxes
    [2.0, 5.65, 2.6, 6.25], // plant
  ],
  court: [
    [-6.3, 4.95, -3.1, 5.65],
    [3.1, 4.95, 6.3, 5.65],
    [-7.3, -0.9, -6.0, 2.1], // jury box
    [5.9, -0.9, 6.95, 0.5], // witness stand
    [-7.3, 2.9, -2.3, 3.1],
    [2.3, 2.9, 7.3, 3.1],
    [-6.3, 3.9, -3.1, 4.6],
    [3.1, 3.9, 6.3, 4.6],
    [3.0, -1.4, 4.2, -0.6],
    [-4.2, -1.4, -3.0, -0.6], // court reporter
    [6.1, 1.3, 7.4, 2.2], // bailiff desk
    [-2.2, 5.65, -1.5, 6.3], // coat rack
    [1.5, 5.65, 2.2, 6.3], // plant
  ],
  buzz: [
    [-5.9, 4.9, -3.1, 5.5],
    [3.1, 4.9, 5.9, 5.5],
    [-7.3, 0.2, -6.5, 1.0],
    [-3.75, 0.95, -2.65, 1.55],
    [2.65, 0.95, 3.75, 1.55],
    [-6.3, 3.2, -5.7, 3.8],
    [5.7, 3.2, 6.3, 3.8],
    [-7.95, 4.1, -6.0, 5.9], // audience bleachers
    [1.1, 3.85, 2.3, 4.65], // camera dolly
    [6.1, 3.85, 6.95, 5.55], // prize table
  ],
};

const TROPHY_CASE_X = -4.6;
const TROPHY_BOARD_X = 4.6;
const TROPHY_DESK_Z = -1.9;
const BACK = -4.47; // front face of the back wall in the library, nook and prep room
const BACK_TALL = -5.07; // ...and in the test, drill, buzzer and court rooms

/** Court side-wall wainscot and crown; the crown (at 5.0) only exists in the closed-in views. */
function CourtTrim() {
  const close = useView() !== "top";
  return (
    <>
      <WallTrim position={[-7.995, 0, -0.5]} rotation={Math.PI / 2} len={12} wain={1.1} top={5.0} color="#a8734f" rail="#c99a74" crown="#8f5f40" crownOn={close} />
      <WallTrim position={[7.995, 0, -0.5]} rotation={-Math.PI / 2} len={12} wain={1.1} top={5.0} color="#a8734f" rail="#c99a74" crown="#8f5f40" crownOn={close} />
    </>
  );
}

export function RoomDecor({ variant }: { variant: Variant }) {
  switch (variant) {
    case "library":
      return (
        <group>
          <Boards color="#b07a55" />
          <FloorPlant position={[7.0, 0, 1.2]} s={0.95} pot="#f5a9b8" />
          <Stool position={[-3.6, 0, 2.6]} color="#f7d774" />
          <DeskLamp position={[5.0, 1.07, -0.6]} rotation={2.6} shade="#a6dcc8" />
          <PaperStack position={[5.9, 1.07, -0.15]} n={4} rotation={0.3} />
          <Baseboard z={BACK + 0.03} color="#8f5f40" />
          {[-4.8, -1.6, 1.6].map((x, i) => (
            <Pendant key={x} position={[x, 4.4 + i * 0.25, -2.7]} shade={["#f7d774", "#a6dcc8", "#f5a9b8"][i]} drop={1.8} />
          ))}
          <Poster position={[-7.0, 2.4, BACK + 0.03]} w={1.3} h={1.7} bg="#fff6e9" text="Read it twice" stripe="#f7d774" />
          <Clock position={[7.2, 3.9, BACK + 0.05]} r={0.4} rim="#8fb8f5" />
          <Window position={[-7.96, 1.6, 0.4]} rotation={[0, Math.PI / 2, 0]} w={1.8} h={1.2} curtains="#c4bdf2" />
          {/* book cart */}
          <group position={[-6.6, 0, -1.2]} rotation={[0, 0.3, 0]}>
            <P color="#8fb8f5" position={[0, 0.55, 0]} line={0.03}>
              <boxGeometry args={[0.9, 0.06, 0.5]} />
            </P>
            <P color="#8fb8f5" position={[0, 0.22, 0]} line={0.03}>
              <boxGeometry args={[0.9, 0.05, 0.5]} />
            </P>
            {[-0.4, 0.4].map((x) => (
              <P key={x} color={INK} position={[x, 0.38, 0]} line={0}>
                <boxGeometry args={[0.04, 0.7, 0.45]} />
              </P>
            ))}
            <BookStack position={[0, 0.58, 0]} n={3} />
            <BookStack position={[0.05, 0.25, 0]} n={2} rotation={0.4} />
          </group>
          <Globe position={[6.95, 0, -1.8]} />
          <Mug position={[5.65, 1.07, -0.25]} color="#f5a9b8" />
          <Cat position={[-6.45, 0.6, 2.55]} rotation={0.9} />
          <BookStack position={[-5.3, 0, 3.6]} n={5} rotation={0.5} />
        </group>
      );
    case "trophy":
      return (
        <group>
          <Boards color="#c99068" />
          <FloorPlant position={[7.0, 0, 3.3]} s={0.95} pot="#a6dcc8" />
          <Stool position={[-3.4, 0, 3.5]} color="#9fd6e8" />
          <Baseboard z={BACK + 0.03} color="#e86f5b" />
          <Pendant position={[TROPHY_CASE_X, 4.4, -2.2]} shade="#f7d774" drop={1.8} />
          <Pendant position={[0, 4.6, -1.0]} shade="#f5a9b8" drop={1.8} />
          <Pendant position={[TROPHY_BOARD_X, 4.4, -2.2]} shade="#a6dcc8" drop={1.8} />
          <Poster position={[0, 3.2, BACK + 0.03]} w={1.6} h={1.0} bg="#f7d774" text="Keep going" stripe="#e86f5b" />
          <Window position={[-7.96, 1.6, 0.6]} rotation={[0, Math.PI / 2, 0]} w={1.8} h={1.2} curtains="#f5a9b8" />
          <Window position={[7.96, 1.6, 0.6]} rotation={[0, -Math.PI / 2, 0]} w={1.8} h={1.2} curtains="#a6dcc8" />
          <Bench position={[-5.2, 0, 3.4]} len={2.4} color="#e9c49a" />
          <Mug position={[-0.9, 1.07, TROPHY_DESK_Z]} color="#9fd6e8" />
          <BookStack position={[5.2, 0, 3.6]} n={4} rotation={0.4} />
        </group>
      );
    case "nook":
      return (
        <group>
          <Boards color="#b8916c" />
          <FloorPlant position={[-7.0, 0, 0.6]} s={1.0} pot="#f7d774" />
          <FloorPlant position={[7.0, 0, -3.6]} s={0.9} pot="#c4bdf2" />
          <Stool position={[-4.0, 0, 3.5]} color="#a6dcc8" />
          <Baseboard z={BACK + 0.03} color="#a98bd6" />
          <Clock position={[-6.4, 3.8, BACK + 0.05]} r={0.32} rim="#c4bdf2" />
          <Cat position={[-5.6, 0.78, 2.2]} rotation={-0.4} color="#c4bdf2" />
          <Mug position={[0.3, 0.42, 1.4]} color="#f5a9b8" />
          <Cushion position={[-2.3, 0.14, 0.8]} color="#f7d774" />
          <Cushion position={[2.3, 0.14, 0.75]} color="#a6dcc8" />
          <BookStack position={[6.0, 0, 0.6]} n={4} rotation={-0.4} />
          <Window position={[7.96, 1.6, 0.5]} rotation={[0, -Math.PI / 2, 0]} w={1.6} h={1.1} curtains="#c4bdf2" />
        </group>
      );
    case "prep":
      return (
        <group>
          <Boards color="#b6d3c1" tiles step={1.0} />
          <Bulletin position={[-7.1, 3.2, BACK + 0.04]} w={1.3} h={1.0} seed={11} />
          <FloorPlant position={[7.0, 0, 3.4]} s={0.95} pot="#e86f5b" />
          <DeskLamp position={[0.55, 0.83, -0.3]} rotation={-0.6} shade="#f7d774" />
          <PaperStack position={[-0.4, 0.83, 0.35]} n={4} rotation={0.2} />
          <PencilCup position={[0.9, 0.83, 0.5]} />
          <Baseboard z={BACK + 0.03} color="#7fcfb5" />
          <Pendant position={[-3.4, 4.3, -2.6]} shade="#7fcfb5" drop={1.8} />
          <Pendant position={[3.4, 4.3, -2.6]} shade="#f7d774" drop={1.8} />
          <Window position={[7.96, 1.6, 0.6]} rotation={[0, -Math.PI / 2, 0]} w={1.8} h={1.2} curtains="#a6dcc8" />
          <Laptop position={[-1.1, 0.83, -0.35]} rotation={0.2} />
          <Mug position={[0.45, 0.83, 0.45]} color="#f7d774" />
          <Mug position={[-0.2, 0.83, -0.45]} color="#9fd6e8" />
          {[-1.0, 1.0].map((x) => (
            <Chair key={x} position={[x, 0, -1.0]} rotation={0} />
          ))}
          <WaterCooler position={[7.2, 0, -2.6]} />
          <CoatRack position={[-7.2, 0, -2.8]} />
          <Bin position={[3.5, 0, -3.9]} color="#a6dcc8" />
        </group>
      );
    case "test":
      return (
        <group>
          <Boards color="#c49c74" />
          <Poster position={[-6.0, 2.5, BACK_TALL + 0.03]} w={1.4} h={1.1} bg="#f5a9b8" text="No phones" stripe="#fff6e9" />
          <Poster position={[6.3, 2.3, BACK_TALL + 0.03]} rotation={[0, 0, -0.04]} w={1.3} h={1.0} bg="#9fd6e8" text="Read every option" />
          <Clock position={[4.6, 3.6, BACK_TALL + 0.05]} r={0.45} rim="#9fd6e8" />
          {[-1, 1].map((sd) =>
            [-2.0, 2.2].map((z) => <Window key={`${sd}${z}`} position={[sd * 7.96, 1.55, z]} rotation={[0, (-sd * Math.PI) / 2, 0]} w={1.6} h={0.9} />),
          )}
          {[-3, 0, 3].map((x) => (
            <Pendant key={x} position={[x, 4.4, -3.6]} shade="#fff6e9" drop={1.6} />
          ))}
          {(
            [
              [-3.9, 0],
              [3.9, 0],
              [-3.9, 1.8],
              [3.9, 1.8],
              [1.3, 0],
            ] as [number, number][]
          ).map(([x, z], i) => (
            <Backpack key={i} position={[x + 0.62, 0, z + 0.55]} color={["#f5a9b8", "#9fd6e8", "#c4bdf2", "#a6dcc8", "#ffb27a"][i]} rotation={i * 0.5} />
          ))}
          <Bin position={[-7.2, 0, -1.8]} />
          <Fern position={[7.1, 0, -3.8]} scale={0.95} />
          <TestFill />
        </group>
      );
    case "drill":
      return (
        <group>
          <Boards color="#d4ad84" />
          {/* a painted court circle */}
          <mesh position={[0, 0.006, 2.8]} rotation={[-Math.PI / 2, 0, 0]} material={toon("#e86f5b")}>
            <ringGeometry args={[2.2, 2.32, 48]} />
          </mesh>
          <mesh position={[0, 0.006, 2.8]} rotation={[-Math.PI / 2, 0, 0]} material={toon("#e86f5b")}>
            <planeGeometry args={[16, 0.1]} />
          </mesh>
          <Pennants x0={-7.6} x1={7.6} y={4.9} z={BACK_TALL + 0.06} n={20} />
          <Poster position={[-5.0, 2.7, BACK_TALL + 0.03]} w={2.0} h={1.0} bg="#e86f5b" text="Reps win" ink="#fff6e9" />
          <Poster position={[5.0, 2.7, BACK_TALL + 0.03]} w={2.0} h={1.0} bg="#9fd6e8" text="Fast + right" />
          {/* scoreboard */}
          <group position={[2.6, 3.6, BACK_TALL + 0.04]}>
            <P color="#2b2540" line={0.03}>
              <boxGeometry args={[1.5, 0.8, 0.08]} />
            </P>
            <Sign text="10/10" w={1.2} h={0.5} color="#7fe0b8" position={[0, 0, 0.05]} />
          </group>
          <Bench position={[-6.6, 0, 1.0]} rotation={Math.PI / 2} len={2.6} color="#f7d774" />
          {[0.2, 0.6, 1.5].map((z, i) => (
            <P key={z} color={["#9fd6e8", "#f5a9b8", "#a6dcc8"][i]} position={[-6.5, 0.62, z]} line={0.015}>
              <cylinderGeometry args={[0.06, 0.06, 0.26, 12]} />
            </P>
          ))}
          {/* trophy shelf */}
          <group position={[6.9, 0, -1.0]}>
            <P color="#b98560" position={[0, 0.55, 0]} line={0.03}>
              <boxGeometry args={[0.8, 1.1, 0.8]} />
            </P>
            <Trophy position={[0, 1.1, -0.15]} />
            <Trophy position={[0.1, 1.1, 0.2]} color="#c0c6cf" s={0.8} />
          </group>
          <Window position={[7.96, 1.8, 2.4]} rotation={[0, -Math.PI / 2, 0]} w={1.6} h={0.6} />
          <Clock position={[-2.6, 4.2, BACK_TALL + 0.05]} r={0.32} rim="#f7d774" />
          <DrillFill />
        </group>
      );
    case "court":
      return (
        <group>
          <Boards color="#c08f66" />
          <CourtTrim />
          {/* the well and the aisle */}
          <Rug position={[0, 0, 1.1]} w={4.6} d={2.8} field="#8f3f3a" border="#f7d774" stripe="#a8534b" />
          <Rug position={[0, 0, 4.7]} w={1.3} d={2.4} field="#8f3f3a" border="#f7d774" />
          {/* law books and framed portraits on the back wall */}
          <Bookshelf position={[-6.4, 0, BACK_TALL + 0.3]} w={1.7} h={2.3} rows={5} seed={3} wood="#8f5f40" />
          <Bookshelf position={[6.4, 0, BACK_TALL + 0.3]} w={1.7} h={2.3} rows={5} seed={6} wood="#8f5f40" />
          <Picture position={[-4.4, 3.2, BACK_TALL + 0.05]} w={0.8} h={1.0} frame="#f7d774" sky="#c9b8a2" hill="#8f5f40" />
          <Picture position={[4.4, 3.2, BACK_TALL + 0.05]} w={0.8} h={1.0} frame="#f7d774" sky="#c9b8a2" hill="#8f5f40" />
          {/* flags by the bench */}
          <Flag position={[-4.0, 0, -4.4]} color="#8fb8f5" h={2.5} />
          <Flag position={[4.0, 0, -4.4]} color="#e86f5b" h={2.5} />
          {/* jury box on the left wall */}
          <group position={[-6.65, 0, 0.6]} rotation={[0, Math.PI / 2, 0]}>
            <RB size={[3.0, 0.1, 1.15]} r={0.03} color="#a8734f" position={[0, 0.05, 0]} line={0.03} />
            <RB size={[3.0, 0.95, 0.07]} r={0.03} color="#b98560" position={[0, 0.55, 0.55]} line={0.03} />
            <RB size={[3.1, 0.07, 0.14]} r={0.03} color="#8f5f40" position={[0, 1.05, 0.55]} line={0.03} />
            {[-1.0, 0, 1.0].map((x, i) => (
              <group key={x}>
                <Chair position={[x, 0.12, 0.15]} rotation={Math.PI} color={["#e86f5b", "#f7d774", "#9fd6e8"][i]} h={0.95} />
                <Chair position={[x, 0.42, -0.3]} rotation={Math.PI} color={["#9fd6e8", "#e86f5b", "#f7d774"][i]} h={0.95} />
              </group>
            ))}
            <RB size={[3.0, 0.3, 0.4]} r={0.03} color="#8f5f40" position={[0, 0.15, -0.38]} line={0.02} />
          </group>
          {/* witness stand on the right */}
          <group position={[6.5, 0, -0.2]} rotation={[0, -Math.PI / 2, 0]}>
            <RB size={[1.0, 0.25, 0.9]} r={0.04} color="#a8734f" position={[0, 0.125, 0]} line={0.03} />
            <RB size={[0.95, 0.9, 0.08]} r={0.035} color="#b98560" position={[0, 0.7, 0.4]} line={0.03} />
            <RB size={[0.08, 0.9, 0.7]} r={0.035} color="#b98560" position={[-0.44, 0.7, 0.05]} line={0.03} />
            <RB size={[0.08, 0.9, 0.7]} r={0.035} color="#b98560" position={[0.44, 0.7, 0.05]} line={0.03} />
            <RB size={[1.05, 0.06, 0.16]} r={0.025} color="#8f5f40" position={[0, 1.18, 0.4]} line={0.02} />
            <Chair position={[0, 0.25, -0.1]} rotation={Math.PI} color="#8f3f3a" />
          </group>
          {/* a second row of gallery pews */}
          <Bench position={[-4.7, 0, 5.25]} len={3.0} color="#a8734f" />
          <Bench position={[4.7, 0, 5.25]} len={3.0} color="#a8734f" />
          {/* clerk's desk dressing */}
          <PaperStack position={[3.3, 0.9, -1.0]} n={4} rotation={0.4} />
          <Cable pts={[[3.6, 0.9, -1.2], [3.7, 0.012, -1.45], [2.8, 0.012, -1.6], [1.9, 0.012, -1.0]]} />
          <Plant position={[3.0, 0.9, -0.85]} s={0.45} />
          <Baseboard z={BACK_TALL + 0.12} color="#8f5f40" />
          {/* the bar: a rail between the well and the gallery, with a gap to walk through */}
          <Rail x0={-7.3} x1={-2.3} z={3.0} />
          <Rail x0={2.3} x1={7.3} z={3.0} />
          <Bench position={[-4.7, 0, 4.25]} len={3.0} color="#a8734f" />
          <Bench position={[4.7, 0, 4.25]} len={3.0} color="#a8734f" />
          {/* the clerk's desk */}
          <group position={[3.6, 0, -1.0]}>
            <P color="#b98560" position={[0, 0.45, 0]} line={0.03}>
              <boxGeometry args={[1.1, 0.9, 0.7]} />
            </P>
            <Laptop position={[0, 0.9, 0]} rotation={Math.PI} />
          </group>
          {/* wall lamps */}
          {[-4.5, 4.5].map((x) => (
            <group key={x} position={[x, 3.2, BACK_TALL + 0.08]}>
              <P color="#f7d774" emissive="#f7d774" position={[0, 0.12, 0.1]} line={0.02}>
                <cylinderGeometry args={[0.16, 0.1, 0.3, 14, 1, true]} />
              </P>
              <P color="#8f5f40" line={0.015}>
                <boxGeometry args={[0.1, 0.2, 0.12]} />
              </P>
            </group>
          ))}
          <Clock position={[6.6, 4.3, BACK_TALL + 0.05]} r={0.4} rim="#a8734f" />
          <Fern position={[-7.2, 0, -1.2]} />
          <Fern position={[7.2, 0, -1.4]} scale={0.9} />
          {[1.0, 4.6].map((z) => (
            <group key={z}>
              <Window position={[-7.96, 1.75, z]} rotation={[0, Math.PI / 2, 0]} w={1.6} h={0.8} curtains="#e86f5b" />
              <Window position={[7.96, 1.75, z]} rotation={[0, -Math.PI / 2, 0]} w={1.6} h={0.8} curtains="#e86f5b" />
            </group>
          ))}
          <CourtFill />
        </group>
      );
    case "buzz":
      return (
        <group>
          <Boards color="#d4ad84" />
          <WallTrim position={[-7.995, 0, -0.5]} rotation={Math.PI / 2} len={12} wain={0.9} top={2.4} color="#ffb27a" />
          <WallTrim position={[7.995, 0, -0.5]} rotation={-Math.PI / 2} len={12} wain={0.9} top={2.4} color="#ffb27a" />
          <Rug position={[0, 0, 1.7]} w={9.6} d={2.6} field="#c4bdf2" border="#f7d774" stripe="#a99be0" />
          {/* lighting truss across the stage */}
          <group position={[0, 5.6, -1.0]}>
            <RB size={[13, 0.12, 0.12]} r={0.04} color="#3a3554" line={0.03} />
            {[-5, -2.5, 0, 2.5, 5].map((x, i) => (
              <group key={x} position={[x, -0.15, 0]} rotation={[0.4, 0, 0]}>
                <P color="#3a3554" line={0.02}>
                  <cylinderGeometry args={[0.1, 0.14, 0.26, 12]} />
                </P>
                <mesh position={[0, -0.14, 0]} material={toon("#fff3c4", "#fff3c4")}>
                  <cylinderGeometry args={[0.12, 0.12, 0.02, 12]} />
                </mesh>
                <mesh position={[0, -0.4, 0]}>
                  <cylinderGeometry args={[0.12, 0.45, 0.8, 12, 1, true]} />
                  <meshBasicMaterial color={["#ffcf6e", "#f5a9b8", "#9fd6e8", "#a6dcc8", "#ffcf6e"][i]} transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
                </mesh>
              </group>
            ))}
          </group>
          {/* audience seats and a monitor stack */}
          {[-1, 1].map((sd) => (
            <group key={sd} position={[sd * 4.5, 0, 5.2]}>
              {[-0.9, 0, 0.9].map((x, i) => (
                <Chair key={x} position={[x, 0, 0]} rotation={Math.PI} color={["#f5a9b8", "#9fd6e8", "#f7d774"][(i + (sd > 0 ? 1 : 0)) % 3]} />
              ))}
            </group>
          ))}
          <group position={[-6.9, 0, 0.6]}>
            <RB size={[0.8, 0.5, 0.6]} r={0.04} color="#3a3554" position={[0, 0.25, 0]} line={0.03} />
            <RB size={[0.7, 0.45, 0.6]} r={0.04} color="#3a3554" position={[0, 0.75, 0]} line={0.03} />
            <mesh position={[0.31, 0.75, 0]} rotation={[0, Math.PI / 2, 0]} material={toon("#9fd6e8", "#9fd6e8")}>
              <planeGeometry args={[0.5, 0.3]} />
            </mesh>
          </group>
          <Cable pts={[[-6, 0.012, 3.2], [-4.6, 0.012, 2.6], [-3.4, 0.012, 1.8], [-3.2, 0.012, 1.4]]} />
          <Cable pts={[[6, 0.012, 3.2], [4.6, 0.012, 2.6], [3.4, 0.012, 1.8], [3.2, 0.012, 1.4]]} />
          <Cable pts={[[-6.9, 0.012, 0.9], [-6.2, 0.012, 1.8], [-5.5, 0.012, 3.0]]} />
          <FloorPlant position={[7.0, 0, 0.4]} s={0.95} pot="#ffb27a" />
          {/* the stage circle under the podiums */}
          <mesh position={[0, 0.028, 1.6]} rotation={[-Math.PI / 2, 0, 0]} material={toon("#ffb27a")}>
            <ringGeometry args={[3.9, 4.05, 56]} />
          </mesh>
          <Pennants x0={-7.6} x1={7.6} y={5.2} z={BACK_TALL + 0.06} n={22} />
          {/* rival teams' podiums, lit and waiting */}
          {[-3.2, 3.2].map((x, i) => (
            <group key={x} position={[x, 0, 1.25]}>
              <P color={i ? "#9fd6e8" : "#a6dcc8"} position={[0, 0.5, 0]} line={0.04}>
                <boxGeometry args={[1.0, 1.0, 0.5]} />
              </P>
              <P color="#fff6e9" position={[0, 1.04, 0]} line={0.03}>
                <boxGeometry args={[1.1, 0.08, 0.6]} />
              </P>
              <P color="#e86f5b" position={[0, 1.13, 0]} line={0.02}>
                <sphereGeometry args={[0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </P>
              <Sign text={i ? "Team B" : "Team A"} w={0.8} h={0.26} position={[0, 0.6, 0.26]} />
            </group>
          ))}
          <StudioCam position={[-6, 0, 3.5]} rotation={Math.PI - 0.5} />
          <StudioCam position={[6, 0, 3.5]} rotation={Math.PI + 0.5} />
          <Spotlight position={[-6.8, 0, -2.6]} aim={-0.7} />
          <Spotlight position={[6.8, 0, -2.6]} aim={0.7} />
          {/* ON AIR */}
          <group position={[5.6, 4.2, BACK_TALL + 0.05]}>
            <P color="#e86f5b" emissive="#ff6b4a" line={0.03}>
              <boxGeometry args={[1.3, 0.45, 0.08]} />
            </P>
            <Sign text="ON AIR" w={1.1} h={0.34} color="#fff6e9" position={[0, 0, 0.05]} />
          </group>
          <Clock position={[-5.6, 4.2, BACK_TALL + 0.05]} r={0.36} rim="#ffb27a" />
          <BuzzFill />
        </group>
      );
  }
}
