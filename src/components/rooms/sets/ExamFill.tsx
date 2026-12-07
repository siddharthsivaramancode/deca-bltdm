"use client";

import { P } from "../../world/P";
import { INK, toon } from "../../world/toon";
import { useView } from "../../world/view";
import { Sign } from "../LibrarySet";
import { Chair, Desk, Flag, FloorPlant, PaperStack, Picture, Plant, RB, type V3 } from "./Kit";
import { Clock, CoatRack, Laptop, Poster, StudioCam, Trophy, WaterCooler } from "../Decor";

/* The "second half" of the test, drill, court and buzzer rooms: side furniture, front-half furniture
   and, in the close views only, the things hung on the front wall (z 6.4) and the exit sign. Every
   solid floor item here has a matching box in DECOR_BOXES (Decor.tsx). */

/** Renders its children only in the close views (first / third / front). */
export function Inside({ children }: { children: React.ReactNode }) {
  return useView() === "top" ? null : <>{children}</>;
}

/** A frame of reference on the front wall: local +z points into the room, local origin on the wall. */
function FrontWall({ x = 0, y = 0, children }: { x?: number; y?: number; children: React.ReactNode }) {
  return (
    <group position={[x, y, 6.385]} rotation={[0, Math.PI, 0]}>
      {children}
    </group>
  );
}

function ExitSign() {
  return (
    <FrontWall x={0} y={3.0}>
      <RB size={[0.76, 0.26, 0.06]} r={0.03} color="#4fa87f" emissive="#4fa87f" position={[0, 0, 0.03]} line={0.02} />
      <Sign text="EXIT" w={0.5} h={0.16} color="#fff6e9" position={[0, 0, 0.065]} />
    </FrontWall>
  );
}

/* ---------------- shared furniture ---------------- */

/** A run of tall lockers. Local +z is the front; each is 0.7 wide, 0.5 deep, 1.9 tall. */
function Lockers({ position, rotation = 0, n = 4, colors }: { position: V3; rotation?: number; n?: number; colors: string[] }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const x = (i - (n - 1) / 2) * 0.72;
        return (
          <group key={i} position={[x, 0, 0]}>
            <RB size={[0.7, 1.9, 0.5]} r={0.03} color={colors[i % colors.length]} position={[0, 0.95, 0]} line={0.03} />
            <RB size={[0.58, 1.74, 0.03]} r={0.02} color="#fff6e9" position={[0, 0.98, 0.26]} line={0.012} />
            {[1.55, 1.48, 1.41].map((y) => (
              <mesh key={y} position={[0, y, 0.28]} material={toon(INK)}>
                <boxGeometry args={[0.36, 0.02, 0.01]} />
              </mesh>
            ))}
            <RB size={[0.05, 0.14, 0.04]} r={0.015} color="#f7d774" position={[0.2, 1.0, 0.29]} line={0.01} />
          </group>
        );
      })}
    </group>
  );
}

/** A two-shelf supply cart with a handle, wheels, paper reams and a box of markers. */
function SupplyCart({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0.3, 0.72].map((y) => (
        <RB key={y} size={[0.95, 0.05, 0.55]} r={0.02} color="#9fd6e8" position={[0, y, 0]} line={0.025} />
      ))}
      {[-0.44, 0.44].map((x) =>
        [-0.24, 0.24].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.5, z]} material={toon(INK)}>
            <cylinderGeometry args={[0.018, 0.018, 0.5, 6]} />
          </mesh>
        )),
      )}
      {[-0.4, 0.4].map((x) =>
        [-0.22, 0.22].map((z) => (
          <P key={`${x}${z}`} color="#3a3554" position={[x, 0.07, z]} rotation={[0, 0, Math.PI / 2]} line={0.01}>
            <cylinderGeometry args={[0.06, 0.06, 0.05, 10]} />
          </P>
        )),
      )}
      <mesh position={[0, 0.98, -0.27]} rotation={[0, 0, Math.PI / 2]} material={toon(INK)}>
        <cylinderGeometry args={[0.018, 0.018, 0.9, 6]} />
      </mesh>
      {[-0.44, 0.44].map((x) => (
        <mesh key={x} position={[x, 0.86, -0.27]} material={toon(INK)}>
          <cylinderGeometry args={[0.018, 0.018, 0.28, 6]} />
        </mesh>
      ))}
      <PaperStack position={[-0.22, 0.745, 0]} n={5} rotation={0.2} />
      <RB size={[0.34, 0.12, 0.26]} r={0.02} color="#f7d774" position={[0.25, 0.8, 0.02]} line={0.02} />
      <RB size={[0.4, 0.2, 0.3]} r={0.03} color="#f5a9b8" position={[-0.2, 0.43, 0]} line={0.02} />
      <RB size={[0.3, 0.14, 0.34]} r={0.03} color="#c4bdf2" position={[0.25, 0.37, 0.02]} rotation={[0, 0.3, 0]} line={0.02} />
    </group>
  );
}

/** A little recycling bin: green drum, white band, flat lid with a slot. */
function Recycler({ position, color = "#7fcfb5" }: { position: V3; color?: string }) {
  return (
    <group position={position}>
      <P color={color} position={[0, 0.3, 0]} line={0.025}>
        <cylinderGeometry args={[0.25, 0.21, 0.6, 16]} />
      </P>
      <mesh position={[0, 0.32, 0]} material={toon("#fff6e9")}>
        <cylinderGeometry args={[0.2505, 0.2305, 0.14, 16, 1, true]} />
      </mesh>
      <P color="#4fa87f" position={[0, 0.63, 0]} line={0.02}>
        <cylinderGeometry args={[0.27, 0.27, 0.05, 16]} />
      </P>
      <mesh position={[0, 0.66, 0.04]} material={toon(INK)}>
        <boxGeometry args={[0.28, 0.02, 0.05]} />
      </mesh>
    </group>
  );
}

/** A rail of coat hooks on a wall (local +z is into the room) with a few jackets and a bag. */
function CoatHooks({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  const jackets = ["#e86f5b", "#8fb8f5", "#f7d774"];
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[1.6, 0.16, 0.05]} r={0.02} color="#8f5f40" position={[0, 0, 0.025]} line={0.02} />
      {[-0.6, -0.3, 0, 0.3, 0.6].map((x, i) => (
        <group key={x} position={[x, 0, 0.06]}>
          <mesh material={toon("#c0c6cf")}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </mesh>
          {i % 2 === 0 && <RB size={[0.34, 0.78, 0.1]} r={0.04} color={jackets[(i / 2) | 0]} position={[0, -0.42, 0.06]} line={0.02} />}
        </group>
      ))}
    </group>
  );
}

/** Stepped bleachers. Local +z is where the seated people look; local x runs along the rows. */
function Bleachers({ position, rotation = 0, len = 2, tiers = 3, color = "#c99a74", plank = "#e9c49a" }: { position: V3; rotation?: number; len?: number; tiers?: number; color?: string; plank?: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {Array.from({ length: tiers }, (_, i) => {
        const h = 0.38 * (i + 1);
        return (
          <group key={i}>
            <RB size={[len, h - 0.05, 0.56]} r={0.025} color={color} position={[0, (h - 0.05) / 2, -(i * 0.6 + 0.3)]} line={0.03} />
            <RB size={[len + 0.06, 0.06, 0.6]} r={0.025} color={plank} position={[0, h - 0.02, -(i * 0.6 + 0.3)]} line={0.03} />
          </group>
        );
      })}
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.05, 0.9, 0.05]} r={0.02} color="#8f5f40" position={[s * (len / 2 + 0.03), 0.38 * tiers + 0.45, -tiers * 0.6 + 0.1]} line={0.015} />
      ))}
    </group>
  );
}

/** A duffel bag: rounded body, a lighter zip band, a strap. */
function GymBag({ position, rotation = 0, color }: { position: V3; rotation?: number; color: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[0.72, 0.3, 0.32]} r={0.12} color={color} position={[0, 0.15, 0]} line={0.02} />
      <RB size={[0.5, 0.025, 0.1]} r={0.01} color="#fff6e9" position={[0, 0.3, 0]} line={0.01} />
      <mesh position={[0, 0.36, 0]} rotation={[0, 0, Math.PI]} material={toon(INK)}>
        <torusGeometry args={[0.14, 0.016, 4, 12, Math.PI]} />
      </mesh>
    </group>
  );
}

/** Stacked foam jump boxes in three heights. */
function PlyoBoxes({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[0.7, 0.3, 0.7]} r={0.05} color="#e86f5b" position={[-0.34, 0.15, 0.1]} line={0.03} />
      <RB size={[0.7, 0.5, 0.7]} r={0.05} color="#f7d774" position={[0.36, 0.25, 0]} line={0.03} />
      <RB size={[0.7, 0.3, 0.7]} r={0.05} color="#9fd6e8" position={[0.36, 0.65, 0]} rotation={[0, 0.15, 0]} line={0.03} />
    </group>
  );
}

/** A bit of audience: a body, a head, and a raised arm (for the show). */
function Fan({ position, color, rotation = 0 }: { position: V3; color: string; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RB size={[0.3, 0.4, 0.2]} r={0.08} color={color} position={[0, 0.2, 0]} line={0.02} />
      <P color="#f5d3b8" position={[0, 0.52, 0]} line={0.02}>
        <sphereGeometry args={[0.12, 12, 10]} />
      </P>
      <P color={color} position={[0.17, 0.5, 0]} rotation={[0, 0, -0.3]} line={0.012}>
        <capsuleGeometry args={[0.04, 0.2, 3, 6]} />
      </P>
    </group>
  );
}

/* ---------------- Test Hall ---------------- */

export function TestFill() {
  return (
    <group>
      {/* left wall: lockers past the window, coat hooks between the windows */}
      <Lockers position={[-7.72, 0, 4.5]} rotation={Math.PI / 2} n={3} colors={["#f5a9b8", "#9fd6e8", "#f7d774"]} />
      <CoatHooks position={[-7.93, 1.55, 0.15]} rotation={Math.PI / 2} />
      <Recycler position={[-7.1, 0, 2.95]} color="#7fcfb5" />
      {/* right wall: a supply cart, a recycling bin, a spare backpack */}
      <SupplyCart position={[7.0, 0, 0.85]} rotation={Math.PI / 2} />
      <Recycler position={[7.05, 0, 5.2]} color="#8fb8f5" />
      {/* front half: the sign-in table with the test booklets, plants by the door */}
      <Desk kind="office" position={[-4.6, 0, 5.25]} rotation={Math.PI} w={1.5} d={0.7} top="#e9c49a" />
      <PaperStack position={[-4.9, 0.75, 5.25]} n={5} rotation={0.2} />
      <PaperStack position={[-4.3, 0.75, 5.2]} n={3} rotation={-0.3} color="#fff6e9" />
      <Chair position={[-4.6, 0, 5.85]} rotation={0} color="#7fcfb5" />
      <FloorPlant position={[-1.7, 0, 6.0]} s={0.9} pot="#f5a9b8" />
      <FloorPlant position={[1.7, 0, 6.0]} s={0.9} pot="#a6dcc8" />
      <Flag position={[4.9, 0, 5.4]} color="#e86f5b" h={2.2} />
      <Inside>
        <ExitSign />
        <FrontWall x={0} y={4.25}>
          <Clock position={[0, 0, 0.06]} r={0.45} rim="#f5a9b8" />
        </FrontWall>
        <FrontWall x={-2.6} y={2.9}>
          <Poster position={[0, 0, 0.03]} rotation={[0, 0, 0.03]} w={1.2} h={1.5} bg="#fff6e9" text="Eyes on your own paper" stripe="#9fd6e8" />
        </FrontWall>
        <FrontWall x={2.6} y={2.9}>
          <Poster position={[0, 0, 0.03]} rotation={[0, 0, -0.03]} w={1.2} h={1.5} bg="#f7d774" text="Good luck" stripe="#e86f5b" />
        </FrontWall>
        <FrontWall x={6.6} y={2.8}>
          <Picture position={[0, 0, 0.03]} w={1.1} h={0.8} frame="#a8734f" />
        </FrontWall>
        <FrontWall x={-6.6} y={2.8}>
          <Picture position={[0, 0, 0.03]} w={1.1} h={0.8} frame="#a8734f" sky="#f5a9b8" />
        </FrontWall>
      </Inside>
    </group>
  );
}

/* ---------------- Drill Hall ---------------- */

export function DrillFill() {
  return (
    <group>
      {/* bleachers on the right, a cooler by the door, a stack of jump boxes and gym bags */}
      <Bleachers position={[6.1, 0, 4.75]} rotation={-Math.PI / 2} len={2.0} tiers={3} color="#e86f5b" plank="#f7d774" />
      <WaterCooler position={[-2.6, 0, 5.95]} />
      <PlyoBoxes position={[-4.1, 0, 4.75]} rotation={0.2} />
      <GymBag position={[3.3, 0, 5.3]} rotation={0.3} color="#7fcfb5" />
      <GymBag position={[4.0, 0, 4.8]} rotation={-0.5} color="#e86f5b" />
      <GymBag position={[-5.2, 0, 1.0]} rotation={1.5} color="#9fd6e8" />
      <Plant position={[2.3, 0, 5.95]} s={0.9} pot="#f7d774" />
      <Inside>
        <ExitSign />
        <FrontWall x={0} y={4.0}>
          {/* a scoreboard: HOME / timer / GUEST */}
          <RB size={[3.4, 1.3, 0.14]} r={0.05} color="#2b2540" position={[0, 0, 0.07]} line={0.035} />
          <RB size={[1.0, 0.8, 0.04]} r={0.02} color="#1a1630" position={[-1.1, -0.05, 0.15]} line={0} />
          <RB size={[1.0, 0.8, 0.04]} r={0.02} color="#1a1630" position={[1.1, -0.05, 0.15]} line={0} />
          <RB size={[0.9, 0.5, 0.04]} r={0.02} color="#1a1630" position={[0, -0.2, 0.15]} line={0} />
          <Sign text="HOME" w={0.8} h={0.2} color="#f7d774" position={[-1.1, 0.5, 0.16]} />
          <Sign text="GUEST" w={0.8} h={0.2} color="#f7d774" position={[1.1, 0.5, 0.16]} />
          <Sign text="REPS" w={0.7} h={0.2} color="#9fd6e8" position={[0, 0.5, 0.16]} />
          <Sign text="10" w={0.55} h={0.5} color="#7fe0b8" position={[-1.1, -0.05, 0.18]} />
          <Sign text="08" w={0.55} h={0.5} color="#ff8a7a" position={[1.1, -0.05, 0.18]} />
          <Sign text="1:00" w={0.7} h={0.32} color="#fff3c4" position={[0, -0.2, 0.18]} />
        </FrontWall>
        <FrontWall x={-5.9} y={2.8}>
          <Poster position={[0, 0, 0.03]} w={1.5} h={1.0} bg="#f5a9b8" text="Warm up first" stripe="#fff6e9" />
        </FrontWall>
        <FrontWall x={5.9} y={2.8}>
          <Poster position={[0, 0, 0.03]} w={1.5} h={1.0} bg="#a6dcc8" text="Hustle" stripe="#fff6e9" />
        </FrontWall>
        <FrontWall x={-3.0} y={3.0}>
          <Clock position={[0, 0, 0.06]} r={0.3} rim="#f7d774" />
        </FrontWall>
      </Inside>
    </group>
  );
}

/* ---------------- Courtroom ---------------- */

export function CourtFill() {
  return (
    <group>
      {/* the bailiff's desk and chair, right of the witness stand */}
      <group position={[6.45, 0, 1.75]}>
        <Desk kind="office" position={[0, 0, 0]} rotation={-Math.PI / 2} w={1.1} d={0.6} top="#8f5f40" body="#a8734f" />
        <Chair position={[0.65, 0, 0]} rotation={Math.PI / 2} color="#8f3f3a" />
        <RB size={[0.16, 0.06, 0.3]} r={0.02} color="#f7d774" position={[-0.05, 0.78, 0.1]} line={0.015} />
      </group>
      {/* the court reporter, mirrored across from the clerk */}
      <group position={[-3.6, 0, -1.0]}>
        <RB size={[1.1, 0.9, 0.7]} r={0.04} color="#b98560" position={[0, 0.45, 0]} line={0.03} />
        <Laptop position={[0, 0.9, 0]} rotation={Math.PI} />
        <PaperStack position={[-0.4, 0.9, 0]} n={3} rotation={-0.2} />
      </group>
      <Chair position={[-3.6, 0, -1.65]} rotation={0} color="#8f3f3a" />
      {/* the coat rack and a plant by the door */}
      <CoatRack position={[-1.85, 0, 6.0]} />
      <FloorPlant position={[1.85, 0, 6.0]} s={0.9} pot="#c4bdf2" />
      <Inside>
        <ExitSign />
        <FrontWall x={0} y={4.3}>
          <Clock position={[0, 0, 0.06]} r={0.4} rim="#a8734f" />
        </FrontWall>
        {[-2.7, 2.7].map((x) => (
          <FrontWall key={x} x={x} y={3.0}>
            <Picture position={[0, 0, 0.03]} w={0.8} h={1.0} frame="#f7d774" sky="#c9b8a2" hill="#8f5f40" />
          </FrontWall>
        ))}
        <FrontWall x={-6.6} y={3.0}>
          <Poster position={[0, 0, 0.03]} w={1.3} h={0.9} bg="#fff6e9" text="Silence in court" stripe="#f7d774" />
        </FrontWall>
        <FrontWall x={6.6} y={3.0}>
          <Poster position={[0, 0, 0.03]} w={1.3} h={0.9} bg="#fff6e9" text="All rise" stripe="#f7d774" />
        </FrontWall>
      </Inside>
    </group>
  );
}

/* ---------------- Buzzer studio ---------------- */

export function BuzzFill() {
  const fans = ["#f5a9b8", "#9fd6e8", "#f7d774", "#a6dcc8"];
  return (
    <group>
      {/* audience bleachers on the left, with a few fans */}
      <Bleachers position={[-6.05, 0, 5.0]} rotation={Math.PI / 2} len={1.7} tiers={3} color="#8fb8f5" plank="#fff6e9" />
      {fans.map((c, i) => {
        const [tier, z] = [[0, 4.6], [1, 5.3], [2, 4.5], [2, 5.3]][i];
        return <Fan key={c} position={[-6.05 - (tier * 0.6 + 0.3), 0.38 * (tier + 1) + 0.03, z]} color={c} rotation={Math.PI / 2} />;
      })}
      {/* the camera dolly on its track */}
      {[3.95, 4.55].map((z) => (
        <mesh key={z} position={[0, 0.02, z]} material={toon("#3a3554")}>
          <boxGeometry args={[5.6, 0.04, 0.05]} />
        </mesh>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-2.7 + i * 0.675, 0.012, 4.25]} material={toon("#8f5f40")}>
          <boxGeometry args={[0.08, 0.02, 0.8]} />
        </mesh>
      ))}
      <group position={[1.7, 0, 4.25]}>
        <RB size={[0.95, 0.12, 0.8]} r={0.03} color="#e86f5b" position={[0, 0.2, 0]} line={0.03} />
        {[-0.38, 0.38].map((x) =>
          [-0.3, 0.3].map((z) => (
            <P key={`${x}${z}`} color="#3a3554" position={[x, 0.08, z]} rotation={[Math.PI / 2, 0, 0]} line={0.01}>
              <cylinderGeometry args={[0.07, 0.07, 0.06, 10]} />
            </P>
          )),
        )}
        <StudioCam position={[0, 0.26, 0]} rotation={0} />
      </group>
      {/* the prize table, right side */}
      <group position={[6.5, 0, 4.7]} rotation={[0, Math.PI / 2, 0]}>
        <RB size={[1.7, 0.08, 0.75]} r={0.03} color="#fff6e9" position={[0, 0.8, 0]} line={0.03} />
        <RB size={[1.7, 0.52, 0.03]} r={0.02} color="#c4bdf2" position={[0, 0.5, -0.36]} line={0.02} />
        {[-0.75, 0.75].map((x) => (
          <RB key={x} size={[0.06, 0.78, 0.6]} r={0.02} color="#8f5f40" position={[x, 0.39, 0]} line={0.02} />
        ))}
        <Trophy position={[-0.5, 0.84, 0]} s={1.1} />
        <Trophy position={[0.1, 0.84, 0.05]} color="#c0c6cf" s={0.9} />
        <RB size={[0.3, 0.26, 0.3]} r={0.03} color="#f5a9b8" position={[0.58, 0.97, 0]} line={0.02} />
        <RB size={[0.32, 0.05, 0.08]} r={0.01} color="#f7d774" position={[0.58, 1.1, 0]} line={0.01} />
        {[
          [-0.7, "#e86f5b"],
          [0.0, "#f7d774"],
          [0.7, "#9fd6e8"],
        ].map(([x, c], i) => (
          <group key={i} position={[x as number, 0.84, 0.3]}>
            <mesh position={[0, 0.5, 0]} material={toon(INK)}>
              <cylinderGeometry args={[0.005, 0.005, 1.0, 4]} />
            </mesh>
            <P color={c as string} position={[0, 1.08 + (i % 2) * 0.15, 0]} scale={[1, 1.2, 1]} line={0.02}>
              <sphereGeometry args={[0.15, 12, 10]} />
            </P>
          </group>
        ))}
      </group>
      <Inside>
        <ExitSign />
        <FrontWall x={0} y={4.1}>
          {/* a lit ON AIR lamp over the exit */}
          <RB size={[1.5, 0.5, 0.08]} r={0.04} color="#e86f5b" emissive="#ff4a3a" position={[0, 0, 0.04]} line={0.035} />
          <Sign text="ON AIR" w={1.2} h={0.36} color="#fff6e9" position={[0, 0, 0.09]} />
        </FrontWall>
        <FrontWall x={-3.0} y={3.2}>
          <RB size={[1.7, 0.5, 0.08]} r={0.04} color="#f7d774" emissive="#f7d774" position={[0, 0, 0.04]} line={0.03} />
          <Sign text="APPLAUSE" w={1.4} h={0.3} color="#2b2540" position={[0, 0, 0.09]} />
        </FrontWall>
        <FrontWall x={3.0} y={3.2}>
          <RB size={[1.7, 0.5, 0.08]} r={0.04} color="#9fd6e8" emissive="#9fd6e8" position={[0, 0, 0.04]} line={0.03} />
          <Sign text="QUIET PLEASE" w={1.5} h={0.28} color="#2b2540" position={[0, 0, 0.09]} />
        </FrontWall>
        <FrontWall x={-6.6} y={3.0}>
          <Clock position={[0, 0, 0.06]} r={0.36} rim="#ffb27a" />
        </FrontWall>
        <FrontWall x={6.6} y={3.0}>
          <Poster position={[0, 0, 0.03]} w={1.3} h={1.0} bg="#c4bdf2" text="Buzz in!" stripe="#fff6e9" />
        </FrontWall>
      </Inside>
    </group>
  );
}
