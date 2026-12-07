"use client";

import { P } from "../P";
import { toon } from "../toon";
import { Glow, Inst, RB, type Item, type Stage, type V3 } from "./kit";
import { GAPS } from "./Hall";

const PALETTE = ["#e86f5b", "#f7d774", "#7fcfb5", "#8fb8f5", "#f5a9b8", "#c4bdf2"];

/* ---------- district: school hall ---------- */
const BUNTING: Item[] = Array.from({ length: 30 }, (_, i) => {
  const x = -12 + i * 0.83;
  const sag = Math.sin(((x + 12) / 24) * Math.PI) * 0.0;
  return { p: [x, 4.2 - 0.12 * Math.sin(((x + 12) / 24) * Math.PI * 6) ** 2 - sag, -4.78] as V3, r: [0, 0, Math.PI] as V3, c: PALETTE[i % PALETTE.length] };
});

function District() {
  return (
    <group>
      <mesh position={[0, 4.31, -4.78]} rotation={[0, 0, 0]} material={toon("#2b2540")}>
        <boxGeometry args={[25, 0.015, 0.015]} />
      </mesh>
      <Inst items={BUNTING} double shadow={false}>
        <coneGeometry args={[0.22, 0.34, 3]} />
      </Inst>
      {/* folding table with a paper cloth, flyers and two folding chairs */}
      <group position={[-11.6, 0, -0.4]} rotation={[0, Math.PI / 2, 0]}>
        <RB size={[1.6, 0.06, 0.7]} r={0.02} color="#fff6e9" position={[0, 0.76, 0]} line={0.03} />
        <RB size={[1.62, 0.3, 0.02]} r={0.01} color="#9fd6e8" position={[0, 0.6, 0.35]} line={0.015} />
        {[-0.7, 0.7].map((x) => (
          <mesh key={x} position={[x, 0.38, 0]} material={toon("#9aa0ae")}>
            <boxGeometry args={[0.04, 0.76, 0.6]} />
          </mesh>
        ))}
        <RB size={[0.4, 0.02, 0.3]} r={0.005} color="#f7d774" position={[-0.3, 0.8, 0]} rotation={[0, 0.2, 0]} line={0.01} />
        <RB size={[0.4, 0.02, 0.3]} r={0.005} color="#f5a9b8" position={[0.2, 0.8, 0.05]} rotation={[0, -0.1, 0]} line={0.01} />
        <P color="#e86f5b" position={[0.6, 0.9, -0.1]} line={0.02}>
          <cylinderGeometry args={[0.07, 0.06, 0.2, 10]} />
        </P>
        {[-0.45, 0.45].map((x) => (
          <group key={x} position={[x, 0, -0.65]}>
            <RB size={[0.42, 0.05, 0.4]} r={0.02} color="#a6dcc8" position={[0, 0.45, 0]} line={0.02} />
            <RB size={[0.42, 0.4, 0.05]} r={0.02} color="#a6dcc8" position={[0, 0.7, -0.18]} line={0.02} />
            {[[-0.17, -0.15], [0.17, -0.15], [-0.17, 0.15], [0.17, 0.15]].map(([a, b], i) => (
              <mesh key={i} position={[a, 0.22, b]} material={toon("#9aa0ae")}>
                <cylinderGeometry args={[0.018, 0.018, 0.44, 6]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------- state: convention centre ---------- */
const CARPET: Item[] = Array.from({ length: 20 }, (_, i) => ({ p: [-9.5 + i, 0.021, 0.9] as V3, r: [0, Math.PI / 4, 0] as V3, c: i % 2 ? "#f7d774" : "#8fb8f5" }));

function Banner({ x, c1, c2 }: { x: number; c1: string; c2: string }) {
  return (
    <group position={[x, 0, -4.9]}>
      <mesh position={[0, 4.4, 0.04]} rotation={[0, 0, Math.PI / 2]} material={toon("#f7c948")}>
        <cylinderGeometry args={[0.03, 0.03, 1.1, 8]} />
      </mesh>
      <RB size={[0.95, 2.1, 0.05]} r={0.03} color={c1} position={[0, 3.3, 0.04]} line={0.03} />
      <RB size={[0.75, 1.9, 0.02]} r={0.02} color={c2} position={[0, 3.3, 0.08]} line={0} />
      <mesh position={[0, 3.55, 0.1]} material={toon(c1)}>
        <circleGeometry args={[0.24, 5]} />
      </mesh>
      <mesh position={[0, 2.85, 0.1]} material={toon("#fff6e9")}>
        <planeGeometry args={[0.5, 0.06]} />
      </mesh>
      <mesh position={[0, 2.72, 0.1]} material={toon("#fff6e9")}>
        <planeGeometry args={[0.34, 0.06]} />
      </mesh>
      {[-0.3, 0, 0.3].map((dx) => (
        <mesh key={dx} position={[dx, 2.22, 0.06]} material={toon("#f7c948")}>
          <sphereGeometry args={[0.05, 8, 6]} />
        </mesh>
      ))}
    </group>
  );
}

function Booth({ x, z = 0.9 }: { x: number; z?: number }) {
  const c = x < 0 ? "#8fb8f5" : "#f5a9b8";
  return (
    <group position={[x, 0, z]}>
      <P color={c} position={[0, 0.4, 0]} line={0.03}>
        <cylinderGeometry args={[0.55, 0.62, 0.8, 18]} />
      </P>
      <RB size={[1.2, 0.05, 1.2]} r={0.02} color="#fff6e9" position={[0, 0.82, 0]} rotation={[0, Math.PI / 4, 0]} line={0.02} />
      <mesh position={[0.05, 0.95, 0]} material={toon("#f7d774")}>
        <sphereGeometry args={[0.1, 10, 8]} />
      </mesh>
      {/* pop-up banner stand */}
      <group position={[0.85, 0, -0.3]}>
        <RB size={[0.5, 0.06, 0.2]} r={0.02} color="#2b2540" position={[0, 0.03, 0]} line={0} />
        <RB size={[0.46, 1.5, 0.03]} r={0.02} color={c} position={[0, 0.82, 0]} line={0.025} />
        <mesh position={[0, 1.1, 0.02]} material={toon("#fff6e9")}>
          <circleGeometry args={[0.14, 12]} />
        </mesh>
      </group>
    </group>
  );
}

function Riser({ icdc }: { icdc: boolean }) {
  return (
    <group position={[-11.6, 0, -0.4]}>
      <P color={icdc ? "#f7c948" : "#c99a74"} position={[0, 0.16, 0]} line={0.035}>
        <cylinderGeometry args={[1.1, 1.14, 0.32, 28]} />
      </P>
      <mesh position={[0, 0.33, 0]} material={toon(icdc ? "#2f4c8a" : "#e86f5b")}>
        <cylinderGeometry args={[0.98, 0.98, 0.02, 28]} />
      </mesh>
      {/* lectern */}
      <RB size={[0.5, 0.9, 0.4]} r={0.05} color="#c99a74" position={[-0.2, 0.8, 0]} rotation={[0, Math.PI / 2, 0.0]} />
      <RB size={[0.55, 0.06, 0.45]} r={0.02} color="#8f5f40" position={[-0.2, 1.28, 0]} rotation={[0, Math.PI / 2, -0.3]} line={0.02} />
      <mesh position={[0.15, 1.5, 0]} material={toon("#2b2540")}>
        <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
      </mesh>
      <mesh position={[0.15, 1.72, 0]} material={toon("#2b2540")}>
        <sphereGeometry args={[0.05, 8, 6]} />
      </mesh>
    </group>
  );
}

function State() {
  return (
    <group>
      <RB size={[21, 0.012, 3.6]} r={0.005} color="#2f4c8a" position={[0, 0.012, 1.3]} line={0} />
      <Inst items={CARPET} shadow={false}>
        <boxGeometry args={[0.3, 0.006, 0.3]} />
      </Inst>
      <Banner x={-6.6} c1="#2f4c8a" c2="#8fb8f5" />
      <Banner x={6.6} c1="#e86f5b" c2="#f5a9b8" />
      <Booth x={-5.2} />
      <Booth x={5.2} />
      <Riser icdc={false} />
      {/* curtain backdrop on the side wall */}
      <RB size={[0.1, 2.3, 2.4]} r={0.04} color="#2f4c8a" position={[-12.9, 1.2, -0.4]} line={0.03} />
      {[-0.8, -0.4, 0, 0.4, 0.8].map((z) => (
        <RB key={z} size={[0.14, 2.3, 0.16]} r={0.06} color="#3d5fa8" position={[-12.82, 1.2, -0.4 + z]} line={0} />
      ))}
    </group>
  );
}

/* ---------- icdc: arena ---------- */
const FLAGS: Item[] = GAPS.map((x, i) => ({ p: [x + 0.35, 4.0, -4.55] as V3, c: PALETTE[i % PALETTE.length] }));
const POLES: Item[] = GAPS.map((x) => ({ p: [x, 3.95, -4.7] as V3, r: [Math.PI / 2 - 0.45, 0, 0] as V3 }));

function Beam({ pos, tilt = 0, h = 5.5, r = 0.9, color = "#fff1c0" }: { pos: V3; tilt?: number; h?: number; r?: number; color?: string }) {
  return (
    <group position={pos} rotation={[0, 0, tilt]}>
      <Glow color={color} opacity={0.07} position={[0, -h / 2, 0]}>
        <coneGeometry args={[r, h, 20, 1, true]} />
      </Glow>
    </group>
  );
}

function Icdc() {
  return (
    <group>
      <RB size={[21, 0.012, 3.6]} r={0.005} color="#1f2f57" position={[0, 0.012, 1.3]} line={0} />
      <Inst items={CARPET.map((c, i) => ({ ...c, c: i % 2 ? "#f7c948" : "#3d5fa8" }))} shadow={false}>
        <boxGeometry args={[0.3, 0.006, 0.3]} />
      </Inst>
      <Riser icdc />
      {/* big screen on the side wall behind the stage */}
      <RB size={[0.12, 1.9, 3.0]} r={0.04} color="#f7c948" position={[-12.88, 1.3, -0.4]} line={0.03} />
      <mesh position={[-12.8, 1.3, -0.4]} rotation={[0, Math.PI / 2, 0]} material={toon("#25324f", "#3a78c0")}>
        <planeGeometry args={[2.8, 1.7]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-12.77, 0.8 + i * 0.12 + (i % 2) * 0.15, -1.3 + i * 0.45]} rotation={[0, Math.PI / 2, 0]} material={toon(i % 2 ? "#f7d774" : "#fff6e9", "#f7d774")}>
          <planeGeometry args={[0.28, 0.3 + (i % 3) * 0.3]} />
        </mesh>
      ))}
      {/* flags on brackets over every gap */}
      <Inst items={POLES} color="#f7c948" shadow={false}>
        <cylinderGeometry args={[0.02, 0.02, 1.0, 6]} />
      </Inst>
      <Inst items={FLAGS} double shadow={false}>
        <planeGeometry args={[0.55, 0.34]} />
      </Inst>
      <Booth x={-5.2} />
      <Booth x={5.2} />
      {/* spotlight beams */}
      <Beam pos={[-6, 6.2, -1]} tilt={0.1} />
      <Beam pos={[6, 6.2, -1]} tilt={-0.1} />
      <Beam pos={[-11.6, 6.2, 0.4]} h={6.2} r={1.1} color="#ffe28a" />
      <Beam pos={[0, 6.4, -1]} h={6.4} r={1.0} color="#cfe3ff" />
    </group>
  );
}

export function StageLayer({ stage }: { stage: Stage }) {
  return stage === "district" ? <District /> : stage === "state" ? <State /> : <Icdc />;
}

/** Extra solid circles each stage adds. */
export function stageObstacles(stage: Stage) {
  if (stage === "district") return [{ x: -11.6, z: -0.4, r: 1.0 }];
  return [
    { x: -11.6, z: -0.4, r: 1.15 },
    { x: -5.2, z: 0.9, r: 0.8 },
    { x: 5.2, z: 0.9, r: 0.8 },
  ];
}
