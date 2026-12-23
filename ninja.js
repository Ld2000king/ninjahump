// Ninja game character: geometry, joints and animation clips. Faces +Z, feet at y=0, about 2.3 units tall.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const CLANS = [
  { id: 'night', name: 'לילה', suit: '#2c3166', dark: '#191c40', accent: '#e5342b', sky: '#f2683c', sun: '#ffd9a0', far: '#d94a30', near: '#8f2437' },
  { id: 'fire', name: 'אש', suit: '#b3261e', dark: '#5e1118', accent: '#ffc23d', sky: '#f7b733', sun: '#fff0c2', far: '#ea8a24', near: '#a3401d' },
  { id: 'forest', name: 'יער', suit: '#2f6b46', dark: '#183a2b', accent: '#f08a24', sky: '#a9d3a0', sun: '#f6f7d4', far: '#6fae80', near: '#245a48' },
  { id: 'snow', name: 'שלג', suit: '#e9edf2', dark: '#8b9ab0', accent: '#1f7fd1', sky: '#6db4dc', sun: '#ffffff', far: '#4a90c2', near: '#1d4f86' }
];
const D = Math.PI / 180, R = 0.46;

export function buildNinja(clan = CLANS[0]) {
  const std = (name, color, roughness = 0.75, metalness = 0) => Object.assign(new THREE.MeshStandardMaterial({ color, roughness, metalness }), { name });
  const M = {
    suit: std('suit', clan.suit), dark: std('dark', clan.dark, 0.85), accent: std('accent', clan.accent, 0.65),
    skin: std('skin', '#f3bf95', 0.6), wrap: std('wrap', '#e8dcc6', 0.9), steel: std('steel', '#cfd6de', 0.28, 0.65),
    gold: std('gold', '#d9a441', 0.4, 0.5), eye: std('eye', '#17131c', 0.25), white: std('white', '#ffffff', 0.4)
  };
  const J = {}, parts = new Map();
  const joint = (name, parent, x, y, z) => { const o = new THREE.Group(); o.name = name; o.position.set(x, y, z); if (parent) J[parent].add(o); J[name] = o; };
  const add = (j, mat, geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => {
    let g = geo.index ? geo : mergeVertices(geo);
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r.map(a => a * D))), new THREE.Vector3(...s)));
    const k = j + '|' + mat; if (!parts.has(k)) parts.set(k, []); parts.get(k).push(g);
  };
  const ball = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);
  const box = (x, y, z, r = 0.02) => new RoundedBoxGeometry(x, y, z, 2, r);
  const cyl = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n);
  const ring = (r, t, n = 24) => new THREE.TorusGeometry(r, t, 8, n);
  const lathe = pts => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 28);
  const shell = (k, t0, t1, p0 = 0, p1 = Math.PI * 2) => new THREE.SphereGeometry(R * k, 36, 14, p0, p1 - p0, t0, t1 - t0);

  // Joints
  joint('Ninja', null, 0, 0, 0); joint('Hips', 'Ninja', 0, 0.8, 0); joint('Chest', 'Hips', 0, 0.12, 0); joint('Head', 'Chest', 0, 0.5, 0);
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    joint('Arm' + S, 'Chest', s * 0.27, 0.36, 0); joint('Fore' + S, 'Arm' + S, 0, -0.25, 0); joint('Hand' + S, 'Fore' + S, 0, -0.27, 0);
    joint('Leg' + S, 'Hips', s * 0.145, -0.05, 0); joint('Shin' + S, 'Leg' + S, 0, -0.33, 0); joint('Foot' + S, 'Shin' + S, 0, -0.32, 0);
  }
  joint('Scarf1', 'Chest', 0.1, 0.45, -0.22);
  for (let i = 2; i < 6; i++) joint('Scarf' + i, 'Scarf' + (i - 1), 0, -0.2, 0);
  joint('TailL1', 'Head', 0.04, 0.55, -0.49); joint('TailL2', 'TailL1', 0, -0.17, 0);
  joint('TailR1', 'Head', -0.04, 0.55, -0.49); joint('TailR2', 'TailR1', 0, -0.17, 0);
  joint('SwordBack', 'Chest', 0, 0, 0); joint('Sheath', 'Chest', 0, 0, 0); joint('SwordHand', 'HandR', 0, -0.04, 0); joint('Shuriken', 'Ninja', 0, 1.2, 0.5);

  // Head: hood shells over a dark core leave an eye slit
  const c = [0, 0.4, 0], sq = [1.05, 0.96, 1], slit = 0.86, mid = Math.PI / 2;
  add('Head', 'dark', ball(R, 32, 22), c, undefined, sq);
  add('Head', 'skin', shell(1.012, 1.28, 1.86, mid - slit - 0.05, mid + slit + 0.05), c, undefined, sq);
  add('Head', 'suit', shell(1.06, 0, 1.32), c, undefined, sq);
  add('Head', 'suit', shell(1.055, 1.3, 1.84, mid + slit, mid - slit + Math.PI * 2), c, undefined, sq);
  add('Head', 'suit', shell(1.055, 1.82, Math.PI), c, undefined, sq);
  add('Head', 'dark', shell(1.075, 1.8, 1.88, mid - slit - 0.1, mid + slit + 0.1), c, undefined, sq);
  add('Head', 'accent', shell(1.09, 1.03, 1.3), c, undefined, sq);
  add('Head', 'accent', ball(0.07), [0, 0.55, -0.49], undefined, [1.2, 0.9, 0.8]);
  for (const s of [1, -1]) {
    add('Head', 'white', ball(0.1), [s * 0.165, 0.4, 0.428], [0, s * 20, 0], [0.92, 1, 0.3]);
    add('Head', 'eye', ball(0.075), [s * 0.155, 0.397, 0.452], [0, s * 18, 0], [0.88, 1.12, 0.3]);
    add('Head', 'white', ball(0.022, 10, 8), [s * 0.155 + 0.025, 0.432, 0.475], undefined, [1, 1, 0.5]);
    add('Head', 'dark', box(0.21, 0.045, 0.05), [s * 0.17, 0.492, 0.452], [0, s * 20, s * 17]);
  }
  for (const S of ['L', 'R']) { add('Tail' + S + '1', 'accent', box(0.085, 0.2, 0.022, 0.01), [0, -0.085, 0]); add('Tail' + S + '2', 'accent', box(0.075, 0.2, 0.022, 0.01), [0, -0.085, 0]); }

  // Body
  add('Hips', 'suit', lathe([[0, -0.16], [0.17, -0.14], [0.255, -0.04], [0.25, 0.08], [0.22, 0.16], [0, 0.18]]), undefined, undefined, [1, 1, 0.8]);
  add('Hips', 'suit', box(0.25, 0.27, 0.03), [0, -0.13, 0.205], [-7, 0, 0]);
  add('Hips', 'suit', box(0.25, 0.27, 0.03), [0, -0.13, -0.205], [7, 0, 0]);
  add('Hips', 'accent', box(0.25, 0.03, 0.036, 0.01), [0, -0.235, 0.218], [-7, 0, 0]);
  add('Chest', 'suit', lathe([[0, -0.08], [0.22, -0.06], [0.235, 0.05], [0.275, 0.22], [0.275, 0.33], [0.2, 0.43], [0, 0.47]]), undefined, undefined, [1, 1, 0.78]);
  add('Hips', 'accent', lathe([[0.2, 0.02], [0.262, 0.03], [0.266, 0.12], [0.2, 0.14]]), undefined, undefined, [1, 1, 0.83]);
  add('Hips', 'accent', ball(0.055), [0.09, 0.075, 0.215], undefined, [1.2, 1, 0.7]);
  add('Hips', 'accent', box(0.065, 0.2, 0.024, 0.01), [0.07, -0.05, 0.236], [-5, 0, -10]);
  add('Hips', 'accent', box(0.065, 0.17, 0.024, 0.01), [0.13, -0.03, 0.228], [-5, 0, 16]);
  add('Chest', 'dark', box(0.07, 0.4, 0.03, 0.012), [-0.055, 0.21, 0.207], [4, 0, 31]);
  add('Chest', 'dark', box(0.07, 0.4, 0.034, 0.012), [0.055, 0.21, 0.212], [4, 0, -31]);
  add('Chest', 'accent', ring(0.185, 0.085, 28), [0, 0.44, 0], [90, 0, 0], [1.12, 0.95, 0.95]);
  add('Chest', 'accent', ring(0.2, 0.055, 28), [0, 0.375, 0.012], [97, 0, 5], [1.1, 1, 1]);
  add('Scarf1', 'accent', ball(0.075), [0, 0, 0]);
  for (let i = 1; i < 6; i++) add('Scarf' + i, 'accent', box(0.2 + i * 0.012, 0.235, 0.03, 0.014), [0, -0.1, 0]);

  for (const [S, s] of [['L', 1], ['R', -1]]) {
    // Arm
    add('Arm' + S, 'suit', new THREE.CapsuleGeometry(0.098, 0.17, 6, 16), [0, -0.11, 0]);
    add('Arm' + S, 'dark', new THREE.SphereGeometry(0.155, 20, 8, 0, Math.PI * 2, 0, 1.45), [s * 0.02, -0.03, 0], [0, 0, s * -22], [1, 0.95, 1.05]);
    add('Arm' + S, 'gold', ring(0.153, 0.013), [s * 0.028, -0.012, 0], [90, s * 22, 0], [1, 1.05, 1]);
    add('Fore' + S, 'suit', ball(0.095), [0, 0, 0]);
    add('Fore' + S, 'wrap', cyl(0.092, 0.07, 0.2), [0, -0.125, 0]);
    for (let i = 0; i < 4; i++) add('Fore' + S, 'wrap', ring(0.088 - i * 0.005, 0.015, 18), [0, -0.05 - i * 0.05, 0], [90 + (i % 2 ? 8 : -8), 0, 0]);
    add('Hand' + S, 'dark', ball(0.088), [0, -0.03, 0.005], undefined, [0.9, 1, 1.05]);
    add('Hand' + S, 'dark', new THREE.CapsuleGeometry(0.03, 0.05, 4, 10), [s * -0.045, -0.03, 0.07], [60, 0, s * 20]);
    // Leg: baggy trousers, wrapped shins, split-toe boots
    add('Leg' + S, 'suit', lathe([[0, -0.4], [0.12, -0.38], [0.158, -0.29], [0.15, -0.15], [0.13, 0], [0.07, 0.08], [0, 0.09]]));
    add('Shin' + S, 'suit', ball(0.135), [0, -0.03, 0]);
    add('Shin' + S, 'wrap', cyl(0.105, 0.08, 0.24), [0, -0.18, 0]);
    for (let i = 0; i < 4; i++) add('Shin' + S, 'wrap', ring(0.1 - i * 0.006, 0.016, 18), [0, -0.09 - i * 0.055, 0], [90 + (i % 2 ? 8 : -8), 0, 0]);
    add('Foot' + S, 'dark', ball(0.1), [0, -0.015, 0], undefined, [1, 0.95, 1.1]);
    add('Foot' + S, 'dark', ball(0.085), [s * 0.035, -0.045, 0.12], undefined, [0.72, 0.68, 1.35]);
    add('Foot' + S, 'dark', ball(0.08), [s * -0.045, -0.045, 0.125], undefined, [0.6, 0.68, 1.35]);
    add('Foot' + S, 'wrap', box(0.19, 0.03, 0.33, 0.014), [0, -0.092, 0.055]);
  }

  // Katana: sheath stays on the back, the hilt moves to the hand while attacking
  const back = [0, 0, 38], at = (d, z = -0.29) => [-Math.sin(38 * D) * d + 0.02, Math.cos(38 * D) * d + 0.2, z];
  add('Sheath', 'dark', box(0.075, 0.82, 0.05, 0.022), at(-0.12), back);
  add('Sheath', 'gold', box(0.085, 0.05, 0.06, 0.015), at(-0.52), back);
  add('Sheath', 'accent', box(0.088, 0.045, 0.062, 0.015), at(0.12), back);
  const hilt = (j, pos, rot) => {
    add(j, 'gold', cyl(0.085, 0.085, 0.022, 20), pos(0), rot);
    add(j, 'wrap', cyl(0.03, 0.032, 0.27, 12), pos(0.145), rot);
    for (let i = 0; i < 4; i++) add(j, 'accent', cyl(0.035, 0.035, 0.018, 12), pos(0.05 + i * 0.06), rot);
    add(j, 'gold', ball(0.038, 12, 8), pos(0.285), rot);
  };
  hilt('SwordBack', d => at(d + 0.31), back);
  hilt('SwordHand', d => [0, 0, 0.1 - d], [90, 0, 0]);
  const bl = new THREE.Shape(); bl.moveTo(0, -0.032); bl.quadraticCurveTo(0.5, -0.03, 0.95, 0.075); bl.quadraticCurveTo(0.5, 0.045, 0, 0.032);
  add('SwordHand', 'steel', new THREE.ExtrudeGeometry(bl, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 10 }), [0.006, 0, 0.1], [0, -90, 0]);

  const st = new THREE.Shape();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.055 : 0.18; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.025, 0, Math.PI * 2, true); st.holes.push(hole);
  add('Shuriken', 'steel', new THREE.ExtrudeGeometry(st, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 6 }), undefined, [90, 0, 0]);

  // One mesh per joint and material keeps draw calls low
  for (const [k, list] of parts) {
    const [j, m] = k.split('|'), mesh = new THREE.Mesh(mergeGeometries(list), M[m]);
    mesh.name = j + '_' + m; mesh.castShadow = mesh.receiveShadow = true; J[j].add(mesh);
  }
  J.SwordHand.scale.setScalar(0.001); J.Shuriken.scale.setScalar(0.001);
  return { root: J.Ninja, joints: J, materials: M, clips: makeClips(J) };
}

export function paint(materials, clan) { materials.suit.color.set(clan.suit); materials.dark.color.set(clan.dark); materials.accent.color.set(clan.accent); }

// Poses are joint angles in degrees at key times (0..1). Forward swing of a limb is negative x.
function makeClips(J) {
  const FPS = 30;
  const sample = (keys, u, loop) => {
    let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], t = (u - a[0]) / (b[0] - a[0]), n = keys.length;
    if (!loop) { const e = t * t * (3 - 2 * t); return a[1].map((v, k) => v + (b[1][k] - v) * e); }
    const p = keys[i ? i - 1 : n - 2][1], q = keys[i < n - 2 ? i + 2 : 1][1];
    return a[1].map((v, k) => 0.5 * (2 * v + (b[1][k] - p[k]) * t + (2 * p[k] - 5 * v + 4 * b[1][k] - q[k]) * t * t + (3 * v - p[k] - 3 * b[1][k] + q[k]) * t * t * t));
  };
  const rest = { ArmL: [-8, 0, 20], ArmR: [-8, 0, -20], ForeL: [-28, 0, 0], ForeR: [-28, 0, 0], LegL: [-6, 0, 7], LegR: [4, 0, -7], ShinL: [10, 0, 0], ShinR: [8, 0, 0], FootL: [-4, 0, -7], FootR: [-12, 0, 7], Chest: [0, 0, 0], Head: [0, 0, 0], Hips: [0, 0, 0] };
  const make = (name, dur, loop, rot, pos = {}, o = {}) => {
    const N = Math.round(dur * FPS), T = Array.from({ length: N + 1 }, (_, i) => i / N * dur), tracks = [], q = new THREE.Quaternion(), e = new THREE.Euler();
    const fill = (j, f) => { const v = []; for (let i = 0; i <= N; i++) { e.set(...f(i / N).map(a => a * D)); q.setFromEuler(e); v.push(q.x, q.y, q.z, q.w); } tracks.push(new THREE.QuaternionKeyframeTrack(j + '.quaternion', T, v)); };
    for (const j in rest) { const k = rot[j] || [[0, rest[j]], [1, rest[j]]]; fill(j, u => sample(k, u, loop)); }
    // Cloth trails behind: w = how far it lifts, c = wave cycles per clip
    const { lift = [[0, [14]], [1, [14]]], wave = 7, cyc = 1 } = o;
    for (let i = 1; i < 6; i++) fill('Scarf' + i, u => { const L = sample(lift, u, loop)[0]; return [(i === 1 ? L : L * 0.06) + wave * (0.4 + i * 0.25) * Math.sin((u * cyc - i * 0.16) * Math.PI * 2), 0, i === 1 ? 10 : wave * 0.4 * Math.sin((u * cyc - i * 0.2) * Math.PI * 2)]; });
    for (const [S, s] of [['L', 1], ['R', -1]]) for (const i of [1, 2]) fill('Tail' + S + i, u => { const L = sample(lift, u, loop)[0]; return [(i === 1 ? L + 6 : 0) + wave * 1.2 * Math.sin((u * cyc - i * 0.2 - (s > 0 ? 0 : 0.15)) * Math.PI * 2), 0, i === 1 ? s * 16 : 0]; });
    const P = Object.assign({ Hips: [[0, [0, 0, 0]], [1, [0, 0, 0]]] }, pos);
    for (const j in P) { const b = J[j].position, v = []; for (let i = 0; i <= N; i++) { const d = sample(P[j], i / N, loop && j === 'Hips'); v.push(b.x + d[0], b.y + d[1], b.z + d[2]); } tracks.push(new THREE.VectorKeyframeTrack(j + '.position', T, v)); }
    const show = (j, a, b) => { const on = [1, 1, 1], off = [0.001, 0.001, 0.001], v = a === null ? [off, off] : a <= 0 ? [on, on] : [off, on, off, off], t = a === null || a <= 0 ? [0, dur] : [0, a * dur, b * dur, dur]; tracks.push(new THREE.VectorKeyframeTrack(j + '.scale', t, v.flat(), THREE.InterpolateDiscrete)); };
    const inv = (j, a, b) => { const on = [1, 1, 1], off = [0.001, 0.001, 0.001]; tracks.push(new THREE.VectorKeyframeTrack(j + '.scale', a === null ? [0, dur] : [0, a * dur, b * dur, dur], (a === null ? [on, on] : [on, off, on, on]).flat(), THREE.InterpolateDiscrete)); };
    const sw = o.sword || [null]; show('SwordHand', ...sw); inv('SwordBack', ...sw); show('Shuriken', ...(o.star || [null]));
    if (o.star) fill('Shuriken', u => [0, u * 2600, 0]);
    return new THREE.AnimationClip(name, dur, tracks);
  };
  const K = (...a) => a, H = [0, 0.5, 1];
  const osc = (a, b) => K([H[0], a], [H[1], b], [H[2], a]);
  const run = { a: [[0, [-58, 0, 3]], [0.25, [-12, 0, 3]], [0.5, [42, 0, 3]], [0.75, [-20, 0, 3]], [1, [-58, 0, 3]]], k: [[0, [32, 0, 0]], [0.25, [18, 0, 0]], [0.5, [48, 0, 0]], [0.75, [108, 0, 0]], [1, [32, 0, 0]]] };
  const half = (keys, s) => { const v = keys.slice(0, 4).map(k => k[1]); return [0, 1, 2, 3, 4].map(i => { const x = v[(i + 2) % 4]; return [i / 4, [x[0], x[1], x[2] * s]]; }); };
  return [
    make('Idle', 2.4, true, {
      Chest: osc([2, 0, 0], [5, 0, 0]), Head: osc([-2, 0, 0], [-4, 0, 0]), ArmL: osc([-6, 0, 24], [-10, 0, 20]), ArmR: osc([-6, 0, -24], [-10, 0, -20]),
      LegL: osc([-12, 0, 9], [-17, 0, 9]), ShinL: osc([20, 0, 0], [29, 0, 0]), FootL: osc([-8, 0, -9], [-12, 0, -9]), LegR: osc([-4, 0, -9], [-9, 0, -9]), ShinR: osc([18, 0, 0], [27, 0, 0]), FootR: osc([-14, 0, 9], [-18, 0, 9])
    }, { Hips: osc([0, -0.012, 0], [0, -0.03, 0]) }),
    make('Run', 0.6, true, {
      Hips: osc([10, 8, 0], [10, -8, 0]), Chest: osc([20, -10, 0], [20, 10, 0]), Head: osc([-24, 2, 0], [-24, -2, 0]),
      LegL: run.a, ShinL: run.k, LegR: half(run.a, -1), ShinR: half(run.k, 1),
      FootL: osc([-8, 0, 0], [22, 0, 0]), FootR: osc([22, 0, 0], [-8, 0, 0]),
      ArmL: osc([62, 0, 26], [54, 0, 22]), ArmR: osc([54, 0, -22], [62, 0, -26]), ForeL: osc([-6, 0, 0], [-12, 0, 0]), ForeR: osc([-12, 0, 0], [-6, 0, 0])
    }, { Hips: [[0, [0, -0.05, 0]], [0.25, [0, 0.05, 0]], [0.5, [0, -0.05, 0]], [0.75, [0, 0.05, 0]], [1, [0, -0.05, 0]]] }, { lift: [[0, [58]], [1, [58]]], wave: 9, cyc: 1 }),
    make('Jump', 1.15, false, {
      Hips: K([0, [0, 0, 0]], [0.18, [22, 0, 0]], [0.32, [0, 0, 0]], [0.72, [360, 0, 0]], [0.86, [378, 0, 0]], [1, [360, 0, 0]]),
      Chest: K([0, [0, 0, 0]], [0.18, [18, 0, 0]], [0.32, [-6, 0, 0]], [0.5, [38, 0, 0]], [0.72, [6, 0, 0]], [0.86, [16, 0, 0]], [1, [0, 0, 0]]),
      Head: K([0, [0, 0, 0]], [0.18, [-28, 0, 0]], [0.5, [18, 0, 0]], [0.72, [0, 0, 0]], [0.86, [-24, 0, 0]], [1, [0, 0, 0]]),
      ArmL: K([0, rest.ArmL], [0.18, [55, 0, 24]], [0.32, [-160, 0, 18]], [0.5, [-62, 0, 14]], [0.72, [-30, 0, 80]], [0.86, [20, 0, 42]], [1, rest.ArmL]),
      ArmR: K([0, rest.ArmR], [0.18, [55, 0, -24]], [0.32, [-160, 0, -18]], [0.5, [-62, 0, -14]], [0.72, [-30, 0, -80]], [0.86, [20, 0, -42]], [1, rest.ArmR]),
      ForeL: K([0, rest.ForeL], [0.32, [-8, 0, 0]], [0.5, [-80, 0, 0]], [0.72, [-15, 0, 0]], [1, rest.ForeL]), ForeR: K([0, rest.ForeR], [0.32, [-8, 0, 0]], [0.5, [-80, 0, 0]], [0.72, [-15, 0, 0]], [1, rest.ForeR]),
      LegL: K([0, rest.LegL], [0.18, [-78, 0, 9]], [0.32, [8, 0, 4]], [0.5, [-112, 0, 6]], [0.72, [-24, 0, 6]], [0.86, [-72, 0, 10]], [1, rest.LegL]),
      LegR: K([0, rest.LegR], [0.18, [-78, 0, -9]], [0.32, [14, 0, -4]], [0.5, [-112, 0, -6]], [0.72, [-14, 0, -6]], [0.86, [-72, 0, -10]], [1, rest.LegR]),
      ShinL: K([0, rest.ShinL], [0.18, [96, 0, 0]], [0.32, [6, 0, 0]], [0.5, [122, 0, 0]], [0.72, [22, 0, 0]], [0.86, [92, 0, 0]], [1, rest.ShinL]),
      ShinR: K([0, rest.ShinR], [0.18, [96, 0, 0]], [0.32, [12, 0, 0]], [0.5, [122, 0, 0]], [0.72, [22, 0, 0]], [0.86, [92, 0, 0]], [1, rest.ShinR]),
      FootL: K([0, rest.FootL], [0.18, [-40, 0, 0]], [0.32, [45, 0, 0]], [0.72, [15, 0, 0]], [0.86, [-38, 0, 0]], [1, rest.FootL]), FootR: K([0, rest.FootR], [0.18, [-40, 0, 0]], [0.32, [45, 0, 0]], [0.72, [15, 0, 0]], [0.86, [-38, 0, 0]], [1, rest.FootR])
    }, { Hips: K([0, [0, 0, 0]], [0.18, [0, -0.24, 0]], [0.32, [0, 0.35, 0]], [0.5, [0, 0.95, 0]], [0.74, [0, 0.06, 0]], [0.86, [0, -0.22, 0]], [1, [0, 0, 0]]) }, { lift: [[0, [14]], [0.2, [30]], [0.35, [-4]], [0.6, [60]], [0.8, [120]], [1, [14]]], wave: 9, cyc: 2 }),
    make('Attack', 0.95, false, {
      Hips: K([0, [0, 0, 0]], [0.28, [0, -32, 0]], [0.48, [8, 38, 0]], [0.7, [8, 42, 0]], [1, [0, 0, 0]]),
      Chest: K([0, [0, 0, 0]], [0.28, [-10, -28, 0]], [0.48, [22, 26, 0]], [0.7, [22, 30, 0]], [1, [0, 0, 0]]),
      Head: K([0, [0, 0, 0]], [0.28, [4, 46, 0]], [0.48, [-20, -44, 0]], [0.7, [-20, -48, 0]], [1, [0, 0, 0]]),
      ArmR: K([0, rest.ArmR], [0.14, [-120, 0, -50]], [0.28, [-150, 0, -62]], [0.48, [-48, 0, 26]], [0.7, [-40, 0, 32]], [1, rest.ArmR]),
      ForeR: K([0, rest.ForeR], [0.14, [-80, 0, 0]], [0.28, [-52, 0, 0]], [0.48, [-6, 0, 0]], [0.7, [-10, 0, 0]], [1, rest.ForeR]),
      ArmL: K([0, rest.ArmL], [0.28, [-62, 0, 26]], [0.48, [42, 0, 48]], [0.7, [46, 0, 46]], [1, rest.ArmL]),
      LegL: K([0, rest.LegL], [0.28, [-10, 0, 10]], [0.48, [-58, 0, 8]], [0.7, [-58, 0, 8]], [1, rest.LegL]), ShinL: K([0, rest.ShinL], [0.28, [16, 0, 0]], [0.48, [58, 0, 0]], [0.7, [58, 0, 0]], [1, rest.ShinL]), FootL: K([0, rest.FootL], [0.48, [-8, 0, -6]], [0.7, [-8, 0, -6]], [1, rest.FootL]),
      LegR: K([0, rest.LegR], [0.28, [-14, 0, -12]], [0.48, [34, 0, -12]], [0.7, [34, 0, -12]], [1, rest.LegR]), ShinR: K([0, rest.ShinR], [0.28, [24, 0, 0]], [0.48, [18, 0, 0]], [0.7, [18, 0, 0]], [1, rest.ShinR]), FootR: K([0, rest.FootR], [0.48, [-30, 0, 8]], [0.7, [-30, 0, 8]], [1, rest.FootR])
    }, { Hips: K([0, [0, 0, 0]], [0.28, [0, -0.02, -0.06]], [0.48, [0, -0.13, 0.14]], [0.7, [0, -0.13, 0.15]], [1, [0, 0, 0]]) }, { sword: [0.12, 0.92], lift: [[0, [14]], [0.28, [20]], [0.55, [62]], [1, [14]]], wave: 8, cyc: 2 }),
    make('Throw', 0.9, false, {
      Hips: K([0, [0, 0, 0]], [0.3, [0, -30, 0]], [0.48, [6, 28, 0]], [0.7, [6, 28, 0]], [1, [0, 0, 0]]), Chest: K([0, [0, 0, 0]], [0.3, [-4, -30, 0]], [0.48, [14, 24, 0]], [0.7, [14, 24, 0]], [1, [0, 0, 0]]), Head: K([0, [0, 0, 0]], [0.3, [0, 50, 0]], [0.48, [-14, -42, 0]], [0.7, [-14, -42, 0]], [1, [0, 0, 0]]),
      ArmR: K([0, rest.ArmR], [0.3, [-95, 0, -58]], [0.48, [-82, 0, 14]], [0.7, [-72, 0, 20]], [1, rest.ArmR]), ForeR: K([0, rest.ForeR], [0.3, [-112, 0, 0]], [0.48, [-4, 0, 0]], [0.7, [-8, 0, 0]], [1, rest.ForeR]),
      ArmL: K([0, rest.ArmL], [0.3, [-78, 0, 10]], [0.48, [34, 0, 34]], [0.7, [34, 0, 34]], [1, rest.ArmL]),
      LegL: K([0, rest.LegL], [0.48, [-42, 0, 8]], [0.7, [-42, 0, 8]], [1, rest.LegL]), ShinL: K([0, rest.ShinL], [0.48, [40, 0, 0]], [0.7, [40, 0, 0]], [1, rest.ShinL]), LegR: K([0, rest.LegR], [0.48, [26, 0, -10]], [0.7, [26, 0, -10]], [1, rest.LegR]), FootR: K([0, rest.FootR], [0.48, [-24, 0, 8]], [0.7, [-24, 0, 8]], [1, rest.FootR])
    }, { Hips: K([0, [0, 0, 0]], [0.48, [0, -0.07, 0.08]], [0.7, [0, -0.07, 0.08]], [1, [0, 0, 0]]), Shuriken: K([0, [0, 0, 0]], [0.44, [0, 0, 0.1]], [0.86, [0, 0.1, 5]], [1, [0, 0.1, 5]]) }, { star: [0.44, 0.86], lift: [[0, [14]], [0.5, [48]], [1, [14]]], wave: 8, cyc: 2 }),
    // After a race: jumping with one hand high for the cup and the other fist pumping; or hanging head and arms, and a kick at the ground
    make('Cheer', 0.8, true, {
      Chest: osc([6, 0, 0], [-8, 0, 0]), Head: osc([2, 0, 5], [-8, 0, -5]), ArmR: osc([-158, 0, -34], [-168, 0, -26]), ForeR: osc([-14, 0, 0], [-4, 0, 0]), ArmL: osc([-70, 0, 34], [-158, 0, 30]), ForeL: osc([-100, 0, 0], [-30, 0, 0]),
      LegL: osc([-42, 0, 10], [-34, 0, 16]), LegR: osc([-42, 0, -10], [14, 0, -14]), ShinL: osc([66, 0, 0], [78, 0, 0]), ShinR: osc([66, 0, 0], [52, 0, 0]), FootL: osc([-24, 0, -8], [30, 0, 0]), FootR: osc([-24, 0, 8], [30, 0, 0])
    }, { Hips: osc([0, -0.1, 0], [0, 0.34, 0]) }, { lift: osc([10], [50]), wave: 9 }),
    make('Sulk', 3.2, true, {
      Hips: osc([4, 0, 0], [6, 0, 0]), Chest: osc([20, 0, 0], [26, 0, 0]), Head: [[0, [-4, 0, 0]], [0.25, [0, 16, 3]], [0.5, [3, 0, 0]], [0.75, [0, -16, -3]], [1, [-4, 0, 0]]],
      ArmL: osc([-26, 0, 8], [-32, 0, 5]), ArmR: osc([-26, 0, -8], [-32, 0, -5]), ForeL: osc([-6, 0, 0], [-10, 0, 0]), ForeR: osc([-6, 0, 0], [-10, 0, 0]),
      LegL: osc([-12, 0, 5], [-16, 0, 5]), ShinL: osc([18, 0, 0], [24, 0, 0]), FootL: osc([-8, 0, -5], [-10, 0, -5]),
      LegR: [[0, [-10, 0, -5]], [0.5, [-12, 0, -5]], [0.62, [16, 0, -5]], [0.72, [-38, 0, -5]], [1, [-10, 0, -5]]], ShinR: [[0, [18, 0, 0]], [0.5, [20, 0, 0]], [0.62, [40, 0, 0]], [0.72, [14, 0, 0]], [1, [18, 0, 0]]], FootR: osc([-10, 0, 5], [-10, 0, 5])
    }, { Hips: osc([0, -0.03, 0], [0, -0.06, 0]) }, { lift: osc([2], [5]), wave: 2 })
  ];
}
