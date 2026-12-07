"use client";

import { P } from "../world/P";
import { toon } from "../world/toon";
import { PRACTICE_CASES } from "@/lib/data/cases";
import { Sign } from "./LibrarySet";

/* The Study Nook and Prep Room sets. Same toon kit as the other rooms. */

function Shell({ floor, wall, side }: { floor: string; wall: string; side: string }) {
  return (
    <>
      <P color={floor} position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      <P color={wall} position={[0, 2.8, -4.6]} line={0.05}>
        <boxGeometry args={[16, 6, 0.25]} />
      </P>
      {[-1, 1].map((s) => (
        <P key={s} color={side} position={[s * 8.1, 1.4, -0.6]} line={0.05}>
          <boxGeometry args={[0.25, 2.8, 12]} />
        </P>
      ))}
    </>
  );
}

function Plant({ x, z, s = 1 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <P color="#e86f5b" position={[0, 0.3, 0]} line={0.03}>
        <cylinderGeometry args={[0.3, 0.24, 0.6, 16]} />
      </P>
      <P color="#7fcfb5" position={[0, 0.95, 0]} line={0.03}>
        <sphereGeometry args={[0.5, 16, 12]} />
      </P>
    </group>
  );
}

/* ---------------- Study Nook ---------------- */

export const NOOK_BOARD = -3.6; // indicator board x
export const NOOK_WALL = 3.6; // word wall x
/** the Common Roles easel: free-standing on the right, angled toward the room (x, z, turn) */
export const NOOK_ROLES: [number, number, number] = [5.6, -1.4, -0.5];

const CARD_COLORS = ["#f7d774", "#f5a9b8", "#a6dcc8", "#9fd6e8", "#c4bdf2", "#ffb27a"];

export function NookSet() {
  return (
    <group>
      <Shell floor="#d6b38f" wall="#ece6fb" side="#f2edfc" />
      {/* the indicator board: a corkboard of index cards */}
      <group position={[NOOK_BOARD, 2.3, -4.42]}>
        <P color="#c99a74" line={0.04}>
          <boxGeometry args={[3.2, 2.2, 0.1]} />
        </P>
        <P color="#d9a77c" position={[0, 0, 0.06]} line={0}>
          <boxGeometry args={[2.95, 1.95, 0.02]} />
        </P>
        {Array.from({ length: 12 }, (_, i) => {
          const c = i % 4;
          const r = Math.floor(i / 4);
          return (
            <group key={i} position={[-1.05 + c * 0.7, 0.55 - r * 0.58, 0.09]} rotation={[0, 0, ((i * 37) % 9) / 60 - 0.07]}>
              <P color="#fff6e9" line={0.012}>
                <boxGeometry args={[0.55, 0.4, 0.01]} />
              </P>
              <mesh position={[0, 0.14, 0.01]} material={toon(CARD_COLORS[i % CARD_COLORS.length])}>
                <boxGeometry args={[0.55, 0.08, 0.01]} />
              </mesh>
              <mesh position={[0, 0.2, 0.02]} material={toon("#e86f5b")}>
                <sphereGeometry args={[0.035, 8, 6]} />
              </mesh>
            </group>
          );
        })}
        <Sign text="Indicators" w={1.6} h={0.4} position={[0, 1.36, 0.06]} />
      </group>
      {/* the word wall: sticky notes */}
      <group position={[NOOK_WALL, 2.3, -4.44]}>
        <Sign text="Word wall" w={1.6} h={0.4} position={[0, 1.36, 0.06]} />
        {Array.from({ length: 20 }, (_, i) => {
          const c = i % 5;
          const r = Math.floor(i / 5);
          return (
            <P
              key={i}
              color={CARD_COLORS[(i * 2) % CARD_COLORS.length]}
              position={[-1.2 + c * 0.6, 0.75 - r * 0.5, 0.1]}
              rotation={[0, 0, ((i * 53) % 11) / 60 - 0.09]}
              line={0.012}
            >
              <boxGeometry args={[0.42, 0.38, 0.02]} />
            </P>
          );
        })}
      </group>
      {/* rug, beanbags, lamp, a low table with a card deck */}
      <P color="#c4bdf2" position={[0, 0.02, 1.2]} line={0.03}>
        <cylinderGeometry args={[2.8, 2.8, 0.04, 40]} />
      </P>
      <P color="#ddd8f8" position={[0, 0.04, 1.2]} line={0}>
        <cylinderGeometry args={[2.0, 2.0, 0.04, 40]} />
      </P>
      {[
        [-5.6, 2.2, "#f5a9b8"],
        [5.6, 2.4, "#9fd6e8"],
        [-6.4, 0.2, "#f7d774"],
      ].map(([x, z, c]) => (
        <P key={c as string} color={c as string} position={[x as number, 0.38, z as number]} scale={[1, 0.7, 1]} line={0.04}>
          <sphereGeometry args={[0.65, 18, 14]} />
        </P>
      ))}
      <group position={[0, 0, 1.2]}>
        <P color="#b98560" position={[0, 0.35, 0]} line={0.035}>
          <cylinderGeometry args={[0.7, 0.7, 0.08, 28]} />
        </P>
        <P color="#8f5f40" position={[0, 0.16, 0]} line={0.02}>
          <cylinderGeometry args={[0.08, 0.12, 0.32, 10]} />
        </P>
        {[0, 1, 2].map((i) => (
          <P key={i} color={CARD_COLORS[i]} position={[0.1 * i - 0.1, 0.42 + i * 0.03, 0]} rotation={[0, i * 0.4, 0]} line={0.01}>
            <boxGeometry args={[0.4, 0.025, 0.28]} />
          </P>
        ))}
      </group>
      <group position={[6.7, 0, -3.4]}>
        <P color="#8f5f40" position={[0, 0.9, 0]} line={0.02}>
          <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
        </P>
        <P color="#f7d774" emissive="#f7d774" position={[0, 1.9, 0]} line={0.03}>
          <coneGeometry args={[0.38, 0.42, 18, 1, true]} />
        </P>
      </group>
      <Plant x={-6.9} z={-3.5} />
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
          <P color="#fff6e9" line={0.04}>
            <boxGeometry args={[1.7, 1.25, 0.07]} />
          </P>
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
        <P color="#b98560" position={[0, 0.9, 0.22]} line={0.02}>
          <boxGeometry args={[1.6, 0.06, 0.16]} />
        </P>
      </group>
    </group>
  );
}

/* ---------------- Prep Room ---------------- */

export const PREP_TABLE: [number, number] = [0, 0.2];
export const PREP_SHELF: [number, number] = [5.0, -3.8];
export const PREP_DOOR: [number, number] = [-5.4, -4.4];

export function PrepSet() {
  return (
    <group>
      <Shell floor="#cfe3d6" wall="#eef7f1" side="#f3faf5" />
      {/* whiteboard */}
      <group position={[0, 2.7, -4.44]}>
        <P color="#ffffff" line={0.04}>
          <boxGeometry args={[4.2, 2.0, 0.08]} />
        </P>
        <Sign text="Issue → Rule → Fix" w={3.4} h={0.5} color="#2f9b78" position={[0, 0.45, 0.06]} />
        {[-0.15, -0.5].map((y, i) => (
          <mesh key={y} position={[-0.3 + i * 0.4, y, 0.05]} material={toon(i ? "#e86f5b" : "#8fb8f5")}>
            <boxGeometry args={[2.6 - i * 0.8, 0.06, 0.01]} />
          </mesh>
        ))}
      </group>
      {/* the clock */}
      <group position={[3.0, 3.5, -4.44]}>
        <P color="#fff6e9" rotation={[Math.PI / 2, 0, 0]} line={0.04}>
          <cylinderGeometry args={[0.45, 0.45, 0.1, 32]} />
        </P>
        <mesh position={[0, 0.13, 0.07]} material={toon("#2b2440")}>
          <boxGeometry args={[0.04, 0.28, 0.02]} />
        </mesh>
      </group>
      {/* the prep table, papers and a timer */}
      <group position={[PREP_TABLE[0], 0, PREP_TABLE[1]]}>
        <P color="#fff6e9" position={[0, 0.78, 0]} line={0.04}>
          <boxGeometry args={[3.0, 0.09, 1.4]} />
        </P>
        {[-1.35, 1.35].map((x) =>
          [-0.55, 0.55].map((z) => (
            <P key={`${x}${z}`} color="#7fcfb5" position={[x, 0.37, z]} line={0.02}>
              <boxGeometry args={[0.09, 0.74, 0.09]} />
            </P>
          )),
        )}
        {[
          [-0.7, 0.15, 0.2],
          [0.1, -0.2, -0.15],
          [0.75, 0.25, 0.3],
        ].map(([x, z, r], i) => (
          <P key={i} color="#ffffff" position={[x, 0.84, z]} rotation={[0, r, 0]} line={0.012}>
            <boxGeometry args={[0.42, 0.02, 0.56]} />
          </P>
        ))}
        <P color="#e86f5b" position={[1.15, 0.92, -0.35]} line={0.02}>
          <cylinderGeometry args={[0.14, 0.14, 0.18, 18]} />
        </P>
      </group>
      {/* the case shelf: one binder per practice case */}
      <group position={[PREP_SHELF[0], 0, PREP_SHELF[1]]}>
        {/* an open shelf: back panel, sides, top, bottom and one middle board */}
        <P color="#8f5f40" position={[0, 0.9, -0.27]} line={0.03}>
          <boxGeometry args={[2.3, 1.8, 0.06]} />
        </P>
        {[-1.1, 1.1].map((x) => (
          <P key={x} color="#b98560" position={[x, 0.9, 0]} line={0.03}>
            <boxGeometry args={[0.1, 1.8, 0.6]} />
          </P>
        ))}
        {[0.05, 0.88, 1.75].map((y) => (
          <P key={y} color="#b98560" position={[0, y, 0]} line={0.025}>
            <boxGeometry args={[2.1, y === 0.88 ? 0.05 : 0.1, 0.6]} />
          </P>
        ))}
        {/* one binder per case, two rows of six */}
        {PRACTICE_CASES.slice(0, 12).map((c, i) => (
          <P key={c.id} color={c.color} position={[-0.825 + (i % 6) * 0.33, i < 6 ? 1.26 : 0.455, 0.02]} rotation={[0, 0, ((i * 37) % 7) / 120 - 0.025]} line={0.012}>
            <boxGeometry args={[0.24, 0.68, 0.42]} />
          </P>
        ))}
        <Sign text="Cases" w={1.2} h={0.36} position={[0, 2.05, 0.06]} />
        <P color="#a6dcc8" position={[0, 2.05, 0.0]} line={0.03}>
          <boxGeometry args={[1.35, 0.45, 0.08]} />
        </P>
      </group>
      {/* the door through to the Courtroom */}
      <group position={[PREP_DOOR[0], 0, PREP_DOOR[1]]}>
        <P color="#f5a9b8" position={[0, 1.25, 0]} line={0.045}>
          <boxGeometry args={[1.5, 2.5, 0.14]} />
        </P>
        <mesh position={[0.5, 1.2, 0.09]} material={toon("#f7d774")}>
          <sphereGeometry args={[0.08, 10, 8]} />
        </mesh>
        <P color="#fff6e9" position={[0, 2.85, 0.02]} line={0.03}>
          <boxGeometry args={[1.7, 0.42, 0.08]} />
        </P>
        <Sign text="Courtroom" w={1.5} h={0.36} position={[0, 2.85, 0.07]} />
      </group>
    </group>
  );
}
