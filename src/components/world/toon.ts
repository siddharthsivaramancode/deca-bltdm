import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

let gradient: THREE.DataTexture | null = null;

/** Three hard light bands: the cel-shaded, drawn-on-paper look. */
export function toonGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

const cache = new Map<string, THREE.MeshToonMaterial>();

export function toon(color: string, emissive?: string) {
  const k = color + (emissive ?? "");
  let m = cache.get(k);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() });
    if (emissive) {
      m.emissive = new THREE.Color(emissive);
      m.emissiveIntensity = 0.6;
    }
    cache.set(k, m);
  }
  return m;
}

export const INK = "#2b2540";

/* ---- ink outlines: inverted hull with welded normals so box corners stay closed ---- */

const outlineMats = new Map<number, THREE.ShaderMaterial>();
export function outlineMaterial(width: number) {
  let m = outlineMats.get(width);
  if (!m) {
    m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { uWidth: { value: width }, uColor: { value: new THREE.Color(INK) } },
      vertexShader: /* glsl */ `
        uniform float uWidth;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          // keep the line roughly the same width on screen at any distance
          mv.xyz += n * uWidth * clamp(-mv.z / 12.0, 0.55, 1.5);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        void main() { gl_FragColor = vec4(uColor, 1.0); }
      `,
    });
    outlineMats.set(width, m);
  }
  return m;
}

const hullCache = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
export function hullGeometry(g: THREE.BufferGeometry) {
  let h = hullCache.get(g);
  if (!h) {
    const pos = g.getAttribute("position");
    const base = new THREE.BufferGeometry();
    base.setAttribute("position", pos.clone());
    if (g.index) base.setIndex(g.index.clone());
    h = mergeVertices(base, 1e-4);
    h.computeVertexNormals();
    hullCache.set(g, h);
  }
  return h;
}

/** Quaternion that stands an object on a sphere at `normal`, facing `forward` (tangent). */
export function standOn(normal: THREE.Vector3, forward: THREE.Vector3) {
  const up = normal.clone().normalize();
  const f = forward.clone().sub(up.clone().multiplyScalar(forward.dot(up))).normalize();
  const right = new THREE.Vector3().crossVectors(up, f).normalize();
  const m = new THREE.Matrix4().makeBasis(right, up, f);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

/** Point on the unit sphere `arc` degrees from the north pole along azimuth `az`. */
export function sphericalDir(az: number, arc: number) {
  const a = THREE.MathUtils.degToRad(az);
  const t = THREE.MathUtils.degToRad(arc);
  return new THREE.Vector3(Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a));
}

/** Tangent direction at `p` pointing toward `q` along the sphere. */
export function tangentToward(p: THREE.Vector3, q: THREE.Vector3) {
  const d = q.clone().sub(p.clone().multiplyScalar(q.dot(p)));
  if (d.lengthSq() < 1e-8) return new THREE.Vector3(1, 0, 0);
  return d.normalize();
}

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
