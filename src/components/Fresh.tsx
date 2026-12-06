"use client";

import { useRouter } from "next/navigation";

/** Next keeps pages alive in the background after you leave them. Rooms should start fresh each
    time you walk in (a half-finished round or a door animation must not still be on screen), so
    this remounts its children on every fresh navigation while back/forward still restores them. */
export function Fresh({ children }: { children: React.ReactNode }) {
  const { bfcacheId } = useRouter();
  return <div key={bfcacheId} className="contents">{children}</div>;
}
