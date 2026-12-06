"use client";

import { INK, toon } from "./toon";

/** The judge's accessories, worn as children of a Character. */
export function Glasses() {
  return (
    <group position={[0, 0.48, 0.3]}>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 0, 0]} material={toon(INK)}>
          <torusGeometry args={[0.075, 0.015, 6, 20]} />
        </mesh>
      ))}
      <mesh material={toon(INK)}>
        <boxGeometry args={[0.06, 0.015, 0.015]} />
      </mesh>
    </group>
  );
}

export function BowTie() {
  return (
    <group position={[0, 0.2, 0.32]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.06, 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]} material={toon("#e86f5b")}>
          <coneGeometry args={[0.05, 0.1, 3]} />
        </mesh>
      ))}
    </group>
  );
}
