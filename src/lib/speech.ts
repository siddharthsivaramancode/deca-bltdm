"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Speech in the browser, no API key and no server: the Web Speech API turns what you say into
   text (best in Chrome and Edge, which send audio to the browser maker's speech service) and
   reads the judge's questions out loud. Everything degrades to typing/ticking where it's missing. */

type Rec = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

const Ctor = (): (new () => Rec) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export const canListen = () => !!Ctor();
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Live speech-to-text. `onFinal` gets each finished phrase; `interim` is the words still coming in. */
export function useListener(onFinal: (text: string) => void) {
  const rec = useRef<Rec | null>(null);
  const want = useRef(false);
  const cb = useRef(onFinal);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cb.current = onFinal;
  }, [onFinal]);

  const start = useCallback(() => {
    const C = Ctor();
    if (!C) return setError("unsupported");
    // still winding down from a stop? just say we want it again; onend will restart it
    if (rec.current) {
      want.current = true;
      setListening(true);
      return;
    }
    const r = new C();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";
    r.onresult = (e) => {
      let tmp = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const text = res[0].transcript.trim();
        if (res.isFinal) {
          if (text) cb.current(text);
        } else tmp += " " + text;
      }
      setInterim(tmp.trim());
    };
    let startedAt = Date.now();
    let lastError = "";
    let fails = 0;
    r.onerror = (e) => {
      lastError = e.error;
      if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") {
        want.current = false;
        setError("blocked");
      }
    };
    // the browser stops listening after a pause; keep going until we're told to stop. But if it
    // keeps dying straight away (another tab or app has the speech service, which Chrome only
    // gives to one tab at a time), stop fighting it and switch to typing.
    r.onend = () => {
      setInterim("");
      const quick = lastError === "aborted" || Date.now() - startedAt < 1500;
      fails = quick ? fails + 1 : 0;
      lastError = "";
      if (want.current && fails >= 3) {
        want.current = false;
        setError("busy");
      }
      if (want.current) {
        setTimeout(() => {
          if (!want.current) {
            rec.current = null;
            setListening(false);
            return;
          }
          try {
            startedAt = Date.now();
            r.start();
          } catch {
            rec.current = null;
            setListening(false);
          }
        }, quick ? 400 : 0);
        return;
      }
      rec.current = null;
      setListening(false);
    };
    rec.current = r;
    want.current = true;
    startedAt = Date.now();
    setError(null);
    try {
      r.start();
      setListening(true);
    } catch {
      rec.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    want.current = false;
    rec.current?.stop();
  }, []);

  useEffect(
    () => () => {
      want.current = false;
      rec.current?.abort();
    },
    [],
  );

  return { listening, interim, error, start, stop, supported: canListen() };
}

/** Read text out loud in a calm, judge-like voice. Resolves when it finishes (or straight away if it can't). */
export const isMuted = () => typeof window !== "undefined" && localStorage.getItem("verdict.mute") === "1";
export const setMuted = (on: boolean) => {
  localStorage.setItem("verdict.mute", on ? "1" : "0");
  if (on) hush();
};

export function speak(text: string, opts: { rate?: number } = {}): Promise<void> {
  return new Promise((done) => {
    // muted: the words still show in the bubble; give them a moment to be read
    if (isMuted()) return void setTimeout(done, Math.min(2500, 600 + text.length * 25));
    if (!canSpeak()) return done();
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    u.voice = voices.find((v) => /en-US/i.test(v.lang) && /natural|neural|google|aria|jenny|guy/i.test(v.name)) ?? voices.find((v) => /en-US/i.test(v.lang)) ?? null;
    u.rate = opts.rate ?? 0.98;
    u.onend = () => done();
    u.onerror = () => done();
    synth.speak(u);
    // some browsers never fire onend; don't hang the round on it
    setTimeout(done, 1500 + text.length * 90);
  });
}

export const hush = () => canSpeak() && window.speechSynthesis.cancel();
