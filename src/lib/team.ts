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
// Each tab keeps its own seat (so two tabs or accounts on one computer can be partners), and the
// last one is also kept on the device so a fresh tab tomorrow rejoins your team.
let inherited = false; // this tab picked the team up from the device, not by making or joining it
const readSeat = (): Saved | null => {
  const mine = sessionStorage.getItem(KEY);
  if (mine) return JSON.parse(mine) as Saved;
  const kept = localStorage.getItem(KEY);
  if (!kept) return null;
  // a new tab rejoining the device's team is a new member (its own id), or two tabs would be one person
  inherited = true;
  const t = { ...(JSON.parse(kept) as Saved), id: rid() };
  sessionStorage.setItem(KEY, JSON.stringify(t));
  return t;
};
const writeSeat = (t: Saved | null) => {
  for (const st of [sessionStorage, localStorage]) {
    if (t) st.setItem(KEY, JSON.stringify(t));
    else st.removeItem(KEY);
  }
};

/* ---------- transports ---------- */

// one client for the whole tab (it holds the websocket); no logins, so no session to store
let client: ReturnType<typeof createClient> | null = null;
const sbClient = () => (client ??= createClient(URL_!, ANON!, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 20 } } }));

function supabaseTransport(code: string, me: Member, onMsg: (m: Msg) => void, onMembers: (m: Member[]) => void, onStatus: (ok: boolean) => void): Transport {
  const sb = sbClient();
  const ch: RealtimeChannel = sb.channel(`verdict-team-${code}`, { config: { broadcast: { self: false }, presence: { key: me.id } } });
  let current = me;
  let live = false;
  let closed = false;
  ch.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload as Msg));
  ch.on("presence", { event: "sync" }, () => {
    const st = ch.presenceState<Member>();
    onMembers(Object.values(st).map((list) => list[list.length - 1] as unknown as Member));
  });
  ch.subscribe((status) => {
    if (closed) return;
    live = status === "SUBSCRIBED";
    if (live) void ch.track(current);
    else onMembers([]); // dropped: don't keep showing a partner we can't hear
    onStatus(live);
  });
  return {
    send: (m) => {
      if (live) void ch.send({ type: "broadcast", event: "m", payload: m });
    },
    track: (m) => {
      current = m;
      if (live) void ch.track(m);
    },
    close: () => {
      closed = true;
      live = false;
      void sb.removeChannel(ch);
    },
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

let retry: ReturnType<typeof setTimeout> | null = null;
let backoff = 2000;
function connect() {
  if (retry) clearTimeout(retry);
  retry = null;
  transport?.close();
  transport = null;
  const t = state.team;
  if (!t || typeof window === "undefined") return;
  const make = ONLINE ? supabaseTransport : localTransport;
  transport = make(t.code, meNow(), deliver, (members) => {
    set({ members });
    // two of you ended up in the same seat (say, both tabs joined from one link): the newer id moves over
    const me = state.team;
    const clash = me && members.find((m) => m.id !== me.id && m.seat === me.seat);
    if (me && clash && me.id > clash.id) {
      const moved: Saved = { ...me, seat: me.seat === "a" ? "b" : "a" };
      writeSeat(moved);
      set({ team: moved });
      transport?.track(meNow());
    }
  }, (ok) => {
    set({ connected: ok });
    if (ok) {
      backoff = 2000;
      transport?.send({ t: "__hello", from: t.id });
      transport?.track(meNow());
    } else if (!retry && state.team?.code === t.code) {
      // the connection dropped (wifi blip, sleeping laptop, server hiccup): try again, a bit slower each time
      retry = setTimeout(() => {
        retry = null;
        if (state.team?.code === t.code && !state.connected) connect();
      }, backoff);
      backoff = Math.min(15000, backoff * 2);
    }
  });
}

let booted = false;
function boot() {
  if (booted || typeof window === "undefined") return;
  booted = true;
  try {
    shared = JSON.parse(localStorage.getItem(SHARED) ?? "{}");
    const saved = readSeat();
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
  writeSeat(team);
  set({ team, members: [] });
  connect();
  return team.code;
}
export function joinTeam(code: string) {
  boot();
  const c = code.trim().toUpperCase();
  // this tab already made or joined that team (say, you opened your own link): nothing to do
  if (state.team?.code === c && !inherited) return;
  inherited = false;
  const team: Saved = { code: c, id: rid(), seat: "b" };
  writeSeat(team);
  set({ team, members: [] });
  connect();
}
export function leaveTeam() {
  if (retry) clearTimeout(retry);
  retry = null;
  transport?.close();
  transport = null;
  writeSeat(null);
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

/* ---------- where your partner is standing (lobby and rooms) ---------- */

export interface Pose {
  room: string;
  x: number;
  z: number;
  yaw: number;
  moving: number;
}
let partnerPose: (Pose & { at: number }) | null = null;
if (!handlers.has("pose")) handlers.set("pose", new Set());
handlers.get("pose")!.add((p) => {
  partnerPose = { ...(p as Pose), at: Date.now() };
});

let lastPose = 0;
let lastKey = "";
/** Call every frame with where you are; it sends a few times a second while you're on a team. */
export function publishPose(room: string, x: number, z: number, yaw: number, moving: number) {
  if (!state.team || !transport) return;
  const now = Date.now();
  const key = `${room}|${x.toFixed(2)}|${z.toFixed(2)}|${yaw.toFixed(1)}`;
  if (now - lastPose < 200 || (key === lastKey && now - lastPose < 1000)) return;
  lastPose = now;
  lastKey = key;
  transport.send({ t: "pose", from: state.team.id, p: { room, x, z, yaw, moving } satisfies Pose });
}

/** Your real partner, if they're in this room right now; "away" if they're online somewhere else;
    null when there's no partner online (then the rooms show the usual stand-in). */
export function partnerIn(room: string): Pose | "away" | null {
  const online = !!state.team && state.members.some((m) => m.id !== state.team!.id);
  if (!online) return null;
  if (partnerPose && Date.now() - partnerPose.at < 3000 && partnerPose.room === room) return partnerPose;
  return "away";
}
