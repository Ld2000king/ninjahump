// Treasure chests on the river: what may be inside, the chest itself, and the spring that throws the ninja back.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { draw as draw3d } from './ink.js';

// Tuning. odds add up to 1. gap and first are in rows. Every chest is a fresh draw: earlier ones change nothing.
export const CHEST = { first: 9, gap: [14, 20], odds: { coins: 0.45, back: 0.2, forward: 0.15, suit: 0.1, weapon: 0.1 }, coins: [8, 20], jackpot: 50, jackpotOdds: 0.15, spare: 40, backRows: 3, forwardRows: 4 };

// The dragon, the rarest prize: the odds in every chest, and the chest that holds him for sure if he has not turned up before
export const RARE = { odds: 0.01, sure: 80 };
export const rare = opened => opened >= RARE.sure || Math.random() < RARE.odds;

// lucky: the pharaoh's blessing leaves out the spring
export function draw(lucky, r = Math.random()) {
  const list = Object.entries(CHEST.odds).filter(([k]) => !lucky || k !== 'back'); r *= list.reduce((a, [, v]) => a + v, 0);
  for (const [k, v] of list) if ((r -= v) < 0) return k; return 'coins';
}
export const purse = () => Math.random() < CHEST.jackpotOdds ? CHEST.jackpot : CHEST.coins[0] + Math.floor(Math.random() * (CHEST.coins[1] - CHEST.coins[0] + 1));

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
// Painted wood: long uneven strokes along the plank
const grain = () => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 128); x.lineCap = 'round';
  for (let i = 0; i < 34; i++) { const y = R() * 128, a = R() * 256, l = 40 + R() * 150; x.strokeStyle = i % 4 ? '#b98a6a' : '#fff3d8'; x.globalAlpha = 0.35 + R() * 0.45; x.lineWidth = 1 + R() * 3; x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(a + l * 0.3, y + R() * 8 - 4, a + l * 0.6, y + R() * 8 - 4, a + l, y); x.stroke(); }
  x.globalAlpha = 0.7; x.strokeStyle = '#8f5f42'; x.lineWidth = 2.5; for (const [a, y] of [[70, 40], [190, 92]]) for (const k of [5, 11]) { x.beginPath(); x.ellipse(a, y, k * 1.8, k * 0.8, 0, 0, 7); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
};
const V = (...a) => new THREE.Vector3(...a);
// The chest: planks of red wood between gold bands, a jewelled lock, and a heap of treasure under the lid. The front faces +Z
export function buildChest() {
  const wood = std('#ffffff', { vertexColors: true, map: grain() }), gold = std('#ffc02a', { emissive: '#8a4a00', emissiveIntensity: 0.4 }), deep = std('#d98a12', { emissive: '#6a3000', emissiveIntensity: 0.3 }), gem = std('#ff2f5c', { emissive: '#ff2f5c', emissiveIntensity: 0.6, flatShading: true });
  const root = new THREE.Group(), lid = new THREE.Group(), bag = new Map(), PLANKS = ['#a8442a', '#8f3522', '#b85032', '#9a3c26'];
  // Collects the parts, so that each material becomes a single mesh. warp widens the box towards its rim
  const put = (home, m, g, x = 0, y = 0, z = 0, r = [0, 0, 0], color = '') => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(1, 1, 1))); if (m === wood) { const c = new THREE.Color(color), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3)); } if (!bag.has(home)) bag.set(home, new Map()); const b = bag.get(home); if (!b.has(m)) b.set(m, []); b.get(m).push(g); };
  const box = (w, h, d, r = 0.015) => new RoundedBoxGeometry(w, h, d, 1, r), rivet = (home, x, y, z, r = 0.021) => put(home, deep, new THREE.IcosahedronGeometry(r, 1), x, y, z), warp = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.86 + Math.min(0.42, Math.max(0, p.getY(i))) / 0.42 * 0.14; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); };
  const W = 0.43, D = 0.29, H = 0.42, END = 0.215;
  // Body
  put(root, wood, box(W * 2 - 0.05, H - 0.05, D * 2 - 0.05), 0, H / 2 + 0.03, 0, undefined, '#3a1410');
  for (let i = 0; i < 4; i++) { const y = 0.095 + i * 0.09; for (const s of [1, -1]) { put(root, wood, box(W * 2, 0.084, 0.05), 0, y, s * (D - 0.025), undefined, PLANKS[(i + (s > 0 ? 0 : 2)) % 4]); put(root, wood, box(D * 2, 0.084, 0.05), s * (W - 0.025), y, 0, [0, Math.PI / 2, 0], PLANKS[(i + 1) % 4]); } }
  for (const s of [1, -1]) {
    for (const [y, h, o] of [[0.045, 0.06, 0.022], [H - 0.012, 0.055, 0.018]]) { put(root, gold, box(W * 2 + o * 2, h, 0.05), 0, y, s * (D - 0.007 + o / 2)); put(root, gold, box(0.05, h, D * 2 + o * 2), s * (W - 0.007 + o / 2), y, 0); }
    for (const q of [1, -1]) { put(root, gold, box(0.1, H - 0.03, 0.1, 0.02), s * (W - 0.03), H / 2, q * (D - 0.03)); put(root, gold, new THREE.SphereGeometry(0.066, 12, 8), s * (W - 0.03), 0.012, q * (D - 0.03)); put(root, gold, box(0.075, H - 0.04, 0.03), s * END, H / 2, q * (D + 0.006)); for (const y of [0.13, 0.22, 0.31]) { rivet(root, s * END, y, q * (D + 0.024)); rivet(root, s * (W - 0.03), y, q * (D + 0.024)); } }
    // A ring to carry it by, on each side
    put(root, gold, box(0.03, 0.11, 0.15, 0.012), s * (W + 0.008), 0.27, 0); put(root, deep, new THREE.TorusGeometry(0.075, 0.018, 8, 20), s * (W + 0.045), 0.2, 0, [0, Math.PI / 2, s * 0.22]); put(root, gold, new THREE.SphereGeometry(0.032, 10, 8), s * (W + 0.034), 0.275, 0);
  }
  for (const g of [...bag.get(root).values()].flat()) warp(g);
  // Lid: an arch of planks, hinged at the back
  lid.position.set(0, H + 0.02, -D); root.add(lid); const RY = 0.25, arch = (out, w) => { const s = new THREE.Shape(); s.absellipse(0, 0, D + out, RY + out, 0, Math.PI); s.lineTo(-D + 0.05, 0); s.absellipse(0, 0, D - 0.05, RY - 0.05, Math.PI, 0, true); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: w - 0.02, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 22 }).translate(0, 0, 0.01 - w / 2).rotateY(Math.PI / 2); };
  for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI, c = Math.cos(a), s = Math.sin(a), dz = -Math.sin(a) * D, dy = Math.cos(a) * RY; put(lid, wood, box(W * 2 - 0.03, 0.05, Math.hypot(dz, dy) * Math.PI / 7 + 0.004), 0, s * (RY - 0.022), D + c * (D - 0.022), [Math.atan2(-dy, dz) + Math.PI, 0, 0], PLANKS[(i * 3 + 1) % 4]); }
  for (const s of [1, -1]) { const cap = new THREE.Shape(); cap.absellipse(0, 0, D - 0.02, RY - 0.02, 0, Math.PI); put(lid, wood, new THREE.ExtrudeGeometry(cap, { depth: 0.03, bevelEnabled: false, curveSegments: 20 }).rotateY(Math.PI / 2), s * (W - 0.035) - 0.015, 0, D, undefined, '#7a2c1e'); put(lid, gold, arch(0.022, 0.1), s * (W - 0.03), 0, D); put(lid, gold, arch(0.016, 0.075), s * END, 0, D); for (const x of [W - 0.03, END]) for (const k of [0.13, 0.32, 0.5, 0.68, 0.87]) { const a = k * Math.PI; rivet(lid, s * x, Math.sin(a) * (RY + 0.028), D + Math.cos(a) * (D + 0.028)); } }
  for (const s of [1, -1]) put(lid, gold, box(W * 2 + 0.03, 0.055, 0.05), 0, 0.022, D + s * (D - 0.008)); for (const s of [1, -1]) put(lid, gold, box(0.05, 0.055, D * 2 + 0.02), s * (W - 0.008), 0.022, D);
  // A jewel on top, which is what the player sees first
  put(lid, gold, new THREE.CylinderGeometry(0.1, 0.13, 0.035, 8), 0, RY + 0.012, D, [0, Math.PI / 8, 0]); put(lid, gem, new THREE.CylinderGeometry(0.045, 0.082, 0.05, 8), 0, RY + 0.048, D, [0, Math.PI / 8, 0]);
  // The lock: a shield with a jewel and a keyhole
  { const s = new THREE.Shape(); [[0, 0.16], [0.1, 0.13], [0.15, 0.05], [0.13, -0.07], [0, -0.17], [-0.13, -0.07], [-0.15, 0.05], [-0.1, 0.13]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); const plate = k => new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).scale(k, k, 1); put(lid, deep, plate(1), 0, 0, D * 2 + 0.02); put(lid, gold, plate(0.8), 0, 0, D * 2 + 0.042);
    put(lid, deep, new THREE.TorusGeometry(0.062, 0.014, 8, 20), 0, 0.03, D * 2 + 0.085); put(lid, gem, new THREE.CylinderGeometry(0.032, 0.058, 0.04, 8), 0, 0.03, D * 2 + 0.095, [Math.PI / 2, Math.PI / 8, 0]); const hole = '#1c0d14'; put(lid, wood, new THREE.CylinderGeometry(0.017, 0.017, 0.012, 12), 0, -0.057, D * 2 + 0.082, [Math.PI / 2, 0, 0], hole); put(lid, wood, new THREE.BoxGeometry(0.016, 0.045, 0.012), 0, -0.078, D * 2 + 0.082, undefined, hole); }
  // The treasure, seen while the lid is up
  const heap = new THREE.Group(), blue = std('#2fd0ff', { emissive: '#0a6ac8', emissiveIntensity: 0.6, flatShading: true }), green = std('#3af08a', { emissive: '#0a8a4a', emissiveIntensity: 0.6, flatShading: true }); let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, top = (x, z) => H - 0.03 + 0.15 * Math.max(0, 1 - (x / 0.46) ** 2) * Math.max(0, 1 - (z / 0.32) ** 2); root.add(heap);
  { const g = new THREE.SphereGeometry(1, 20, 8, 0, 7, 0, Math.PI / 2).scale(0.38, 0.11, 0.24); put(heap, deep, g, 0, H - 0.03, 0); } for (let i = 0; i < 64; i++) { const x = (R() - 0.5) * 0.7, z = (R() - 0.5) * 0.43, m = i % 5 ? gold : deep, r = [(R() - 0.5) * 1.3, R() * 3, (R() - 0.5) * 1.3]; put(heap, m, new THREE.CylinderGeometry(0.055, 0.055, 0.016, 14), x, top(x, z), z, r); }
  [[gem, -0.2, 0.09, 0.055], [blue, 0.17, 0.11, 0.05], [green, 0.02, 0.14, 0.045], [blue, -0.06, -0.08, 0.05], [gem, 0.24, -0.05, 0.045]].forEach(([m, x, z, r], i) => put(heap, m, new THREE.IcosahedronGeometry(r, 0), x, top(x, z) + 0.025, z, [i, i * 2, 0]));
  for (const [home, list] of bag) for (const [m, gs] of list) { for (const g of gs) if (m !== wood) g.deleteAttribute('uv'); const o = new THREE.Mesh(mergeGeometries(gs), m); gs.forEach(g => g.dispose()); o.castShadow = o.receiveShadow = home !== heap; home.add(o); }
  // Moved one by one, so that each keeps a fine outline of its own
  const all = []; root.traverse(o => { if (o.isMesh) all.push(o); }); draw3d(root, [() => all.forEach(o => { o.position.x = 1; })]); all.forEach(o => { o.position.x = 0; });
  // Light out of the open chest, and glints that call from afar
  const shine = (g, color) => { const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, c: { value: new THREE.Color(color) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c,k*pow(1.-u.y,1.6)*(.65+.35*sin(u.x*44.)));}', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); o.visible = false; root.add(o); return o; };
  const beam = shine(new THREE.CylinderGeometry(0.75, 0.32, 1.5, 28, 1, true).translate(0, 0.75, 0), '#ffd24a'); beam.position.y = H; beam.scale.z = 0.7;
  const star = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.16 : 1; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const spark = new THREE.ShapeGeometry(star), white = new THREE.MeshBasicMaterial({ color: '#fffbe0', side: THREE.DoubleSide, depthTest: true });
  const glints = [[-0.42, 0.6, 0.36], [0.4, 0.7, 0.2], [0.12, 0.33, 0.48], [-0.2, 0.84, 0]].map(p => { const o = new THREE.Mesh(spark, white); o.position.set(...p); o.onBeforeRender = (r, s, cam) => { o.parent.getWorldQuaternion(face).invert().multiply(cam.quaternion); o.quaternion.copy(face); }; root.add(o); return o; }), face = new THREE.Quaternion();
  // open runs 0..1; shake rattles it just before it opens
  const pose = (t, open, shake) => {
    lid.rotation.x = -open * 1.95 - (shake ? Math.abs(Math.sin(t * 34)) * 0.16 : Math.max(0, Math.sin(t * 2.1) - 0.86) * 0.7 * (1 - open)); root.rotation.z = shake ? Math.sin(t * 52) * 0.07 : 0; heap.visible = lid.rotation.x < -0.01; beam.visible = open > 0.05; beam.material.uniforms.k.value = open * (0.62 + Math.sin(t * 9) * 0.08); beam.rotation.y = t * 0.6;
    gemK.emissiveIntensity = 0.5 + Math.sin(t * 5) * 0.4; glints.forEach((o, i) => { const k = Math.max(0, Math.sin(t * 2.3 + i * 1.9)) ** 6 * (1 - open); o.visible = k > 0.02; o.scale.setScalar(0.13 * k + 0.001); });
  };
  let gemK = gem; root.traverse(o => { if (o.isMesh && o.parent === lid && o.material.color?.equals(gem.color)) gemK = o.material; }); root.name = 'Chest'; return { root, pose };
}
export function buildSpring() {
  const root = new THREE.Group(), steel = std('#dfe6f2', { metalness: 0.5, roughness: 0.3 }), red = std('#e5342b'), pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 9; pts.push(new THREE.Vector3(Math.cos(a) * 0.19, i / 90, Math.sin(a) * 0.19)); }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, 0.032, 7), steel), plate = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 26), red), rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 30).rotateX(Math.PI / 2), std('#ffe14a')); plate.add(rim); root.add(coil, plate); for (const o of [coil, plate, rim]) o.castShadow = true; root.visible = false;
  // h: how far it has sprung, about 0..1
  return { root, pose: h => { coil.scale.y = Math.max(0.02, h * 1.1); plate.position.y = h * 1.1; } };
}
