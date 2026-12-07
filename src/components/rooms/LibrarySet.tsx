"use client";

import { useMemo } from "react";
import { P } from "../world/P";
import { DECA_BOOKS, SHELVES } from "@/lib/data/library";
import { BankerLamp, Chair, Dot, Frame, Glow, OpenBook, Plant, RB, Rug, RugRect, Sconce, Seat, Shell, Sign, Spines, type Spine, type V3 } from "./sets2/kit";

export { Sign };

/* The Library room: a warm reading room with three bookcases on the back wall, climbing in height
   from District to State to ICDC, and the librarian's desk by the window. */

export const LIB_SHELVES = [
  { level: "district" as const, x: -4.8, h: 2.5 },
  { level: "state" as const, x: -1.6, h: 3.1 },
  { level: "icdc" as const, x: 1.6, h: 3.7 },
];
export const LIB_Z = -3.7;
export const LIB_DESK: [number, number] = [5.2, -0.5];
/** The reading table: [x0, z0, x1, z1]. RoomStage can add it to the library's collision boxes. */
export const LIB_TABLE: [number, number, number, number] = [1.5, 1.5, 3.7, 2.5];

const FILL = ["#e9c49a", "#c4bdf2", "#9fd6e8", "#f5a9b8", "#a6dcc8", "#f7d774", "#ffb27a", "#8fb8f5", "#e86f5b", "#7fcfb5"];

function Bookcase({ level, x, h }: (typeof LIB_SHELVES)[number]) {
  const shelf = SHELVES.find((s) => s.level === level)!;
  const real = DECA_BOOKS.filter((b) => b.level === level).length;
  const rows = Math.round(h / 0.78);
  const W = 2.4;
  const rowH = h / rows;
  const spines = useMemo(() => {
    const out: Spine[] = [];
    for (let r = 0; r < rows; r++) {
      const y0 = r * rowH + 0.1;
      const eye = r === Math.min(1, rows - 1);
      const count = eye ? Math.max(real, 6) : 9 + ((r * 3) % 4);
      // every third row keeps a gap for a trinket
      const gapAt = !eye && r % 3 === 2 ? 0.55 : 2;
      let cx = -W / 2 + 0.17;
      for (let k = 0; k < count; k++) {
        const w = 0.13 + ((k * 7 + r * 3) % 4) * 0.028;
        const bh = Math.min(rowH - 0.2, 0.4 + ((k * 5 + r) % 4) * 0.07);
        const last = k === count - 1;
        const lean = !eye && last && k % 2 === 1 ? 0.22 : 0;
        if (k > 0 && k / count > gapAt * 0.5 && k / count < gapAt * 0.5 + 0.1) cx += 0.36;
        if (cx + w > W / 2 - 0.1) break;
        out.push({
          p: [cx + w / 2 + (lean ? 0.04 : 0), y0 + bh / 2, 0.04],
          s: [w, bh, 0.46],
          c: eye ? shelf.spines[k % shelf.spines.length] : FILL[(k + r * 3) % FILL.length],
          rz: -lean,
        });
        cx += w + 0.012;
      }
    }
    return out;
  }, [rows, rowH, real, shelf.spines]);
  return (
    <group position={[x, 0, LIB_Z]}>
      {/* the case: back, sides, plinth, cornice */}
      <RB color="#8f5f40" position={[0, h / 2, -0.32]} size={[W, h, 0.1]} r={0.02} line={0.04} />
      {[-1, 1].map((s) => (
        <RB key={s} color="#b98560" position={[(s * W) / 2, h / 2, 0]} size={[0.12, h, 0.7]} r={0.04} line={0.035} />
      ))}
      <RB color="#8f5f40" position={[0, 0.12, 0.04]} size={[W + 0.1, 0.24, 0.74]} r={0.04} line={0.035} />
      <RB color="#a8714b" position={[0, h + 0.06, 0.02]} size={[W + 0.28, 0.14, 0.82]} r={0.05} line={0.035} />
      <RB color="#c99a74" position={[0, h + 0.17, 0.0]} size={[W + 0.1, 0.08, 0.7]} r={0.03} line={0.03} />
      {Array.from({ length: rows }, (_, r) => (
        <RB key={r} color="#c99a74" position={[0, r * rowH + 0.06, 0]} size={[W - 0.06, 0.07, 0.7]} r={0.02} line={0.03} />
      ))}
      <Spines items={spines} />
      {/* trinkets in the gaps: a jar, a small globe, a bookend */}
      {Array.from({ length: rows }, (_, r) =>
        r % 3 === 2 && r !== Math.min(1, rows - 1) ? (
          <group key={r} position={[0.15 + (r % 2) * 0.2, r * rowH + 0.1, 0.05]}>
            <P color={r % 2 ? "#9fd6e8" : "#f5a9b8"} position={[0, 0.16, 0]} line={0.02}>
              <cylinderGeometry args={[0.14, 0.16, 0.32, 12]} />
            </P>
            <Dot color="#fff6e9" position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.05, 10]} />
            </Dot>
          </group>
        ) : null,
      )}
      {/* the level's sign on top */}
      <RB color={shelf.color} position={[0, h + 0.5, 0.05]} size={[1.6, 0.56, 0.1]} r={0.05} line={0.035} />
      <Sign text={shelf.name} w={1.4} h={0.44} position={[0, h + 0.5, 0.11]} />
    </group>
  );
}

function RollingLadder() {
  // leans in the gap between the District and State cases
  const tilt = Math.atan2(0.95, 2.9);
  return (
    <group position={[-3.2, 0, -3.85]}>
      <group position={[0, 0, 0]} rotation={[-tilt, 0, 0]}>
        {[-0.24, 0.24].map((x) => (
          <P key={x} color="#c99a74" position={[x, 1.5, 0]} line={0.025}>
            <boxGeometry args={[0.07, 3.1, 0.06]} />
          </P>
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <P key={i} color="#e9c49a" position={[0, 0.4 + i * 0.36, 0.02]} rotation={[0, 0, Math.PI / 2]} line={0.02}>
            <cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />
          </P>
        ))}
      </group>
      {[-0.24, 0.24].map((x) => (
        <Dot key={x} color="#c9a24a" position={[x, 0.05, 0.15]}>
          <sphereGeometry args={[0.06, 8, 6]} />
        </Dot>
      ))}
    </group>
  );
}

function Globe({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <P color="#8f5f40" position={[0, 0.03, 0]} line={0.02}>
        <cylinderGeometry args={[0.16, 0.18, 0.06, 14]} />
      </P>
      <P color="#c9a24a" position={[0, 0.18, 0]} line={0.015}>
        <cylinderGeometry args={[0.02, 0.02, 0.28, 6]} />
      </P>
      <P color="#8fb8f5" position={[0, 0.42, 0]} rotation={[0, 0, 0.4]} line={0.025}>
        <sphereGeometry args={[0.22, 18, 14]} />
      </P>
      <Dot color="#7fcfb5" position={[0.06, 0.48, 0.13]} scale={[1, 0.7, 0.5]}>
        <sphereGeometry args={[0.1, 8, 6]} />
      </Dot>
      <Dot color="#f7d774" position={[-0.1, 0.36, 0.14]} scale={[0.7, 1, 0.4]}>
        <sphereGeometry args={[0.07, 8, 6]} />
      </Dot>
      <P color="#c9a24a" position={[0, 0.42, 0]} rotation={[0, 0, 0.4]} line={0.01}>
        <torusGeometry args={[0.255, 0.012, 6, 28]} />
      </P>
    </group>
  );
}

function Window({ x }: { x: number }) {
  return (
    <group position={[x, 3.0, -4.42]}>
      <RB color="#ffffff" size={[2.2, 1.8, 0.1]} r={0.05} line={0.04} />
      <Dot color="#bfe3f5" emissive="#9fd6e8" position={[0, 0, 0.06]}>
        <boxGeometry args={[1.95, 1.55, 0.02]} />
      </Dot>
      <Dot color="#ffffff" position={[0, 0, 0.08]}>
        <boxGeometry args={[0.07, 1.55, 0.02]} />
      </Dot>
      <Dot color="#ffffff" position={[0, 0, 0.08]}>
        <boxGeometry args={[1.95, 0.07, 0.02]} />
      </Dot>
      <Dot color="#fff6e9" position={[-0.45, 0.3, 0.07]} scale={[1, 0.6, 1]}>
        <sphereGeometry args={[0.2, 10, 8]} />
      </Dot>
      <RB color="#e9c49a" position={[0, -0.97, 0.1]} size={[2.5, 0.1, 0.3]} r={0.04} line={0.03} />
      {/* curtains */}
      {[-1, 1].map((s) => (
        <RB key={s} color="#f5a9b8" position={[s * 1.24, 0.05, 0.12]} size={[0.38, 1.9, 0.1]} r={0.06} line={0.03} />
      ))}
      <RB color="#c9a24a" position={[0, 1.0, 0.12]} size={[2.9, 0.06, 0.06]} r={0.02} line={0.02} />
      {/* a soft shaft of daylight falling to the floor */}
      <Glow color="#fff1c8" opacity={0.09} position={[-0.2, -1.8, 2.0]} rotation={[-1.0, 0, 0]}>
        <planeGeometry args={[1.9, 4.0]} />
      </Glow>
    </group>
  );
}

function LibraryDesk() {
  return (
    <group position={[LIB_DESK[0], 0, LIB_DESK[1]]}>
      {/* carcass with drawer fronts and pulls, facing +z */}
      <RB color="#b98560" position={[0, 0.5, 0]} size={[2.2, 1.0, 0.8]} r={0.05} line={0.04} />
      <RB color="#8f5f40" position={[0, 0.06, 0.02]} size={[2.28, 0.12, 0.84]} r={0.03} line={0.03} />
      {[-0.7, 0, 0.7].map((x) => (
        <group key={x}>
          <RB color="#c99a74" position={[x, 0.55, 0.405]} size={[0.62, 0.62, 0.03]} r={0.03} line={0.025} />
          <Dot color="#c9a24a" position={[x, 0.66, 0.43]}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </Dot>
        </group>
      ))}
      <RB color="#8f5f40" position={[0, 1.04, 0]} size={[2.4, 0.08, 0.95]} r={0.035} line={0.03} />
      <RB color="#2f9b78" position={[0.1, 1.085, 0.02]} size={[1.3, 0.012, 0.6]} r={0.01} line={0} />
      {/* returns, an open book, a bell, a pen cup, a small globe and a lamp */}
      {["#f5a9b8", "#f7d774", "#a6dcc8", "#c4bdf2"].map((c, i) => (
        <RB key={c} color={c} position={[-0.8, 1.14 + i * 0.1, 0.05]} rotation={[0, i * 0.3 - 0.3, 0]} size={[0.55 - i * 0.03, 0.09, 0.4]} r={0.02} line={0.015} />
      ))}
      <OpenBook position={[0.0, 1.095, 0.05]} rotation={[0, 0.15, 0]} />
      <P color="#c9a24a" position={[0.45, 1.16, 0.2]} line={0.015}>
        <sphereGeometry args={[0.07, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </P>
      <P color="#9fd6e8" position={[0.2, 1.17, -0.2]} line={0.015}>
        <cylinderGeometry args={[0.07, 0.06, 0.14, 10]} />
      </P>
      {[-0.02, 0.02].map((o, i) => (
        <Dot key={i} color={i ? "#e86f5b" : "#f7d774"} position={[0.2 + o, 1.29, -0.2]} rotation={[0, 0, o * 6]}>
          <cylinderGeometry args={[0.01, 0.01, 0.16, 5]} />
        </Dot>
      ))}
      <BankerLamp position={[0.95, 1.08, -0.2]} />
      <Globe position={[-0.2, 1.08, -0.25]} />
      {/* Quiet please plaque */}
      <RB color="#fff6e9" position={[0.7, 1.12, 0.3]} rotation={[-0.4, 0, 0]} size={[0.5, 0.15, 0.03]} r={0.015} line={0.015} />
      <Sign text="Quiet please" w={0.46} h={0.11} position={[0.7, 1.125, 0.318]} rotation={[-0.4, 0, 0]} />
    </group>
  );
}

function ReadingTable() {
  const cx = (LIB_TABLE[0] + LIB_TABLE[2]) / 2;
  const cz = (LIB_TABLE[1] + LIB_TABLE[3]) / 2;
  return (
    <group position={[cx, 0, cz]}>
      <RB color="#b98560" position={[0, 0.78, 0]} size={[2.0, 0.08, 0.86]} r={0.04} line={0.035} />
      <RB color="#8f5f40" position={[0, 0.7, 0]} size={[1.8, 0.1, 0.7]} r={0.03} line={0.025} />
      {[-0.85, 0.85].flatMap((x) => [-0.32, 0.32].map((z) => <P key={`${x}${z}`} color="#8f5f40" position={[x, 0.37, z]} line={0.025}>
        <cylinderGeometry args={[0.05, 0.04, 0.74, 8]} />
      </P>))}
      <BankerLamp position={[-0.6, 0.82, -0.1]} rotation={[0, 0.5, 0]} />
      <BankerLamp position={[0.7, 0.82, -0.1]} rotation={[0, -0.5, 0]} />
      <OpenBook position={[0.05, 0.84, 0.1]} rotation={[0, 0.2, 0]} cover="#8fb8f5" />
      {["#e86f5b", "#f7d774"].map((c, i) => (
        <RB key={c} color={c} position={[-0.1 + i * 0.05, 0.86 + i * 0.07, -0.18]} rotation={[0, 0.1 * i, 0]} size={[0.34, 0.07, 0.25]} r={0.015} line={0.015} />
      ))}
      <Chair position={[-0.6, 0, 0.92]} rotation={[0, Math.PI, 0]} color="#2f9b78" />
      <Chair position={[0.6, 0, -0.92]} color="#f5a9b8" />
    </group>
  );
}

export function LibrarySet() {
  return (
    <group>
      <Shell floor="#c99068" wall="#e7dcf7" side="#efe4fb" plank="#b67f5a" wain="#9b6c8a" trim="#f4e9ff" rail="#c99a74" />
      {/* rugs */}
      <Rug x={-1.6} z={1.4} r={2.6} a="#8fb8f5" b="#c4d8fa" c="#fff6e9" ring="#f7d774" />
      <RugRect x={-6.4} z={2.7} w={2.2} d={1.7} a="#e86f5b" b="#f5a9b8" ring="#fff6e9" ry={0.9} />
      {LIB_SHELVES.map((s) => (
        <Bookcase key={s.level} {...s} />
      ))}
      <RollingLadder />
      {/* back wall: window, curtains, sconces, diplomas */}
      <Window x={5.2} />
      <Sconce position={[3.6, 2.5, -4.47]} />
      <Sconce position={[6.8, 2.5, -4.47]} />
      <Frame position={[7.4, 3.9, -4.45]} w={0.8} h={1.0} lines={4} accent="#f7d774" />
      <Frame position={[3.55, 4.1, -4.45]} w={0.9} h={0.7} lines={3} accent="#2f9b78" />
      {/* side walls: framed diplomas */}
      {[-1.4, 0.2, 1.8].map((z, i) => (
        <Frame key={z} position={[-7.9, 2.0 + (i % 2) * 0.1, z - 0.8]} rotation={[0, Math.PI / 2, 0]} w={0.8} h={0.62} lines={3} accent="#8fb8f5" />
      ))}
      {[-1.8, -0.5, 0.9].map((z, i) => (
        <Frame key={z} position={[7.9, 1.9 + (i % 2) * 0.15, z]} rotation={[0, -Math.PI / 2, 0]} w={0.9} h={1.1} lines={4} accent="#e86f5b" />
      ))}
      <Sconce position={[7.92, 2.2, -3.2]} rotation={[0, -Math.PI / 2, 0]} />
      <Sconce position={[-7.92, 2.2, -2.2]} rotation={[0, Math.PI / 2, 0]} />
      <LibraryDesk />
      <ReadingTable />
      {/* reading corner: armchair, side table with lamp and a stack of books */}
      <Seat color="#f5a9b8" accent="#e57f98" pillow="#f7d774" w={1.1} position={[-6.5, 0, 2.6]} rotation={[0, 0.9, 0]} />
      <group position={[-5.95, 0, 3.15]}>
        <P color="#8f5f40" position={[0, 0.5, 0]} line={0.025}>
          <cylinderGeometry args={[0.28, 0.28, 0.06, 20]} />
        </P>
        <P color="#8f5f40" position={[0, 0.25, 0]} line={0.02}>
          <cylinderGeometry args={[0.04, 0.07, 0.5, 8]} />
        </P>
        <BankerLamp position={[-0.05, 0.53, 0]} />
        {["#8fb8f5", "#f5a9b8"].map((c, i) => (
          <RB key={c} color={c} position={[0.14, 0.57 + i * 0.07, 0.05]} rotation={[0, i * 0.5, 0]} size={[0.26, 0.06, 0.19]} r={0.015} line={0.015} />
        ))}
      </group>
      <Plant x={6.9} z={2.8} s={1.15} />
      <Plant x={-7.0} z={-3.6} s={0.9} pot="#8fb8f5" />
      <Plant x={3.0} z={-3.35} s={0.7} pot="#f7d774" />
    </group>
  );
}
