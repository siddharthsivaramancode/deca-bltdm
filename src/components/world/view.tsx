"use client";

import { useEffect, useSyncExternalStore } from "react";
import * as THREE from "three";
import { toon } from "./toon";

/* Camera views for the lobby and every room.
     top    the diorama view from above (the default)
     first  first person, through your own eyes
     third  just behind your shoulder
     front  facing you, so you can see your outfit
   Press V (or the camera button) to switch. In first, third and front, walking is
   "turn and go": left/right turns you, up/down walks forward/back. */

export type View = "top" | "first" | "third" | "front";
export const VIEWS: { id: View; label: string; icon: string }[] = [
  { id: "top", label: "Overview", icon: "🗺️" },
  { id: "third", label: "Behind me", icon: "🎥" },
  { id: "first", label: "First person", icon: "👀" },
  { id: "front", label: "Facing me", icon: "🙂" },
];

const KEY = "verdict.view";
const subs = new Set<() => void>();
let current: View = "top";
let booted = false;
function boot() {
  if (booted || typeof window === "undefined") return;
  booted = true;
  const v = localStorage.getItem(KEY) as View | null;
  if (v && VIEWS.some((x) => x.id === v)) current = v;
}

export function getView(): View {
  boot();
  return current;
}
export function setView(v: View) {
  current = v;
  try {
    localStorage.setItem(KEY, v);
  } catch {}
  subs.forEach((f) => f());
}
export function nextView() {
  const i = VIEWS.findIndex((x) => x.id === getView());
  setView(VIEWS[(i + 1) % VIEWS.length].id);
}

export function useView(): View {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    getView,
    () => "top" as View,
  );
}

/** V switches the view (ignored while typing). */
export function useViewHotkey() {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "v" || e.key === "V") nextView();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
}

/** The floating camera switcher. */
export function ViewButton({ className = "" }: { className?: string }) {
  const v = useView();
  useViewHotkey();
  const cur = VIEWS.find((x) => x.id === v)!;
  return (
    <button
      type="button"
      onClick={nextView}
      title="Switch camera (V)"
      aria-label={`Camera: ${cur.label}. Switch camera`}
      className={`pointer-events-auto flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-cream px-3 py-1.5 text-[13px] font-[780] text-ink shadow-[0_3px_0_var(--ink)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5 active:shadow-none ${className}`}
    >
      <span aria-hidden className="text-[16px] leading-none">{cur.icon}</span>
      {cur.label}
    </button>
  );
}

/** Turn-and-go steering for the close views. Returns the world direction (dx, dz) and new yaw. */
export function steer(view: View, input: { x: number; y: number }, yaw: number, dt: number) {
  const turn = view === "front" ? input.x : -input.x; // facing the camera, left/right flips
  const fwd = view === "front" ? -input.y : input.y;
  const ny = yaw + turn * 2.6 * dt;
  const go = Math.abs(fwd) > 0.08 ? fwd : 0;
  return { yaw: ny, dx: Math.sin(ny) * go, dz: Math.cos(ny) * go, amount: Math.min(1, Math.abs(go)) };
}

/** Where the camera wants to be for the close views. `bounds` keeps it inside the room walls. */
export function closeCam(
  view: Exclude<View, "top">,
  s: { x: number; z: number; yaw: number },
  camYaw: { current: number },
  dt: number,
  pos: THREE.Vector3,
  look: THREE.Vector3,
  bounds: { x0: number; x1: number; z0: number; z1: number },
  head = 1.45,
) {
  // the camera's own heading eases toward yours so turning feels smooth
  let d = s.yaw - camYaw.current;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  camYaw.current += d * (1 - Math.exp(-(view === "first" ? 18 : 5) * dt));
  const fx = Math.sin(camYaw.current);
  const fz = Math.cos(camYaw.current);
  if (view === "first") {
    pos.set(s.x + fx * 0.12, head, s.z + fz * 0.12);
    look.set(s.x + fx * 4, head - 0.15, s.z + fz * 4);
  } else if (view === "third") {
    pos.set(s.x - fx * 3.6, head + 1.45, s.z - fz * 3.6);
    look.set(s.x + fx * 3.5, head - 0.15, s.z + fz * 3.5);
  } else {
    pos.set(s.x + fx * 3.4, head + 0.9, s.z + fz * 3.4);
    look.set(s.x, head - 0.95, s.z);
  }
  pos.x = THREE.MathUtils.clamp(pos.x, bounds.x0, bounds.x1);
  pos.z = THREE.MathUtils.clamp(pos.z, bounds.z0, bounds.z1);
}

/* ---------- walls that close the room in for the close views ---------- */


function Slab({ p, s, c }: { p: [number, number, number]; s: [number, number, number]; c: string }) {
  return (
    <mesh position={p} material={toon(c)} receiveShadow raycast={() => {}}>
      <boxGeometry args={s} />
    </mesh>
  );
}

/** The fourth wall, taller side walls and a ceiling, only when you're inside (not the overview).
    x0/x1: side wall x, z0: back wall z, z1: front wall z, h: ceiling height. */
export function Enclosure({ x0, x1, z0, z1, h, sideFrom = 0, wall, wain, trim = "#fff6e9", ceiling = "#fff8ee" }: { x0: number; x1: number; z0: number; z1: number; h: number; sideFrom?: number; wall: string; wain: string; trim?: string; ceiling?: string }) {
  const view = useView();
  if (view === "top") return null;
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  const d = z1 - z0;
  const cz = (z0 + z1) / 2;
  const frames = [-0.3, 0.3].map((f) => cx + f * w);
  return (
    <group>
      {/* side walls up to the ceiling */}
      {[x0 - 0.3, x1 + 0.3].map((x) => (
        <group key={x}>
          <Slab p={[x, (sideFrom + h) / 2, cz]} s={[0.24, h - sideFrom, d + 0.5]} c={wall} />
        </group>
      ))}
      {/* front wall with wainscot, rail, skirting, crown and two framed windows */}
      <Slab p={[cx, h / 2, z1 + 0.12]} s={[w + 0.5, h, 0.24]} c={wall} />
      <Slab p={[cx, 0.55, z1 - 0.02]} s={[w, 1.1, 0.06]} c={wain} />
      <Slab p={[cx, 1.12, z1 - 0.05]} s={[w, 0.09, 0.1]} c={trim} />
      <Slab p={[cx, 0.1, z1 - 0.05]} s={[w, 0.2, 0.1]} c={trim} />
      <Slab p={[cx, h - 0.12, z1 - 0.06]} s={[w, 0.2, 0.14]} c={trim} />
      {frames.map((x) => (
        <group key={x} position={[x, 2.25, z1 - 0.04]}>
          <Slab p={[0, 0, 0]} s={[1.9, 1.5, 0.08]} c={trim} />
          <Slab p={[0, 0, -0.03]} s={[1.6, 1.2, 0.04]} c="#bfe3f2" />
          <Slab p={[0, 0, -0.06]} s={[0.06, 1.2, 0.03]} c={trim} />
          <Slab p={[0, 0, -0.06]} s={[1.6, 0.06, 0.03]} c={trim} />
        </group>
      ))}
      {/* exit door in the middle */}
      <group position={[cx, 0, z1 - 0.04]}>
        <Slab p={[0, 1.15, 0]} s={[1.5, 2.3, 0.1]} c={trim} />
        <Slab p={[0, 1.1, -0.04]} s={[1.25, 2.15, 0.06]} c="#c99a74" />
        <Slab p={[0.42, 1.05, -0.09]} s={[0.1, 0.1, 0.06]} c="#f7c948" />
        <Slab p={[0, 2.55, -0.04]} s={[0.9, 0.28, 0.06]} c="#e86f5b" />
      </group>
      {/* ceiling with a soft cove */}
      <Slab p={[cx, h + 0.06, cz]} s={[w + 0.5, 0.12, d + 0.5]} c={ceiling} />
      {[-0.25, 0.25].map((f) => (
        <group key={f} position={[cx + f * w, h - 0.05, cz]}>
          <mesh material={toon("#fff3c4", "#fff3c4")} raycast={() => {}}>
            <cylinderGeometry args={[0.45, 0.45, 0.06, 20]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
