// Treasure chests on the river: what may be inside, the chest itself, and the spring that throws the ninja back.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Tuning. odds add up to 1. gap and first are in rows. Every chest is a fresh draw: earlier ones change nothing.
export const CHEST = { first: 9, gap: [14, 20], odds: { coins: 0.45, back: 0.2, forward: 0.15, suit: 0.1, weapon: 0.1 }, coins: [8, 20], jackpot: 50, jackpotOdds: 0.15, spare: 40, backRows: 3, forwardRows: 4 };

// lucky: the pharaoh's blessing leaves out the spring
export function draw(lucky, r = Math.random()) {
  const list = Object.entries(CHEST.odds).filter(([k]) => !lucky || k !== 'back'); r *= list.reduce((a, [, v]) => a + v, 0);
  for (const [k, v] of list) if ((r -= v) < 0) return k; return 'coins';
}
export const purse = () => Math.random() < CHEST.jackpotOdds ? CHEST.jackpot : CHEST.coins[0] + Math.floor(Math.random() * (CHEST.coins[1] - CHEST.coins[0] + 1));

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
export function buildChest() {
  const wood = std('#9a5a2c'), dark = std('#5d3218'), gold = std('#ffc62e', { metalness: 0.35, roughness: 0.32, emissive: '#7a4a00', emissiveIntensity: 0.4 }), gem = std('#ff3b5c', { emissive: '#ff3b5c', emissiveIntensity: 0.6, roughness: 0.2 }), light = new THREE.MeshBasicMaterial({ color: '#fff0a0' });
  const root = new THREE.Group(), lid = new THREE.Group(), put = (p, g, m, x, y, z, r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, box = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, r);
  put(root, box(0.78, 0.36, 0.5), wood, 0, 0.2, 0); put(root, box(0.82, 0.07, 0.54), dark, 0, 0.05, 0); for (const y of [0.15, 0.26]) put(root, box(0.79, 0.014, 0.512, 0.004), dark, 0, y, 0);
  for (const x of [-0.33, 0.33]) put(root, box(0.09, 0.38, 0.54), gold, x, 0.2, 0); put(root, box(0.8, 0.045, 0.53), gold, 0, 0.375, 0);
  const inside = put(root, box(0.66, 0.02, 0.4, 0.008), light, 0, 0.395, 0); inside.visible = false; inside.castShadow = false;
  // Rounded lid, hinged at the back (the front faces +Z)
  lid.position.set(0, 0.4, -0.25); root.add(lid); const arch = r => new THREE.CylinderGeometry(r, r, 1, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(0);
  const half = (r, w, m, x) => { const o = put(lid, arch(r), m, x, 0, 0.25); o.scale.x = w; o.rotation.x = -Math.PI / 2; return o; }; half(0.25, 0.76, wood, 0); for (const x of [-0.33, 0.33]) half(0.272, 0.09, gold, x); put(lid, box(0.8, 0.045, 0.53), gold, 0, 0.012, 0.25);
  put(lid, box(0.17, 0.2, 0.05), gold, 0, -0.03, 0.525); put(lid, new THREE.OctahedronGeometry(0.052), gem, 0, -0.03, 0.555);
  // open runs 0..1; shake rattles it just before it opens
  const pose = (t, open, shake) => { lid.rotation.x = -open * 1.95 - (shake ? Math.abs(Math.sin(t * 34)) * 0.16 : Math.max(0, Math.sin(t * 2.1) - 0.86) * 0.7 * (1 - open)); root.rotation.z = shake ? Math.sin(t * 52) * 0.07 : 0; inside.visible = open > 0.05; gem.emissiveIntensity = 0.5 + Math.sin(t * 5) * 0.4; };
  root.name = 'Chest'; return { root, pose };
}
export function buildSpring() {
  const root = new THREE.Group(), steel = std('#dfe6f2', { metalness: 0.5, roughness: 0.3 }), red = std('#e5342b'), pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 9; pts.push(new THREE.Vector3(Math.cos(a) * 0.19, i / 90, Math.sin(a) * 0.19)); }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, 0.032, 7), steel), plate = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 26), red), rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 30).rotateX(Math.PI / 2), std('#ffe14a')); plate.add(rim); root.add(coil, plate); for (const o of [coil, plate, rim]) o.castShadow = true; root.visible = false;
  // h: how far it has sprung, about 0..1
  return { root, pose: h => { coil.scale.y = Math.max(0.02, h * 1.1); plate.position.y = h * 1.1; } };
}
