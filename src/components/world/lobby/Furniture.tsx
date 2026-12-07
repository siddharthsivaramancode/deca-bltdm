"use client";

import { P } from "../P";
import { toon } from "../toon";
import * as THREE from "three";
import { Plant, RB, type Stage } from "./kit";
import { Bench, FRONT_OBSTACLES, FrontHall } from "./FrontHall";
import { Label } from "./Label";

const PI = Math.PI;
const VASE = [[0.09, 0], [0.12, 0.1], [0.05, 0.22], [0.06, 0.3]].map(([x, y]) => new THREE.Vector2(x, y));

/** Lounge: sofa, two poufs, coffee table with a mug and a magazine. Faces the front. */
function Lounge({ x }: { x: number }) {
  return (
    <group position={[x, 0, 2.4]}>
      <RB size={[3.0, 0.02, 2.2]} r={0.01} color="#c4bdf2" position={[0, 0.02, 0.6]} line={0.02} />
      <group position={[0, 0, 0]}>
        <RB size={[2.0, 0.42, 0.9]} r={0.12} color="#e86f5b" position={[0, 0.3, 0]} />
        <RB size={[2.0, 0.6, 0.22]} r={0.1} color="#d95f4b" position={[0, 0.7, -0.35]} />
        {[-1, 1].map((s) => (
          <RB key={s} size={[0.22, 0.62, 0.9]} r={0.1} color="#d95f4b" position={[s * 0.9, 0.5, 0]} />
        ))}
        {[-0.38, 0.38].map((dx) => (
          <RB key={dx} size={[0.7, 0.16, 0.66]} r={0.07} color="#f08a78" position={[dx, 0.59, 0.05]} line={0.02} />
        ))}
        <RB size={[0.34, 0.34, 0.1]} r={0.06} color="#f7d774" position={[0.55, 0.78, -0.14]} rotation={[0.2, 0, 0.3]} line={0.02} />
        {[-0.85, 0.85].map((dx) => (
          <mesh key={dx} position={[dx, 0.05, 0.3]} material={toon("#8f5f40")}>
            <cylinderGeometry args={[0.05, 0.04, 0.1, 8]} />
          </mesh>
        ))}
      </group>
      <group position={[0, 0, 1.1]}>
        <RB size={[0.9, 0.06, 0.5]} r={0.03} color="#e9c49a" position={[0, 0.38, 0]} line={0.025} />
        {[[-0.35, -0.16], [0.35, -0.16], [-0.35, 0.16], [0.35, 0.16]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.18, lz]} material={toon("#8f5f40")}>
            <cylinderGeometry args={[0.035, 0.03, 0.36, 8]} />
          </mesh>
        ))}
        <P color="#fff6e9" position={[-0.2, 0.46, 0]} line={0.015}>
          <cylinderGeometry args={[0.07, 0.06, 0.1, 12]} />
        </P>
        <RB size={[0.26, 0.015, 0.34]} r={0.005} color="#9fd6e8" position={[0.2, 0.42, 0]} rotation={[0, 0.3, 0]} line={0.01} />
      </group>
      {[-1.55, 1.55].map((dx, i) => (
        <group key={dx} position={[dx, 0, 0.55]}>
          <P color={i ? "#7fcfb5" : "#f7d774"} position={[0, 0.22, 0]} line={0.03}>
            <cylinderGeometry args={[0.28, 0.3, 0.42, 18]} />
          </P>
        </group>
      ))}
    </group>
  );
}

/** Reception desk: the focal point of the hall. */
function Desk({ x, stage }: { x: number; stage: Stage }) {
  const trim = stage === "icdc" ? "#f7c948" : "#c99a74";
  const body = stage === "district" ? "#e9c49a" : stage === "state" ? "#8fb8f5" : "#2f4c8a";
  return (
    <group position={[x, 0, 3.5]}>
      <RB size={[3.0, 0.02, 1.5]} r={0.01} color="#9fd6e8" position={[0, 0.02, 0.1]} line={0.02} />
      <RB size={[2.8, 1.0, 0.8]} r={0.1} color={body} position={[0, 0.5, 0]} />
      {[-0.9, 0, 0.9].map((dx) => (
        <RB key={dx} size={[0.7, 0.62, 0.04]} r={0.03} color="#fff6e9" position={[dx, 0.5, 0.41]} line={0.015} />
      ))}
      <RB size={[3.0, 0.1, 0.95]} r={0.04} color={trim} position={[0, 1.05, 0.02]} line={0.03} />
      <RB size={[2.9, 0.07, 0.1]} r={0.02} color={trim} position={[0, 0.1, 0.43]} line={0} />
      {/* things on the desk */}
      <P color="#fff6e9" position={[-0.9, 1.19, 0.05]} line={0.02}>
        <cylinderGeometry args={[0.16, 0.2, 0.14, 16]} />
      </P>
      <mesh position={[-0.9, 1.29, 0.05]} material={toon("#f7c948")}>
        <sphereGeometry args={[0.07, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <RB size={[0.7, 0.04, 0.5]} r={0.01} color="#fff6e9" position={[0.1, 1.12, 0.1]} rotation={[0, 0.12, 0]} line={0.01} />
      <RB size={[0.55, 0.04, 0.4]} r={0.01} color="#f5a9b8" position={[0.18, 1.16, 0.08]} rotation={[0, -0.2, 0]} line={0.01} />
      <RB size={[0.5, 0.36, 0.05]} r={0.03} color="#2b2540" position={[0.95, 1.4, -0.15]} rotation={[0, -0.25, 0]} line={0.02} />
      <mesh position={[0.95, 1.4, -0.115]} rotation={[0, -0.25, 0]} material={toon("#bfe3ff", "#9fd0ff")}>
        <planeGeometry args={[0.42, 0.28]} />
      </mesh>
      <group position={[1.2, 1.1, 0.2]} scale={0.5}>
        <Plant pot="#f2a65a" />
      </group>
      {/* check-in: name badge tray, badges and a tent sign */}
      <RB size={[0.55, 0.04, 0.22]} r={0.015} color="#2f4c8a" position={[-0.45, 1.13, 0.28]} line={0.02} />
      {["#e86f5b", "#f7d774", "#7fcfb5", "#f5a9b8", "#8fb8f5"].map((c, i) => (
        <RB key={c} size={[0.08, 0.11, 0.012]} r={0.005} color={c} position={[-0.65 + i * 0.1, 1.2, 0.3]} rotation={[-0.25, 0, 0]} line={0.01} />
      ))}
      {[0.05, 0.4].map((dx) => (
        <mesh key={dx} position={[dx - 0.15, 1.13, 0.25]} rotation={[PI / 2, 0, 0]} material={toon("#e86f5b")}>
          <torusGeometry args={[0.04, 0.008, 6, 12]} />
        </mesh>
      ))}
      <group position={[0.95, 1.2, 0.3]} rotation={[0, -0.12, 0]}>
        <RB size={[0.46, 0.17, 0.03]} r={0.015} color="#fff6e9" rotation={[-0.15, 0, 0]} line={0.02} />
        <Label w={0.4} h={0.12} position={[0, 0, 0.022]} rotation={[-0.15, 0, 0]} lines={[{ t: "CHECK-IN", size: 0.7, color: "#e86f5b" }]} />
      </group>
      {/* little info sign on the front */}
      <group position={[1.45, 0, 0.8]}>
        <RB size={[0.04, 0.5, 0.04]} r={0.01} color="#8f5f40" position={[0, 0.25, 0]} line={0} />
        <RB size={[0.5, 0.5, 0.06]} r={0.1} color="#fff6e9" position={[0, 0.75, 0]} line={0.03} />
        <mesh position={[0, 0.88, 0.04]} material={toon("#3a82a8")}>
          <circleGeometry args={[0.06, 12]} />
        </mesh>
        <mesh position={[0, 0.7, 0.04]} material={toon("#3a82a8")}>
          <planeGeometry args={[0.07, 0.2]} />
        </mesh>
      </group>
    </group>
  );
}

function WaterCooler() {
  return (
    <group position={[12.2, 0, -0.6]}>
      <RB size={[0.6, 1.1, 0.6]} r={0.08} color="#fff6e9" position={[0, 0.55, 0]} />
      <RB size={[0.44, 0.08, 0.04]} r={0.02} color="#8fb8f5" position={[0, 0.85, 0.31]} line={0} />
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.6, 18]} />
        <meshToonMaterial color="#8fb8f5" transparent opacity={0.75} />
      </mesh>
      <P color="#8fb8f5" position={[0, 1.78, 0]} line={0.02}>
        <sphereGeometry args={[0.1, 10, 8]} />
      </P>
    </group>
  );
}

/** Centre gap on the back wall: today's case board, a console table, a vase. */
function CenterWall({ stage }: { stage: Stage }) {
  return (
    <group>
      <group position={[0, 2.2, -4.92]} scale={0.72}>
        <RB size={[1.8, 1.2, 0.08]} r={0.04} color="#c99a74" line={0.04} />
        <RB size={[1.64, 1.04, 0.04]} r={0.02} color="#e9c49a" position={[0, 0, 0.03]} line={0} />
        {[["#fff6e9", -0.45, 0.15, -0.08], ["#f7d774", 0.35, 0.2, 0.1], ["#f5a9b8", 0.1, -0.25, -0.05], ["#9fd6e8", -0.55, -0.3, 0.06]].map(([c, x, y, r], i) => (
          <P key={i} color={c as string} position={[x as number, y as number, 0.07]} rotation={[0, 0, r as number]} line={0.015}>
            <boxGeometry args={[0.5, 0.38, 0.02]} />
          </P>
        ))}
        {[[-0.45, 0.33], [0.35, 0.38], [0.1, -0.07]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.1]} material={toon("#e86f5b")}>
            <sphereGeometry args={[0.03, 8, 8]} />
          </mesh>
        ))}
      </group>
      {stage === "icdc" ? (
        <group position={[0, 3.4, -4.93]}>
          <RB size={[1.5, 0.7, 0.08]} r={0.04} color="#f7c948" line={0.03} />
          <mesh position={[0, 0, 0.05]} material={toon("#25324f", "#4aa0e0")}>
            <planeGeometry args={[1.36, 0.56]} />
          </mesh>
          {[-0.5, -0.25, 0, 0.25, 0.5].map((x, i) => (
            <mesh key={x} position={[x, -0.2 + (i % 3) * 0.1, 0.06]} material={toon(i % 2 ? "#f7d774" : "#fff6e9", i % 2 ? "#f7d774" : undefined)}>
              <planeGeometry args={[0.16, 0.2 + (i % 3) * 0.2]} />
            </mesh>
          ))}
        </group>
      ) : (
        <group position={[0, 3.35, -4.93]} scale={0.7}>
          <P color="#fff6e9" rotation={[Math.PI / 2, 0, 0]} line={0.04}>
            <cylinderGeometry args={[0.45, 0.45, 0.1, 32]} />
          </P>
          <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={toon("#f7c948")}>
            <torusGeometry args={[0.4, 0.025, 6, 32]} />
          </mesh>
          <mesh position={[0, 0.12, 0.07]} material={toon("#2b2540")}>
            <boxGeometry args={[0.03, 0.26, 0.01]} />
          </mesh>
          <mesh position={[0.1, 0, 0.07]} rotation={[0, 0, 1.2]} material={toon("#2b2540")}>
            <boxGeometry args={[0.03, 0.2, 0.01]} />
          </mesh>
        </group>
      )}
      {/* console table */}
      <group position={[0, 0, -4.62]}>
        <RB size={[1.1, 0.07, 0.4]} r={0.03} color="#c99a74" position={[0, 0.78, 0]} line={0.025} />
        {[[-0.48, -0.15], [0.48, -0.15], [-0.48, 0.15], [0.48, 0.15]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.38, lz]} material={toon("#8f5f40")}>
            <cylinderGeometry args={[0.035, 0.025, 0.76, 8]} />
          </mesh>
        ))}
        <RB size={[1.0, 0.05, 0.34]} r={0.02} color="#e9c49a" position={[0, 0.3, 0]} line={0.015} />
        <P color="#9fd6e8" position={[-0.25, 0.97, 0]} line={0.02}>
          <latheGeometry args={[VASE, 14]} />
        </P>
        <mesh position={[-0.25, 1.22, 0]} material={toon("#f5a9b8")}>
          <icosahedronGeometry args={[0.1, 1]} />
        </mesh>
        <RB size={[0.3, 0.06, 0.22]} r={0.01} color="#e86f5b" position={[0.25, 0.85, 0]} line={0.015} />
        <RB size={[0.26, 0.05, 0.2]} r={0.01} color="#7fcfb5" position={[0.25, 0.9, 0]} rotation={[0, 0.2, 0]} line={0.015} />
      </group>
    </group>
  );
}

/** Plants and small floor pieces in the gaps between doors. */
function GapPieces() {
  return (
    <group>
      {[-9.9, 9.9].map((x, i) => (
        <group key={x} position={[x, 0, -4.4]}>
          <Plant kind="palm" pot={i ? "#f2a65a" : "#c4bdf2"} s={1.05} />
        </group>
      ))}
      {[-6.6, 6.6].map((x, i) => (
        <group key={x} position={[x, 0, -4.45]}>
          <Plant kind="bush" pot={i % 2 ? "#f2a65a" : "#c4bdf2"} />
        </group>
      ))}
    </group>
  );
}

export function Furniture({ stage }: { stage: Stage }) {
  return (
    <group>
      {[-11.4, 11.4].map((x) => (
        <Bench key={x} x={x} z={2.6} ry={x < 0 ? PI / 2 : -PI / 2} />
      ))}
      <Lounge x={-8.5} />
      <Desk x={8.6} stage={stage} />
      <WaterCooler />
      <CenterWall stage={stage} />
      <GapPieces />
      <FrontHall />
    </group>
  );
}

/** Solid circles (x, z, radius) to walk around. Same for every stage except the extras. */
export const BASE_OBSTACLES = [
  { x: -11.4, z: 2.6, r: 1.0 },
  { x: 11.4, z: 2.6, r: 1.0 },
  { x: -6.6, z: -4.45, r: 0.75 },
  { x: 6.6, z: -4.45, r: 0.75 },
  { x: -9.9, z: -4.4, r: 0.7 },
  { x: 9.9, z: -4.4, r: 0.7 },
  { x: -3.3, z: -4.6, r: 0.6 },
  { x: 3.3, z: -4.6, r: 0.6 },
  { x: 0, z: -4.6, r: 0.55 },
  { x: 12.2, z: -0.6, r: 0.75 },
  // lounge
  { x: -9.3, z: 2.4, r: 0.75 },
  { x: -7.7, z: 2.4, r: 0.75 },
  { x: -8.5, z: 3.5, r: 0.4 },
  { x: -10.05, z: 2.95, r: 0.35 },
  { x: -6.95, z: 2.95, r: 0.35 },
  // reception desk
  { x: 7.4, z: 3.5, r: 0.7 },
  { x: 8.6, z: 3.5, r: 0.7 },
  { x: 9.8, z: 3.5, r: 0.7 },
  // front half: lounge, cabinets, kiosk, benches, plants
  ...FRONT_OBSTACLES,
];
