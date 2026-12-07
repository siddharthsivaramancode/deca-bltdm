"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isGuest, saveNow, signOut, useAccount } from "@/lib/cloud";

/* Your account: shows that your progress is saved, or, playing without an account, offers a
   way to log in so tests, drills, court runs, trophies and misses follow you to any device. */

const ago = (t: number) => {
  if (!t) return "not yet";
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};

export function AccountPill({ className = "" }: { className?: string }) {
  const acct = useAccount();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!acct.available || !acct.ready) return null;

  if (!acct.signedIn)
    return (
      <Link
        href="/login"
        className={`pointer-events-auto flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-2 pr-3 text-[13px] font-[750] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none ${className}`}
      >
        <span aria-hidden className="h-2.5 w-2.5 rounded-full border-2 border-ink bg-white" />
        Log in
      </Link>
    );

  const label = acct.status === "saving" ? "Saving…" : acct.status === "error" ? "Not saved" : "Saved";
  const leave = async () => {
    await signOut();
    setOpen(false);
    router.push("/login");
  };

  return (
    <div ref={box} className={`pointer-events-auto relative ${className}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-2 pr-3 text-[13px] font-[750] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none"
      >
        <span aria-hidden className={`h-2.5 w-2.5 rounded-full border-2 border-ink ${acct.status === "error" ? "bg-blush" : "bg-mint"}`} />
        {label}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: -6, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -6, scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(88vw,330px)] rounded-[20px] border-[3px] border-ink bg-cream p-3.5 text-left text-ink shadow-[0_5px_0_var(--ink)]"
          >
            <p className="text-[15px] font-[820]">Your progress is saved</p>
            <p className="mt-0.5 text-[13px] leading-snug text-ink/65">
              Logged in as <b className="font-[750] text-ink">{acct.email}</b>. Log in anywhere and pick up where you left off.
            </p>
            <p className="mt-2 text-[12.5px] font-[700] text-ink/50">Last saved {ago(acct.last)}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => saveNow()} className="flex-1 rounded-2xl border-[2.5px] border-ink bg-butter py-1.5 text-[14px] font-[800] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none">
                Save now
              </button>
              <button onClick={leave} className="rounded-2xl border-[2.5px] border-ink bg-white px-3 py-1.5 text-[14px] font-[750]">
                Log out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Pages you play on: send people to the login page first, unless they chose to play without an account. */
export function RequireLogin() {
  const acct = useAccount();
  const router = useRouter();
  useEffect(() => {
    if (acct.available && acct.ready && !acct.signedIn && !isGuest()) router.replace(`/login?next=${encodeURIComponent(location.pathname)}`);
  }, [acct.available, acct.ready, acct.signedIn, router]);
  return null;
}

/** Mounted once in the layout: restores the account and keeps saving in the background. */
export function CloudSync() {
  useAccount();
  return null;
}
