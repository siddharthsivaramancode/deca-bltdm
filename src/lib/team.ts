"use client";

import { useCallback, useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { createClient, type RealtimeChannel } from "@supabase/supabase-js";
import { latestExamScore } from "./progress";
import { loadProfile, useProfile } from "./profile";

/* Playing with your partner. One of you makes a team and shares the code or link; the other
   joins. From then on you see each other online, share the same case, notes, split and prep
   clock, and present together from two devices, each on your own mic.

   Messages travel through Supabase Realtime when the app has its keys
   (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY), so it works anywhere, school
   wifi included. Without them it falls back to talking between tabs of one browser, which is
   only good for trying it out. Nothing personal is stored on a server: messages pass through
   and are gone. */

export type Seat = "a" | "b";
export interface Member {
  id: string;
  name: string;
  seat: Seat;
  exam: number | null;
  room: string;
}
interface Msg {
  t: string;
  from: string;
  p?: unknown;
}
interface Transport {
  send: (m: Msg) => void;
  track: (me: Member) => void;
  close: () => void;
}

const KEY = "verdict.team.v1";
const SHARED = "verdict.shared.v1";
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const ONLINE = !!(URL_ && ANON);
// on one computer each tab plays a partner, so the team seat lives with the tab
const seatStore = () => (ONLINE ? localStorage : sessionStorage);

/* ---------- transports ---------- */

function supabaseTransport(code: string, me: Member, onMsg: (m: Msg) => void, onMembers: (m: Member[]) => void, onStatus: (ok: boolean) => void): Transport {
  const sb = createClient(URL_!, ANON!, { realtime: { params: { eventsPerSecond: 20 } } });
  const ch: RealtimeChannel = sb.channel(`verdict-team-${code}`, { config: { broadcast: { self: false }, presence: { key: me.id } } });
  let current = me;
  ch.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload as Msg));
  ch.on("presence", { event: "sync" }, () => {
    const st = ch.presenceState<Member>();
    onMembers(Object.values(st).map((list) => list[list.length - 1] as unknown as Member));
  });
  ch.subscribe((status) => {
    onStatus(status === "SUBSCRIBED");
    if (status === "SUBSCRIBED") ch.track(current);
  });
  return {
    send: (m) => void ch.send({ type: "broadcast", event: "m", payload: m }),
    track: (m) => {
      current = m;
      void ch.track(m);
    },
    close: () => void sb.removeChannel(ch),
  };
}

/** Same-browser fallback: tabs talk over a BroadcastChannel and say hello every two seconds. */
function localTransport(code: string, me: Member, onMsg: (m: Msg) => void, onMembers: (m: Member[]) => void, onStatus: (ok: boolean) => void): Transport {
  const bc = new BroadcastChannel(`verdict-team-${code}`);
  let current = me;
  const seen = new Map<string, { m: Member; at: number }>();
  const publish = () => {
    const now = Date.now();
    for (const [k, v] of seen) if (now - v.at > 6000) seen.delete(k);
    onMembers([current, ...[...seen.values()].map((v) => v.m)]);
  };
  bc.onmessage = (e) => {
    const m = e.data as Msg;
    if (m.t === "__here") {
      seen.set(m.from, { m: m.p as Member, at: Date.now() });
      publish();
    } else onMsg(m);
  };
  const beat = () => bc.postMessage({ t: "__here", from: current.id, p: current });
  const iv = setInterval(() => {
    beat();
    publish();
  }, 2000);
  beat();
  onStatus(true);
  publish();
  return {
    send: (m) => bc.postMessage(m),
    track: (m) => {
      current = m;
      beat();
      publish();
    },
    close: () => {
      clearInterval(iv);
      bc.close();
    },
  };
}

/* ---------- the store ---------- */

interface Saved {
  code: string;
  id: string;
  seat: Seat;
}
interface State {
  team: Saved | null;
  members: Member[];
  connected: boolean;
}
const EMPTY: State = { team: null, members: [], connected: false };
let state: State = EMPTY;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  emit();
};

let transport: Transport | null = null;
const handlers = new Map<string, Set<(p: unknown, from: string) => void>>();
let shared: Record<string, { v: unknown; at: number }> = {};
const sharedSubs = new Set<() => void>();

const rid = () => Math.random().toString(36).slice(2, 10);
export const newCode = () =>
  Array.from({ length: 5 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");

function meNow(): Member {
  const p = loadProfile();
  const t = state.team!;
  return {
    id: t.id,
    seat: t.seat,
    name: p?.name || (t.seat === "a" ? "Partner 1" : "Partner 2"),
    exam: latestExamScore(),
    room: typeof window !== "undefined" ? window.location.pathname : "/",
  };
}

function deliver(m: Msg) {
  if (m.t === "__set") {
    mergeShared(m.p as Record<string, { v: unknown; at: number }>);
    return;
  }
  if (m.t === "__hello") {
    // a partner just arrived: catch them up on everything we share
    transport?.send({ t: "__set", from: state.team!.id, p: shared });
    return;
  }
  handlers.get(m.t)?.forEach((h) => h(m.p, m.from));
}

function connect() {
  transport?.close();
  transport = null;
  const t = state.team;
  if (!t || typeof window === "undefined") return;
  const make = ONLINE ? supabaseTransport : localTransport;
  transport = make(t.code, meNow(), deliver, (members) => set({ members }), (ok) => {
    set({ connected: ok });
    if (ok) transport?.send({ t: "__hello", from: t.id });
  });
}

let booted = false;
function boot() {
  if (booted || typeof window === "undefined") return;
  booted = true;
  try {
    shared = JSON.parse(localStorage.getItem(SHARED) ?? "{}");
    const saved = JSON.parse(seatStore().getItem(KEY) ?? "null") as Saved | null;
    if (saved) {
      state = { ...state, team: saved };
      connect();
    }
  } catch {}
  // keep the partner's view of where you are fresh
  const update = () => transport?.track(meNow());
  window.addEventListener("popstate", update);
  setInterval(update, 5000);
}

/* ---------- public API ---------- */

export function createTeam() {
  boot();
  const team: Saved = { code: newCode(), id: rid(), seat: "a" };
  seatStore().setItem(KEY, JSON.stringify(team));
  set({ team, members: [] });
  connect();
  return team.code;
}
export function joinTeam(code: string) {
  boot();
  const c = code.trim().toUpperCase();
  if (state.team?.code === c) return; // already on this team (or it's your own link)
  const team: Saved = { code: c, id: rid(), seat: "b" };
  seatStore().setItem(KEY, JSON.stringify(team));
  set({ team, members: [] });
  connect();
}
export function leaveTeam() {
  transport?.close();
  transport = null;
  seatStore().removeItem(KEY);
  set({ team: null, members: [], connected: false });
}
export function send(t: string, p?: unknown) {
  if (!state.team) return;
  transport?.send({ t, from: state.team.id, p });
}
export const inviteLink = (code: string) => (typeof window === "undefined" ? "" : `${window.location.origin}/join/${code}`);

export function useTeam() {
  boot();
  const s = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
    () => EMPTY,
  );
  const me = s.team ? s.members.find((m) => m.id === s.team!.id) ?? null : null;
  const partner = s.team ? s.members.find((m) => m.id !== s.team!.id) ?? null : null;
  return { ...s, me, partner, seat: s.team?.seat ?? null, online: ONLINE };
}

/** Listen for a team message (only fires for messages from your partner). */
export function useTeamEvent<T>(t: string, cb: (p: T, from: string) => void) {
  const fire = useEffectEvent((p: unknown, from: string) => cb(p as T, from));
  useEffect(() => {
    const h = (p: unknown, from: string) => fire(p, from);
    if (!handlers.has(t)) handlers.set(t, new Set());
    handlers.get(t)!.add(h);
    return () => void handlers.get(t)!.delete(h);
  }, [t]);
}

/** Who's who on the screen: you by your profile name, your partner by theirs once they're online. */
export function useNames(): Record<Seat, string> {
  const { profile } = useProfile();
  const { team, partner } = useTeam();
  const mine = profile?.name || "Partner 1";
  const theirs = partner?.name || profile?.partner || "Partner 2";
  if (!team) return { a: mine, b: profile?.partner || "Partner 2" };
  return team.seat === "a" ? { a: mine, b: theirs } : { a: theirs, b: mine };
}

/** Your seat when your partner is connected right now (that's when you present from two devices). */
export function usePairSeat(): Seat | null {
  const { team, partner, connected } = useTeam();
  return team && partner && connected ? team.seat : null;
}

/* ---------- shared values (last write wins, synced when in a team, saved locally always) ---------- */

function mergeShared(incoming: Record<string, { v: unknown; at: number }>) {
  let changed = false;
  for (const [k, e] of Object.entries(incoming)) {
    if (!shared[k] || shared[k].at < e.at) {
      shared = { ...shared, [k]: e };
      changed = true;
    }
  }
  if (changed) {
    try {
      localStorage.setItem(SHARED, JSON.stringify(shared));
    } catch {}
    sharedSubs.forEach((f) => f());
  }
}

export function setShared(key: string, v: unknown) {
  const e = { v, at: Date.now() };
  mergeShared({ [key]: e });
  if (state.team) transport?.send({ t: "__set", from: state.team.id, p: { [key]: e } });
}

/** A value both partners see. Works solo too (then it's just saved on this device). */
export function useShared<T>(key: string, fallback: T): [T, (v: T) => void] {
  boot();
  const entry = useSyncExternalStore(
    (f) => {
      sharedSubs.add(f);
      return () => sharedSubs.delete(f);
    },
    () => shared[key],
    () => undefined,
  );
  const value = (entry?.v as T | undefined) ?? fallback;
  const update = useCallback((v: T) => setShared(key, v), [key]);
  return [value, update];
}
