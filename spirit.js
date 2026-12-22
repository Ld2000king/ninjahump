// The special move: a river dragon rises out of the water, takes the ninja on its head and carries them ahead.
import * as THREE from 'three';

const N = 24, std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, ...o });
export function buildSpirit() {
  const root = new THREE.Group(), scale = std('#19b8a6', { emissive: '#0a6f78', emissiveIntensity: 0.45 }), belly = std('#ffe9a8', { emissive: '#a86a10', emissiveIntensity: 0.25 }), gold = std('#ffc62e', { metalness: 0.35, roughness: 0.3, emissive: '#8a4a00', emissiveIntensity: 0.4 }), mane = std('#ff5a3c', { emissive: '#a81a10', emissiveIntensity: 0.4 }), white = std('#fffbe8'), eye = std('#ffe14a', { emissive: '#ffb400', emissiveIntensity: 0.9 }), ink = std('#14060c');
  const ball = new THREE.SphereGeometry(1, 18, 12), cone = new THREE.ConeGeometry(1, 1, 10), fin = new THREE.ConeGeometry(1, 1, 4);
  const put = (p, g, m, x, y, z, sx, sy = sx, sz = sx, r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(...r); o.castShadow = true; p.add(o); return o; };
  // Head, facing +Z. The ninja stands behind the horns
  const head = new THREE.Group(), jaw = new THREE.Group(); root.add(head); put(head, ball, scale, 0, 0, 0, 0.5, 0.38, 0.55); put(head, ball, scale, 0, -0.04, 0.55, 0.33, 0.24, 0.45); put(head, ball, scale, 0, 0.06, 0.92, 0.25, 0.17, 0.16); jaw.position.set(0, -0.17, 0.2); head.add(jaw); put(jaw, ball, belly, 0, -0.05, 0.32, 0.28, 0.1, 0.45);
  for (const s of [1, -1]) {
    put(head, ball, eye, s * 0.29, 0.21, 0.36, 0.115, 0.12, 0.1); put(head, ball, ink, s * 0.32, 0.22, 0.44, 0.04, 0.085, 0.04); put(head, ball, gold, s * 0.28, 0.33, 0.36, 0.17, 0.06, 0.16, [0, 0, s * -0.35]); put(head, ball, ink, s * 0.1, 0.13, 1.05, 0.04, 0.03, 0.03);
    put(head, cone, gold, s * 0.27, 0.5, -0.22, 0.075, 0.62, 0.075, [-0.75, 0, s * -0.3]); put(head, cone, gold, s * 0.4, 0.62, -0.32, 0.05, 0.32, 0.05, [-0.2, 0, s * -0.9]); for (let k = 0; k < 4; k++) put(head, fin, mane, s * (0.42 + k * 0.02), 0.12 - k * 0.12, -0.2 - k * 0.05, 0.12, 0.55, 0.06, [-1.5, 0, s * -0.55]);
    put(head, cone, white, s * 0.17, -0.2, 0.86, 0.035, 0.16, 0.035, [Math.PI, 0, 0]); put(jaw, cone, white, s * 0.17, 0.05, 0.58, 0.03, 0.13, 0.03);
    const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 0.2, 0, 0.95], [s * 0.6, 0.15, 0.95], [s * 0.95, 0, 0.5], [s * 1.15, 0.2, 0]].map(p => new THREE.Vector3(...p))), 16, 0.028, 6), gold); head.add(w);
  }
  for (let k = 0; k < 3; k++) put(head, fin, mane, 0, 0.36 - k * 0.02, -0.15 - k * 0.2, 0.08, 0.36, 0.13, [-0.7, 0, 0]);
  // Body: beads along the path, thinner towards the tail
  const bits = Array.from({ length: N }, (_, i) => { const g = new THREE.Group(), r = 0.44 * (1 - Math.pow(i / N, 1.7) * 0.86); root.add(g); put(g, ball, scale, 0, 0, 0, r, r, r * 1.25); put(g, ball, belly, 0, -r * 0.3, 0, r * 0.82, r * 0.78, r * 1.1); put(g, fin, i % 2 ? mane : gold, 0, r * 1.05, 0, r * 0.2, r * 1.1, r * 0.5, [-0.6, 0, 0]);
    if (i === 4 || i === 13) for (const s of [1, -1]) { put(g, ball, scale, s * r, -r * 0.5, 0.05, 0.12, 0.26, 0.14, [0.5, 0, s * 0.5]); for (let k = -1; k < 2; k++) put(g, cone, gold, s * (r + 0.1) + k * 0.06, -r * 0.5 - 0.27, 0.16, 0.03, 0.17, 0.03, [2.4, 0, 0]); } return g; });
  for (let k = 0; k < 5; k++) put(bits[N - 1], fin, mane, (k - 2) * 0.07, 0, -0.3, 0.07, 0.6 - Math.abs(k - 2) * 0.09, 0.05, [-Math.PI / 2, 0, (k - 2) * 0.3]);
  root.name = 'Spirit'; root.visible = false; const a = new THREE.Vector3(), b = new THREE.Vector3();
  // at(d) gives the point d metres along the flight, before 0 and past the end too
  return { root, pose(at, d, t) {
    const set = (o, q) => { at(q, a); at(q + 0.25, b); o.position.copy(a); if (b.distanceToSquared(a) > 1e-6) o.lookAt(b); };
    set(head, d + 0.55); jaw.rotation.x = 0.16 + Math.max(0, Math.sin(t * 5)) * 0.3; bits.forEach((g, i) => { const q = d - 0.02 - i * 0.42; set(g, q); g.position.x += Math.sin(t * 7 - i * 0.55) * 0.16 * Math.min(1, i / 4); g.position.y += Math.cos(t * 6 - i * 0.6) * 0.1 * Math.min(1, i / 4) - 0.02; });
  } };
}
