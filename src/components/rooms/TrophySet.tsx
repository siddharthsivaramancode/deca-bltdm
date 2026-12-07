"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { P } from "../world/P";
import { INK } from "../world/toon";
import { useTrophies, type Achievement } from "@/lib/trophies";
import { TrophyExtras } from "./sets2/extras";
import { BankerLamp, Dot, Glow, Mug, Plant, RB, Rug, Shell, Sign, Spines, type Spine, type V3 } from "./sets2/kit";

/* The Trophy Room: a glass trophy case on the left, the score wall on the right, a podium at the back and
   the coach's desk in the middle. Every achievement has its own slot in the case: earned ones are real
   gleaming trophies under their own light; ones still to win are faint ghosts on an empty plinth. */

export const TROPHY_CASE = -4.6; // x of the case
export const TROPHY_BOARD = 4.6; // x of the score wall
export const TROPHY_DESK: [number, number] = [0, -1.9];
const CASE_Z = -4.1;
const CASE_W = 3.8;
const CASE_H = 3.3;

const GOLD = { c: "#f7c948", e: "#9a6f10" };
const SILVER = { c: "#d9deea", e: "#5d6578" };
const BRONZE = { c: "#e0925c", e: "#7d4120" };
type Metal = typeof GOLD;

type Kind = "cup" | "tall" | "medal" | "plaque" | "star" | "orb" | "bolt" | "book" | "flag" | "steps" | "crown" | "flame";
const LOOK: Record<string, { kind: Kind; metal: Metal }> = {
  "first-exam": { kind: "cup", metal: BRONZE },
  "full-exam": { kind: "tall", metal: SILVER },
  "exam-70": { kind: "medal", metal: BRONZE },
  "exam-80": { kind: "medal", metal: SILVER },
  "exam-90": { kind: "medal", metal: GOLD },
  "court-5": { kind: "plaque", metal: SILVER },
  "rp-80": { kind: "star", metal: GOLD },
  "all-five": { kind: "orb", metal: GOLD },
  "buzz-10": { kind: "bolt", metal: GOLD },
  "drill-perfect": { kind: "book", metal: GOLD },
  tournament: { kind: "flag", metal: SILVER },
  "finals-stage": { kind: "steps", metal: BRONZE },
  "finals-top10": { kind: "crown", metal: GOLD },
  "streak-7": { kind: "flame", metal: GOLD },
};
const FALLBACK = { kind: "cup" as Kind, metal: GOLD };

/* ---- shaped geometry, built once ---- */
const shapeCache = new Map<string, THREE.BufferGeometry>();
function shapeGeo(key: string, pts: [number, number][], depth: number) {
  let g = shapeCache.get(key);
  if (!g) {
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 });
    g.translate(0, 0, -depth / 2);
    shapeCache.set(key, g);
  }
  return g;
}
const STAR: [number, number][] = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 0.1 : 0.22;
  const a = (i * Math.PI) / 5;
  return [Math.sin(a) * r, Math.cos(a) * r];
});
const BOLT: [number, number][] = [
  [0.04, 0.24],
  [-0.12, -0.02],
  [-0.01, -0.02],
  [-0.06, -0.24],
  [0.13, 0.04],
  [0.02, 0.04],
];
const FLAG: [number, number][] = [
  [0, 0.1],
  [0.3, 0.0],
  [0, -0.1],
];
const FLAME: [number, number][] = [
  [0, 0.28],
  [0.12, 0.08],
  [0.17, -0.06],
  [0.08, -0.16],
  [-0.08, -0.16],
  [-0.17, -0.06],
  [-0.1, 0.08],
];

const ghostMat = new THREE.MeshBasicMaterial({ color: "#8d8798", transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false });

/** One part of a trophy: a toon mesh when earned, a faint ghost when not. */
function M({ on, metal, ink = 0.012, accent, children, ...p }: { on: boolean; metal: Metal; ink?: number; accent?: string; children?: React.ReactNode } & Omit<React.ComponentProps<"mesh">, "children" | "material">) {
  if (!on) {
    return (
      <mesh material={ghostMat} raycast={() => {}} {...p}>
        {children}
      </mesh>
    );
  }
  return (
    <P color={accent ?? metal.c} emissive={accent ? undefined : metal.e} line={ink} {...p}>
      {children}
    </P>
  );
}

function Piece({ id, on, position, scale = 1 }: { id: string; on: boolean; position: V3; scale?: number }) {
  const { kind, metal } = LOOK[id] ?? FALLBACK;
  const m = { on, metal };
  const star = shapeGeo("star", STAR, 0.05);
  const bolt = shapeGeo("bolt", BOLT, 0.06);
  const flag = shapeGeo("flag", FLAG, 0.02);
  const flame = shapeGeo("flame", FLAME, 0.07);
  return (
    <group position={position} scale={scale * 0.9}>
      {/* the plinth: a real base when earned, an empty outlined one when not */}
      {on ? (
        <>
          <RB color="#6b4a36" position={[0, 0.05, 0]} size={[0.34, 0.1, 0.34]} r={0.03} line={0.015} />
          <RB color={metal.c} emissive={metal.e} position={[0, 0.115, 0.18]} size={[0.2, 0.05, 0.01]} r={0.005} line={0} />
        </>
      ) : (
        <mesh position={[0, 0.05, 0]} material={ghostMat} raycast={() => {}}>
          <boxGeometry args={[0.34, 0.1, 0.34]} />
        </mesh>
      )}
      {(kind === "cup" || kind === "tall") && (
        <>
          <M {...m} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.03, 0.06, kind === "tall" ? 0.22 : 0.18, 8]} />
          </M>
          <M {...m} position={[0, kind === "tall" ? 0.5 : 0.4, 0]}>
            <cylinderGeometry args={[kind === "tall" ? 0.13 : 0.16, 0.07, kind === "tall" ? 0.36 : 0.26, 16]} />
          </M>
          {[-1, 1].map((s) => (
            <M key={s} {...m} position={[s * (kind === "tall" ? 0.17 : 0.2), kind === "tall" ? 0.52 : 0.42, 0]}>
              <torusGeometry args={[0.07, 0.02, 6, 12]} />
            </M>
          ))}
          <M {...m} position={[0, kind === "tall" ? 0.72 : 0.56, 0]}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </M>
        </>
      )}
      {kind === "medal" && (
        <>
          <M {...m} position={[0, 0.25, -0.03]}>
            <cylinderGeometry args={[0.02, 0.03, 0.3, 8]} />
          </M>
          <M {...m} position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.04, 22]} />
          </M>
          <M {...m} accent={on ? "#fff6e9" : undefined} position={[0, 0.45, 0.025]} rotation={[Math.PI / 2, 0, 0]} ink={0}>
            <cylinderGeometry args={[0.11, 0.11, 0.03, 18]} />
          </M>
          {[-0.05, 0.05].map((x, i) => (
            <M key={x} {...m} accent={on ? (i ? "#8fb8f5" : "#e86f5b") : undefined} position={[x, 0.66, -0.01]} rotation={[0, 0, x * 3]} ink={0.008}>
              <boxGeometry args={[0.06, 0.2, 0.012]} />
            </M>
          ))}
        </>
      )}
      {kind === "plaque" && (
        <>
          <M {...m} accent={on ? "#6b4a36" : undefined} position={[0, 0.34, -0.04]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.36, 0.44, 0.04]} />
          </M>
          <M {...m} position={[0, 0.34, -0.01]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.3, 0.38, 0.02]} />
          </M>
          <M {...m} accent={on ? "#fff6e9" : undefined} position={[0, 0.38, 0.005]} rotation={[-0.12, 0, 0]} ink={0}>
            <circleGeometry args={[0.09, 5]} />
          </M>
        </>
      )}
      {kind === "star" && (
        <>
          <M {...m} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.2, 8]} />
          </M>
          <M {...m} position={[0, 0.5, 0]} geometry={star} />
        </>
      )}
      {kind === "orb" && (
        <>
          <M {...m} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.04, 0.08, 0.2, 10]} />
          </M>
          <M {...m} position={[0, 0.45, 0]}>
            <sphereGeometry args={[0.17, 16, 12]} />
          </M>
          {[0.2, 0.6, 1.0, 1.4, 1.8].map((a) => (
            <M key={a} {...m} accent={on ? "#fff6e9" : undefined} position={[Math.sin(a * Math.PI) * 0.22, 0.45 + Math.cos(a * Math.PI) * 0.22, 0]} ink={0}>
              <sphereGeometry args={[0.025, 6, 5]} />
            </M>
          ))}
        </>
      )}
      {kind === "bolt" && (
        <>
          <M {...m} position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.16, 8]} />
          </M>
          <M {...m} position={[0, 0.5, 0]} geometry={bolt} />
        </>
      )}
      {kind === "book" && (
        <>
          <M {...m} accent={on ? "#e86f5b" : undefined} position={[0, 0.2, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.3, 0.2, 0.2]} />
          </M>
          <M {...m} accent={on ? "#fff6e9" : undefined} position={[0.015, 0.2, 0.0]} ink={0}>
            <boxGeometry args={[0.28, 0.17, 0.205]} />
          </M>
          <M {...m} position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.08, 0.04, 0.16, 12]} />
          </M>
          <M {...m} position={[0, 0.51, 0]}>
            <sphereGeometry args={[0.05, 8, 6]} />
          </M>
        </>
      )}
      {kind === "flag" && (
        <>
          <M {...m} position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.5, 6]} />
          </M>
          <M {...m} position={[0.16, 0.5, 0]} geometry={flag} />
        </>
      )}
      {kind === "steps" && (
        <>
          <M {...m} position={[-0.1, 0.18, 0]}>
            <boxGeometry args={[0.1, 0.16, 0.14]} />
          </M>
          <M {...m} position={[0, 0.24, 0]}>
            <boxGeometry args={[0.1, 0.28, 0.14]} />
          </M>
          <M {...m} position={[0.1, 0.16, 0]}>
            <boxGeometry args={[0.1, 0.12, 0.14]} />
          </M>
          <M {...m} position={[0, 0.46, 0]}>
            <sphereGeometry args={[0.045, 8, 6]} />
          </M>
        </>
      )}
      {kind === "crown" && (
        <>
          <M {...m} position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.17, 0.2, 0.2, 10]} />
          </M>
          {[0, 1, 2, 3, 4].map((i) => (
            <M key={i} {...m} position={[Math.sin((i * 2 * Math.PI) / 5) * 0.14, 0.43, Math.cos((i * 2 * Math.PI) / 5) * 0.14]}>
              <coneGeometry args={[0.05, 0.16, 6]} />
            </M>
          ))}
          <M {...m} accent={on ? "#e86f5b" : undefined} position={[0, 0.25, 0.19]} ink={0}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </M>
        </>
      )}
      {kind === "flame" && (
        <>
          <M {...m} position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.14, 12]} />
          </M>
          <M {...m} accent={on ? "#ff8f4a" : undefined} position={[0, 0.5, 0]} geometry={flame} />
          <M {...m} accent={on ? "#ffe08a" : undefined} position={[0, 0.45, 0.04]} scale={0.55} geometry={flame} ink={0} />
        </>
      )}
    </group>
  );
}

const SHELF_TOPS = [2.65, 1.8, 0.95];
const SHELF_T = 0.17;

function slotX(i: number, n: number) {
  const col = i % 5;
  const inRow = Math.min(5, n - Math.floor(i / 5) * 5);
  return (col - (inRow - 1) / 2) * 0.68;
}

function TrophyCase() {
  const data = useTrophies();
  const ach: Achievement[] = data?.achievements ?? [];
  return (
    <group position={[TROPHY_CASE, 0, CASE_Z]}>
      {/* back panel, sides, cornice and plinth */}
      <RB color="#6b4a36" position={[0, CASE_H / 2, -0.28]} size={[CASE_W, CASE_H, 0.08]} r={0.02} line={0.04} />
      <RB color="#2b2a4a" position={[0, CASE_H / 2, -0.23]} size={[CASE_W - 0.2, CASE_H - 0.2, 0.02]} r={0.02} line={0} />
      {[-1, 1].map((s) => (
        <RB key={s} color="#a8714b" position={[(s * CASE_W) / 2, CASE_H / 2, 0]} size={[0.14, CASE_H, 0.64]} r={0.04} line={0.035} />
      ))}
      <RB color="#a8714b" position={[0, CASE_H + 0.06, 0]} size={[CASE_W + 0.3, 0.14, 0.76]} r={0.05} line={0.035} />
      <RB color="#c99a74" position={[0, CASE_H + 0.17, 0]} size={[CASE_W + 0.1, 0.08, 0.66]} r={0.03} line={0.03} />
      <RB color="#8f5f40" position={[0, 0.2, 0.02]} size={[CASE_W + 0.1, 0.4, 0.68]} r={0.05} line={0.035} />
      {/* shelves, with a warm light bar tucked under each one */}
      {SHELF_TOPS.map((ty, r) => {
        const barY = r === 0 ? CASE_H - 0.03 : SHELF_TOPS[r - 1] - SHELF_T - 0.02;
        return (
          <group key={ty}>
            <RB color="#c99a74" position={[0, ty - SHELF_T / 2, 0]} size={[CASE_W - 0.14, SHELF_T, 0.6]} r={0.03} line={0.03} />
            <Dot color="#fff1b8" emissive="#fff1b8" position={[0, barY, 0.2]}>
              <boxGeometry args={[CASE_W - 0.5, 0.03, 0.06]} />
            </Dot>
            <pointLight position={[0, barY - 0.15, 0.25]} intensity={1.1} distance={2.4} decay={2} color="#ffe2a0" />
          </group>
        );
      })}
      {/* the trophies, in the order they're listed in the panel */}
      {ach.map((a, i) => {
        const row = Math.floor(i / 5);
        const x = slotX(i, ach.length);
        const ty = SHELF_TOPS[row] ?? SHELF_TOPS[2];
        return (
          <group key={a.id}>
            <Piece id={a.id} on={a.earned} position={[x, ty, 0.0]} />
            {a.earned && (
              <Glow color="#fff1b8" opacity={0.09} position={[x, ty + 0.34, 0]}>
                <coneGeometry args={[0.3, 0.68, 14, 1, true]} />
              </Glow>
            )}
            <Sign text={a.name} w={0.62} h={0.13} color={a.earned ? "#2b2440" : "#6e6680"} position={[x, ty - SHELF_T / 2, 0.305]} />
          </group>
        );
      })}
      {/* the glass front, with two bright edge highlights */}
      <mesh position={[0, 1.7, 0.33]} raycast={() => {}}>
        <boxGeometry args={[CASE_W - 0.1, CASE_H - 0.1, 0.03]} />
        <meshBasicMaterial color="#cfeaf7" transparent opacity={0.14} depthWrite={false} />
      </mesh>
      <Glow color="#ffffff" opacity={0.2} position={[-CASE_W / 2 + 0.4, 2.0, 0.35]} rotation={[0, 0, 0.18]}>
        <planeGeometry args={[0.12, 2.4]} />
      </Glow>
      <Glow color="#ffffff" opacity={0.14} position={[-CASE_W / 2 + 0.62, 1.3, 0.35]} rotation={[0, 0, 0.18]}>
        <planeGeometry args={[0.05, 1.4]} />
      </Glow>
      {/* sign and the running count */}
      <RB color="#fff6e9" position={[0, CASE_H + 0.65, 0.05]} size={[2.3, 0.62, 0.1]} r={0.05} line={0.035} />
      <Sign text="Trophy case" w={2.0} h={0.5} position={[0, CASE_H + 0.65, 0.11]} />
      {data && <Sign text={`${data.earnedCount} of ${ach.length} won`} w={1.7} h={0.26} color="#fff6e9" position={[0, 0.2, 0.37]} />}
    </group>
  );
}

function Bars({ values, color, x, w }: { values: number[]; color: string; x: number; w: number }) {
  const vs = values.slice(-6);
  const gap = w / 6;
  return (
    <group position={[x, 0, 0]}>
      {vs.map((v, i) => {
        const h = Math.max(0.06, (Math.min(100, v) / 100) * 1.1);
        return <RB key={i} color={color} position={[(i - (vs.length - 1) / 2) * gap, -0.35 + h / 2, 0.1]} size={[gap * 0.62, h, 0.06]} r={0.025} line={0.015} />;
      })}
    </group>
  );
}

function ScoreWall() {
  const data = useTrophies();
  const exams = data?.exams ?? [];
  const plays = data?.plays ?? [];
  const bestExam = exams.length ? Math.max(...exams.map((e) => e.pct)) : null;
  const bestPlay = plays.length ? Math.max(...plays.map((p) => p.total)) : null;
  return (
    <group position={[TROPHY_BOARD, 2.45, -4.4]}>
      <RB color="#8f5f40" size={[4.4, 2.8, 0.12]} r={0.06} line={0.045} />
      <RB color="#fff6e9" position={[0, 0, 0.08]} size={[3.96, 2.36, 0.05]} r={0.03} line={0.02} />
      {/* a picture light on top */}
      <RB color="#c9a24a" position={[0, 1.55, 0.2]} size={[2.2, 0.1, 0.16]} r={0.04} line={0.025} />
      <Dot color="#fff1b8" emissive="#fff1b8" position={[0, 1.5, 0.28]}>
        <boxGeometry args={[2.0, 0.025, 0.04]} />
      </Dot>
      <Glow color="#fff1c8" opacity={0.1} position={[0, 0.2, 0.2]}>
        <planeGeometry args={[3.4, 2.3]} />
      </Glow>
      <Sign text="Score wall" w={2.0} h={0.42} position={[0, 0.95, 0.12]} />
      {/* two little bar charts: exam scores, role-play totals */}
      <Bars values={exams.map((e) => e.pct)} color="#7fcfb5" x={-1.0} w={1.7} />
      <Bars values={plays.map((p) => p.total)} color="#f28b82" x={1.0} w={1.7} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.0, -0.37, 0.14]}>
          <boxGeometry args={[1.8, 0.03, 0.01]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ))}
      {[0.25, 0.5, 0.75].map((f) => (
        <group key={f}>
          {[-1, 1].map((s) => (
            <Dot key={s} color="#e3dbea" position={[s * 1.0, -0.37 + f * 1.1, 0.1]}>
              <boxGeometry args={[1.8, 0.012, 0.004]} />
            </Dot>
          ))}
        </group>
      ))}
      <Sign text={bestExam === null ? "Exams" : `Exams, best ${bestExam}`} w={1.5} h={0.24} position={[-1.0, -0.6, 0.12]} />
      <Sign text={bestPlay === null ? "Role-plays" : `Role-plays, best ${bestPlay}`} w={1.7} h={0.24} position={[1.0, -0.6, 0.12]} />
      {data?.projected && <Sign text={`On track for ${data.projected.total} points`} w={2.4} h={0.26} color="#2f9b78" position={[0, -0.95, 0.12]} />}
      {/* a low plinth to stand at */}
      <RB color="#c99a74" position={[0, -2.2, 0.35]} size={[3.4, 0.5, 0.5]} r={0.05} line={0.03} />
    </group>
  );
}

function Podium() {
  const data = useTrophies();
  const recent = useMemo(() => {
    const got = (data?.achievements ?? []).filter((a) => a.earned);
    return [...got].sort((a, b) => (b.at ?? 0) - (a.at ?? 0)).slice(0, 3);
  }, [data]);
  const steps: { x: number; h: number; color: string; n: string; slot: number }[] = [
    { x: -1.05, h: 0.95, color: "#d9deea", n: "2", slot: 1 },
    { x: 0, h: 1.3, color: "#f7c948", n: "1", slot: 0 },
    { x: 1.05, h: 0.65, color: "#e0925c", n: "3", slot: 2 },
  ];
  return (
    <group position={[0, 0, -3.95]}>
      {steps.map((s) => (
        <group key={s.n} position={[s.x, 0, 0]}>
          <RB color={s.color} position={[0, s.h / 2, 0]} size={[0.96, s.h, 0.8]} r={0.06} line={0.04} />
          <RB color="#ffffff" position={[0, s.h - 0.03, 0.02]} size={[0.9, 0.05, 0.74]} r={0.02} line={0} />
          <Sign text={s.n} w={0.34} h={0.34} position={[0, s.h * 0.55, 0.405]} />
          {recent[s.slot] && <Piece id={recent[s.slot].id} on position={[0, s.h, 0]} scale={1.15} />}
        </group>
      ))}
    </group>
  );
}

function Banner({ x, color, text }: { x: number; color: string; text: string }) {
  return (
    <group position={[x, 0, -4.4]}>
      <RB color="#c9a24a" position={[0, 4.15, 0.05]} size={[0.95, 0.07, 0.07]} r={0.03} line={0.02} />
      <RB color={color} position={[0, 3.35, 0.06]} size={[0.8, 1.5, 0.04]} r={0.02} line={0.03} />
      <P color={color} position={[0, 2.4, 0.06]} rotation={[0, 0, Math.PI]} line={0.03}>
        <coneGeometry args={[0.4, 0.5, 3]} />
      </P>
      <Dot color="#fff6e9" position={[0, 3.6, 0.09]}>
        <circleGeometry args={[0.2, 5]} />
      </Dot>
      <Sign text={text} w={0.7} h={0.2} color="#fff6e9" position={[0, 3.2, 0.09]} />
    </group>
  );
}

function Garland() {
  const flags = useMemo(() => {
    const out: Spine[] = [];
    const cols = ["#e86f5b", "#f7d774", "#7fcfb5", "#8fb8f5", "#f5a9b8"];
    for (let i = 0; i < 26; i++) {
      const t = (i + 0.5) / 26;
      out.push({ p: [-7.2 + t * 14.4, 4.7 - Math.sin(Math.PI * t) * 0.5 - 0.1, -4.4], s: [0.22, 0.22, 0.02], c: cols[i % cols.length], rz: Math.PI / 4 });
    }
    return out;
  }, []);
  return <Spines items={flags} />;
}

export function TrophySet() {
  return (
    <group>
      <Shell floor="#d9a77c" wall="#fbe9c8" side="#fdf0d6" plank="#c8906a" wain="#e0a46a" trim="#fff6e9" rail="#c99a74" />
      <Garland />
      <Rug x={0} z={1.2} r={3.2} a="#e86f5b" b="#f7d774" c="#fff6e9" ring="#fff6e9" />

      <TrophyCase />
      <ScoreWall />
      <Podium />
      <TrophyExtras />
      <Banner x={-1.9} color="#e86f5b" text="Verdict" />
      <Banner x={1.9} color="#2f9b78" text="Go team" />
      <Plant x={-7.1} z={-3.7} s={1.1} />
      <Plant x={7.1} z={-3.7} s={1.1} pot="#8fb8f5" />

      {/* the coach's desk: a lamp, a mug and a stack of plans */}
      <group position={[TROPHY_DESK[0], 0, TROPHY_DESK[1]]}>
        <RB color="#b98560" position={[0, 0.5, 0]} size={[2.4, 1.0, 0.8]} r={0.05} line={0.04} />
        <RB color="#8f5f40" position={[0, 0.06, 0.02]} size={[2.48, 0.12, 0.84]} r={0.03} line={0.03} />
        {[-0.75, 0.75].map((x) => (
          <group key={x}>
            <RB color="#c99a74" position={[x, 0.55, 0.405]} size={[0.8, 0.6, 0.03]} r={0.03} line={0.025} />
            <Dot color="#c9a24a" position={[x, 0.66, 0.43]}>
              <sphereGeometry args={[0.04, 8, 6]} />
            </Dot>
          </group>
        ))}
        <RB color="#8f5f40" position={[0, 1.03, 0]} size={[2.6, 0.08, 0.95]} r={0.035} line={0.03} />
        <BankerLamp position={[0.9, 1.07, -0.2]} />
        <Mug position={[0.45, 1.07, 0.1]} color="#f7d774" />
        {["#f5a9b8", "#a6dcc8", "#c4bdf2"].map((c, i) => (
          <RB key={c} color={c} position={[-0.75, 1.13 + i * 0.1, 0.05]} rotation={[0, i * 0.35, 0]} size={[0.55, 0.09, 0.4]} r={0.02} line={0.015} />
        ))}
        <RB color="#fff6e9" position={[0, 1.13, 0.2]} rotation={[-0.35, 0, 0]} size={[0.8, 0.2, 0.03]} r={0.015} line={0.02} />
        <Sign text="What next?" w={0.72} h={0.14} position={[0, 1.134, 0.218]} rotation={[-0.35, 0, 0]} />
      </group>
    </group>
  );
}
