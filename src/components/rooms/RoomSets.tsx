"use client";

import { P } from "../world/P";
import { toon } from "../world/toon";
import { PRACTICE_CASES } from "@/lib/data/cases";
import { NookExtras, PrepExtras } from "./sets2/extras";
import { Beanbag, Chair, Cord, Dot, Frame, Glow, Laptop, Mug, Pin, Plant, RB, Rug, RugRect, Seat, Shell, Sign, Spines, StringLights, type Spine } from "./sets2/kit";

/* The Study Nook and Prep Room sets. Same toon kit as the other rooms. */

const CARD_COLORS = ["#f7d774", "#f5a9b8", "#a6dcc8", "#9fd6e8", "#c4bdf2", "#ffb27a"];
const BINDERS = ["#e86f5b", "#8fb8f5", "#f7d774", "#7fcfb5", "#c4bdf2", "#f5a9b8"];

/** a row of binders or books standing on a shelf at (x0, y), `n` of them, within a width */
function binderRow(x0: number, y: number, z: number, n: number, h: number, seed: number): Spine[] {
  const out: Spine[] = [];
  let x = x0;
  for (let i = 0; i < n; i++) {
    const w = 0.1 + ((i * 5 + seed) % 3) * 0.03;
    const bh = h - ((i + seed) % 3) * 0.05;
    out.push({ p: [x + w / 2, y + bh / 2, z], s: [w, bh, 0.26], c: BINDERS[(i + seed) % BINDERS.length] });
    x += w + 0.012;
  }
  return out;
}

/* ---------------- Study Nook ---------------- */

export const NOOK_BOARD = -3.6; // indicator board x
export const NOOK_WALL = 3.6; // word wall x
/** the Common Roles easel: free-standing on the right, angled toward the room (x, z, turn) */
export const NOOK_ROLES: [number, number, number] = [5.6, -1.4, -0.5];

const NOOK_STRINGS: [number, number][] = [
  [0, 5],
  [5, 10],
  [10, 7],
  [2, 6],
  [6, 9],
  [3, 8],
];

function cardPos(i: number): [number, number] {
  return [-1.05 + (i % 4) * 0.7, 0.55 - Math.floor(i / 4) * 0.58];
}

export function NookSet() {
  return (
    <group>
      <Shell floor="#d6b38f" wall="#ece6fb" side="#f2edfc" plank="#c19a74" wain="#b9a8e6" trim="#f7f2ff" rail="#c99a74" />
      <StringLights x0={-7.4} x1={7.4} y={4.05} z={-4.4} sag={0.55} count={22} />
      <NookExtras />

      {/* the indicator board: a corkboard of index cards joined with red string */}
      <group position={[NOOK_BOARD, 2.3, -4.42]}>
        <RB color="#a8714b" size={[3.4, 2.4, 0.1]} r={0.06} line={0.04} />
        <Dot color="#d9a77c" position={[0, 0, 0.06]}>
          <boxGeometry args={[3.12, 2.12, 0.02]} />
        </Dot>
        {NOOK_STRINGS.map(([a, b], i) => (
          <Cord key={i} a={cardPos(a)} b={cardPos(b)} z={0.115} />
        ))}
        {Array.from({ length: 12 }, (_, i) => {
          const [cx, cy] = cardPos(i);
          return (
            <group key={i} position={[cx, cy, 0.09]} rotation={[0, 0, ((i * 37) % 9) / 60 - 0.07]}>
              <RB color="#fff6e9" size={[0.55, 0.4, 0.012]} r={0.005} line={0.012} />
              <Dot color={CARD_COLORS[i % CARD_COLORS.length]} position={[0, 0.14, 0.01]}>
                <boxGeometry args={[0.55, 0.08, 0.01]} />
              </Dot>
              {[0, 1].map((l) => (
                <Dot key={l} color="#b9b2c9" position={[0, 0.02 - l * 0.07, 0.01]}>
                  <boxGeometry args={[0.38 - l * 0.1, 0.02, 0.004]} />
                </Dot>
              ))}
              <Pin position={[0, 0.2, 0.025]} />
            </group>
          );
        })}
        <Sign text="Indicators" w={1.6} h={0.4} position={[0, 1.55, 0.06]} />
      </group>

      {/* the word wall: sticky notes on a board */}
      <group position={[NOOK_WALL, 2.3, -4.44]}>
        <RB color="#a8714b" size={[3.4, 2.5, 0.08]} r={0.06} line={0.04} />
        <Dot color="#fff6e9" position={[0, 0, 0.05]}>
          <boxGeometry args={[3.14, 2.24, 0.02]} />
        </Dot>
        <Sign text="Word wall" w={1.6} h={0.4} position={[0, 1.6, 0.06]} />
        {Array.from({ length: 20 }, (_, i) => {
          const c = i % 5;
          const r = Math.floor(i / 5);
          return (
            <group key={i} position={[-1.2 + c * 0.6, 0.75 - r * 0.5, 0.08]} rotation={[0, 0, ((i * 53) % 11) / 60 - 0.09]}>
              <P color={CARD_COLORS[(i * 2) % CARD_COLORS.length]} line={0.012}>
                <boxGeometry args={[0.42, 0.38, 0.02]} />
              </P>
              <Dot color="#6e6680" position={[0, 0.06, 0.012]}>
                <boxGeometry args={[0.26 - (i % 3) * 0.04, 0.02, 0.004]} />
              </Dot>
              <Dot color="#6e6680" position={[-0.03, -0.03, 0.012]}>
                <boxGeometry args={[0.18, 0.02, 0.004]} />
              </Dot>
            </group>
          );
        })}
      </group>

      {/* a wall shelf of binders and a mug, far left; a framed motto and art, far right */}
      <group position={[-6.4, 2.45, -4.4]}>
        <RB color="#b98560" position={[0, 0, 0.12]} size={[1.7, 0.08, 0.34]} r={0.03} line={0.03} />
        {[-0.7, 0.7].map((x) => (
          <Dot key={x} color="#8f5f40" position={[x, -0.13, 0.05]}>
            <boxGeometry args={[0.05, 0.2, 0.1]} />
          </Dot>
        ))}
        <Spines items={binderRow(-0.78, 0.04, 0.12, 8, 0.5, 1)} />
        <Mug position={[0.7, 0.04, 0.12]} color="#f5a9b8" />
      </group>
      <Frame position={[6.7, 3.0, -4.43]} w={0.9} h={1.2} lines={4} accent="#7fcfb5" />
      <Frame position={[6.7, 2.0, -4.43]} w={0.7} h={0.5} lines={1} accent="#f7d774" />

      {/* the sofa under a motto, with a plant on each side: the room's focal point */}
      <Seat color="#c4bdf2" accent="#a79be0" pillow="#f7d774" w={2.3} position={[0, 0, -3.85]} />
      <RB color="#a8714b" position={[0, 2.35, -4.43]} size={[2.1, 0.8, 0.08]} r={0.05} line={0.035} />
      <Sign text="Study together" w={1.8} h={0.4} position={[0, 2.35, -4.38]} />
      <Plant x={-1.75} z={-3.95} s={0.85} pot="#f7d774" />
      <Plant x={1.75} z={-3.95} s={0.85} pot="#8fb8f5" />

      {/* rug, beanbags and the coffee table */}
      <Rug x={0} z={1.2} r={2.8} a="#c4bdf2" b="#ddd8f8" c="#fff6e9" ring="#f5a9b8" />
      <RugRect x={-5.9} z={1.5} w={2.4} d={1.6} a="#f7d774" b="#fff1c2" ring="#e86f5b" ry={0.3} />
      <Beanbag position={[-5.6, 0, 2.2]} color="#f5a9b8" dark="#e57f98" />
      <Beanbag position={[5.6, 0, 2.4]} color="#9fd6e8" dark="#6fb4cf" />
      <Beanbag position={[-6.4, 0, 0.2]} color="#f7d774" dark="#e3b94a" />
      <P color="#f5a9b8" position={[-5.0, 0.1, 2.9]} scale={[1, 0.45, 1]} line={0.03}>
        <sphereGeometry args={[0.35, 12, 8]} />
      </P>
      <group position={[0, 0, 1.2]}>
        <P color="#b98560" position={[0, 0.38, 0]} line={0.035}>
          <cylinderGeometry args={[0.72, 0.72, 0.08, 32]} />
        </P>
        <P color="#8f5f40" position={[0, 0.3, 0]} line={0.02}>
          <cylinderGeometry args={[0.6, 0.6, 0.06, 28]} />
        </P>
        {[0, 1, 2, 3].map((k) => (
          <P key={k} color="#8f5f40" position={[Math.cos((k * Math.PI) / 2 + 0.78) * 0.5, 0.17, Math.sin((k * Math.PI) / 2 + 0.78) * 0.5]} line={0.02}>
            <cylinderGeometry args={[0.04, 0.03, 0.34, 8]} />
          </P>
        ))}
        {[0, 1, 2].map((i) => (
          <P key={i} color={CARD_COLORS[i]} position={[0.1 * i - 0.1, 0.44 + i * 0.03, 0.15]} rotation={[0, i * 0.4, 0]} line={0.01}>
            <boxGeometry args={[0.4, 0.025, 0.28]} />
          </P>
        ))}
        <Laptop position={[-0.3, 0.42, -0.25]} rotation={[0, 0.5, 0]} />
        <Mug position={[0.35, 0.42, -0.2]} color="#f7d774" />
        <Mug position={[0.45, 0.42, 0.2]} color="#9fd6e8" />
      </group>

      {/* floor lamp with a warm glow, and a plant */}
      <group position={[6.7, 0, -3.4]}>
        <P color="#8f5f40" position={[0, 0.04, 0]} line={0.02}>
          <cylinderGeometry args={[0.24, 0.28, 0.08, 14]} />
        </P>
        <P color="#8f5f40" position={[0, 0.95, 0]} line={0.02}>
          <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
        </P>
        <P color="#f7d774" emissive="#f7d774" position={[0, 1.95, 0]} line={0.03}>
          <cylinderGeometry args={[0.24, 0.4, 0.46, 18, 1, true]} />
        </P>
        <Glow position={[0, 0.012, 0.4]} rotation={[-Math.PI / 2, 0, 0]} opacity={0.14}>
          <circleGeometry args={[1.1, 24]} />
        </Glow>
      </group>
      <Plant x={-6.9} z={-3.5} s={1.1} />

      {/* the Common Roles easel: twelve judge cards, one per role */}
      <group position={[NOOK_ROLES[0], 0, NOOK_ROLES[1]]} rotation={[0, NOOK_ROLES[2], 0]}>
        {[-0.68, 0.68].map((x) => (
          <P key={x} color="#8f5f40" position={[x, 1.1, -0.03]} rotation={[-0.1, 0, x > 0 ? -0.06 : 0.06]} line={0.02}>
            <cylinderGeometry args={[0.045, 0.055, 2.25, 8]} />
          </P>
        ))}
        <P color="#8f5f40" position={[0, 1.0, -0.47]} rotation={[0.38, 0, 0]} line={0.02}>
          <cylinderGeometry args={[0.04, 0.05, 2.1, 8]} />
        </P>
        <group position={[0, 1.6, 0.08]} rotation={[-0.1, 0, 0]}>
          <RB color="#fff6e9" size={[1.7, 1.25, 0.07]} r={0.03} line={0.04} />
          {Array.from({ length: 12 }, (_, i) => {
            const c = i % 4;
            const r = Math.floor(i / 4);
            return (
              <group key={i} position={[-0.6 + c * 0.4, 0.36 - r * 0.36, 0.05]} rotation={[0, 0, ((i * 41) % 9) / 70 - 0.06]}>
                <P color={CARD_COLORS[i % CARD_COLORS.length]} line={0.01}>
                  <boxGeometry args={[0.32, 0.28, 0.01]} />
                </P>
                {/* a little head-and-shoulders on each card: it's a person, a role */}
                <mesh position={[0, 0.04, 0.01]} material={toon("#2b2440")}>
                  <circleGeometry args={[0.045, 12]} />
                </mesh>
                <mesh position={[0, -0.06, 0.01]} material={toon("#2b2440")}>
                  <circleGeometry args={[0.075, 12, 0, Math.PI]} />
                </mesh>
              </group>
            );
          })}
          <Sign text="Common roles" w={1.5} h={0.36} position={[0, 0.85, 0.04]} />
        </group>
        <RB color="#b98560" position={[0, 0.9, 0.22]} size={[1.6, 0.06, 0.16]} r={0.02} line={0.02} />
      </group>
    </group>
  );
}

/* ---------------- Prep Room ---------------- */

export const PREP_TABLE: [number, number] = [0, 0.2];
export const PREP_SHELF: [number, number] = [5.0, -3.8];
export const PREP_DOOR: [number, number] = [-5.4, -4.4];

const MARKERS = ["#e86f5b", "#2f9b78", "#8fb8f5"];

function Whiteboard() {
  return (
    <group position={[0, 2.7, -4.42]}>
      <RB color="#cfd2e0" size={[4.4, 2.2, 0.1]} r={0.06} line={0.04} />
      <Dot color="#ffffff" position={[0, 0, 0.06]}>
        <boxGeometry args={[4.2, 2.0, 0.02]} />
      </Dot>
      <Sign text="Issue → Rule → Fix" w={3.4} h={0.5} color="#2f9b78" position={[0, 0.62, 0.08]} />
      {/* the scribbled diagram: three circled steps joined by arrows */}
      {[-1.3, 0, 1.3].map((x, i) => (
        <group key={x} position={[x, -0.05, 0.08]}>
          <Dot color={MARKERS[i]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.32, 0.02, 6, 24]} />
          </Dot>
          <Dot color={MARKERS[i]} position={[0, 0.04, 0]} rotation={[0, 0, 0.3]}>
            <boxGeometry args={[0.28, 0.025, 0.004]} />
          </Dot>
          <Dot color={MARKERS[i]} position={[0, -0.06, 0]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.2, 0.025, 0.004]} />
          </Dot>
        </group>
      ))}
      {[-0.65, 0.65].map((x) => (
        <group key={x} position={[x, -0.05, 0.08]}>
          <Dot color="#2b2440">
            <boxGeometry args={[0.4, 0.025, 0.004]} />
          </Dot>
          <Dot color="#2b2440" position={[0.16, 0.05, 0]} rotation={[0, 0, -0.7]}>
            <boxGeometry args={[0.14, 0.025, 0.004]} />
          </Dot>
          <Dot color="#2b2440" position={[0.16, -0.05, 0]} rotation={[0, 0, 0.7]}>
            <boxGeometry args={[0.14, 0.025, 0.004]} />
          </Dot>
        </group>
      ))}
      {/* underlines, a tick list and a star */}
      <Dot color="#e86f5b" position={[-0.4, 0.28, 0.08]} rotation={[0, 0, 0.02]}>
        <boxGeometry args={[2.4, 0.03, 0.004]} />
      </Dot>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[-1.8, -0.62 - i * 0.2, 0.08]}>
          <Dot color="#2f9b78" position={[0, 0, 0]} rotation={[0, 0, -0.7]}>
            <boxGeometry args={[0.08, 0.02, 0.004]} />
          </Dot>
          <Dot color="#2f9b78" position={[0.05, 0.02, 0]} rotation={[0, 0, 0.8]}>
            <boxGeometry args={[0.14, 0.02, 0.004]} />
          </Dot>
          <Dot color="#6e6680" position={[0.75, 0, 0]}>
            <boxGeometry args={[1.0 - i * 0.2, 0.02, 0.004]} />
          </Dot>
        </group>
      ))}
      <Dot color="#f7c948" position={[1.6, -0.7, 0.08]}>
        <circleGeometry args={[0.16, 5]} />
      </Dot>
      {/* the marker tray: markers and an eraser */}
      <RB color="#cfd2e0" position={[0, -1.14, 0.13]} size={[2.4, 0.07, 0.16]} r={0.02} line={0.025} />
      {MARKERS.map((c, i) => (
        <P key={c} color={c} position={[-0.6 + i * 0.22, -1.08, 0.14]} rotation={[0, 0, Math.PI / 2]} line={0.012}>
          <cylinderGeometry args={[0.025, 0.025, 0.2, 8]} />
        </P>
      ))}
      <RB color="#f7d774" position={[0.7, -1.08, 0.14]} size={[0.24, 0.06, 0.1]} r={0.02} line={0.012} />
      {/* sticky notes in the corners */}
      {[
        [-1.95, 0.85, "#f7d774", 0.1],
        [1.95, 0.8, "#f5a9b8", -0.08],
        [1.9, -0.2, "#a6dcc8", 0.05],
      ].map(([x, y, c, r]) => (
        <P key={c as string} color={c as string} position={[x as number, y as number, 0.08]} rotation={[0, 0, r as number]} line={0.012}>
          <boxGeometry args={[0.3, 0.3, 0.012]} />
        </P>
      ))}
    </group>
  );
}

function CaseBoard() {
  const notes = PRACTICE_CASES.slice(0, 6);
  const pos: [number, number][] = [
    [-0.62, 0.38],
    [0.0, 0.5],
    [0.62, 0.34],
    [-0.5, -0.32],
    [0.1, -0.2],
    [0.66, -0.4],
  ];
  const links: [number, number][] = [
    [0, 1],
    [1, 2],
    [1, 4],
    [3, 4],
    [4, 5],
  ];
  return (
    <group position={[-3.4, 2.55, -4.42]}>
      <RB color="#a8714b" size={[2.2, 1.7, 0.1]} r={0.06} line={0.04} />
      <Dot color="#d9a77c" position={[0, 0, 0.06]}>
        <boxGeometry args={[1.96, 1.46, 0.02]} />
      </Dot>
      {links.map(([a, b], i) => (
        <Cord key={i} a={pos[a]} b={pos[b]} z={0.11} />
      ))}
      {notes.map((c, i) => (
        <group key={c.id} position={[pos[i][0], pos[i][1], 0.09]} rotation={[0, 0, ((i * 37) % 9) / 50 - 0.08]}>
          <P color="#fff6e9" line={0.012}>
            <boxGeometry args={[0.55, 0.4, 0.012]} />
          </P>
          <Dot color={c.color} position={[0, 0.15, 0.01]}>
            <boxGeometry args={[0.55, 0.1, 0.006]} />
          </Dot>
          <Sign text={c.title.length > 16 ? c.title.slice(0, 15) + "…" : c.title} w={0.5} h={0.12} position={[0, -0.02, 0.012]} />
          <Dot color="#b9b2c9" position={[0, -0.12, 0.012]}>
            <boxGeometry args={[0.38, 0.02, 0.004]} />
          </Dot>
          <Pin position={[0, 0.17, 0.03]} color={MARKERS[i % 3]} />
        </group>
      ))}
      <Sign text="Case notes" w={1.3} h={0.32} position={[0, 1.0, 0.06]} />
    </group>
  );
}

function PendantLamp({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0.2]}>
      <Dot color="#2b2440" position={[0, 4.2, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 1.2, 4]} />
      </Dot>
      <P color="#f7d774" emissive="#f7d774" position={[0, 3.45, 0]} line={0.03}>
        <coneGeometry args={[0.38, 0.32, 18, 1, true]} />
      </P>
      <Glow position={[0, 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]} opacity={0.1}>
        <circleGeometry args={[0.9, 24]} />
      </Glow>
    </group>
  );
}

export function PrepSet() {
  return (
    <group>
      <Shell floor="#cfe3d6" wall="#eef7f1" side="#f3faf5" plank="#b6d1c0" wain="#7fcfb5" trim="#ffffff" rail="#a6dcc8" />
      <Whiteboard />
      <CaseBoard />
      <PrepExtras />
      <StringLights x0={-7.4} x1={7.4} y={4.1} z={-4.4} sag={0.5} count={22} colors={["#ffd978", "#a6dcc8", "#fff1c8", "#f5a9b8"]} />

      {/* the clock and a goals poster */}
      <group position={[3.0, 3.5, -4.44]}>
        <P color="#e86f5b" rotation={[Math.PI / 2, 0, 0]} line={0.04}>
          <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
        </P>
        <Dot color="#fff6e9" position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.41, 0.41, 0.03, 32]} />
        </Dot>
        {Array.from({ length: 12 }, (_, i) => (
          <Dot key={i} color="#2b2440" position={[Math.sin((i * Math.PI) / 6) * 0.34, Math.cos((i * Math.PI) / 6) * 0.34, 0.08]}>
            <boxGeometry args={[0.03, 0.03, 0.01]} />
          </Dot>
        ))}
        <Dot color="#2b2440" position={[0, 0.13, 0.09]}>
          <boxGeometry args={[0.04, 0.28, 0.012]} />
        </Dot>
        <Dot color="#2b2440" position={[0.08, 0.02, 0.09]} rotation={[0, 0, -1.1]}>
          <boxGeometry args={[0.04, 0.2, 0.012]} />
        </Dot>
      </group>
      <Frame position={[2.9, 2.35, -4.43]} w={1.0} h={1.0} lines={4} accent="#7fcfb5" />

      {/* pendant lamps over the team table */}
      <PendantLamp x={-0.9} />
      <PendantLamp x={0.9} />

      {/* the team table: rounded top, tapered legs, laptops, mugs, papers and a timer */}
      <group position={[PREP_TABLE[0], 0, PREP_TABLE[1]]}>
        <RB color="#fff6e9" position={[0, 0.78, 0]} size={[3.0, 0.09, 1.4]} r={0.05} line={0.04} />
        <RB color="#7fcfb5" position={[0, 0.68, 0]} size={[2.7, 0.12, 1.1]} r={0.03} line={0.03} />
        {[-1.3, 1.3].map((x) =>
          [-0.5, 0.5].map((z) => (
            <P key={`${x}${z}`} color="#7fcfb5" position={[x, 0.33, z]} line={0.02}>
              <cylinderGeometry args={[0.055, 0.04, 0.66, 8]} />
            </P>
          )),
        )}
        <Laptop position={[-0.95, 0.825, 0.18]} rotation={[0, 0.15, 0]} />
        <Laptop position={[0.95, 0.825, 0.18]} rotation={[0, -0.15, 0]} body="#f5a9b8" />
        {[
          [-0.15, 0.2, 0.2],
          [0.3, -0.2, -0.15],
          [-0.5, -0.25, 0.1],
        ].map(([x, z, r], i) => (
          <RB key={i} color="#ffffff" position={[x, 0.835 + i * 0.012, z]} rotation={[0, r, 0]} size={[0.42, 0.012, 0.56]} r={0.005} line={0.012} />
        ))}
        <Mug position={[-0.5, 0.825, 0.4]} color="#e86f5b" />
        <Mug position={[0.45, 0.825, 0.4]} color="#9fd6e8" />
        <P color="#e86f5b" position={[1.15, 0.92, -0.35]} line={0.02}>
          <cylinderGeometry args={[0.14, 0.14, 0.18, 18]} />
        </P>
        <Dot color="#fff6e9" position={[1.15, 1.02, -0.35]}>
          <cylinderGeometry args={[0.1, 0.1, 0.012, 14]} />
        </Dot>
        <P color="#f7d774" position={[-1.15, 0.9, -0.35]} line={0.02}>
          <cylinderGeometry args={[0.09, 0.08, 0.16, 10]} />
        </P>
        {MARKERS.map((c, i) => (
          <Dot key={c} color={c} position={[-1.15 + (i - 1) * 0.03, 1.02, -0.35]} rotation={[0, 0, (i - 1) * 0.2]}>
            <cylinderGeometry args={[0.01, 0.01, 0.17, 5]} />
          </Dot>
        ))}
        <RB color="#fff6e9" position={[0, 0.9, -0.5]} rotation={[-0.2, 0, 0]} size={[0.5, 0.18, 0.03]} r={0.015} line={0.02} />
        <Sign text="Team table" w={0.44} h={0.1} position={[0, 0.9, -0.482]} rotation={[-0.2, 0, 0]} />
      </group>
      {/* chairs at the table's ends, pushed in */}
      <Chair position={[-2.05, 0, 0.2]} rotation={[0, Math.PI / 2, 0]} color="#f5a9b8" />
      <Chair position={[2.05, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]} color="#f7d774" />

      {/* the case shelf: one binder per practice case */}
      <group position={[PREP_SHELF[0], 0, PREP_SHELF[1]]}>
        <RB color="#8f5f40" position={[0, 0.9, -0.27]} size={[2.3, 1.8, 0.06]} r={0.02} line={0.03} />
        {[-1.1, 1.1].map((x) => (
          <RB key={x} color="#b98560" position={[x, 0.9, 0]} size={[0.1, 1.8, 0.6]} r={0.035} line={0.03} />
        ))}
        {[0.05, 0.88, 1.75].map((y) => (
          <RB key={y} color="#b98560" position={[0, y, 0]} size={[2.3, y === 0.88 ? 0.05 : 0.1, 0.62]} r={0.025} line={0.025} />
        ))}
        {/* one binder per case, two rows of six, each with a coloured label band */}
        {PRACTICE_CASES.slice(0, 12).map((c, i) => (
          <group key={c.id} position={[-0.825 + (i % 6) * 0.33, i < 6 ? 1.26 : 0.455, 0.02]} rotation={[0, 0, ((i * 37) % 7) / 120 - 0.025]}>
            <RB color={c.color} size={[0.24, 0.68, 0.42]} r={0.03} line={0.012} />
            <Dot color="#fff6e9" position={[0, 0.1, 0.215]}>
              <boxGeometry args={[0.16, 0.26, 0.006]} />
            </Dot>
            <Dot color="#2b2440" position={[0, 0.18, 0.22]}>
              <boxGeometry args={[0.1, 0.02, 0.004]} />
            </Dot>
          </group>
        ))}
        <RB color="#a6dcc8" position={[0, 2.05, 0.0]} size={[1.35, 0.45, 0.08]} r={0.04} line={0.03} />
        <Sign text="Cases" w={1.2} h={0.36} position={[0, 2.05, 0.06]} />
      </group>

      {/* lounge corner: a sofa on a rug against the left wall, a side table and beanbags */}
      <RugRect x={-6.3} z={2.0} w={2.6} d={2.8} a="#a6dcc8" b="#d6efe1" ring="#fff6e9" />
      <Seat color="#f5a9b8" accent="#e57f98" pillow="#f7d774" w={2.2} position={[-7.35, 0, 2.0]} rotation={[0, Math.PI / 2, 0]} />
      <group position={[-7.35, 0, 3.7]}>
        <P color="#b98560" position={[0, 0.5, 0]} line={0.03}>
          <cylinderGeometry args={[0.3, 0.3, 0.06, 20]} />
        </P>
        <P color="#8f5f40" position={[0, 0.25, 0]} line={0.02}>
          <cylinderGeometry args={[0.05, 0.08, 0.5, 8]} />
        </P>
        <Mug position={[0, 0.53, 0]} color="#7fcfb5" />
      </group>
      <Beanbag position={[7.0, 0, 1.6]} color="#f7d774" dark="#e3b94a" />
      <Beanbag position={[6.8, 0, 3.2]} color="#c4bdf2" dark="#9d90e3" />
      <Plant x={-6.9} z={-3.6} s={1.1} />
      <Plant x={6.8} z={-1.2} s={0.9} pot="#8fb8f5" />

      {/* the door through to the Courtroom */}
      <group position={[PREP_DOOR[0], 0, PREP_DOOR[1]]}>
        <RB color="#c99a74" position={[0, 1.3, -0.02]} size={[1.8, 2.6, 0.1]} r={0.04} line={0.04} />
        <RB color="#f5a9b8" position={[0, 1.25, 0.04]} size={[1.5, 2.5, 0.12]} r={0.05} line={0.045} />
        {[0.55, 1.75].map((y) => (
          <RB key={y} color="#e57f98" position={[0, y, 0.11]} size={[1.1, 0.8, 0.02]} r={0.03} line={0.02} />
        ))}
        <mesh position={[0.5, 1.2, 0.14]} material={toon("#f7d774")}>
          <sphereGeometry args={[0.08, 10, 8]} />
        </mesh>
        <RB color="#fff6e9" position={[0, 2.85, 0.02]} size={[1.7, 0.42, 0.08]} r={0.03} line={0.03} />
        <Sign text="Courtroom" w={1.5} h={0.36} position={[0, 2.85, 0.07]} />
      </group>
    </group>
  );
}
