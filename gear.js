// Shop catalogue and the 3D parts for every outfit, blade and throwing weapon.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { growDragon } from './dragon.js';

// Suit colours: suit = limbs, body = torso, hood = head. A suit without colours follows the chosen clan.
export const SUITS = [
  { id: 'classic', name: 'קלאסית', price: 0, power: { id: 'dash', name: 'זינוק צל', note: 'קופץ לבד לאבן הבאה', cd: 8 }, note: 'משתנה לפי צבע השבט' },
  { id: 'samurai', name: 'סמוראי', price: 60, power: { id: 'storm', name: 'סערת להבים', note: 'מנצח את כל הדרקונים באזור', cd: 10 }, note: 'קסדה, כתפיות ודגל קרב', suit: '#7d1a1f', dark: '#241a1c', accent: '#e2ab35', wrap: '#2c2224' },
  { id: 'panda', name: 'פנדה', price: 90, power: { id: 'bubble', name: 'בועת הצלה', note: 'מצילה אותך מהנפילה הבאה', cd: 12 }, note: 'אוזניים, זנב והרבה חמידות', suit: '#24242a', body: '#f4f2ec', hood: '#f4f2ec', dark: '#1a1a1f', accent: '#58ad46', wrap: '#24242a', skin: '#2a2a30' },
  { id: 'shadow', name: 'צללים', price: 130, power: { id: 'slow', name: 'זמן איטי', note: 'האבנים והדרקונים מאטים ל־7 שניות', cd: 9 }, note: 'גלימה קרועה ועיניים זוהרות', suit: '#2b1c4d', dark: '#130c26', accent: '#1fd6e8', wrap: '#4a3a78', skin: '#1a1033', white: '#8ffaff', glow: '#0fb7d0' },
  { id: 'dragon', name: 'דרקון', price: 200, power: { id: 'soar', name: 'תעופה', note: 'עף שלוש שורות קדימה ואוסף מטבעות בדרך', cd: 10 }, note: 'קרניים, כנפיים וזנב', suit: '#1f6e58', dark: '#0f3430', accent: '#f0a52b', wrap: '#e9d98f' },
  { id: 'gold', name: 'מלך הזהב', price: 320, power: { id: 'midas', name: 'מגע הזהב', note: 'כל האבנים שלפניך מתמלאות מטבעות', cd: 11 }, note: 'כתר, גלימה מלכותית וזהב טהור', suit: '#f2b51f', dark: '#8a4a10', accent: '#c21f3a', wrap: '#fff0c4', shine: true }
];
export const SWORDS = [
  { id: 'katana', name: 'קטאנה', price: 0, note: 'החרב הנאמנה שלך', trail: '#ffffff' },
  { id: 'flame', name: 'להב אש', price: 50, note: 'עוד מטבע על כל דרקון', trail: '#ff9a2e', coins: 1 },
  { id: 'axe', name: 'גרזן כפול', price: 80, note: 'עוד 2 נקודות לכל מכה', trail: '#d9e6f2', pts: 2 },
  { id: 'scythe', name: 'חרמש', price: 130, note: 'יותר זמן להגיב לפני האש', trail: '#c08bff', time: 0.4 },
  { id: 'bolt', name: 'להב ברק', price: 220, note: 'כל מכה מחזירה 2 כוכבים', trail: '#7ff0ff', ammo: 1 }
];
export const STARS = [
  { id: 'star', name: 'שוריקן', price: 0, note: 'כוכב הנינג׳ה המקורי', spin: 1 },
  { id: 'kunai', name: 'קונאי', price: 40, note: 'מתחילים כל משחק עם כוכב נוסף', extra: 1 },
  { id: 'boomerang', name: 'בומרנג', price: 100, note: 'כל זריקה שנייה חוזרת אליך', spin: 1, back: 1 },
  { id: 'fireball', name: 'כדור אש', price: 170, note: 'עוד 2 נקודות לכל פגיעה', spin: 1, pts: 2, fire: 1 }
];

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const glow = (color, k = 0.9) => mat(color, { emissive: color, emissiveIntensity: k });
const mesh = (g, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = true; return o; };
const cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
const flat = (pts, depth = 0.02) => { const s = new THREE.Shape(); pts.forEach((p, i) => p.length > 2 ? s.quadraticCurveTo(...p) : s[i ? 'lineTo' : 'moveTo'](...p)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 10 }); };
const H = Math.PI / 2;

// Blades point along +Z with the grip around the origin
export function blade(id) {
  const g = new THREE.Group(), add = (...a) => g.add(mesh(...a)), gold = mat('#d9a441', { metalness: 0.4, roughness: 0.4 }), steel = mat('#d5dce4', { metalness: 0.55, roughness: 0.3 });
  const grip = (a, b, m) => add(cyl(0.032, 0.035, b - a), m, [0, 0, (a + b) / 2], [H, 0, 0]);
  const out = (pts, m, z, w = 0.02) => add(flat(pts, w), m, [w / 2, 0, z], [0, -H, 0]);
  if (id === 'flame') {
    grip(-0.2, 0.1, mat('#3a1512')); add(cyl(0.09, 0.09, 0.03), gold, [0, 0, 0.11], [H, 0, 0]); add(new THREE.SphereGeometry(0.045, 12, 8), glow('#ff5a1f'), [0, 0, -0.22]);
    out([[0, -0.06], [0.2, -0.15, 0.36, -0.05], [0.52, 0.02, 0.62, -0.09], [0.74, 0.02, 1.08, 0.04], [0.82, 0.1, 0.7, 0.07], [0.6, 0.17, 0.46, 0.08], [0.26, 0.17, 0, 0.06]], glow('#ff6a1f', 0.75), 0.12, 0.02);
    out([[0, -0.025], [0.3, -0.05, 0.45, 0], [0.6, 0.02, 0.82, 0.03], [0.5, 0.07, 0, 0.025]], glow('#ffd83d', 1), 0.12, 0.036);
  } else if (id === 'axe') {
    grip(-0.3, 0.78, mat('#6b4028')); add(cyl(0.05, 0.05, 0.05), gold, [0, 0, -0.31], [H, 0, 0]); add(cyl(0.055, 0.055, 0.22), gold, [0, 0, 0.58], [H, 0, 0]); add(new THREE.ConeGeometry(0.05, 0.16, 12), steel, [0, 0, 0.86], [H, 0, 0]);
    for (const s of [1, -1]) out([[-0.05, s * 0.04], [-0.1, s * 0.2, -0.24, s * 0.3], [0, s * 0.42, 0.24, s * 0.3], [0.1, s * 0.2, 0.05, s * 0.04]], steel, 0.58, 0.03);
  } else if (id === 'scythe') {
    grip(-0.38, 0.95, mat('#2a2036')); for (const z of [-0.3, 0.2, 0.7]) add(cyl(0.043, 0.043, 0.05), mat('#8c5bd6'), [0, 0, z], [H, 0, 0]);
    out([[-0.05, 0.05], [0.14, -0.1, 0.1, -0.35], [0.05, -0.62, -0.2, -0.8], [0, -0.45, -0.03, -0.28], [-0.06, -0.12, -0.12, 0.02]], mat('#d9c9f5', { metalness: 0.4, roughness: 0.3, emissive: '#6a35c9', emissiveIntensity: 0.35 }), 0.93, 0.024);
  } else if (id === 'bolt') {
    grip(-0.2, 0.1, mat('#17324d')); add(cyl(0.1, 0.07, 0.04, 6), mat('#e9f4ff', { metalness: 0.4 }), [0, 0, 0.11], [H, 0, 0]); add(new THREE.OctahedronGeometry(0.055), glow('#38d8ff'), [0, 0, -0.23]);
    out([[0, -0.05], [0.36, -0.12], [0.32, -0.02], [0.68, -0.1], [0.63, 0], [1.12, 0.03], [0.58, 0.12], [0.62, 0.04], [0.26, 0.12], [0.3, 0.02], [0, 0.05]], glow('#3fd9ff', 0.8), 0.12, 0.022);
    out([[0.05, -0.015], [0.4, -0.05], [0.38, 0], [0.8, 0.01], [0.4, 0.04], [0.05, 0.02]], glow('#ffffff', 0.9), 0.12, 0.036);
  }
  return g;
}
function thrower(id, base) {
  const g = new THREE.Group(), add = (...a) => g.add(mesh(...a));
  if (id === 'star') add(base.geometry, base.material);
  if (id === 'kunai') { const m = mat('#4d5765', { metalness: 0.45, roughness: 0.35 }); add(new THREE.ConeGeometry(0.085, 0.3, 4), m, [0, 0, 0.15], [H, 0, 0], [1, 1, 0.45]); add(new THREE.ConeGeometry(0.085, 0.09, 4), m, [0, 0, -0.045], [-H, 0, 0], [1, 1, 0.45]); add(cyl(0.022, 0.022, 0.18), mat('#e5342b'), [0, 0, -0.16], [H, 0, 0]); add(new THREE.TorusGeometry(0.045, 0.014, 8, 18), m, [0, 0, -0.29], [H, 0, 0]); }
  if (id === 'boomerang') { add(flat([[0, 0.12], [0.1, 0.1, 0.34, -0.16], [0.36, -0.24, 0.26, -0.2], [0.08, -0.02, 0, -0.01], [-0.08, -0.02, -0.26, -0.2], [-0.36, -0.24, -0.34, -0.16], [-0.1, 0.1, 0, 0.12]], 0.03), mat('#e08a2c'), [0, 0, 0], [H, 0, 0]); for (const s of [1, -1]) add(new RoundedBoxGeometry(0.05, 0.05, 0.13, 2, 0.01), mat('#c22b2b'), [s * 0.23, -0.015, -0.1], [0, s * 0.8, 0]); }
  if (id === 'fireball') { add(new THREE.SphereGeometry(0.11, 18, 12), glow('#ffe14a', 1)); add(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: '#ff6a1f', transparent: true, opacity: 0.6, depthWrite: false })); }
  return g;
}

export function wardrobe(ninja) {
  const J = ninja.joints, M = ninja.materials, body = M.suit.clone(), hood = M.suit.clone(), base = {};
  for (const k in M) base[k] = M[k].color.clone();
  J.Chest.getObjectByName('Chest_suit').material = J.Hips.getObjectByName('Hips_suit').material = body; J.Head.getObjectByName('Head_suit').material = hood;
  const extras = {}, live = {};
  const cape = (put, color, trim, torn) => {
    const s = new THREE.Shape(); s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.quadraticCurveTo(0.34, -0.5, 0.4, -0.86);
    if (torn) for (const [x, y] of [[0.28, -0.74], [0.2, -0.94], [0.08, -0.78], [-0.02, -0.98], [-0.14, -0.78], [-0.24, -0.92], [-0.3, -0.74], [-0.4, -0.88]]) s.lineTo(x, y); else s.quadraticCurveTo(0, -0.98, -0.4, -0.86);
    s.quadraticCurveTo(-0.34, -0.5, -0.24, 0);
    const pivot = new THREE.Group(); pivot.position.set(0, 0.4, -0.25); pivot.add(mesh(new THREE.ShapeGeometry(s, 10), mat(color, { side: THREE.DoubleSide, roughness: 0.85 })));
    if (trim) for (let i = 0; i < 9; i++) pivot.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(trim), [-0.38 + i * 0.095, -0.88 - Math.sin(i / 8 * Math.PI) * 0.06, 0]));
    put('Chest', pivot); return t => { pivot.rotation.x = 0.2 + Math.sin(t * 2.6) * 0.07; pivot.rotation.z = Math.sin(t * 1.7) * 0.03; };
  };
  const make = {
    samurai(put) {
      const red = mat('#8f1d22', { side: THREE.DoubleSide }), gold = mat('#e2ab35', { metalness: 0.35, roughness: 0.4 }), dark = mat('#241a1c', { side: THREE.DoubleSide });
      for (let i = 0; i < 3; i++) put('Head', mesh(new THREE.CylinderGeometry(0.5 + i * 0.05, 0.57 + i * 0.05, 0.13, 30, 1, true, Math.PI - 1.85, 3.7), i % 2 ? dark : red, [0, 0.36 - i * 0.1, 0]));
      const crest = mesh(new THREE.TorusGeometry(0.36, 0.036, 8, 24, Math.PI), gold, [0, 1.02, 0.36], [0.15, 0, Math.PI]); put('Head', crest); put('Head', mesh(new THREE.SphereGeometry(0.075, 14, 10), gold, [0, 0.68, 0.47], undefined, [1, 1, 0.5])); put('Head', mesh(cyl(0.05, 0.08, 0.07), gold, [0, 0.9, 0]));
      for (const [S, s] of [['L', 1], ['R', -1]]) for (let i = 0; i < 3; i++) put('Arm' + S, mesh(new RoundedBoxGeometry(0.05, 0.11, 0.3, 2, 0.015), i % 2 ? dark : red, [s * (0.13 + i * 0.022), 0.02 - i * 0.09, 0], [0, 0, s * 0.18]));
      put('Chest', mesh(cyl(0.018, 0.018, 1.5), dark, [-0.1, 0.75, -0.34])); put('Chest', mesh(cyl(0.014, 0.014, 0.42), dark, [-0.3, 1.47, -0.34], [0, 0, H]));
      put('Chest', mesh(new RoundedBoxGeometry(0.36, 0.72, 0.02, 2, 0.008), mat('#f3e7cf'), [-0.31, 1.1, -0.34])); put('Chest', mesh(cyl(0.12, 0.12, 0.03, 26), mat('#c4272c'), [-0.31, 1.18, -0.34], [H, 0, 0]));
    },
    panda(put) {
      const b = mat('#1d1d22'), w = mat('#f4f2ec'); for (const s of [1, -1]) { put('Head', mesh(new THREE.SphereGeometry(0.16, 18, 12), b, [s * 0.35, 0.79, -0.04], [0, 0, 0], [1, 1, 0.65])); }
      put('Hips', mesh(new THREE.SphereGeometry(0.12, 16, 12), w, [0, 0.02, -0.27]));
      put('Head', mesh(cyl(0.022, 0.022, 0.2), mat('#6fbf4f'), [0.42, 0.62, -0.2], [0.3, 0, -0.7])); put('Head', mesh(new THREE.SphereGeometry(0.09, 10, 6), mat('#4c9a3a'), [0.53, 0.72, -0.23], [0, 0, 0.6], [1, 0.25, 0.45]));
    },
    shadow(put) { return cape(put, '#1a1136', null, true); },
    dragon(put) { const d = growDragon(ninja, { scale: '#38b58a', belly: '#e9d98f', wing: '#e2632b' }, false); d.parts.forEach(o => put(null, o)); return t => d.pose(t, 0); },
    gold(put) {
      const gold = mat('#ffc62e', { metalness: 0.35, roughness: 0.3, emissive: '#7a4300', emissiveIntensity: 0.35, side: THREE.DoubleSide });
      put('Head', mesh(new THREE.CylinderGeometry(0.29, 0.25, 0.15, 24, 1, true), gold, [0, 0.9, 0]));
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.sin(a) * 0.28, z = Math.cos(a) * 0.28; put('Head', mesh(new THREE.ConeGeometry(0.075, 0.2, 8), gold, [x, 1.04, z])); put('Head', mesh(new THREE.SphereGeometry(0.036, 10, 8), glow(i % 2 ? '#e5253f' : '#2f8df0', 0.4), [x, 1.16, z])); }
      return cape(put, '#a3142e', '#fff6e0', false);
    }
  };
  const suit = (id, clan) => {
    const d = SUITS.find(s => s.id === id) || SUITS[0], c = d.suit ? d : clan;
    if (make[d.id] && !extras[d.id]) { const parts = extras[d.id] = []; live[d.id] = make[d.id]((j, o) => { if (j) J[j].add(o); parts.push(o); }); }
    for (const k in extras) for (const o of extras[k]) o.visible = k === d.id;
    M.suit.color.set(c.suit); body.color.set(c.body || c.suit); hood.color.set(c.hood || c.suit); M.dark.color.set(c.dark); M.accent.color.set(c.accent);
    for (const k of ['wrap', 'skin', 'white']) c[k] ? M[k].color.set(c[k]) : M[k].color.copy(base[k]);
    for (const m of [M.accent, M.white]) { m.emissive.set(d.glow || '#000'); m.emissiveIntensity = 0.8; }
    for (const m of [M.suit, body, hood]) { m.metalness = d.shine ? 0.35 : 0; m.roughness = d.shine ? 0.3 : 0.75; m.emissive.set(d.shine ? '#6b3a00' : '#000'); m.emissiveIntensity = 0.45; }
    W.tick = live[d.id] || (() => { });
  };
  // A bought blade replaces the katana both in the hand and on the back
  const own = [J.SwordHand, J.SwordBack, J.Sheath].flatMap(j => [...j.children]), held = {};
  const sword = id => {
    if (id !== 'katana' && !held[id]) {
      const a = blade(id), b = blade(id), up = id === 'axe' || id === 'scythe' ? 1 : -1, v = new THREE.Vector3(-0.616, 0.788, 0).multiplyScalar(up), x = new THREE.Vector3(0, 0, 1);
      b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(v, x), v)); b.position.set(up > 0 ? 0.16 : -0.2, up > 0 ? 0 : 0.5, -0.32); b.scale.setScalar(0.9);
      J.SwordHand.add(a); J.SwordBack.add(b); held[id] = [a, b];
    }
    own.forEach(o => o.visible = id === 'katana'); for (const k in held) held[k].forEach(o => o.visible = k === id);
  };
  const showBlade = id => { if (id !== 'katana') return blade(id); const g = new THREE.Group(); J.SwordHand.children.slice(0, own.length).filter(o => own.includes(o)).forEach(o => { const c = o.clone(); c.visible = true; g.add(c); }); return g; };
  const W = { suit, sword, showBlade, thrower, tick: () => { } };
  return W;
}
