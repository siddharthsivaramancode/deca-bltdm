"use client";

import { useCallback, useEffect, useState } from "react";

/* Which level you're training for. Each level trains differently:
   District gets coaching that fades, State gets Tournament Day, ICDC gets the Finals Simulator. */

export type Level = "district" | "state" | "icdc";
const KEY = "verdict.level.v1";
const EVT = "verdict-level";

export const LEVELS: { id: Level; name: string; color: string; blurb: string; feature: string }[] = [
  {
    id: "district",
    name: "District",
    color: "#f7d774",
    blurb: "Cover all five indicators and finish clean inside 15 minutes.",
    feature: "Coached prep: an outline in the Prep Room that fades away as you improve.",
  },
  {
    id: "state",
    name: "State",
    color: "#a6dcc8",
    blurb: "Surprise case areas, a finals round on a fresh case, top five or six go on.",
    feature: "Tournament Day in the Courtroom: a surprise case, then finals if you make the top two.",
  },
  {
    id: "icdc",
    name: "ICDC",
    color: "#f5a9b8",
    blurb: "About 200 teams, expert judges, and only the most specific answers stand out.",
    feature: "Finals Simulator in the Courtroom: no hints, a tougher judge, ranked against 20 finalists.",
  },
];

export const levelInfo = (l: Level) => LEVELS.find((x) => x.id === l)!;
/** The exam blueprint column for a level. */
export const examLevel = (l: Level) => (l === "state" ? "association" : l);

export function useLevel(): [Level, (l: Level) => void] {
  const [level, setLevelState] = useState<Level>("district");
  useEffect(() => {
    const read = () => {
      let v = localStorage.getItem(KEY);
      if (!v) {
        // fall back to the level picked at sign-up
        try {
          const p = JSON.parse(localStorage.getItem("verdict.profile.v1") ?? "{}") as { level?: string };
          v = p.level === "association" ? "state" : (p.level ?? null);
        } catch {}
      }
      if (v === "district" || v === "state" || v === "icdc") setLevelState(v);
    };
    read();
    window.addEventListener(EVT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(EVT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  const setLevel = useCallback((l: Level) => {
    localStorage.setItem(KEY, l);
    setLevelState(l);
    window.dispatchEvent(new Event(EVT));
  }, []);
  return [level, setLevel];
}
