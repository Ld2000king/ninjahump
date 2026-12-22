// Dragon ninja enemy: the ninja body with a dragon head, wings, spines and tail added to its joints.
import * as THREE from 'three';
import { buildNinja } from './ninja.js';

export const BREEDS = [
  { suit: '#3a1430', dark: '#1f0b1d', accent: '#e9a92b', scale: '#4fae5a', belly: '#e9dc8f', wing: '#d8452f' },
  { suit: '#1d2030', dark: '#10121d', accent: '#d8323c', scale: '#d9512f', belly: '#ffd27a', wing: '#f2a02e' },
  { suit: '#243b2c', dark: '#13211a', accent: '#f0e0b0', scale: '#7d5cc4', belly: '#e6c9f2', wing: '#4b2f8c' }
];

// full: a whole dragon enemy. Otherwise only horns, spines, wings and tail, worn over the ninja as an outfit.
export function growDragon(D, b, full) {
  const J = D.joints, M = D.materials, parts = [];
  if (full) { M.skin.color.set(b.scale); M.white.color.set('#ffe14a'); M.wrap.color.set(b.belly); }
  const scale = full ? M.skin : new THREE.MeshStandardMaterial({ color: b.scale, roughness: 0.6 }), belly = M.wrap, horn = new THREE.MeshStandardMaterial({ color: '#f4ead2', roughness: 0.5 }), wing = new THREE.MeshStandardMaterial({ color: b.wing, roughness: 0.7, side: THREE.DoubleSide });
  const put = (j, g, m, p, r = [0, 0, 0], s = [1, 1, 1]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = true; (j.isObject3D ? j : J[j]).add(o); if (!j.isObject3D) parts.push(o); return o; };
  const ball = new THREE.SphereGeometry(1, 18, 12), cone = new THREE.ConeGeometry(1, 1, 10), spike = new THREE.ConeGeometry(1, 1, 4);
  // The ninja's scarf, sheath hilt and round pupils give way to dragon parts
  if (full) { J.Scarf1.visible = false; J.SwordBack.visible = false; J.Shuriken.visible = false;
  J.Head.getObjectByName('Head_eye').visible = false; }
  for (const s of [1, -1]) {
    if (full) put('Head', ball, M.eye, [s * 0.15, 0.4, 0.462], [0, s * 0.3, s * -0.12], [0.022, 0.085, 0.02]);
    const curve = new THREE.CatmullRomCurve3([[0.2, 0.74, 0.08], [0.34, 0.9, 0.02], [0.4, 1.06, -0.12], [0.36, 1.2, -0.27]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z)));
    const g = new THREE.TubeGeometry(curve, 12, 0.075, 10), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= 12; i++) { curve.getPointAt(i / 12, c); for (let k = 0; k <= 10; k++) { const n = i * 11 + k; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(1 - 0.93 * i / 12).add(c); p.setXYZ(n, v.x, v.y, v.z); } }
    g.computeVertexNormals(); put('Head', g, horn, [0, 0, 0]);
    put('Head', cone, scale, [s * 0.53, 0.42, -0.06], [-0.5, 0, s * -1.25], [0.1, 0.32, 0.04]);
    if (!full) continue;
    put('Head', ball, M.eye, [s * 0.065, 0.335, 0.7], undefined, [0.02, 0.016, 0.016]);
    put('Head', cone, horn, [s * 0.11, 0.185, 0.645], [Math.PI, 0, 0], [0.026, 0.085, 0.026]);
    for (const k of [-1, 0, 1]) put('Foot' + (s > 0 ? 'L' : 'R'), cone, horn, [k * 0.055, -0.06, 0.24], [1.6, 0, 0], [0.022, 0.08, 0.022]);
  }
  if (full) put('Head', ball, scale, [0, 0.285, 0.5], undefined, [0.21, 0.115, 0.23]);
  if (full) put('Head', ball, belly, [0, 0.2, 0.47], undefined, [0.18, 0.07, 0.19]);
  for (let i = 0; i < 5; i++) { const a = 0.15 + i * 0.42; put('Head', spike, wing, [0, 0.4 + Math.cos(a) * 0.5, -Math.sin(a) * 0.52], [-a, 0, 0], [0.05, 0.2 - i * 0.018, 0.1]); }
  // Bat wings
  const w = new THREE.Shape(); w.moveTo(0, 0); w.quadraticCurveTo(0.3, 0.5, 0.86, 0.52); w.quadraticCurveTo(0.7, 0.28, 0.74, 0.02); w.quadraticCurveTo(0.55, 0.14, 0.47, -0.16); w.quadraticCurveTo(0.3, 0.02, 0.12, -0.24); w.closePath();
  const wg = new THREE.ShapeGeometry(w, 8), wings = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.1, 0.27, -0.23); J.Chest.add(g); parts.push(g); put(g, wg, wing, [0, 0, 0], undefined, [s, 1, 1]); const bone = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(s * 0.3, 0.5, 0), new THREE.Vector3(s * 0.86, 0.52, 0)), 10, 0.026, 6); put(g, bone, scale, [0, 0, 0]); return g; });
  // Tail
  const tail = []; let at = J.Hips;
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(0, i ? 0 : -0.04, i ? -0.17 : -0.17); at.add(g); if (!i) parts.push(g); const r = 0.125 - i * 0.017; put(g, ball, scale, [0, 0, -0.07], undefined, [r, r, 0.14]); put(g, spike, wing, [0, r + 0.03, -0.07], undefined, [0.03, 0.1, 0.06]); tail.push(g); at = g; }
  put(at, spike, wing, [0, 0, -0.27], [-Math.PI / 2, 0, 0], [0.13, 0.24, 0.05]);
  // Fire growing at the mouth warns before the flame
  const fire = put('Head', ball, new THREE.MeshBasicMaterial({ color: '#ffb02e' }), [0, 0.25, 0.82]); fire.castShadow = false; fire.scale.setScalar(0.001);
  if (!full) fire.visible = false, parts.splice(parts.indexOf(fire), 1);
  const pose = (t, rage) => {
    wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.y = s * (0.35 + Math.sin(t * (5 + rage * 9)) * 0.38); g.rotation.z = s * rage * 0.2; });
    tail.forEach((g, i) => { g.rotation.y = Math.sin(t * 2.6 - i * 0.6) * 0.3; g.rotation.x = i < 2 ? -0.12 : 0.24; });
    fire.scale.setScalar(0.001 + rage * 0.2 * (1 + Math.sin(t * 40) * 0.12));
  };
  return { parts, pose };
}

export function buildDragon(b) {
  const D = buildNinja(b); D.pose = growDragon(D, b, true).pose; D.root.name = 'DragonNinja'; return D;
}

// Fire dragon: a heavy, seated beast that spits fireballs from afar. Faces +Z, feet at y=0, about 2.1 units tall.
export function buildDrake(c = { skin: '#c8321f', dark: '#7a1712', belly: '#ffc766', wing: '#ff8a2a' }) {
  const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o }), skin = std(c.skin), dark = std(c.dark), belly = std(c.belly), wing = std(c.wing, { side: THREE.DoubleSide }), horn = std('#f7ecd2', { roughness: 0.45 }), eye = std('#1a0d0b', { roughness: 0.3 }), lamp = std('#ffe14a', { emissive: '#ffb400', emissiveIntensity: 0.7 });
  const ball = new THREE.SphereGeometry(1, 22, 15), cone = new THREE.ConeGeometry(1, 1, 12), spike = new THREE.ConeGeometry(1, 1, 4), group = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const put = (j, g, m, p, s, r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; j.add(o); return o; };
  const root = new THREE.Group(); root.name = 'FireDragon'; const body = group(root, 0, 0.58, 0);
  put(body, ball, skin, [0, 0, -0.08], [0.47, 0.52, 0.56]); put(body, ball, belly, [0, 0.02, 0.1], [0.36, 0.46, 0.44]);
  for (let i = 0; i < 4; i++) put(body, ball, dark, [0, 0.26 - i * 0.16, 0.44 + (i === 1 || i === 2 ? 0.07 : 0)], [0.2 - Math.abs(i - 1.5) * 0.02, 0.014, 0.03]);
  for (const s of [1, -1]) {
    put(root, ball, skin, [s * 0.36, 0.3, -0.1], [0.2, 0.28, 0.32]); put(root, ball, dark, [s * 0.38, 0.09, 0.2], [0.15, 0.1, 0.24]);
    put(root, ball, skin, [s * 0.27, 0.42, 0.36], [0.1, 0.28, 0.11], [-0.2, 0, s * 0.12]); put(root, ball, dark, [s * 0.29, 0.13, 0.44], [0.12, 0.09, 0.15]);
    for (const k of [-1, 0, 1]) { put(root, cone, horn, [s * 0.38 + k * 0.08, 0.07, 0.44], [0.03, 0.11, 0.03], [1.6, 0, 0]); put(root, cone, horn, [s * 0.29 + k * 0.065, 0.1, 0.6], [0.026, 0.1, 0.026], [1.6, 0, 0]); }
  }
  // Neck and head
  const neck = group(body, 0, 0.36, 0.1); put(neck, ball, skin, [0, 0.12, 0.02], [0.27, 0.3, 0.27]); put(neck, ball, belly, [0, 0.1, 0.12], [0.18, 0.26, 0.19]); put(neck, ball, skin, [0, 0.34, 0.07], [0.23, 0.25, 0.23]);
  const head = group(neck, 0, 0.56, 0.14), jaw = group(head, 0, -0.08, 0.06);
  put(head, ball, skin, [0, 0.04, 0], [0.34, 0.28, 0.33]); put(head, ball, skin, [0, 0, 0.36], [0.24, 0.15, 0.3]); put(jaw, ball, belly, [0, -0.05, 0.27], [0.2, 0.07, 0.29]); put(jaw, ball, dark, [0, 0, 0.26], [0.16, 0.035, 0.24]);
  for (const s of [1, -1]) {
    put(head, ball, lamp, [s * 0.2, 0.14, 0.2], [0.095, 0.1, 0.07], [0, s * 0.6, 0]); put(head, ball, eye, [s * 0.222, 0.14, 0.258], [0.022, 0.075, 0.02], [0, s * 0.6, 0]); put(head, ball, dark, [s * 0.2, 0.25, 0.21], [0.13, 0.045, 0.08], [0.1, s * 0.5, s * 0.38]);
    put(head, ball, eye, [s * 0.09, 0.09, 0.62], [0.032, 0.024, 0.026]); put(head, ball, skin, [s * 0.09, 0.1, 0.58], [0.075, 0.065, 0.08]);
    for (const [z, l] of [[0.55, 0.11], [0.4, 0.08]]) put(head, cone, horn, [s * 0.15, -0.11, z], [0.028, l, 0.028], [Math.PI, 0, 0]);
    put(head, cone, horn, [s * 0.2, 0.36, -0.16], [0.075, 0.36, 0.075], [-0.75, 0, s * -0.3]); put(head, cone, horn, [s * 0.255, 0.55, -0.4], [0.045, 0.26, 0.045], [-1.15, 0, s * -0.2]);
    put(head, cone, wing, [s * 0.38, 0.06, -0.12], [0.11, 0.3, 0.035], [-0.6, 0, s * -1.2]);
  }
  for (let i = 0; i < 3; i++) put(head, spike, wing, [0, 0.33 - i * 0.06, -0.08 - i * 0.13], [0.04, 0.17, 0.1], [-0.4 - i * 0.4, 0, 0]);
  for (let i = 0; i < 4; i++) put(body, spike, wing, [0, 0.46 - i * 0.18, -0.34 - Math.sin(i * 0.8) * 0.24], [0.045, 0.22, 0.12], [-0.7 - i * 0.35, 0, 0]);
  // Wings
  const w = new THREE.Shape(); w.moveTo(0, 0); w.quadraticCurveTo(0.35, 0.75, 1.15, 0.8); w.quadraticCurveTo(0.96, 0.46, 1.06, 0.08); w.quadraticCurveTo(0.82, 0.28, 0.7, -0.14); w.quadraticCurveTo(0.5, 0.1, 0.34, -0.26); w.quadraticCurveTo(0.22, -0.08, 0, -0.2); w.closePath();
  const V = (x, y) => new THREE.Vector3(x, y, 0), wg = new THREE.ShapeGeometry(w, 9), wings = [1, -1].map(s => { const g = group(body, s * 0.24, 0.26, -0.3); put(g, wg, wing, [0, 0, 0], [s, 1, 1]); for (const [a, b, d, t] of [[V(0, 0), V(s * 0.35, 0.75), V(s * 1.15, 0.8), 0.036], [V(s * 0.3, 0.4), V(s * 0.8, 0.45), V(s * 1.06, 0.08), 0.02], [V(s * 0.18, 0.25), V(s * 0.55, 0.25), V(s * 0.7, -0.14), 0.02]]) put(g, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, d), 12, t, 7), dark, [0, 0, 0], [1, 1, 1]); return g; });
  // Tail curling round the stone
  const tail = []; let at = group(root, 0, 0.26, -0.42);
  for (let i = 0; i < 7; i++) { const r = 0.2 - i * 0.024; put(at, ball, skin, [0, 0, -0.08], [r, r, 0.17]); put(at, spike, wing, [0, r + 0.03, -0.08], [0.035, 0.13, 0.08]); tail.push(at); at = group(at, 0, 0, -0.18); }
  put(at, spike, wing, [0, 0, -0.08], [0.17, 0.3, 0.05], [-H2, 0, 0]);
  const fire = put(head, ball, new THREE.MeshBasicMaterial({ color: '#ffb02e' }), [0, -0.06, 0.66], [0.001, 0.001, 0.001]); fire.castShadow = false;
  // bite runs 0..1..0: the whole neck lunges forward and the jaws snap
  const pose = (t, rage, bite = 0) => {
    body.position.z = bite * 0.34; body.rotation.x = bite * 0.28;
    body.scale.setScalar(1 + Math.sin(t * 2.4) * 0.018); neck.rotation.x = -0.05 - rage * 0.35 * (1 - bite) + bite * 0.75 + Math.sin(t * 1.8) * 0.04; head.rotation.x = 0.12 + rage * 0.3 - bite * 0.45; jaw.rotation.x = 0.06 + rage * 0.5 + bite * 0.25;
    wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.y = s * (0.5 - rage * 0.35 + Math.sin(t * (2.6 + rage * 6)) * 0.22); g.rotation.z = s * (rage * 0.25 - 0.1); });
    tail.forEach((g, i) => { g.rotation.y = 0.24 + Math.sin(t * 1.9 - i * 0.5) * 0.12; g.rotation.x = i === 0 ? -0.1 : 0.035; });
    fire.scale.setScalar(0.001 + rage * 0.2 * (1 + Math.sin(t * 40) * 0.12));
  };
  return { root, pose };
}
const H2 = Math.PI / 2;
