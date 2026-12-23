// The enemies of each world: a ninja who guards stones, and a big beast who shoots from afar.
// The bamboo river keeps its dragons (dragon.js); every other world has its own pair here. All face +Z, feet at y=0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildNinja } from './ninja.js';
import { draw } from './ink.js';
import { CITY_NINJAS, CITY_BEASTS } from './cities.js';
import { buildDragon, buildDrake, BREEDS } from './dragon.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o }), lit = (color, k = 0.9) => std(color, { emissive: color, emissiveIntensity: k }), chunk = (color, o = {}) => std(color, { flatShading: true, ...o }), metal = (color, o = {}) => std(color, { metalness: 0.45, roughness: 0.36, ...o });
const ball = new THREE.SphereGeometry(1, 20, 14), cone = new THREE.ConeGeometry(1, 1, 12), tuft = new THREE.ConeGeometry(1, 1, 5), tube = new THREE.CylinderGeometry(1, 1, 1, 14), cube = new THREE.BoxGeometry(1, 1, 1), rough = new THREE.IcosahedronGeometry(1, 1), hoop = new THREE.TorusGeometry(1, 0.09, 8, 26), slab = new RoundedBoxGeometry(1, 1, 1, 3, 0.16), H = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// put() collects still parts, which bake() then joins into one mesh per joint and material. move() keeps a part separate.
function kit() {
  const still = [];
  const move = (j, g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = true; j.add(o); return o; };
  const put = (...a) => { const o = move(...a); still.push(o); return o; };
  const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const bake = () => {
    const sets = new Map();
    for (const o of still) { const k = o.parent.uuid + o.material.uuid; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); }
    for (const list of sets.values()) {
      const geos = list.map(o => { o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const n in g.attributes) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); return g.applyMatrix4(o.matrix); });
      const m = new THREE.Mesh(mergeGeometries(geos), list[0].material); m.castShadow = m.receiveShadow = true; list[0].parent.add(m); list.forEach(o => o.removeFromParent());
    }
  };
  return { put, move, group, bake };
}
// A horn or a tusk: a tube along a curve that narrows to a point
export const horn = (pts, r, n = 12) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), g = new THREE.TubeGeometry(c, n, r, 9), p = g.attributes.position, a = V(), v = V();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, a); for (let k = 0; k <= 9; k++) { const q = i * 10 + k; v.fromBufferAttribute(p, q).sub(a).multiplyScalar(1 - 0.94 * i / n).add(a); p.setXYZ(q, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g;
};
const SIDES = [['L', 1], ['R', -1]], glowUp = (o, rage, t, k = 0.2) => o.scale.setScalar(0.001 + rage * k * (1 + Math.sin(t * 40) * 0.12));

const NINJAS = {
  ...CITY_NINJAS,
  // Robot ninjas: a domed helmet with one eye that turns red when it is about to strike
  neon: {
    breeds: [
      { suit: '#56608a', dark: '#1d2142', accent: '#23e0ff', glow: '#23e0ff', shell: '#c3cce6' },
      { suit: '#3a2f5c', dark: '#1a1430', accent: '#ff3d92', glow: '#ff5aa5', shell: '#57497f' },
      { suit: '#6b6440', dark: '#26231a', accent: '#ffd23d', glow: '#ffe14a', shell: '#e0b53a' }
    ],
    dress(D, c, { put, move }) {
      const J = D.joints, M = D.materials, shell = metal(c.shell), dark = metal('#141832'), glow = lit(c.glow, 1.1), eyeM = lit(c.glow, 1.3), calm = new THREE.Color(c.glow), angry = new THREE.Color('#ff2020');
      for (const k of ['suit', 'dark', 'wrap']) { M[k].metalness = 0.4; M[k].roughness = 0.4; } M.wrap.color.set('#7f8ab0'); M.steel.color.set(c.glow); M.steel.emissive.set(c.glow); M.steel.emissiveIntensity = 0.9; J.Sheath.visible = J.Scarf1.visible = false;
      put(J.Head, ball, shell, [0, 0.44, -0.02], [0.57, 0.55, 0.55]); put(J.Head, slab, dark, [0, 0.42, 0.3], [0.86, 0.34, 0.5]); put(J.Head, slab, shell, [0, 0.15, 0.24], [0.56, 0.2, 0.5]); for (let k = -1; k < 2; k++) put(J.Head, cube, dark, [k * 0.12, 0.15, 0.49], [0.06, 0.1, 0.03]);
      const eye = move(J.Head, ball, eyeM, [0, 0.43, 0.54], [0.12, 0.12, 0.05]), rim = put(J.Head, hoop, shell, [0, 0.43, 0.545], [0.155, 0.155, 0.35]);
      put(J.Head, slab, glow, [0, 0.93, -0.08], [0.07, 0.24, 0.6], [-0.15, 0, 0]);
      for (const [S, s] of SIDES) {
        put(J.Head, tube, dark, [s * 0.55, 0.42, 0], [0.16, 0.12, 0.16], [0, 0, H]); put(J.Head, tube, glow, [s * 0.615, 0.42, 0], [0.08, 0.03, 0.08], [0, 0, H]); put(J.Head, slab, shell, [s * 0.66, 0.68, -0.06], [0.05, 0.5, 0.14], [-0.2, 0, s * -0.2]);
        put(J['Arm' + S], ball, shell, [s * 0.05, 0.02, 0], [0.2, 0.19, 0.2]); put(J['Arm' + S], hoop, glow, [s * 0.05, -0.05, 0], [0.19, 0.19, 0.25], [H, 0, 0]); put(J['Fore' + S], slab, shell, [0, -0.14, 0], [0.22, 0.24, 0.22]); put(J['Shin' + S], slab, shell, [0, -0.17, 0], [0.26, 0.28, 0.27]); put(J['Shin' + S], cube, glow, [0, -0.17, 0.135], [0.05, 0.18, 0.02]);
        put(J.Chest, slab, dark, [s * 0.15, 0.22, -0.3], [0.2, 0.36, 0.2]);
      }
      put(J.Chest, slab, shell, [0, 0.2, 0.02], [0.56, 0.4, 0.46]); put(J.Chest, new THREE.CylinderGeometry(1, 1, 1, 6), glow, [0, 0.22, 0.25], [0.1, 0.05, 0.1], [H, 0, 0]);
      return (t, rage) => { eye.position.x = Math.sin(t * 2.6) * 0.07 * (1 - rage); eye.scale.setScalar(0.12 + rage * 0.05 * (1 + Math.sin(t * 34) * 0.4)); eye.scale.z = 0.05; eyeM.color.lerpColors(calm, angry, rage); eyeM.emissive.copy(eyeM.color); };
    }
  },
  // Yeti ninjas: shaggy white fur, curled horns and tusks
  ice: {
    breeds: [
      { suit: '#dff1fa', dark: '#5f9fc4', accent: '#2f6fd0', fur: '#ffffff', skin: '#5fa9d8', horn: '#3d5f7d' },
      { suit: '#a9d3ea', dark: '#3b6f98', accent: '#e8453c', fur: '#cfeaf8', skin: '#35608f', horn: '#f3ead6' },
      { suit: '#c9c6ee', dark: '#6a62ad', accent: '#ffc62e', fur: '#ebe8ff', skin: '#7d74cf', horn: '#443d78' }
    ],
    dress(D, c, { put, move }) {
      const J = D.joints, M = D.materials, fur = chunk(c.fur, { roughness: 0.95 }), skin = std(c.skin), hornM = std(c.horn, { roughness: 0.45 }), tooth = std('#fffbe8', { roughness: 0.35 }); M.skin.color.set(c.skin); M.wrap.color.set(c.fur); M.white.color.set('#fff3b0'); J.Sheath.visible = false;
      for (let k = 0; k < 13; k++) { const a = (k - 6) * 0.4, y = Math.cos(a); put(J.Head, tuft, fur, [Math.sin(a) * 0.5, 0.42 + y * 0.5, 0.12 - (k % 2) * 0.12], [0.15, 0.34, 0.13], [0.35, 0, -a]); }
      for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.42; put(J.Head, tuft, fur, [Math.sin(a) * 0.5, 0.12, Math.cos(a) * 0.4], [0.13, 0.34, 0.11], [Math.PI - Math.cos(a) * 0.25, 0, Math.sin(a) * 0.3]); }
      put(J.Head, rough, fur, [0, 0.62, -0.18], [0.52, 0.42, 0.46]); put(J.Head, ball, skin, [0, 0.27, 0.44], [0.2, 0.12, 0.12]); put(J.Head, ball, std('#24364d'), [0, 0.33, 0.55], [0.07, 0.045, 0.04]);
      for (const [S, s] of SIDES) {
        put(J.Head, horn([[s * 0.36, 0.7, 0], [s * 0.66, 0.82, -0.02], [s * 0.78, 1.04, 0.08], [s * 0.62, 1.2, 0.2]], 0.12), hornM); put(J.Head, cone, tooth, [s * 0.12, 0.27, 0.535], [0.036, 0.16, 0.036]); put(J.Head, tuft, fur, [s * 0.17, 0.56, 0.47], [0.05, 0.22, 0.05], [0, 0, s * 1.25]);
        for (let k = 0; k < 6; k++) { const a = k * 1.05; put(J['Arm' + S], tuft, fur, [s * 0.05 + Math.sin(a) * 0.12, -0.02, Math.cos(a) * 0.12], [0.1, 0.28, 0.1], [Math.PI - Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]); put(J['Fore' + S], tuft, fur, [Math.sin(a) * 0.07, -0.14, Math.cos(a) * 0.07], [0.08, 0.24, 0.08], [Math.PI - Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]); put(J['Shin' + S], tuft, fur, [Math.sin(a) * 0.09, -0.16, Math.cos(a) * 0.09], [0.1, 0.28, 0.1], [Math.PI - Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]); }
        put(J['Hand' + S], ball, skin, [0, -0.04, 0.01], [0.12, 0.12, 0.13]); for (let k = -1; k < 2; k++) put(J['Hand' + S], cone, hornM, [k * 0.055, -0.13, 0.05], [0.022, 0.09, 0.022], [Math.PI, 0, 0]);
      }
      for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { const a = k * 0.7 + r * 0.35; put(J.Chest, tuft, fur, [Math.sin(a) * 0.24, 0.26 - r * 0.2, Math.cos(a) * 0.19], [0.12, 0.3, 0.1], [Math.PI - Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35]); }
      const mist = move(J.Head, ball, new THREE.MeshBasicMaterial({ color: '#e6f8ff', transparent: true, opacity: 0.75 }), [0, 0.24, 0.68]); mist.castShadow = false;
      return (t, rage) => glowUp(mist, rage, t, 0.15);
    }
  },
  // Demon ninjas: scorched skin, burning horns and cracks that light up
  lava: {
    breeds: [
      { suit: '#2c2026', dark: '#170f14', accent: '#ff5a14', skin: '#c22a1c', hot: '#ff8a1f' },
      { suit: '#4a1712', dark: '#22090a', accent: '#ffc23d', skin: '#3d2a33', hot: '#ff5a14' },
      { suit: '#3a3038', dark: '#1d171d', accent: '#e02a1a', skin: '#e07a22', hot: '#ffd23d' }
    ],
    dress(D, c, { put, move }) {
      const J = D.joints, M = D.materials, skin = std(c.skin), rock = chunk('#33262c'), hot = lit(c.hot, 1), tooth = std('#fff0cf', { roughness: 0.4 }); M.skin.color.set(c.skin); M.wrap.color.set('#5b3a34'); M.white.color.set('#ffe14a'); M.white.emissive.set('#ffb400'); M.white.emissiveIntensity = 0.6; M.steel.color.set(c.hot); M.steel.emissive.set(c.hot); M.steel.emissiveIntensity = 0.8; J.Sheath.visible = false;
      // The demon mask: heavy jaw, fangs and brows
      put(J.Head, ball, skin, [0, 0.2, 0.32], [0.36, 0.17, 0.26]); put(J.Head, ball, skin, [0, 0.33, 0.53], [0.09, 0.075, 0.07]); put(J.Head, slab, rock, [0, 0.17, 0.545], [0.38, 0.07, 0.08]);
      for (const [S, s] of SIDES) {
        put(J.Head, cone, tooth, [s * 0.13, 0.25, 0.575], [0.04, 0.17, 0.035]); put(J.Head, cone, tooth, [s * 0.05, 0.13, 0.59], [0.022, 0.07, 0.022], [Math.PI, 0, 0]); put(J.Head, slab, rock, [s * 0.19, 0.55, 0.47], [0.26, 0.09, 0.13], [0, s * 0.35, s * 0.42]);
        put(J.Head, horn([[s * 0.26, 0.78, 0.14], [s * 0.42, 0.98, 0.14], [s * 0.44, 1.24, 0.06], [s * 0.3, 1.46, 0]], 0.11), rock); put(J.Head, hoop, hot, [s * 0.375, 0.93, 0.14], [0.1, 0.1, 0.3], [H, s * 0.5, 0]); put(J.Head, hoop, hot, [s * 0.435, 1.12, 0.1], [0.075, 0.075, 0.3], [H, 0, 0]); put(J.Head, cone, skin, [s * 0.58, 0.44, 0], [0.09, 0.32, 0.05], [0, 0, s * -1.2]);
        put(J['Arm' + S], rough, rock, [s * 0.07, 0.03, 0], [0.21, 0.18, 0.21]); put(J['Arm' + S], cone, hot, [s * 0.15, 0.2, 0], [0.06, 0.24, 0.06], [0, 0, s * -0.6]); put(J['Fore' + S], rough, rock, [0, -0.13, 0], [0.125, 0.15, 0.125]); put(J['Fore' + S], hoop, hot, [0, -0.24, 0], [0.1, 0.1, 0.3], [H, 0, 0]); put(J['Shin' + S], rough, rock, [0, -0.17, 0], [0.155, 0.19, 0.155]); put(J['Hand' + S], ball, skin, [0, -0.04, 0.01], [0.1, 0.11, 0.11]);
      }
      put(J.Chest, slab, rock, [0, 0.21, 0.12], [0.46, 0.38, 0.24]); for (const [x, y, r] of [[-0.09, 0.28, 0.6], [0.05, 0.2, -0.7], [-0.02, 0.1, 0.5]]) put(J.Chest, cube, hot, [x, y, 0.245], [0.025, 0.16, 0.012], [0, 0, r]);
      const flame = [0, 1, 2, 3].map(k => move(J.Head, cone, hot, [0, 1, 0], [0.1, 0.4, 0.1])), breath = move(J.Head, ball, new THREE.MeshBasicMaterial({ color: '#ffb02e' }), [0, 0.2, 0.76]); breath.castShadow = false;
      return (t, rage) => { flame.forEach((f, k) => { const h = 0.3 + (k === 1) * 0.14 + Math.sin(t * 12 + k * 2) * 0.09 + rage * 0.28; f.scale.set(0.11, h, 0.11); f.position.set((k % 2 ? 0 : k - 1) * 0.13, 0.84 + h / 2, k > 2 ? -0.2 : -0.04); }); glowUp(breath, rage, t, 0.17); };
    }
  },
  // Jackal ninjas: black snout and tall ears, a striped headcloth and gold collar
  desert: {
    breeds: [
      { suit: '#efe2bd', dark: '#25222b', accent: '#2a63b8', fur: '#25222b', gold: '#ffc62e' },
      { suit: '#1f6f78', dark: '#3a2618', accent: '#ffc62e', fur: '#8a5f35', gold: '#ffd970' },
      { suit: '#a8332a', dark: '#2a1d1a', accent: '#efe2bd', fur: '#e6d6b0', gold: '#f0a52b' }
    ],
    dress(D, c, { put, move }) {
      const J = D.joints, M = D.materials, fur = std(c.fur), gold = metal(c.gold, { emissive: '#6a4000', emissiveIntensity: 0.35 }), cloth = std(c.accent), eyeM = lit('#8dff9a', 1); M.skin.color.set(c.fur); M.wrap.color.set('#efe2bd'); M.white.color.set('#c9ffb0'); M.white.emissive.set('#58d67a'); M.white.emissiveIntensity = 0.6; M.steel.color.set('#ffd970'); J.Sheath.visible = J.Scarf1.visible = false;
      put(J.Head, ball, fur, [0, 0.25, 0.4], [0.21, 0.14, 0.24]); put(J.Head, ball, fur, [0, 0.265, 0.66], [0.125, 0.09, 0.2]); put(J.Head, ball, std('#0f0d12', { roughness: 0.3 }), [0, 0.3, 0.84], [0.055, 0.045, 0.04]);
      const jaw = move(J.Head, ball, fur, [0, 0.17, 0.52], [0.12, 0.05, 0.24]);
      for (let k = 0; k < 6; k++) put(J.Head, new THREE.SphereGeometry(0.55, 26, 4, 0, Math.PI * 2, 0.1 + k * 0.19, 0.19), k % 2 ? cloth : gold, [0, 0.42, -0.05], [1.03, 1, 1]);
      for (const [S, s] of SIDES) {
        put(J.Head, cone, fur, [s * 0.27, 1.12, -0.02], [0.13, 0.62, 0.08], [0, 0, s * -0.16]); put(J.Head, cone, std('#d98a76'), [s * 0.265, 1.08, 0.045], [0.07, 0.42, 0.04], [0, 0, s * -0.16]); put(J.Head, hoop, gold, [s * 0.235, 0.92, -0.02], [0.13, 0.09, 0.4], [H, 0, 0]);
        for (let k = 0; k < 5; k++) put(J.Head, slab, k % 2 ? cloth : gold, [s * (0.51 - k * 0.012), 0.34 - k * 0.1, 0.02 + k * 0.03], [0.12, 0.1, 0.36], [0, 0, s * 0.06]);
        put(J['Arm' + S], ball, gold, [s * 0.04, 0.03, 0], [0.18, 0.12, 0.18]); put(J['Fore' + S], tube, gold, [0, -0.19, 0], [0.1, 0.1, 0.1]); put(J['Hand' + S], ball, fur, [0, -0.04, 0.01], [0.1, 0.11, 0.11]); put(J['Shin' + S], tube, gold, [0, -0.1, 0], [0.125, 0.07, 0.125]);
      }
      put(J.Chest, tube, gold, [0, 0.42, 0.01], [0.33, 0.05, 0.28]); put(J.Chest, tube, cloth, [0, 0.38, 0.01], [0.36, 0.05, 0.3]); put(J.Chest, tube, gold, [0, 0.335, 0.01], [0.33, 0.04, 0.275]); put(J.Chest, ball, eyeM, [0, 0.34, 0.29], [0.06, 0.06, 0.03]);
      put(J.Hips, slab, gold, [0, -0.13, 0.245], [0.17, 0.32, 0.03], [-0.1, 0, 0]);
      const curse = move(J.Head, ball, new THREE.MeshBasicMaterial({ color: '#a8ff7a' }), [0, 0.2, 0.92]); curse.castShadow = false;
      return (t, rage) => { jaw.rotation.x = 0.1 + rage * 0.45; jaw.position.y = 0.17 - rage * 0.05; glowUp(curse, rage, t, 0.15); };
    }
  },
  // Shadow ninjas: an empty hood with burning eyes, a torn cloak and smoke for hands
  shadow: {
    breeds: [
      { suit: '#3a2766', dark: '#150c26', accent: '#c54dff', glow: '#d98bff', cloth: '#251743' },
      { suit: '#1f4a45', dark: '#0c1c1e', accent: '#7dff9a', glow: '#a8ffb8', cloth: '#143331' },
      { suit: '#5a1f38', dark: '#1f0b16', accent: '#ff5a7a', glow: '#ff9aa8', cloth: '#3a1226' }
    ],
    dress(D, c, { put, move }) {
      const J = D.joints, M = D.materials, cloth = std(c.cloth, { side: THREE.DoubleSide, roughness: 0.95 }), hole = std('#07040d', { roughness: 1 }), glow = lit(c.glow, 1.2), wisp = lit(c.accent, 0.9); M.skin.color.set('#07040d'); M.white.color.set(c.glow); M.white.emissive.set(c.glow); M.white.emissiveIntensity = 0.9; M.wrap.color.set(c.cloth); M.steel.color.set(c.glow); M.steel.emissive.set(c.accent); M.steel.emissiveIntensity = 0.8; J.Sheath.visible = J.Scarf1.visible = false;
      put(J.Head, ball, hole, [0, 0.38, 0.12], [0.45, 0.43, 0.4]); put(J.Head, new THREE.SphereGeometry(0.62, 22, 14, 0, Math.PI * 2, 0, 1.95).rotateX(-0.62), cloth, [0, 0.44, -0.05]); put(J.Head, cone, cloth, [0, 0.98, -0.34], [0.3, 0.75, 0.3], [-0.85, 0, 0]); put(J.Head, hoop, cloth, [0, 0.4, 0.29], [0.47, 0.5, 0.9]);
      const eyes = SIDES.map(([, s]) => move(J.Head, ball, glow, [s * 0.17, 0.44, 0.5], [0.105, 0.05, 0.04], [0, s * 0.3, s * 0.42]));
      for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { const a = k * 0.7 + r * 0.35; put(J.Chest, tuft, cloth, [Math.sin(a) * 0.27, 0.16 - r * 0.22, Math.cos(a) * 0.23 - 0.03], [0.13, 0.52, 0.06], [Math.PI - Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25]); }
      put(J.Chest, tuft, glow, [0, 0.34, 0.27], [0.07, 0.14, 0.04], [Math.PI, 0, 0]);
      for (const [S, s] of SIDES) { put(J['Arm' + S], tuft, cloth, [s * 0.12, 0.08, 0], [0.17, 0.36, 0.2], [0, 0, s * -1.1]); for (let k = 0; k < 4; k++) put(J['Fore' + S], tuft, cloth, [Math.sin(k * 1.57) * 0.07, -0.2, Math.cos(k * 1.57) * 0.07], [0.07, 0.34, 0.05], [Math.PI, 0, 0]); put(J['Hand' + S], ball, wisp, [0, -0.04, 0.01], [0.1, 0.11, 0.1]); }
      const smoke = [0, 1, 2, 3].map(k => move(J.Head, ball, wisp, [0, 0, 0], [0.05, 0.05, 0.05])), orb = move(J.Head, ball, new THREE.MeshBasicMaterial({ color: c.glow }), [0, 0.2, 0.66]); orb.castShadow = false;
      return (t, rage) => { eyes.forEach(e => { e.scale.y = 0.05 + rage * 0.045 * (1 + Math.sin(t * 34) * 0.4); }); smoke.forEach((o, k) => { const u = (t * 0.6 + k * 0.25) % 1; o.position.set(Math.sin(k * 2.4 + t) * 0.2 * u, 1.15 + u * 0.5, -0.6 - u * 0.2); o.scale.setScalar(0.07 * (1 - u) + 0.001); }); glowUp(orb, rage, t, 0.15); };
    }
  }
};

const BEASTS = {
  // Robot pterodactyl: hovers over its stone on beating wings and shoots plasma from its beak
  neon() {
    const root = new THREE.Group(), { put, move, group, bake } = kit(), steel = metal('#aab6d8'), dark = metal('#20264c'), pink = lit('#ff3d92', 1), cyan = lit('#35e8ff', 1.1), skin = std('#23c8ee', { emissive: '#128fbd', emissiveIntensity: 0.55, side: THREE.DoubleSide, transparent: true, opacity: 0.82 });
    const body = group(root, 0, 1.05, 0); put(body, ball, steel, [0, 0, 0], [0.3, 0.32, 0.48], [-0.5, 0, 0]); put(body, slab, dark, [0, -0.03, 0.2], [0.34, 0.42, 0.3], [-0.5, 0, 0]); put(body, tube, cyan, [0, 0.04, 0.37], [0.09, 0.04, 0.09], [1.1, 0, 0]);
    for (let k = 0; k < 4; k++) put(body, tuft, pink, [0, 0.28 - k * 0.17, -0.24 - k * 0.09], [0.035, 0.17, 0.09], [-0.9, 0, 0]);
    // Neck of rings, crested head and a long beak that opens
    const neck = group(body, 0, 0.24, 0.24); for (let k = 0; k < 4; k++) put(neck, ball, k % 2 ? dark : steel, [0, k * 0.1, k * 0.045], [0.14 - k * 0.008, 0.075, 0.14]);
    const head = group(neck, 0, 0.44, 0.2), jaw = group(head, 0, -0.06, 0.1); put(head, slab, steel, [0, 0.03, 0.02], [0.34, 0.3, 0.42]); put(head, cone, steel, [0, 0.03, 0.56], [0.13, 0.74, 0.1], [H, 0, 0]); put(jaw, cone, dark, [0, -0.02, 0.4], [0.1, 0.66, 0.06], [H, 0, 0]);
    put(head, cone, pink, [0, 0.3, -0.36], [0.06, 0.78, 0.17], [-1.02, 0, 0]); put(head, cone, dark, [0, 0.21, -0.22], [0.09, 0.5, 0.2], [-1.02, 0, 0]);
    for (const s of [1, -1]) { put(head, tube, dark, [s * 0.165, 0.07, 0.1], [0.1, 0.06, 0.1], [0, 0, H]); put(head, ball, cyan, [s * 0.19, 0.07, 0.115], [0.05, 0.075, 0.075]); put(head, slab, dark, [s * 0.15, 0.175, 0.12], [0.12, 0.05, 0.24], [0.25, 0, s * 0.3]); }
    // Legs with claws, thrusters under the body
    const jets = []; for (const s of [1, -1]) { put(body, tube, dark, [s * 0.15, -0.36, -0.04], [0.045, 0.3, 0.045], [0.3, 0, 0]); for (let k = -1; k < 2; k++) put(body, cone, steel, [s * 0.15 + k * 0.05, -0.55, 0], [0.026, 0.16, 0.026], [Math.PI - 0.5, 0, k * 0.3]); put(body, tube, dark, [s * 0.19, -0.16, -0.32], [0.09, 0.22, 0.09], [0.35, 0, 0]); jets.push(move(body, cone, pink, [s * 0.19, -0.38, -0.4], [0.075, 0.24, 0.075], [Math.PI + 0.35, 0, 0])); }
    const sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.lineTo(0.5, 0.42); sh.lineTo(1.32, 0.3); sh.lineTo(0.86, 0.02); sh.lineTo(0.7, -0.26); sh.lineTo(0.42, -0.12); sh.lineTo(0.2, -0.36); sh.lineTo(0, -0.24); sh.closePath(); const wg = new THREE.ShapeGeometry(sh);
    const wings = [1, -1].map(s => { const g = group(body, s * 0.2, 0.16, -0.08), rod = (a, b, r) => { const d = V(b[0] - a[0], b[1] - a[1], 0), o = put(g, tube, steel, [s * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [r, d.length(), r]); o.rotation.z = s * Math.atan2(-d.x, d.y); }; const m = move(g, wg, skin, [0, 0, 0], [s, 1, 1]); m.castShadow = true; rod([0, 0.12], [0.5, 0.42], 0.045); rod([0.5, 0.42], [1.32, 0.3], 0.035); rod([0.5, 0.42], [0.7, -0.26], 0.02); rod([0.5, 0.42], [0.2, -0.36], 0.02); put(g, ball, dark, [s * 0.5, 0.42, 0], [0.075, 0.075, 0.075]); put(g, ball, pink, [s * 1.32, 0.3, 0], [0.045, 0.045, 0.045]); return g; });
    const shot = move(head, ball, new THREE.MeshBasicMaterial({ color: '#8ff4ff' }), [0, -0.02, 0.9]); shot.castShadow = false; bake();
    return { root, muzzle: [1.85, 1.1], pose: (t, rage, bite = 0) => {
      const f = Math.sin(t * (6 + rage * 5)); body.position.y = 1.08 - f * 0.06 + Math.sin(t * 1.7) * 0.05 - bite * 0.2; body.position.z = bite * 0.4; body.rotation.x = bite * 0.4; wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.z = s * (f * 0.42 + 0.08); g.rotation.y = s * 0.3; });
      neck.rotation.x = -rage * 0.35 * (1 - bite) + bite * 0.6; head.rotation.x = 0.2 + rage * 0.25 - bite * 0.3; jaw.rotation.x = 0.08 + rage * 0.42 + bite * 0.2; jets.forEach((j, k) => { j.scale.y = 0.24 + Math.abs(Math.sin(t * 19 + k)) * 0.14; }); glowUp(shot, rage, t, 0.17);
    } };
  },
  // Ice mammoth: raises its trunk and blows a giant snowball
  ice() {
    const root = new THREE.Group(), { put, move, group, bake } = kit(), fur = chunk('#8fc6e2', { roughness: 0.95 }), deep = chunk('#5b97bd', { roughness: 0.95 }), snow = chunk('#f3fbff', { roughness: 0.9 }), skin = std('#7db4d2'), tusk = std('#fff6df', { roughness: 0.35 }), eye = std('#16283b', { roughness: 0.25 });
    const body = group(root, 0, 0.82, -0.16); put(body, rough, fur, [0, 0, 0], [0.56, 0.5, 0.62]); put(body, rough, snow, [0, 0.24, -0.06], [0.47, 0.34, 0.52]);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 16; k++) { const a = k * 0.3927 + r * 0.2; put(body, tuft, r ? fur : deep, [Math.sin(a) * 0.5, -0.24 + r * 0.16, Math.cos(a) * 0.55], [0.14, 0.42, 0.12], [Math.PI - Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16]); }
    for (const s of [1, -1]) for (const z of [0.2, -0.5]) { put(root, tube, deep, [s * 0.32, 0.28, z], [0.18, 0.54, 0.18]); put(root, ball, snow, [s * 0.32, 0.07, z], [0.21, 0.09, 0.21]); for (let k = -1; k < 2; k++) put(root, ball, tusk, [s * 0.32 + k * 0.1, 0.06, z + 0.18], [0.045, 0.045, 0.035]); }
    const head = group(body, 0, 0.36, 0.48); put(head, rough, fur, [0, 0.06, 0.02], [0.41, 0.42, 0.37]); put(head, rough, snow, [0, 0.36, -0.04], [0.27, 0.24, 0.26]); for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.35; put(head, tuft, snow, [Math.sin(a) * 0.26, 0.38, 0.12 + Math.cos(a) * 0.1], [0.09, 0.3, 0.08], [Math.PI - 0.5, 0, Math.sin(a) * 0.7]); }
    const ears = [1, -1].map(s => { const g = group(head, s * 0.34, 0.14, -0.06); put(g, ball, fur, [s * 0.18, -0.08, 0], [0.24, 0.3, 0.06]); put(g, ball, skin, [s * 0.18, -0.09, 0.04], [0.16, 0.21, 0.04]); return g; });
    for (const s of [1, -1]) { put(head, ball, std('#ffffff'), [s * 0.2, 0.1, 0.32], [0.085, 0.095, 0.06], [0, s * 0.4, 0]); put(head, ball, eye, [s * 0.2, 0.09, 0.365], [0.05, 0.065, 0.04]); put(head, slab, deep, [s * 0.2, 0.225, 0.34], [0.22, 0.07, 0.12], [0, 0, s * 0.38]); put(head, horn([[s * 0.18, -0.14, 0.24], [s * 0.34, -0.36, 0.46], [s * 0.38, -0.32, 0.78], [s * 0.24, -0.06, 0.96]], 0.085, 16), tusk); }
    const trunk = []; let at = group(head, 0, -0.04, 0.34); for (let i = 0; i < 7; i++) { const r = 0.145 - i * 0.012; put(at, ball, i % 2 ? deep : skin, [0, -0.05, 0], [r, 0.1, r]); trunk.push(at); at = group(at, 0, -0.125, 0); }
    const shot = move(at, rough, new THREE.MeshBasicMaterial({ color: '#f4fcff' }), [0, -0.1, 0]); shot.castShadow = false; const tail = group(body, 0, 0.05, -0.6); put(tail, tube, deep, [0, -0.16, -0.04], [0.035, 0.34, 0.035]); put(tail, tuft, snow, [0, -0.38, -0.04], [0.07, 0.18, 0.07], [Math.PI, 0, 0]); bake();
    return { root, muzzle: [1.5, 1.15], pose: (t, rage, bite = 0) => {
      body.scale.setScalar(1 + Math.sin(t * 2.2) * 0.014); body.position.z = -0.16 + bite * 0.34; body.rotation.x = bite * 0.16; head.rotation.x = Math.sin(t * 1.6) * 0.05 - rage * 0.22 * (1 - bite) + bite * 0.4; ears.forEach((g, i) => { g.rotation.y = (i ? 1 : -1) * (0.35 + Math.sin(t * 2.4) * 0.22 - rage * 0.3); });
      trunk.forEach((g, i) => { g.rotation.x = i ? -0.1 - rage * 0.16 : -0.25 - rage * 0.75; g.rotation.z = Math.sin(t * 1.9 - i * 0.5) * 0.09 * (1 - rage); }); tail.rotation.z = Math.sin(t * 3) * 0.3; glowUp(shot, rage, t, 0.2);
    } };
  },
  // Volcano tortoise: its shell is a small volcano that erupts
  lava() {
    const root = new THREE.Group(), { put, move, group, bake } = kit(), rock = chunk('#4b3940'), dark = chunk('#2d2027'), skin = std('#8f3a26'), belly = std('#d98a4a'), hot = lit('#ff6a14', 1), hot2 = lit('#ffd23d', 1.1), claw = std('#f3dfbf', { roughness: 0.4 }), eye = std('#1c0d0a', { roughness: 0.25 });
    const body = group(root, 0, 0.42, -0.08); put(body, ball, belly, [0, 0, 0], [0.62, 0.2, 0.66]); put(body, new THREE.CylinderGeometry(0.62, 0.78, 0.26, 9), dark, [0, 0.15, 0]); put(body, new THREE.CylinderGeometry(0.25, 0.68, 0.86, 9), rock, [0, 0.66, 0]); put(body, new THREE.TorusGeometry(0.25, 0.075, 6, 9), dark, [0, 1.09, 0], [1, 1, 1], [H, 0, 0]);
    for (let k = 0; k < 9; k++) { const a = k * 0.698; put(body, tuft, k % 2 ? dark : rock, [Math.sin(a) * 0.66, 0.34, Math.cos(a) * 0.66], [0.12, 0.3, 0.12], [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7]); }
    // Lava running down the slope: thin tapered streaks
    for (const [a, l] of [[0.35, 0.8], [-0.45, 0.62], [1.7, 0.74], [2.9, 0.8], [-1.8, 0.7]]) { const g = group(body); g.rotation.y = a; put(g, new THREE.CylinderGeometry(0.05, 0.09, l, 6), hot, [0, 1.06 - l * 0.45, 0.28 + l * 0.225], [1, 1, 0.7], [-0.465, 0, 0]); put(g, ball, hot, [0, 1.06 - l * 0.9, 0.28 + l * 0.46], [0.1, 0.09, 0.07]); }
    const lake = move(body, tube, hot2, [0, 1.09, 0], [0.24, 0.04, 0.24]), legs = [];
    for (const s of [1, -1]) for (const z of [0.42, -0.46]) { const g = group(root, s * 0.52, 0.28, z); put(g, ball, skin, [s * 0.06, -0.06, 0.02], [0.2, 0.22, 0.24]); for (let k = -1; k < 2; k++) put(g, cone, claw, [s * 0.08 + k * 0.09, -0.21, 0.24], [0.04, 0.14, 0.04], [1.6, 0, 0]); legs.push(g); }
    const neck = group(body, 0, 0.12, 0.6); put(neck, ball, skin, [0, 0.03, 0.02], [0.2, 0.19, 0.28]); const head = group(neck, 0, 0.16, 0.28), jaw = group(head, 0, -0.08, 0.02); put(head, ball, skin, [0, 0.04, 0.04], [0.27, 0.23, 0.29]); put(head, tuft, claw, [0, -0.02, 0.35], [0.13, 0.2, 0.1], [H + 0.35, 0, 0]); put(jaw, ball, belly, [0, -0.03, 0.1], [0.19, 0.06, 0.21]);
    for (const s of [1, -1]) { put(head, ball, hot2, [s * 0.15, 0.11, 0.22], [0.075, 0.08, 0.06], [0, s * 0.5, 0]); put(head, ball, eye, [s * 0.16, 0.11, 0.268], [0.024, 0.058, 0.02]); put(head, slab, dark, [s * 0.15, 0.2, 0.22], [0.2, 0.07, 0.13], [0, 0, s * 0.42]); put(head, tuft, dark, [s * 0.2, 0.22, -0.08], [0.07, 0.24, 0.07], [-0.8, 0, s * -0.5]); }
    const tail = group(body, 0, 0, -0.68); put(tail, cone, skin, [0, 0, -0.14], [0.11, 0.4, 0.1], [-H, 0, 0]);
    const shot = move(body, ball, new THREE.MeshBasicMaterial({ color: '#ffb02e' }), [0, 1.22, 0]); shot.castShadow = false; const sparks = [0, 1, 2, 3].map(() => { const o = move(body, rough, hot2); o.castShadow = false; return o; }); bake();
    return { root, muzzle: [1.7, 0.05], pose: (t, rage, bite = 0) => {
      const sh = rage * Math.sin(t * 46) * 0.018; body.position.set(sh, 0.42 + Math.sin(t * 2) * 0.012, -0.08 + bite * 0.3); neck.position.z = 0.6 + bite * 0.24; neck.rotation.x = -0.12 - rage * 0.3 + bite * 0.3; head.rotation.x = 0.1 + Math.sin(t * 1.5) * 0.06; head.rotation.y = Math.sin(t * 0.9) * 0.15 * (1 - rage); jaw.rotation.x = rage * 0.45 + bite * 0.3;
      lake.scale.y = 0.04 + rage * 0.12; legs.forEach((g, i) => { g.rotation.x = Math.sin(t * 2 + i * 1.6) * 0.06; }); tail.rotation.y = Math.sin(t * 2.6) * 0.35; glowUp(shot, rage, t, 0.24);
      sparks.forEach((o, k) => { const u = (t * (0.7 + rage * 1.6) + k * 0.25) % 1, a = k * 1.7 + Math.floor(t * 0.7 + k * 0.25) * 2.1; o.position.set(Math.sin(a) * u * 0.4, 1.1 + u * 0.7 - u * u * 0.55, Math.cos(a) * u * 0.4); o.scale.setScalar(0.05 * (1 - u) + 0.001); });
    } };
  },
  // Giant scorpion: the stinger over its head drips venom, then fires it
  desert() {
    const root = new THREE.Group(), { put, move, group, bake } = kit(), shell = std('#c4762c', { roughness: 0.45 }), dark = std('#6b3417', { roughness: 0.5 }), gold = metal('#ffc62e', { emissive: '#7a4a00', emissiveIntensity: 0.3 }), blue = std('#2a63b8'), venom = lit('#8dff5a', 1.1), eye = lit('#eaffb0', 0.9);
    const body = group(root, 0, 0.44, 0); put(body, ball, dark, [0, -0.06, -0.1], [0.42, 0.18, 0.66]); for (let k = 0; k < 5; k++) put(body, ball, k % 2 ? dark : shell, [0, 0.05 - Math.abs(k - 2) * 0.012, 0.3 - k * 0.2], [0.43 - Math.abs(k - 1.5) * 0.045, 0.21, 0.19]);
    const head = group(body, 0, 0.05, 0.46); put(head, ball, shell, [0, 0, 0], [0.33, 0.2, 0.25]); put(head, slab, gold, [0, 0.17, 0.02], [0.2, 0.08, 0.26]); put(head, ball, blue, [0, 0.2, 0.12], [0.06, 0.05, 0.06]);
    for (const s of [1, -1]) { put(head, ball, eye, [s * 0.14, 0.12, 0.18], [0.07, 0.07, 0.055]); put(head, ball, std('#12200c'), [s * 0.14, 0.12, 0.228], [0.022, 0.05, 0.02]); put(head, slab, dark, [s * 0.14, 0.2, 0.18], [0.17, 0.05, 0.1], [0, 0, s * 0.4]); put(head, cone, dark, [s * 0.07, -0.08, 0.26], [0.045, 0.15, 0.04], [H + 0.5, 0, s * 0.3]); }
    // Six walking legs, each with a high knee
    const legs = []; for (const s of [1, -1]) for (let k = 0; k < 3; k++) { const g = group(body, s * 0.34, 0, 0.14 - k * 0.25); g.rotation.y = s * (k - 1) * 0.4; put(g, tube, shell, [s * 0.15, 0.09, 0], [0.045, 0.36, 0.045], [0, 0, s * -1.0]); put(g, ball, gold, [s * 0.3, 0.18, 0], [0.06, 0.06, 0.06]); put(g, cone, dark, [s * 0.4, -0.12, 0], [0.05, 0.64, 0.05], [0, 0, Math.PI + s * 0.33]); legs.push(g); }
    const arms = [1, -1].map(s => { const g = group(body, s * 0.28, 0, 0.5); put(g, tube, shell, [s * 0.14, 0.05, 0.1], [0.065, 0.36, 0.065], [H - 0.2, 0, s * -0.9]); put(g, ball, gold, [s * 0.27, 0.09, 0.2], [0.09, 0.09, 0.09]); const h = group(g, s * 0.28, 0.12, 0.28); put(h, ball, shell, [0, 0, 0.12], [0.18, 0.13, 0.22]); put(h, horn([[s * 0.09, 0, 0.24], [s * 0.15, 0.01, 0.42], [s * 0.03, 0.02, 0.6]], 0.085), dark); const pin = group(h, s * -0.08, 0, 0.24); put(pin, horn([[0, 0, 0], [s * -0.05, 0.01, 0.18], [s * 0.05, 0.02, 0.34]], 0.07), dark); return { g, pin, s }; });
    const tail = []; let at = group(body, 0, 0.06, -0.62); for (let i = 0; i < 7; i++) { const r = 0.17 - i * 0.012; put(at, ball, i % 2 ? dark : shell, [0, 0.1, 0], [r, 0.155, r]); if (i % 2) put(at, hoop, gold, [0, 0.02, 0], [r * 0.85, r * 0.85, 0.35], [H, 0, 0]); tail.push(at); at = group(at, 0, 0.215, 0); }
    put(at, ball, venom, [0, 0.08, 0], [0.16, 0.17, 0.16]); put(at, cone, dark, [0, 0.3, 0.02], [0.07, 0.3, 0.07], [0.15, 0, 0]);
    const shot = move(at, ball, new THREE.MeshBasicMaterial({ color: '#b6ff6a' }), [0, 0.46, 0.04]); shot.castShadow = false; bake();
    return { root, muzzle: [1.55, 0.75], pose: (t, rage, bite = 0) => {
      body.position.set(0, 0.44 + Math.sin(t * 2.4) * 0.015, bite * 0.34); head.rotation.x = bite * 0.2; legs.forEach((g, i) => { g.rotation.z = Math.sin(t * 5 + i * 2.1) * 0.06; });
      arms.forEach(({ g, pin, s }, i) => { g.rotation.y = s * (0.12 + Math.sin(t * 1.8 + i) * 0.1 + rage * 0.3 * (1 - bite)) - s * bite * 0.4; g.rotation.x = -0.15 - rage * 0.35; pin.rotation.y = s * -(0.12 + Math.max(0, Math.sin(t * 3.4 + i * 2)) * 0.3 + rage * 0.35) * (1 - bite); });
      tail.forEach((g, i) => { g.rotation.x = (i ? 0.33 : -0.5) + Math.sin(t * 2 - i * 0.4) * 0.03 - rage * (i ? 0.035 : 0.12) + bite * 0.07; g.rotation.z = Math.sin(t * 1.5 - i * 0.3) * 0.04 * (1 - rage); }); glowUp(shot, rage, t, 0.17);
    } };
  },
  // The seeing eye: floats on bat wings and stares before it fires
  shadow() {
    const root = new THREE.Group(), { put, move, group, bake } = kit(), shell = chunk('#4a2a7a', { roughness: 0.6 }), dark = std('#1c1030'), white = std('#f3e9ff', { roughness: 0.25 }), vein = std('#d0509a'), iris = lit('#b52dff', 0.9), rim = lit('#ffd23d', 0.8), ink = std('#0c0416', { roughness: 0.15 }), skin = std('#7a35b8', { side: THREE.DoubleSide });
    const body = group(root, 0, 1.2, 0), eye = group(body); put(eye, ball, white, [0, 0, 0], [0.56, 0.56, 0.56]); put(eye, ball, rim, [0, 0, 0.36], [0.31, 0.31, 0.23]); put(eye, ball, iris, [0, 0, 0.385], [0.265, 0.265, 0.225]); const pupil = move(eye, ball, ink, [0, 0, 0.45], [0.1, 0.2, 0.175]); put(eye, ball, white, [0.1, 0.13, 0.575], [0.05, 0.06, 0.03]);
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3; put(eye, tuft, vein, [Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0.33], [0.022, 0.26, 0.02], [Math.cos(a) * -0.9, 0, -a]); }
    // Heavy lids that open in anger, and a crown of spikes
    const lid = s => { const g = group(body), h = new THREE.SphereGeometry(0.61, 26, 10, 0, Math.PI * 2, 0, 1.12); put(g, h, shell, [0, 0, 0], [1, s, 1]); for (let k = -3; k < 4; k++) { const a = k * 0.36; put(g, cone, rim, [Math.sin(a) * 0.55, s * 0.27, Math.cos(a) * 0.55], [0.035, 0.14, 0.035], [s > 0 ? Math.PI : 0, 0, 0]); } return g; }, top = lid(1), low = lid(-1);
    put(body, ball, shell, [0, 0, -0.1], [0.6, 0.6, 0.55]); for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.42; put(body, tuft, dark, [Math.sin(a) * 0.6, Math.cos(a) * 0.6, -0.12], [0.09, 0.4 - Math.abs(k - 3) * 0.04, 0.09], [-0.2, 0, -a]); }
    const sh = new THREE.Shape(); sh.moveTo(0, 0.1); sh.lineTo(0.42, 0.52); sh.lineTo(0.98, 0.4); sh.quadraticCurveTo(0.78, 0.2, 0.82, -0.06); sh.quadraticCurveTo(0.58, 0.1, 0.5, -0.2); sh.quadraticCurveTo(0.3, 0.04, 0, -0.16); const wg = new THREE.ShapeGeometry(sh), wings = [1, -1].map(s => { const g = group(body, s * 0.5, 0.12, -0.18); move(g, wg, skin, [0, 0, 0], [s, 1, 1]); put(g, tube, dark, [s * 0.21, 0.31, 0], [0.035, 0.6, 0.035], [0, 0, s * -0.785]); put(g, tube, dark, [s * 0.7, 0.46, 0], [0.028, 0.58, 0.028], [0, 0, s * -1.78]); put(g, cone, rim, [s * 0.42, 0.6, 0], [0.035, 0.16, 0.035]); return g; });
    const tails = [-1, 0, 1].map(k => { const list = []; let at = group(body, k * 0.24, -0.5, -0.05); for (let i = 0; i < 4; i++) { put(at, ball, i % 2 ? dark : shell, [0, -0.06, 0], [0.1 - i * 0.018, 0.1, 0.1 - i * 0.018]); list.push(at); at = group(at, 0, -0.14, 0); } put(at, cone, rim, [0, -0.02, 0], [0.04, 0.12, 0.04], [Math.PI, 0, 0]); return list; });
    const shot = move(body, ball, new THREE.MeshBasicMaterial({ color: '#f0c8ff' }), [0, 0, 0.78]); shot.castShadow = false; bake();
    return { root, muzzle: [1.2, 0.85], pose: (t, rage, bite = 0) => {
      const f = Math.sin(t * (7 + rage * 6)); body.position.y = 1.22 - f * 0.04 + Math.sin(t * 1.6) * 0.06; body.position.z = bite * 0.4; wings.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * f * 0.45; g.rotation.y = (i ? -1 : 1) * 0.3; });
      const blink = Math.max(0, Math.sin(t * 1.3) - 0.96) * 25, k = 0.12 + rage * 0.5 - blink * 0.4 * (1 - rage); top.rotation.x = -k; low.rotation.x = k; eye.rotation.y = Math.sin(t * 0.9) * 0.35 * (1 - rage); eye.rotation.x = Math.sin(t * 1.3) * 0.12 * (1 - rage); pupil.scale.x = 0.1 - rage * 0.05; tails.forEach((l, n) => l.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.2 - i * 0.7 + n) * 0.22; g.rotation.x = 0.1; })); glowUp(shot, rage, t, 0.2);
    } };
  }
};

// Colours of what the beast shoots: core, glow, then the sparks it leaves
export const SHOTS = { valley: ['#ffe14a', '#ff5a1f', '#f2542b'], neon: ['#ffffff', '#23e0ff', '#ff3d92'], ice: ['#ffffff', '#a8e2ff', '#5fb4e6'], lava: ['#ffe14a', '#ff4a12', '#4a2a2a'], desert: ['#f2ffc0', '#6fe04a', '#2f9a3a'], maple: ['#fff0a0', '#ff8a1f', '#e8431f'], night: ['#ffffff', '#6fe8ff', '#7a5cf0'], snow: ['#ffffff', '#b8e8ff', '#7fb0dc'], shadow: ['#ffffff', '#c54dff', '#5a1fa8'] };

export const NINJA_KINDS = 3;
// The moods of an enemy, from calm to striking
const moods = o => [[0.3, 0, 0], [1.1, 0.6, 0], [1.9, 1, 1], [0, 0, 0]].map(a => () => o.pose(...a));
export function buildFoe(id, k) {
  if (!NINJAS[id]) { const D = buildDragon(BREEDS[k]); draw(D.root, moods(D)); return D; }
  const { breeds, dress } = NINJAS[id], c = breeds[k], D = buildNinja(c), J = D.joints, parts = kit(); J.SwordBack.visible = J.Shuriken.visible = false; if (id === 'neon') J.Head.getObjectByName('Head_eye').visible = false;
  const on = f => (j, ...a) => f(J[j] || j, ...a); D.pose = dress(D, c, { ...parts, add: on(parts.put), ...(CITY_NINJAS[id] && { move: on(parts.move) }) }); parts.bake(); D.root.name = 'Foe_' + id; draw(D.root, moods(D)); return D;
}
export function buildBeast(id) { const b = CITY_BEASTS[id] ? CITY_BEASTS[id](kit(), horn) : BEASTS[id] ? BEASTS[id]() : { ...buildDrake(), muzzle: [1.5, 0.75] }; b.root.name = 'Beast_' + id; draw(b.root, moods(b)); return b; }
