"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

/** A hand-inked wavy seam at the top of a section. The previous section's colour bites
    down into this one along a wobbly line that settles as you scroll in. Drawn inside the
    section, so nothing in the section above is ever covered. */
export function SectionEdge({
  above,
}: {
  above: string; // background of the section above, so the seam reads as torn paper
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 40%"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 20, mass: 0.6 });

  // big lazy swells while it's arriving → a calm drawn line once it's in place
  const d = useTransform(p, (v) => wave(still ? 0 : 1 - v));
  const fill = useTransform(d, (s) => `${s} L1200 0 L0 0 Z`);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10">
      <svg className="absolute left-0 top-[-1px] h-[60px] w-full" viewBox="0 0 1200 60" preserveAspectRatio="none">
        <motion.path d={fill} fill={above} />
        <motion.path d={d} fill="none" stroke="var(--ink)" strokeWidth={3.5} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** A wobbly line across 1200 units around y=30; `energy` 0..1 sets amplitude and phase. */
function wave(energy: number) {
  const n = 12;
  const amp = 4 + energy * 9;
  const phase = energy * 2.4;
  const y = (t: number, k = 1) => 30 + Math.sin(t * 1.1 + phase) * amp * k + Math.sin(t * 2.7 + phase * 1.7) * amp * 0.22;
  let s = `M0 ${y(0).toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const cx = ((i - 0.5) / n) * 1200;
    s += ` Q${cx.toFixed(1)} ${y(i - 0.5, 1.15).toFixed(1)} ${((i / n) * 1200).toFixed(1)} ${y(i).toFixed(1)}`;
  }
  return s;
}
