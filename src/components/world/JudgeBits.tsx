"use client";

import { INK, toon } from "./toon";

/** The judge's accessories, worn as children of a Character. */
export function Glasses() {
  return (
    <group position={[0, 0.5, 0.255]}>
      {[-0.085, 0.085].map((x) => (
        <mesh key={x} position={[x, 0, 0]} material={toon(INK)}>
          <torusGeometry args={[0.062, 0.012, 6, 20]} />
        </mesh>
      ))}
      <mesh material={toon(INK)}>
        <boxGeometry args={[0.05, 0.012, 0.012]} />
      </mesh>
    </group>
  );
}

export function BowTie() {
  return (
    <group position={[0, 0.28, 0.27]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.05, 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]} material={toon("#e86f5b")}>
          <coneGeometry args={[0.042, 0.085, 3]} />
        </mesh>
      ))}
    </group>
  );
}
