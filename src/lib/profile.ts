"use client";

import { useEffect, useState } from "react";

export interface Profile {
  name: string;
  partner: string;
  color: string;
  level: "district" | "association" | "icdc";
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
