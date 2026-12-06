"use client";

import { P } from "../world/P";
import { INK } from "../world/toon";
import { useTrophies } from "@/lib/trophies";
import { Sign } from "./LibrarySet";

/* The Trophy Room: a glass trophy case on the left, the score wall on the right, and the coach's
   desk in the middle. Earned trophies shine gold; ones still to win stand there grey. */

export const TROPHY_CASE = -4.6; // x of the case
export const TROPHY_BOARD = 4.6; // x of the score wall
export const TROPHY_DESK: [number, number] = [0, -1.9];
const CASE_Z = -4.1;
const CASE_W = 3.8;
const CASE_H = 3.3;
const GOLD = "#f7c948";
const GREY = "#bdb8c9";

function Piece({ kind, on, position }: { kind: number; on: boolean; position: [number, number, number] }) {
  const c = on ? GOLD : GREY;
  const glow = on ? { emissive: GOLD } : {};
  return (
    <group position={position}>
      <P color={on ? "#8f5f40" : "#8d8798"} position={[0, 0.05, 0]} line={0.012}>
        <boxGeometry args={[0.3, 0.1, 0.3]} />
      </P>
      {kind === 0 && (
        <>
          <P color={c} position={[0, 0.2, 0]} line={0.012}>
            <cylinderGeometry args={[0.03, 0.06, 0.2, 8]} />
          </P>
          <P color={c} {...glow} position={[0, 0.42, 0]} line={0.015}>
            <cylinderGeometry args={[0.15, 0.07, 0.26, 14]} />
          </P>
          {[-1, 1].map((s) => (
            <P key={s} color={c} position={[s * 0.17, 0.44, 0]} line={0.01}>
              <torusGeometry args={[0.06, 0.018, 6, 10]} />
            </P>
          ))}
        </>
      )}
      {kind === 1 && (
        <>
          <P color={c} position={[0, 0.2, 0]} line={0.012}>
            <cylinderGeometry args={[0.025, 0.04, 0.2, 8]} />
          </P>
          <P color={c} {...glow} position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} line={0.015}>
            <cylinderGeometry args={[0.19, 0.19, 0.06, 20]} />
          </P>
          <P color={on ? "#e86f5b" : "#a39dae"} position={[0, 0.45, 0.04]} rotation={[Math.PI / 2, 0, 0]} line={0}>
            <cylinderGeometry args={[0.1, 0.1, 0.04, 16]} />
          </P>
        </>
      )}
      {kind === 2 && (
        <>
          <P color={c} position={[0, 0.2, 0]} line={0.012}>
            <cylinderGeometry args={[0.03, 0.05, 0.2, 8]} />
          </P>
          <P color={c} {...glow} position={[0, 0.5, 0]} line={0.015}>
            <octahedronGeometry args={[0.2, 0]} />
          </P>
        </>
      )}
    </group>
  );
}

function TrophyCase() {
  const data = useTrophies();
  const ach = data?.achievements ?? [];
  const COLS = 5;
  const ys = [2.35, 1.5, 0.65]; // shelf tops, top to bottom
  return (
    <group position={[TROPHY_CASE, 0, CASE_Z]}>
      {/* back panel, sides, top and plinth */}
      <P color="#e9c49a" position={[0, CASE_H / 2, -0.28]} line={0.04}>
        <boxGeometry args={[CASE_W, CASE_H, 0.08]} />
      </P>
      {[-1, 1].map((s) => (
        <P key={s} color="#a8714b" position={[(s * CASE_W) / 2, CASE_H / 2, 0]} line={0.035}>
          <boxGeometry args={[0.14, CASE_H, 0.64]} />
        </P>
      ))}
      <P color="#a8714b" position={[0, CASE_H + 0.06, 0]} line={0.035}>
        <boxGeometry args={[CASE_W + 0.3, 0.14, 0.7]} />
      </P>
      <P color="#8f5f40" position={[0, 0.2, 0.02]} line={0.035}>
        <boxGeometry args={[CASE_W, 0.4, 0.64]} />
      </P>
      {ys.map((y) => (
        <P key={y} color="#c99a74" position={[0, y - 0.1, 0]} line={0.03}>
          <boxGeometry args={[CASE_W - 0.14, 0.07, 0.6]} />
        </P>
      ))}
      {/* the trophies, in the order they're listed in the panel */}
      {ach.map((a, i) => {
        const row = Math.floor(i / COLS);
        const col = i % COLS;
        const inRow = Math.min(COLS, ach.length - row * COLS);
        const x = (col - (inRow - 1) / 2) * 0.68;
        return <Piece key={a.id} kind={i % 3} on={a.earned} position={[x, ys[row] - 0.06, 0.0]} />;
      })}
      {/* the glass front */}
      <mesh position={[0, 1.7, 0.33]}>
        <boxGeometry args={[CASE_W - 0.1, CASE_H - 0.1, 0.03]} />
        <meshBasicMaterial color="#cfeaf7" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      {/* sign */}
      <P color="#fff6e9" position={[0, CASE_H + 0.55, 0.05]} line={0.035}>
        <boxGeometry args={[2.2, 0.6, 0.1]} />
      </P>
      <Sign text="Trophy case" w={2.0} h={0.5} position={[0, CASE_H + 0.55, 0.11]} />
      {data && <Sign text={`${data.earnedCount} of ${ach.length} won`} w={1.5} h={0.26} color="#fff6e9" position={[0, 0.2, 0.36]} />}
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
        return (
          <P key={i} color={color} position={[(i - (vs.length - 1) / 2) * gap, -0.35 + h / 2, 0.1]} line={0.015}>
            <boxGeometry args={[gap * 0.62, h, 0.06]} />
          </P>
        );
      })}
    </group>
  );
}

function ScoreWall() {
  const data = useTrophies();
  return (
    <group position={[TROPHY_BOARD, 2.45, -4.4]}>
      <P color="#8f5f40" line={0.045}>
        <boxGeometry args={[4.2, 2.6, 0.12]} />
      </P>
      <P color="#fff6e9" position={[0, 0, 0.08]} line={0.02}>
        <boxGeometry args={[3.9, 2.3, 0.05]} />
      </P>
      <Sign text="Score wall" w={2.0} h={0.42} position={[0, 0.95, 0.12]} />
      {/* two little bar charts: exam scores, role-play totals */}
      <Bars values={(data?.exams ?? []).map((e) => e.pct)} color="#7fcfb5" x={-1.0} w={1.7} />
      <Bars values={(data?.plays ?? []).map((p) => p.total)} color="#f28b82" x={1.0} w={1.7} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.0, -0.37, 0.14]}>
          <boxGeometry args={[1.8, 0.03, 0.01]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ))}
      <Sign text="Exams" w={0.9} h={0.24} position={[-1.0, -0.6, 0.12]} />
      <Sign text="Role-plays" w={1.1} h={0.24} position={[1.0, -0.6, 0.12]} />
      {/* a low plinth to stand at */}
      <P color="#c99a74" position={[0, -2.2, 0.35]} line={0.03}>
        <boxGeometry args={[3.4, 0.5, 0.5]} />
      </P>
    </group>
  );
}

export function TrophySet() {
  return (
    <group>
      {/* floor, walls, rug */}
      <P color="#d9a77c" position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      <P color="#fbe9c8" position={[0, 2.8, -4.6]} line={0.05}>
        <boxGeometry args={[16, 6, 0.25]} />
      </P>
      {[-1, 1].map((s) => (
        <P key={s} color="#fdf0d6" position={[s * 8.1, 1.4, -0.6]} line={0.05}>
          <boxGeometry args={[0.25, 2.8, 12]} />
        </P>
      ))}
      <P color="#e86f5b" position={[0, 0.02, 1.2]} line={0.03}>
        <cylinderGeometry args={[3.2, 3.2, 0.04, 44]} />
      </P>
      <P color="#f7d774" position={[0, 0.04, 1.2]} line={0}>
        <cylinderGeometry args={[2.5, 2.5, 0.04, 44]} />
      </P>
      <P color="#fff6e9" position={[0, 0.06, 1.2]} line={0}>
        <cylinderGeometry args={[1.8, 1.8, 0.04, 44]} />
      </P>

      <TrophyCase />
      <ScoreWall />

      {/* the coach's desk, with a little gold cup and a stack of plans */}
      <group position={[TROPHY_DESK[0], 0, TROPHY_DESK[1]]}>
        <P color="#b98560" position={[0, 0.5, 0]} line={0.04}>
          <boxGeometry args={[2.4, 1.0, 0.8]} />
        </P>
        <P color="#8f5f40" position={[0, 1.03, 0]} line={0.03}>
          <boxGeometry args={[2.6, 0.07, 0.95]} />
        </P>
        <Piece kind={0} on position={[0.8, 1.07, 0]} />
        {["#f5a9b8", "#a6dcc8"].map((c, i) => (
          <P key={c} color={c} position={[-0.75, 1.13 + i * 0.1, 0.05]} rotation={[0, i * 0.35, 0]} line={0.015}>
            <boxGeometry args={[0.55, 0.09, 0.4]} />
          </P>
        ))}
        <P color="#fff6e9" position={[0, 0.55, 0.42]} line={0.02}>
          <boxGeometry args={[1.3, 0.4, 0.03]} />
        </P>
        <Sign text="What next?" w={1.2} h={0.3} position={[0, 0.55, 0.45]} />
      </group>
    </group>
  );
}
