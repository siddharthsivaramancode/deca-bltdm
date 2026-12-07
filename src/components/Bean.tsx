"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { lookOf, type Look } from "@/lib/profile";

const INK = "#2b2540";
const CREAM = "#fff6e9";
const GOLD = "#f7c948";

function Hat({ kind, color }: { kind: Exclude<Look["hat"], "none">; color: string }) {
  if (kind === "cap")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M25 24c0-14 11-20 25-20s25 6 25 20z" fill={color} />
        <path d="M50 22h34c3 0 3 5 0 5H50z" fill={color} />
      </g>
    );
  if (kind === "beanie")
    return (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M24 26c0-16 11-22 26-22s26 6 26 22z" fill={color} />
        <rect x="22" y="22" width="56" height="9" rx="4.5" fill={CREAM} />
        <circle cx="50" cy="4" r="5" fill={CREAM} />
      </g>
    );
  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <rect x="35" y="-9" width="30" height="26" rx="3" fill={color} />
      <rect x="35" y="5" width="30" height="6" fill="#f28b82" />
      <rect x="22" y="14" width="56" height="6" rx="3" fill={color} />
    </g>
  );
}

/** The 2D drawing of a case-runner, matching the 3D one in the lobby. `look` dresses it (blazer, tie, glasses, pin, hat). */
export function Bean({
  color,
  size = 120,
  wave = false,
  look,
}: {
  color: string;
  size?: number;
  wave?: boolean;
  look?: Partial<Look> | null;
}) {
  const L = lookOf(look);
  const clip = useId();
  const dressed = L.blazer !== "none";
  const sleeve = dressed ? L.blazer : color;
  return (
    <motion.svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 100 125"
      fill="none"
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      style={{ overflow: "visible" }}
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
        <motion.path d="M76 62c6 6 8 14 7 22" strokeWidth="6" strokeLinecap="round" animate={{ stroke: sleeve }} />
        <rect x="76" y="84" width="16" height="13" rx="2.5" fill="#9a6a4f" stroke="#2b2540" strokeWidth="2.5" />
        <path d="M81 84v-3h6v3" stroke="#2b2540" strokeWidth="2.5" />
      </motion.g>
      <path d="M24 62c-6 6-7 14-6 21" stroke="#2b2540" strokeWidth="11" strokeLinecap="round" />
      <motion.path d="M24 62c-6 6-7 14-6 21" strokeWidth="6" strokeLinecap="round" animate={{ stroke: sleeve }} />
      <motion.rect x="22" y="14" width="56" height="88" rx="28" stroke="#2b2540" strokeWidth="3.5" animate={{ fill: color }} transition={{ duration: 0.35 }} />
      <path d="M30 60c6 5 34 5 40 0" stroke="#fff6e9" strokeWidth="5" strokeLinecap="round" />

      {/* blazer: a shell over the lower body with a shirt V and lapels */}
      {dressed && (
        <g>
          <clipPath id={clip}>
            <rect x="22" y="14" width="56" height="88" rx="28" />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <path d="M18 62q32 10 64 0V106H18z" fill={L.blazer} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M40 63q10 3 20 0L50 90z" fill={CREAM} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            <path d="M37 62L50 90L34 84L28 68z" fill={L.blazer} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M63 62L50 90L66 84L72 68z" fill={L.blazer} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M37 62L50 90L34 84L28 68zM63 62L50 90L66 84L72 68z" fill="#fff" opacity=".14" />
            <path d="M50 92v10" stroke={INK} strokeWidth="2.5" />
            <circle cx="50" cy="96" r="1.8" fill={INK} />
          </g>
          <rect x="22" y="14" width="56" height="88" rx="28" stroke={INK} strokeWidth="3.5" />
        </g>
      )}

      {/* neckwear */}
      {L.neck === "tie" && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <path d="M50 66l-3.5 2.5L50 90l3.5-21.5z" fill={L.neckColor} />
          <path d="M46 62h8l1.5 5h-11z" fill={L.neckColor} />
        </g>
      )}
      {L.neck === "bow" && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round" fill={L.neckColor}>
          <path d="M50 66L38 59v14z" />
          <path d="M50 66l12-7v14z" />
          <rect x="46.5" y="62.5" width="7" height="7" rx="2.5" />
        </g>
      )}
      {L.neck === "scarf" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M28 60q22 14 44 0" stroke={INK} strokeWidth="12" />
          <path d="M28 60q22 14 44 0" stroke={L.neckColor} strokeWidth="7" />
          <path d="M58 68l-1 18h11l1-16" fill={L.neckColor} stroke={INK} strokeWidth="2.5" />
        </g>
      )}

      {/* DECA pin on the lapel */}
      {L.pin && (
        <g>
          <circle cx="62" cy="76" r="4.2" fill={GOLD} stroke={INK} strokeWidth="2" />
          <path d="M60 76h4M62 74v4" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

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

      {L.glasses === "round" && (
        <g stroke={INK} strokeWidth="2.5">
          <circle cx="41" cy="36" r="8" fill="#fff" fillOpacity=".25" />
          <circle cx="59" cy="36" r="8" fill="#fff" fillOpacity=".25" />
          <path d="M49 35h2" strokeLinecap="round" />
        </g>
      )}
      {L.glasses === "square" && (
        <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
          <rect x="32" y="29" width="17" height="14" rx="3" fill="#fff" fillOpacity=".25" />
          <rect x="51" y="29" width="17" height="14" rx="3" fill="#fff" fillOpacity=".25" />
          <path d="M49 35h2" strokeLinecap="round" />
        </g>
      )}

      {L.hat !== "none" && <Hat kind={L.hat} color={L.hatColor} />}
    </motion.svg>
  );
}
