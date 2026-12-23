// Three more cities on the river, which used to be the other looks of the bamboo river: the maple forest, the lantern city and the snow peak.
// Everything that belongs to them is here: banks, enemy ninjas, beasts, bosses, the suits and weapons in their chests, and the things their bosses throw.
// add(joint, geometry, material, position, scale, rotation) puts a part on a model; move() does the same for a part that will be animated. All face +Z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o }), lit = (color, k = 0.9) => std(color, { emissive: color, emissiveIntensity: k }), chunk = (color, o = {}) => std(color, { flatShading: true, ...o }), gilt = (color = '#ffc62e') => std(color, { metalness: 0.35, roughness: 0.32, emissive: '#7a4a00', emissiveIntensity: 0.35 });
const ball = new THREE.SphereGeometry(1, 18, 12), cone = new THREE.ConeGeometry(1, 1, 12), tuft = new THREE.ConeGeometry(1, 1, 5), tube = new THREE.CylinderGeometry(1, 1, 1, 12), cube = new THREE.BoxGeometry(1, 1, 1), rough = new THREE.IcosahedronGeometry(1, 1), hoop = new THREE.TorusGeometry(1, 0.09, 8, 26), slab = new RoundedBoxGeometry(1, 1, 1, 3, 0.16), pyr = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4), H = Math.PI / 2, SIDES = [['L', 1], ['R', -1]];
const mesh = (g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = true; return o; };
const group = (...a) => { const g = new THREE.Group(); g.add(...a); return g; };
const flat = (pts, depth = 0.02) => { const s = new THREE.Shape(); pts.forEach((p, i) => p.length > 2 ? s.quadraticCurveTo(...p) : s[i ? 'lineTo' : 'moveTo'](...p)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 }); };
const feather = flat([[0, 0], [0.13, 0.28, 0.05, 0.66], [0, 0.78], [-0.05, 0.66], [-0.13, 0.28, 0, 0]], 0.034);
const mapleLeaf = flat([[0, -0.5], [0.05, -0.2], [0.34, -0.3], [0.26, -0.08], [0.52, 0.08], [0.3, 0.13], [0.32, 0.34], [0.12, 0.24], [0, 0.56], [-0.12, 0.24], [-0.32, 0.34], [-0.3, 0.13], [-0.52, 0.08], [-0.26, -0.08], [-0.34, -0.3], [-0.05, -0.2]], 0.03);
const crescent = (R, d = 0.05) => { const s = new THREE.Shape(); s.absarc(0, 0, R, 1.024, Math.PI * 2 - 1.024, false); s.absarc(R * 0.42, 0, R * 0.86, Math.PI * 2 - 1.454, 1.454, true); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 26 }).translate(0, 0, -d / 2); };

// ---- Banks: eight makers for each city
export const BANKS = {
  maple() {
    const bark = std('#5a3226'), leaves = ['#e8431f', '#f57a22', '#ffb02c'].map(c => std(c, { roughness: 0.95 })), red = std('#c4321f'), dark = std('#3a2430'), stone = chunk('#8a6a5c'), glow = lit('#ffcf6b', 1), straw = std('#d9a441');
    const tree = i => { const L = leaves[i % 3], K = leaves[(i + 1) % 3]; return group(mesh(tube, bark, [0, 0.8, 0], [0.13, 1.6, 0.13], [0, 0, 0.06]), mesh(rough, L, [0, 2.1, 0], [0.95, 0.75, 0.95]), mesh(rough, K, [0.55, 1.7, 0.3], [0.6, 0.46, 0.6]), mesh(rough, L, [-0.55, 1.75, -0.2], [0.62, 0.46, 0.62]), ...[0, 1, 2, 3].map(k => mesh(mapleLeaf, leaves[(i + k) % 3], [Math.sin(k * 1.8 + i) * 0.9, 0.06, Math.cos(k * 1.8 + i) * 0.7], [0.3, 0.3, 0.3], [-H, 0, k]))); };
    const pagoda = () => group(mesh(cube, stone, [0, 0.12, 0], [1.5, 0.24, 1.5]), ...[0, 1, 2].flatMap(k => [mesh(cube, red, [0, 0.6 + k * 0.85, 0], [1.05 - k * 0.22, 0.6, 1.05 - k * 0.22]), mesh(cube, glow, [0, 0.6 + k * 0.85, 0], [0.4, 0.3, 1.08 - k * 0.22]), mesh(cube, glow, [0, 0.6 + k * 0.85, 0], [1.08 - k * 0.22, 0.3, 0.4]), mesh(pyr, dark, [0, 1.08 + k * 0.85, 0], [1.2 - k * 0.24, 0.42, 1.2 - k * 0.24])]), mesh(cone, straw, [0, 3.1, 0], [0.06, 0.6, 0.06]));
    const heap = i => group(...[0, 1, 2, 3, 4].map(k => mesh(rough, leaves[(i + k) % 3], [Math.sin(k * 1.9) * 0.42, 0.1, Math.cos(k * 1.9) * 0.36], [0.4, 0.2, 0.36])), mesh(mapleLeaf, leaves[2], [0.1, 0.38, 0.2], [0.42, 0.42, 0.42], [-1, 0.3, 0.5]));
    const bridge = () => group(...[-0.75, 0.75].flatMap(z => [mesh(tube, red, [0, 0.7, z], [0.09, 1.4, 0.09]), mesh(ball, gilt(), [0, 1.45, z], [0.13, 0.16, 0.13])]), mesh(cube, red, [0, 1.05, 0], [0.09, 0.1, 1.6]), mesh(cube, red, [0, 0.6, 0], [0.08, 0.08, 1.6]));
    return [tree, tree, pagoda, tree, heap, tree, bridge, tree];
  },
  night() {
    const pole = std('#2a2340'), red = lit('#ff5a36', 0.85), gold = lit('#ffc24a', 0.9), rib = std('#7a1f2b'), wall = std('#3b3566'), roof = std('#1d1a3c'), win = lit('#ffd98a', 1), pink = std('#f07ab8', { emissive: '#a02a70', emissiveIntensity: 0.35, roughness: 0.95 }), bark = std('#2b1a35'), stone = chunk('#4d5a90');
    const lampion = (x, y, z, k, m) => group(mesh(ball, m, [x, y, z], [0.26 * k, 0.32 * k, 0.26 * k]), mesh(tube, rib, [x, y + 0.3 * k, z], [0.13 * k, 0.07 * k, 0.13 * k]), mesh(tube, rib, [x, y - 0.3 * k, z], [0.13 * k, 0.07 * k, 0.13 * k]), mesh(tube, gold, [x, y - 0.46 * k, z], [0.02, 0.24 * k, 0.02]));
    const post = i => group(mesh(tube, pole, [0, 1.15, 0], [0.06, 2.3, 0.06]), mesh(cube, pole, [0, 2.25, 0], [1.1, 0.08, 0.08]), lampion(0.42, 1.78, 0, 1, i % 2 ? red : gold), lampion(-0.42, 1.78, 0, 1, i % 2 ? gold : red));
    const house = i => { const h = 1.5 + i % 3 * 0.4; return group(mesh(cube, wall, [0, h / 2, 0], [1.3, h, 1.3]), ...[0, 1, 2, 3].map(k => mesh(cube, win, [Math.sin(k * H) * 0.64, h * 0.6, Math.cos(k * H) * 0.64], [0.46, 0.46, 0.08], [0, k * H, 0])), mesh(pyr, roof, [0, h + 0.3, 0], [1.35, 0.62, 1.35]), lampion(0.5, h - 0.35, 0.8, 0.75, red), lampion(-0.5, h - 0.35, 0.8, 0.75, gold)); };
    const cherry = () => group(mesh(tube, bark, [0, 0.8, 0], [0.12, 1.6, 0.12], [0, 0, -0.08]), mesh(rough, pink, [0, 2.05, 0], [0.9, 0.7, 0.9]), mesh(rough, pink, [0.55, 1.7, 0.25], [0.55, 0.42, 0.55]), mesh(rough, pink, [-0.5, 1.75, -0.2], [0.58, 0.44, 0.58]));
    const shrine = () => group(mesh(cube, stone, [0, 0.1, 0], [0.8, 0.2, 0.8]), mesh(tube, stone, [0, 0.55, 0], [0.16, 0.8, 0.16]), mesh(cube, win, [0, 1.12, 0], [0.4, 0.36, 0.4]), mesh(pyr, roof, [0, 1.48, 0], [0.62, 0.38, 0.62]), mesh(crescent(0.2), gold, [0, 1.86, 0]));
    return [post, cherry, house, post, cherry, shrine, house, post];
  },
  snow() {
    const snow = std('#f6fbff', { roughness: 0.95 }), pine = std('#4f8a86'), bark = std('#5e4a48'), red = std('#c43a35'), wood = std('#7a5644'), rock = chunk('#8a9db5'), glow = lit('#ffd98a', 1), coal = std('#26324a'), carrot = std('#ff8a2a');
    const tree = i => { const k = 1 + i % 3 * 0.14; return group(mesh(tube, bark, [0, 0.25, 0], [0.12, 0.5, 0.12]), ...[0, 1, 2].flatMap(n => [mesh(cone, pine, [0, (0.85 + n * 0.55) * k, 0], [0.9 - n * 0.22, 0.9 * k, 0.9 - n * 0.22]), mesh(cone, snow, [0, (1 + n * 0.55) * k, 0], [0.7 - n * 0.18, 0.62 * k, 0.7 - n * 0.18])])); };
    const peak = i => { const h = 2.2 + i % 3 * 0.4; return group(mesh(tuft, rock, [0, h / 2, 0], [1.3, h, 1.3], [0, i, 0]), mesh(tuft, snow, [0, h * 0.76, 0], [0.7, h * 0.52, 0.7], [0, i, 0]), mesh(tuft, rock, [0.85, 0.6, 0.3], [0.7, 1.2, 0.7]), mesh(tuft, snow, [0.85, 0.96, 0.3], [0.36, 0.55, 0.36])); };
    const lodge = () => group(mesh(cube, wood, [0, 0.55, 0], [1.4, 1.1, 1.2]), mesh(cube, glow, [0, 0.6, 0.6], [0.4, 0.42, 0.06]), mesh(cube, glow, [0.7, 0.6, 0], [0.06, 0.42, 0.4]), mesh(cube, glow, [-0.7, 0.6, 0], [0.06, 0.42, 0.4]), mesh(pyr, snow, [0, 1.5, 0], [1.45, 1, 1.3]), mesh(cube, rock, [0.4, 1.7, -0.2], [0.22, 0.7, 0.22]));
    const snowman = () => group(mesh(ball, snow, [0, 0.36, 0], [0.45, 0.42, 0.45]), mesh(ball, snow, [0, 0.96, 0], [0.32, 0.31, 0.32]), mesh(cone, carrot, [0, 0.97, 0.42], [0.05, 0.28, 0.05], [H, 0, 0]), ...[1, -1].map(s => mesh(ball, coal, [s * 0.11, 1.05, 0.28], [0.04, 0.05, 0.03])), mesh(hoop, red, [0, 0.72, 0], [0.27, 0.27, 0.9], [H, 0, 0]), mesh(cone, red, [0, 1.36, 0], [0.24, 0.42, 0.24], [0, 0, -0.15]));
    const gate = () => group(...[-0.8, 0.8].map(z => mesh(tube, red, [0, 1.1, z], [0.11, 2.2, 0.11])), mesh(cube, red, [0, 1.75, 0], [0.12, 0.14, 2]), mesh(cube, coal, [0, 2.26, 0], [0.3, 0.15, 2.6]), mesh(cube, snow, [0, 2.38, 0], [0.36, 0.12, 2.64]));
    return [tree, peak, tree, snowman, tree, lodge, gate, tree];
  }
};

// ---- Enemy ninjas: breeds are the three colourings, dress() puts the costume on and returns its animation
export const CITY_NINJAS = {
  // Fox ninjas: tall ears, white cheeks and a brush of a tail
  maple: {
    breeds: [
      { suit: '#7a2a1e', dark: '#3a1512', accent: '#ffc23d', fur: '#ef7a26', tip: '#fff3e0' },
      { suit: '#3f3a2a', dark: '#211c16', accent: '#e8431f', fur: '#fff3e0', tip: '#e8431f' },
      { suit: '#b3411a', dark: '#3a1a14', accent: '#fff0b8', fur: '#4a2a26', tip: '#ffb02c' }
    ],
    dress(D, c, { add, move }) {
      const M = D.materials, J = D.joints, fur = std(c.fur), tip = std(c.tip), nose = std('#1c1014', { roughness: 0.3 }), flame = lit('#7fe0ff', 1); M.skin.color.set(c.fur); M.wrap.color.set(c.tip); M.white.color.set('#ffe88a'); J.Sheath.visible = false;
      add('Head', ball, fur, [0, 0.24, 0.42], [0.2, 0.13, 0.22]); add('Head', cone, fur, [0, 0.235, 0.66], [0.12, 0.3, 0.09], [H, 0, 0]); add('Head', ball, nose, [0, 0.255, 0.81], [0.048, 0.04, 0.04]); add('Head', ball, tip, [0, 0.16, 0.47], [0.15, 0.07, 0.2]);
      const tail = new THREE.Group(); tail.position.set(0, 0.04, -0.24); J.Hips.add(tail); for (const [k, r, m] of [[0, 0.1, fur], [1, 0.16, fur], [2, 0.2, fur], [3, 0.18, tip]]) move(tail, ball, m, [0, 0.02 + k * k * 0.075, -0.1 - k * 0.15], [r, r * 1.15, r]); move(tail, cone, tip, [0, 0.93, -0.6], [0.14, 0.34, 0.14], [-0.3, 0, 0]);
      for (const [S, s] of SIDES) {
        add('Head', tuft, fur, [s * 0.33, 1.02, -0.02], [0.18, 0.52, 0.1], [0, 0, s * -0.24]); add('Head', tuft, tip, [s * 0.325, 0.99, 0.05], [0.1, 0.34, 0.05], [0, 0, s * -0.24]); for (let k = 0; k < 3; k++) add('Head', tuft, tip, [s * (0.44 + k * 0.03), 0.3 - k * 0.09, 0.26 - k * 0.06], [0.09, 0.3, 0.06], [0, 0, s * (-1.9 - k * 0.25)]);
        add('Hand' + S, ball, fur, [0, -0.04, 0.01], [0.1, 0.11, 0.11]); add('Arm' + S, tuft, fur, [s * 0.06, -0.02, 0], [0.17, 0.3, 0.17], [Math.PI, 0, s * 0.2]); add('Shin' + S, tuft, fur, [0, -0.1, 0], [0.16, 0.26, 0.16], [Math.PI, 0, 0]);
      }
      add('Chest', hoop, std('#c4321f'), [0, 0.4, 0.02], [0.26, 0.24, 0.7], [H, 0, 0]); add('Chest', ball, gilt(), [0, 0.33, 0.28], [0.08, 0.08, 0.07]);
      const wisps = [0, 1].map(k => move('Head', cone, flame, [k ? 0.72 : -0.72, 0.8, 0], [0.07, 0.24, 0.07]));
      return (t, rage) => { tail.rotation.y = Math.sin(t * 2.6) * 0.35; tail.rotation.x = Math.sin(t * 1.9) * 0.08 - rage * 0.25; wisps.forEach((o, k) => { o.position.y = 0.82 + Math.sin(t * 3 + k * 2) * 0.08; o.scale.setScalar(1).set(0.06 + rage * 0.06, 0.2 + rage * 0.22 + Math.sin(t * 15 + k) * 0.03, 0.06 + rage * 0.06); }); };
    }
  },
  // Bat ninjas: huge ears, fangs and folded wings that spread before the strike
  night: {
    breeds: [
      { suit: '#3b2f6b', dark: '#17122f', accent: '#ff5a36', fur: '#4a3d80', skin: '#e08ab8' },
      { suit: '#1f4468', dark: '#0e1c33', accent: '#ffc24a', fur: '#2b5a86', skin: '#7fd8ef' },
      { suit: '#6b2450', dark: '#280d22', accent: '#62edff', fur: '#87316a', skin: '#ffb35c' }
    ],
    dress(D, c, { add, move }) {
      const M = D.materials, J = D.joints, fur = std(c.fur), skin = std(c.skin), web = std(c.skin, { side: THREE.DoubleSide }), bone = std(c.dark), tooth = std('#fffbe8', { roughness: 0.35 }), eye = lit('#ffe14a', 1); M.skin.color.set(c.fur); M.wrap.color.set(c.dark); M.white.color.set('#ffe14a'); M.white.emissive.set('#ffb400'); M.white.emissiveIntensity = 0.7; J.Sheath.visible = J.Scarf1.visible = false;
      add('Head', ball, fur, [0, 0.22, 0.4], [0.24, 0.14, 0.16]); add('Head', tuft, skin, [0, 0.33, 0.55], [0.07, 0.15, 0.05]);
      const wing = flat([[0, 0.05], [0.3, 0.55], [0.95, 0.62], [0.78, 0.3, 0.84, 0], [0.6, 0.16, 0.5, -0.2], [0.34, 0.06, 0.2, -0.32], [0.1, -0.12, 0, -0.2]], 0.012), wings = SIDES.map(([, s]) => { const g = new THREE.Group(); g.position.set(s * 0.16, 0.24, -0.25); J.Chest.add(g); move(g, wing, web, [0, 0, 0], [s, 1, 1]); move(g, tube, bone, [s * 0.15, 0.3, 0], [0.026, 0.58, 0.026], [0, 0, s * -0.55]); move(g, tube, bone, [s * 0.62, 0.59, 0], [0.022, 0.66, 0.022], [0, 0, s * -1.68]); return g; });
      for (const [S, s] of SIDES) {
        add('Head', tuft, fur, [s * 0.44, 0.98, -0.03], [0.27, 0.78, 0.09], [0, 0, s * -0.5]); add('Head', tuft, skin, [s * 0.43, 0.94, 0.045], [0.17, 0.54, 0.045], [0, 0, s * -0.5]); add('Head', cone, tooth, [s * 0.09, 0.13, 0.53], [0.035, 0.15, 0.03], [Math.PI, 0, 0]);
        add('Arm' + S, tuft, fur, [s * 0.09, 0.08, 0], [0.16, 0.32, 0.18], [0, 0, s * -1.1]); add('Hand' + S, ball, fur, [0, -0.04, 0.01], [0.1, 0.11, 0.11]); for (let k = -1; k < 2; k++) add('Hand' + S, cone, tooth, [k * 0.05, -0.14, 0.05], [0.02, 0.09, 0.02], [Math.PI, 0, 0]);
      }
      for (let k = 0; k < 9; k++) { const a = k * 0.7; add('Chest', tuft, fur, [Math.sin(a) * 0.24, 0.36, Math.cos(a) * 0.2], [0.11, 0.24, 0.1], [Math.PI - Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]); }
      const ring = [0, 1].map(() => move('Head', hoop, eye, [0, 0.26, 0.7], [0.1, 0.1, 0.1]));
      return (t, rage) => { wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.y = s * (0.5 - rage * 0.45 + Math.sin(t * (3 + rage * 14)) * (0.08 + rage * 0.2)); g.rotation.z = s * -0.15; }); ring.forEach((o, k) => { const u = (t * 1.6 + k * 0.5) % 1; o.scale.setScalar(0.001 + rage * (0.06 + u * 0.26)); o.position.z = 0.66 + u * 0.3; }); };
    }
  },
  // Wolf ninjas: grey ruff, long jaw and frosted claws
  snow: {
    breeds: [
      { suit: '#3d5f8a', dark: '#1d2f4a', accent: '#ff5a3c', fur: '#b9c6d6', pale: '#ffffff' },
      { suit: '#6a7384', dark: '#2a303c', accent: '#3fa9f5', fur: '#5f6b7d', pale: '#d9e4ef' },
      { suit: '#e8eef5', dark: '#5b7ba0', accent: '#ffc23d', fur: '#ffffff', pale: '#bcd8ee' }
    ],
    dress(D, c, { add, move }) {
      const M = D.materials, J = D.joints, fur = chunk(c.fur, { roughness: 0.95 }), pale = chunk(c.pale, { roughness: 0.95 }), nose = std('#18202e', { roughness: 0.3 }), claw = std('#dff4ff', { roughness: 0.2, emissive: '#2f8fd0', emissiveIntensity: 0.25 }), tooth = std('#fffbe8', { roughness: 0.35 }); M.skin.color.set(c.fur); M.wrap.color.set(c.pale); M.white.color.set('#9fe8ff'); M.white.emissive.set('#3fb4ff'); M.white.emissiveIntensity = 0.6; J.Sheath.visible = false;
      add('Head', slab, fur, [0, 0.27, 0.5], [0.34, 0.2, 0.46]); add('Head', slab, pale, [0, 0.35, 0.5], [0.16, 0.06, 0.46]); add('Head', ball, nose, [0, 0.33, 0.75], [0.07, 0.055, 0.05]); const jaw = move('Head', slab, pale, [0, 0.13, 0.46], [0.26, 0.09, 0.4]);
      const tail = new THREE.Group(); tail.position.set(0, 0, -0.24); J.Hips.add(tail); move(tail, rough, fur, [0, -0.08, -0.12], [0.13, 0.17, 0.2]); move(tail, rough, fur, [0, -0.2, -0.26], [0.16, 0.24, 0.17]); move(tail, tuft, pale, [0, -0.45, -0.32], [0.13, 0.34, 0.13], [Math.PI + 0.2, 0, 0]);
      for (let k = 0; k < 11; k++) { const a = (k - 5) * 0.42; add('Head', tuft, k % 2 ? pale : fur, [Math.sin(a) * 0.52, 0.42 + Math.cos(a) * 0.46, 0.02], [0.15, 0.3, 0.12], [0.2, 0, -a]); } for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { const a = k * 0.7 + r * 0.35; add('Chest', tuft, r ? fur : pale, [Math.sin(a) * 0.27, 0.38 - r * 0.16, Math.cos(a) * 0.22], [0.13, 0.3, 0.11], [Math.PI - Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]); }
      for (const [S, s] of SIDES) {
        add('Head', tuft, fur, [s * 0.3, 1.02, -0.02], [0.15, 0.42, 0.1], [0, 0, s * -0.14]); add('Head', tuft, nose, [s * 0.295, 0.99, 0.055], [0.08, 0.26, 0.04], [0, 0, s * -0.14]); add('Head', cone, tooth, [s * 0.11, 0.17, 0.68], [0.03, 0.12, 0.03], [Math.PI, 0, 0]); add('Head', slab, pale, [s * 0.19, 0.57, 0.46], [0.22, 0.07, 0.1], [0, s * 0.3, s * 0.35]);
        for (let k = 0; k < 5; k++) { const a = k * 1.26; add('Fore' + S, tuft, fur, [Math.sin(a) * 0.07, -0.14, Math.cos(a) * 0.07], [0.09, 0.26, 0.09], [Math.PI - Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]); add('Shin' + S, tuft, fur, [Math.sin(a) * 0.09, -0.15, Math.cos(a) * 0.09], [0.1, 0.28, 0.1], [Math.PI - Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]); }
        add('Hand' + S, ball, fur, [0, -0.04, 0.01], [0.12, 0.12, 0.12]); for (let k = -1; k < 2; k++) add('Hand' + S, cone, claw, [k * 0.06, -0.17, 0.06], [0.026, 0.16, 0.026], [Math.PI, 0, 0]);
      }
      const breath = move('Head', ball, new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.8 }), [0, 0.22, 0.86]); breath.castShadow = false;
      return (t, rage) => { jaw.rotation.x = 0.06 + rage * 0.42; jaw.position.y = 0.13 - rage * 0.05; tail.rotation.y = Math.sin(t * 3.2) * 0.4; breath.scale.setScalar(0.001 + rage * 0.15 * (1 + Math.sin(t * 40) * 0.12)); };
    }
  }
};

// ---- Beasts that shoot. bench: the tools of foes.js (put, move, group, bake), horn: a tapering tube
const swell = (o, rage, t, k) => o.scale.setScalar(0.001 + rage * k * (1 + Math.sin(t * 40) * 0.12));
export const CITY_BEASTS = {
  // Giant hornet: the stinger glows before it fires
  maple({ put, move, group, bake }, horn) {
    const root = new THREE.Group(), amber = std('#ffab1f'), dark = std('#2a1a1c'), face = std('#ffd05a'), eye = lit('#ff3a1f', 0.8), hot = lit('#ff6a1f', 1.1), glass = std('#fff0c8', { side: THREE.DoubleSide, transparent: true, opacity: 0.75, emissive: '#ffb84a', emissiveIntensity: 0.3 });
    const body = group(root, 0, 1.2, 0); put(body, ball, dark, [0, 0, 0], [0.31, 0.31, 0.34]); put(body, rough, face, [0, 0.12, -0.02], [0.27, 0.24, 0.29]);
    const head = group(body, 0, 0.1, 0.4); put(head, slab, face, [0, 0, 0], [0.5, 0.42, 0.34]); for (const s of [1, -1]) { put(head, ball, eye, [s * 0.2, 0.06, 0.1], [0.11, 0.17, 0.11], [0, 0, s * -0.3]); put(head, slab, dark, [s * 0.15, 0.2, 0.16], [0.24, 0.06, 0.12], [0, 0, s * 0.45]); put(head, horn([[s * 0.09, 0.18, 0.06], [s * 0.18, 0.46, 0.12], [s * 0.3, 0.56, 0.3]], 0.03), dark); }
    const jaws = [1, -1].map(s => { const g = group(head, s * 0.12, -0.16, 0.14); put(g, horn([[0, 0, 0], [s * 0.1, -0.08, 0.12], [s * -0.06, -0.14, 0.2]], 0.05), dark); return g; });
    // The striped abdomen curls forward under the body
    const tail = []; let at = group(body, 0, -0.05, -0.3); [0.25, 0.31, 0.3, 0.25, 0.18].forEach((r, i) => { put(at, ball, i % 2 ? dark : amber, [0, 0, -0.08], [r, r, 0.17]); tail.push(at); at = group(at, 0, 0, -0.2); }); put(at, cone, hot, [0, 0, -0.1], [0.07, 0.34, 0.07], [-H, 0, 0]);
    const shot = move(at, ball, new THREE.MeshBasicMaterial({ color: '#ffd23d' }), [0, 0, -0.3]); shot.castShadow = false;
    for (const s of [1, -1]) for (let k = 0; k < 3; k++) { put(body, tube, dark, [s * 0.28, -0.24, 0.16 - k * 0.15], [0.026, 0.3, 0.026], [0, 0, s * 0.7]); put(body, tube, dark, [s * 0.36, -0.45, 0.18 - k * 0.17], [0.02, 0.24, 0.02], [0.2, 0, s * -0.2]); }
    const pane = flat([[0, 0], [0.4, 0.34, 1, 0.3], [1.12, 0.1, 0.9, -0.02], [0.4, -0.12, 0, 0]], 0.008), wings = [1, -1].flatMap(s => [0, 1].map(k => { const g = group(body, s * 0.14, 0.26, -0.02 - k * 0.14); const m = move(g, pane, glass, [0, 0, 0], [s * (1 - k * 0.28), 1 - k * 0.2, 1]); m.castShadow = false; return { g, s, k }; })); bake();
    return { root, muzzle: [0.95, 0.5], pose: (t, rage, bite = 0) => {
      body.position.set(Math.sin(t * 1.4) * 0.06, 1.24 + Math.sin(t * 2.3) * 0.07, bite * 0.45); body.rotation.x = -0.15 + bite * 0.5; wings.forEach(({ g, s, k }) => { g.rotation.z = s * (0.25 + Math.sin(t * 46 + k) * 0.4); g.rotation.y = s * (0.25 + k * 0.35); });
      tail.forEach((g, i) => { g.rotation.x = (i ? -0.3 : -0.35) - rage * 0.27 + Math.sin(t * 2 - i * 0.5) * 0.03; }); jaws.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (0.15 + Math.max(0, Math.sin(t * 5)) * 0.3 + rage * 0.3); }); head.rotation.y = Math.sin(t * 1.1) * 0.2 * (1 - rage); swell(shot, rage, t, 0.17);
    } };
  },
  // Ghost lantern: a paper lantern with one eye and a long tongue
  night({ put, move, group, bake }) {
    const root = new THREE.Group(), paper = std('#ff7440', { emissive: '#ff5a1f', emissiveIntensity: 0.55 }), warm = std('#ffc05a', { emissive: '#ffa52a', emissiveIntensity: 0.6 }), rib = std('#7a1f2b'), wood = std('#241a38'), hole = std('#3a0c18'), white = std('#fff8e8', { roughness: 0.3 }), iris = lit('#7a3cf0', 0.7), black = std('#120a1c', { roughness: 0.2 }), tongueM = std('#ff5a8a'), ghost = lit('#6fe8ff', 1);
    const body = group(root, 0, 1.15, 0); [[-0.5, 0.36], [-0.34, 0.47], [-0.16, 0.54], [0.04, 0.56], [0.24, 0.52], [0.42, 0.43]].forEach(([y, r], i) => { put(body, ball, i % 2 ? warm : paper, [0, y, 0], [r, 0.14, r]); put(body, hoop, rib, [0, y + 0.1, 0], [r * 0.97, r * 0.97, 0.3], [H, 0, 0]); });
    put(body, tube, wood, [0, 0.6, 0], [0.3, 0.13, 0.3]); put(body, tube, wood, [0, -0.63, 0], [0.26, 0.12, 0.26]); put(body, hoop, wood, [0, 0.76, 0], [0.13, 0.15, 0.5]);
    const eye = group(body, 0, 0.18, 0.44); put(eye, ball, white, [0, 0, 0], [0.24, 0.22, 0.14]); const pupil = group(eye, 0, 0, 0.1); put(pupil, ball, iris, [0, 0, 0], [0.13, 0.14, 0.06]); put(pupil, ball, black, [0, 0, 0.035], [0.06, 0.09, 0.04]); const lid = move(eye, slab, rib, [0, 0.2, 0.05], [0.56, 0.13, 0.22], [0.1, 0, 0]);
    // The torn mouth, with two teeth and the tongue
    put(body, ball, hole, [0, -0.22, 0.4], [0.34, 0.13, 0.17]); for (const s of [1, -1]) put(body, tuft, white, [s * 0.15, -0.14, 0.55], [0.05, 0.12, 0.04], [Math.PI, 0, 0]);
    const tongue = []; let at = group(body, 0, -0.27, 0.5); for (let i = 0; i < 5; i++) { put(at, ball, tongueM, [0, -0.05, 0], [0.13 - i * 0.013, 0.1, 0.05]); tongue.push(at); at = group(at, 0, -0.13, 0); }
    const arms = [1, -1].map(s => { const g = group(body, s * 0.52, 0, 0.05); put(g, tube, wood, [s * 0.12, -0.02, 0.05], [0.03, 0.3, 0.03], [0.3, 0, s * -1.2]); put(g, ball, wood, [s * 0.27, 0.04, 0.12], [0.09, 0.09, 0.07]); for (let k = -1; k < 2; k++) put(g, cone, wood, [s * 0.3 + k * 0.05, 0.14, 0.16], [0.02, 0.12, 0.02], [0.3, 0, k * -0.3]); return g; });
    const fires = [0, 1, 2].map(() => move(root, cone, ghost, [0, 1, 0], [0.09, 0.26, 0.09])), shot = move(body, ball, new THREE.MeshBasicMaterial({ color: '#b8f6ff' }), [0, -0.2, 0.72]); shot.castShadow = false; bake();
    return { root, muzzle: [0.95, 0.75], pose: (t, rage, bite = 0) => {
      body.position.set(0, 1.18 + Math.sin(t * 1.8) * 0.08, bite * 0.42); body.rotation.z = Math.sin(t * 1.3) * 0.12 * (1 - rage); body.rotation.x = bite * 0.4; body.scale.set(1 + rage * 0.08, 1 - rage * 0.07 + Math.sin(t * 3.6) * 0.02, 1 + rage * 0.08);
      pupil.position.x = Math.sin(t * 1.2) * 0.08 * (1 - rage); lid.position.y = 0.2 - rage * 0.06; lid.rotation.z = Math.sin(t * 0.8) * 0.06; arms.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * (Math.sin(t * 2.6 + i) * 0.25 + rage * 0.6); }); tongue.forEach((g, i) => { g.rotation.x = (i ? -0.14 : -0.5) - rage * 0.25 + Math.sin(t * 3 - i * 0.7) * 0.12; g.rotation.z = Math.sin(t * 2.2 - i * 0.6) * 0.14; });
      fires.forEach((o, k) => { const a = t * 1.5 + k * 2.1; o.position.set(Math.sin(a) * 0.86, 1.05 + Math.sin(t * 2 + k) * 0.22, Math.cos(a) * 0.6 - 0.1); o.scale.y = 0.26 + Math.sin(t * 13 + k * 2) * 0.05; }); swell(shot, rage, t, 0.18);
    } };
  },
  // Snow owl: rises and throws ice from under its wings
  snow({ put, move, group, bake }) {
    const root = new THREE.Group(), white = std('#f7fbff', { roughness: 0.9 }), grey = std('#a9bed2'), slate = std('#5c7694'), beak = std('#ffb02c', { roughness: 0.4 }), eyeM = lit('#ffd23d', 0.8), black = std('#121a28', { roughness: 0.2 }), ice = chunk('#a8e4ff', { roughness: 0.15, emissive: '#2f8fd0', emissiveIntensity: 0.4 });
    const body = group(root, 0, 0.95, 0); put(body, ball, white, [0, 0, 0], [0.42, 0.52, 0.38]); for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r % 2; k++) put(body, tuft, r % 2 ? grey : slate, [(k - (3 - r % 2) / 2) * 0.17, 0.14 - r * 0.17, 0.35 - r * 0.02], [0.05, 0.1, 0.03], [Math.PI, 0, 0]);
    const head = group(body, 0, 0.55, 0.06); put(head, ball, white, [0, 0, 0], [0.41, 0.35, 0.36]); put(head, tuft, beak, [0, -0.06, 0.4], [0.07, 0.2, 0.09], [Math.PI - 0.35, 0, 0]);
    for (const s of [1, -1]) { put(head, ball, grey, [s * 0.18, 0.02, 0.25], [0.2, 0.21, 0.12]); put(head, ball, eyeM, [s * 0.18, 0.03, 0.33], [0.12, 0.13, 0.07]); put(head, ball, black, [s * 0.17, 0.03, 0.385], [0.055, 0.075, 0.03]); put(head, slab, slate, [s * 0.18, 0.17, 0.34], [0.26, 0.06, 0.12], [0, 0, s * 0.38]); put(head, tuft, white, [s * 0.28, 0.36, 0], [0.1, 0.32, 0.08], [0, 0, s * -0.5]); put(body, tube, beak, [s * 0.16, -0.55, 0.08], [0.04, 0.16, 0.04]); for (let k = -1; k < 2; k++) put(body, cone, black, [s * 0.16 + k * 0.06, -0.63, 0.15], [0.026, 0.14, 0.026], [H + 0.4, 0, 0]); }
    const wings = [1, -1].map(s => { const g = group(body, s * 0.34, 0.24, -0.04); put(g, ball, white, [s * 0.24, 0.02, 0], [0.34, 0.14, 0.08], [0, 0, s * 0.1]); for (let r = 0; r < 2; r++) for (let k = 0; k < 7 - r; k++) put(g, feather, r ? white : k % 2 ? grey : slate, [s * (0.12 + k * 0.105), 0.08 - k * 0.012, r * 0.03 - 0.02], [1.15, 0.92 - r * 0.32 - Math.abs(k - 3) * 0.05, 1], [0, 0, s * (Math.PI + 0.02 + k * 0.13)]); return g; });
    const tail = group(body, 0, -0.32, -0.3); for (let k = 0; k < 5; k++) put(tail, feather, k % 2 ? grey : white, [(k - 2) * 0.07, 0, 0], [1, 0.62, 1], [Math.PI + 0.5, 0, (k - 2) * 0.16]);
    const shot = move(body, rough, new THREE.MeshBasicMaterial({ color: '#e2f7ff' }), [0, -0.1, 0.62]); shot.castShadow = false; const shards = [0, 1, 2, 3].map(() => move(root, tuft, ice, [0, 1, 0], [0.05, 0.2, 0.05])); bake();
    return { root, muzzle: [0.9, 0.7], pose: (t, rage, bite = 0) => {
      const f = Math.sin(t * (6.5 + rage * 5)); body.position.set(0, 1.05 - f * 0.06 + rage * 0.16, bite * 0.45); body.rotation.x = -rage * 0.2 + bite * 0.6; wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.z = s * (0.35 + f * 0.5 + rage * 0.35); g.rotation.y = s * -0.15; });
      head.rotation.y = Math.sin(t * 0.8) * 0.6 * (1 - rage); head.rotation.z = Math.sin(t * 1.7) * 0.1 * (1 - rage); tail.rotation.x = Math.sin(t * 2) * 0.1; shards.forEach((o, k) => { const a = t * 2.4 + k * H; o.position.set(Math.sin(a) * 0.75, 0.95 + Math.sin(t * 2 + k) * 0.12, Math.cos(a) * 0.75); o.rotation.set(0, a, H); o.scale.setScalar(1).set(0.05, 0.001 + (0.35 + rage * 0.65) * 0.24, 0.05); }); swell(shot, rage, t, 0.18);
    } };
  }
};

// ---- Bosses: colours, the weapon in hand and the heavy costume. dress() returns what moves
export const CITY_BOSSES = {
  // The king of the tengu: red long-nosed mask, black wings, a leaf fan
  maple: {
    look: { suit: '#5a1f1c', dark: '#241014', accent: '#ffb02c', skin: '#d8321f', wrap: '#f0dcb0', white: '#ffe14a', arm: 'fan' },
    dress(J, M, { add, move }) {
      const mask = std('#d8321f', { roughness: 0.45 }), hair = std('#fff7ea', { roughness: 0.95 }), black = std('#2a2130'), plume = std('#4a3a58'), gold = gilt(), fur = std('#fff1d6');
      add('Head', ball, mask, [0, 0.36, 0.24], [0.45, 0.4, 0.36]); add('Head', cone, mask, [0, 0.38, 0.92], [0.1, 0.78, 0.1], [H - 0.12, 0, 0]); add('Head', ball, mask, [0, 0.425, 1.28], [0.075, 0.075, 0.075]);
      for (const s of [1, -1]) { add('Head', ball, std('#fff3c0', { emissive: '#ffcf3d', emissiveIntensity: 0.5 }), [s * 0.2, 0.48, 0.55], [0.11, 0.075, 0.05], [0, s * 0.35, s * 0.2]); add('Head', ball, std('#1a0d12'), [s * 0.19, 0.48, 0.595], [0.035, 0.05, 0.03]); for (let k = 0; k < 3; k++) add('Head', tuft, hair, [s * (0.12 + k * 0.1), 0.63 + k * 0.03, 0.52 - k * 0.05], [0.08, 0.24, 0.07], [0.3, 0, s * (-1 - k * 0.2)]); }
      for (let k = 0; k < 7; k++) add('Head', tuft, hair, [(k - 3) * 0.1, 0.05 - Math.abs(k - 3) * -0.02, 0.42 - Math.abs(k - 3) * 0.04], [0.1, 0.5 - Math.abs(k - 3) * 0.08, 0.09], [Math.PI - 0.12, 0, (k - 3) * -0.1]);
      for (let k = 0; k < 11; k++) { const a = (k - 5) * 0.4; add('Head', tuft, hair, [Math.sin(a) * 0.5, 0.45 + Math.cos(a) * 0.45, -0.15], [0.17, 0.5, 0.16], [-0.5, 0, -a * 1.1]); }
      add('Head', new THREE.CylinderGeometry(0.13, 0.17, 0.2, 6), black, [0, 0.98, 0.24], [1, 1, 1], [0.35, 0, 0]); add('Head', hoop, gold, [0, 0.89, 0.2], [0.17, 0.17, 0.4], [H + 0.35, 0, 0]);
      const wings = SIDES.map(([, s]) => { const g = new THREE.Group(); g.position.set(s * 0.14, 0.3, -0.28); J.Chest.add(g); for (let r = 0; r < 3; r++) for (let k = 0; k < 7 - r; k++) move(g, feather, r === 1 ? plume : black, [s * (0.06 + k * 0.07), 0.08 + k * 0.022, r * 0.025], [1.5, 1.5 - r * 0.42 - Math.abs(k - 3) * 0.07, 1], [0, 0, s * (-0.75 - k * 0.25)]); return g; });
      for (let k = 0; k < 4; k++) add('Chest', rough, fur, [k % 2 ? 0.12 : -0.12, k > 1 ? 0.08 : 0.3, 0.26], [0.1, 0.1, 0.08]); add('Chest', hoop, gold, [0, 0.42, 0.02], [0.28, 0.25, 0.7], [H, 0, 0]);
      for (const [S, s] of SIDES) { for (let k = 0; k < 4; k++) add('Arm' + S, feather, k % 2 ? plume : black, [s * (0.05 + k * 0.04), 0.12, (k - 1.5) * 0.08], [1, 0.5, 1], [0, 0, s * (-1.9 - k * 0.12)]); add('Fore' + S, hoop, gold, [0, -0.2, 0], [0.11, 0.11, 0.4], [H, 0, 0]); add('Shin' + S, slab, fur, [0, -0.16, 0], [0.25, 0.28, 0.25]); }
      const leaves = [0, 1, 2, 3, 4].map(k => move('Hips', mapleLeaf, std(['#e8431f', '#ffb02c', '#f57a22'][k % 3], { side: THREE.DoubleSide }), [0, 0, 0], [0.3, 0.3, 0.3]));
      return t => { wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.y = s * (0.35 + Math.sin(t * 3) * 0.22); g.rotation.z = s * (0.1 + Math.sin(t * 3) * 0.12); }); leaves.forEach((o, k) => { const a = t * 2.4 + k * 1.257; o.position.set(Math.sin(a) * 0.85, 0.1 + k * 0.28 + Math.sin(t * 2 + k) * 0.1, Math.cos(a) * 0.7); o.rotation.set(a, a * 1.3, 0); }); };
    }
  },
  // The spider lord: eight legs on the back, eight eyes, a cloak of web
  night: {
    look: { suit: '#33205c', dark: '#120a26', accent: '#ff3d6e', skin: '#1c1236', wrap: '#d9d2f0', white: '#ff4a6e', arm: 'scythe' },
    dress(J, M, { add, move }) {
      const shell = std('#2a1a4d', { roughness: 0.35 }), dark = std('#150c2b', { roughness: 0.4 }), red = lit('#ff2f5e', 1), silk = std('#efeaff'), gold = gilt('#ffcf4a'), band = std('#ff3d6e'); J.Scarf1.visible = false;
      add('Head', ball, shell, [0, 0.52, -0.08], [0.58, 0.5, 0.56]); add('Head', slab, dark, [0, 0.38, 0.36], [0.72, 0.3, 0.3]);
      for (const s of [1, -1]) { [[0.13, 0.45, 0.53, 0.1], [0.29, 0.5, 0.45, 0.07], [0.12, 0.65, 0.46, 0.055], [0.26, 0.68, 0.38, 0.045]].forEach(([x, y, z, r]) => add('Head', ball, red, [s * x, y, z], [r, r, r * 0.6])); add('Head', slab, dark, [s * 0.13, 0.14, 0.44], [0.16, 0.2, 0.2]); add('Head', cone, gold, [s * 0.12, -0.04, 0.5], [0.05, 0.26, 0.05], [Math.PI - 0.15, 0, s * -0.12]); }
      for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.42; add('Head', tuft, gold, [Math.sin(a) * 0.42, 0.93 + Math.cos(a) * 0.09, 0.05], [0.07, 0.42 - Math.abs(k - 2) * 0.08, 0.07], [0, 0, -a * 0.8]); }
      // A round abdomen with the red hourglass hangs behind
      add('Hips', ball, shell, [0, 0.08, -0.52], [0.42, 0.4, 0.46]); add('Hips', tuft, red, [0, 0.36, -0.68], [0.13, 0.24, 0.05], [-0.7, 0, 0]); add('Hips', tuft, red, [0, 0.2, -0.88], [0.13, 0.24, 0.05], [Math.PI - 0.5, 0, 0]);
      const legs = SIDES.flatMap(([, s]) => [0, 1, 2, 3].map(k => { const g = new THREE.Group(), up = 0.62 - k * 0.42; g.position.set(s * 0.16, 0.3 - k * 0.07, -0.26); J.Chest.add(g); const x = s * Math.cos(up) * 0.72, y = Math.sin(up) * 0.72; move(g, tube, shell, [x / 2, y / 2, 0], [0.055, 0.74, 0.055], [0, 0, Math.atan2(-x, y)]); move(g, ball, band, [x, y, 0], [0.085, 0.085, 0.085]); const d = new THREE.Vector3(s * 0.4, -1, 0.3).normalize(); move(g, cone, dark, [x + d.x * 0.45, y + d.y * 0.45, d.z * 0.45], [0.06, 0.95, 0.06]).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); return { g, s, k }; }));
      add('Chest', slab, shell, [0, 0.2, 0.06], [0.54, 0.42, 0.42]); add('Chest', tuft, red, [0, 0.29, 0.29], [0.1, 0.17, 0.03], [Math.PI, 0, 0]); add('Chest', tuft, red, [0, 0.13, 0.29], [0.1, 0.17, 0.03]); for (let k = 0; k < 9; k++) { const a = k * 0.7; add('Chest', tuft, silk, [Math.sin(a) * 0.28, 0.4, Math.cos(a) * 0.24], [0.1, 0.26, 0.09], [Math.PI - Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]); }
      for (const [S, s] of SIDES) { add('Arm' + S, ball, shell, [s * 0.06, 0.04, 0], [0.22, 0.18, 0.22]); add('Arm' + S, cone, gold, [s * 0.17, 0.18, 0], [0.05, 0.28, 0.05], [0, 0, s * -0.7]); for (let k = 0; k < 3; k++) add('Fore' + S, hoop, silk, [0, -0.06 - k * 0.08, 0], [0.105, 0.105, 0.35], [H + (k % 2 ? 0.2 : -0.2), 0, 0]); add('Shin' + S, ball, shell, [0, -0.15, 0.02], [0.15, 0.2, 0.15]); }
      return t => legs.forEach(({ g, s, k }) => { g.rotation.z = s * Math.sin(t * 2.6 + k * 1.1) * 0.13; g.rotation.y = s * ((k - 1.5) * 0.2 + Math.sin(t * 1.9 + k * 1.7) * 0.12); });
    }
  },
  // The white bear: a mountain of fur in red straps, with a maul
  snow: {
    look: { suit: '#eef5fb', dark: '#9db4cc', accent: '#d8322f', skin: '#ffffff', wrap: '#c43a35', white: '#2b3a55', arm: 'maul' },
    dress(J, M, { add, move }) {
      const fur = chunk('#ffffff', { roughness: 0.95 }), shade = chunk('#cfe0ee', { roughness: 0.95 }), nose = std('#1d2940', { roughness: 0.3 }), red = std('#c4322f'), gold = gilt(), claw = std('#35507a', { roughness: 0.3 }), ice = chunk('#9fdcf7', { roughness: 0.15, emissive: '#2a7fb5', emissiveIntensity: 0.3 }); M.white.emissiveIntensity = 0; J.Scarf1.visible = false;
      add('Head', rough, fur, [0, 0.5, -0.12], [0.6, 0.54, 0.54]); add('Head', rough, fur, [0, 0.22, 0.3], [0.42, 0.26, 0.34]); add('Head', slab, shade, [0, 0.27, 0.58], [0.34, 0.24, 0.26]); add('Head', ball, nose, [0, 0.36, 0.71], [0.1, 0.07, 0.06]); const jaw = move('Head', slab, shade, [0, 0.1, 0.54], [0.28, 0.1, 0.22]);
      for (const s of [1, -1]) { add('Head', ball, fur, [s * 0.42, 0.95, -0.1], [0.17, 0.17, 0.1]); add('Head', ball, std('#f2a7a7'), [s * 0.42, 0.95, -0.03], [0.1, 0.1, 0.06]); add('Head', ball, nose, [s * 0.2, 0.49, 0.44], [0.065, 0.085, 0.05]); add('Head', slab, red, [s * 0.2, 0.61, 0.43], [0.26, 0.08, 0.1], [0, s * 0.3, s * 0.42]); add('Head', cone, std('#fffbe8'), [s * 0.1, 0.13, 0.7], [0.035, 0.13, 0.035], [Math.PI, 0, 0]); }
      add('Head', hoop, red, [0, 0.72, -0.1], [0.55, 0.52, 0.9], [H + 0.15, 0, 0]); add('Head', slab, gold, [0, 0.79, 0.42], [0.3, 0.2, 0.07], [-0.2, 0, 0]);
      add('Chest', rough, fur, [0, 0.18, 0], [0.5, 0.42, 0.42]); add('Hips', rough, fur, [0, 0.02, 0], [0.44, 0.27, 0.38]); add('Chest', slab, red, [0, 0.2, 0.02], [0.13, 0.95, 0.92], [0, 0, 0.75]); add('Chest', tube, gold, [0, 0.2, 0.47], [0.13, 0.05, 0.13], [H, 0, 0]);
      for (let k = 0; k < 5; k++) add('Chest', tuft, ice, [(k - 2) * 0.17, 0.42 - Math.abs(k - 2) * 0.03, -0.34], [0.09, 0.5, 0.09], [-0.8, 0, (2 - k) * 0.25]);
      for (const [S, s] of SIDES) { add('Arm' + S, rough, fur, [s * 0.09, 0.02, 0], [0.29, 0.28, 0.29]); add('Fore' + S, rough, fur, [0, -0.13, 0], [0.19, 0.22, 0.19]); add('Fore' + S, hoop, red, [0, -0.05, 0], [0.19, 0.19, 0.7], [H, 0, 0]); add('Hand' + S, rough, fur, [0, -0.05, 0.01], [0.19, 0.17, 0.19]); for (let k = -1; k < 2; k++) add('Hand' + S, cone, claw, [k * 0.09, -0.2, 0.1], [0.035, 0.15, 0.035], [Math.PI - 0.3, 0, 0]); add('Shin' + S, rough, fur, [0, -0.16, 0], [0.21, 0.23, 0.21]); }
      return t => { jaw.rotation.x = 0.08 + Math.max(0, Math.sin(t * 1.7)) * 0.16; };
    }
  }
};

// ---- Suits from the chests of these cities. put(joint, mesh) as in gear.js; the function returned animates the suit
export const CITY_SUITS = {
  kitsune(put, J) {
    const fur = std('#f07a26'), white = std('#fff6e6'), red = std('#d8321f'), gold = gilt(), ink = std('#2a1418');
    for (const s of [1, -1]) { put('Head', mesh(tuft, fur, [s * 0.33, 1.02, -0.04], [0.2, 0.5, 0.11], [0, 0, s * -0.26])); put('Head', mesh(tuft, white, [s * 0.325, 0.98, 0.035], [0.11, 0.32, 0.05], [0, 0, s * -0.26])); }
    // The festival mask is pushed up to the side of the head
    const mask = group(mesh(ball, white, [0, 0, 0], [0.25, 0.23, 0.12]), mesh(cone, white, [0, -0.06, 0.15], [0.09, 0.2, 0.07], [H, 0, 0]), mesh(ball, ink, [0, -0.055, 0.25], [0.03, 0.025, 0.025]), ...[1, -1].flatMap(s => [mesh(tuft, white, [s * 0.15, 0.25, 0], [0.08, 0.2, 0.05], [0, 0, s * -0.2]), mesh(ball, red, [s * 0.1, 0.03, 0.115], [0.055, 0.018, 0.02], [0, 0, s * 0.5]), mesh(cube, red, [s * 0.16, -0.07, 0.09], [0.08, 0.014, 0.02], [0, s * 0.5, s * -0.2])])); mask.position.set(-0.4, 0.8, 0.22); mask.rotation.set(-0.5, -0.75, 0.25); mask.scale.setScalar(1.05); put('Head', mask);
    const tails = [-2, -1, 0, 1, 2].map(k => { const g = new THREE.Group(); g.position.set(k * 0.045, 0.02, -0.22); for (const [n, r, m] of [[0, 0.07, fur], [1, 0.11, fur], [2, 0.135, fur], [3, 0.12, white]]) g.add(mesh(ball, m, [0, 0.03 + n * n * 0.055, -0.08 - n * 0.13], [r, r * 1.2, r])); g.add(mesh(cone, white, [0, 0.69, -0.51], [0.095, 0.26, 0.095], [-0.25, 0, 0])); put('Hips', g); return { g, k }; });
    put('Chest', mesh(hoop, red, [0, 0.41, 0.01], [0.27, 0.24, 0.75], [H, 0, 0])); put('Chest', mesh(ball, gold, [0, 0.34, 0.28], [0.085, 0.085, 0.075])); put('Chest', mesh(cube, ink, [0, 0.31, 0.35], [0.08, 0.014, 0.02]));
    for (const [S] of SIDES) { put('Fore' + S, mesh(tuft, white, [0, -0.17, 0], [0.13, 0.18, 0.13], [Math.PI, 0, 0])); put('Shin' + S, mesh(tuft, white, [0, -0.08, 0], [0.165, 0.2, 0.165], [Math.PI, 0, 0])); }
    return t => tails.forEach(({ g, k }) => { g.rotation.z = k * -0.36 + Math.sin(t * 2.2 + k) * 0.07; g.rotation.x = Math.sin(t * 1.7 + k * 0.8) * 0.09; });
  },
  rabbit(put) {
    const white = std('#f7f4ff'), pink = std('#ff9ac4'), gold = lit('#ffd23d', 0.7), navy = std('#2b2f78', { side: THREE.DoubleSide }), trim = gilt(), ears = [];
    for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(s * 0.2, 0.84, -0.05); g.scale.setScalar(0.82); g.add(mesh(ball, white, [0, 0.3, 0], [0.12, 0.36, 0.075]), mesh(ball, pink, [0, 0.3, 0.045], [0.07, 0.27, 0.045])); if (s < 0) { const f = new THREE.Group(); f.position.set(0, 0.6, 0); f.add(mesh(ball, white, [0, 0.1, 0.07], [0.105, 0.17, 0.07], [0.9, 0, 0])); g.add(f); } put('Head', g); ears.push({ g, s }); }
    put('Head', mesh(crescent(0.12, 0.04), gold, [0, 0.72, 0.5], [1, 1, 1], [-0.25, 0, 0]));
    // A big moon stands behind the shoulders, over a short cape of night sky
    const moon = new THREE.Group(); moon.position.set(0, 0.52, -0.42); moon.add(mesh(crescent(0.52, 0.07), gold, [0, 0, 0], [1, 1, 1], [0, 0, H])); put('Chest', moon);
    const cape = new THREE.Group(); cape.position.set(0, 0.38, -0.24); cape.add(mesh(flat([[-0.22, 0], [0.22, 0], [0.32, -0.3, 0.36, -0.6], [0.18, -0.52, 0, -0.68], [-0.18, -0.52, -0.36, -0.6], [-0.32, -0.3, -0.22, 0]], 0.012), navy)); for (const [x, y] of [[-0.14, -0.2], [0.12, -0.32], [-0.04, -0.46], [0.2, -0.5], [-0.22, -0.48]]) cape.add(mesh(new THREE.OctahedronGeometry(0.035), gold, [x, y, -0.012])); put('Chest', cape);
    put('Hips', mesh(rough, white, [0, 0.02, -0.29], [0.15, 0.14, 0.14])); put('Chest', mesh(hoop, white, [0, 0.41, 0.01], [0.27, 0.24, 1.1], [H, 0, 0])); put('Chest', mesh(ball, trim, [0, 0.33, 0.28], [0.06, 0.06, 0.05]));
    for (const [S] of SIDES) { put('Fore' + S, mesh(hoop, white, [0, -0.22, 0], [0.09, 0.09, 0.9], [H, 0, 0])); put('Shin' + S, mesh(hoop, white, [0, -0.06, 0], [0.12, 0.12, 0.9], [H, 0, 0])); }
    return t => { ears.forEach(({ g, s }) => { g.rotation.z = s * -0.16 + Math.sin(t * 2.1 + s) * 0.05; g.rotation.x = -0.08 + Math.sin(t * 2.7) * 0.06; }); moon.rotation.z = Math.sin(t * 1.2) * 0.08; cape.rotation.x = 0.2 + Math.sin(t * 2.5) * 0.06; };
  },
  owl(put) {
    const white = std('#fbfdff', { side: THREE.DoubleSide }), grey = std('#b4c8da', { side: THREE.DoubleSide }), blue = std('#4f86bd', { side: THREE.DoubleSide }), beak = std('#ffb02c', { roughness: 0.4 }), eye = lit('#ffd23d', 0.6), black = std('#16202f');
    // The owl's own face rests on the brow of the hood
    put('Head', mesh(tuft, beak, [0, 0.72, 0.53], [0.06, 0.18, 0.07], [Math.PI - 0.45, 0, 0])); for (const s of [1, -1]) { put('Head', mesh(ball, grey, [s * 0.18, 0.79, 0.35], [0.17, 0.14, 0.08], [-0.55, 0, 0])); put('Head', mesh(ball, eye, [s * 0.175, 0.805, 0.39], [0.105, 0.09, 0.06], [-0.5, 0, 0])); put('Head', mesh(ball, black, [s * 0.165, 0.82, 0.435], [0.048, 0.055, 0.03], [-0.5, 0, 0])); for (let k = 0; k < 3; k++) put('Head', mesh(feather, k % 2 ? blue : white, [s * (0.28 + k * 0.06), 0.84 - k * 0.05, 0.14 - k * 0.06], [0.9, 0.55 - k * 0.07, 1], [-0.15, 0, s * (-0.45 - k * 0.25)])); }
    const wings = SIDES.map(([, s]) => { const g = new THREE.Group(); g.position.set(s * 0.13, 0.36, -0.26); for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r; k++) g.add(mesh(feather, [blue, grey, white][r], [s * (0.03 + k * 0.055), 0.02, r * -0.02], [1.35, 1.28 - r * 0.33 - k * 0.05, 1], [0, 0, s * (Math.PI + 0.1 + k * 0.17)])); put('Chest', g); return g; });
    for (let k = 0; k < 11; k++) { const a = k * 0.571; put('Chest', mesh(feather, k % 2 ? grey : white, [Math.sin(a) * 0.23, 0.44, Math.cos(a) * 0.19], [0.95, 0.34, 1], [Math.PI - 0.55, a, 0])); }
    for (const [S, s] of SIDES) { for (let k = 0; k < 3; k++) put('Arm' + S, mesh(feather, [white, grey, blue][k], [s * (0.06 + k * 0.03), 0.12, (k - 1) * 0.08], [1, 0.42, 1], [0, 0, s * (-2.1 - k * 0.1)])); put('Fore' + S, mesh(tuft, white, [0, -0.16, 0], [0.13, 0.2, 0.13], [Math.PI, 0, 0])); put('Shin' + S, mesh(tuft, white, [0, -0.08, 0], [0.165, 0.22, 0.165], [Math.PI, 0, 0])); }
    const tail = new THREE.Group(); tail.position.set(0, 0, -0.22); for (let k = 0; k < 5; k++) tail.add(mesh(feather, k % 2 ? blue : white, [(k - 2) * 0.05, 0, 0], [1.1, 0.75, 1], [Math.PI + 0.5, 0, (k - 2) * 0.17])); put('Hips', tail);
    return t => { wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.z = s * (0.18 + Math.sin(t * 2.6) * 0.1); g.rotation.x = 0.14; }); tail.rotation.y = Math.sin(t * 2) * 0.12; };
  }
};

// ---- Weapons from the same chests. Blades point along +Z with the grip around the origin
const cityBlade = {
  fan() {
    const g = new THREE.Group(), wood = std('#4a2218'), gold = gilt(), reds = ['#d8321f', '#f57a22', '#ffb02c'].map(c => std(c, { roughness: 0.6 })); g.add(mesh(tube, wood, [0, 0, 0.02], [0.036, 0.46, 0.036], [H, 0, 0]), mesh(ball, gold, [0, 0, -0.24], [0.05, 0.05, 0.05]), mesh(ball, gold, [0, 0, 0.27], [0.075, 0.075, 0.075]));
    // Seven long feathers spread like a hand
    for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.3, L = 1.12 - Math.abs(k - 3) * 0.07; const o = mesh(feather, reds[k % 3], [0, 0, 0.26], [1.55, L, 1.6]); o.rotation.set(0, 0, 0); o.quaternion.setFromEuler(new THREE.Euler(0, -H, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a)).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), H)); g.add(o); }
    return g;
  },
  claw() {
    const g = new THREE.Group(), hide = std('#2f4a72'), fur = chunk('#ffffff', { roughness: 0.95 }), red = std('#c4322f'), ice = chunk('#a8e4ff', { roughness: 0.12, emissive: '#2f8fd0', emissiveIntensity: 0.4 }); g.add(mesh(tube, hide, [0, 0, 0], [0.04, 0.4, 0.04], [H, 0, 0]), mesh(rough, fur, [0, 0, 0.32], [0.15, 0.22, 0.17]), mesh(hoop, red, [0, 0, 0.17], [0.075, 0.075, 0.6]), mesh(ball, red, [0, 0, -0.21], [0.055, 0.055, 0.055]));
    const talon = flat([[0, -0.06], [0.45, -0.13, 0.86, 0.12], [0.42, 0.03, 0, 0.06]], 0.045); for (let k = 0; k < 4; k++) g.add(mesh(talon, ice, [0.022, (k - 1.5) * 0.115, 0.4], [1, 1, 1 - Math.abs(k - 1.5) * 0.06], [0, -H, 0]));
    return g;
  }
};
export const hasBlade = id => !!cityBlade[id], makeBlade = id => cityBlade[id]();
export const moonStar = () => { const gold = lit('#ffd23d', 0.55), pale = std('#fff6cf'), g = new THREE.Group(), a = new THREE.Group(); a.add(mesh(crescent(0.27, 0.06), gold), mesh(crescent(0.19, 0.075), pale, [-0.05, 0, 0]), mesh(new THREE.OctahedronGeometry(0.06), lit('#8fb4ff', 0.8), [0.1, 0, 0])); a.rotation.x = -H; g.add(a); return g; };

// ---- What the bosses send over the stones
// A whirlwind of leaves
export function buildTwister() {
  const g = new THREE.Group(), air = new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), rings = [0, 1, 2, 3, 4].map(k => { const o = new THREE.Mesh(new THREE.TorusGeometry(0.2 + k * 0.14, 0.05, 6, 22, 4.6), air); o.rotation.x = H; o.position.y = 0.15 + k * 0.36; g.add(o); return o; }), leaves = Array.from({ length: 9 }, (_, k) => { const o = mesh(mapleLeaf, std(['#e8431f', '#ffb02c', '#f57a22'][k % 3], { side: THREE.DoubleSide, emissive: '#7a1a00', emissiveIntensity: 0.3 }), [0, 0, 0], [0.3, 0.3, 0.3]); g.add(o); return o; });
  g.visible = false; return { root: g, pose: t => { rings.forEach((o, k) => { o.rotation.z = -t * (13 - k) + k; o.position.x = Math.sin(t * 6 + k * 0.8) * 0.07 * k; }); leaves.forEach((o, k) => { const u = (t * 0.7 + k / 9) % 1, a = t * 9 + k * 2.4, r = 0.25 + u * 0.55; o.position.set(Math.sin(a) * r, 0.1 + u * 1.7, Math.cos(a) * r); o.rotation.set(a, a * 0.7, 0); }); } };
}
// A great snowball
export function buildSnowball() { const g = group(mesh(rough, chunk('#ffffff', { roughness: 0.95 }), [0, 0, 0], [0.72, 0.72, 0.72]), ...[0, 1, 2, 3, 4, 5].map(k => mesh(rough, chunk('#d3e6f4', { roughness: 0.95 }), [Math.sin(k * 1.1) * 0.55, Math.cos(k * 2.3) * 0.5, Math.sin(k * 2.9) * 0.5], [0.26, 0.26, 0.26]))); g.visible = false; return g; }
// A spider's web that lies on a stone, and the ball of silk it is thrown as
export function buildWeb() {
  const g = new THREE.Group(), silk = new THREE.MeshBasicMaterial({ color: '#f4f0ff' }); for (let k = 0; k < 8; k++) g.add(mesh(cube, silk, [Math.sin(k * 0.785) * 0.36, 0.09, Math.cos(k * 0.785) * 0.36], [0.03, 0.03, 0.72], [0, k * 0.785, 0]));
  for (const r of [0.2, 0.4, 0.6]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 5, 8), silk); o.rotation.set(H, 0, 0.39); o.position.y = 0.1; g.add(o); } for (let k = 0; k < 5; k++) g.add(mesh(ball, silk, [Math.sin(k * 1.257) * 0.42, 0.12, Math.cos(k * 1.257) * 0.42], [0.06, 0.06, 0.06])); return g;
}
export const silkBall = () => { const silk = std('#f4f0ff'), g = group(mesh(rough, silk, [0, 0, 0], [0.27, 0.27, 0.27])); for (let k = 0; k < 3; k++) g.add(mesh(hoop, std('#cfc4ee'), [0, 0, 0], [0.28, 0.28, 0.4], [k * 1.05, k * 0.8, 0])); return g; };
// The owl that hunts for the snow owl suit
export function buildHunter() {
  const g = new THREE.Group(), white = std('#fbfdff', { side: THREE.DoubleSide }), blue = std('#7fb0dc', { side: THREE.DoubleSide }); g.add(mesh(ball, white, [0, 0, 0], [0.17, 0.16, 0.26]), mesh(ball, white, [0, 0.1, 0.22], [0.15, 0.14, 0.14]), mesh(tuft, std('#ffb02c'), [0, 0.07, 0.38], [0.035, 0.1, 0.035], [H, 0, 0]), ...[1, -1].map(s => mesh(ball, lit('#ffd23d', 0.9), [s * 0.065, 0.13, 0.32], [0.045, 0.05, 0.03])));
  const wings = [1, -1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.1, 0.06, 0); for (let k = 0; k < 5; k++) w.add(mesh(feather, k % 2 ? blue : white, [0, 0, 0.08 - k * 0.07], [1.1, 0.95 - k * 0.08, 1], [H, 0, s * (-H - 0.1 - k * 0.12)])); g.add(w); return w; }); g.visible = false;
  return { root: g, pose: t => wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 17) * 0.6; }) };
}
