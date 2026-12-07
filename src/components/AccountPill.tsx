"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { saveNow, sendLink, signOut, useAccount, verifyCode } from "@/lib/cloud";

/* Sign in to save your progress: tests, drills, court runs, trophies and misses follow you to
   any device. One email link, no password. */

const ago = (t: number) => {
  if (!t) return "not yet";
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};

export function AccountPill({ className = "" }: { className?: string }) {
  const acct = useAccount();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "sent">("email");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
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

  if (!acct.available) return null;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr("That doesn't look like an email address.");
    setBusy(true);
    setErr("");
    const { error } = await sendLink(email.trim());
    setBusy(false);
    if (error) setErr(error.message.includes("rate") ? "Too many emails just now. Wait a minute and try again." : "Couldn't send the email. Check the address and try again.");
    else setStep("sent");
  };
  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const { error } = await verifyCode(email.trim(), code.trim());
    setBusy(false);
    if (error) setErr("That code didn't work. Use the newest email, or tap its link instead.");
  };

  const dot = acct.signedIn ? (acct.status === "error" ? "bg-blush" : "bg-mint") : "bg-white";
  const label = acct.signedIn ? (acct.status === "saving" ? "Saving…" : acct.status === "error" ? "Not saved" : "Saved") : "Save progress";

  return (
    <div ref={box} className={`pointer-events-auto relative ${className}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-cream py-1 pl-2 pr-3 text-[13px] font-[750] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none"
      >
        <span aria-hidden className={`h-2.5 w-2.5 rounded-full border-2 border-ink ${dot}`} />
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
            {acct.signedIn ? (
              <div>
                <p className="text-[15px] font-[820]">Your progress is saved</p>
                <p className="mt-0.5 text-[13px] leading-snug text-ink/65">
                  Signed in as <b className="font-[750] text-ink">{acct.email}</b>. Tests, drills, court runs, trophies and misses follow you to any device you sign in on.
                </p>
                <p className="mt-2 text-[12.5px] font-[700] text-ink/50">Last saved {ago(acct.last)}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => saveNow()} className="flex-1 rounded-2xl border-[2.5px] border-ink bg-butter py-1.5 text-[14px] font-[800] shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none">
                    Save now
                  </button>
                  <button onClick={() => signOut()} className="rounded-2xl border-[2.5px] border-ink bg-white px-3 py-1.5 text-[14px] font-[750]">
                    Sign out
                  </button>
                </div>
                <p className="mt-2 text-[12px] leading-snug text-ink/50">Signing out keeps everything on this device. It just stops saving to your account.</p>
              </div>
            ) : step === "email" ? (
              <form onSubmit={send}>
                <p className="text-[15px] font-[820]">Keep your progress</p>
                <p className="mt-0.5 text-[13px] leading-snug text-ink/65">Sign in and your trophies, test scores and misses follow you to any device. We email you a sign-in link. No password.</p>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@school.org"
                  autoComplete="email"
                  className="mt-3 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-[15px] font-semibold outline-none placeholder:text-ink/30 focus:bg-butter/30"
                />
                {err && <p className="mt-1.5 text-[12.5px] font-[700] text-coral">{err}</p>}
                <button disabled={busy} className="mt-2.5 w-full rounded-2xl border-[2.5px] border-ink bg-coral py-2 text-[14.5px] font-[820] text-cream shadow-[0_3px_0_var(--ink)] active:translate-y-0.5 active:shadow-none disabled:opacity-50">
                  {busy ? "Sending…" : "Email me a sign-in link"}
                </button>
                <p className="mt-2 text-[12px] leading-snug text-ink/50">Whatever you&apos;ve done on this device so far comes with you.</p>
              </form>
            ) : (
              <form onSubmit={check}>
                <p className="text-[15px] font-[820]">Check your email</p>
                <p className="mt-0.5 text-[13px] leading-snug text-ink/65">
                  We sent a link to <b className="font-[750] text-ink">{email}</b>. Open it on this device and you&apos;re in. If the email has a 6-digit code, you can type it here instead.
                </p>
                <div className="mt-3 flex gap-1.5">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Code"
                    aria-label="Sign-in code"
                    className="w-full rounded-xl border-2 border-ink bg-white px-2.5 py-1.5 font-[800] tracking-[0.2em] outline-none focus:bg-mint/20"
                  />
                  <button disabled={busy || code.length < 6} className="rounded-xl border-2 border-ink bg-butter px-3 text-[13.5px] font-[800] disabled:opacity-50">
                    Sign in
                  </button>
                </div>
                {err && <p className="mt-1.5 text-[12.5px] font-[700] text-coral">{err}</p>}
                <button type="button" onClick={() => setStep("email")} className="mt-2 text-[13px] font-[750] underline underline-offset-2">
                  Use a different email
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Mounted once in the layout: restores the account and keeps saving in the background. */
export function CloudSync() {
  useAccount();
  return null;
}
