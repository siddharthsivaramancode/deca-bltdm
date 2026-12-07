"use client";

import { partnerIn, publishPose } from "@/lib/team";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { P } from "../world/P";
import { Character, type CharacterHandle } from "../world/Character";
import { BowTie, Glasses } from "../world/JudgeBits";
import { INK, toon } from "../world/toon";
import { Bench, JUDGE, Room, TeamSpot, type Reaction } from "./JudgeStage";
import { DECOR_BOXES, RoomDecor } from "./Decor";
import { LIB_DESK, LIB_SHELVES, LibrarySet } from "./LibrarySet";
import { TROPHY_BOARD, TROPHY_CASE, TROPHY_DESK, TrophySet } from "./TrophySet";
import { NOOK_BOARD, NOOK_ROLES, NOOK_WALL, NookSet, PREP_DOOR, PREP_SHELF, PREP_TABLE, PrepSet } from "./RoomSets";

/* A room you walk around in. You come in at the door, walk (keys, thumb-stick or tap the floor)
   to a glowing spot, and the moment you arrive the room's activity starts. */

export type Variant = "buzz" | "test" | "drill" | "library" | "nook" | "prep" | "court" | "trophy";

export interface Spot {
  id: string;
  label: string;
  stand: [number, number]; // where you stand (x, z)
  partner: [number, number]; // where your partner stands
  face: number; // yaw while standing there
  r: number; // how close counts as arriving
  color: string;
  cam: { pos: [number, number, number]; look: [number, number, number] };
}

export interface WalkState {
  input: { x: number; y: number };
  target: { x: number; z: number } | null;
  x: number;
  z: number;
  yaw: number;
  at: string | null; // the spot you're standing at
  armed: boolean; // must step clear of a spot before it can trigger again
  left?: string | null; // the spot you last stood at: you have to clear *that* one to re-arm
}

export const SPAWN: [number, number] = [0, 5.0];
export const createWalk = (): WalkState => ({ input: { x: 0, y: 0 }, target: null, x: SPAWN[0], z: SPAWN[1], yaw: Math.PI, at: null, armed: true });

const HIGH = { pos: [0, 5.2, 10.2] as [number, number, number], look: [0, 0.55, -1.4] as [number, number, number] };

export const SPOTS: Record<Variant, Spot[]> = {
  buzz: [{ id: "podium", label: "the buzzer podium", stand: [-0.75, 1.95], partner: [0.8, 2.0], face: Math.PI, r: 0.85, color: "#e86f5b", cam: HIGH }],
  drill: [{ id: "stand", label: "the drill stand", stand: [-0.6, 1.75], partner: [0.75, 1.85], face: Math.PI, r: 0.85, color: "#f7c948", cam: { pos: [0, 4.4, 9.4], look: [0, -1.1, -1.4] } }],
  test: [
    { id: "quick", label: "the quick-test desk", stand: [-1.3, 2.45], partner: [-2.6, 3.1], face: Math.PI, r: 0.7, color: "#7fcfb5", cam: { pos: [-1.3, 4.6, 7.6], look: [-1.3, 0.2, -0.6] } },
    { id: "full", label: "the full-exam desk", stand: [1.3, 2.45], partner: [2.6, 3.1], face: Math.PI, r: 0.7, color: "#f7c948", cam: { pos: [1.3, 4.6, 7.6], look: [1.3, 0.2, -0.6] } },
  ],
  nook: [
    { id: "pi", label: "the indicator board", stand: [NOOK_BOARD, -2.55], partner: [NOOK_BOARD + 1.1, -2.0], face: Math.PI, r: 0.7, color: "#f5a9b8", cam: { pos: [NOOK_BOARD * 0.8, 3.0, 6.8], look: [NOOK_BOARD, 0.6, -4.4] } },
    { id: "words", label: "the word wall", stand: [NOOK_WALL, -2.55], partner: [NOOK_WALL - 1.1, -2.0], face: Math.PI, r: 0.7, color: "#9fd6e8", cam: { pos: [NOOK_WALL * 0.8, 3.0, 6.8], look: [NOOK_WALL, 0.6, -4.4] } },
    // stand 1.4 in front of the easel, along the way it faces
    { id: "roles", label: "the roles board", stand: [NOOK_ROLES[0] + Math.sin(NOOK_ROLES[2]) * 1.4, NOOK_ROLES[1] + Math.cos(NOOK_ROLES[2]) * 1.4], partner: [3.8, 0.35], face: Math.PI + NOOK_ROLES[2], r: 0.7, color: "#f2a97e", cam: { pos: [2.4, 3.2, 4.4], look: [NOOK_ROLES[0], 1.2, NOOK_ROLES[1]] } },
  ],
  prep: [
    { id: "table", label: "the prep table", stand: [PREP_TABLE[0] - 0.6, PREP_TABLE[1] + 1.15], partner: [PREP_TABLE[0] + 0.7, PREP_TABLE[1] + 1.2], face: Math.PI, r: 0.7, color: "#7fcfb5", cam: { pos: [0, 4.6, 7.4], look: [0, -0.4, -1.6] } },
    { id: "shelf", label: "the case shelf", stand: [PREP_SHELF[0], PREP_SHELF[1] + 1.35], partner: [PREP_SHELF[0] - 1.1, PREP_SHELF[1] + 1.8], face: Math.PI, r: 0.7, color: "#f7d774", cam: { pos: [PREP_SHELF[0] * 0.8, 2.8, 4.4], look: [PREP_SHELF[0], 0.1, -3.8] } },
    { id: "court", label: "the Courtroom door", stand: [PREP_DOOR[0], PREP_DOOR[1] + 1.4], partner: [PREP_DOOR[0] + 1.0, PREP_DOOR[1] + 1.9], face: Math.PI, r: 0.6, color: "#f5a9b8", cam: { pos: [PREP_DOOR[0] * 0.8, 2.6, 2.6], look: [PREP_DOOR[0], 1.0, -4.4] } },
  ],
  court: [{ id: "table", label: "the counsel table", stand: [-0.75, 2.15], partner: [0.8, 2.2], face: Math.PI, r: 0.8, color: "#f5a9b8", cam: HIGH }],
  trophy: [
    { id: "case", label: "the trophy case", stand: [TROPHY_CASE, -2.6], partner: [TROPHY_CASE + 1.2, -2.1], face: Math.PI, r: 0.7, color: "#f7c948", cam: { pos: [TROPHY_CASE * 0.85, 2.5, 4.4], look: [TROPHY_CASE, 1.5, -4.0] } },
    { id: "wall", label: "the score wall", stand: [TROPHY_BOARD, -2.6], partner: [TROPHY_BOARD - 1.2, -2.1], face: Math.PI, r: 0.7, color: "#7fcfb5", cam: { pos: [TROPHY_BOARD * 0.85, 2.7, 4.8], look: [TROPHY_BOARD, 2.1, -4.0] } },
    { id: "next", label: "the coach's desk", stand: [TROPHY_DESK[0], -0.55], partner: [TROPHY_DESK[0] - 1.2, -0.1], face: Math.PI, r: 0.7, color: "#f5a9b8", cam: { pos: [0, 3.4, 5.4], look: [0, 0.9, -2.2] } },
  ],
  library: [
    ...LIB_SHELVES.map((b) => ({
      id: b.level,
      label: `the ${b.level === "icdc" ? "ICDC" : b.level === "state" ? "State" : "District"} shelf`,
      stand: [b.x, -2.25] as [number, number],
      partner: [b.x + 1.0, -1.7] as [number, number],
      face: Math.PI,
      r: 0.7,
      color: b.level === "icdc" ? "#f5a9b8" : b.level === "state" ? "#a6dcc8" : "#f7d774",
      cam: { pos: [b.x * 0.85, 2.7, 6.2] as [number, number, number], look: [b.x, 0.15, -3.7] as [number, number, number] },
    })),
    { id: "desk", label: "the librarian's desk", stand: [LIB_DESK[0], 0.6], partner: [LIB_DESK[0] - 1.2, 1.0], face: Math.PI, r: 0.7, color: "#8fb8f5", cam: { pos: [4.0, 3.6, 6.6], look: [5.0, 0.3, -1.2] } },
  ],
};

/* ---------------- what you can't walk through ---------------- */

const BODY = 0.3;
type Box = [number, number, number, number]; // x0, z0, x1, z1
const DESKS: [number, number][] = [-3.9, -1.3, 1.3, 3.9].flatMap((x) => [0.0, 1.8].map((z) => [x, z] as [number, number]));
const WORLD: Record<Variant, { bounds: Box; boxes: Box[] }> = {
  buzz: { bounds: [-7.3, -1.5, 7.3, 5.8], boxes: [[-1.45, 0.85, 1.45, 1.65]] },
  drill: { bounds: [-7.3, -1.5, 7.3, 5.8], boxes: [[-1.1, 0.85, 1.1, 1.4], [-3.3, -2.0, -1.9, -1.0]] },
  nook: { bounds: [-7.3, -3.0, 7.3, 5.8], boxes: [[-0.8, 0.4, 0.8, 2.0], [-6.3, 1.5, -4.9, 2.9], [4.9, 1.7, 6.3, 3.1], [-7.1, -0.5, -5.7, 0.9], [NOOK_ROLES[0] - 0.65, NOOK_ROLES[1] - 0.6, NOOK_ROLES[0] + 0.65, NOOK_ROLES[1] + 0.45]] },
  prep: {
    bounds: [-7.3, -3.0, 7.3, 5.8],
    boxes: [
      [PREP_TABLE[0] - 1.6, PREP_TABLE[1] - 0.8, PREP_TABLE[0] + 1.6, PREP_TABLE[1] + 0.8],
      [PREP_SHELF[0] - 1.25, PREP_SHELF[1] - 0.4, PREP_SHELF[0] + 1.25, PREP_SHELF[1] + 0.4],
    ],
  },
  court: { bounds: [-7.3, -1.5, 7.3, 5.8], boxes: [[-1.7, 0.5, 1.7, 1.6]] },
  library: {
    bounds: [-7.3, -2.9, 7.3, 5.8],
    boxes: [
      ...LIB_SHELVES.map((b) => [b.x - 1.3, -4.2, b.x + 1.3, -3.3] as Box),
      [LIB_DESK[0] - 1.2, LIB_DESK[1] - 0.5, LIB_DESK[0] + 1.2, LIB_DESK[1] + 0.5],
      [-7.2, 2.0, -5.8, 3.2],
      [6.5, 2.4, 7.3, 3.2],
    ],
  },
  trophy: {
    bounds: [-7.3, -3.0, 7.3, 5.8],
    boxes: [
      [TROPHY_CASE - 1.95, -4.5, TROPHY_CASE + 1.95, -3.75],
      [TROPHY_DESK[0] - 1.3, TROPHY_DESK[1] - 0.5, TROPHY_DESK[0] + 1.3, TROPHY_DESK[1] + 0.5],
    ],
  },
  test: { bounds: [-7.3, -2.3, 7.3, 5.8], boxes: [[-1.4, -3.3, 1.4, -2.5], ...DESKS.map(([x, z]) => [x - 0.6, z - 0.4, x + 0.6, z + 0.4] as Box)] },
};

function collide(v: Variant, p: { x: number; z: number }) {
  const [x0, z0, x1, z1] = WORLD[v].bounds;
  p.x = THREE.MathUtils.clamp(p.x, x0, x1);
  p.z = THREE.MathUtils.clamp(p.z, z0, z1);
  for (const [bx0, bz0, bx1, bz1] of [...WORLD[v].boxes, ...(DECOR_BOXES[v] ?? [])]) {
    const cx = THREE.MathUtils.clamp(p.x, bx0, bx1);
    const cz = THREE.MathUtils.clamp(p.z, bz0, bz1);
    const dx = p.x - cx;
    const dz = p.z - cz;
    const d = Math.hypot(dx, dz);
    if (d < BODY) {
      if (d < 1e-4) {
        p.z = bz1 + BODY; // inside the box: pop out toward the door side
      } else {
        p.x = cx + (dx / d) * BODY;
        p.z = cz + (dz / d) * BODY;
      }
    }
  }
}

function lerpAngle(a: number, b: number, k: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

/* ---------------- the Test Hall and Drill Hall sets ---------------- */

function Desk({ x, z, mine }: { x: number; z: number; mine?: string }) {
  return (
    <group position={[x, 0, z]}>
      <P color={mine ? "#fff6e9" : "#e9c49a"} position={[0, 0.74, 0]} line={0.03}>
        <boxGeometry args={[1.15, 0.07, 0.75]} />
      </P>
      {[-0.5, 0.5].map((dx) =>
        [-0.3, 0.3].map((dz) => (
          <P key={`${dx}${dz}`} color="#8f5f40" position={[dx, 0.36, dz]} line={0.015}>
            <boxGeometry args={[0.06, 0.72, 0.06]} />
          </P>
        )),
      )}
      {/* chair behind it */}
      <P color={mine ?? "#c4bdf2"} position={[0, 0.45, 0.62]} line={0.025}>
        <boxGeometry args={[0.5, 0.07, 0.45]} />
      </P>
      <P color={mine ?? "#c4bdf2"} position={[0, 0.78, 0.84]} line={0.025}>
        <boxGeometry args={[0.5, 0.6, 0.06]} />
      </P>
      {mine && (
        <>
          {/* the exam paper and a pencil, waiting */}
          <P color="#ffffff" position={[0, 0.79, 0]} rotation={[0, 0.1, 0]} line={0.012}>
            <boxGeometry args={[0.42, 0.02, 0.56]} />
          </P>
          <P color="#f7c948" position={[0.3, 0.8, 0.05]} rotation={[0, 0.5, Math.PI / 2]} line={0.01}>
            <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
          </P>
        </>
      )}
    </group>
  );
}

function TestSet() {
  return (
    <group>
      <P color="#d9b48c" position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      <P color="#fbeedd" position={[0, 2.6, -5.2]} line={0.05}>
        <boxGeometry args={[16, 5.6, 0.25]} />
      </P>
      {/* chalkboard */}
      <P color="#3e5c50" position={[0, 2.5, -5.0]} line={0.05}>
        <boxGeometry args={[6, 2.2, 0.1]} />
      </P>
      {[0.5, 0.05, -0.4].map((y, i) => (
        <mesh key={y} position={[-1.2 + i * 0.4, 2.5 + y, -4.94]} material={toon("#fff6e9")}>
          <boxGeometry args={[2.6 - i * 0.6, 0.06, 0.01]} />
        </mesh>
      ))}
      {/* proctor's desk */}
      <P color="#b98560" position={[0, 0.5, -2.9]} line={0.04}>
        <boxGeometry args={[2.6, 1.0, 0.7]} />
      </P>
      <P color="#8f5f40" position={[0, 1.03, -2.9]} line={0.03}>
        <boxGeometry args={[2.8, 0.07, 0.85]} />
      </P>
      {DESKS.map(([x, z]) => (
        <Desk key={`${x}${z}`} x={x} z={z} mine={z === 1.8 && x === -1.3 ? "#7fcfb5" : z === 1.8 && x === 1.3 ? "#f7c948" : undefined} />
      ))}
      {[-1, 1].map((s) => (
        <P key={s} color="#f3dcc6" position={[s * 8.1, 1.2, -0.5]} line={0.05}>
          <boxGeometry args={[0.25, 2.4, 12]} />
        </P>
      ))}
    </group>
  );
}

function DrillSet() {
  return (
    <group>
      <P color="#e9c49a" position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      <P color="#fbeedd" position={[0, 2.6, -5.2]} line={0.05}>
        <boxGeometry args={[16, 5.6, 0.25]} />
      </P>
      {[
        ["#f7d774", 0.6],
        ["#e86f5b", 1.05],
      ].map(([c, y]) => (
        <P key={c} color={c as string} position={[0, y as number, -5.04]} line={0.02}>
          <boxGeometry args={[16, 0.3, 0.05]} />
        </P>
      ))}
      {/* big stopwatch on the wall */}
      <group position={[0, 3.4, -5.0]}>
        <P color="#fff6e9" rotation={[Math.PI / 2, 0, 0]} line={0.05}>
          <cylinderGeometry args={[0.9, 0.9, 0.14, 40]} />
        </P>
        <P color="#e86f5b" position={[0, 1.05, 0]} line={0.03}>
          <boxGeometry args={[0.3, 0.25, 0.14]} />
        </P>
        <Hand />
      </group>
      {/* flip chart with the day's drill */}
      <group position={[-2.6, 0, -1.5]} rotation={[0, 0.35, 0]}>
        {[-0.45, 0.45].map((x) => (
          <P key={x} color="#8f5f40" position={[x, 0.9, 0]} rotation={[0.12, 0, 0]} line={0.02}>
            <boxGeometry args={[0.07, 1.8, 0.07]} />
          </P>
        ))}
        <P color="#ffffff" position={[0, 1.35, 0.1]} line={0.03}>
          <boxGeometry args={[1.1, 1.1, 0.04]} />
        </P>
        {[0.25, 0.05, -0.15].map((y) => (
          <mesh key={y} position={[0, 1.35 + y, 0.13]} material={toon("#e86f5b")}>
            <boxGeometry args={[0.7, 0.05, 0.01]} />
          </mesh>
        ))}
      </group>
      {/* training cones */}
      {[-5.5, -4.3, 4.3, 5.5].map((x) => (
        <P key={x} color="#f2a65a" position={[x, 0.25, 3.2]}>
          <coneGeometry args={[0.2, 0.5, 14]} />
        </P>
      ))}
      {/* the drill stand */}
      <group position={[0, 0, 1.1]}>
        <P color="#f7d774" position={[0, 0.5, 0]} line={0.045}>
          <boxGeometry args={[2.0, 1.0, 0.5]} />
        </P>
        <P color="#fff6e9" position={[0, 1.04, 0]} line={0.03}>
          <boxGeometry args={[2.2, 0.08, 0.65]} />
        </P>
      </group>
      {[-1, 1].map((s) => (
        <P key={s} color="#f3dcc6" position={[s * 8.1, 1.2, -0.5]} line={0.05}>
          <boxGeometry args={[0.25, 2.4, 12]} />
        </P>
      ))}
    </group>
  );
}

function Hand() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = -clock.elapsedTime * 2;
  });
  return (
    <mesh ref={ref} position={[0, 0, 0.09]} material={toon(INK)}>
      <boxGeometry args={[0.05, 1.2, 0.02]} />
    </mesh>
  );
}

/** Pulsing floor rings at each spot; hidden while you stand on it. */
function Rings({ variant, walk }: { variant: Variant; walk: React.RefObject<WalkState> }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((m, i) => {
      const spot = SPOTS[variant][i];
      m.visible = walk.current.at !== spot.id;
      const s = 1 + Math.sin(clock.elapsedTime * 3 + i) * 0.08;
      m.scale.set(s, s, 1);
    });
  });
  return (
    <group ref={group}>
      {SPOTS[variant].map((s) => (
        <mesh key={s.id} position={[s.stand[0], 0.03, s.stand[1]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.36, 0.5, 40]} />
          <meshToonMaterial color={s.color} emissive={s.color} emissiveIntensity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------- people, walking and the camera ---------------- */

const NPC: Record<Variant, { pos: [number, number, number]; scale: number; color: string; head: number }> = {
  buzz: { pos: [JUDGE.x, JUDGE.y, JUDGE.z], scale: 1.45, color: "#c4bdf2", head: 2.0 },
  test: { pos: [0, 0, -3.65], scale: 1.3, color: "#9fd6e8", head: 1.85 },
  drill: { pos: [0, 0, -2.6], scale: 1.35, color: "#f7d774", head: 1.9 },
  nook: { pos: [0, 0, -3.4], scale: 1.3, color: "#c4bdf2", head: 1.95 },
  prep: { pos: [PREP_TABLE[0], 0, PREP_TABLE[1] - 1.35], scale: 1.3, color: "#a6dcc8", head: 1.95 },
  court: { pos: [JUDGE.x, JUDGE.y, JUDGE.z], scale: 1.45, color: "#f5a9b8", head: 2.0 },
  trophy: { pos: [TROPHY_DESK[0], 0, TROPHY_DESK[1] - 0.85], scale: 1.3, color: "#ffb27a", head: 1.95 },
  library: { pos: [LIB_DESK[0], 0, LIB_DESK[1] - 0.98], scale: 1.3, color: "#8fb8f5", head: 1.95 },
};

function Cast({
  variant,
  walk,
  onArrive,
  talking,
  reaction,
  color,
  partnerColor,
  bubble,
  buzzAt,
}: {
  variant: Variant;
  walk: React.RefObject<WalkState>;
  onArrive: (id: string) => void;
  talking: boolean;
  reaction: Reaction;
  color: string;
  partnerColor: string;
  bubble: React.RefObject<HTMLDivElement | null>;
  buzzAt: number;
}) {
  const me = useRef<CharacterHandle>(null);
  const partner = useRef<CharacterHandle>(null);
  const npc = useRef<CharacterHandle>(null);
  const phase = useRef(0);
  const moving = useRef(0);
  const pal = useRef({ x: SPAWN[0] + 1.1, z: SPAWN[1] + 0.4, yaw: Math.PI, phase: 0 });
  const trail = useRef<{ x: number; z: number }[]>([{ x: SPAWN[0], z: SPAWN[1] }]);
  const v = useMemo(() => new THREE.Vector3(), []);
  const camGoal = useMemo(() => new THREE.Vector3(), []);
  const lookGoal = useMemo(() => new THREE.Vector3(), []);
  const look = useRef(new THREE.Vector3(0, 1.2, 0));
  const { camera, size } = useThree();
  const N = NPC[variant];

  useFrame(({ clock }, dt0) => {
    const dt = Math.min(dt0, 0.05);
    const t = clock.elapsedTime;
    const s = walk.current;
    const spot = SPOTS[variant].find((p) => p.id === s.at);
    const portrait = size.width / size.height < 0.9;

    /* ---- you ---- */
    let amount = 0;
    if (spot) {
      s.x += (spot.stand[0] - s.x) * (1 - Math.exp(-8 * dt));
      s.z += (spot.stand[1] - s.z) * (1 - Math.exp(-8 * dt));
      s.yaw = lerpAngle(s.yaw, spot.face, 1 - Math.exp(-8 * dt));
      s.target = null;
    } else {
      let dx = s.input.x;
      let dz = -s.input.y;
      if (!dx && !dz && s.target) {
        dx = s.target.x - s.x;
        dz = s.target.z - s.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.12) s.target = null;
        else {
          dx /= d;
          dz /= d;
          if (d < 0.6) {
            dx *= d / 0.6;
            dz *= d / 0.6;
          }
        }
      }
      amount = Math.min(1, Math.hypot(dx, dz));
      if (amount > 0.05) {
        const step = 3.1 * amount * dt;
        s.x += (dx / Math.hypot(dx, dz)) * step;
        s.z += (dz / Math.hypot(dx, dz)) * step;
        s.yaw = lerpAngle(s.yaw, Math.atan2(dx, dz), 1 - Math.exp(-12 * dt));
        phase.current += step / 0.3;
      }
      collide(variant, s);
      // arriving at a spot
      if (!s.armed) {
        const last = SPOTS[variant].find((p) => p.id === s.left);
        if (!last || Math.hypot(s.x - last.stand[0], s.z - last.stand[1]) > last.r + 0.6) s.armed = true;
      }
      for (const p of SPOTS[variant]) {
        const d = Math.hypot(s.x - p.stand[0], s.z - p.stand[1]);
        if (s.armed && d < p.r) {
          s.at = p.id;
          s.left = p.id;
          s.armed = false;
          s.input.x = s.input.y = 0;
          onArrive(p.id);
          break;
        }
      }
    }
    moving.current += (amount - moving.current) * (1 - Math.exp(-10 * dt));
    const hop = buzzAt && performance.now() - buzzAt < 450 ? Math.sin(((performance.now() - buzzAt) / 450) * Math.PI) * 0.22 : 0;
    if (me.current) {
      me.current.root.position.set(s.x, hop, s.z);
      me.current.root.rotation.y = s.yaw;
      me.current.pose(phase.current, moving.current, t);
    }

    /* ---- your partner: shown only when they're really in this room on their own device ---- */
    const last = trail.current[trail.current.length - 1];
    if (Math.hypot(last.x - s.x, last.z - s.z) > 0.15) {
      trail.current.push({ x: s.x, z: s.z });
      if (trail.current.length > 30) trail.current.shift();
    }
    const pp = pal.current;
    // on a team, your real partner walks here when they're in this room (and the stand-in steps out when they're not)
    publishPose(variant, s.x, s.z, s.yaw, moving.current);
    const real = partnerIn(variant);
    const goal = spot ? { x: spot.partner[0], z: spot.partner[1] } : trail.current[Math.max(0, trail.current.length - 7)];
    const gx = goal.x - pp.x;
    const gz = goal.z - pp.z;
    const gd = Math.hypot(gx, gz);
    const toMe = Math.hypot(s.x - pp.x, s.z - pp.z);
    let pm = gd > 0.2 && (spot || toMe > 1.1) ? Math.min(1, gd / 1.0) : 0;
    const here = !!real && real !== "away";
    if (real && real !== "away") {
      if (partner.current && !partner.current.root.visible) {
        // they just walked in: appear where they are, don't slide in from somewhere else
        pp.x = real.x;
        pp.z = real.z;
        pp.yaw = real.yaw;
      }
      const k = 1 - Math.exp(-12 * dt);
      const dx = real.x - pp.x;
      const dz = real.z - pp.z;
      pp.x += dx * k;
      pp.z += dz * k;
      pp.yaw = lerpAngle(pp.yaw, real.yaw, k);
      pm = Math.max(real.moving, Math.min(1, Math.hypot(dx, dz) * 2));
      pp.phase += (3.2 * pm * dt) / 0.28;
    } else if (pm > 0) {
      const step = 3.2 * pm * dt;
      pp.x += (gx / gd) * step;
      pp.z += (gz / gd) * step;
      pp.yaw = lerpAngle(pp.yaw, Math.atan2(gx, gz), 1 - Math.exp(-10 * dt));
      pp.phase += step / 0.28;
      collide(variant, pp);
    } else {
      pp.yaw = lerpAngle(pp.yaw, spot ? spot.face : Math.atan2(s.x - pp.x, s.z - pp.z), 1 - Math.exp(-4 * dt));
    }
    if (partner.current) {
      partner.current.root.visible = here;
      partner.current.root.position.set(pp.x, 0, pp.z);
      partner.current.root.rotation.y = pp.yaw;
      partner.current.pose(pp.phase, pm, t + 1.3);
    }

    /* ---- the judge / proctor / coach: faces you, talks, reacts ---- */
    const n = npc.current;
    if (n) {
      n.root.position.set(...N.pos);
      n.root.rotation.set(0, THREE.MathUtils.clamp(Math.atan2(s.x - N.pos[0], s.z - N.pos[2]), -0.7, 0.7), 0);
      n.pose(talking ? t * 9 : 0, talking ? 0.12 : 0, t);
      const since = reaction ? (performance.now() - reaction.at) / 1000 : 99;
      if (reaction?.kind === "yes" && since < 0.9) n.root.position.y += Math.abs(Math.sin(since * Math.PI * 2.2)) * 0.25;
      if (reaction?.kind === "no" && since < 0.9) n.root.rotation.y += Math.sin(since * 22) * 0.35 * (1 - since / 0.9);
    }

    /* ---- camera: follow you around, then frame the spot ---- */
    if (spot) {
      const c = spot.cam;
      camGoal.set(c.pos[0], c.pos[1] + (portrait ? 1.2 : 0), c.pos[2] + (portrait ? 3.2 : 0));
      lookGoal.set(...c.look);
    } else {
      const wide = variant === "library" || variant === "nook" || variant === "prep" || variant === "trophy" ? 1 : 0; // the library is wider: pull back so you see the shelves and the desk
      camGoal.set(s.x * (wide ? 0.35 : 0.6), (portrait ? 6.4 : 4.4) + wide * 0.8, s.z + (portrait ? 9.5 : 6.6) + wide * 2.4);
      lookGoal.set(s.x * 0.6, 1.0, s.z - 2.6);
    }
    camera.position.lerp(camGoal, 1 - Math.exp(-3 * dt));
    look.current.lerp(lookGoal, 1 - Math.exp(-3 * dt));
    camera.lookAt(look.current);

    /* ---- pin the speech bubble over the NPC's head ---- */
    const el = bubble.current;
    if (el) {
      v.set(N.pos[0], N.pos[1] + N.head, N.pos[2]).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      const half = Math.min(el.offsetWidth / 2, size.width / 2) + 8;
      el.style.transform = `translate(${THREE.MathUtils.clamp(x, half, size.width - half)}px, ${Math.max(y, 150)}px) translate(-50%, -100%)`;
      // first frame is positioned: reveal it (hidden until now so it never flashes at 0,0)
      el.style.opacity = "1";
    }
  });

  return (
    <>
      <Character ref={npc} color={N.color} scale={N.scale} briefcase={false}>
        <Glasses />
        {(variant === "buzz" || variant === "test" || variant === "court" || variant === "library") && <BowTie />}
        {variant === "drill" && (
          // coach's whistle
          <mesh position={[0.08, 0.18, 0.32]} material={toon("#c0c6cf")}>
            <boxGeometry args={[0.1, 0.05, 0.05]} />
          </mesh>
        )}
      </Character>
      <Character ref={me} color={color} />
      <Character ref={partner} color={partnerColor} scale={0.95} />
    </>
  );
}

/** Tap the floor to walk there. */
function Floor({ walk }: { walk: React.RefObject<WalkState> }) {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.01, 0]}
      onClick={(e) => {
        if (walk.current.at) return;
        e.stopPropagation();
        walk.current.target = { x: e.point.x, z: e.point.z };
      }}
    >
      <planeGeometry args={[16, 13]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

export interface RoomStageProps {
  variant: Variant;
  walk: React.RefObject<WalkState>;
  onArrive: (id: string) => void;
  talking: boolean;
  reaction: Reaction;
  buzzAt: number;
  color: string;
  partnerColor: string;
  bubble: React.RefObject<HTMLDivElement | null>;
}

export default function RoomStage({ variant, walk, ...rest }: RoomStageProps) {
  return (
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} camera={{ fov: 38, near: 0.1, far: 80, position: [0, 4.4, 11.6] }}>
      <hemisphereLight args={["#fff4e4", "#b6a6d9", 1.35]} />
      <directionalLight
        position={[5, 10, 7]}
        intensity={2.0}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      {variant === "buzz" && (
        <>
          <Room variant="buzz" />
          <Bench variant="buzz" />
          <TeamSpot variant="buzz" buzzAt={rest.buzzAt} />
        </>
      )}
      {variant === "test" && <TestSet />}
      {variant === "drill" && <DrillSet />}
      {variant === "library" && <LibrarySet />}
      {variant === "nook" && <NookSet />}
      {variant === "trophy" && <TrophySet />}
      {variant === "prep" && <PrepSet />}
      {variant === "court" && (
        <>
          <Room variant="court" />
          <Bench variant="court" />
          <TeamSpot variant="court" buzzAt={0} />
        </>
      )}
      <RoomDecor variant={variant} />
      <Floor walk={walk} />
      <Rings variant={variant} walk={walk} />
      <Cast variant={variant} walk={walk} {...rest} />
    </Canvas>
  );
}
