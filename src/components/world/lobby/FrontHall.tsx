"use client";

import { P } from "../P";
import { toon } from "../toon";
import { useView } from "../view";
import { ROOMS } from "@/lib/rooms";
import { Art, Inst, Pendant, Plant, RB, type Item, type V3 } from "./kit";
import { Label } from "./Label";

const WOOD = "#8f5f40";
const PI = Math.PI;

/** Solid circles for everything in this file. */
export const FRONT_OBSTACLES = [
  // window benches
  { x: -8.4, z: 4.6, r: 0.55 },
  { x: -7.2, z: 4.6, r: 0.55 },
  { x: 7.2, z: 4.6, r: 0.55 },
  { x: 8.4, z: 4.6, r: 0.55 },
  // trophy cabinet + brochure cabinet
  { x: -11.4, z: 4.6, r: 0.55 },
  { x: -10.6, z: 4.6, r: 0.55 },
  { x: 10.9, z: 4.6, r: 0.55 },
  { x: 11.7, z: 4.6, r: 0.55 },
  // corner plants
  { x: -12.2, z: 4.4, r: 0.4 },
  { x: 12.2, z: 4.4, r: 0.4 },
  { x: -12.3, z: 1.2, r: 0.4 },
  { x: 12.3, z: 1.2, r: 0.4 },
  // vending, water, coats, umbrellas, kiosk
  { x: -3.7, z: 4.5, r: 0.55 },
  { x: -2.6, z: 4.65, r: 0.35 },
  { x: -1.3, z: 4.7, r: 0.3 },
  { x: 1.3, z: 4.7, r: 0.28 },
  { x: 2.8, z: 4.45, r: 0.4 },
  // right lounge
  { x: 4.35, z: 2.5, r: 0.7 },
  { x: 5.45, z: 2.5, r: 0.7 },
  { x: 3.7, z: 3.25, r: 0.45 },
  { x: 6.1, z: 3.25, r: 0.45 },
  { x: 4.9, z: 3.6, r: 0.42 },
  { x: 6.7, z: 2.2, r: 0.25 },
  // left floor lamp
  { x: -6.5, z: 2.0, r: 0.25 },
];

/* ---------------- small pieces ---------------- */

function Lamp({ shade = "#fff6e9" }: { shade?: string }) {
  return (
    <group>
      <P color="#2b2540" position={[0, 0.03, 0]} line={0.02}>
        <cylinderGeometry args={[0.16, 0.18, 0.06, 14]} />
      </P>
      <mesh position={[0, 0.8, 0]} material={toon("#2b2540")}>
        <cylinderGeometry args={[0.018, 0.018, 1.6, 6]} />
      </mesh>
      <P color={shade} position={[0, 1.65, 0]} line={0.025}>
        <cylinderGeometry args={[0.16, 0.26, 0.34, 16, 1, true]} />
      </P>
      <mesh position={[0, 1.62, 0]} material={toon("#fff3c4", "#ffd978")}>
        <sphereGeometry args={[0.09, 10, 8]} />
      </mesh>
    </group>
  );
}

function Clock({ r = 0.32 }: { r?: number }) {
  return (
    <group>
      <P color="#e86f5b" rotation={[PI / 2, 0, 0]} line={0.03}>
        <cylinderGeometry args={[r, r, 0.08, 28]} />
      </P>
      <mesh position={[0, 0, 0.045]} material={toon("#fff6e9")}>
        <circleGeometry args={[r * 0.84, 28]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.sin((i * PI) / 2) * r * 0.68, Math.cos((i * PI) / 2) * r * 0.68, 0.05]} material={toon("#2b2540")}>
          <circleGeometry args={[0.025, 8]} />
        </mesh>
      ))}
      <mesh position={[0, r * 0.2, 0.055]} material={toon("#2b2540")}>
        <boxGeometry args={[0.03, r * 0.6, 0.008]} />
      </mesh>
      <mesh position={[r * 0.17, 0, 0.06]} rotation={[0, 0, 1.2]} material={toon("#2b2540")}>
        <boxGeometry args={[0.03, r * 0.5, 0.008]} />
      </mesh>
    </group>
  );
}

function Trophy({ s = 1, metal = "#f7c948" }: { s?: number; metal?: string }) {
  return (
    <group scale={s}>
      <RB size={[0.2, 0.06, 0.2]} r={0.02} color="#8f5f40" position={[0, 0.03, 0]} line={0.015} />
      <mesh position={[0, 0.12, 0]} material={toon(metal)}>
        <cylinderGeometry args={[0.025, 0.04, 0.12, 8]} />
      </mesh>
      <P color={metal} position={[0, 0.27, 0]} line={0.02}>
        <cylinderGeometry args={[0.1, 0.045, 0.2, 12]} />
      </P>
      {[-1, 1].map((d) => (
        <mesh key={d} position={[d * 0.11, 0.28, 0]} rotation={[PI / 2, 0, 0]} material={toon(metal)}>
          <torusGeometry args={[0.04, 0.012, 6, 10]} />
        </mesh>
      ))}
    </group>
  );
}

export function Bench({ x, z, ry, len = 1.9 }: { x: number; z: number; ry: number; len?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <RB size={[len, 0.14, 0.6]} r={0.06} color="#a6dcc8" position={[0, 0.52, 0]} />
      <RB size={[len, 0.5, 0.12]} r={0.06} color="#8fcab4" position={[0, 0.8, -0.26]} line={0.025} />
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.1, 0.46, 0.5]} r={0.04} color="#4f8f86" position={[s * (len / 2 - 0.1), 0.23, 0]} line={0.02} />
      ))}
      <RB size={[0.5, 0.1, 0.4]} r={0.05} color="#f5a9b8" position={[-len * 0.26, 0.64, 0]} rotation={[0, 0.15, 0]} line={0.02} />
      <RB size={[0.5, 0.1, 0.4]} r={0.05} color="#f7d774" position={[len * 0.26, 0.64, 0]} rotation={[0, -0.15, 0]} line={0.02} />
    </group>
  );
}

/* ---------------- right lounge ---------------- */

function Armchair({ color, dark }: { color: string; dark: string }) {
  return (
    <group>
      <RB size={[0.8, 0.4, 0.8]} r={0.12} color={color} position={[0, 0.28, 0]} />
      <RB size={[0.8, 0.55, 0.2]} r={0.1} color={dark} position={[0, 0.65, -0.3]} />
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.16, 0.5, 0.8]} r={0.07} color={dark} position={[s * 0.36, 0.5, 0]} line={0.025} />
      ))}
      <RB size={[0.5, 0.14, 0.5]} r={0.06} color="#fff6e9" position={[0, 0.54, 0.05]} line={0.02} />
    </group>
  );
}

function RightLounge() {
  return (
    <group position={[4.9, 0, 2.5]}>
      <RB size={[3.3, 0.02, 2.5]} r={0.01} color="#a6dcc8" position={[0, 0.02, 0.7]} line={0.02} />
      <RB size={[2.9, 0.012, 2.1]} r={0.005} color="#fff6e9" position={[0, 0.034, 0.7]} line={0} />
      <group>
        <RB size={[2.0, 0.42, 0.9]} r={0.12} color="#7fcfb5" position={[0, 0.3, 0]} />
        <RB size={[2.0, 0.6, 0.22]} r={0.1} color="#5fb89b" position={[0, 0.7, -0.35]} />
        {[-1, 1].map((s) => (
          <RB key={s} size={[0.22, 0.62, 0.9]} r={0.1} color="#5fb89b" position={[s * 0.9, 0.5, 0]} />
        ))}
        {[-0.38, 0.38].map((dx) => (
          <RB key={dx} size={[0.7, 0.16, 0.66]} r={0.07} color="#a6dcc8" position={[dx, 0.59, 0.05]} line={0.02} />
        ))}
        <RB size={[0.34, 0.34, 0.1]} r={0.06} color="#f5a9b8" position={[-0.55, 0.78, -0.14]} rotation={[0.2, 0, -0.3]} line={0.02} />
      </group>
      <group position={[-1.2, 0, 0.75]} rotation={[0, 0.55, 0]}>
        <Armchair color="#f7d774" dark="#e8c14f" />
      </group>
      <group position={[1.2, 0, 0.75]} rotation={[0, -0.55, 0]}>
        <Armchair color="#f5a9b8" dark="#e98aa0" />
      </group>
      {/* round coffee table */}
      <group position={[0, 0, 1.1]}>
        <P color="#e9c49a" position={[0, 0.38, 0]} line={0.025}>
          <cylinderGeometry args={[0.4, 0.4, 0.05, 20]} />
        </P>
        <mesh position={[0, 0.19, 0]} material={toon(WOOD)}>
          <cylinderGeometry args={[0.05, 0.08, 0.38, 8]} />
        </mesh>
        <RB size={[0.3, 0.03, 0.2]} r={0.01} color="#e86f5b" position={[-0.1, 0.42, 0.05]} rotation={[0, 0.4, 0]} line={0.01} />
        <RB size={[0.28, 0.03, 0.2]} r={0.01} color="#8fb8f5" position={[-0.08, 0.45, 0.04]} rotation={[0, 0.1, 0]} line={0.01} />
        <P color="#fff6e9" position={[0.17, 0.46, -0.05]} line={0.015}>
          <cylinderGeometry args={[0.06, 0.05, 0.09, 12]} />
        </P>
      </group>
      <group position={[1.8, 0, -0.3]}>
        <Lamp shade="#f5a9b8" />
      </group>
    </group>
  );
}

/* ---------------- front-wall furniture ---------------- */

const SNACK_COLORS = ["#e86f5b", "#f7d774", "#7fcfb5", "#8fb8f5", "#f5a9b8", "#c4bdf2"];
const SNACKS: Item[] = [0.62, 0.9, 1.18, 1.46].flatMap((y, r) => [0, 1, 2, 3].map((i) => ({ p: [-0.36 + i * 0.15, y + 0.07, 0.34] as V3, c: SNACK_COLORS[(r * 2 + i) % SNACK_COLORS.length] })));
const SHELVES_V: Item[] = [0.55, 0.83, 1.11, 1.39].map((y) => ({ p: [-0.12, y, 0.3] as V3 }));

function VendingMachine() {
  return (
    <group>
      <RB size={[0.95, 1.9, 0.8]} r={0.07} color="#e86f5b" position={[0, 0.95, 0]} />
      <RB size={[0.64, 1.3, 0.05]} r={0.02} color="#25324f" position={[-0.12, 1.08, 0.4]} line={0.02} />
      <Inst items={SHELVES_V} color="#fff6e9" shadow={false}>
        <boxGeometry args={[0.6, 0.02, 0.3]} />
      </Inst>
      <Inst items={SNACKS} shadow={false}>
        <boxGeometry args={[0.11, 0.14, 0.08]} />
      </Inst>
      <RB size={[0.2, 0.7, 0.04]} r={0.02} color="#fff6e9" position={[0.33, 1.2, 0.41]} line={0.02} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.33, 1.4 - i * 0.12, 0.435]} material={toon(i === 0 ? "#7fcfb5" : "#2b2540")}>
          <boxGeometry args={[0.12, 0.06, 0.02]} />
        </mesh>
      ))}
      <RB size={[0.6, 0.2, 0.05]} r={0.03} color="#25324f" position={[-0.12, 0.3, 0.4]} line={0.02} />
      <RB size={[0.95, 0.16, 0.82]} r={0.05} color="#c95643" position={[0, 1.94, 0]} line={0.025} />
      <mesh position={[0, 1.94, 0.415]} material={toon("#fff3c4", "#ffd978")}>
        <planeGeometry args={[0.7, 0.08]} />
      </mesh>
    </group>
  );
}

function WaterStation() {
  return (
    <group>
      <RB size={[0.55, 0.85, 0.45]} r={0.07} color="#fff6e9" position={[0, 0.43, 0]} />
      <RB size={[0.4, 0.07, 0.04]} r={0.02} color="#8fb8f5" position={[0, 0.7, 0.23]} line={0} />
      <RB size={[0.3, 0.04, 0.04]} r={0.015} color="#e86f5b" position={[0, 0.55, 0.23]} line={0} />
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.5, 16]} />
        <meshToonMaterial color="#8fb8f5" transparent opacity={0.72} />
      </mesh>
      <P color="#8fb8f5" position={[0, 1.5, 0]} line={0.02}>
        <sphereGeometry args={[0.09, 10, 8]} />
      </P>
      {[-0.12, 0, 0.12].map((dx, i) => (
        <mesh key={i} position={[dx, 0.9, 0.05]} material={toon("#fff6e9")}>
          <cylinderGeometry args={[0.04, 0.03, 0.09, 8]} />
        </mesh>
      ))}
    </group>
  );
}

function CoatRack() {
  return (
    <group>
      <P color="#2b2540" position={[0, 0.03, 0]} line={0.02}>
        <cylinderGeometry args={[0.28, 0.3, 0.06, 16]} />
      </P>
      <mesh position={[0, 0.9, 0]} material={toon(WOOD)}>
        <cylinderGeometry args={[0.028, 0.035, 1.8, 8]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos((i * PI) / 2 + 0.4) * 0.1, 1.72, Math.sin((i * PI) / 2 + 0.4) * 0.1]} rotation={[0, -((i * PI) / 2 + 0.4), 0.9]} material={toon("#c99a74")}>
          <cylinderGeometry args={[0.02, 0.02, 0.22, 6]} />
        </mesh>
      ))}
      <RB size={[0.4, 0.75, 0.1]} r={0.05} color="#e86f5b" position={[0.18, 1.25, 0.04]} rotation={[0, 0.3, 0.05]} line={0.02} />
      <RB size={[0.36, 0.6, 0.1]} r={0.05} color="#8fb8f5" position={[-0.18, 1.3, -0.04]} rotation={[0, -0.3, -0.05]} line={0.02} />
      <P color="#f7d774" position={[0, 1.88, 0]} line={0.02}>
        <sphereGeometry args={[0.1, 10, 8, 0, PI * 2, 0, PI / 2]} />
      </P>
    </group>
  );
}

function UmbrellaStand() {
  return (
    <group>
      <P color="#7fcfb5" position={[0, 0.25, 0]} line={0.03}>
        <cylinderGeometry args={[0.2, 0.17, 0.5, 14]} />
      </P>
      {[["#e86f5b", -0.07, 0.1], ["#8fb8f5", 0.06, -0.2], ["#f7d774", 0.02, 0.28]].map(([c, dx, tilt], i) => (
        <group key={i} position={[dx as number, 0.5, 0]} rotation={[0, 0, tilt as number]}>
          <mesh position={[0, 0.25, 0]} material={toon("#2b2540")}>
            <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
          </mesh>
          <P color={c as string} position={[0, 0.3, 0]} line={0.015}>
            <coneGeometry args={[0.055, 0.5, 8]} />
          </P>
        </group>
      ))}
    </group>
  );
}

function Kiosk() {
  return (
    <group>
      <P color="#2b2540" position={[0, 0.04, 0]} line={0.02}>
        <cylinderGeometry args={[0.32, 0.34, 0.08, 18]} />
      </P>
      <RB size={[0.26, 1.0, 0.24]} r={0.06} color="#8fb8f5" position={[0, 0.58, 0]} />
      <group position={[0, 1.3, 0.04]} rotation={[-0.3, 0, 0]}>
        <RB size={[0.7, 0.5, 0.08]} r={0.04} color="#2b2540" line={0.02} />
        <mesh position={[0, 0, 0.045]} material={toon("#bfe3ff", "#9fd0ff")}>
          <planeGeometry args={[0.6, 0.4]} />
        </mesh>
        <mesh position={[0, 0.1, 0.05]} material={toon("#e86f5b")}>
          <circleGeometry args={[0.07, 12]} />
        </mesh>
        <mesh position={[0, -0.07, 0.05]} material={toon("#fff6e9")}>
          <planeGeometry args={[0.36, 0.05]} />
        </mesh>
      </group>
      <P color="#f7d774" position={[0, 1.78, 0]} line={0.025}>
        <sphereGeometry args={[0.14, 12, 10]} />
      </P>
      <Label w={0.1} h={0.1} bg="#f7d774" lines={[{ t: "i", size: 0.9, color: "#2b2540" }]} position={[0, 1.78, 0.14]} />
    </group>
  );
}

const BOOKS: Item[] = [0.5, 1.0, 1.5].flatMap((y, r) => Array.from({ length: 7 }, (_, i) => ({ p: [-0.54 + i * 0.18, y + 0.14, 0.02] as V3, c: SNACK_COLORS[(i + r * 2) % SNACK_COLORS.length], s: [1, 0.8 + ((i * 3 + r) % 4) * 0.12, 1] as V3 })));

function Cabinet({ kind }: { kind: "trophy" | "brochure" }) {
  return (
    <group>
      <RB size={[1.5, 2.0, 0.1]} r={0.03} color="#c99a74" position={[0, 1.0, -0.2]} line={0.025} />
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.09, 2.0, 0.5]} r={0.03} color="#c99a74" position={[s * 0.705, 1.0, 0]} line={0.025} />
      ))}
      <RB size={[1.5, 0.1, 0.5]} r={0.03} color="#8f5f40" position={[0, 0.05, 0]} line={0.025} />
      <RB size={[1.56, 0.1, 0.56]} r={0.04} color="#8f5f40" position={[0, 2.0, 0]} line={0.025} />
      <RB size={[1.32, 1.84, 0.02]} r={0.01} color="#fbeedd" position={[0, 1.02, -0.14]} line={0} />
      {[0.55, 1.05, 1.55].map((y) => (
        <RB key={y} size={[1.32, 0.04, 0.4]} r={0.015} color="#e9c49a" position={[0, y, -0.02]} line={0.015} />
      ))}
      {kind === "trophy" ? (
        <>
          {[[-0.4, 0.58, 1], [0.1, 0.58, 0.8], [0.5, 0.58, 1.1], [-0.2, 1.08, 1.2], [0.42, 1.08, 0.8], [-0.45, 1.58, 0.9], [0.05, 1.58, 1.25]].map(([x, y, s], i) => (
            <group key={i} position={[x, y, -0.02]}>
              <Trophy s={s} metal={i % 3 === 1 ? "#d9d4e8" : i % 3 === 2 ? "#f2a65a" : "#f7c948"} />
            </group>
          ))}
          {[-0.5, -0.3, -0.1].map((x, i) => (
            <mesh key={i} position={[x - 0.1, 1.3, -0.12]} material={toon(i === 1 ? "#e86f5b" : "#8fb8f5")}>
              <circleGeometry args={[0.07, 12]} />
            </mesh>
          ))}
        </>
      ) : (
        <Inst items={BOOKS} shadow={false}>
          <boxGeometry args={[0.15, 0.28, 0.3]} />
        </Inst>
      )}
      {/* glass front */}
      <mesh position={[0, 1.02, 0.22]} raycast={() => {}}>
        <planeGeometry args={[1.32, 1.84]} />
        <meshToonMaterial color="#d8efff" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ---------------- wall signs ---------------- */

function WelcomeBoard() {
  return (
    <group>
      <RB size={[3.7, 1.1, 0.08]} r={0.05} color="#e86f5b" line={0.035} />
      <RB size={[3.46, 0.88, 0.04]} r={0.03} color="#fff6e9" position={[0, 0, 0.03]} line={0} />
      <Label w={3.3} h={0.74} position={[0, 0, 0.055]} lines={[{ t: "Welcome to DECA", size: 0.5, color: "#e86f5b" }, { t: "Pick a door and get started", size: 0.19, color: "#2b2540" }]} />
      {[-1.72, 1.72].map((x, i) => (
        <mesh key={x} position={[x, 0, 0.06]} material={toon(i ? "#f7d774" : "#7fcfb5")}>
          <circleGeometry args={[0.1, 4]} />
        </mesh>
      ))}
    </group>
  );
}

function BuildingMap() {
  return (
    <group>
      <RB size={[1.9, 1.3, 0.07]} r={0.04} color="#c99a74" line={0.03} />
      <RB size={[1.74, 1.14, 0.04]} r={0.02} color="#fff6e9" position={[0, 0, 0.03]} line={0} />
      <Label w={1.3} h={0.2} position={[0, 0.46, 0.056]} lines={[{ t: "Building Map", size: 0.7, color: "#2b2540" }]} />
      <RB size={[1.56, 0.3, 0.02]} r={0.01} color="#f2d9bd" position={[0, -0.15, 0.065]} line={0} />
      {ROOMS.map((r, i) => (
        <RB key={r.id} size={[0.17, 0.28, 0.02]} r={0.01} color={r.color} position={[-0.7 + i * 0.2, 0.15, 0.065]} line={0.01} />
      ))}
      <mesh position={[0, -0.18, 0.085]} material={toon("#e86f5b")}>
        <circleGeometry args={[0.05, 12]} />
      </mesh>
      <Label w={1.2} h={0.12} position={[0, -0.44, 0.056]} lines={[{ t: "YOU ARE HERE", size: 0.8, color: "#e86f5b" }]} />
    </group>
  );
}

function CabinetSign({ text }: { text: string }) {
  return (
    <group>
      <RB size={[1.7, 0.46, 0.06]} r={0.04} color="#f7c948" line={0.03} />
      <Label w={1.56} h={0.34} position={[0, 0, 0.035]} bg="#fff6e9" lines={[{ t: text, size: 0.62, color: "#2b2540" }]} />
    </group>
  );
}

/** Everything standing against the front wall (z > 4.4) or hung from it or the ceiling: only drawn
    when the camera is inside, because the overview camera looks in from the front. */
function FrontWall() {
  return (
    <group>
      {/* window benches */}
      {[-7.8, 7.8].map((x) => (
        <Bench key={x} x={x} z={4.62} ry={PI} len={2.4} />
      ))}
      <group position={[-11, 0, 4.7]} rotation={[0, PI, 0]}>
        <Cabinet kind="trophy" />
      </group>
      <group position={[11.3, 0, 4.7]} rotation={[0, PI, 0]}>
        <Cabinet kind="brochure" />
      </group>
      <group position={[-3.7, 0, 4.5]} rotation={[0, PI, 0]}>
        <VendingMachine />
      </group>
      <group position={[-2.6, 0, 4.65]} rotation={[0, PI, 0]}>
        <WaterStation />
      </group>
      <group position={[-1.3, 0, 4.7]}>
        <CoatRack />
      </group>
      <group position={[1.3, 0, 4.7]}>
        <UmbrellaStand />
      </group>
      <group position={[2.8, 0, 4.45]} rotation={[0, PI, 0]}>
        <Kiosk />
      </group>
      {/* corner plants */}
      <group position={[-12.2, 0, 4.4]}>
        <Plant kind="palm" pot="#f2a65a" s={1.1} />
      </group>
      <group position={[12.2, 0, 4.4]}>
        <Plant kind="bush" pot="#c4bdf2" s={1.1} />
      </group>
      {/* wall pieces (face -z) */}
      <group position={[0, 3.55, 4.95]} rotation={[0, PI, 0]}>
        <WelcomeBoard />
      </group>
      <group position={[-3.9, 2.75, 4.96]} rotation={[0, PI, 0]}>
        <BuildingMap />
      </group>
      <group position={[3.9, 2.5, 4.96]} rotation={[0, PI, 0]}>
        <Art kind={1} w={0.9} h={1.2} />
      </group>
      {[-5.4, 5.4].map((x, i) => (
        <group key={x}>
          <group position={[x, 2.3, 4.96]} rotation={[0, PI, 0]}>
            <Art kind={i ? 0 : 2} w={0.8} h={1.1} />
          </group>
          <group position={[x, 3.75, 4.95]} rotation={[0, PI, 0]}>
            <Clock />
          </group>
        </group>
      ))}
      <group position={[-11, 3.0, 4.95]} rotation={[0, PI, 0]}>
        <CabinetSign text="Hall of Fame" />
      </group>
      <group position={[11.3, 3.0, 4.95]} rotation={[0, PI, 0]}>
        <CabinetSign text="Guides & Info" />
      </group>
      {/* side-wall clocks, up where the low overview wall does not reach */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 12.94, 3.5, 0.4]} rotation={[0, -s * (PI / 2), 0]}>
          <Clock r={0.36} />
        </group>
      ))}
      {/* lanterns over the two lounges */}
      <group position={[-8.5, 0, 3.0]}>
        <Pendant y={3.55} rod={1.05} shade="#f5a9b8" />
      </group>
      <group position={[4.9, 0, 3.2]}>
        <Pendant y={3.55} rod={1.05} shade="#7fcfb5" />
      </group>
    </group>
  );
}

/** Extra posters on the side walls (low enough to stand under the overview wall). */
function SidePosters() {
  return (
    <group>
      {[[-1, -3.2, 0], [1, -3.2, 1], [1, 1.35, 2]].map(([s, z, k]) => (
        <group key={`${s}${z}`} position={[s * 12.94, 1.7, z]} rotation={[0, -s * (PI / 2), 0]}>
          <Art kind={k} w={0.9} h={0.7} />
        </group>
      ))}
    </group>
  );
}

export function FrontHall() {
  const view = useView();
  return (
    <group>
      <RightLounge />
      <group position={[-6.5, 0, 2.0]}>
        <Lamp />
      </group>
      <group position={[-12.3, 0, 1.2]}>
        <Plant kind="bush" pot="#f2a65a" s={1.1} />
      </group>
      <group position={[12.3, 0, 1.2]}>
        <Plant kind="palm" pot="#c4bdf2" />
      </group>
      <SidePosters />
      {view !== "top" && <FrontWall />}
    </group>
  );
}
