"use client";

import { useEffect, useState } from "react";

/** How a bean is dressed. Every field is optional on a stored profile; use `lookOf()` to fill defaults. */
export interface Look {
  /** blazer colour; "none" = no blazer */
  blazer: string;
  neck: "none" | "tie" | "bow" | "scarf";
  /** tie / bow / scarf colour */
  neckColor: string;
  glasses: "none" | "round" | "square";
  /** gold DECA pin on the lapel */
  pin: boolean;
  hat: "none" | "cap" | "beanie" | "tophat";
  hatColor: string;
}

export const BLAZERS = ["#2f3e5c", "#3b3a4a", "#7a2e3b", "#2f6b5a", "#6b4a8c", "#c9a56b"];
export const NECK_COLORS = ["#f28b82", "#f7c948", "#7fcfb5", "#8fb8f5", "#b59cf2", "#fff6e9"];
export const HAT_COLORS = ["#2b2540", "#f28b82", "#f7c948", "#7fcfb5", "#8fb8f5", "#fff6e9"];

/** Matches the original look: a bare bean with a collar. Blazer defaults to none so old profiles look unchanged. */
export const DEFAULT_LOOK: Look = {
  blazer: "none",
  neck: "none",
  neckColor: NECK_COLORS[0],
  glasses: "none",
  pin: false,
  hat: "none",
  hatColor: HAT_COLORS[0],
};

/** Fill any missing or invalid fields with defaults, so old profiles and partners without a look still render. */
export function lookOf(l?: Partial<Look> | null): Look {
  const d = DEFAULT_LOOK;
  if (!l || typeof l !== "object") return d;
  const pick = <T extends string>(v: unknown, ok: readonly T[], fb: T): T => (ok.includes(v as T) ? (v as T) : fb);
  const col = (v: unknown, fb: string) => (typeof v === "string" && /^(#[0-9a-f]{3,8}|none)$/i.test(v) ? v : fb);
  return {
    blazer: col(l.blazer, d.blazer),
    neck: pick(l.neck, ["none", "tie", "bow", "scarf"] as const, d.neck),
    neckColor: col(l.neckColor, d.neckColor),
    glasses: pick(l.glasses, ["none", "round", "square"] as const, d.glasses),
    pin: l.pin === true,
    hat: pick(l.hat, ["none", "cap", "beanie", "tophat"] as const, d.hat),
    hatColor: col(l.hatColor, d.hatColor),
  };
}

export interface Profile {
  name: string;
  partner: string;
  color: string;
  level: "district" | "association" | "icdc";
  /** optional: older profiles don't have it */
  look?: Partial<Look>;
}

export const COLORS = ["#f28b82", "#f7c948", "#7fcfb5", "#8fb8f5", "#b59cf2", "#f5a3c7"];

const KEY = "verdict.profile.v1";

export function loadProfile(): Profile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(p: Profile) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

/** Profile from localStorage; `ready` is false until read on the client. */
export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from storage
    setProfile(loadProfile());
    setReady(true);
  }, []);
  return { profile, ready };
}

/** Your partner's colour: three swatches round the wheel from yours, so you never match. */
export function partnerColorOf(color?: string) {
  if (!color) return COLORS[3];
  return COLORS[(COLORS.indexOf(color) + 3 + COLORS.length) % COLORS.length];
}
