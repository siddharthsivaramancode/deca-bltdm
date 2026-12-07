"use client";

import { partnerIn, publishPose } from "@/lib/team";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ROOMS, type Room, type RoomId } from "@/lib/rooms";
import { P } from "./P";
import { Character, type CharacterHandle } from "./Character";
import { INK, toon } from "./toon";

/* The lobby of the practice building: a long cut-away hall, one door per room.
   Floor x: -13..13, z: -5..5. Back wall (with the doors) at z = -5. */

export const HALL = { x0: -12.4, x1: 12.4, z0: -4.3, z1: 4.6 };
const DOOR_Z = -4.45; // walk to here, in front of a door, to go in

export interface LobbyState {
  x: number;
  z: number;
  yaw: number;
  input: { x: number; y: number }; // -1..1, screen space (y = up the screen)
  target: RoomId | null; // auto-walk destination
  near: RoomId | null;
  entering: RoomId | null;
  moving: number;
  trail: { x: number; z: number }[];
}

export function createLobbyState(spawn?: { x: number; z: number; yaw: number }): LobbyState {
  const s = spawn ?? { x: -0.6, z: 2.6, yaw: 0.25 };
  return { ...s, input: { x: 0, y: 0 }, target: null, near: null, entering: null, moving: 0, trail: [{ x: s.x, z: s.z }] };
}

export interface LobbyLabels {
  doors: (HTMLDivElement | null)[];
  me: HTMLDivElement | null;
  partner: HTMLDivElement | null;
}

const WOOD = "#e9c49a";
const WALL = "#fbeedd";

/* ---------------- room icons over each door ---------------- */

function Icon({ id, color }: { id: RoomId; color: string }) {
  const spin = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = spin.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.position.y = Math.sin(t * 1.6 + g.id) * 0.06;
    if (id === "court") g.children[1].rotation.z = Math.sin(t * 1.5) * 0.2;
    if (id === "prep") g.rotation.z = Math.sin(t * 0.8) * 0.15;
    if (id === "nook") g.rotation.y = t * 0.8;
    if (id === "drill") g.children[1].rotation.z = -t * 1.2;
    if (id === "test") g.rotation.z = Math.sin(t * 1.2) * 0.12;
    if (id === "trophy") g.rotation.y = Math.sin(t * 1.1) * 0.5;
    if (id === "buzz") g.children[1].scale.y = 1 - Math.max(0, Math.sin(t * 3)) ** 8 * 0.45;
  });
  return (
    <group ref={spin}>
      {id === "drill" && (
        <>
          <P color="#fff6e9" rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.34, 0.34, 0.08, 32]} />
          </P>
          <mesh position={[0, 0, 0.05]} material={toon(INK)}>
            <boxGeometry args={[0.04, 0.5, 0.02]} />
          </mesh>
        </>
      )}
      {id === "test" && (
        <>
          <P color="#c99a74" line={0.03}>
            <boxGeometry args={[0.5, 0.64, 0.04]} />
          </P>
          <P color="#fff6e9" position={[0, -0.03, 0.03]} line={0.015}>
            <boxGeometry args={[0.4, 0.5, 0.02]} />
          </P>
          {[0.1, -0.02, -0.14].map((y) => (
            <mesh key={y} position={[0.04, y, 0.05]} material={toon(INK)}>
              <boxGeometry args={[0.22, 0.025, 0.01]} />
            </mesh>
          ))}
          {[0.1, -0.02, -0.14].map((y) => (
            <mesh key={y} position={[-0.13, y, 0.05]} material={toon("#7fcfb5")}>
              <boxGeometry args={[0.05, 0.05, 0.01]} />
            </mesh>
          ))}
        </>
      )}
      {id === "buzz" && (
        <>
          <P color="#fff6e9" position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.34, 0.38, 0.16, 28]} />
          </P>
          <group position={[0, -0.04, 0]}>
            <P color="#e86f5b">
              <sphereGeometry args={[0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </P>
          </group>
        </>
      )}
      {id === "prep" && (
        <>
          <P color="#c99a74" position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
          </P>
          <P color="#c99a74" position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
          </P>
          <P color="#f7c948">
            <latheGeometry args={[[new THREE.Vector2(0.15, -0.28), new THREE.Vector2(0.02, 0), new THREE.Vector2(0.15, 0.28)], 16]} />
          </P>
        </>
      )}
      {id === "court" && (
        <>
          <P color="#f7c948">
            <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
          </P>
          <group position={[0, 0.28, 0]}>
            <P color="#f7c948">
              <boxGeometry args={[0.7, 0.05, 0.05]} />
            </P>
            {[-0.35, 0.35].map((x) => (
              <P key={x} color="#f7c948" position={[x, -0.18, 0]}>
                <cylinderGeometry args={[0.14, 0.07, 0.05, 16]} />
              </P>
            ))}
          </group>
        </>
      )}
      {id === "library" && (
        <>
          <P color="#e86f5b" rotation={[0, 0, 0.12]} position={[-0.17, 0, 0]}>
            <boxGeometry args={[0.32, 0.46, 0.06]} />
          </P>
          <P color="#fff6e9" rotation={[0, 0, -0.12]} position={[0.17, 0, 0]}>
            <boxGeometry args={[0.32, 0.46, 0.06]} />
          </P>
        </>
      )}
      {id === "trophy" && (
        <>
          <P color="#f7c948" emissive="#f7c948" position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.24, 0.1, 0.34, 16]} />
          </P>
          <P color="#f7c948" position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.04, 0.07, 0.16, 8]} />
          </P>
          <P color="#8f5f40" position={[0, -0.3, 0]}>
            <boxGeometry args={[0.34, 0.08, 0.22]} />
          </P>
        </>
      )}
      {id === "nook" &&
        [0, 1, 2].map((i) => (
          <P key={i} color={i === 1 ? "#fff6e9" : color} position={[Math.sin((i / 3) * Math.PI * 2) * 0.22, 0, Math.cos((i / 3) * Math.PI * 2) * 0.22]} rotation={[0, (i / 3) * Math.PI * 2, 0.1]}>
            <boxGeometry args={[0.34, 0.22, 0.03]} />
          </P>
        ))}
    </group>
  );
}

function Door({ room }: { room: Room }) {
  return (
    <group position={[room.x, 0, -4.98]}>
      {/* frame + coloured door */}
      <P color="#fff6e9" position={[0, 1.3, 0]} line={0.04}>
        <boxGeometry args={[1.7, 2.7, 0.16]} />
      </P>
      <P color={room.color} position={[0, 1.2, 0.1]} line={0.03}>
        <boxGeometry args={[1.35, 2.4, 0.08]} />
      </P>
      {/* little window in the door, warm light inside */}
      <P color="#ffe3a3" emissive="#ffcf6e" position={[0, 1.75, 0.15]} line={0.02}>
        <circleGeometry args={[0.24, 24]} />
      </P>
      <P color="#f7c948" position={[0.48, 1.1, 0.18]} line={0.015}>
        <sphereGeometry args={[0.07, 12, 12]} />
      </P>
      {/* sign board with the room's icon */}
      <P color="#fff6e9" position={[0, 3.25, 0.12]} line={0.04}>
        <boxGeometry args={[1.5, 0.9, 0.1]} />
      </P>
      <group position={[0, 3.25, 0.35]}>
        <Icon id={room.id} color={room.color} />
      </group>
      {/* welcome mat */}
      <P color={room.color} position={[0, 0.02, 0.75]} line={0.025}>
        <boxGeometry args={[1.4, 0.04, 0.7]} />
      </P>
    </group>
  );
}

/* ---------------- the hall ---------------- */

function Hall() {
  return (
    <group>
      <P color={WOOD} position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[26, 0.4, 10]} />
      </P>
      {Array.from({ length: 25 }).map((_, i) => (
        <mesh key={i} position={[-12 + i, 0.005, 0]} material={toon("#dcb184")}>
          <boxGeometry args={[0.03, 0.01, 10]} />
        </mesh>
      ))}
      {/* long runner rug along the doors */}
      <P color="#e86f5b" position={[0, 0.02, -1.6]} line={0.03}>
        <boxGeometry args={[23, 0.03, 1.6]} />
      </P>
      <P color="#f7d774" position={[0, 0.04, -1.6]} line={0}>
        <boxGeometry args={[22.4, 0.01, 0.12]} />
      </P>
      {/* back wall + side walls (cut low so we can see in) */}
      <P color={WALL} position={[0, 2.4, -5.12]} line={0.05}>
        <boxGeometry args={[26, 4.8, 0.25]} />
      </P>
      <P color="#f6e3cc" position={[0, 0.7, -4.98]} line={0}>
        <boxGeometry args={[26, 1.2, 0.04]} />
      </P>
      <P color="#d9a77c" position={[0, 0.12, -4.96]} line={0.02}>
        <boxGeometry args={[26, 0.24, 0.06]} />
      </P>
      {[-1, 1].map((s) => (
        <P key={s} color="#f3dcc6" position={[s * 13.12, 1.2, 0]} line={0.05}>
          <boxGeometry args={[0.25, 2.4, 10.4]} />
        </P>
      ))}
    </group>
  );
}

function Decor() {
  return (
    <group>
      {/* benches between doors */}
      {[-11.4, 11.4].map((x) => (
        <group key={x} position={[x, 0, 2.6]} rotation={[0, Math.PI / 2, 0]}>
          <P color="#a6dcc8" position={[0, 0.5, 0]}>
            <boxGeometry args={[1.8, 0.12, 0.6]} />
          </P>
          {[-0.75, 0.75].map((dx) => (
            <P key={dx} color="#4f8f86" position={[dx, 0.22, 0]} line={0.02}>
              <boxGeometry args={[0.1, 0.44, 0.5]} />
            </P>
          ))}
        </group>
      ))}
      {/* bulletin board: today's case */}
      <group position={[0, 1.95, -4.94]} scale={0.72}>
        <P color="#c99a74" line={0.04}>
          <boxGeometry args={[1.8, 1.2, 0.08]} />
        </P>
        {[["#fff6e9", -0.45, 0.15, -0.08], ["#f7d774", 0.35, 0.2, 0.1], ["#f5a9b8", 0.1, -0.25, -0.05]].map(([c, x, y, r], i) => (
          <P key={i} color={c as string} position={[x as number, y as number, 0.06]} rotation={[0, 0, r as number]} line={0.015}>
            <boxGeometry args={[0.55, 0.42, 0.02]} />
          </P>
        ))}
      </group>
      {/* clock */}
      <group position={[0, 3.3, -4.94]} scale={0.7}>
        <P color="#fff6e9" rotation={[Math.PI / 2, 0, 0]} line={0.04}>
          <cylinderGeometry args={[0.45, 0.45, 0.1, 32]} />
        </P>
      </group>
      {/* plants centred in the two wall gaps wide enough for a pot */}
      {[-6.6, 6.6].map((x, i) => (
        <group key={x} position={[x, 0, -4.45]}>
          <P color={i % 2 ? "#f2a65a" : "#c4bdf2"} position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.32, 0.26, 0.6, 14]} />
          </P>
          {[[0, 0.95, 0, 0.42], [0.25, 1.25, 0.05, 0.3], [-0.22, 1.3, -0.05, 0.3]].map(([px, py, pz, r], j) => (
            <P key={j} color={j % 2 ? "#6fb488" : "#8cc98a"} position={[px, py, pz]}>
              <icosahedronGeometry args={[r, 1]} />
            </P>
          ))}
        </group>
      ))}
      {/* water cooler */}
      <group position={[12.2, 0, -0.6]}>
        <P color="#fff6e9" position={[0, 0.55, 0]}>
          <boxGeometry args={[0.6, 1.1, 0.6]} />
        </P>
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.6, 16]} />
          <meshToonMaterial color="#8fb8f5" transparent opacity={0.75} />
        </mesh>
      </group>
      {/* welcome mat at spawn */}
      <P color="#f7d774" position={[0, 0.02, 3.0]} line={0.03}>
        <cylinderGeometry args={[1.2, 1.2, 0.03, 40]} />
      </P>
    </group>
  );
}

/* ---------------- movement, camera, labels ---------------- */

const OBSTACLES = [
  { x: -11.4, z: 2.6, r: 1.0 },
  { x: 11.4, z: 2.6, r: 1.0 },
  { x: -6.6, z: -4.45, r: 0.75 },
  { x: 6.6, z: -4.45, r: 0.75 },
  { x: 12.2, z: -0.6, r: 0.75 },
];

/** Keep a point inside the hall and outside the furniture (used for both characters). */
function keepOut(pt: { x: number; z: number }) {
  pt.x = THREE.MathUtils.clamp(pt.x, HALL.x0, HALL.x1);
  pt.z = THREE.MathUtils.clamp(pt.z, HALL.z0, HALL.z1);
  for (const o of OBSTACLES) {
    const ox = pt.x - o.x;
    const oz = pt.z - o.z;
    const d = Math.hypot(ox, oz);
    if (d < o.r && d > 1e-4) {
      pt.x = o.x + (ox / d) * o.r;
      pt.z = o.z + (oz / d) * o.r;
    }
  }
}

function lerpAngle(a: number, b: number, k: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

function Controller({
  state,
  me,
  partner,
  labels,
  onEnter,
  onNear,
}: {
  state: React.MutableRefObject<LobbyState>;
  me: React.RefObject<CharacterHandle | null>;
  partner: React.RefObject<CharacterHandle | null>;
  labels: React.MutableRefObject<LobbyLabels>;
  onEnter: (id: RoomId) => void;
  onNear: (id: RoomId | null) => void;
}) {
  const { camera, size } = useThree();
  const phase = useRef(0);
  const p = useRef({ x: state.current.x + 1.3, z: state.current.z + 0.1, yaw: -0.4, phase: 0 });
  const cam = useRef<THREE.Vector3 | null>(null);
  const look = useRef(new THREE.Vector3());
  const lastNear = useRef<RoomId | null>(null);
  const v = useMemo(() => new THREE.Vector3(), []);
  const goalPt = useMemo(() => ({ x: 0, z: 0 }), []);
  const wasReal = useRef(false);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const s = state.current;
    const t = clock.elapsedTime;
    const SPEED = 4.2;

    // desired direction: screen-space input, else auto-walk to a door
    let dx = s.input.x;
    let dz = -s.input.y;
    let amount = Math.min(1, Math.hypot(dx, dz));
    if (amount > 0.05) s.target = null;
    else if (s.target && !s.entering) {
      const room = ROOMS.find((r) => r.id === s.target)!;
      // walk along the runner until lined up with the door, then straight in
      const gx = room.x - s.x;
      if (Math.abs(gx) > 0.25) {
        dx = gx;
        dz = Math.max(s.z, -3.0) - s.z + (s.z > -1.6 ? (-1.6 - s.z) * 0.35 : 0);
      } else {
        dx = gx;
        dz = DOOR_Z - 0.1 - s.z;
      }
      amount = 1;
    }
    if (s.entering) amount = 0;

    if (amount > 0.05) {
      const len = Math.hypot(dx, dz) || 1;
      dx /= len;
      dz /= len;
      s.yaw = lerpAngle(s.yaw, Math.atan2(dx, dz), 1 - Math.exp(-14 * dt));
      const step = SPEED * amount * dt;
      s.x += dx * step;
      s.z += dz * step;
      phase.current += step / 0.3;
    }
    s.moving += ((amount > 0.05 ? amount : 0) - s.moving) * (1 - Math.exp(-10 * dt));

    // walls and furniture
    keepOut(s);

    // doors
    let near: RoomId | null = null;
    let best = Infinity;
    for (const r of ROOMS) {
      const d = Math.hypot(s.x - r.x, s.z - DOOR_Z);
      if (!s.entering && Math.abs(s.x - r.x) < 0.6 && s.z < DOOR_Z + 0.25) {
        s.entering = r.id;
        s.target = null;
        onEnter(r.id);
      }
      if (d < 3 && d < best) {
        best = d;
        near = r.id;
      }
    }
    if (near !== lastNear.current) {
      lastNear.current = near;
      s.near = near;
      onNear(near);
    }

    // trail for the partner
    const last = s.trail[s.trail.length - 1];
    if (Math.hypot(last.x - s.x, last.z - s.z) > 0.15) {
      s.trail.push({ x: s.x, z: s.z });
      if (s.trail.length > 30) s.trail.shift();
    }

    if (me.current) {
      me.current.root.position.set(s.x, 0, s.z);
      // walking into a door: shrink through it
      if (s.entering) me.current.root.position.z -= 0.4;
      me.current.root.rotation.y = s.yaw;
      me.current.pose(phase.current, s.moving, t);
    }
    publishPose("lobby", s.x, s.z, s.yaw, s.moving);
    const real = partnerIn("lobby");
    if (partner.current && real && real !== "away") {
      // your real partner, walking around the lobby on their own device
      const k = 1 - Math.exp(-12 * dt);
      // trust their spot, but keep it inside the hall and out of the furniture like yours
      goalPt.x = real.x;
      goalPt.z = real.z;
      keepOut(goalPt);
      if (!wasReal.current) {
        // they just showed up: appear where they actually are, no sliding in from the follower's spot
        p.current.x = goalPt.x;
        p.current.z = goalPt.z;
        p.current.yaw = real.yaw;
      }
      wasReal.current = true;
      const dx = goalPt.x - p.current.x;
      const dz = goalPt.z - p.current.z;
      p.current.x += dx * k;
      p.current.z += dz * k;
      p.current.yaw = lerpAngle(p.current.yaw, real.yaw, k);
      const pm = Math.max(real.moving, Math.min(1, Math.hypot(dx, dz) * 2));
      p.current.phase += (SPEED * pm * dt) / 0.28;
      partner.current.root.visible = true;
      partner.current.root.position.set(p.current.x, 0, p.current.z);
      partner.current.root.rotation.y = p.current.yaw;
      partner.current.pose(p.current.phase, pm, t + 1.3);
    } else if (partner.current) {
      wasReal.current = false;
      partner.current.root.visible = real !== "away";
      const goal = s.trail[Math.max(0, s.trail.length - 7)];
      const gx = goal.x - p.current.x;
      const gz = goal.z - p.current.z;
      const d = Math.hypot(gx, gz);
      // keep a friendly arm's length from you
      const toMe = Math.hypot(s.x - p.current.x, s.z - p.current.z);
      const pm = d > 0.35 && toMe > 1.15 ? Math.min(1, d / 1.2) : 0;
      if (pm > 0) {
        const step = SPEED * 1.05 * pm * dt;
        p.current.x += (gx / d) * step;
        p.current.z += (gz / d) * step;
        p.current.yaw = lerpAngle(p.current.yaw, Math.atan2(gx, gz), 1 - Math.exp(-10 * dt));
        p.current.phase += step / 0.28;
        keepOut(p.current);
      } else {
        // idle: look at your partner
        p.current.yaw = lerpAngle(p.current.yaw, Math.atan2(s.x - p.current.x, s.z - p.current.z), 1 - Math.exp(-3 * dt));
      }
      partner.current.root.position.set(p.current.x, 0, p.current.z);
      partner.current.root.rotation.y = p.current.yaw;
      partner.current.pose(p.current.phase, pm, t + 1.3);
    }

    // camera: high three-quarter follow, pulled back on tall screens
    const portrait = size.width < size.height;
    const goal = v.set(s.x * (portrait ? 0.95 : 0.75), portrait ? 13.5 : 7.4, s.z + (portrait ? 15 : 9.2));
    if (!cam.current) cam.current = goal.clone();
    cam.current.lerp(goal, 1 - Math.exp(-4 * dt));
    camera.position.copy(cam.current);
    look.current.lerp(new THREE.Vector3(s.x * (portrait ? 0.92 : 0.8), 1.7, s.z - 2.6), 1 - Math.exp(-5 * dt));
    camera.lookAt(look.current);

    // DOM labels
    const place = (el: HTMLDivElement | null, x: number, y: number, z: number) => {
      if (!el) return;
      v.set(x, y, z).project(camera);
      el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * size.width}px, ${(-v.y * 0.5 + 0.5) * size.height}px, 0) translate(-50%, -100%)`;
      el.style.opacity = v.z < 1 ? "1" : "0";
    };
    ROOMS.forEach((r, i) => place(labels.current.doors[i], r.x, 3.95, -4.9));
    place(labels.current.me, s.x, 1.6, s.z);
    place(labels.current.partner, p.current.x, 1.5, p.current.z);
    if (labels.current.partner && real === "away") labels.current.partner.style.opacity = "0";
  });
  return null;
}

export default function Lobby({
  state,
  labels,
  color,
  partnerColor,
  onEnter,
  onNear,
}: {
  state: React.MutableRefObject<LobbyState>;
  labels: React.MutableRefObject<LobbyLabels>;
  color: string;
  partnerColor: string;
  onEnter: (id: RoomId) => void;
  onNear: (id: RoomId | null) => void;
}) {
  const me = useRef<CharacterHandle>(null);
  const partner = useRef<CharacterHandle>(null);
  return (
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} camera={{ fov: 40, near: 0.1, far: 120, position: [0, 8, 12] }} style={{ touchAction: "none" }}>
      <hemisphereLight args={["#fff4e4", "#b6a6d9", 1.35]} />
      <directionalLight
        position={[6, 12, 9]}
        intensity={2}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <Hall />
      {ROOMS.map((r) => (
        <Door key={r.id} room={r} />
      ))}
      <Decor />
      <Character ref={me} color={color} />
      <Character ref={partner} color={partnerColor} scale={0.94} />
      <Controller state={state} me={me} partner={partner} labels={labels} onEnter={onEnter} onNear={onNear} />
    </Canvas>
  );
}
