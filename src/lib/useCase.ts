"use client";

import { useCallback, useEffect } from "react";
import { CURRENT_CASE, caseById, type PracticeCase } from "./data/cases";
import { useShared } from "./team";

/** The case you're on: `?case=` in the address wins, then the last one picked (by you or, on a
    team, your partner), then the first. */
export function useCurrentCase(): [PracticeCase, (id: string) => void] {
  const [id, setId] = useShared<string | null>("case", null);
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("case");
    if (fromUrl && fromUrl !== id) setId(fromUrl);
    else if (!id) {
      const old = localStorage.getItem(CURRENT_CASE); // from before cases were shared
      if (old) setId(old);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);
  const choose = useCallback(
    (next: string) => {
      localStorage.setItem(CURRENT_CASE, next);
      setId(next);
    },
    [setId],
  );
  return [caseById(id), choose];
}
