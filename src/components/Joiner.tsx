"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { joinTeam } from "@/lib/team";

/** Opening an invite link joins the team and drops you in the lobby. */
export function Joiner() {
  const router = useRouter();
  const [code, setCode] = useState("");
  useEffect(() => {
    const c = decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() ?? "").trim();
    if (!c || c === "join") {
      router.replace("/world");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show the code we're joining
    setCode(c.toUpperCase());
    joinTeam(c);
    router.replace(localStorage.getItem("verdict.profile.v1") ? "/world" : "/start");
  }, [router]);
  return <p className="text-[18px] font-[800]">{code ? `Joining team ${code}…` : "Joining your team…"}</p>;
}
