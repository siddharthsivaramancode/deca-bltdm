"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { P } from "../../world/P";
import { INK, toon } from "../../world/toon";
import { useView } from "../../world/view";
import { Sign } from "../LibrarySet";
import { Apple, Bell, Books, Bookshelf, Bulletin, Cable, Chair, Desk, DeskLamp, Flag, FloorPlant, PaperStack, PencilCup, Picture, RB, Rug, Stool, WallTrim } from "./Kit";

/* The Test Hall (a proper classroom) and the Drill Hall (a coach's training gym). The floor slab,
   back wall and the proctor / drill-stand positions are the same as before so spots, collision
   boxes and the NPC stay lined up. */

/** Where the student desks go: two columns of four, set in Kit-built rows. */
const DESK_XS = [-3.9, -1.3, 1.3, 3.9];
const DESK_ZS = [0.0, 1.8];

function Shell({ floor, wall }: { floor: string; wall: string }) {
  // in the closed-in views the Enclosure's walls (inner face at x = +-8.0) take over, so these
  // low side walls step back behind them (they still plug the gap at the back corners)
  const sx = useView() === "top" ? 8.1 : 8.155;
  return (
    <group>
      <P color={floor} position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      <P color={wall} position={[0, 2.6, -5.2]} line={0.05}>
        <boxGeometry args={[16, 5.6, 0.25]} />
      </P>
      {[-1, 1].map((s) => (
        <P key={s} color="#f3dcc6" position={[s * sx, 1.2, -0.5]} line={0.05}>
          <boxGeometry args={[0.25, 2.4, 12]} />
        </P>
      ))}
    </group>
  );
}

/** Chalk writing on the board: a heading and a few ruled lines. */
function ChalkBoard() {
  return (
    <group position={[0, 2.55, -5.0]}>
      <RB size={[6.5, 2.5, 0.08]} r={0.05} color="#b98560" line={0.04} />
      <RB size={[6.1, 2.1, 0.06]} r={0.03} color="#3e5c50" position={[0, 0, 0.025]} line={0} />
      <Sign text="Chapter 6: Contracts" w={3.2} h={0.5} color="#fff6e9" position={[-0.8, 0.62, 0.062]} />
      {[0.1, -0.2, -0.5].map((y, i) => (
        <mesh key={y} position={[-1.3 + i * 0.25, y, 0.062]} material={toon("#d7e8de")}>
          <boxGeometry args={[2.6 - i * 0.55, 0.045, 0.005]} />
        </mesh>
      ))}
      {/* a little chalk diagram */}
      <mesh position={[1.9, -0.15, 0.062]} rotation={[0, 0, Math.PI / 4]} material={toon("#f7d774")}>
        <boxGeometry args={[0.7, 0.045, 0.005]} />
      </mesh>
      <mesh position={[1.9, -0.15, 0.062]} rotation={[0, 0, -Math.PI / 4]} material={toon("#f7d774")}>
        <boxGeometry args={[0.7, 0.045, 0.005]} />
      </mesh>
      {/* tray with chalk and an eraser */}
      <RB size={[6.5, 0.09, 0.2]} r={0.03} color="#8f5f40" position={[0, -1.3, 0.1]} line={0.03} />
      {[-0.4, -0.25, 0.1].map((x, i) => (
        <mesh key={x} position={[x, -1.23, 0.12]} rotation={[0, i * 0.5, Math.PI / 2]} material={toon(i === 1 ? "#f5a9b8" : "#ffffff")}>
          <cylinderGeometry args={[0.018, 0.018, 0.12, 6]} />
        </mesh>
      ))}
      <RB size={[0.22, 0.06, 0.09]} r={0.02} color="#f7d774" position={[1.2, -1.22, 0.12]} line={0.012} />
    </group>
  );
}

export function TestSet() {
  return (
    <group>
      <Shell floor="#d9b48c" wall="#fbeedd" />
      <WallTrim position={[0, 0, -5.05]} len={16} wain={1.1} top={5.4} color="#d9b48c" panelEvery={1.6} />
      <WallTrim position={[-7.995, 0, -0.5]} rotation={Math.PI / 2} len={12} wain={0.8} top={2.4} color="#e0c3a2" panelEvery={1.5} />
      <WallTrim position={[7.995, 0, -0.5]} rotation={-Math.PI / 2} len={12} wain={0.8} top={2.4} color="#e0c3a2" panelEvery={1.5} />
      <ChalkBoard />
      {/* the aisle runner and a mat in front of the proctor */}
      <Rug position={[0, 0, 3.6]} w={1.2} d={3.4} field="#9fd6e8" border="#fff6e9" />
      <Rug position={[0, 0, -1.5]} w={3.6} d={1.5} field="#c4bdf2" border="#fff6e9" stripe="#f7d774" />

      {/* proctor's desk: a big office desk with a drawer pedestal facing the room */}
      <group position={[0, 0, -2.9]}>
        <RB size={[2.7, 0.07, 0.85]} r={0.03} color="#8f5f40" position={[0, 1.03, 0]} line={0.035} />
        <RB size={[2.5, 0.96, 0.7]} r={0.04} color="#b98560" position={[0, 0.48, 0]} line={0.04} />
        {[-0.85, 0, 0.85].map((x) => (
          <group key={x} position={[x, 0.5, 0.36]}>
            <RB size={[0.74, 0.7, 0.03]} r={0.02} color="#a8734f" line={0.015} />
            <RB size={[0.5, 0.42, 0.02]} r={0.015} color="#c99a74" position={[0, 0, 0.02]} line={0.01} />
            <RB size={[0.16, 0.035, 0.03]} r={0.012} color="#f7d774" position={[0, 0.18, 0.04]} line={0.01} />
          </group>
        ))}
        <RB size={[2.7, 0.08, 0.1]} r={0.03} color="#a8734f" position={[0, 0.04, 0.34]} line={0.02} />
        {/* what's on it */}
        <DeskLamp position={[-1.0, 1.065, -0.15]} rotation={0.4} />
        <PaperStack position={[0.4, 1.065, -0.05]} n={5} rotation={0.15} />
        <PaperStack position={[0.62, 1.065, 0.05]} n={2} rotation={-0.3} color="#fff6e9" />
        <PencilCup position={[1.05, 1.065, -0.15]} />
        <Bell position={[-0.35, 1.065, 0.18]} />
        <Apple position={[1.1, 1.065, 0.2]} />
        <RB size={[0.6, 0.14, 0.04]} r={0.015} color="#f7d774" position={[-0.1, 1.15, 0.3]} rotation={[-0.35, 0, 0]} line={0.02} />
        <Sign text="Proctor" w={0.46} h={0.1} position={[-0.1, 1.15, 0.325]} />
        <Cable pts={[[-1.0, 1.07, -0.15], [-1.2, 1.02, -0.35], [-1.3, 0.2, -0.38], [-1.6, 0.012, -0.4], [-2.4, 0.012, -0.2]]} />
      </group>

      {/* student desks and chairs */}
      {DESK_ZS.flatMap((z) =>
        DESK_XS.map((x) => {
          const mine = z === 1.8 && x === -1.3 ? "#7fcfb5" : z === 1.8 && x === 1.3 ? "#f7c948" : undefined;
          return (
            <group key={`${x}${z}`}>
              <Desk position={[x, 0, z]} w={1.15} d={0.72} top={mine ? "#fff6e9" : "#e9c49a"} />
              <Chair position={[x, 0, z + 0.62]} color={mine ?? "#c4bdf2"} rotation={((x * 7 + z * 3) % 5) * 0.03 - 0.06} />
              {mine ? (
                <>
                  <RB size={[0.42, 0.012, 0.56]} r={0.005} color="#ffffff" position={[x, 0.762, z]} rotation={[0, 0.1, 0]} line={0.01} />
                  <mesh position={[x + 0.3, 0.775, z + 0.05]} rotation={[0, 0.5, Math.PI / 2]} material={toon("#f7c948")}>
                    <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
                  </mesh>
                </>
              ) : (
                (x + z * 3) % 2 === 0 && <PaperStack position={[x - 0.1, 0.75, z]} n={1} rotation={x * 0.4} />
              )}
            </group>
          );
        }),
      )}

      {/* back wall: bulletin board, shelves, a framed motto */}
      <Bulletin position={[-4.35, 2.55, -5.0]} w={1.5} h={1.0} seed={3} title="Notices" />
      <Picture position={[4.2, 3.9, -5.02]} w={1.0} h={0.75} frame="#a8734f" />
      <Bookshelf position={[-6.55, 0, -4.82]} w={1.5} h={1.8} rows={4} seed={2} />
      <Bookshelf position={[6.6, 0, -4.82]} w={1.4} h={1.5} rows={3} seed={5} wood="#a8734f" />
      <FloorPlant position={[-5.2, 0, -4.6]} s={1.0} pot="#f5a9b8" />
      <FloorPlant position={[5.35, 0, -4.6]} s={0.9} pot="#9fd6e8" />
      {/* cubby shelf on the right wall, a flag in the corner */}
      <Flag position={[-7.3, 0, -4.4]} color="#8fb8f5" h={2.4} />
      <Stool position={[7.05, 0, 3.9]} color="#f7d774" h={0.5} />
      <group position={[7.7, 0, 3.0]}>
        <RB size={[0.5, 0.95, 1.5]} r={0.04} color="#c99a74" position={[0, 0.475, 0]} line={0.03} />
        {[-0.5, 0, 0.5].map((z) => (
          <RB key={z} size={[0.04, 0.8, 0.44]} r={0.01} color="#8f5f40" position={[-0.22, 0.48, z + 0.25]} line={0.01} />
        ))}
        <Books position={[-0.2, 0.95, -0.5]} rotation={Math.PI / 2} width={0.9} seed={9} tall={0.26} />
      </group>
    </group>
  );
}

/* ---------------- the Drill Hall ---------------- */

function Hand() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = -clock.elapsedTime * 2;
  });
  return (
    <mesh ref={ref} position={[0, 0, 0.1]} material={toon("#e86f5b")}>
      <boxGeometry args={[0.05, 1.2, 0.02]} />
    </mesh>
  );
}

function Stopwatch() {
  return (
    <group position={[0, 3.4, -5.0]}>
      <P color="#fff6e9" rotation={[Math.PI / 2, 0, 0]} line={0.05}>
        <cylinderGeometry args={[0.95, 0.95, 0.16, 40]} />
      </P>
      <P color="#e86f5b" rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} line={0.02}>
        <torusGeometry args={[0.88, 0.07, 8, 40]} />
      </P>
      <P color="#e86f5b" position={[0, 1.08, 0]} line={0.03}>
        <cylinderGeometry args={[0.14, 0.14, 0.26, 12]} />
      </P>
      <P color="#c0c6cf" position={[0.72, 0.78, 0]} rotation={[0, 0, -0.78]} line={0.025}>
        <cylinderGeometry args={[0.07, 0.07, 0.18, 10]} />
      </P>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[Math.sin((i / 12) * 6.283) * 0.72, Math.cos((i / 12) * 6.283) * 0.72, 0.09]} rotation={[0, 0, -(i / 12) * 6.283]} material={toon(INK)}>
          <boxGeometry args={[i % 3 ? 0.04 : 0.07, i % 3 ? 0.14 : 0.22, 0.012]} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.1]} material={toon(INK)}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 12]} />
      </mesh>
      <Hand />
    </group>
  );
}

function Easel() {
  return (
    <group position={[-2.6, 0, -1.5]} rotation={[0, 0.35, 0]}>
      {[-0.55, 0.55].map((x) => (
        <P key={x} color="#8f5f40" position={[x, 0.95, -0.05]} rotation={[0.1, 0, 0]} line={0.02}>
          <boxGeometry args={[0.07, 1.9, 0.07]} />
        </P>
      ))}
      <P color="#8f5f40" position={[0, 0.8, -0.38]} rotation={[-0.4, 0, 0]} line={0.02}>
        <boxGeometry args={[0.07, 1.7, 0.07]} />
      </P>
      <RB size={[1.3, 1.15, 0.04]} r={0.02} color="#ffffff" position={[0, 1.4, 0.05]} line={0.03} />
      <RB size={[1.34, 0.06, 0.07]} r={0.02} color="#8f5f40" position={[0, 2.0, 0.05]} line={0.02} />
      <RB size={[1.4, 0.07, 0.14]} r={0.025} color="#8f5f40" position={[0, 0.78, 0.1]} line={0.02} />
      <Sign text="Drill 10" w={0.9} h={0.3} color="#e86f5b" position={[0, 1.78, 0.076]} />
      {[0.2, -0.02, -0.24].map((y, i) => (
        <mesh key={y} position={[-0.05 - i * 0.04, 1.4 + y - 0.05, 0.075]} material={toon(i === 1 ? "#3a8dde" : "#e86f5b")}>
          <boxGeometry args={[0.8 - i * 0.12, 0.05, 0.006]} />
        </mesh>
      ))}
      <RB size={[0.14, 0.04, 0.05]} r={0.015} color="#3a8dde" position={[0.4, 0.84, 0.12]} line={0.01} />
    </group>
  );
}

function Cone({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <RB size={[0.4, 0.04, 0.4]} r={0.015} color="#f2a65a" position={[0, 0.02, 0]} line={0.02} />
      <P color="#f2a65a" position={[0, 0.27, 0]} line={0.03}>
        <coneGeometry args={[0.17, 0.5, 14]} />
      </P>
      <mesh position={[0, 0.26, 0]} material={toon("#fff6e9")}>
        <cylinderGeometry args={[0.108, 0.125, 0.09, 14]} />
      </mesh>
    </group>
  );
}

/** A wall of padded mats, like a gym's lower wall. */
function PadWall({ position, rotation = 0, len, colors }: { position: V3p; rotation?: number; len: number; colors: string[] }) {
  const n = Math.round(len / 1.0);
  const pw = len / n;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <RB key={i} size={[pw - 0.04, 1.25, 0.1]} r={0.05} color={colors[i % colors.length]} position={[-len / 2 + pw * (i + 0.5), 0.625, 0.05]} line={0.025} />
      ))}
      <RB size={[len, 0.05, 0.14]} r={0.02} color="#fff6e9" position={[0, 1.27, 0.07]} line={0.015} />
    </group>
  );
}
type V3p = [number, number, number];

export function DrillSet() {
  return (
    <group>
      <Shell floor="#e9c49a" wall="#fbeedd" />
      <PadWall position={[0, 0, -5.075]} len={16} colors={["#f7d774", "#e86f5b"]} />
      <WallTrim position={[0, 0, -5.07]} len={16} wain={0} top={5.4} crownOn color="#fbeedd" panelEvery={4} />
      <PadWall position={[-7.99, 0, -0.5]} rotation={Math.PI / 2} len={12} colors={["#f7d774", "#e86f5b"]} />
      <PadWall position={[7.99, 0, -0.5]} rotation={-Math.PI / 2} len={12} colors={["#f7d774", "#e86f5b"]} />

      <Stopwatch />
      <Easel />

      {/* a whiteboard of today's reps, right of the clock */}
      <group position={[-4.9, 2.2, -5.0]}>
        <RB size={[2.5, 1.5, 0.06]} r={0.03} color="#c0c6cf" line={0.03} />
        <RB size={[2.34, 1.34, 0.04]} r={0.02} color="#ffffff" position={[0, 0, 0.015]} line={0} />
        <Sign text="Today's reps" w={1.6} h={0.3} color="#3a8dde" position={[-0.1, 0.45, 0.04]} />
        {[0.1, -0.15, -0.4].map((y, i) => (
          <mesh key={y} position={[-0.3, y, 0.04]} material={toon(i === 0 ? "#e86f5b" : "#2b2540")}>
            <boxGeometry args={[1.4 - i * 0.3, 0.04, 0.004]} />
          </mesh>
        ))}
        {[0.8, 0.9, 1.0].map((x, i) => (
          <mesh key={x} position={[x - 0.1, 0.55 - i * 0.2, 0.04]} material={toon(["#e86f5b", "#7fcfb5", "#f7d774"][i])}>
            <cylinderGeometry args={[0.04, 0.04, 0.02, 10]} />
          </mesh>
        ))}
      </group>
      {/* hooks with jump ropes, towels and a whistle */}
      <group position={[3.0, 2.2, -5.0]}>
        <RB size={[2.0, 0.12, 0.08]} r={0.03} color="#8f5f40" line={0.025} />
        {[-0.7, -0.2, 0.3, 0.8].map((x, i) => (
          <group key={x} position={[x, 0, 0.08]}>
            <mesh material={toon("#c0c6cf")}>
              <sphereGeometry args={[0.05, 8, 6]} />
            </mesh>
            {i === 0 && (
              <P color="#e86f5b" position={[0, -0.35, 0.02]} line={0.015}>
                <torusGeometry args={[0.25, 0.025, 6, 20]} />
              </P>
            )}
            {i === 1 && <RB size={[0.34, 0.6, 0.04]} r={0.02} color="#9fd6e8" position={[0, -0.35, 0.03]} line={0.02} />}
            {i === 2 && (
              <P color="#f7d774" position={[0, -0.28, 0.02]} line={0.015}>
                <torusGeometry args={[0.2, 0.03, 6, 20]} />
              </P>
            )}
            {i === 3 && <RB size={[0.34, 0.5, 0.04]} r={0.02} color="#a6dcc8" position={[0, -0.3, 0.03]} line={0.02} />}
          </group>
        ))}
      </group>
      <Bulletin position={[6.1, 2.2, -5.0]} w={1.3} h={1.1} seed={7} />
      <Picture position={[-1.8, 4.5, -5.02]} w={1.1} h={0.7} frame="#e86f5b" sky="#9fd6e8" />

      {/* floor markings and a mat */}
      <Rug position={[0, 0, 4.7]} w={3.2} d={1.5} field="#e86f5b" border="#fff6e9" stripe="#f7d774" />
      <Rug position={[-5.2, 0, 3.4]} w={1.7} d={2.4} field="#7fcfb5" border="#fff6e9" rotation={0.1} />
      {/* rolled yoga mats and a crate of balls */}
      {["#f5a9b8", "#9fd6e8", "#c4bdf2"].map((c, i) => (
        <P key={c} color={c} position={[-5.9 + i * 0.28, 0.14, 3.4 + (i % 2) * 0.1]} rotation={[Math.PI / 2, 0, 0]} line={0.015}>
          <cylinderGeometry args={[0.13, 0.13, 1.1, 12]} />
        </P>
      ))}
      <group position={[5.3, 0, 3.7]}>
        <RB size={[0.7, 0.3, 0.5]} r={0.05} color="#8f5f40" position={[0, 0.15, 0]} line={0.025} />
        {[[-0.15, 0.1], [0.12, 0.05], [0, -0.1]].map(([x, z], i) => (
          <P key={i} color={["#e86f5b", "#f7d774", "#9fd6e8"][i]} position={[x, 0.38, z]} line={0.015}>
            <sphereGeometry args={[0.13, 12, 10]} />
          </P>
        ))}
      </group>
      {[-5.5, -4.3, 4.3, 5.5].map((x) => (
        <Cone key={x} x={x} z={3.2} />
      ))}
      <FloorPlant position={[7.1, 0, -3.9]} s={0.95} pot="#e86f5b" />
      <Flag position={[-7.2, 0, -4.2]} color="#e86f5b" h={2.6} />
      <Cable pts={[[2.6, 0.012, -4.2], [2.0, 0.012, -2.8], [1.2, 0.012, -1.0], [0.9, 0.012, 0.6]]} />

      {/* the drill stand: a sloped lectern with a mic, a timer and the rep sheet */}
      <group position={[0, 0, 1.1]}>
        <RB size={[2.0, 1.0, 0.5]} r={0.05} color="#f7d774" position={[0, 0.5, 0]} line={0.045} />
        {[-0.5, 0.5].map((x) => (
          <RB key={x} size={[0.8, 0.7, 0.03]} r={0.02} color="#e9c04a" position={[x, 0.5, 0.265]} line={0.015} />
        ))}
        <RB size={[0.5, 0.18, 0.03]} r={0.02} color="#e86f5b" position={[0, 0.5, 0.27]} line={0.02} />
        <Sign text="Drill" w={0.4} h={0.12} color="#fff6e9" position={[0, 0.5, 0.29]} />
        <RB size={[2.2, 0.08, 0.65]} r={0.035} color="#fff6e9" position={[0, 1.04, 0]} line={0.03} />
        <group position={[0, 1.08, 0.02]} rotation={[-0.2, 0, 0]}>
          <RB size={[0.5, 0.012, 0.36]} r={0.005} color="#ffffff" line={0.008} />
        </group>
        {/* the timer, with a lit face */}
        <group position={[0.75, 1.08, -0.05]}>
          <RB size={[0.36, 0.14, 0.22]} r={0.03} color="#3a3554" position={[0, 0.07, 0]} line={0.02} />
          <mesh position={[0, 0.08, 0.115]} material={toon("#7fe0b8", "#7fe0b8")}>
            <boxGeometry args={[0.26, 0.07, 0.006]} />
          </mesh>
        </group>
        <group position={[-0.7, 1.08, 0.0]}>
          <P color="#3a3554" position={[0, 0.02, 0]} line={0.012}>
            <cylinderGeometry args={[0.07, 0.08, 0.04, 12]} />
          </P>
          <mesh position={[0, 0.2, 0]} material={toon(INK)}>
            <cylinderGeometry args={[0.01, 0.01, 0.4, 6]} />
          </mesh>
          <P color="#2b2540" position={[0, 0.42, 0]} line={0.012}>
            <sphereGeometry args={[0.05, 10, 8]} />
          </P>
        </group>
      </group>
    </group>
  );
}
