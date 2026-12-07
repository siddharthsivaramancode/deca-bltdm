"use client";

import { P } from "../P";
import { toon } from "../toon";
import { ROOMS } from "@/lib/rooms";
import { Art, Chandelier, Glow, Inst, Pendant, RB, type Item, type Stage, type V3 } from "./kit";

const WOOD = "#e9c49a";
const WALL = "#fbeedd";
export const GAPS = [-9.9, -6.6, -3.3, 0, 3.3, 6.6, 9.9];

/* --- instanced layers, built once --- */
const PLANKS: Item[] = Array.from({ length: 25 }, (_, i) => ({ p: [-12 + i, 0.005, 0] as V3 }));
const STRIPES: Item[] = Array.from({ length: 52 }, (_, i) => ({ p: [-12.75 + i * 0.5, 2.85, -4.99] as V3 }));
const PANELS: Item[] = Array.from({ length: 32 }, (_, i) => -12.4 + i * 0.8)
  .filter((x) => ROOMS.every((r) => Math.abs(x - r.x) > 1.2))
  .map((x) => ({ p: [x, 0.62, -4.96] as V3 }));
const RUG_DIAMONDS: Item[] = Array.from({ length: 22 }, (_, i) => ({ p: [-10.5 + i, 0.05, -1.6] as V3, r: [-Math.PI / 2, 0, Math.PI / 4] as V3, c: i % 2 ? "#f7d774" : "#fff6e9" }));
const FRINGE: Item[] = [-1, 1].flatMap((s) => Array.from({ length: 8 }, (_, i) => ({ p: [s * 11.62, 0.03, -2.3 + i * 0.2] as V3 })));

function Floor() {
  return (
    <group>
      <P color={WOOD} position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[26, 0.4, 10]} />
      </P>
      <Inst items={PLANKS} color="#dcb184" shadow={false}>
        <boxGeometry args={[0.03, 0.01, 10]} />
      </Inst>
      {/* darker border along the walls */}
      <mesh position={[0, 0.008, -4.75]} material={toon("#d6a97a")}>
        <boxGeometry args={[25.4, 0.012, 0.5]} />
      </mesh>
      {/* long runner rug along the doors: coral, cream and butter border, diamonds, fringe */}
      <RB size={[23, 0.03, 1.7]} r={0.015} color="#e86f5b" position={[0, 0.02, -1.6]} />
      <RB size={[22.5, 0.01, 1.4]} r={0.005} color="#c95643" position={[0, 0.04, -1.6]} line={0} />
      <mesh position={[0, 0.047, -2.22]} material={toon("#f7d774")}>
        <boxGeometry args={[22.2, 0.01, 0.08]} />
      </mesh>
      <mesh position={[0, 0.047, -0.98]} material={toon("#f7d774")}>
        <boxGeometry args={[22.2, 0.01, 0.08]} />
      </mesh>
      <Inst items={RUG_DIAMONDS} shadow={false}>
        <boxGeometry args={[0.46, 0.008, 0.46]} />
      </Inst>
      <Inst items={FRINGE} color="#fff6e9" shadow={false}>
        <boxGeometry args={[0.2, 0.012, 0.05]} />
      </Inst>
      {/* round rug at spawn: butter, coral ring, cream centre */}
      <P color="#f7d774" position={[0, 0.02, 3.0]} line={0.03}>
        <cylinderGeometry args={[1.35, 1.35, 0.03, 40]} />
      </P>
      <mesh position={[0, 0.04, 3.0]} material={toon("#e86f5b")}>
        <cylinderGeometry args={[1.05, 1.05, 0.015, 40]} />
      </mesh>
      <mesh position={[0, 0.05, 3.0]} material={toon("#fff6e9")}>
        <cylinderGeometry args={[0.8, 0.8, 0.015, 40]} />
      </mesh>
      <mesh position={[0, 0.06, 3.0]} rotation={[0, Math.PI / 8, 0]} material={toon("#7fcfb5")}>
        <cylinderGeometry args={[0.5, 0.5, 0.015, 8]} />
      </mesh>
    </group>
  );
}

function Walls({ stage }: { stage: Stage }) {
  const gold = stage === "icdc";
  const trim = gold ? "#f7c948" : "#d9a77c";
  return (
    <group>
      {/* back wall */}
      <P color={WALL} position={[0, 2.4, -5.12]} line={0.05}>
        <boxGeometry args={[26, 4.8, 0.25]} />
      </P>
      <Inst items={STRIPES} color="#f5e1c8" shadow={false}>
        <boxGeometry args={[0.16, 3.1, 0.02]} />
      </Inst>
      {/* wainscoting: lower band, raised panels, chair rail, baseboard */}
      <mesh position={[0, 0.6, -4.985]} material={toon("#f2d9bd")}>
        <boxGeometry args={[26, 1.2, 0.03]} />
      </mesh>
      <Inst items={PANELS} color="#fbeedd" shadow={false}>
        <roundedBoxGeometry args={[0.62, 0.78, 0.04, 2, 0.015]} />
      </Inst>
      <RB size={[26, 0.1, 0.12]} r={0.03} color={trim} position={[0, 1.27, -4.95]} line={0.02} />
      <RB size={[26, 0.26, 0.1]} r={0.03} color="#d9a77c" position={[0, 0.13, -4.94]} line={0.02} />
      {/* crown molding */}
      <RB size={[26, 0.24, 0.3]} r={0.05} color="#fff6e9" position={[0, 4.62, -4.88]} line={0.03} />
      <RB size={[26, 0.07, 0.38]} r={0.02} color={trim} position={[0, 4.46, -4.84]} line={0.02} />
      {/* side walls, cut low so we can see in */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <P color="#f3dcc6" position={[s * 13.12, 1.2, 0]} line={0.05}>
            <boxGeometry args={[0.25, 2.4, 10.4]} />
          </P>
          <RB size={[0.34, 0.12, 10.5]} r={0.04} color="#fff6e9" position={[s * 13.1, 2.44, 0]} line={0.025} />
          <RB size={[0.06, 1.0, 10]} r={0.02} color="#e7cdb0" position={[s * 12.97, 0.55, 0]} line={0} />
          <RB size={[0.08, 0.1, 10]} r={0.02} color={trim} position={[s * 12.96, 1.08, 0]} line={0.02} />
          <group position={[s * 12.94, 1.7, 2.6]} rotation={[0, -s * Math.PI / 2, 0]}>
            <Art kind={s > 0 ? 2 : 1} w={1.0} h={0.7} />
          </group>
        </group>
      ))}
    </group>
  );
}

/** Tall window with mullions and curtains, plus a patch of sun on the floor. */
function Window({ x }: { x: number }) {
  return (
    <group position={[x, 0, -4.95]}>
      <RB size={[1.0, 1.75, 0.1]} r={0.04} color="#fff6e9" position={[0, 2.35, 0.03]} />
      <mesh position={[0, 2.35, 0.09]} material={toon("#d8efff", "#a8d4ff")}>
        <planeGeometry args={[0.8, 1.55]} />
      </mesh>
      <mesh position={[0, 2.35, 0.1]} material={toon("#fff6e9")}>
        <boxGeometry args={[0.05, 1.55, 0.02]} />
      </mesh>
      <mesh position={[0, 2.5, 0.1]} material={toon("#fff6e9")}>
        <boxGeometry args={[0.8, 0.05, 0.02]} />
      </mesh>
      <RB size={[1.2, 0.07, 0.2]} r={0.025} color="#fff6e9" position={[0, 1.45, 0.1]} line={0.02} />
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.22, 1.9, 0.14]} r={0.07} color="#e86f5b" position={[s * 0.6, 2.3, 0.1]} line={0.025} />
      ))}
      <mesh position={[0, 3.35, 0.12]} rotation={[0, 0, Math.PI / 2]} material={toon("#2b2540")}>
        <cylinderGeometry args={[0.02, 0.02, 1.5, 6]} />
      </mesh>
      {/* sun patch on the floor, with window bars */}
      <group position={[0.35, 0.052, 2.0]} rotation={[-Math.PI / 2, 0, 0.18]}>
        <Glow color="#ffe9a8" opacity={0.2}>
          <planeGeometry args={[1.2, 2.2]} />
        </Glow>
      </group>
      {/* radiator bench below */}
      <RB size={[1.2, 0.44, 0.4]} r={0.08} color="#a6dcc8" position={[0, 0.3, 0.3]} />
      <RB size={[1.1, 0.14, 0.36]} r={0.06} color="#f5a9b8" position={[0, 0.58, 0.3]} line={0.02} />
      {[-0.48, 0.48].map((dx) => (
        <mesh key={dx} position={[dx, 0.04, 0.3]} material={toon("#8f5f40")}>
          <cylinderGeometry args={[0.04, 0.03, 0.08, 8]} />
        </mesh>
      ))}
    </group>
  );
}

function Sconce({ x }: { x: number }) {
  return (
    <group position={[x, 2.4, -4.9]}>
      <RB size={[0.14, 0.3, 0.06]} r={0.03} color="#f7c948" line={0.02} />
      <P color="#fff6e9" position={[0, 0.2, 0.12]} line={0.02}>
        <cylinderGeometry args={[0.1, 0.17, 0.24, 14, 1, true]} />
      </P>
      <mesh position={[0, 0.16, 0.12]} material={toon("#fff3c4", "#ffd978")}>
        <sphereGeometry args={[0.07, 10, 8]} />
      </mesh>
    </group>
  );
}

export function Hall({ stage }: { stage: Stage }) {
  return (
    <group>
      <Floor />
      <Walls stage={stage} />
      <Window x={-3.3} />
      <Window x={3.3} />
      {[-6.6, 6.6].map((x) => (
        <group key={x}>
          <Sconce x={x - 0.5} />
          <Sconce x={x + 0.5} />
        </group>
      ))}
      {[-9.9, 9.9].map((x, i) => (
        <group key={x} position={[x, 2.3, -4.93]}>
          <Art kind={i} w={0.95} h={1.2} />
        </group>
      ))}
      {/* pendant lamps over the hall; chandeliers when the venue grows */}
      {[-6, 6].map((x) => (
        <group key={x} position={[x, 0, 0.6]}>
          {stage === "district" ? <Pendant y={3.45} rod={4} /> : <Chandelier y={3.5} rod={3.4} s={0.85} metal={stage === "icdc" ? "#f7c948" : "#e9c49a"} />}
        </group>
      ))}
      <group position={[0, 0, 0.2]}>
        {stage === "district" ? <Pendant y={3.55} rod={4} shade="#e86f5b" /> : <Chandelier y={3.55} rod={3.3} s={1.25} metal={stage === "icdc" ? "#f7c948" : "#e9c49a"} arms={8} />}
      </group>
    </group>
  );
}
