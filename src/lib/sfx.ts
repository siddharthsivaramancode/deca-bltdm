"use client";

/* Sound effects, synthesized with Web Audio (no files to download). Respects the app's mute
   setting ("verdict.mute"). Call sfx("name") from anywhere; unknown names are ignored.

   This file is the shared API. Add new sounds to SOUNDS; keep each one short and soft. */

export type Sfx =
  | "click"
  | "door"
  | "gavel"
  | "buzz"
  | "correct"
  | "wrong"
  | "flip"
  | "tick"
  | "reveal"
  | "levelup"
  | "streak"
  | "pop"
  | "whoosh"
  | "cheer"
  | "scribble"
  | "stamp"
  | "sticker";

let ctx: AudioContext | null = null;
const ac = () => {
  if (typeof window === "undefined") return null;
  ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume().catch(() => undefined);
  return ctx;
};
export const muted = () => typeof window !== "undefined" && localStorage.getItem("verdict.mute") === "1";

function tone(a: AudioContext, f: number, t0: number, dur: number, type: OscillatorType = "sine", vol = 0.12, slide?: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}
function noise(a: AudioContext, t0: number, dur: number, vol = 0.1, hp = 800) {
  const b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource();
  s.buffer = b;
  const f = a.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = hp;
  const g = a.createGain();
  g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination);
  s.start(t0);
}

const SOUNDS: Record<Sfx, (a: AudioContext, t: number) => void> = {
  click: (a, t) => tone(a, 900, t, 0.05, "triangle", 0.06),
  pop: (a, t) => tone(a, 520, t, 0.09, "sine", 0.1, 980),
  tick: (a, t) => tone(a, 1500, t, 0.03, "square", 0.03),
  flip: (a, t) => noise(a, t, 0.08, 0.08, 2000),
  whoosh: (a, t) => noise(a, t, 0.35, 0.06, 500),
  door: (a, t) => {
    tone(a, 180, t, 0.25, "triangle", 0.1, 120);
    noise(a, t, 0.3, 0.04, 300);
  },
  gavel: (a, t) => {
    tone(a, 140, t, 0.18, "square", 0.14, 70);
    noise(a, t, 0.06, 0.12, 1200);
  },
  buzz: (a, t) => tone(a, 220, t, 0.35, "sawtooth", 0.08),
  correct: (a, t) => {
    tone(a, 660, t, 0.12, "triangle", 0.1);
    tone(a, 990, t + 0.09, 0.18, "triangle", 0.1);
  },
  wrong: (a, t) => tone(a, 300, t, 0.25, "triangle", 0.09, 180),
  reveal: (a, t) => [523, 659, 784].forEach((f, i) => tone(a, f, t + i * 0.08, 0.22, "triangle", 0.09)),
  levelup: (a, t) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, t + i * 0.1, 0.3, "triangle", 0.1)),
  streak: (a, t) => {
    noise(a, t, 0.25, 0.05, 1500);
    tone(a, 440, t, 0.3, "sine", 0.08, 880);
  },
  scribble: (a, t) => {
    noise(a, t, 0.07, 0.035, 3000);
    noise(a, t + 0.09, 0.07, 0.03, 3500);
  },
  stamp: (a, t) => {
    tone(a, 110, t, 0.16, "triangle", 0.12, 60);
    noise(a, t, 0.05, 0.08, 900);
  },
  sticker: (a, t) => tone(a, 740, t, 0.07, "sine", 0.05, 1100),
  cheer: (a, t) => {
    noise(a, t, 0.9, 0.05, 900);
    [784, 988, 1175].forEach((f, i) => tone(a, f, t + 0.1 + i * 0.07, 0.25, "triangle", 0.07));
  },
};

export function sfx(name: Sfx) {
  if (muted()) return;
  const a = ac();
  if (!a) return;
  try {
    SOUNDS[name]?.(a, a.currentTime + 0.005);
  } catch {
    /* audio is a nicety */
  }
}

/** Short vibration on phones; ignored elsewhere. */
export function buzzHaptic(ms = 12) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator && !muted()) navigator.vibrate(ms);
}
