"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { P } from "../world/P";
import { Character, type CharacterHandle } from "../world/Character";
import { INK, toon } from "../world/toon";
import { BowTie, Glasses } from "../world/JudgeBits";

/* A cut-away diorama of a DECA competition room, drawn in ink and cel shading.
   Floor x: -6..6, z: -5..5. Back wall at z = -5, left wall at x = -6.
   You walk your case-runner to each station; your partner follows. */

export type StationId = "drill" | "prep" | "present";

export interface RoomState {
  pointer: { x: number; y: number };
  intro: number; // clock time the swoop started, -1 until then
  entered: boolean; // the visitor has stepped inside
  input: { x: number; y: number }; // -1..1 screen space, y = up the screen
  target: StationId | null; // auto-walk destination (tapped a chip)
  station: StationId | null; // the station you're standing at
  done: boolean; // all three visited: the judge gives the verdict
}

export interface Anchors {
  /** DOM node for the speech bubble, positioned over a speaker's head */
  bubble: HTMLDivElement | null;
}

/** Where each station is, where to stand, and who speaks there. */
export const STATIONS: Record<StationId, { stand: [number, number]; look: [number, number]; radius: number; speaker: "a" | "b" | "judge" }> = {
  drill: { stand: [-2.35, -2.05], look: [-3.6, -3.3], radius: 1.35, speaker: "b" },
  prep: { stand: [-0.2, 2.35], look: [-1.6, 1.0], radius: 1.4, speaker: "a" },
  present: { stand: [3.0, 0.15], look: [3.3, -2.6], radius: 1.35, speaker: "judge" },
};

const WOOD = "#e9c49a";
const WALL = "#fbeedd";
const WALL_L = "#f3dcc6";
const TRIM = "#d9a77c";
const CLOTH = "#7b6fd6";

const INTRO_FROM = { p: [16, 17, 22] as [number, number, number], t: [0, 0.5, 0] as [number, number, number] };

/* ---------------- shell ---------------- */

function Shell() {
  return (
    <group>
      {/* floor slab with a visible edge, like a model on a table */}
      <P color={WOOD} position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[12, 0.4, 10]} />
      </P>
      {/* floorboards */}
      {Array.from({ length: 11 }).map((_, i) => (
        <mesh key={i} position={[-5 + i, 0.005, 0]} material={toon("#dcb184")}>
          <boxGeometry args={[0.03, 0.01, 10]} />
        </mesh>
      ))}
      <P color={WALL} position={[0, 2.3, -5.12]} line={0.05}>
        <boxGeometry args={[12, 4.6, 0.25]} />
      </P>
      <P color={WALL_L} position={[-6.12, 2.3, 0]} line={0.05}>
        <boxGeometry args={[0.25, 4.6, 10.5]} />
      </P>
      {/* skirting + dado rail */}
      <P color={TRIM} position={[0, 0.12, -4.97]} line={0.02}>
        <boxGeometry args={[12, 0.24, 0.06]} />
      </P>
      <P color={TRIM} position={[-5.97, 0.12, 0]} line={0.02}>
        <boxGeometry args={[0.06, 0.24, 10]} />
      </P>
      <P color="#f6e3cc" position={[0, 0.75, -4.98]} line={0}>
        <boxGeometry args={[12, 1.3, 0.04]} />
      </P>
      <P color="#ecd2b8" position={[-5.98, 0.75, 0]} line={0}>
        <boxGeometry args={[0.04, 1.3, 10]} />
      </P>
      {/* rug under the presentation spot */}
      <P color="#f5a9b8" position={[2.6, 0.02, -0.3]} line={0.03}>
        <cylinderGeometry args={[2.4, 2.4, 0.03, 48]} />
      </P>
      <P color="#fff6e9" position={[2.6, 0.04, -0.3]} rotation={[-Math.PI / 2, 0, 0]} line={0}>
        <torusGeometry args={[1.9, 0.05, 6, 48]} />
      </P>
    </group>
  );
}

function Window() {
  return (
    <group position={[0.2, 2.7, -4.98]}>
      <P color="#fff6e9" position={[0, 0, 0.02]}>
        <boxGeometry args={[2.5, 1.9, 0.1]} />
      </P>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[2.2, 1.6]} />
        <meshBasicMaterial color="#ffd7c2" />
      </mesh>
      {/* a drawn cloud and the sun outside */}
      <mesh position={[0.55, 0.35, 0.09]}>
        <circleGeometry args={[0.28, 24]} />
        <meshBasicMaterial color="#ffe08a" />
      </mesh>
      {[[-0.5, -0.15, 0.22], [-0.25, -0.05, 0.28], [0.0, -0.18, 0.2]].map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, 0.095]}>
          <circleGeometry args={[r, 20]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      <P color="#fff6e9" position={[0, 0, 0.1]} line={0}>
        <boxGeometry args={[0.07, 1.6, 0.04]} />
      </P>
      <P color="#fff6e9" position={[0, 0, 0.1]} line={0}>
        <boxGeometry args={[2.2, 0.07, 0.04]} />
      </P>
      <P color="#fff6e9" position={[0, -1.0, 0.18]}>
        <boxGeometry args={[2.7, 0.1, 0.35]} />
      </P>
      {/* potted plant on the sill */}
      <group position={[-0.8, -0.95, 0.2]}>
        <P color="#e86f5b" position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.13, 0.1, 0.24, 12]} />
        </P>
        <P color="#7fbf7f" position={[0, 0.36, 0]}>
          <icosahedronGeometry args={[0.2, 1]} />
        </P>
      </group>
    </group>
  );
}

/** Exam corner: a desk, a test sheet, pencils, and a clock that keeps going. */
function DrillCorner() {
  const hand = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (hand.current) hand.current.rotation.z -= dt * 0.8;
  });
  return (
    <group position={[-3.6, 0, -3.4]}>
      <P color="#f7d774" position={[0, 0.95, 0]}>
        <boxGeometry args={[1.9, 0.1, 1.05]} />
      </P>
      {[[-0.85, -0.42], [0.85, -0.42], [-0.85, 0.42], [0.85, 0.42]].map(([x, z]) => (
        <P key={`${x}${z}`} color="#c99a74" position={[x, 0.45, z]} line={0.02}>
          <boxGeometry args={[0.08, 0.9, 0.08]} />
        </P>
      ))}
      {/* stack of exams */}
      {[0, 1, 2, 3].map((i) => (
        <P key={i} color={i === 3 ? "#ffffff" : "#f4efe6"} position={[-0.45 + i * 0.01, 1.02 + i * 0.03, 0.05]} rotation={[0, i * 0.08, 0]} line={0.012}>
          <boxGeometry args={[0.55, 0.025, 0.72]} />
        </P>
      ))}
      {/* answer sheet with bubbles */}
      <group position={[0.35, 1.015, 0.08]} rotation={[0, -0.15, 0]}>
        <P color="#ffffff" line={0.012}>
          <boxGeometry args={[0.58, 0.012, 0.76]} />
        </P>
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 4 }).map((__, c) => (
            <mesh key={`${r}${c}`} position={[-0.18 + c * 0.12, 0.009, -0.27 + r * 0.11]} rotation={[-Math.PI / 2, 0, 0]} material={toon((r + c) % 3 === 0 ? INK : "#d8d2e6")}>
              <circleGeometry args={[0.03, 12]} />
            </mesh>
          )),
        )}
      </group>
      {/* pencil cup */}
      <group position={[0.75, 1.0, -0.3]}>
        <P color="#8fb8f5" position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.1, 0.09, 0.24, 14]} />
        </P>
        {[-0.03, 0.04].map((x, i) => (
          <P key={x} color="#f7c948" position={[x, 0.3, 0]} rotation={[0, 0, (i - 0.5) * 0.3]} line={0.012}>
            <cylinderGeometry args={[0.02, 0.02, 0.36, 6]} />
          </P>
        ))}
      </group>
      {/* chair */}
      <group position={[0, 0, 0.95]}>
        <P color="#a6dcc8" position={[0, 0.55, 0]}>
          <boxGeometry args={[0.7, 0.08, 0.6]} />
        </P>
        <P color="#a6dcc8" position={[0, 0.95, 0.27]}>
          <boxGeometry args={[0.7, 0.7, 0.08]} />
        </P>
        {[[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]].map(([x, z]) => (
          <P key={`${x}${z}`} color="#4f8f86" position={[x, 0.26, z]} line={0.015}>
            <boxGeometry args={[0.06, 0.52, 0.06]} />
          </P>
        ))}
      </group>
      {/* wall clock */}
      <group position={[0, 3.1, -1.48]}>
        <P color="#fff6e9" rotation={[Math.PI / 2, 0, 0]} line={0.04}>
          <cylinderGeometry args={[0.5, 0.5, 0.1, 40]} />
        </P>
        <P color="#e86f5b" rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.01]} line={0}>
          <cylinderGeometry args={[0.56, 0.56, 0.08, 40]} />
        </P>
        <mesh ref={hand} position={[0, 0, 0.07]} material={toon(INK)}>
          <boxGeometry args={[0.035, 0.75, 0.02]} />
        </mesh>
        <mesh position={[0, 0.1, 0.07]} material={toon(INK)}>
          <boxGeometry args={[0.05, 0.25, 0.02]} />
        </mesh>
      </group>
    </group>
  );
}

/** Prep table: the case packet, note cards and a 30-minute sand timer. */
function PrepTable() {
  const timer = useRef<THREE.Group>(null);
  const sandTop = useRef<THREE.Mesh>(null);
  const sandBot = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime % 12) / 12;
    if (sandTop.current) sandTop.current.scale.y = Math.max(0.02, 1 - t);
    if (sandBot.current) sandBot.current.scale.y = Math.max(0.02, t);
    if (timer.current) timer.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.2;
  });
  return (
    <group position={[-1.6, 0, 1.0]}>
      <P color="#a6dcc8" position={[0, 0.92, 0]} line={0.04}>
        <cylinderGeometry args={[1.05, 1.05, 0.1, 40]} />
      </P>
      <P color="#4f8f86" position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.9, 12]} />
      </P>
      <P color="#4f8f86" position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.45, 0.5, 0.08, 20]} />
      </P>
      {/* case packet, open */}
      <group position={[-0.2, 0.985, 0.15]} rotation={[0, 0.3, 0]}>
        <P color="#ffffff" position={[-0.27, 0, 0]} rotation={[0, 0, 0.05]} line={0.012}>
          <boxGeometry args={[0.52, 0.02, 0.7]} />
        </P>
        <P color="#ffffff" position={[0.27, 0, 0]} rotation={[0, 0, -0.05]} line={0.012}>
          <boxGeometry args={[0.52, 0.02, 0.7]} />
        </P>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} position={[-0.27, 0.013, -0.22 + i * 0.1]} material={toon("#c9c2dc")}>
            <boxGeometry args={[0.38, 0.004, 0.025]} />
          </mesh>
        ))}
        <mesh position={[0.27, 0.013, -0.22]} material={toon("#e86f5b")}>
          <boxGeometry args={[0.3, 0.004, 0.04]} />
        </mesh>
      </group>
      {/* note cards */}
      {["#f7d774", "#f5a9b8", "#c4bdf2"].map((c, i) => (
        <P key={c} color={c} position={[0.45 + i * 0.05, 0.985 + i * 0.012, -0.35 + i * 0.04]} rotation={[0, -0.4 + i * 0.25, 0]} line={0.012}>
          <boxGeometry args={[0.36, 0.012, 0.24]} />
        </P>
      ))}
      {/* sand timer */}
      <group ref={timer} position={[0.55, 0.97, 0.35]}>
        <P color="#c99a74" position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.04, 16]} />
        </P>
        <P color="#c99a74" position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.04, 16]} />
        </P>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <P key={i} color="#c99a74" position={[Math.sin(a) * 0.15, 0.32, Math.cos(a) * 0.15]} line={0.01}>
              <cylinderGeometry args={[0.015, 0.015, 0.6, 6]} />
            </P>
          );
        })}
        <mesh position={[0, 0.32, 0]}>
          <latheGeometry args={[[new THREE.Vector2(0.12, -0.28), new THREE.Vector2(0.02, 0), new THREE.Vector2(0.12, 0.28)], 20]} />
          <meshToonMaterial color="#ffffff" transparent opacity={0.45} gradientMap={toon("#fff").gradientMap} />
        </mesh>
        <group position={[0, 0.48, 0]}>
          <mesh ref={sandTop} position={[0, -0.08, 0]} material={toon("#f7c948")}>
            <coneGeometry args={[0.09, 0.16, 16]} />
          </mesh>
        </group>
        <group position={[0, 0.06, 0]}>
          <mesh ref={sandBot} position={[0, 0.07, 0]} material={toon("#f7c948")} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.1, 0.14, 16]} />
          </mesh>
        </group>
      </group>
      {/* two stools */}
      {[[-1.0, 0.85], [0.95, 1.0]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <P color="#f5a9b8" position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.1, 20]} />
          </P>
          <P color="#c99a74" position={[0, 0.3, 0]} line={0.015}>
            <cylinderGeometry args={[0.05, 0.08, 0.6, 8]} />
          </P>
        </group>
      ))}
    </group>
  );
}

/** Judge's table with a cloth, placard, score sheet and water glass. */
function JudgeTable() {
  return (
    <group position={[3.3, 0, -2.6]}>
      <P color={CLOTH} position={[0, 0.5, 0]} line={0.04}>
        <boxGeometry args={[2.8, 1.0, 1.0]} />
      </P>
      <P color="#fff6e9" position={[0, 1.02, 0]} line={0.03}>
        <boxGeometry args={[2.9, 0.06, 1.1]} />
      </P>
      <P color="#f7d774" position={[0, 0.6, 0.51]} line={0}>
        <boxGeometry args={[2.8, 0.06, 0.01]} />
      </P>
      {/* placard */}
      <group position={[-0.7, 1.12, 0.35]}>
        <P color="#fff6e9" rotation={[-0.35, 0, 0]} line={0.015}>
          <boxGeometry args={[0.6, 0.2, 0.03]} />
        </P>
        <mesh position={[0, 0.005, 0.02]} rotation={[-0.35, 0, 0]} material={toon(INK)}>
          <boxGeometry args={[0.38, 0.04, 0.005]} />
        </mesh>
      </group>
      {/* evaluation form on a clipboard */}
      <group position={[0.35, 1.07, 0.1]} rotation={[0, 0.2, 0]}>
        <P color="#c99a74" line={0.015}>
          <boxGeometry args={[0.5, 0.02, 0.66]} />
        </P>
        <P color="#ffffff" position={[0, 0.015, 0.02]} line={0}>
          <boxGeometry args={[0.42, 0.01, 0.56]} />
        </P>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[-0.04, 0.022, -0.2 + i * 0.08]} material={toon(i % 2 ? "#c9c2dc" : "#a6dcc8")}>
            <boxGeometry args={[0.1 + (i % 3) * 0.08, 0.003, 0.02]} />
          </mesh>
        ))}
        <P color="#f7d774" position={[0, 0.03, -0.31]} line={0.01}>
          <boxGeometry args={[0.18, 0.04, 0.05]} />
        </P>
      </group>
      {/* water glass */}
      <mesh position={[1.0, 1.17, 0.2]}>
        <cylinderGeometry args={[0.07, 0.06, 0.24, 16]} />
        <meshToonMaterial color="#cfe6f7" transparent opacity={0.7} />
      </mesh>
      {/* bell */}
      <group position={[-1.15, 1.06, 0.1]}>
        <P color="#f7c948" position={[0, 0.07, 0]}>
          <sphereGeometry args={[0.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </P>
        <P color="#c99a74" position={[0, 0.01, 0]} line={0.01}>
          <cylinderGeometry args={[0.13, 0.13, 0.02, 16]} />
        </P>
      </group>
      {/* judge chair back */}
      <P color="#3d3a6b" position={[0, 1.1, -1.25]}>
        <boxGeometry args={[0.8, 1.1, 0.12]} />
      </P>
    </group>
  );
}

/** Trophy shelf and the door you leave through. */
function TrophyWall() {
  const cup = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (cup.current) cup.current.rotation.y = clock.elapsedTime * 0.8;
  });
  return (
    <group>
      {/* shelf on the left wall */}
      <group position={[-5.75, 0, 0.6]}>
        <P color="#c99a74" position={[0, 2.0, 0]}>
          <boxGeometry args={[0.5, 0.08, 2.2]} />
        </P>
        <group ref={cup} position={[0.05, 2.04, 0]}>
          <P color="#f7c948" position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 0.12, 16]} />
          </P>
          <P color="#f7c948" position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.24, 10]} />
          </P>
          <P color="#f7c948" position={[0, 0.5, 0]}>
            <latheGeometry args={[[new THREE.Vector2(0.02, -0.15), new THREE.Vector2(0.18, -0.02), new THREE.Vector2(0.22, 0.16)], 24]} />
          </P>
          {[-1, 1].map((s) => (
            <P key={s} color="#f7c948" position={[s * 0.24, 0.52, 0]} rotation={[0, 0, Math.PI / 2]} line={0.015}>
              <torusGeometry args={[0.07, 0.02, 8, 16, Math.PI]} />
            </P>
          ))}
        </group>
        {/* medals and a pennant */}
        {[-0.65, 0.6].map((z, i) => (
          <group key={z} position={[0.05, 2.04, z]}>
            <P color={i ? "#c4bdf2" : "#f5a9b8"} position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} line={0.015}>
              <cylinderGeometry args={[0.13, 0.13, 0.03, 20]} />
            </P>
          </group>
        ))}
        <group position={[0.02, 3.2, 0]}>
          <P color="#7b6fd6" rotation={[0, Math.PI / 2, 0]} line={0.03}>
            <boxGeometry args={[1.6, 0.5, 0.03]} />
          </P>
          <mesh position={[0.03, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={toon("#fff6e9")}>
            <boxGeometry args={[1.1, 0.1, 0.01]} />
          </mesh>
        </group>
      </group>
      {/* the door out: to practice */}
      <group position={[-5.95, 0, 3.4]} rotation={[0, Math.PI / 2, 0]}>
        <P color="#fff6e9" position={[0, 1.15, 0]}>
          <boxGeometry args={[1.25, 2.4, 0.08]} />
        </P>
        <P color="#e86f5b" position={[0, 1.1, 0.05]} line={0.02}>
          <boxGeometry args={[1.05, 2.2, 0.06]} />
        </P>
        <P color="#f7c948" position={[0.38, 1.05, 0.12]} line={0.012}>
          <sphereGeometry args={[0.06, 12, 12]} />
        </P>
        <P color="#a6dcc8" position={[0, 2.7, 0.04]} line={0.02}>
          <boxGeometry args={[0.9, 0.3, 0.05]} />
        </P>
      </group>
    </group>
  );
}

function Decor() {
  return (
    <group>
      {/* bookshelf, back wall right of the window */}
      <group position={[-1.4, 0, -4.7]}>
        <P color="#c99a74" position={[0, 1.0, 0]}>
          <boxGeometry args={[1.0, 2.0, 0.5]} />
        </P>
        {[0.5, 1.15, 1.75].map((y, r) => (
          <group key={y}>
            {["#e86f5b", "#f7d774", "#8fb8f5", "#7fcfb5", "#b59cf2"].map((c, i) => (
              <P key={c} color={c} position={[-0.35 + i * 0.16, y + 0.16 + ((i + r) % 2) * 0.02, 0.06]} rotation={[0, 0, i === 4 ? 0.25 : 0]} line={0.012}>
                <boxGeometry args={[0.12, 0.34 + ((i + r) % 3) * 0.05, 0.36]} />
              </P>
            ))}
          </group>
        ))}
      </group>
      {/* framed DECA-style diamond poster */}
      <group position={[2.0, 3.25, -4.97]}>
        <P color="#fff6e9" line={0.03}>
          <boxGeometry args={[1.0, 1.2, 0.05]} />
        </P>
        <P color="#8fb8f5" position={[0, 0.05, 0.04]} rotation={[0, 0, Math.PI / 4]} line={0.02}>
          <boxGeometry args={[0.45, 0.45, 0.02]} />
        </P>
      </group>
      <group position={[4.0, 3.2, -4.97]}>
        <P color="#fff6e9" line={0.03}>
          <boxGeometry args={[0.8, 0.8, 0.05]} />
        </P>
        <P color="#f5a9b8" position={[0, 0, 0.04]} line={0.02}>
          <circleGeometry args={[0.24, 24]} />
        </P>
      </group>
      {/* big plant, front right */}
      <group position={[5.2, 0, 3.8]}>
        <P color="#f2a65a" position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.38, 0.3, 0.7, 16]} />
        </P>
        {[[0, 1.1, 0, 0.5], [0.3, 1.45, 0.1, 0.38], [-0.25, 1.5, -0.1, 0.36], [0.05, 1.85, 0, 0.3]].map(([x, y, z, r], i) => (
          <P key={i} color={i % 2 ? "#6fb488" : "#8cc98a"} position={[x, y, z]}>
            <icosahedronGeometry args={[r, 1]} />
          </P>
        ))}
      </group>
      {/* plant, back right corner */}
      <group position={[5.3, 0, -4.4]}>
        <P color="#c4bdf2" position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.3, 0.26, 0.6, 14]} />
        </P>
        {[0, 1, 2, 3, 4].map((i) => (
          <P key={i} color="#7fbf7f" position={[Math.sin(i * 1.3) * 0.18, 0.95 + i * 0.1, Math.cos(i * 1.3) * 0.18]} rotation={[Math.sin(i) * 0.5, i, Math.cos(i) * 0.5]}>
            <coneGeometry args={[0.1, 0.8, 6]} />
          </P>
        ))}
      </group>
      {/* floor lamp */}
      <group position={[-5.2, 0, -4.2]}>
        <P color="#3d3a6b" position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.25, 0.28, 0.06, 16]} />
        </P>
        <P color="#3d3a6b" position={[0, 1.2, 0]} line={0.015}>
          <cylinderGeometry args={[0.03, 0.03, 2.4, 8]} />
        </P>
        <P color="#f7d774" emissive="#ffcf6e" position={[0, 2.45, 0]}>
          <cylinderGeometry args={[0.2, 0.38, 0.4, 16, 1, true]} />
        </P>
      </group>
    </group>
  );
}

/* ---------------- the cast ---------------- */

/* ---------------- walking: furniture you can't pass through ---------------- */

const BODY = 0.32; // a case-runner's radius
const BOUNDS = { x0: -5.55, x1: 5.55, z0: -4.55, z1: 4.6 };
const CIRCLES: [number, number, number][] = [
  [-1.6, 1.0, 1.1], // prep table
  [-2.6, 1.85, 0.32], // stools
  [-0.65, 2.0, 0.32],
  [-3.6, -2.45, 0.42], // drill chair
  [-5.2, -4.2, 0.32], // floor lamp
  [5.2, 3.8, 0.5], // plant, front
  [5.3, -4.4, 0.38], // plant, back
];
const BOXES: [number, number, number, number][] = [
  // centre x, centre z, half x, half z
  [-3.6, -3.4, 0.98, 0.56], // drill desk
  [3.3, -2.6, 1.48, 0.58], // judge table
  [3.3, -3.75, 0.5, 0.25], // judge chair
  [-1.4, -4.7, 0.52, 0.28], // bookshelf
];

function collide(p: { x: number; z: number }) {
  p.x = THREE.MathUtils.clamp(p.x, BOUNDS.x0, BOUNDS.x1);
  p.z = THREE.MathUtils.clamp(p.z, BOUNDS.z0, BOUNDS.z1);
  for (const [cx, cz, r] of CIRCLES) {
    const dx = p.x - cx;
    const dz = p.z - cz;
    const d = Math.hypot(dx, dz);
    const min = r + BODY;
    if (d < min && d > 1e-5) {
      p.x = cx + (dx / d) * min;
      p.z = cz + (dz / d) * min;
    }
  }
  for (const [cx, cz, hx, hz] of BOXES) {
    const qx = THREE.MathUtils.clamp(p.x, cx - hx, cx + hx);
    const qz = THREE.MathUtils.clamp(p.z, cz - hz, cz + hz);
    const dx = p.x - qx;
    const dz = p.z - qz;
    const d = Math.hypot(dx, dz);
    if (d < BODY) {
      if (d > 1e-5) {
        p.x = qx + (dx / d) * BODY;
        p.z = qz + (dz / d) * BODY;
      } else {
        // inside the box: leave by the nearest side
        const ex = hx - Math.abs(p.x - cx);
        const ez = hz - Math.abs(p.z - cz);
        if (ex < ez) p.x = cx + Math.sign(p.x - cx || 1) * (hx + BODY);
        else p.z = cz + Math.sign(p.z - cz || 1) * (hz + BODY);
      }
    }
  }
}

/** Is this point clear of every piece of furniture (with a body's width of room)? */
function clear(x: number, z: number) {
  if (x < BOUNDS.x0 || x > BOUNDS.x1 || z < BOUNDS.z0 || z > BOUNDS.z1) return false;
  for (const [cx, cz, r] of CIRCLES) if (Math.hypot(x - cx, z - cz) < r + BODY) return false;
  for (const [cx, cz, hx, hz] of BOXES) if (Math.abs(x - cx) < hx + BODY && Math.abs(z - cz) < hz + BODY) return false;
  return true;
}
function lineClear(ax: number, az: number, bx: number, bz: number) {
  const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.12));
  for (let i = 1; i < n; i++) if (!clear(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n)) return false;
  return true;
}
// open floor the walk can route through
const NODES: [number, number][] = [
  [0.7, -0.9],
  [-1.4, -1.0],
  [-3.4, -0.9],
  [1.2, 2.9],
  [-1.6, 3.4],
  [-3.6, 2.9],
  [-4.4, 0.6],
  [0.6, 0.9],
  [3.6, 1.8],
];
/** Shortest route through open floor (tiny Dijkstra over line-of-sight links). */
function route(from: [number, number], to: [number, number]): [number, number][] {
  if (lineClear(from[0], from[1], to[0], to[1])) return [to];
  const pts = [from, ...NODES, to];
  const n = pts.length;
  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const done = new Array(n).fill(false);
  dist[0] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity || u === n - 1) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v] || v === u) continue;
      const d = Math.hypot(pts[u][0] - pts[v][0], pts[u][1] - pts[v][1]);
      if (dist[u] + d < dist[v] && lineClear(pts[u][0], pts[u][1], pts[v][0], pts[v][1])) {
        dist[v] = dist[u] + d;
        prev[v] = u;
      }
    }
  }
  if (prev[n - 1] < 0) return [to];
  const out: [number, number][] = [];
  for (let v = n - 1; v > 0; v = prev[v]) out.unshift(pts[v]);
  return out;
}

function lerpAngle(a: number, b: number, k: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

interface Walker {
  x: number;
  z: number;
  yaw: number;
  phase: number;
  moving: number;
}

function Cast({
  state,
  anchors,
  onStation,
}: {
  state: React.MutableRefObject<RoomState>;
  anchors: React.MutableRefObject<Anchors>;
  onStation: (id: StationId | null) => void;
}) {
  const a = useRef<CharacterHandle>(null);
  const b = useRef<CharacterHandle>(null);
  const judge = useRef<CharacterHandle>(null);
  const me = useRef<Walker>({ x: 1.2, z: 3.2, yaw: 2.6, phase: 0, moving: 0 });
  const pal = useRef<Walker>({ x: 2.4, z: 3.5, yaw: 3.4, phase: 0, moving: 0 });
  const trail = useRef<{ x: number; z: number }[]>([{ x: 1.2, z: 3.2 }]);
  const last = useRef<StationId | null>(null);
  const path = useRef<{ target: StationId | null; pts: [number, number][] }>({ target: null, pts: [] });
  const cam = useRef(new THREE.Vector3(...INTRO_FROM.p));
  const look = useRef(new THREE.Vector3(...INTRO_FROM.t));
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = clock.elapsedTime;
    const s = state.current;
    const SPEED = 3.3;

    // ---- you: keys / thumb-stick, else auto-walk to a tapped station
    let dx = s.input.x;
    let dz = -s.input.y;
    let amount = s.entered ? Math.min(1, Math.hypot(dx, dz)) : 0;
    if (amount > 0.05) s.target = null;
    else if (s.target && s.entered) {
      if (path.current.target !== s.target) {
        path.current = { target: s.target, pts: route([me.current.x, me.current.z], STATIONS[s.target].stand) };
      }
      const pts = path.current.pts;
      while (pts.length > 1 && Math.hypot(pts[0][0] - me.current.x, pts[0][1] - me.current.z) < 0.35) pts.shift();
      const [gx, gz] = pts[0];
      dx = gx - me.current.x;
      dz = gz - me.current.z;
      const d = Math.hypot(dx, dz);
      amount = pts.length > 1 ? 1 : d > 0.08 ? Math.min(1, d * 1.5) : 0;
      if (pts.length === 1 && d <= 0.08) s.target = null;
    }
    if (!s.target) path.current.target = null;
    const m = me.current;
    if (amount > 0.05) {
      const len = Math.hypot(dx, dz) || 1;
      m.yaw = lerpAngle(m.yaw, Math.atan2(dx / len, dz / len), 1 - Math.exp(-14 * dt));
      const step = SPEED * amount * dt;
      m.x += (dx / len) * step;
      m.z += (dz / len) * step;
      m.phase += step / 0.28;
    }
    collide(m);
    m.moving += ((amount > 0.05 ? amount : 0) - m.moving) * (1 - Math.exp(-10 * dt));

    // ---- which station are you at?
    let at: StationId | null = null;
    for (const id of Object.keys(STATIONS) as StationId[]) {
      const st = STATIONS[id];
      if (Math.hypot(m.x - st.stand[0], m.z - st.stand[1]) < st.radius) at = id;
    }
    if (at !== last.current) {
      last.current = at;
      s.station = at;
      onStation(at);
    }
    // standing still at a station: turn to face it
    if (at && m.moving < 0.1) {
      const [lx, lz] = STATIONS[at].look;
      m.yaw = lerpAngle(m.yaw, Math.atan2(lx - m.x, lz - m.z), 1 - Math.exp(-4 * dt));
    }

    // ---- your partner follows your trail and never walks through furniture
    const tl = trail.current;
    const lt = tl[tl.length - 1];
    if (Math.hypot(lt.x - m.x, lt.z - m.z) > 0.15) {
      tl.push({ x: m.x, z: m.z });
      if (tl.length > 40) tl.shift();
    }
    const p = pal.current;
    const goal = tl[Math.max(0, tl.length - 7)];
    const gx = goal.x - p.x;
    const gz = goal.z - p.z;
    const gd = Math.hypot(gx, gz);
    const toMe = Math.hypot(m.x - p.x, m.z - p.z);
    const pm = gd > 0.3 && toMe > 1.05 ? Math.min(1, gd / 1.1) : 0;
    if (pm > 0) {
      const step = SPEED * 1.05 * pm * dt;
      p.x += (gx / gd) * step;
      p.z += (gz / gd) * step;
      p.yaw = lerpAngle(p.yaw, Math.atan2(gx, gz), 1 - Math.exp(-10 * dt));
      p.phase += step / 0.27;
    } else {
      // idle: face whoever is talking, or you
      const tx = at ? STATIONS[at].look[0] : m.x;
      const tz = at ? STATIONS[at].look[1] : m.z;
      p.yaw = lerpAngle(p.yaw, Math.atan2(tx - p.x, tz - p.z), 1 - Math.exp(-3 * dt));
    }
    // keep the two of you from overlapping
    const sep = Math.hypot(p.x - m.x, p.z - m.z);
    if (sep < BODY * 2 && sep > 1e-4) {
      p.x = m.x + ((p.x - m.x) / sep) * BODY * 2;
      p.z = m.z + ((p.z - m.z) / sep) * BODY * 2;
    }
    collide(p);
    p.moving += (pm - p.moving) * (1 - Math.exp(-10 * dt));

    // ---- pose everyone
    const done = s.done && !at;
    const place = (h: CharacterHandle | null, w: Walker, off: number) => {
      if (!h) return;
      h.root.position.set(w.x, done && w.moving < 0.1 ? Math.abs(Math.sin(t * 5 + off)) * 0.22 : 0, w.z);
      h.root.rotation.y = w.yaw;
      h.pose(w.phase, w.moving, t + off);
    };
    place(a.current, m, 0);
    place(b.current, p, 1.7);
    if (judge.current) {
      judge.current.root.position.set(3.3, 0.35, -3.35);
      // the judge watches you wherever you go
      const want = Math.atan2(m.x - 3.3, m.z + 3.35);
      judge.current.root.rotation.y = lerpAngle(judge.current.root.rotation.y, THREE.MathUtils.clamp(want, -0.9, 0.9), 1 - Math.exp(-3 * dt));
      judge.current.pose(0, 0, t + 0.6);
    }

    // ---- camera: swoop in, then a high three-quarter follow that leans toward the station
    const portrait = size.width < size.height;
    const intro = s.intro < 0 ? 0 : Math.min(1, (t - s.intro) / 2.6);
    const lean = at ? STATIONS[at].look : [m.x, m.z];
    const fx = THREE.MathUtils.lerp(m.x, lean[0], at ? 0.35 : 0);
    const fz = THREE.MathUtils.lerp(m.z, lean[1], at ? 0.35 : 0);
    const off = portrait ? [1.2, 9.4, 10.5] : [2.2, 6.4, 8.2];
    if (!s.entered) {
      v.set(...INTRO_FROM.p);
    } else {
      v.set(fx * 0.8 + off[0], off[1], fz * 0.7 + off[2]);
    }
    v.x += s.pointer.x * 0.4;
    v.y += s.pointer.y * 0.25;
    const rate = intro < 1 ? 1.6 : 4;
    cam.current.lerp(v, 1 - Math.exp(-rate * dt));
    const lt3 = s.entered ? new THREE.Vector3(fx, 1.0, fz - 0.6) : new THREE.Vector3(...INTRO_FROM.t);
    look.current.lerp(lt3, 1 - Math.exp(-rate * dt));
    camera.position.copy(cam.current);
    camera.lookAt(look.current);

    // ---- speech bubble over whoever speaks at this station (or the judge at the verdict)
    const el = anchors.current.bubble;
    const who = at ? STATIONS[at].speaker : s.done ? "judge" : "a";
    const src = who === "judge" ? judge.current : who === "a" ? a.current : b.current;
    if (src && el) {
      v.copy(src.root.position);
      v.y += who === "judge" ? 1.5 : 1.6;
      v.project(camera);
      el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * size.width}px, ${(-v.y * 0.5 + 0.5) * size.height}px, 0)`;
    }
  });

  return (
    <>
      <Character ref={a} color="#f28b82" />
      <Character ref={b} color="#8fb8f5" />
      <Character ref={judge} color="#b59cf2" briefcase={false} scale={1.05}>
        <Glasses />
        <BowTie />
      </Character>
    </>
  );
}

/** Soft rings on the floor that mark each station, brighter once visited. */
function Markers({ visited }: { visited: StationId[] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    ref.current?.children.forEach((c, i) => {
      const s = 1 + Math.sin(clock.elapsedTime * 2.2 + i) * 0.06;
      c.scale.set(s, 1, s);
    });
  });
  const colors: Record<StationId, string> = { drill: "#f7d774", prep: "#a6dcc8", present: "#f5a9b8" };
  return (
    <group ref={ref}>
      {(Object.keys(STATIONS) as StationId[]).map((id) => (
        <mesh key={id} position={[STATIONS[id].stand[0], 0.07, STATIONS[id].stand[1]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.68, 40]} />
          <meshBasicMaterial color={colors[id]} transparent opacity={visited.includes(id) ? 0.35 : 0.95} />
        </mesh>
      ))}
    </group>
  );
}

export default function BusinessRoom({
  state,
  anchors,
  visited,
  onStation,
}: {
  state: React.MutableRefObject<RoomState>;
  anchors: React.MutableRefObject<Anchors>;
  visited: StationId[];
  onStation: (id: StationId | null) => void;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 38, near: 0.1, far: 120, position: INTRO_FROM.p }}
    >
      <IntroClock state={state} />
      <hemisphereLight args={["#fff4e4", "#b6a6d9", 1.35]} />
      <directionalLight
        position={[7, 12, 8]}
        intensity={2.0}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <pointLight position={[-5.2, 2.4, -4.2]} intensity={6} distance={6} color="#ffcf6e" />
      <Shell />
      <Window />
      <DrillCorner />
      <PrepTable />
      <JudgeTable />
      <TrophyWall />
      <Decor />
      <Markers visited={visited} />
      <Cast state={state} anchors={anchors} onStation={onStation} />
    </Canvas>
  );
}

/** Starts the swoop clock the moment the visitor steps inside. */
function IntroClock({ state }: { state: React.MutableRefObject<RoomState> }) {
  useFrame(({ clock }) => {
    const s = state.current;
    if (s.entered && s.intro < 0) s.intro = clock.elapsedTime;
  });
  return null;
}
