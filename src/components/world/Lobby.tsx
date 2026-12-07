"use client";

import { partnerIn, publishPose, usePartnerLook } from "@/lib/team";
import { useMemo, useRef } from "react";
import { useXP } from "@/lib/xp";
import { useProfile } from "@/lib/profile";
import { StageFX, StageLights, useStageQuality } from "./Stage";
import { RB } from "./lobby/kit";
import { Hall } from "./lobby/Hall";
import { Furniture, BASE_OBSTACLES } from "./lobby/Furniture";
import { StageLayer, stageObstacles } from "./lobby/StageSets";
import type { Stage } from "@/lib/xp";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ROOMS, type Room, type RoomId } from "@/lib/rooms";
import { P } from "./P";
import { Character, type CharacterHandle } from "./Character";
import { INK, toon } from "./toon";
import { closeCam, Enclosure, getView, steer } from "./view";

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

function Door({ room, stage }: { room: Room; stage: Stage }) {
  const trim = stage === "icdc" ? "#f7c948" : "#fff6e9";
  const deep = stage === "icdc" ? "#d9a82a" : "#e9d7bd";
  return (
    <group position={[room.x, 0, -4.98]}>
      {/* casing, pediment and recess */}
      <RB size={[1.8, 2.72, 0.16]} r={0.05} color={trim} position={[0, 1.36, 0]} line={0.04} />
      <RB size={[2.0, 0.16, 0.24]} r={0.05} color={trim} position={[0, 2.74, 0.02]} line={0.03} />
      <RB size={[1.9, 0.07, 0.28]} r={0.025} color={deep} position={[0, 2.62, 0.02]} line={0} />
      <RB size={[1.46, 2.5, 0.1]} r={0.03} color="#4a3a52" position={[0, 1.25, 0.06]} line={0} />
      {/* coloured door slab with raised panels */}
      <RB size={[1.36, 2.42, 0.08]} r={0.05} color={room.color} position={[0, 1.21, 0.11]} line={0.03} />
      <RB size={[1.02, 0.95, 0.03]} r={0.03} color={room.color} emissive={room.color} position={[0, 0.8, 0.16]} line={0.015} />
      {/* little window in the door, warm light inside */}
      <P color="#ffe3a3" emissive="#ffcf6e" position={[0, 1.76, 0.2]} line={0.02}>
        <circleGeometry args={[0.22, 24]} />
      </P>
      <mesh position={[0, 1.76, 0.21]} material={toon(trim)}>
        <torusGeometry args={[0.23, 0.02, 6, 24]} />
      </mesh>
      {/* handle and kick plate */}
      <P color="#f7c948" position={[0.5, 1.1, 0.2]} line={0.015}>
        <sphereGeometry args={[0.07, 12, 12]} />
      </P>
      <RB size={[0.05, 0.3, 0.05]} r={0.02} color="#f7c948" position={[0.5, 1.1, 0.24]} line={0.01} />
      <RB size={[1.2, 0.2, 0.02]} r={0.01} color="#f7c948" position={[0, 0.25, 0.17]} line={0.01} />
      {/* sign board with the room's icon, lit from above */}
      <RB size={[1.5, 0.9, 0.1]} r={0.08} color="#fff6e9" position={[0, 3.3, 0.1]} line={0.04} />
      <RB size={[1.36, 0.76, 0.04]} r={0.06} color={room.color} position={[0, 3.3, 0.16]} line={0} />
      <group position={[0, 3.3, 0.38]}>
        <Icon id={room.id} color={room.color} />
      </group>
      <RB size={[0.7, 0.05, 0.1]} r={0.02} color="#2b2540" position={[0, 3.82, 0.14]} line={0} />
      <mesh position={[0, 3.79, 0.14]} material={toon("#fff3c4", "#ffd978")}>
        <boxGeometry args={[0.5, 0.025, 0.05]} />
      </mesh>
      {/* welcome mat */}
      <RB size={[1.4, 0.05, 0.7]} r={0.02} color={room.color} position={[0, 0.03, 0.75]} line={0.025} />
      <RB size={[1.1, 0.055, 0.4]} r={0.02} color="#fff6e9" position={[0, 0.035, 0.75]} line={0} />
    </group>
  );
}

/* ---------------- movement, camera, labels ---------------- */

/** Keep a point inside the hall and outside the furniture (used for both characters). */
function keepOut(pt: { x: number; z: number }, obstacles: { x: number; z: number; r: number }[]) {
  pt.x = THREE.MathUtils.clamp(pt.x, HALL.x0, HALL.x1);
  pt.z = THREE.MathUtils.clamp(pt.z, HALL.z0, HALL.z1);
  for (const o of obstacles) {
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
  obstacles,
}: {
  obstacles: { x: number; z: number; r: number }[];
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
  const camYaw = useRef(state.current.yaw);
  const lookGoal = useMemo(() => new THREE.Vector3(), []);
  const goalPt = useMemo(() => ({ x: 0, z: 0 }), []);
  const wasReal = useRef(false);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const s = state.current;
    const t = clock.elapsedTime;
    const SPEED = 4.2;

    // desired direction: screen-space input, else auto-walk to a door
    const view = getView();
    let dx = s.input.x;
    let dz = -s.input.y;
    let amount = Math.min(1, Math.hypot(dx, dz));
    let steered = false;
    if (view !== "top" && amount > 0.05 && !s.entering) {
      const g = steer(view, s.input, s.yaw, dt);
      s.yaw = g.yaw;
      dx = g.dx;
      dz = g.dz;
      amount = g.amount;
      steered = true;
      if (amount <= 0.05) s.target = null;
    }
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
      if (!steered) s.yaw = lerpAngle(s.yaw, Math.atan2(dx, dz), 1 - Math.exp(-14 * dt));
      const step = SPEED * amount * dt;
      s.x += dx * step;
      s.z += dz * step;
      phase.current += step / 0.3;
    }
    s.moving += ((amount > 0.05 ? amount : 0) - s.moving) * (1 - Math.exp(-10 * dt));

    // walls and furniture
    keepOut(s, obstacles);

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
      keepOut(goalPt, obstacles);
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
      // no partner in the lobby right now: nobody follows you around
      wasReal.current = false;
      partner.current.root.visible = false;
    }

    // camera: high three-quarter follow, pulled back on tall screens
    const portrait = size.width < size.height;
    const goal = v;
    if (view === "top") {
      goal.set(s.x * (portrait ? 0.95 : 0.75), portrait ? 13.5 : 7.4, s.z + (portrait ? 15 : 9.2));
      lookGoal.set(s.x * (portrait ? 0.92 : 0.8), 1.7, s.z - 2.6);
      camYaw.current = s.yaw;
    } else {
      closeCam(view, s, camYaw, dt, goal, lookGoal, { x0: -12.7, x1: 12.7, z0: -4.6, z1: 4.75 }, 1.45);
    }
    if (!cam.current) cam.current = goal.clone();
    const k = view === "first" ? 1 - Math.exp(-14 * dt) : 1 - Math.exp(-4 * dt);
    cam.current.lerp(goal, k);
    camera.position.copy(cam.current);
    look.current.lerp(lookGoal, view === "first" ? k : 1 - Math.exp(-5 * dt));
    camera.lookAt(look.current);
    if (me.current) me.current.root.visible = view !== "first";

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
    if (labels.current.partner && (!real || real === "away")) labels.current.partner.style.opacity = "0";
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
  const partnerLook = usePartnerLook();
  const { stage } = useXP();
  const { profile } = useProfile();
  const [quality, , monitor] = useStageQuality();
  const obstacles = useMemo(() => [...BASE_OBSTACLES, ...stageObstacles(stage)], [stage]);
  return (
    <Canvas shadows={quality !== "low"} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} camera={{ fov: 40, near: 0.1, far: 120, position: [0, 8, 12] }} style={{ touchAction: "none" }}>
      {monitor}
      <StageLights half={14} depth={8} quality={quality} />
      <Hall stage={stage} />
      {ROOMS.map((r) => (
        <Door key={r.id} room={r} stage={stage} />
      ))}
      <Furniture stage={stage} />
      <Enclosure x0={-13} x1={13} z0={-5} z1={5} h={4.8} sideFrom={2.4} wall="#f6e3cf" wain="#e7cdb0" />
      <StageLayer stage={stage} />
      <Character ref={me} color={color} look={profile?.look} />
      <Character ref={partner} color={partnerColor} scale={0.94} look={partnerLook} />
      <Controller state={state} me={me} partner={partner} labels={labels} onEnter={onEnter} onNear={onNear} obstacles={obstacles} />
      <StageFX quality={quality} />
    </Canvas>
  );
}
