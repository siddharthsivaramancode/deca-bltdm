"use client";

import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

/* Saving your progress to your account.

   Everything Verdict remembers (tests, drills, court runs, trophies, misses, notes, your
   profile) already lives in localStorage under keys that start with "verdict.". This module
   watches those keys and mirrors them to one row per account in Supabase (table `progress`,
   see supabase/progress.sql). Each key carries the time it last changed, so when you sign in
   on a new device the newer copy of each key wins, key by key, and nothing is lost.

   You log in with an email and a password (or choose to play without an account, in which
   case everything stays on this device as before). */

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const CLOUD = !!(URL_ && ANON);

const PREFIX = "verdict.";
const META = "verdict.sync.v1"; // { [key]: lastChangedMs }
const LAST = "verdict.sync.last";
// device-only state: which room you came from, mute, live team session
const SKIP = new Set([META, LAST, "verdict.lastRoom", "verdict.mute", "verdict.team.v1", "verdict.shared.v1"]);
const tracked = (k: string) => k.startsWith(PREFIX) && !SKIP.has(k);

type Entry = { v: string | null; t: number };
type Data = Record<string, Entry>;

let client: SupabaseClient | null = null;
export const cloudClient = () =>
  (client ??= createClient(URL_!, ANON!, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "verdict-auth", flowType: "implicit" },
  }));

/* ---------------- change tracking ---------------- */

let rawSet: (k: string, v: string) => void = () => {};
let rawRemove: (k: string) => void = () => {};
let installed = false;
let session: Session | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let status: "off" | "idle" | "saving" | "saved" | "error" = "off";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

function readMeta(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(META) ?? "{}");
  } catch {
    return {};
  }
}
function writeMeta(m: Record<string, number>) {
  rawSet(META, JSON.stringify(m));
}
function stamp(k: string) {
  const m = readMeta();
  m[k] = Date.now();
  writeMeta(m);
  schedule();
}

function install() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const proto = Storage.prototype;
  const set = proto.setItem;
  const remove = proto.removeItem;
  rawSet = (k, v) => set.call(localStorage, k, v);
  rawRemove = (k) => remove.call(localStorage, k);
  proto.setItem = function (k: string, v: string) {
    const before = this === localStorage && tracked(k) ? localStorage.getItem(k) : undefined;
    set.call(this, k, v);
    if (this === localStorage && tracked(k) && before !== v) stamp(k);
  };
  proto.removeItem = function (k: string) {
    const had = this === localStorage && tracked(k) && localStorage.getItem(k) !== null;
    remove.call(this, k);
    if (had) stamp(k);
  };
  // save before the tab goes away
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") push();
  });
}

function schedule() {
  if (!session) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(push, 2500);
}

function localData(): Data {
  const meta = readMeta();
  const out: Data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (tracked(k)) out[k] = { v: localStorage.getItem(k), t: meta[k] ?? 1 };
  }
  // keys removed on this device still travel as deletions
  for (const [k, t] of Object.entries(meta)) if (tracked(k) && !(k in out)) out[k] = { v: null, t };
  return out;
}

async function push() {
  if (!session || !CLOUD) return;
  if (timer) clearTimeout(timer);
  timer = null;
  status = "saving";
  notify();
  const { error } = await cloudClient()
    .from("progress")
    .upsert({ user_id: session.user.id, data: localData(), updated_at: new Date().toISOString() });
  status = error ? "error" : "saved";
  if (!error) rawSet(LAST, String(Date.now()));
  notify();
}

/** Pull the account's copy and merge it key by key: newer wins. Returns true if anything changed here. */
async function pullAndMerge(): Promise<boolean> {
  if (!session) return false;
  const { data, error } = await cloudClient().from("progress").select("data").eq("user_id", session.user.id).maybeSingle();
  if (error) {
    status = "error";
    notify();
    return false;
  }
  const remote: Data = (data?.data as Data | undefined) ?? {};
  const meta = readMeta();
  let changed = false;
  for (const [k, e] of Object.entries(remote)) {
    if (!tracked(k)) continue;
    const localT = meta[k] ?? (localStorage.getItem(k) !== null ? 1 : 0);
    if (e.t > localT) {
      if (e.v === null) rawRemove(k);
      else rawSet(k, e.v);
      meta[k] = e.t;
      changed = true;
    }
  }
  writeMeta(meta);
  await push(); // anything newer here goes up
  return changed;
}

/* ---------------- account ---------------- */

let started = false;
let ready = false; // the stored session has been checked
let quiet = false; // the login page merges itself and decides where to go; don't reload under it
/** Call once on the client. Restores the session, merges, and keeps saving after every change. */
export function startCloud() {
  if (started || !CLOUD || typeof window === "undefined") return;
  started = true;
  install();
  const sb = cloudClient();
  const onSession = async (s: Session | null, fresh: boolean) => {
    const was = session?.user.id;
    session = s;
    status = s ? "idle" : "off";
    notify();
    if (s && (fresh || was !== s.user.id) && !quiet) {
      const changed = await pullAndMerge();
      // most rooms read their saved state once on mount; reload so they show the merged progress
      if (changed && !sessionStorage.getItem("verdict-merged")) {
        sessionStorage.setItem("verdict-merged", "1");
        location.reload();
      }
    }
  };
  sb.auth.getSession().then(({ data }) => {
    ready = true;
    onSession(data.session, true);
  });
  sb.auth.onAuthStateChange((event, s) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") onSession(s, event === "SIGNED_IN");
  });
}

const GUEST = "verdict-guest"; // not a "verdict." key: never synced
export const isGuest = () => typeof window !== "undefined" && localStorage.getItem(GUEST) === "1";
export const playAsGuest = () => localStorage.setItem(GUEST, "1");

const friendly = (m: string) =>
  /invalid login/i.test(m)
    ? "That email and password don't match."
    : /already registered|already exists/i.test(m)
      ? "There's already an account with that email. Log in instead."
      : /not confirmed/i.test(m)
        ? "Confirm your email first: open the link we sent you, then log in."
        : /password should be|at least/i.test(m)
          ? "Use a password with at least 6 characters."
          : /rate|too many/i.test(m)
            ? "Too many tries just now. Wait a minute and try again."
            : "Something went wrong. Check your connection and try again.";

/** Log in, then bring this device's progress and the account's together before playing. */
export async function logIn(email: string, password: string): Promise<{ error?: string }> {
  startCloud();
  quiet = true;
  const { data, error } = await cloudClient().auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    quiet = false;
    return { error: friendly(error?.message ?? "") };
  }
  session = data.session;
  status = "idle";
  await pullAndMerge();
  quiet = false;
  localStorage.removeItem(GUEST);
  return {};
}

/** Create an account. If the project asks people to confirm their email, there's no session yet. */
export async function signUp(email: string, password: string): Promise<{ error?: string; confirm?: boolean }> {
  startCloud();
  quiet = true;
  const { data, error } = await cloudClient().auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/login` } });
  if (error) {
    quiet = false;
    return { error: friendly(error.message) };
  }
  if (!data.session) {
    quiet = false;
    return { confirm: true };
  }
  session = data.session;
  status = "idle";
  await pullAndMerge();
  quiet = false;
  localStorage.removeItem(GUEST);
  return {};
}

export async function sendReset(email: string): Promise<{ error?: string }> {
  const { error } = await cloudClient().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/login?reset=1` });
  return error ? { error: friendly(error.message) } : {};
}
export async function setNewPassword(password: string): Promise<{ error?: string }> {
  const { error } = await cloudClient().auth.updateUser({ password });
  return error ? { error: friendly(error.message) } : {};
}
/** Signing out keeps everything on this device; it only stops syncing. */
export async function signOut() {
  await push();
  await cloudClient().auth.signOut();
  sessionStorage.removeItem("verdict-merged");
}
export const saveNow = () => push();

export function useAccount() {
  const [, force] = useState(0);
  useEffect(() => {
    startCloud();
    const f = () => force((n) => n + 1);
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  }, []);
  const last = typeof window !== "undefined" ? Number(localStorage.getItem(LAST) ?? 0) : 0;
  return { email: session?.user.email ?? null, signedIn: !!session, status, last, available: CLOUD, ready: ready || !CLOUD };
}
