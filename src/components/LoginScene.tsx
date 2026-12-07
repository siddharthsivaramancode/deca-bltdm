"use client";

import { motion } from "motion/react";
import { Bean } from "./Bean";
import type { Look } from "@/lib/profile";

const INK = "#2b2540";

/** The convention-hall entrance. Your bean waits outside; when `open` flips on, the doors swing wide and the bean walks in. */
export function LoginScene({ color, look, open, reduced }: { color: string; look?: Partial<Look> | null; open: boolean; reduced: boolean }) {
  const swing = { duration: reduced ? 0 : 0.7, ease: [0.5, 0, 0.2, 1] as [number, number, number, number] };
  return (
    <div className="relative mx-auto mb-3 w-full max-w-md" style={{ aspectRatio: "400 / 220" }} aria-hidden>
      <svg viewBox="0 0 400 220" className="absolute inset-0 h-full w-full" fill="none">
        <defs>
          <linearGradient id="ls-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff2b8" />
            <stop offset="1" stopColor="#f7c948" />
          </linearGradient>
        </defs>
        {/* ground */}
        <rect x="0" y="190" width="400" height="30" fill="#e8d9bd" />
        <path d="M0 190h400" stroke={INK} strokeWidth="3" />
        {/* building */}
        <rect x="40" y="38" width="320" height="152" rx="6" fill="#f5c9b8" stroke={INK} strokeWidth="3.5" />
        <rect x="40" y="38" width="320" height="14" fill="#f28b82" stroke={INK} strokeWidth="3.5" />
        {/* sign */}
        <rect x="112" y="14" width="176" height="30" rx="8" fill="#fff6e9" stroke={INK} strokeWidth="3.5" />
        <text x="200" y="35" textAnchor="middle" fontSize="15" fontWeight="800" fill={INK} fontFamily="inherit">
          Convention hall
        </text>
        {/* windows */}
        {[62, 270].map((x) => (
          <g key={x}>
            <rect x={x} y="84" width="68" height="62" rx="6" fill="#bfe3f2" stroke={INK} strokeWidth="3" />
            <path d={`M${x + 34} 84v62M${x} 115h68`} stroke={INK} strokeWidth="2.5" />
            <path d={`M${x + 8} 130l14-16`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
          </g>
        ))}
        {/* awning */}
        <path d="M138 78h124l8 14H130z" fill="#7fcfb5" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${142 + i * 24.4} 78l-4 14`} stroke={INK} strokeWidth="2" opacity=".5" />
        ))}
        {/* doorway */}
        <rect x="148" y="94" width="104" height="96" rx="4" fill="url(#ls-glow)" stroke={INK} strokeWidth="3.5" />
        <path d="M148 168h104v22H148z" fill="#b6523f" opacity=".85" />
        <path d="M148 168h104" stroke={INK} strokeWidth="2.5" />
        {/* door leaves hinge at the outer edges */}
        <motion.g style={{ transformBox: "view-box", originX: "148px", originY: "142px" }} animate={{ scaleX: open ? 0.12 : 1 }} transition={swing}>
          <rect x="148" y="94" width="52" height="96" fill="#9a6a4f" stroke={INK} strokeWidth="3.5" />
          <rect x="157" y="104" width="34" height="34" rx="4" fill="#bfe3f2" stroke={INK} strokeWidth="2.5" />
          <rect x="157" y="146" width="34" height="34" rx="4" fill="#b58260" stroke={INK} strokeWidth="2.5" />
          <circle cx="192" cy="146" r="3.5" fill="#f7c948" stroke={INK} strokeWidth="2" />
        </motion.g>
        <motion.g style={{ transformBox: "view-box", originX: "252px", originY: "142px" }} animate={{ scaleX: open ? 0.12 : 1 }} transition={swing}>
          <rect x="200" y="94" width="52" height="96" fill="#9a6a4f" stroke={INK} strokeWidth="3.5" />
          <rect x="209" y="104" width="34" height="34" rx="4" fill="#bfe3f2" stroke={INK} strokeWidth="2.5" />
          <rect x="209" y="146" width="34" height="34" rx="4" fill="#b58260" stroke={INK} strokeWidth="2.5" />
          <circle cx="208" cy="146" r="3.5" fill="#f7c948" stroke={INK} strokeWidth="2" />
        </motion.g>
        {/* potted plants */}
        {[22, 378].map((x) => (
          <g key={x}>
            <path d={`M${x - 11} 172h22l-3 18h-16z`} fill="#c9714f" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d={`M${x} 172c-14-8-14-24-4-30 2 10 4 18 4 30zM${x} 172c14-8 14-24 4-30-2 10-4 18-4 30z`} fill="#7fcfb5" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
      <motion.div
        className="absolute bottom-[-4px]"
        style={{ x: "-50%" }}
        initial={false}
        animate={open ? { left: "50%", scale: 0.55, opacity: 0, bottom: 14 } : { left: "80%", scale: 1, opacity: 1, bottom: -4 }}
        transition={{ duration: reduced ? 0 : 0.8, delay: reduced || !open ? 0 : 0.35, ease: "easeInOut" }}
      >
        <Bean color={color} look={look} size={74} wave={!open} />
      </motion.div>
    </div>
  );
}
