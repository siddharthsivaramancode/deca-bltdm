"use client";

import { P } from "../../world/P";
import { useView } from "../../world/view";
import { Clock } from "../Decor";
import { BankerLamp, Beanbag, Chair, Dot, Frame, Mug, OpenBook, RB, Seat, Sign, Spines, WallCase, type Spine, type V3 } from "./kit";

/* The "fill the room" pieces for the Library, Trophy Room, Study Nook and Prep Room: side bookcases, carrels, lockers,
   a fridge and so on. Anything on the front wall (z > 5.9) only shows in the close views. */

const HALF_PI = Math.PI / 2;
const L = -7.98; // left wall face
const R = 7.98; // right wall face
const FRONT = 6.3; // front wall face, with a hand's width to spare for the skirting

function Close({ children }: { children: React.ReactNode }) {
  return useView() === "top" ? null : <>{children}</>;
}

/** A wooden plaque with painted text, hung on the front wall. */
function FrontSign({ x, y, w, h, text, color = "#fff6e9", ink = "#2b2440" }: { x: number; y: number; w: number; h: number; text: string; color?: string; ink?: string }) {
  return (
    <group position={[x, y, FRONT]} rotation={[0, Math.PI, 0]}>
      <RB color={color} size={[w, h, 0.08]} r={0.04} line={0.035} />
      <Sign text={text} w={w * 0.88} h={h * 0.72} color={ink} position={[0, 0, 0.05]} />
    </group>
  );
}

function FrontClock({ x, y, r = 0.4, rim }: { x: number; y: number; r?: number; rim: string }) {
  return (
    <group position={[x, y, FRONT - 0.02]} rotation={[0, Math.PI, 0]}>
      <Clock position={[0, 0, 0]} r={r} rim={rim} />
    </group>
  );
}

/* ---------------- library ---------------- */

function Carrel({ position, chair = "#f5a9b8", shade = "#2f9b78" }: { position: V3; chair?: string; shade?: string }) {
  return (
    <group position={position}>
      <RB color="#c99a74" position={[0, 0.74, 0]} size={[1.2, 0.06, 0.66]} r={0.02} line={0.03} />
      {[-0.55, 0.55].map((x) => (
        <RB key={x} color="#8f5f40" position={[x, 0.36, 0]} size={[0.06, 0.72, 0.6]} r={0.02} line={0.025} />
      ))}
      <RB color="#a98bd6" position={[0, 1.12, 0.31]} size={[1.2, 0.72, 0.05]} r={0.02} line={0.03} />
      {[-0.6, 0.6].map((x) => (
        <RB key={x} color="#c4bdf2" position={[x, 1.0, 0.04]} size={[0.05, 0.5, 0.56]} r={0.02} line={0.025} />
      ))}
      <BankerLamp position={[0.4, 0.77, 0.12]} rotation={[0, -0.5, 0]} shade={shade} />
      <OpenBook position={[-0.15, 0.77, -0.02]} rotation={[0, 0.12, 0]} cover="#8fb8f5" />
      <Chair position={[0, 0, -0.7]} color={chair} />
    </group>
  );
}

function ReturnsCart({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  const stack: [number, number, string][] = [
    [-0.2, 0.62, "#f5a9b8"],
    [-0.18, 0.69, "#f7d774"],
    [0.25, 0.62, "#a6dcc8"],
    [0.2, 0.3, "#c4bdf2"],
    [-0.15, 0.3, "#e86f5b"],
  ];
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0.28, 0.6].map((y) => (
        <RB key={y} color="#8fb8f5" position={[0, y, 0]} size={[1.0, 0.05, 0.5]} r={0.02} line={0.03} />
      ))}
      {[-0.47, 0.47].flatMap((x) => [-0.21, 0.21].map((z) => <RB key={`${x}${z}`} color="#cfd2e0" position={[x, 0.46, z]} size={[0.04, 0.9, 0.04]} r={0.015} line={0.02} />))}
      <RB color="#cfd2e0" position={[-0.5, 0.92, 0]} size={[0.05, 0.05, 0.46]} r={0.02} line={0.02} />
      {[-0.46, 0.46].flatMap((x) => [-0.2, 0.2].map((z) => (
        <Dot key={`${x}${z}`} color="#2b2440" position={[x, 0.06, z]} rotation={[HALF_PI, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 10]} />
        </Dot>
      )))}
      {stack.map(([x, y, c], i) => (
        <RB key={i} color={c} position={[x, y + 0.04, (i % 2) * 0.05]} rotation={[0, i * 0.4, 0]} size={[0.3, 0.07, 0.22]} r={0.015} line={0.015} />
      ))}
      <RB color="#fff6e9" position={[0.5, 0.74, 0.0]} size={[0.02, 0.2, 0.34]} r={0.01} line={0.015} />
    </group>
  );
}

function CardCatalog({ position, ry = 0 }: { position: V3; ry?: number }) {
  const cols = 5;
  const drawers: Spine[] = [];
  const pulls: Spine[] = [];
  const tags: Spine[] = [];
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * 0.29;
      const y = 0.3 + r * 0.38;
      drawers.push({ p: [x, y, 0.255], s: [0.27, 0.34, 0.03], c: (c + r) % 2 ? "#c99a74" : "#d3a982" });
      pulls.push({ p: [x, y - 0.04, 0.285], s: [0.1, 0.03, 0.03], c: "#c9a24a" });
      tags.push({ p: [x, y + 0.07, 0.275], s: [0.11, 0.06, 0.012], c: "#fff6e9" });
    }
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <RB color="#8f5f40" position={[0, 0.47, 0]} size={[1.5, 0.9, 0.5]} r={0.04} line={0.04} />
      <RB color="#6b4a36" position={[0, 0.05, 0.0]} size={[1.54, 0.1, 0.54]} r={0.03} line={0.03} />
      <RB color="#a8714b" position={[0, 0.96, 0]} size={[1.6, 0.06, 0.56]} r={0.03} line={0.03} />
      <Spines items={drawers} />
      <Spines items={pulls} />
      <Spines items={tags} />
      <RB color="#fff6e9" position={[0.45, 1.05, 0.08]} size={[0.24, 0.12, 0.2]} r={0.03} line={0.02} />
      <Mug position={[-0.45, 0.99, 0.0]} color="#f7d774" />
    </group>
  );
}

function NewspaperRack({ position }: { position: V3 }) {
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      {[-0.5, 0.5].map((x) => (
        <RB key={x} color="#8f5f40" position={[x, 0.7, 0]} size={[0.06, 1.4, 0.06]} r={0.02} line={0.025} />
      ))}
      <RB color="#8f5f40" position={[0, 1.4, 0]} size={[1.1, 0.06, 0.08]} r={0.02} line={0.025} />
      <RB color="#8f5f40" position={[0, 0.1, 0]} size={[1.1, 0.1, 0.34]} r={0.03} line={0.025} />
      {["#fff6e9", "#f5d9a8", "#e9f2fb"].map((c, i) => (
        <group key={c} position={[-0.3 + i * 0.3, 1.38, 0.0]} rotation={[0, 0, 0]}>
          <RB color={c} position={[0, -0.4, 0.04 * (i - 1)]} size={[0.26, 0.8, 0.02]} r={0.008} line={0.015} />
          <Dot color="#6e6680" position={[0, -0.12, 0.04 * (i - 1) + 0.012]}>
            <boxGeometry args={[0.2, 0.05, 0.004]} />
          </Dot>
          <Dot color="#b9b2c9" position={[0, -0.3, 0.04 * (i - 1) + 0.012]}>
            <boxGeometry args={[0.2, 0.2, 0.004]} />
          </Dot>
        </group>
      ))}
    </group>
  );
}

export function LibraryExtras() {
  return (
    <group>
      {/* side bookcases */}
      <WallCase position={[L, 0, -2.0]} ry={HALF_PI} w={2.0} h={2.3} seed={2} />
      <WallCase position={[L, 0, 4.5]} ry={HALF_PI} w={2.0} h={2.3} seed={5} />
      <WallCase position={[R, 0, 4.5]} ry={-HALF_PI} w={2.0} h={2.3} seed={7} />
      <CardCatalog position={[7.6, 0, 0.0]} ry={-HALF_PI} />
      {/* study carrels facing the front wall, with their backs to the walkway */}
      <Carrel position={[-3.6, 0, 4.8]} chair="#f5a9b8" />
      <Carrel position={[-2.2, 0, 4.8]} chair="#f7d774" shade="#e86f5b" />
      <Carrel position={[3.0, 0, 4.8]} chair="#a6dcc8" />
      <Carrel position={[4.4, 0, 4.8]} chair="#9fd6e8" shade="#8fb8f5" />
      <ReturnsCart position={[6.3, 0, 4.6]} rotation={0.25} />
      <Close>
        <NewspaperRack position={[-5.6, 0, 5.95]} />
        <WallCase position={[2.3, 0, FRONT]} ry={Math.PI} w={2.4} h={2.5} seed={11} />
        <WallCase position={[-2.3, 0, FRONT]} ry={Math.PI} w={2.4} h={2.5} seed={13} />
        <WallCase position={[6.9, 0, FRONT]} ry={Math.PI} w={1.9} h={2.5} seed={17} />
        <WallCase position={[-6.9, 0, FRONT]} ry={Math.PI} w={1.9} h={2.5} seed={19} />
        <FrontSign x={0} y={3.5} w={2.0} h={0.5} text="Quiet please" color="#f7d774" />
        <FrontClock x={0} y={4.4} rim="#8fb8f5" />
      </Close>
    </group>
  );
}

/* ---------------- trophy room ---------------- */

function Pennants({ x, y }: { x: number; y: number }) {
  const cols = ["#e86f5b", "#f7d774", "#7fcfb5", "#8fb8f5", "#f5a9b8"];
  return (
    <group position={[x, y, FRONT]} rotation={[0, Math.PI, 0]}>
      <RB color="#8f5f40" position={[0, 0.75, 0.02]} size={[1.4, 0.05, 0.05]} r={0.02} line={0.02} />
      {cols.map((c, i) => (
        <group key={c} position={[-0.55 + i * 0.275, 0.72, 0.03]}>
          <mesh position={[0, -0.28, 0]} rotation={[0, 0, -HALF_PI]} scale={[1, 0.34, 1]}>
            <coneGeometry args={[0.42, 0.56, 3]} />
            <meshToonMaterial color={c} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TrophyExtras() {
  return (
    <group>
      {/* side display cases */}
      <WallCase position={[L, 0, -2.2]} ry={HALF_PI} w={2.0} h={2.3} seed={3} fill="trophies" glass wood="#a8714b" dark="#6b4a36" />
      <WallCase position={[R, 0, -2.2]} ry={-HALF_PI} w={2.0} h={2.3} seed={4} fill="trophies" glass wood="#a8714b" dark="#6b4a36" />
      <WallCase position={[L, 0, 4.6]} ry={HALF_PI} w={2.0} h={2.3} seed={6} fill="trophies" glass wood="#a8714b" dark="#6b4a36" />
      <WallCase position={[R, 0, 4.9]} ry={-HALF_PI} w={1.8} h={2.3} seed={8} fill="trophies" glass wood="#a8714b" dark="#6b4a36" />
      {/* team photos from past seasons, on the side walls */}
      {[2.2, 3.05].map((z, i) => (
        <group key={z}>
          <Frame position={[-7.93, 2.35, z]} rotation={[0, HALF_PI, 0]} w={0.7} h={0.56} lines={2} accent={i ? "#e86f5b" : "#f7d774"} />
          <Frame position={[7.93, 2.35, z]} rotation={[0, -HALF_PI, 0]} w={0.7} h={0.56} lines={2} accent={i ? "#8fb8f5" : "#f5a9b8"} />
        </group>
      ))}
      <Close>
        {[-6.9, 6.9].map((x) => (
          <group key={x}>
            {[-0.6, 0.0, 0.6].map((dx, i) => (
              <Frame key={dx} position={[x + dx, 2.0 + (i % 2) * 0.35, FRONT - 0.02]} rotation={[0, Math.PI, 0]} w={0.5} h={0.4 + (i % 2) * 0.1} lines={1} accent={["#e86f5b", "#2f9b78", "#f7c948"][i]} />
            ))}
          </group>
        ))}
        <Pennants x={-2.4} y={2.4} />
        <Pennants x={2.4} y={2.4} />
        <FrontSign x={0} y={3.4} w={2.4} h={0.5} text="Hall of fame" color="#f7c948" />
      </Close>
    </group>
  );
}

/* ---------------- study nook ---------------- */

function MiniFridge({ position }: { position: V3 }) {
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      <RB color="#a6dcc8" position={[0, 0.5, 0]} size={[0.7, 1.0, 0.62]} r={0.07} line={0.04} />
      <RB color="#8fcfb7" position={[0, 0.38, 0.32]} size={[0.62, 0.72, 0.03]} r={0.03} line={0.025} />
      <RB color="#8fcfb7" position={[0, 0.88, 0.32]} size={[0.62, 0.2, 0.03]} r={0.03} line={0.025} />
      <RB color="#fff6e9" position={[0.24, 0.55, 0.36]} size={[0.04, 0.3, 0.04]} r={0.015} line={0.015} />
      {["#f5a9b8", "#f7d774"].map((c, i) => (
        <Dot key={c} color={c} position={[-0.14 + i * 0.2, 0.62, 0.34]} rotation={[0, 0, i * 0.2 - 0.1]}>
          <boxGeometry args={[0.12, 0.12, 0.01]} />
        </Dot>
      ))}
      <RB color="#fff6e9" position={[0, 1.04, 0]} size={[0.74, 0.04, 0.66]} r={0.015} line={0.025} />
      <Mug position={[-0.15, 1.06, 0]} color="#f5a9b8" />
    </group>
  );
}

function SnackTable({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <P color="#c4bdf2" position={[0, 0.72, 0]} line={0.03}>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 24]} />
      </P>
      <P color="#8f5f40" position={[0, 0.36, 0]} line={0.02}>
        <cylinderGeometry args={[0.05, 0.08, 0.72, 8]} />
      </P>
      <P color="#8f5f40" position={[0, 0.03, 0]} line={0.02}>
        <cylinderGeometry args={[0.28, 0.3, 0.06, 18]} />
      </P>
      <P color="#fff6e9" position={[-0.05, 0.78, 0.0]} line={0.02}>
        <cylinderGeometry args={[0.18, 0.12, 0.08, 14]} />
      </P>
      {[0, 1, 2, 3, 4].map((i) => (
        <Dot key={i} color={["#f7d774", "#f5a9b8", "#ffb27a", "#a6dcc8", "#f7d774"][i]} position={[-0.05 + Math.cos(i * 1.4) * 0.07, 0.84, Math.sin(i * 1.4) * 0.07]}>
          <sphereGeometry args={[0.05, 8, 6]} />
        </Dot>
      ))}
      <Mug position={[0.25, 0.75, 0.15]} color="#9fd6e8" />
      <Mug position={[0.2, 0.75, -0.2]} color="#f7d774" />
    </group>
  );
}

function Lantern({ x, z, y = 4.1, color = "#f5a9b8" }: { x: number; z: number; y?: number; color?: string }) {
  const cord = 5.6 - y - 0.25;
  return (
    <group position={[x, y, z]}>
      <Dot color="#2b2440" position={[0, 0.25 + cord / 2, 0]}>
        <cylinderGeometry args={[0.01, 0.01, cord, 5]} />
      </Dot>
      <P color={color} emissive={color} position={[0, 0, 0]} scale={[1, 1.15, 1]} line={0.03}>
        <sphereGeometry args={[0.27, 16, 12]} />
      </P>
      {[-0.1, 0.1].map((o) => (
        <Dot key={o} color="#fff6e9" position={[o, 0, 0]} scale={[0.01, 1.14, 1]}>
          <sphereGeometry args={[0.275, 14, 10]} />
        </Dot>
      ))}
    </group>
  );
}

export function NookExtras() {
  return (
    <group>
      {/* a bookcase on each side wall */}
      <WallCase position={[L, 0, -1.9]} ry={HALF_PI} w={2.0} h={2.0} seed={21} wood="#b9a8e6" dark="#8d7bc4" topColor="#c4bdf2" />
      <WallCase position={[R, 0, 4.6]} ry={-HALF_PI} w={2.0} h={2.0} seed={23} wood="#b9a8e6" dark="#8d7bc4" topColor="#c4bdf2" />
      {/* a sofa corner by the front wall, a snack table and a mini fridge */}
      <Seat color="#f5a9b8" accent="#e57f98" pillow="#c4bdf2" w={2.2} position={[-4.6, 0, 5.9]} rotation={[0, Math.PI, 0]} />
      <SnackTable position={[4.6, 0, 5.1]} />
      <MiniFridge position={[6.5, 0, 6.0]} />
      <Beanbag position={[3.0, 0, 4.6]} color="#a6dcc8" dark="#7fbfa8" />
      <Close>
        <Lantern x={-2.6} z={2.2} color="#f5a9b8" />
        <Lantern x={2.8} z={2.6} y={4.3} color="#f7d774" />
        <Lantern x={0} z={4.2} y={3.9} color="#c4bdf2" />
        <FrontSign x={0} y={3.4} w={2.4} h={0.5} text="Cozy corner" color="#c4bdf2" />
        <Frame position={[-2.4, 2.2, FRONT - 0.02]} rotation={[0, Math.PI, 0]} w={0.9} h={1.1} lines={3} accent="#f5a9b8" />
        <Frame position={[2.4, 2.3, FRONT - 0.02]} rotation={[0, Math.PI, 0]} w={1.1} h={0.8} lines={2} accent="#7fcfb5" />
        <FrontClock x={6.8} y={3.3} r={0.34} rim="#c4bdf2" />
      </Close>
    </group>
  );
}

/* ---------------- prep room ---------------- */

function Lockers({ z0, n = 6 }: { z0: number; n?: number }) {
  const w = 0.42;
  const cols = ["#8fb8f5", "#7fcfb5", "#f7d774", "#f5a9b8", "#c4bdf2", "#ffb27a"];
  const doors: Spine[] = [];
  const handles: Spine[] = [];
  const vents: Spine[] = [];
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.5) * w;
    doors.push({ p: [0.485, 1.0, z], s: [0.03, 1.9, w - 0.03], c: cols[i % cols.length] });
    handles.push({ p: [0.515, 1.0, z + 0.1], s: [0.03, 0.18, 0.03], c: "#cfd2e0" });
    for (let v = 0; v < 3; v++) vents.push({ p: [0.5, 1.7 + v * 0.07, z], s: [0.02, 0.025, 0.2], c: "#2b2440" });
  }
  return (
    <group position={[L, 0, 0]}>
      <RB color="#cfd2e0" position={[0.24, 1.0, z0 + (n * w) / 2]} size={[0.46, 2.0, n * w + 0.06]} r={0.03} line={0.035} />
      <Spines items={doors} />
      <Spines items={vents} />
      <Spines items={handles} />
      <RB color="#a6dcc8" position={[0.24, 2.04, z0 + (n * w) / 2]} size={[0.5, 0.08, n * w + 0.12]} r={0.03} line={0.03} />
    </group>
  );
}

function PrinterStation({ position }: { position: V3 }) {
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      <RB color="#fff6e9" position={[0, 0.7, 0]} size={[1.3, 0.06, 0.62]} r={0.025} line={0.03} />
      {[-0.58, 0.58].map((x) => (
        <RB key={x} color="#7fcfb5" position={[x, 0.34, 0]} size={[0.07, 0.68, 0.54]} r={0.025} line={0.025} />
      ))}
      <RB color="#7fcfb5" position={[0, 0.3, -0.24]} size={[1.1, 0.5, 0.04]} r={0.02} line={0.025} />
      <RB color="#cfd2e0" position={[-0.2, 0.9, 0]} size={[0.62, 0.34, 0.46]} r={0.05} line={0.035} />
      <RB color="#fff6e9" position={[-0.2, 1.1, 0.0]} size={[0.5, 0.05, 0.36]} r={0.015} line={0.02} />
      <RB color="#ffffff" position={[-0.2, 0.78, 0.28]} rotation={[0.3, 0, 0]} size={[0.4, 0.015, 0.22]} r={0.005} line={0.012} />
      <Dot color="#7fcfb5" emissive="#7fcfb5" position={[-0.02, 0.97, 0.237]}>
        <boxGeometry args={[0.06, 0.03, 0.01]} />
      </Dot>
      {[0, 1, 2].map((i) => (
        <RB key={i} color="#ffffff" position={[0.42, 0.76 + i * 0.05, 0.02]} rotation={[0, i * 0.1, 0]} size={[0.32, 0.045, 0.44]} r={0.01} line={0.015} />
      ))}
    </group>
  );
}

function TimerClock({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, FRONT]} rotation={[0, Math.PI, 0]}>
      <RB color="#2b2440" size={[1.5, 0.62, 0.1]} r={0.05} line={0.035} />
      <Dot color="#1b1830" position={[0, 0, 0.055]}>
        <boxGeometry args={[1.34, 0.46, 0.01]} />
      </Dot>
      <Sign text="30:00" w={1.1} h={0.36} color="#ff8f6a" position={[0, 0.0, 0.065]} />
    </group>
  );
}

export function PrepExtras() {
  return (
    <group>
      {/* lockers on the left wall, a binder cabinet on the right */}
      <Lockers z0={-2.0} />
      <WallCase position={[R, 0, -1.15]} ry={-HALF_PI} w={1.5} h={2.0} seed={31} fill="binders" wood="#a6dcc8" dark="#7fcfb5" topColor="#d6efe1" />
      <PrinterStation position={[6.7, 0, 6.0]} />
      <Close>
        <FrontSign x={0} y={3.45} w={2.4} h={0.55} text="Prep Room" color="#a6dcc8" />
        <TimerClock x={2.4} y={3.2} />
        <FrontClock x={-2.4} y={3.2} r={0.38} rim="#7fcfb5" />
        <WallCase position={[-6.9, 0, FRONT]} ry={Math.PI} w={1.9} h={2.3} seed={33} fill="binders" wood="#a6dcc8" dark="#7fcfb5" topColor="#d6efe1" />
        <WallCase position={[-2.3, 0, FRONT]} ry={Math.PI} w={1.9} h={2.0} seed={35} fill="binders" wood="#a6dcc8" dark="#7fcfb5" topColor="#d6efe1" />
        <Frame position={[2.4, 1.9, FRONT - 0.02]} rotation={[0, Math.PI, 0]} w={1.0} h={0.8} lines={3} accent="#f7d774" />
      </Close>
    </group>
  );
}
