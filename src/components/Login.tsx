"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bean } from "./Bean";
import { CLOUD, logIn, playAsGuest, sendReset, setNewPassword, signUp, useAccount } from "@/lib/cloud";
import { COLORS, loadProfile } from "@/lib/profile";

type Mode = "login" | "signup" | "reset";

/* The door: log in or make an account before you play, so everything you do is saved to it.
   Playing without an account is still there, quieter, for a quick try. */
export function Login() {
  const router = useRouter();
  const acct = useAccount();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [color, setColor] = useState(COLORS[0]);

  const go = () => {
    const next = new URLSearchParams(location.search).get("next");
    const safe = next && next.startsWith("/") && !next.startsWith("//") && next !== "/login" ? next : null;
    router.replace(loadProfile() ? (safe ?? "/world") : "/start");
  };

  // opened from a password-reset email; your own colour if you've played here before
  useEffect(() => {
    const c = loadProfile()?.color;
    if (c) setColor(c); // eslint-disable-line react-hooks/set-state-in-effect
    if (new URLSearchParams(location.search).get("reset") || location.hash.includes("type=recovery")) setMode("reset");
  }, []);

  // already logged in (or the app has no accounts set up): straight in
  useEffect(() => {
    if (mode === "reset" || !acct.ready) return;
    if (!CLOUD || acct.signedIn) go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acct.ready, acct.signedIn, mode]);

  const submit = async () => {
    setError("");
    setNote("");
    if (mode !== "reset" && !/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Type the email you use.");
    if (password.length < 6) return setError("Use a password with at least 6 characters.");
    setBusy(true);
    if (mode === "login") {
      const r = await logIn(email.trim(), password);
      setBusy(false);
      if (r.error) return setError(r.error);
      return go();
    }
    if (mode === "signup") {
      const r = await signUp(email.trim(), password);
      setBusy(false);
      if (r.error) return setError(r.error);
      if (r.confirm) {
        setMode("login");
        setPassword("");
        return setNote(`We sent a link to ${email.trim()}. Open it to confirm, then log in here.`);
      }
      return go();
    }
    const r = await setNewPassword(password);
    setBusy(false);
    if (r.error) return setError(r.error);
    history.replaceState(null, "", "/login");
    go();
  };

  const forgot = async () => {
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Type your email first, then tap Forgot password.");
    setBusy(true);
    const r = await sendReset(email.trim());
    setBusy(false);
    if (r.error) return setError(r.error);
    setNote(`We sent a reset link to ${email.trim()}.`);
  };

  const guest = () => {
    playAsGuest();
    go();
  };

  const title = mode === "login" ? "Welcome back." : mode === "signup" ? "Make your account." : "Pick a new password.";
  const sub =
    mode === "reset"
      ? "Then you're back in."
      : "Your tests, drills, court runs and trophies are saved to it, on any device.";

  return (
    <main className="world-sky relative grid min-h-[100svh] place-items-center overflow-hidden px-5 py-10">
      <div aria-hidden className="paper-grain pointer-events-none absolute inset-0" />

      <div className="relative w-full max-w-md">
        <div className="mb-2 flex justify-center">
          <Bean color={color} size={96} wave />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) submit();
          }}
          className="rounded-[30px] border-[3px] border-ink bg-cream p-6 shadow-[0_7px_0_var(--ink)] md:p-8"
        >
          {mode !== "reset" && (
            <div role="tablist" aria-label="Log in or sign up" className="mb-6 grid grid-cols-2 gap-1.5 rounded-full border-[3px] border-ink bg-white p-1">
              {(["login", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setError("");
                    setNote("");
                  }}
                  className={`rounded-full py-2 text-[15px] font-[780] text-ink transition-colors ${mode === m ? "bg-butter shadow-[inset_0_0_0_2px_var(--ink)]" : "text-ink/55 hover:text-ink"}`}
                >
                  {m === "login" ? "Log in" : "Sign up"}
                </button>
              ))}
            </div>
          )}

          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={mode} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.18 }}>
              <h1 className="font-display text-[clamp(1.9rem,6vw,2.5rem)] font-[820] leading-[1] tracking-[-0.03em] text-ink [font-stretch:112%]">{title}</h1>
              <p className="mt-2.5 text-[15px] text-ink/65">{sub}</p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 space-y-3">
            {mode !== "reset" && (
              <label className="block">
                <span className="mb-1 block text-[13px] font-[750] text-ink/70">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  autoFocus
                  placeholder="you@school.org"
                  className="w-full rounded-2xl border-[3px] border-ink bg-white px-4 py-3 text-[17px] font-semibold text-ink outline-none placeholder:text-ink/30 focus:bg-butter/30"
                />
              </label>
            )}
            <label className="block">
              <span className="mb-1 block text-[13px] font-[750] text-ink/70">{mode === "reset" ? "New password" : "Password"}</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder={mode === "login" ? "Your password" : "At least 6 characters"}
                className="w-full rounded-2xl border-[3px] border-ink bg-white px-4 py-3 text-[17px] font-semibold text-ink outline-none placeholder:text-ink/30 focus:bg-butter/30"
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-3 rounded-2xl border-[2.5px] border-ink bg-blush/60 px-3 py-2 text-[14px] font-[650] text-ink">
              {error}
            </p>
          )}
          {note && (
            <p role="status" className="mt-3 rounded-2xl border-[2.5px] border-ink bg-mint/60 px-3 py-2 text-[14px] font-[650] text-ink">
              {note}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-full border-[3px] border-ink bg-coral px-6 py-3 text-[17px] font-[780] text-cream shadow-[0_5px_0_var(--ink)] transition-transform enabled:hover:-translate-y-0.5 enabled:active:translate-y-1 enabled:active:shadow-none disabled:opacity-50"
          >
            {busy ? "One moment…" : mode === "login" ? "Log in and play" : mode === "signup" ? "Create account and play" : "Save password"}
          </button>

          {mode === "login" && (
            <button type="button" onClick={forgot} disabled={busy} className="mt-3 w-full text-center text-[14px] font-[650] text-ink/55 hover:text-ink">
              Forgot password?
            </button>
          )}
        </form>

        {mode !== "reset" && (
          <button type="button" onClick={guest} className="mx-auto mt-5 block text-[14px] font-[650] text-ink/60 underline decoration-2 underline-offset-4 hover:text-ink">
            Play without an account (progress stays on this device)
          </button>
        )}
      </div>
    </main>
  );
}
