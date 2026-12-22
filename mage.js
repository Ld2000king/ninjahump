// The two characters of the comic story, for the last city: the dark sorcerer who rules it, and the princess he holds there.
import * as THREE from 'three';
import { buildNinja } from './ninja.js';
import { draw } from './ink.js';
const D2 = Math.PI / 180, std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide, ...o }), glow = c => std(c, { emissive: c, emissiveIntensity: 0.8 });
const ball = new THREE.SphereGeometry(1, 28, 20), cone = new THREE.ConeGeometry(1, 1, 24), tube = new THREE.CylinderGeometry(1, 1, 1, 16);
const lathe = (pts, n = 40) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
const base = c => { const D = buildNinja(c), J = D.joints; for (const j of ['TailL1', 'TailR1', 'Scarf1', 'SwordBack', 'Sheath', 'SwordHand', 'Shuriken', 'LegL', 'LegR']) J[j].visible = false; for (const m of [...J.Head.children]) if (m.isMesh) m.visible = false;
  for (const n of ['Chest_accent', 'Chest_dark', 'Hips_accent', 'ArmL_dark', 'ArmR_dark', 'ArmL_gold', 'ArmR_gold', 'ForeL_wrap', 'ForeR_wrap']) { const o = D.root.getObjectByName(n); if (o) o.visible = false; }
  D.put = (j, g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...(typeof s === 'number' ? [s, s, s] : s)); o.rotation.set(...r); (typeof j === 'string' ? J[j] : j).add(o); return o; }; return D; };
const arc = (r, t, a) => new THREE.TorusGeometry(r, t, 8, 20, a);

export function buildPrincess() {
  const D = base({ suit: '#ff7fb0', dark: '#f7c6a0', accent: '#ffd23d' }), { put, joints: J } = D, skin = std('#ffd3b0'), hair = std('#4a2352'), pink = std('#ff7fb0'), deep = std('#d63d7e'), gold = std('#ffc62e'), white = std('#ffffff'), ink = std('#1d1022'), iris = std('#7a3fd0');
  // Face
  put('Head', ball, skin, [0, 0.4, 0], [0.47, 0.44, 0.45]);
  for (const s of [1, -1]) {
    put('Head', ball, white, [s * 0.175, 0.4, 0.385], [0.105, 0.13, 0.05], [0, s * 0.4, 0]); put('Head', ball, iris, [s * 0.17, 0.395, 0.42], [0.075, 0.1, 0.035], [0, s * 0.38, 0]); put('Head', ball, ink, [s * 0.168, 0.395, 0.44], [0.045, 0.066, 0.025], [0, s * 0.38, 0]); put('Head', ball, white, [s * 0.15, 0.44, 0.462], [0.026, 0.03, 0.012]);
    put('Head', arc(0.11, 0.017, 2.4), ink, [s * 0.18, 0.415, 0.415], 1, [0, s * 0.4, 0.37]); put('Head', ball, std('#ff9d9d'), [s * 0.29, 0.27, 0.335], [0.07, 0.038, 0.02], [0, s * 0.7, 0]);
    put('Head', ball, hair, [s * 0.41, 0.3, 0.06], [0.13, 0.4, 0.2], [0, 0, s * 0.08]); put('Head', ball, hair, [s * 0.4, 0.02, -0.05], [0.12, 0.34, 0.16], [0, 0, s * 0.06]);
  }
  const brows = [1, -1].map(s => put('Head', arc(0.1, 0.014, 1.6), hair, [s * 0.18, 0.5, 0.41], 1, [0, s * 0.4, 0.77]));
  const smile = put('Head', arc(0.075, 0.015, 2.4), std('#b3264a'), [0, 0.27, 0.43], 1, [0, 0, Math.PI + 0.37]), scream = new THREE.Group(); J.Head.add(scream); put(scream, ball, std('#7a1230'), [0, 0.2, 0.41], [0.085, 0.11, 0.04]); put(scream, ball, std('#ff6f86'), [0, 0.145, 0.435], [0.05, 0.035, 0.02]);
  put('Head', ball, skin, [0, 0.335, 0.455], [0.022, 0.022, 0.022]);
  // Hair, tiara, blossom
  put('Head', ball, hair, [0, 0.5, -0.1], [0.53, 0.46, 0.47]); for (const [x, r] of [[-0.24, 0.5], [0, 0.1], [0.24, -0.5]]) put('Head', ball, hair, [x, 0.67, 0.3], [0.19, 0.13, 0.17], [0.4, 0, r]);
  put('Head', ball, hair, [0, 0.95, -0.12], [0.21, 0.19, 0.21]); put('Head', new THREE.TorusGeometry(0.14, 0.035, 8, 20), deep, [0, 0.86, -0.12], 1, [1.5, 0, 0]);
  const back = new THREE.Group(); back.position.set(0, 0.35, -0.38); J.Head.add(back); put(back, ball, hair, [0, -0.25, 0], [0.36, 0.6, 0.15]); put(back, ball, hair, [0, -0.72, 0.02], [0.24, 0.34, 0.11]);
  for (let k = 0; k < 5; k++) put('Head', cone, gold, [(k - 2) * 0.1, 0.82 + (2 - Math.abs(k - 2)) * 0.045, 0.27 - Math.abs(k - 2) * 0.02], [0.05, 0.14 + (2 - Math.abs(k - 2)) * 0.05, 0.04]); put('Head', ball, std('#ff3d6e'), [0, 0.84, 0.31], 0.04);
  for (let k = 0; k < 5; k++) put('Head', ball, std('#ffb3d1'), [0.44 + Math.cos(k * 1.257) * 0.07, 0.66 + Math.sin(k * 1.257) * 0.07, 0.17], [0.05, 0.05, 0.025]); put('Head', ball, gold, [0.44, 0.66, 0.2], 0.03);
  // Dress and sleeves
  const skirt = put('Hips', lathe([[0.2, 0.16], [0.26, 0.02], [0.36, -0.3], [0.5, -0.66], [0.56, -0.78], [0, -0.78]]), pink); put('Hips', lathe([[0.51, -0.66], [0.575, -0.78], [0.55, -0.79], [0.49, -0.67]]), deep); put('Hips', lathe([[0.2, 0.0], [0.275, 0.02], [0.27, 0.16], [0.2, 0.17]]), gold);
  for (let k = 0; k < 6; k++) { const a = k * 1.05; put('Hips', ball, std('#ffe0ec'), [Math.sin(a) * 0.43, -0.42 - (k % 2) * 0.14, Math.cos(a) * 0.43], [0.05, 0.05, 0.03], [0, a, 0]); }
  put('Hips', ball, deep, [0, 0.1, -0.31], [0.24, 0.17, 0.08]); put('Chest', arc(0.15, 0.035, 3.6), white, [0, 0.42, 0.06], 1, [1.9, 0, -0.23]);
  for (const S of ['L', 'R']) { put('Fore' + S, lathe([[0.07, 0.04], [0.11, -0.08], [0.19, -0.26], [0.17, -0.26], [0.06, 0]]), pink); D.root.getObjectByName('Hand' + S + '_dark').material = skin; }
  D.mood = m => { smile.visible = m === 'happy'; scream.visible = m === 'scream'; brows.forEach((b, i) => { b.position.y = m === 'happy' ? 0.5 : 0.53; b.rotation.z = m === 'happy' ? 0.77 : 0.77 + (i ? 0.35 : -0.35) * -1; }); }; D.mood('happy');
  D.wave = t => { back.rotation.x = 0.06 + Math.sin(t * 2.2) * 0.07; skirt.rotation.z = Math.sin(t * 1.8) * 0.02; };
  draw(D.root, [() => { D.mood('scream'); D.wave(0.6); }, () => D.mood('happy')]); return D;
}

export function buildWizard() {
  const D = base({ suit: '#4b2487', dark: '#86b556', accent: '#2b1452' }), { put, joints: J } = D, skin = std('#93c25e'), robe = std('#4b2487'), deep = std('#2b1452'), gold = std('#ffc62e'), beard = std('#d9d4e8'), eye = glow('#ffe93d'), ink = std('#150a22'), white = std('#fff');
  put('Head', ball, skin, [0, 0.4, 0], [0.42, 0.45, 0.41]); put('Head', cone, skin, [0, 0.35, 0.52], [0.075, 0.34, 0.085], [1.95, 0, 0]);
  for (const s of [1, -1]) { put('Head', ball, eye, [s * 0.165, 0.46, 0.35], [0.1, 0.075, 0.045], [0, s * 0.4, s * 0.3]); put('Head', ball, ink, [s * 0.15, 0.452, 0.39], [0.026, 0.055, 0.02]); put('Head', cone, beard, [s * 0.2, 0.59, 0.37], [0.045, 0.32, 0.05], [0.15, s * 0.4, s * -1.15]); put('Head', cone, skin, [s * 0.5, 0.44, -0.02], [0.08, 0.34, 0.045], [0, 0, s * -1.2]); put('Head', cone, beard, [s * 0.15, 0.2, 0.42], [0.04, 0.3, 0.045], [0.2, 0, s * -1.9]); }
  put('Head', cone, beard, [0, -0.22, 0.3], [0.2, 0.75, 0.13], [Math.PI + 0.22, 0, 0]);
  const grin = new THREE.Group(), laugh = new THREE.Group(); J.Head.add(grin, laugh); put(grin, ball, white, [0, 0.17, 0.39], [0.13, 0.035, 0.03]); put(laugh, ball, std('#4a0d2a'), [0, 0.13, 0.385], [0.15, 0.11, 0.05]); put(laugh, ball, white, [0, 0.205, 0.41], [0.11, 0.025, 0.03]); put(laugh, ball, std('#e0486a'), [0, 0.07, 0.42], [0.08, 0.035, 0.02]);
  // Hat
  const hat = new THREE.Group(); hat.position.set(0, 0.66, -0.03); hat.rotation.x = -0.12; J.Head.add(hat); put(hat, lathe([[0, 0], [0.4, 0.02], [0.72, -0.05], [0.74, -0.02], [0.41, 0.07], [0, 0.07]]), deep); put(hat, lathe([[0.41, 0.03], [0.4, 0.14], [0.36, 0.15], [0.36, 0.03]]), gold);
  const top = new THREE.Group(); top.position.y = 0.1; hat.add(top); put(top, new THREE.CylinderGeometry(0.24, 0.39, 0.45, 26), robe, [0, 0.22, 0]); const tip = new THREE.Group(); tip.position.y = 0.42; tip.rotation.z = -0.45; top.add(tip); put(tip, new THREE.CylinderGeometry(0.1, 0.245, 0.42, 24), robe, [0, 0.19, 0]); const end = new THREE.Group(); end.position.y = 0.38; end.rotation.z = -0.6; tip.add(end); put(end, cone, robe, [0, 0.17, 0], [0.105, 0.36, 0.105]); put(end, ball, gold, [0, 0.36, 0], 0.055);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.045 : 0.11; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } put(top, new THREE.ShapeGeometry(star), gold, [0.02, 0.22, 0.335], 1, [-0.32, 0, 0]);
  // Robe, collar, cape, sleeves
  put('Hips', lathe([[0.2, 0.2], [0.26, 0], [0.33, -0.35], [0.5, -0.8], [0, -0.8]]), robe); put('Hips', lathe([[0.45, -0.68], [0.51, -0.8], [0.49, -0.81], [0.43, -0.68]]), gold); put('Hips', lathe([[0.2, 0.02], [0.28, 0.03], [0.275, 0.12], [0.2, 0.13]]), gold);
  put('Chest', new THREE.CylinderGeometry(0.52, 0.24, 0.42, 26, 1, true, Math.PI - 1.7, 3.4), deep, [0, 0.52, -0.02]); put('Chest', ball, gold, [0, 0.38, 0.2], 0.065);
  const cape = new THREE.Shape(); cape.moveTo(-0.26, 0); cape.lineTo(0.26, 0); cape.quadraticCurveTo(0.6, -0.6, 0.75, -1.2); for (const [x, y] of [[0.45, -1.05], [0.25, -1.3], [0, -1.08], [-0.25, -1.3], [-0.45, -1.05], [-0.75, -1.2]]) cape.lineTo(x, y); cape.quadraticCurveTo(-0.6, -0.6, -0.26, 0); const cp = new THREE.Group(); cp.position.set(0, 0.4, -0.26); J.Chest.add(cp); put(cp, new THREE.ShapeGeometry(cape, 12), std('#8a1f5e'));
  for (const S of ['L', 'R']) { put('Arm' + S, tube, robe, [0, -0.1, 0], [0.13, 0.32, 0.13]); put('Fore' + S, lathe([[0.1, 0.06], [0.13, -0.08], [0.27, -0.3], [0.25, -0.3], [0.08, 0]]), robe); put('Fore' + S, lathe([[0.24, -0.27], [0.28, -0.31], [0.25, -0.32], [0.22, -0.28]]), gold); }
  const staff = new THREE.Group(); staff.position.set(0, -0.04, 0.02); J.HandR.add(staff); put(staff, tube, std('#6b4028'), [0, 0, 0.25], [0.035, 1.7, 0.035], [Math.PI / 2, 0, 0]); const orb = put(staff, ball, glow('#c54dff'), [0, 0, 1.22], 0.17); for (let k = 0; k < 4; k++) put(staff, cone, std('#6b4028'), [Math.cos(k * 1.57) * 0.13, Math.sin(k * 1.57) * 0.13, 1.14], [0.035, 0.3, 0.035], [Math.PI / 2, 0, 0]);
  // Keep the staff upright whatever the arm does
  const q = new THREE.Quaternion(), want = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.16, 1, 0.12).normalize()); D.hold = () => { D.root.updateMatrixWorld(true); J.HandR.getWorldQuaternion(q); staff.quaternion.copy(q.invert()).multiply(want); };
  D.mood = m => { grin.visible = m === 'grin'; laugh.visible = m === 'laugh'; }; D.mood('grin'); D.wave = t => { cp.rotation.x = 0.3 + Math.sin(t * 3) * 0.12; orb.scale.setScalar(0.17 + Math.sin(t * 9) * 0.015); }; return D;
}
