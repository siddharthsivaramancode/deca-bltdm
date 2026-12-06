"use client";

import { motion } from "motion/react";

/** The 2D drawing of a case-runner, matching the 3D one in the lobby. */
export function Bean({ color, size = 120, wave = false }: { color: string; size?: number; wave?: boolean }) {
  return (
    <motion.svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 100 125"
      fill="none"
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    >
      <ellipse cx="50" cy="119" rx="26" ry="5" fill="#2b2540" opacity=".14" />
      <path d="M40 98v14M60 98v14" stroke="#2b2540" strokeWidth="6" strokeLinecap="round" />
      <circle cx="40" cy="114" r="6" fill="#fff6e9" stroke="#2b2540" strokeWidth="2.5" />
      <circle cx="60" cy="114" r="6" fill="#fff6e9" stroke="#2b2540" strokeWidth="2.5" />
      <motion.g
        style={{ transformBox: "view-box", originX: "76px", originY: "62px" }}
        animate={wave ? { rotate: [0, -28, 0, -28, 0] } : { rotate: 0 }}
        transition={{ duration: 1.2, repeat: wave ? Infinity : 0, repeatDelay: 1.6 }}
      >
        <path d="M76 62c6 6 8 14 7 22" stroke="#2b2540" strokeWidth="11" strokeLinecap="round" />
        <motion.path d="M76 62c6 6 8 14 7 22" strokeWidth="6" strokeLinecap="round" animate={{ stroke: color }} />
        <rect x="76" y="84" width="16" height="13" rx="2.5" fill="#9a6a4f" stroke="#2b2540" strokeWidth="2.5" />
        <path d="M81 84v-3h6v3" stroke="#2b2540" strokeWidth="2.5" />
      </motion.g>
      <path d="M24 62c-6 6-7 14-6 21" stroke="#2b2540" strokeWidth="11" strokeLinecap="round" />
      <motion.path d="M24 62c-6 6-7 14-6 21" strokeWidth="6" strokeLinecap="round" animate={{ stroke: color }} />
      <motion.rect x="22" y="14" width="56" height="88" rx="28" stroke="#2b2540" strokeWidth="3.5" animate={{ fill: color }} transition={{ duration: 0.35 }} />
      <path d="M30 60c6 5 34 5 40 0" stroke="#fff6e9" strokeWidth="5" strokeLinecap="round" />
      <motion.g
        animate={{ scaleY: [1, 1, 0.1, 1] }}
        transition={{ duration: 3.6, times: [0, 0.94, 0.97, 1], repeat: Infinity }}
        style={{ transformBox: "view-box", originX: "50px", originY: "36px" }}
      >
        <ellipse cx="41" cy="36" rx="4" ry="5.5" fill="#2b2540" />
        <ellipse cx="59" cy="36" rx="4" ry="5.5" fill="#2b2540" />
        <circle cx="42.3" cy="34" r="1.3" fill="#fff" />
        <circle cx="60.3" cy="34" r="1.3" fill="#fff" />
      </motion.g>
      <path d="M45 46c3 2.5 7 2.5 10 0" stroke="#2b2540" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="34" cy="45" rx="4" ry="2.4" fill="#f28b82" opacity=".7" />
      <ellipse cx="66" cy="45" rx="4" ry="2.4" fill="#f28b82" opacity=".7" />
    </motion.svg>
  );
}
