"use client";

import { useRef, useState } from "react";

/** Floating thumb-stick: put a thumb down anywhere and drag. */
export function useJoystick(getInput: () => { x: number; y: number }, onUse: () => void) {
  const [stick, setStick] = useState<{ ox: number; oy: number; x: number; y: number } | null>(null);
  const id = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    id.current = e.pointerId;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setStick({ ox: e.clientX, oy: e.clientY, x: 0, y: 0 });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (id.current !== e.pointerId || !stick) return;
    let dx = e.clientX - stick.ox;
    let dy = e.clientY - stick.oy;
    const len = Math.hypot(dx, dy);
    const max = 46;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    getInput().x = dx / max;
    getInput().y = -dy / max;
    if (len > 8) onUse();
    setStick({ ...stick, x: dx, y: dy });
  };
  const end = (e: React.PointerEvent) => {
    if (id.current !== e.pointerId) return;
    id.current = null;
    getInput().x = 0;
    getInput().y = 0;
    setStick(null);
  };
  return { stick, handlers: { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end } };
}

/** The thumb-stick drawn under your finger. */
export function Stick({ stick }: { stick: { ox: number; oy: number; x: number; y: number } | null }) {
  if (!stick) return null;
  return (
    <div className="pointer-events-none fixed z-30" style={{ left: stick.ox - 44, top: stick.oy - 44 }}>
      <div className="relative h-[88px] w-[88px] rounded-full border-[2.5px] border-ink/60 bg-cream/50">
        <div className="absolute left-1/2 top-1/2 h-10 w-10 rounded-full border-[2.5px] border-ink bg-cream" style={{ transform: `translate(calc(-50% + ${stick.x}px), calc(-50% + ${stick.y}px))` }} />
      </div>
    </div>
  );
}
