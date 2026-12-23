// The eight worlds of the guardians, and the sorcerer's own city after them: colours, the names of their enemies (models in foes.js), what stands on the river banks, and the boss ninja who rules each one.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildNinja } from './ninja.js';
import { draw } from './ink.js';
import { blade } from './gear.js';
import { buildWizard } from './mage.js';
import { BANKS, CITY_BOSSES } from './cities.js';

// The order here is the order of the journey. Players' progress is kept by place in this list, so a new world needs a step in MOVED (progress.js).
// look: the set enhancedGraphics.js builds for a world of river banks and gates; the others keep their own scenery
export const WORLDS = [
  { id: 'valley', name: 'נחל הבמבוק', boss: 'שוגון הבמבוק', foe: 'נינג׳ה דרקון', beast: 'דרקון האש', shot: 'כדור אש', fall: 'למים', look: 'forest', bolt: ['#d8f26a', '#6fbf4f'], water: '#2f9c94', deep: '#12463f', foam: '#f2fbd8', bank: '#5d9a4c', leaf: '#2f7d4c', fog: '#b4dcae', light: '#fffbe0', tones: ['#b9aea4', '#a39c98', '#c9b9a4', '#8f949c'], clay: '#d0633f', rock: '#847c7d' },
  { id: 'maple', name: 'יער השלכת', boss: 'מלך הטנגו', foe: 'נינג׳ה שועל', beast: 'צרעה ענקית', shot: 'עוקץ בוער', fall: 'למים', look: 'fire', bolt: ['#ffe14a', '#f2542b'], water: '#1f8f98', deep: '#174265', foam: '#ffe0b0', bank: '#b0602c', fog: '#f7b765', light: '#ffe6c0', tones: ['#a08074', '#8f7064', '#b59680', '#857078'], clay: '#c4482a', rock: '#7a5a52' },
  { id: 'neon', name: 'עיר הניאון', boss: 'רובו־נינג׳ה', foe: 'נינג׳ה רובוט', beast: 'פטרודקטיל מכני', shot: 'כדור פלזמה', fall: 'למים', bolt: ['#ffffff', '#23e0ff'], water: '#2536a0', deep: '#0c1038', foam: '#35e8ff', bank: '#343a5e', fog: '#4b349a', light: '#dcdcff', tones: ['#8c97b8', '#76809f', '#a3aeca', '#68718f'], clay: '#ff3d92', rock: '#4c5478', metal: 0.35 },
  { id: 'ice', name: 'עיר הקרח', boss: 'גולם הקרח', foe: 'נינג׳ה יטי', beast: 'ממותת הקרח', shot: 'כדור שלג', fall: 'למים הקפואים', bolt: ['#ffffff', '#7fd4ff'], water: '#2f97cc', deep: '#0f4675', foam: '#ffffff', bank: '#cfe3ef', fog: '#bfe1f3', light: '#ffffff', tones: ['#93c3dc', '#7fb3d0', '#a6d0e4', '#73a5c6'], clay: '#7a6be0', rock: '#8fb7d0' },
  { id: 'night', name: 'עיר הפנסים', boss: 'לורד העכבישים', foe: 'נינג׳ה עטלף', beast: 'פנס רפאים', shot: 'כדור רפאים', fall: 'למים', look: 'night', bolt: ['#ffffff', '#ff5a8a'], water: '#236798', deep: '#111648', foam: '#62edff', bank: '#28506e', fog: '#5560b8', light: '#cdd4ff', tones: ['#6c7cb4', '#5e6ea4', '#7f88c0', '#58649a'], clay: '#c0487a', rock: '#46528a' },
  { id: 'lava', name: 'עיר הלבה', boss: 'נינג׳ה המאגמה', foe: 'נינג׳ה שד', beast: 'צב הר געש', shot: 'כדור לבה', fall: 'ללבה', bolt: ['#ffe14a', '#ff4a12'], water: '#ff7414', deep: '#a81a08', foam: '#ffe884', bank: '#3a2a2c', fog: '#7a2a20', light: '#ffd9bd', tones: ['#5d5356', '#6b5f60', '#4e474d', '#776866'], clay: '#c93a1e', rock: '#33282b' },
  { id: 'desert', name: 'עיר הפירמידות', boss: 'המומיה', foe: 'נינג׳ה תן', beast: 'עקרב ענק', shot: 'כדור ארס', fall: 'למים', bolt: ['#eaffb0', '#58d67a'], water: '#1f9f98', deep: '#0b525c', foam: '#fff3cf', bank: '#e3b764', fog: '#f3cf8a', light: '#fff0cf', tones: ['#d6ae78', '#c49a64', '#e4c690', '#b48a5a'], clay: '#b8452a', rock: '#b98f55' },
  { id: 'snow', name: 'פסגת השלג', boss: 'הדוב הלבן', foe: 'נינג׳ה זאב', beast: 'ינשוף השלג', shot: 'כדור קרח', fall: 'למים הקפואים', look: 'snow', bolt: ['#ffffff', '#8fd0ff'], water: '#2f86bd', deep: '#143f69', foam: '#ffffff', bank: '#e6eef5', fog: '#bfe0f2', light: '#ffffff', tones: ['#8fa6c0', '#7f96b2', '#a6bacf', '#758caa'], clay: '#c0564a', rock: '#8798ae' },
  { id: 'shadow', name: 'עיר הצללים', boss: 'המכשף האפל', foe: 'נינג׳ה צל', beast: 'העין הרואה', shot: 'כדור קסם', fall: 'לתהום', bolt: ['#ffffff', '#c54dff'], water: '#4a1f8f', deep: '#120724', foam: '#d48bff', bank: '#2b1c40', fog: '#4a2378', light: '#dcc6ff', tones: ['#77698f', '#695c82', '#877a9e', '#5d5175'], clay: '#a32b6e', rock: '#3d2f55' }
];

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o }), lit = (color, k = 0.9) => std(color, { emissive: color, emissiveIntensity: k }), chunk = (color, o = {}) => std(color, { flatShading: true, ...o });
const cube = new THREE.BoxGeometry(1, 1, 1), tube = new THREE.CylinderGeometry(1, 1, 1, 10), ball = new THREE.SphereGeometry(1, 18, 12), cone = new THREE.ConeGeometry(1, 1, 12), pyr = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4), shard = new THREE.ConeGeometry(1, 1, 5), rough = new THREE.IcosahedronGeometry(1, 1), ringG = new THREE.TorusGeometry(1, 0.08, 8, 26);
const mesh = (g, m, x, y, z, sx = 1, sy = sx, sz = sx, r) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); if (r) o.rotation.set(...r); return o; };
const group = (...a) => { const g = new THREE.Group(); g.add(...a); return g; };

// Bank scenery: each world returns makers that are dealt out along both banks. i varies the shape.
export function scenery(id) {
  if (BANKS[id]) return BANKS[id]();
  if (id === 'neon') {
    const cols = ['#23e0ff', '#ff3d92', '#ffd23d'], glow = cols.map(c => lit(c, 1)), dark = std('#1d2142'), steel = std('#59628c', { metalness: 0.4 });
    const wall = cols.map((c, n) => { const k = document.createElement('canvas'); k.width = 64; k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 128); for (let r = 0; r < 12; r++) for (let q = 0; q < 5; q++) if ((r * 7 + q * 5 + n * 3) % 4) { x.fillStyle = (r + q + n) % 5 ? '#ffe9b0' : c; x.fillRect(5 + q * 12, 5 + r * 10, 7, 6); } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return std('#2a2f5c', { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.9 }); });
    const tower = i => { const h = 2.2 + i * 37 % 10 / 4.5, w = 1.25 + i * 13 % 5 / 10; return group(mesh(cube, wall[i % 3], 0, h / 2, 0, w, h, w), mesh(cube, dark, 0, h + 0.05, 0, w + 0.1, 0.12, w + 0.1), mesh(cube, glow[(i + 1) % 3], 0, h + 0.14, 0, w * 0.8, 0.07, w * 0.8), mesh(tube, steel, w * 0.25, h + 0.5, 0, 0.025, 0.8, 0.025), mesh(ball, glow[i % 3], w * 0.25, h + 0.92, 0, 0.06)); };
    const sign = i => group(mesh(tube, steel, 0, 0.9, 0, 0.05, 1.8, 0.05), mesh(cube, dark, 0, 1.75, 0, 0.75, 1.2, 0.14), ...[0, 1, 2, 3].map(k => mesh(cube, glow[(i + k) % 3], (k % 2 ? 0.08 : -0.08), 2.18 - k * 0.27, 0, 0.5 - k % 3 * 0.12, 0.1, 0.2)));
    const lamp = i => group(mesh(tube, steel, 0, 0.8, 0, 0.05, 1.6, 0.05), mesh(ringG, glow[i % 3], 0, 1.85, 0, 0.32), mesh(ball, glow[(i + 1) % 3], 0, 1.85, 0, 0.12));
    const gate = i => { const m = glow[i % 2]; return group(mesh(tube, m, 0, 1.1, -0.8, 0.08, 2.2, 0.08), mesh(tube, m, 0, 1.1, 0.8, 0.08, 2.2, 0.08), mesh(cube, m, 0, 1.75, 0, 0.1, 0.1, 2), mesh(cube, m, 0, 2.25, 0, 0.16, 0.12, 2.6)); };
    return [tower, sign, tower, lamp, tower, gate, tower, lamp];
  }
  if (id === 'ice') {
    const ice = chunk('#9fdcf7', { roughness: 0.15, emissive: '#2a7fb5', emissiveIntensity: 0.25 }), snow = std('#f4fafd'), pineM = std('#5f97a8'), wood = std('#6b5a55');
    const crystal = i => group(...[0, 1, 2, 3, 4].map(k => { const h = 0.9 + (i * 5 + k * 7) % 9 / 5, a = k * 2.4; return mesh(shard, ice, Math.sin(a) * 0.42 * (k ? 1 : 0), h / 2 - 0.05, Math.cos(a) * 0.42 * (k ? 1 : 0), 0.24, h, 0.24, [Math.cos(a) * 0.3 * (k ? 1 : 0), 0, -Math.sin(a) * 0.3 * (k ? 1 : 0)]); }));
    const pine = () => group(mesh(tube, wood, 0, 0.3, 0, 0.12, 0.6, 0.12), ...[0, 1, 2].flatMap(k => [mesh(cone, pineM, 0, 0.9 + k * 0.55, 0, 0.85 - k * 0.2, 0.9, 0.85 - k * 0.2), mesh(cone, snow, 0, 1.06 + k * 0.55, 0, 0.62 - k * 0.15, 0.66, 0.62 - k * 0.15)]));
    const igloo = () => group(mesh(ball, snow, 0, 0, 0, 0.95), mesh(ball, std('#bfe0f0'), 0, 0, 0, 0.965, 0.5, 0.965), mesh(tube, snow, 0, 0.1, 0.95, 0.42, 0.6, 0.42, [Math.PI / 2, 0, 0]), mesh(tube, std('#1c4a6b'), 0, 0.1, 1.24, 0.3, 0.05, 0.3, [Math.PI / 2, 0, 0]));
    const tower = i => { const h = 1.8 + i % 3 * 0.5; return group(mesh(tube, ice, 0, h / 2, 0, 0.5, h, 0.5), mesh(tube, snow, 0, h, 0, 0.62, 0.22, 0.62), mesh(shard, ice, 0, h + 0.62, 0, 0.55, 1.1, 0.55), mesh(ball, lit('#ffe9a8'), 0, h * 0.62, 0.45, 0.13, 0.2, 0.1)); };
    return [crystal, pine, igloo, pine, tower, crystal, pine, crystal];
  }
  if (id === 'lava') {
    const rock = chunk('#40323a'), rock2 = chunk('#2b2129'), hot = lit('#ff6a14', 1), hot2 = lit('#ffc23d', 1);
    const spire = i => group(...[0, 1, 2].map(k => { const h = 1.4 + (i * 3 + k * 5) % 7 / 4; return mesh(shard, k ? rock2 : rock, k * 0.45 - 0.4, h / 2, (k % 2) * 0.4, 0.42, h, 0.42, [0, k, (k - 1) * 0.12]); }), mesh(shard, hot, 0.1, 0.35, 0.45, 0.14, 0.8, 0.14, [0.3, 0, 0]));
    const volcano = () => group(mesh(new THREE.CylinderGeometry(0.42, 1.25, 1.6, 9), rock, 0, 0.8, 0), mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.12, 9), hot2, 0, 1.58, 0), ...[0.4, 2.4, 4.5].map(a => mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.55, 5), hot, Math.sin(a) * 0.86, 0.82, Math.cos(a) * 0.86, 1, 1, 1, [Math.cos(a) * -0.48, 0, Math.sin(a) * 0.48])));
    const gem = i => group(...[0, 1, 2, 3].map(k => mesh(shard, k % 2 ? hot : hot2, Math.sin(k * 2.1) * 0.3, 0.35, Math.cos(k * 2.1) * 0.3, 0.13, 0.7 + k * 0.17, 0.13, [Math.cos(k * 2.1) * 0.35, 0, -Math.sin(k * 2.1) * 0.35])));
    const forge = () => group(mesh(cube, rock2, 0, 0.7, 0, 1.3, 1.4, 1.3), mesh(pyr, rock, 0, 1.75, 0, 1.15, 0.75, 1.15), mesh(cube, hot2, 0, 0.5, 0.6, 0.5, 0.7, 0.14), mesh(cube, hot, 0.6, 0.8, 0, 0.14, 0.3, 0.6), mesh(cube, hot, -0.6, 0.8, 0, 0.14, 0.3, 0.6));
    return [spire, volcano, gem, spire, forge, spire, gem, volcano];
  }
  if (id === 'desert') {
    const sand = std('#dcae62', { flatShading: true }), gold = std('#ffc62e', { metalness: 0.3, roughness: 0.35, emissive: '#7a4a00', emissiveIntensity: 0.3 }), green = std('#4f9a52'), palm = std('#3f9a4a', { side: THREE.DoubleSide }), wood = std('#8a5f3a'), blue = std('#2a63b8');
    const pyramid = i => { const k = 1.1 + i % 3 * 0.25; return group(mesh(pyr, sand, 0, 0.85 * k, 0, 1.35 * k, 1.7 * k, 1.35 * k), mesh(pyr, gold, 0, 1.56 * k, 0, 0.27 * k, 0.34 * k, 0.27 * k)); };
    const palmT = i => { const g = group(...[0, 1, 2, 3].map(k => mesh(tube, wood, k * k * 0.035, 0.28 + k * 0.52, 0, 0.13 - k * 0.012, 0.56, 0.13 - k * 0.012, [0, 0, -k * 0.07]))); for (let k = 0; k < 7; k++) { const a = k * 0.9 + i; g.add(mesh(ball, palm, 0.33 + Math.cos(a) * 0.48, 2.16, Math.sin(a) * 0.48, 0.58, 0.045, 0.16, [0, -a, -0.38])); } g.add(mesh(ball, wood, 0.38, 2.05, 0.12, 0.1), mesh(ball, wood, 0.25, 2.03, -0.1, 0.1)); return g; };
    const cactus = () => group(mesh(new THREE.CapsuleGeometry(0.2, 1.1, 6, 12), green, 0, 0.7, 0), mesh(new THREE.CapsuleGeometry(0.12, 0.3, 5, 10), green, 0.36, 0.85, 0), mesh(tube, green, 0.2, 0.72, 0, 0.1, 0.3, 0.1, [0, 0, 1.57]), mesh(new THREE.CapsuleGeometry(0.11, 0.25, 5, 10), green, -0.34, 1.05, 0), mesh(tube, green, -0.2, 0.95, 0, 0.09, 0.3, 0.09, [0, 0, 1.57]), mesh(ball, std('#ff6f91'), 0, 1.48, 0, 0.1));
    const obelisk = () => group(mesh(cube, sand, 0, 0.1, 0, 0.8, 0.2, 0.8), mesh(new THREE.CylinderGeometry(0.2, 0.36, 2.2, 4), sand, 0, 1.25, 0, 1, 1, 1, [0, 0.785, 0]), mesh(pyr, gold, 0, 2.5, 0, 0.21, 0.34, 0.21), ...[0, 1, 2].map(k => mesh(cube, blue, 0, 0.75 + k * 0.45, 0, 0.5 - k * 0.07, 0.07, 0.5 - k * 0.07)));
    return [pyramid, palmT, cactus, palmT, obelisk, palmT, pyramid, cactus];
  }
  if (id === 'shadow') {
    const stone = chunk('#43345e'), dark = chunk('#2c2042'), roof = std('#6a2fb0', { flatShading: true }), glow = lit('#c54dff', 1), lamp = lit('#ffd23d', 1), bark = std('#2b1c33'), bone = std('#d9d4e8');
    // Crooked towers with lit windows
    const tower = i => { const h = 2 + i % 3 * 0.55, k = i % 2 ? 0.07 : -0.07, g = group(mesh(new THREE.CylinderGeometry(0.42, 0.56, h, 9), stone, 0, h / 2, 0), mesh(new THREE.CylinderGeometry(0.6, 0.46, 0.24, 9), dark, 0, h, 0), mesh(cone, roof, 0.05, h + 0.75, 0, 0.62, 1.3, 0.62, [0, 0, -0.08]), mesh(cone, roof, 0.18, h + 1.5, 0, 0.13, 0.5, 0.13, [0, 0, -0.5])); for (let n = 0; n < 4; n++) { const a = n * 1.57 + i; g.add(mesh(cube, lamp, Math.sin(a) * 0.45, h * 0.72, Math.cos(a) * 0.45, 0.13, 0.24, 0.13, [0, a, 0])); } g.rotation.z = k; return group(g); };
    const tree = i => { const g = group(mesh(new THREE.CylinderGeometry(0.08, 0.2, 1.5, 7), bark, 0, 0.75, 0, 1, 1, 1, [0, 0, 0.1])); for (let n = 0; n < 6; n++) { const a = n * 1.05 + i, y = 1.05 + n % 3 * 0.25; g.add(mesh(cone, bark, Math.sin(a) * 0.36, y + 0.32, Math.cos(a) * 0.36, 0.06, 0.95, 0.06, [Math.cos(a) * 0.85, 0, -Math.sin(a) * 0.85])); } g.add(mesh(ball, glow, 0.42, 0.95, 0.25, 0.09)); return g; };
    const crystal = i => group(...[0, 1, 2, 3].map(n => { const a = n * 2.2 + i, h = 0.7 + (i + n * 3) % 4 * 0.25; return mesh(shard, n % 2 ? glow : roof, Math.sin(a) * 0.3 * !!n, h / 2, Math.cos(a) * 0.3 * !!n, 0.17, h, 0.17, [Math.cos(a) * 0.35 * !!n, 0, -Math.sin(a) * 0.35 * !!n]); }));
    const cauldron = () => group(mesh(ball, dark, 0, 0.5, 0, 0.55, 0.48, 0.55), mesh(ringG, std('#57456f'), 0, 0.78, 0, 0.46, 0.46, 1, [1.57, 0, 0]), mesh(tube, lit('#8dff5a', 0.9), 0, 0.76, 0, 0.43, 0.06, 0.43), mesh(ball, lit('#8dff5a', 0.9), 0.15, 0.9, 0.1, 0.11), mesh(ball, lit('#8dff5a', 0.9), -0.16, 0.86, -0.08, 0.08), ...[0, 2.1, 4.2].map(a => mesh(cone, dark, Math.sin(a) * 0.35, 0.1, Math.cos(a) * 0.35, 0.09, 0.3, 0.09, [Math.PI, 0, 0])));
    const skull = () => group(mesh(cube, stone, 0, 0.45, 0, 0.55, 0.9, 0.55), mesh(cube, dark, 0, 0.94, 0, 0.72, 0.13, 0.72), mesh(ball, bone, 0, 1.28, 0, 0.32, 0.3, 0.32), mesh(cube, bone, 0, 1.05, 0.1, 0.3, 0.14, 0.26), ...[1, -1].flatMap(s => [mesh(ball, bark, s * 0.13, 1.3, 0.26, 0.09), mesh(ball, glow, s * 0.13, 1.3, 0.31, 0.045)]));
    return [tower, tree, crystal, tower, skull, tree, tower, cauldron];
  }
  return null;
}

// Bosses: the ninja's body and animations under heavy costume, about half again as tall
const LOOKS = {
  valley: { suit: '#3f6a35', dark: '#22301d', accent: '#d9b23c', skin: '#2a1d14', wrap: '#cdbb7e', white: '#ffe14a', arm: 'axe' },
  neon: { suit: '#6c7694', dark: '#252a45', accent: '#ff3d92', skin: '#10142c', wrap: '#4a5272', white: '#35e8ff', arm: 'bolt' },
  ice: { suit: '#86c9e8', dark: '#3d86b3', accent: '#e8f8ff', skin: '#1b4a73', wrap: '#bfe6f7', white: '#ffffff', arm: null },
  lava: { suit: '#3b2a30', dark: '#1f161b', accent: '#ff5a14', skin: '#ff8a1f', wrap: '#4d383d', white: '#fff2a8', arm: 'flame' },
  ...Object.fromEntries(Object.entries(CITY_BOSSES).map(([k, b]) => [k, b.look])),
  desert: { suit: '#d9c79c', dark: '#8f7a50', accent: '#2a63b8', skin: '#3b2f22', wrap: '#efe2bd', white: '#8dff9a', arm: 'scythe' }
};
export function buildBoss(id) {
  const mage = id === 'shadow', c = LOOKS[id] || {}, D = mage ? buildWizard() : buildNinja(c), J = D.joints, M = D.materials, tick = [];
  if (!mage) {
  M.skin.color.set(c.skin); M.wrap.color.set(c.wrap); M.white.color.set(c.white); M.white.emissive.set(c.white); M.white.emissiveIntensity = 0.7;
  for (const j of ['SwordBack', 'Sheath']) J[j].visible = false;
  }
  J.SwordHand.children.forEach(o => o.visible = false); J.Shuriken.children.forEach(o => o.visible = false);
  const put = (j, ...a) => { const o = mesh(...a); o.castShadow = true; J[j].add(o); return o; };
  if (c.arm) { const w = blade(c.arm); w.position.set(0, -0.04, 0); w.scale.setScalar(1.12); J.HandR.add(w); }
  if (CITY_BOSSES[id]) { const add = (j, g, m, p, s = [1, 1, 1], r = [0, 0, 0]) => { const o = mesh(g, m, ...p, ...s, r); (J[j] || j).add(o); return o; }; tick.push(CITY_BOSSES[id].dress(J, M, { add, move: add })); }
  if (id === 'valley') {
    const straw = std('#d8b765', { flatShading: true }), cane = std('#7fae45'), knot = std('#4f7a2c'), leaf = std('#5aa03c', { side: THREE.DoubleSide });
    put('Head', new THREE.ConeGeometry(0.92, 0.5, 18), straw, 0, 0.88, -0.02, 1, 1, 1, [0.08, 0, 0]); put('Head', ringG, std('#a07c36'), 0, 0.65, -0.04, 0.88, 0.88, 0.7, [1.65, 0, 0]);
    for (const [S, s] of [['L', 1], ['R', -1]]) for (let k = 0; k < 4; k++) { put('Arm' + S, tube, cane, s * (0.1 + k * 0.012), 0.12 - k * 0.075, 0, 0.055, 0.42, 0.055, [Math.PI / 2, 0, 0]); put('Arm' + S, tube, knot, s * (0.1 + k * 0.012), 0.12 - k * 0.075, 0.08, 0.062, 0.03, 0.062, [Math.PI / 2, 0, 0]); }
    for (let k = 0; k < 5; k++) put('Chest', tube, cane, -0.18 + k * 0.09, 0.16, 0.23, 0.044, 0.3, 0.044);
    for (let k = 0; k < 9; k++) put('Chest', ball, leaf, Math.sin((k - 4) * 0.42) * 0.36, 0.14 - (k % 2) * 0.16, -0.3 - Math.cos((k - 4) * 0.42) * 0.05, 0.1, 0.32, 0.03, [0.15, 0, (k - 4) * 0.12]);
  }
  if (id === 'neon') {
    const steel = std('#aab4d0', { metalness: 0.45, roughness: 0.35 }), dark = std('#1c2040', { metalness: 0.3, roughness: 0.4 }), cyan = lit('#35e8ff', 1.1), pink = lit('#ff3d92', 1); M.accent.emissive.set('#ff3d92'); M.accent.emissiveIntensity = 0.5; for (const k of ['suit', 'dark']) { M[k].metalness = 0.35; M[k].roughness = 0.4; }
    put('Head', new RoundedBoxGeometry(1.04, 0.9, 1, 4, 0.16), steel, 0, 0.42, -0.02); put('Head', new RoundedBoxGeometry(0.9, 0.32, 0.12, 3, 0.05), dark, 0, 0.47, 0.47);
    const eye = put('Head', new RoundedBoxGeometry(0.24, 0.1, 0.06, 2, 0.02), cyan, 0, 0.47, 0.535); tick.push(t => { eye.position.x = Math.sin(t * 3) * 0.26; });
    for (let k = 0; k < 4; k++) put('Head', cube, dark, -0.18 + k * 0.12, 0.17, 0.48, 0.05, 0.16, 0.05);
    for (const s of [1, -1]) { put('Head', tube, dark, s * 0.55, 0.45, 0, 0.15, 0.1, 0.15, [0, 0, 1.57]); put('Head', tube, steel, s * 0.57, 0.78, 0, 0.022, 0.55, 0.022, [0, 0, s * -0.15]); put('Head', ball, pink, s * 0.61, 1.06, 0, 0.055); }
    put('Chest', new RoundedBoxGeometry(0.62, 0.42, 0.5, 3, 0.07), steel, 0, 0.2, 0); const core = put('Chest', tube, cyan, 0, 0.21, 0.26, 0.11, 0.04, 0.11, [1.57, 0, 0]); tick.push(t => core.scale.setScalar(1).set(0.11 + Math.sin(t * 6) * 0.012, 0.04, 0.11 + Math.sin(t * 6) * 0.012));
    for (const [S, s] of [['L', 1], ['R', -1]]) { put('Arm' + S, new RoundedBoxGeometry(0.3, 0.26, 0.36, 3, 0.05), steel, s * 0.07, 0.03, 0); put('Arm' + S, cube, pink, s * 0.07, 0.17, 0, 0.2, 0.025, 0.26); put('Fore' + S, new RoundedBoxGeometry(0.22, 0.24, 0.22, 3, 0.04), steel, 0, -0.14, 0); put('Fore' + S, ringG, cyan, 0, -0.26, 0, 0.12, 0.12, 0.2, [1.57, 0, 0]); put('Shin' + S, new RoundedBoxGeometry(0.25, 0.26, 0.26, 3, 0.04), steel, 0, -0.17, 0); put('Chest', tube, dark, s * 0.17, 0.2, -0.33, 0.1, 0.4, 0.1); const f = put('Chest', cone, pink, s * 0.17, -0.1, -0.33, 0.08, 0.22, 0.08, [Math.PI, 0, 0]); tick.push(t => { f.scale.y = 0.2 + Math.abs(Math.sin(t * 17 + s)) * 0.14; }); }
  }
  if (id === 'ice') {
    const ice = chunk('#a4def7', { roughness: 0.15, emissive: '#1f74ad', emissiveIntensity: 0.22 }), pale = chunk('#e6f7ff', { roughness: 0.2 }), core = lit('#4fd0ff', 1);
    J.Scarf1.visible = false; put('Head', rough, ice, 0, 0.56, -0.13, 0.55, 0.46, 0.5); put('Head', rough, pale, 0, 0.13, 0.12, 0.4, 0.22, 0.42);
    for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.45; put('Head', shard, k % 2 ? pale : ice, Math.sin(a) * 0.42, 0.98 + Math.cos(a) * 0.12, -0.12, 0.1, 0.5 - Math.abs(k - 3) * 0.06, 0.1, [-0.15, 0, -a * 0.6]); }
    put('Chest', rough, ice, 0, 0.22, -0.02, 0.44, 0.36, 0.36); put('Chest', new THREE.OctahedronGeometry(0.12), core, 0, 0.22, 0.33); put('Hips', rough, pale, 0, 0, 0, 0.34, 0.2, 0.3);
    for (const [S, s] of [['L', 1], ['R', -1]]) { put('Arm' + S, rough, pale, s * 0.08, 0.05, 0, 0.27, 0.25, 0.27); for (let k = 0; k < 3; k++) put('Arm' + S, shard, ice, s * (0.06 + k * 0.08), 0.32 - k * 0.07, -0.05, 0.075, 0.4, 0.075, [0, 0, s * (-0.15 - k * 0.4)]); put('Fore' + S, rough, ice, 0, -0.12, 0, 0.18, 0.2, 0.18); put('Hand' + S, rough, ice, 0, -0.06, 0.02, 0.25, 0.23, 0.25); put('Shin' + S, rough, ice, 0, -0.17, 0, 0.2, 0.22, 0.2); }
    for (let k = 0; k < 4; k++) put('Chest', shard, ice, (k - 1.5) * 0.17, 0.3, -0.42, 0.09, 0.55, 0.09, [-1.05, 0, (1.5 - k) * 0.25]);
  }
  if (id === 'lava') {
    const rock = chunk('#3a2a30'), hot = lit('#ff6a14', 1.1), hot2 = lit('#ffd23d', 1.1); M.accent.emissive.set('#ff4a0a'); M.accent.emissiveIntensity = 0.7; M.skin.emissive.set('#ff6a14'); M.skin.emissiveIntensity = 0.6;
    const hair = []; for (let k = 0; k < 9; k++) { const a = k * 0.7; hair.push(put('Head', cone, k % 3 ? hot : hot2, Math.sin(a) * (k ? 0.22 : 0), 1, Math.cos(a) * (k ? 0.22 : 0) - 0.06, 0.13, 0.5, 0.13, [Math.cos(a) * 0.2 - 0.15, 0, -Math.sin(a) * 0.25])); } tick.push(t => hair.forEach((h, k) => { const y = 0.5 + Math.sin(t * 11 + k * 1.9) * 0.14 + (k ? 0 : 0.25); h.scale.y = y; h.position.y = 0.78 + y / 2; }));
    for (const s of [1, -1]) put('Head', shard, rock, s * 0.42, 0.85, -0.05, 0.11, 0.5, 0.11, [0, 0, s * -0.55]);
    for (let k = 0; k < 6; k++) put('Chest', rough, rock, (k % 3 - 1) * 0.18, 0.1 + (k > 2) * 0.2, 0.14, 0.12, 0.11, 0.12, [k, k, 0]); put('Chest', ball, hot, 0, 0.2, 0.08, 0.27, 0.24, 0.18);
    for (const [S, s] of [['L', 1], ['R', -1]]) { put('Arm' + S, rough, rock, s * 0.08, 0.04, 0, 0.23, 0.2, 0.23); put('Arm' + S, shard, hot, s * 0.13, 0.27, 0, 0.08, 0.3, 0.08, [0, 0, s * -0.4]); put('Fore' + S, ringG, hot, 0, -0.1, 0, 0.115, 0.115, 0.3, [1.57, 0, 0]); put('Fore' + S, ringG, hot2, 0, -0.2, 0, 0.1, 0.1, 0.25, [1.57, 0, 0]); put('Shin' + S, rough, rock, 0, -0.17, 0, 0.17, 0.2, 0.17); put('Shin' + S, ringG, hot, 0, -0.05, 0, 0.15, 0.15, 0.3, [1.57, 0, 0]); }
  }
  if (id === 'desert') {
    const cloth = std('#efe2bd'), blue = std('#2a63b8'), gold = std('#ffc62e', { metalness: 0.35, roughness: 0.3, emissive: '#7a4a00', emissiveIntensity: 0.35 });
    for (let k = 0; k < 7; k++) put('Head', new THREE.SphereGeometry(0.53, 30, 4, 0, Math.PI * 2, 0.12 + k * 0.17, 0.17), k % 2 ? blue : gold, 0, 0.42, -0.06, 1.04, 1, 1);
    for (const s of [1, -1]) for (let k = 0; k < 6; k++) put('Head', cube, k % 2 ? blue : gold, s * (0.5 - k * 0.012), 0.33 - k * 0.1, -0.02 + k * 0.03, 0.12, 0.1, 0.42 - k * 0.03, [0, 0, s * 0.06]);
    put('Head', cone, gold, 0, 0.76, 0.5, 0.06, 0.3, 0.06, [0.25, 0, 0]); put('Head', ball, gold, 0, 0.9, 0.55, 0.07); for (let k = 0; k < 3; k++) put('Head', cube, gold, 0, 0.0 - k * 0.09, 0.46 + k * 0.02, 0.11 - k * 0.01, 0.08, 0.09);
    for (let k = 0; k < 6; k++) { put('Chest', ringG, cloth, 0, -0.04 + k * 0.075, 0, 0.255 + (k > 2 ? 0.02 : 0), 0.21, 0.42, [1.57 + (k % 2 ? 0.12 : -0.12), 0.05, 0]); }
    put('Chest', ringG, gold, 0, 0.4, 0.02, 0.27, 0.25, 0.75, [1.62, 0, 0]);
    for (const [S, s] of [['L', 1], ['R', -1]]) { for (let k = 0; k < 3; k++) { put('Arm' + S, ringG, cloth, 0, -0.06 - k * 0.075, 0, 0.1, 0.1, 0.3, [1.57 + (k % 2 ? 0.25 : -0.25), 0, 0]); put('Leg' + S, ringG, cloth, 0, -0.1 - k * 0.09, 0, 0.15, 0.15, 0.35, [1.57 + (k % 2 ? 0.2 : -0.2), 0, 0]); } put('Arm' + S, ball, gold, s * 0.04, 0.05, 0, 0.17, 0.1, 0.18); const b = put('Fore' + S, cube, cloth, s * 0.06, -0.32, -0.06, 0.07, 0.34, 0.015); tick.push(t => { b.rotation.x = 0.3 + Math.sin(t * 3 + s) * 0.35; }); }
  }
  if (mage) tick.push(t => { D.wave(t); D.hold(); });
  // Little stars circle the head while the boss is worn out
  const daze = new THREE.Group(), st = lit('#ffe14a', 1); daze.position.y = mage ? 0.85 : 1.35; if (mage) daze.scale.setScalar(1.6); for (let k = 0; k < 4; k++) daze.add(mesh(new THREE.OctahedronGeometry(0.1), st, Math.sin(k * 1.57) * 0.6, 0, Math.cos(k * 1.57) * 0.6)); J.Head.add(daze);
  const m = new THREE.AnimationMixer(D.root), clip = n => m.clipAction(D.clips.find(k => k.name === n)), rest = clip('Idle'), hit = clip('Attack'), cast = clip('Throw');
  for (const a of [hit, cast]) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } hit.timeScale = 1.5; cast.timeScale = 1.5; rest.play(); m.addEventListener('finished', () => { hit.stop(); cast.stop(); rest.reset().play(); });
  const play = a => { rest.stop(); hit.stop(); cast.stop(); a.reset().play(); a.time = 0.1; };
  D.root.name = 'Boss_' + id; D.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const pose = (t, tired) => { tick.forEach(f => f(t)); daze.visible = tired; daze.rotation.y = t * 4; };
  draw(D.root, [() => { D.mood?.('laugh'); pose(0.4, true); }, () => { D.mood?.('grin'); pose(1.3, false); }]);
  return { root: D.root, clips: D.clips, joints: D.joints, m, swing: () => play(hit), cast: () => play(cast), pose, mood: D.mood };
}
