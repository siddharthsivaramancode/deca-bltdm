"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { joinTeam } from "@/lib/team";

/** Opening an invite link joins the team and drops you in the lobby. */
export function Joiner({ code }: { code: string }) {
  const router = useRouter();
  useEffect(() => {
    joinTeam(code);
    router.replace(localStorage.getItem("verdict.profile.v1") ? "/world" : "/start");
  }, [code, router]);
  return <p className="text-[18px] font-[800]">Joining team {code.toUpperCase()}…</p>;
}
