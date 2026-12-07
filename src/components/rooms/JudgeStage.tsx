"use client";

import { usePartnerLook } from "@/lib/team";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { P } from "../world/P";
import { Character, type CharacterHandle } from "../world/Character";
import { BowTie, Glasses } from "../world/JudgeBits";
import { loadProfile } from "@/lib/profile";
import { INK, toon } from "../world/toon";
import "../world/Stage"; // registers <roundedBoxGeometry>

/* A little stage with a judge at a raised bench and your team in front of them.
   "buzz" dresses it as a quiz show with buzzer podiums; "court" as a courtroom with a counsel table.
   The page drives it with three cues: whether the judge is talking, the last reaction, and the last buzz. */

/** "yes"/"no" are the old hop and head-shake. "nod", "brow" (one eyebrow up) and "write" (scribbling
   on the notepad) are the live-listening cues; `sticker` pops a little tag beside the judge. */
export type Reaction = { kind: "yes" | "no" | "nod" | "brow" | "write"; at: number; sticker?: string } | null;

export interface StageProps {
  variant: "buzz" | "court";
  talking: boolean;
  reaction: Reaction;
  buzzAt: number; // performance.now() of the last buzz, 0 for none
  color: string;
  partnerColor: string;
  bubble: React.RefObject<HTMLDivElement | null>; // DOM speech bubble pinned over the judge's head
}

export const JUDGE = new THREE.Vector3(0, 0.5, -3.15);
const WALL = "#fbeedd";

export function Room({ variant }: { variant: StageProps["variant"] }) {
  const court = variant === "court";
  return (
    <group>
      <P color={court ? "#d9a77c" : "#e9c49a"} position={[0, -0.2, 0]} line={0.05}>
        <boxGeometry args={[16, 0.4, 13]} />
      </P>
      {/* back wall */}
      <P color={court ? "#f3e2cc" : WALL} position={[0, 2.6, -5.2]} line={0.05}>
        <boxGeometry args={[16, 5.6, 0.25]} />
      </P>
      {court ? (
        <>
          {/* wood panelling and a seal over the bench */}
          <P color="#b98560" position={[0, 0.9, -5.04]} line={0.03}>
            <boxGeometry args={[16, 1.8, 0.06]} />
          </P>
          <P color="#8f5f40" position={[0, 1.82, -5.0]} line={0.02}>
            <roundedBoxGeometry args={[16, 0.1, 0.12, 3, 0.03]} />
          </P>
          {[-6, -3, 3, 6].map((x) => (
            <P key={x} color="#a8734f" position={[x, 2.6, -5.02]} line={0.03}>
              <boxGeometry args={[0.35, 5.2, 0.08]} />
            </P>
          ))}
          <group position={[0, 3.55, -5.0]}>
            <P color="#f7d774" rotation={[Math.PI / 2, 0, 0]} line={0.04}>
              <cylinderGeometry args={[0.75, 0.75, 0.1, 40]} />
            </P>
            <P color="#fff6e9" position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]} line={0.02}>
              <cylinderGeometry args={[0.55, 0.55, 0.04, 40]} />
            </P>
            {/* scales of justice */}
            <mesh position={[0, 0, 0.12]} material={toon(INK)}>
              <boxGeometry args={[0.05, 0.6, 0.03]} />
            </mesh>
            <mesh position={[0, 0.2, 0.12]} material={toon(INK)}>
              <boxGeometry args={[0.7, 0.05, 0.03]} />
            </mesh>
            {[-0.33, 0.33].map((x) => (
              <mesh key={x} position={[x, 0.02, 0.12]} material={toon(INK)}>
                <cylinderGeometry args={[0.13, 0.05, 0.03, 16]} />
              </mesh>
            ))}
          </group>
          {/* flags either side */}
          {[-2.9, 2.9].map((x, i) => (
            <group key={x} position={[x, 0, -4.6]}>
              <P color="#c99a74" position={[0, 1.4, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 2.8, 8]} />
              </P>
              <P color={i ? "#8fb8f5" : "#e86f5b"} position={[0.32, 2.4, 0]} line={0.02}>
                <boxGeometry args={[0.6, 0.42, 0.03]} />
              </P>
              <P color="#f7d774" position={[0, 2.84, 0]} line={0.02}>
                <sphereGeometry args={[0.08, 12, 10]} />
              </P>
              <P color="#8f5f40" position={[0, 0.06, 0]} line={0.02}>
                <cylinderGeometry args={[0.2, 0.25, 0.12, 16]} />
              </P>
            </group>
          ))}
        </>
      ) : (
        <>
          {/* quiz-show stripes */}
          {[
            ["#ffb27a", 0.5],
            ["#f7d774", 1.1],
          ].map(([c, y]) => (
            <P key={c} color={c as string} position={[0, y as number, -5.04]} line={0.02}>
              <boxGeometry args={[16, 0.35, 0.05]} />
            </P>
          ))}
          <ShowLights />
        </>
      )}
      {/* side walls, cut low */}
      {[-1, 1].map((s) => (
        <P key={s} color="#f3dcc6" position={[s * 8.1, 1.2, -0.5]} line={0.05}>
          <boxGeometry args={[0.25, 2.4, 12]} />
        </P>
      ))}
    </group>
  );
}

/** A marquee board of bulbs that chase around, and all flash when someone buzzes. */
export function ShowLights() {
  const group = useRef<THREE.Group>(null);
  const bulbs = useMemo(() => Array.from({ length: 18 }, (_, i) => i), []);
  useFrame(({ clock }) => {
    group.current?.children.forEach((m, i) => {
      const on = Math.floor(clock.elapsedTime * 6 + i) % 3 === 0;
      ((m as THREE.Mesh).material as THREE.MeshToonMaterial).emissive.set(on ? "#ffcf6e" : "#000000");
    });
  });
  return (
    <group position={[0, 3.6, -5.0]}>
      <P color="#e86f5b" line={0.04}>
        <boxGeometry args={[5.4, 1.5, 0.12]} />
      </P>
      <P color="#fff6e9" position={[0, 0, 0.07]} line={0.02}>
        <boxGeometry args={[4.8, 1.0, 0.04]} />
      </P>
      <group ref={group}>
        {bulbs.map((i) => {
          const top = i < 9;
          const x = -2.4 + (i % 9) * 0.6;
          return (
            <mesh key={i} position={[x, top ? 0.66 : -0.66, 0.1]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshToonMaterial color="#fff1c2" />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export function Bench({ variant }: { variant: StageProps["variant"] }) {
  const court = variant === "court";
  return (
    <group>
      {/* raised platform the judge stands on */}
      <P color={court ? "#a8734f" : "#c4bdf2"} position={[0, 0.25, -3.3]} line={0.04}>
        <boxGeometry args={[4.6, 0.5, 2.2]} />
      </P>
      {/* the bench / desk front */}
      <P color={court ? "#b98560" : "#8fb8f5"} position={[0, 0.5, -2.35]} line={0.05}>
        <roundedBoxGeometry args={[3.8, 1.0, 0.5, 4, 0.07]} />
      </P>
      {/* wood panels on the bench front, each with a raised frame */}
      {[-1.3, 0, 1.3].map((x) => (
        <group key={x} position={[x, 0.5, -2.08]}>
          <P color={court ? "#a8734f" : "#7aa3e0"} line={0.02}>
            <roundedBoxGeometry args={[1.05, 0.7, 0.05, 3, 0.02]} />
          </P>
          <P color={court ? "#c99a74" : "#a9c6f5"} position={[0, 0, 0.03]} line={0.015}>
            <roundedBoxGeometry args={[0.78, 0.44, 0.03, 3, 0.012]} />
          </P>
        </group>
      ))}
      <P color={court ? "#8f5f40" : "#fff6e9"} position={[0, 1.04, -2.4]} line={0.04}>
        <roundedBoxGeometry args={[4.0, 0.08, 0.75, 4, 0.035]} />
      </P>
      {/* brass-ish trim along the top edge */}
      <P color="#f7d774" position={[0, 0.97, -2.07]} line={0.015}>
        <roundedBoxGeometry args={[3.9, 0.05, 0.05, 3, 0.02]} />
      </P>
      {/* nameplate on a little stand */}
      <group position={[0.95, 1.12, -2.18]} rotation={[-0.25, 0, 0]}>
        <P color="#f7d774" line={0.02}>
          <roundedBoxGeometry args={[0.7, 0.2, 0.05, 3, 0.02]} />
        </P>
        <P color="#2b2440" position={[0, 0, 0.03]} line={0}>
          <boxGeometry args={[0.5, 0.04, 0.01]} />
        </P>
      </group>
      {court && (
        <group position={[-1.1, 1.13, -2.45]} rotation={[0, 0.4, 0]}>
          {/* gavel and its block */}
          <P color="#8f5f40" position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.05, 20]} />
          </P>
          <P color="#7a4f35" position={[0, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.28, 14]} />
          </P>
          <P color="#c99a74" position={[0.18, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 0.3, 8]} />
          </P>
        </group>
      )}
    </group>
  );
}

/** Where the team stands: buzzer podiums on the quiz set, a counsel table in court. */
export function TeamSpot({ variant, buzzAt }: { variant: StageProps["variant"]; buzzAt: number }) {
  const dome = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.MeshToonMaterial>(null);
  useFrame(() => {
    const since = (performance.now() - buzzAt) / 1000;
    const press = buzzAt && since < 0.5 ? Math.sin((since / 0.5) * Math.PI) : 0;
    if (dome.current) dome.current.scale.y = 1 - press * 0.5;
    if (lamp.current) lamp.current.emissive.set(buzzAt && since < 1.4 ? "#ff6b4a" : "#000000");
  });
  if (variant === "court") {
    return (
      <group position={[0, 0, 1.05]}>
        <P color="#b98560" position={[0, 0.78, 0]} line={0.04}>
          <boxGeometry args={[3.2, 0.1, 1.0]} />
        </P>
        {[-1.45, 1.45].map((x) => (
          <P key={x} color="#8f5f40" position={[x, 0.38, 0]} line={0.03}>
            <boxGeometry args={[0.12, 0.76, 0.85]} />
          </P>
        ))}
        {/* notes and a water glass */}
        <P color="#fff6e9" position={[-0.6, 0.84, 0.1]} rotation={[0, 0.2, 0]} line={0.015}>
          <boxGeometry args={[0.5, 0.02, 0.36]} />
        </P>
        <mesh position={[0.7, 0.93, 0]}>
          <cylinderGeometry args={[0.07, 0.06, 0.2, 14]} />
          <meshToonMaterial color="#9fd6e8" transparent opacity={0.8} />
        </mesh>
      </group>
    );
  }
  return (
    <group position={[0, 0, 1.25]}>
      {/* one shared podium with the big buzzer between you */}
      <P color="#ffb27a" position={[0, 0.5, 0]} line={0.045}>
        <boxGeometry args={[2.6, 1.0, 0.7]} />
      </P>
      <P color="#fff6e9" position={[0, 1.04, 0]} line={0.03}>
        <boxGeometry args={[2.8, 0.08, 0.85]} />
      </P>
      <P color="#fff6e9" position={[0, 1.13, 0]} line={0.03}>
        <cylinderGeometry args={[0.36, 0.4, 0.12, 28]} />
      </P>
      <group ref={dome} position={[0, 1.19, 0]}>
        <mesh>
          <sphereGeometry args={[0.28, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshToonMaterial ref={lamp} color="#e86f5b" />
        </mesh>
      </group>
    </group>
  );
}

function Cast({ talking, reaction, buzzAt, color, partnerColor, bubble }: Omit<StageProps, "variant">) {
  const judge = useRef<CharacterHandle>(null);
  const me = useRef<CharacterHandle>(null);
  const partner = useRef<CharacterHandle>(null);
  const v = useMemo(() => new THREE.Vector3(), []);
  const myLook = useMemo(() => loadProfile()?.look, []);
  const partnerLook = usePartnerLook();
  const pencil = useRef<THREE.Group>(null);
  const tag = useRef<HTMLDivElement>(null);
  const tagText = useRef("");
  const { camera, size } = useThree();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const now = performance.now();
    const j = judge.current;
    if (j) {
      j.pose(talking ? t * 9 : 0, talking ? 0.12 : 0, t);
      j.root.position.copy(JUDGE);
      j.root.rotation.set(0, 0, 0);
      const since = reaction ? (now - reaction.at) / 1000 : 99;
      if (reaction?.kind === "yes" && since < 0.9) j.root.position.y += Math.abs(Math.sin(since * Math.PI * 2.2)) * 0.25;
      if (reaction?.kind === "no" && since < 0.9) j.root.rotation.y = Math.sin(since * 22) * 0.35 * (1 - since / 0.9);
      if (talking) j.root.rotation.z = Math.sin(t * 7) * 0.03;
      // live listening: nod along, raise a brow (a lean and tilt), look down and scribble
      if (reaction?.kind === "nod" && since < 0.8) j.root.rotation.x = Math.sin(since * 13) * 0.13 * (1 - since / 0.8);
      if (reaction?.kind === "brow" && since < 1.6) {
        const k = Math.sin(Math.min(1, since / 1.6) * Math.PI);
        j.root.rotation.z += k * 0.16;
        j.root.position.y += k * 0.04;
      }
      if (reaction?.kind === "write" && since < 2.4) j.root.rotation.x = 0.14 * Math.sin(Math.min(1, since / 2.4) * Math.PI);
    }
    if (pencil.current) {
      const writing = reaction?.kind === "write" && now - reaction.at < 2400;
      pencil.current.position.set(writing ? Math.sin(t * 30) * 0.06 : 0, 0, writing ? Math.cos(t * 41) * 0.03 : 0);
      pencil.current.rotation.y = writing ? Math.sin(t * 25) * 0.25 : 0;
    }
    // the sticker tag beside the judge: pops in, floats, fades
    const tg = tag.current;
    if (tg) {
      const age = reaction?.sticker ? (now - reaction.at) / 1000 : 99;
      if (reaction?.sticker && tagText.current !== reaction.sticker) {
        tagText.current = reaction.sticker;
        tg.textContent = reaction.sticker;
      }
      if (age < 2.2) {
        const pop = Math.min(1, age / 0.18);
        tg.style.opacity = String(Math.min(1, (2.2 - age) / 0.5));
        tg.style.transform = `translateY(${-age * 10}px) scale(${0.6 + 0.4 * pop}) rotate(${-6 + age}deg)`;
      } else tg.style.opacity = "0";
    }
    // your team faces the bench; you hop when you buzz
    const hop = buzzAt && now - buzzAt < 450 ? Math.sin(((now - buzzAt) / 450) * Math.PI) * 0.22 : 0;
    me.current?.root.position.set(-0.75, hop, 1.95);
    partner.current?.root.position.set(0.8, 0, 2.0);
    me.current?.root.rotation.set(0, Math.PI, 0);
    partner.current?.root.rotation.set(0, Math.PI - 0.15, 0);
    me.current?.pose(0, 0, t);
    partner.current?.pose(0, 0, t + 1.3);

    // pin the speech bubble above the judge's head
    const el = bubble.current;
    if (el) {
      v.set(JUDGE.x, JUDGE.y + 2.0, JUDGE.z).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      // first frame is positioned: reveal it (hidden until now so it never flashes at 0,0)
      el.style.opacity = "1";
    }
  });

  return (
    <>
      <Character ref={judge} color="#c4bdf2" scale={1.45} briefcase={false}>
        <Glasses />
        <BowTie />
      </Character>
      {/* the judge's notepad and pencil on the bench */}
      <group position={[-0.2, 1.1, -2.3]} rotation={[-0.35, 0.15, 0]}>
        <P color="#fff6e9" line={0.015}>
          <roundedBoxGeometry args={[0.5, 0.04, 0.38, 2, 0.012]} />
        </P>
        <group ref={pencil} position={[0.05, 0.05, 0]}>
          <P color="#f7d774" rotation={[0, 0.6, Math.PI / 2]} line={0.01}>
            <cylinderGeometry args={[0.015, 0.015, 0.22, 6]} />
          </P>
        </group>
      </group>
      <Html position={[JUDGE.x + 1.15, JUDGE.y + 2.3, JUDGE.z]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <div
          ref={tag}
          aria-hidden
          style={{ opacity: 0, whiteSpace: "nowrap" }}
          className="rounded-full border-[2.5px] border-ink bg-butter px-3 py-1 text-[14px] font-[820] text-ink shadow-[0_3px_0_var(--ink)]"
        />
      </Html>
      <Character ref={me} color={color} look={myLook} />
      <Character ref={partner} color={partnerColor} scale={0.95} look={partnerLook} />
    </>
  );
}

/** Camera behind your team, looking up at the bench. Pulls back on tall phones. */
function Rig() {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(0, 1.55, -2.6), []);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, []);
  useFrame((_, dt) => {
    const portrait = size.width / size.height < 0.9;
    const goal = new THREE.Vector3(pointer.current.x * 0.8, (portrait ? 5.0 : 3.9) - pointer.current.y * 0.3, portrait ? 11.5 : 8.2);
    camera.position.lerp(goal, 1 - Math.exp(-3 * dt));
    camera.lookAt(look);
  });
  return null;
}

export default function JudgeStage({ variant, ...cast }: StageProps) {
  return (
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} camera={{ fov: 36, near: 0.1, far: 80, position: [0, 3.9, 8.2] }}>
      <hemisphereLight args={["#fff4e4", "#b6a6d9", 1.35]} />
      <directionalLight
        position={[5, 10, 7]}
        intensity={2.0}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <Rig />
      <Room variant={variant} />
      <Bench variant={variant} />
      <TeamSpot variant={variant} buzzAt={cast.buzzAt} />
      <Cast {...cast} />
    </Canvas>
  );
}
