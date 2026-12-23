// Shop catalogue and the 3D parts for every outfit, blade and throwing weapon.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { growDragon } from './dragon.js';
import { mysticSuit } from './mystic.js';
import { growEmber } from './ember.js';
import { makeWeapon } from './weapons.js';
import { growSuit, palette } from './wardrobe5.js';
import { CITY_SUITS, hasBlade, makeBlade, moonStar } from './cities.js';

// Suit colours: suit = limbs, body = torso, hood = head. A suit without colours follows the chosen clan.
// was: the price before the rise, for wallets that bought it then.
// chest: the world whose treasure chests hide this suit or weapon. It cannot be bought.
export const SUITS = [
  { id: 'classic', name: 'קלאסית', price: 0, power: { id: 'dash', name: 'זינוק צל', note: 'קופץ לבד לאבן הבאה', cd: 8 }, note: 'משתנה לפי צבע השבט' },
  { id: 'samurai', name: 'סמוראי', price: 300, was: 60, power: { id: 'storm', name: 'סערת להבים', note: 'מנצח את כל האויבים באזור', cd: 10 }, note: 'קסדה, כתפיות ודגל קרב', suit: '#7d1a1f', dark: '#241a1c', accent: '#e2ab35', wrap: '#2c2224' },
  { id: 'panda', name: 'פנדה', price: 400, was: 90, power: { id: 'bubble', name: 'בועת הצלה', note: 'מצילה אותך מהנפילה הבאה', cd: 12 }, note: 'אוזניים, זנב והרבה חמידות', suit: '#24242a', body: '#f4f2ec', hood: '#f4f2ec', dark: '#1a1a1f', accent: '#58ad46', wrap: '#24242a', skin: '#2a2a30' },
  { id: 'shadow', name: 'רוח הלילה', price: 650, was: 130, power: { id: 'slow', name: 'זמן איטי', note: 'האבנים והאויבים מאטים ל־7 שניות', cd: 9 }, note: 'עיניים זוהרות ואור ירח סביב הגוף', suit: '#2a2f6e', dark: '#12112e', accent: '#e8324a', wrap: '#8f94c9', skin: '#171331', eyes: '#4fe9ff', night: true },
  { id: 'dragon', name: 'דרקון', price: 1250, was: 200, power: { id: 'soar', name: 'תעופה', note: 'עף שלוש שורות קדימה ואוסף מטבעות בדרך', cd: 10 }, note: 'קרניים, כנפיים וזנב', suit: '#1f6e58', dark: '#0f3430', accent: '#f0a52b', wrap: '#e9d98f' },
  { id: 'gold', name: 'מלך הזהב', price: 2500, was: 320, power: { id: 'midas', name: 'מגע הזהב', note: 'כל האבנים שלפניך מתמלאות מטבעות', cd: 11 }, note: 'כתר, גלימה מלכותית וזהב טהור', suit: '#f2b51f', dark: '#8a4a10', accent: '#c21f3a', wrap: '#fff0c4', shine: true },
  { id: 'ember', name: 'Ember Core', price: 1700, was: 260, power: { id: 'burn', name: 'ליבה בוערת', note: '4 הנחיתות הבאות שורפות כל אויב שעל האבן', cd: 10 }, note: 'שריון בזלת, רעמת אש וכבשן על הגב', suit: '#302939', dark: '#1b1925', accent: '#cc172b', wrap: '#392f39', gold: '#995238' },
  { id: 'scout', name: 'Bamboo Scout', price: 500, was: 110, power: { id: 'roots', name: 'שורשים', note: 'האבנים שלפניך גדלות ונעצרות. מול בוס מחזירה לב', cd: 9 }, note: 'כובע קש עם נבט ותרמיל במבוק', ...palette(0) },
  { id: 'scarab', name: 'Sun Scarab', price: 800, was: 150, power: { id: 'magnet', name: 'מגנט שמש', note: 'מושך אליך את כל המטבעות שמסביב', cd: 6 }, note: 'קרני זהב וכנפי חרפושית', ...palette(3) },
  { id: 'rush', name: 'Neon Rush', price: 950, was: 170, power: { id: 'rush', name: 'ריצת ניאון', note: '3 קפיצות מהירות ברצף', cd: 9 }, note: 'אוזניות, נעליים זוהרות ותיק ברק', ...palette(1), gold: '#d8ff7a' },
  { id: 'paw', name: 'Frost Paw', price: 1100, was: 190, power: { id: 'pounce', name: 'זינוק נמר', note: 'מזנק על האויב הקרוב ומפיל אותו', cd: 7 }, note: 'נמר שלג עם אוזניים וזנב', ...palette(2) },
  { id: 'crane', name: 'Golden Crane', price: 1400, was: 230, power: { id: 'glide', name: 'כנפי עגור', note: '5 הקפיצות הבאות תמיד נוחתות על אבן. מול בוס חוסמת פגיעה', cd: 10 }, note: 'עגור אוריגמי מזהב', ...palette(4) },
  { id: 'guard', name: 'שומר הבמבוק', price: 0, chest: 'valley', power: { id: 'ward', name: 'חומת במבוק', note: 'חוסמת את המכה או הירייה הבאה', cd: 9 }, note: 'כובע קש ושריון במבוק', suit: '#4c7f3b', dark: '#22361d', accent: '#e0b64a', wrap: '#d8cb92' },
  { id: 'cyber', name: 'סייבר', price: 0, chest: 'neon', power: { id: 'laser', name: 'קרן לייזר', note: 'מפילה את כל האויבים בקו ישר', cd: 9 }, note: 'אוזניות, משקף וסילון גב', suit: '#e6ecfb', body: '#2b2f5a', hood: '#e6ecfb', dark: '#20244a', accent: '#ff3d92', wrap: '#8f9cc8', skin: '#1b2146', white: '#9ff6ff', glow: '#d11a6c', eyes: '#35e0ff' },
  { id: 'frost', name: 'נינג׳ת הכפור', price: 0, chest: 'ice', power: { id: 'freeze', name: 'הקפאה', note: 'אויבים קופאים ואבנים לא שוקעות 5 שניות', cd: 10 }, note: 'כתר קרח וצווארון פרווה', suit: '#7cc6ea', body: '#4d97cc', hood: '#d6f1fd', dark: '#2b628f', accent: '#ffffff', wrap: '#eaf8ff' },
  { id: 'phoenix', name: 'עוף החול', price: 0, chest: 'lava', power: { id: 'rebirth', name: 'קימה לתחייה', note: 'מצילה אותך פעם אחת בכל משחק', cd: 0, auto: true }, note: 'כנפי אש וזנב נוצות', suit: '#d23a1a', body: '#f0701f', hood: '#b3241a', dark: '#5a1414', accent: '#ffcf3d', wrap: '#ffd98a' },
  { id: 'pharaoh', name: 'פרעה', price: 0, chest: 'desert', power: { id: 'luck', name: 'ברכת פרעה', note: 'התיבה הבאה תמיד טובה. מול בוס ובמרוץ חוסמת פגיעה', cd: 10 }, note: 'כיסוי ראש מפוספס וצווארון זהב', suit: '#f3ead2', body: '#f3ead2', hood: '#f0b92c', dark: '#1d3f86', accent: '#2a63b8', wrap: '#f2b834' },
  { id: 'kitsune', name: 'שועל השלכת', price: 0, chest: 'maple', power: { id: 'decoy', name: 'כפיל עלים', note: 'כפיל סופג במקומך את הנפילה או המכה הבאה', cd: 12 }, note: 'מסכת פסטיבל וחמישה זנבות', suit: '#e8702a', body: '#fff3e0', hood: '#e8702a', dark: '#5a2416', accent: '#d8321f', wrap: '#fff3e0' },
  { id: 'rabbit', name: 'ארנב הירח', price: 0, chest: 'night', power: { id: 'moon', name: 'אור ירח', note: 'נקודות כפולות ל־10 שניות. מול בוס ובמרוץ מאט את הזמן', cd: 11 }, note: 'אוזניים ארוכות וסהר זוהר על הגב', suit: '#ece7fb', body: '#3a3f92', hood: '#f7f4ff', dark: '#2a2c66', accent: '#ffd23d', wrap: '#c8c3ea' },
  { id: 'owl', name: 'ינשוף השלג', price: 0, chest: 'snow', power: { id: 'hunt', name: 'ינשוף צייד', note: 'ינשוף מפיל את שלושת האויבים הקרובים', cd: 10 }, note: 'כנפי נוצות ופני ינשוף על הברדס', suit: '#e9f1f8', body: '#c6d8e8', hood: '#ffffff', dark: '#45618a', accent: '#2f7fd1', wrap: '#b4c8da' }
];
// Mystic suits reuse existing combat powers without changing their cooldowns.
for (const [id, name, source, suit, dark, accent, wrap, note] of [
  ['jade', 'שומר הירקן', 'guard', '#176648', '#0b3033', '#ff7117', '#ffd697', 'שריון ירקן וחגורת אש'],
  ['lionheart', 'לב האריה', 'samurai', '#fff0c9', '#733423', '#bd1637', '#ffb629', 'קסדת אריה וגלימת ארגמן'],
  ['eclipse', 'ליקוי חמה', 'shadow', '#282038', '#100d21', '#7e32bc', '#64457d', 'קרני אופל ועיניים סגולות']
]) {
  const power = { ...SUITS.find(s => s.id === source).power };
  SUITS.push({ id, name, price: 3000, mystic: true, suit, dark, accent, wrap, note, power,
    ...(id === 'eclipse' ? { eyes: '#ed55ff', skin: '#3e2058' } : {}) });
}
// Bonuses. coins, pts, ammo: extra per strike. time: seconds to react. steady: seconds the stone stops sinking.
// juice: jumps off the suit's charge. boss: extra damage to a boss
export const SWORDS = [
  { id: 'katana', name: 'קטאנה', price: 0, note: 'החרב הנאמנה שלך', trail: '#ffffff' },
  { id: 'flame', name: 'להב אש', price: 250, was: 50, note: 'עוד מטבע על כל אויב', trail: '#ff9a2e', coins: 1 },
  { id: 'staff', name: 'Bamboo Staff', price: 320, was: 60, note: 'קצת יותר זמן להגיב בדו־קרב', trail: '#9acc4e', time: 0.3 },
  { id: 'axe', name: 'גרזן כפול', price: 420, was: 80, note: 'עוד 2 נקודות לכל מכה', trail: '#d9e6f2', pts: 2 },
  { id: 'sun', name: 'Sunbreaker', price: 560, was: 110, note: 'עוד 2 מטבעות על כל אויב', trail: '#ffc62e', coins: 2 },
  { id: 'scythe', name: 'חרמש', price: 700, was: 130, note: 'יותר זמן להגיב לפני האש', trail: '#c08bff', time: 0.4 },
  { id: 'ice', name: 'Frostbite', price: 850, was: 150, note: 'אחרי מכה, האבן שלך לא שוקעת 4 שניות', trail: '#8fe9ff', steady: 4 },
  { id: 'maul', name: 'Dragon Maul', price: 1000, was: 180, note: 'נזק כפול לבוס', trail: '#ff6a2e', boss: 2 },
  { id: 'crane', name: 'Crane Legacy', price: 1200, was: 200, note: 'כל מכה מקרבת את טעינת החליפה בקפיצה אחת', trail: '#ffe9b0', juice: 1 },
  { id: 'bolt', name: 'להב ברק', price: 1500, was: 220, note: 'כל מכה מחזירה 2 כוכבים', trail: '#7ff0ff', ammo: 1 },
  { id: 'fan', name: 'מניפת הטנגו', price: 0, chest: 'maple', note: 'כל מכה מעיפה גם את האויב הבא בתור', trail: '#ffb02c', gust: 1 },
  { id: 'claw', name: 'טופר הדוב', price: 0, chest: 'snow', note: 'עוד נזק לבוס וקצת יותר זמן להגיב בדו־קרב', trail: '#a8e4ff', boss: 1, time: 0.3 }
];
export const STARS = [
  { id: 'star', name: 'שוריקן', price: 0, note: 'כוכב הנינג׳ה המקורי', spin: 1 },
  { id: 'kunai', name: 'קונאי', price: 200, was: 40, note: 'מתחילים כל משחק עם כוכב נוסף', extra: 1 },
  { id: 'venom', name: 'Venom Kunai', price: 320, was: 70, note: 'פי 3 נזק לבוס', boss: 2 },
  { id: 'feather', name: 'Golden Feather', price: 420, was: 90, note: 'עוד מטבע על כל פגיעה', coins: 1 },
  { id: 'boomerang', name: 'בומרנג', price: 520, was: 100, note: 'כל זריקה שנייה חוזרת אליך', spin: 1, back: 1 },
  { id: 'plasma', name: 'Plasma Disc', price: 700, was: 130, note: 'מתחילים כל משחק עם 2 כוכבים נוספים', spin: 1, extra: 2 },
  { id: 'shadow', name: 'Shadow Boomerang', price: 850, was: 150, note: 'חוזר אליך כשהוא מפיל אויב', spin: 1, again: 1 },
  { id: 'fireball', name: 'כדור אש', price: 1000, was: 170, note: 'עוד 2 נקודות לכל פגיעה', spin: 1, pts: 2, fire: 1 },
  { id: 'magma', name: 'Magma Star', price: 1200, was: 190, note: 'עוד 3 נקודות לכל פגיעה', spin: 1, pts: 3 },
  { id: 'crescent', name: 'סהר הלילה', price: 0, chest: 'night', note: 'מתחילים עם כוכב נוסף, ועוד מטבע על כל פגיעה', spin: 1, extra: 1, coins: 1 }
];

// Sets: an outfit and the weapon made for it, and what the two give together
export const SETS = {
  samurai: ['sword', 'axe', 'boss'], panda: ['star', 'boomerang', 'stars'], shadow: ['star', 'shadow', 'stars'], dragon: ['sword', 'maul', 'boss'], gold: ['star', 'feather', 'coins'], ember: ['star', 'magma', 'blast'],
  scout: ['sword', 'staff', 'charge'], scarab: ['sword', 'sun', 'coins'], rush: ['star', 'plasma', 'charge'], paw: ['sword', 'ice', 'grip'], crane: ['sword', 'crane', 'charge'],
  guard: ['star', 'venom', 'boss'], cyber: ['sword', 'bolt', 'charge'], frost: ['sword', 'ice', 'grip'], phoenix: ['star', 'fireball', 'blast'], pharaoh: ['sword', 'scythe', 'coins'],
  kitsune: ['sword', 'fan', 'blast'], rabbit: ['star', 'crescent', 'stars'], owl: ['sword', 'claw', 'boss']
};
export const SET_NOTES = { boss: 'עוד נזק לבוס בכל פגיעה', stars: 'כל אויב שנופל מחזיר כוכב', coins: 'עוד 2 מטבעות על כל אויב', blast: 'נחיתה מושלמת מפוצצת את האויב הקרוב', charge: 'היכולת נטענת מהר יותר ב־2 קפיצות', grip: 'לא מחליקים על קרח' };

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
  if (/^(staff|sun|ice|maul|crane)$/.test(id)) g.add(makeWeapon(id)); if (hasBlade(id)) g.add(makeBlade(id));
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
  if (/^(venom|feather|plasma|shadow|magma)$/.test(id)) { const w = makeWeapon(id); w.scale.setScalar(0.78); g.add(w); }
  if (id === 'crescent') g.add(moonStar());
  if (id === 'star') add(base.geometry, base.material);
  if (id === 'kunai') { const m = mat('#4d5765', { metalness: 0.45, roughness: 0.35 }); add(new THREE.ConeGeometry(0.085, 0.3, 4), m, [0, 0, 0.15], [H, 0, 0], [1, 1, 0.45]); add(new THREE.ConeGeometry(0.085, 0.09, 4), m, [0, 0, -0.045], [-H, 0, 0], [1, 1, 0.45]); add(cyl(0.022, 0.022, 0.18), mat('#e5342b'), [0, 0, -0.16], [H, 0, 0]); add(new THREE.TorusGeometry(0.045, 0.014, 8, 18), m, [0, 0, -0.29], [H, 0, 0]); }
  if (id === 'boomerang') { add(flat([[0, 0.12], [0.1, 0.1, 0.34, -0.16], [0.36, -0.24, 0.26, -0.2], [0.08, -0.02, 0, -0.01], [-0.08, -0.02, -0.26, -0.2], [-0.36, -0.24, -0.34, -0.16], [-0.1, 0.1, 0, 0.12]], 0.03), mat('#e08a2c'), [0, 0, 0], [H, 0, 0]); for (const s of [1, -1]) add(new RoundedBoxGeometry(0.05, 0.05, 0.13, 2, 0.01), mat('#c22b2b'), [s * 0.23, -0.015, -0.1], [0, s * 0.8, 0]); }
  if (id === 'fireball') { add(new THREE.SphereGeometry(0.11, 18, 12), glow('#ffe14a', 1)); add(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: '#ff6a1f', transparent: true, opacity: 0.6, depthWrite: false })); }
  return g;
}

export function wardrobe(ninja) {
  const J = ninja.joints, M = ninja.materials, dup = m => ninja.toon ? ninja.toon(m) : m.clone(), body = dup(M.suit), hood = dup(M.suit), base = {};
  for (const k in M) base[k] = M[k].color.clone();
  J.Chest.getObjectByName('Chest_suit').material = J.Hips.getObjectByName('Hips_suit').material = body; J.Head.getObjectByName('Head_suit').material = hood;
  const extras = {}, live = {}, fit = {};
  const cape = (put, color, trim) => {
    const s = new THREE.Shape(); s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.quadraticCurveTo(0.34, -0.5, 0.4, -0.86);
    s.quadraticCurveTo(0, -0.98, -0.4, -0.86);
    s.quadraticCurveTo(-0.34, -0.5, -0.24, 0);
    const pivot = new THREE.Group(); pivot.position.set(0, 0.4, -0.25); pivot.add(mesh(new THREE.ShapeGeometry(s, 10), mat(color, { side: THREE.DoubleSide, roughness: 0.85 })));
    if (trim) for (let i = 0; i < 9; i++) pivot.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(trim), [-0.38 + i * 0.095, -0.88 - Math.sin(i / 8 * Math.PI) * 0.06, 0]));
    put('Chest', pivot); return t => { pivot.rotation.x = 0.2 + Math.sin(t * 2.6) * 0.07; pivot.rotation.z = Math.sin(t * 1.7) * 0.03; };
  };
  const make = {
    ...CITY_SUITS,
    ...Object.fromEntries(SUITS.filter(s => s.mystic).map(({id}) => [id, put => {
      fit[id] = mysticSuit(id, J, put);
    }])),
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
    dragon(put) { const d = growDragon(ninja, { scale: '#38b58a', belly: '#e9d98f', wing: '#e2632b' }, false); d.parts.forEach(o => put(null, o)); return t => d.pose(t, 0); },
    gold(put) {
      const gold = mat('#ffc62e', { metalness: 0.35, roughness: 0.3, emissive: '#7a4300', emissiveIntensity: 0.35, side: THREE.DoubleSide });
      put('Head', mesh(new THREE.CylinderGeometry(0.29, 0.25, 0.15, 24, 1, true), gold, [0, 0.9, 0]));
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.sin(a) * 0.28, z = Math.cos(a) * 0.28; put('Head', mesh(new THREE.ConeGeometry(0.075, 0.2, 8), gold, [x, 1.04, z])); put('Head', mesh(new THREE.SphereGeometry(0.036, 10, 8), glow(i % 2 ? '#e5253f' : '#2f8df0', 0.4), [x, 1.16, z])); }
      return cape(put, '#a3142e', '#fff6e0');
    },
    ember(put) { const e = growEmber(ninja); e.parts.forEach(o => put(null, o)); fit.ember = e.wear; },
    ...Object.fromEntries(['scout', 'rush', 'paw', 'scarab', 'crane'].map((id, i) => [id, put => { const e = growSuit(i, ninja); e.parts.forEach(o => put(null, o)); fit[id] = e.wear; }])),
    // The suits hidden in treasure chests, one for each world
    guard(put) {
      const straw = mat('#dcb964', { flatShading: true }), rim = mat('#a57f38'), cane = mat('#8cbf4a'), knot = mat('#557f2f'), leaf = mat('#5fa83f', { side: THREE.DoubleSide });
      put('Head', mesh(new THREE.ConeGeometry(0.8, 0.44, 20), straw, [0, 0.93, -0.02], [0.06, 0, 0])); put('Head', mesh(new THREE.TorusGeometry(0.79, 0.03, 8, 30), rim, [0, 0.715, -0.035], [H + 0.06, 0, 0]));
      for (let k = 0; k < 5; k++) { put('Chest', mesh(cyl(0.045, 0.045, 0.3), cane, [-0.18 + k * 0.09, 0.17, 0.225])); put('Chest', mesh(cyl(0.05, 0.05, 0.03), knot, [-0.18 + k * 0.09, 0.17 + (k % 2 ? 0.06 : -0.05), 0.225])); }
      for (const [S, s] of [['L', 1], ['R', -1]]) for (let k = 0; k < 3; k++) { const x = s * (0.1 + k * 0.014), y = 0.1 - k * 0.08; put('Arm' + S, mesh(cyl(0.052, 0.052, 0.36), cane, [x, y, 0], [H, 0, 0])); put('Arm' + S, mesh(cyl(0.057, 0.057, 0.03), knot, [x, y, 0.07 - k * 0.05], [H, 0, 0])); }
      const cloak = new THREE.Group(); cloak.position.set(0, 0.36, -0.25); for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r % 2; k++) { const a = (k - (5 - r % 2) / 2) * 0.13; cloak.add(mesh(new THREE.SphereGeometry(1, 8, 6), leaf, [a, -0.12 - r * 0.2, -0.02 - r * 0.02], [0.1, 0, a * 0.9], [0.075, 0.2, 0.022])); } put('Chest', cloak);
      return t => { cloak.rotation.x = 0.16 + Math.sin(t * 2.4) * 0.05; };
    },
    cyber(put) {
      const shell = mat('#f4f7ff', { metalness: 0.3, roughness: 0.3 }), dark = mat('#1b1f42', { metalness: 0.3, roughness: 0.4 }), cyan = glow('#23e0ff', 1.1), pink = glow('#ff3d92', 1);
      put('Head', mesh(new RoundedBoxGeometry(0.82, 0.17, 0.3, 4, 0.07), dark, [0, 0.72, 0.36], [-0.42, 0, 0])); put('Head', mesh(new RoundedBoxGeometry(0.72, 0.1, 0.3, 4, 0.05), cyan, [0, 0.728, 0.385], [-0.42, 0, 0]));
      put('Head', mesh(new RoundedBoxGeometry(0.07, 0.12, 0.72, 3, 0.03), pink, [0, 0.93, -0.12], [0.28, 0, 0]));
      const jets = []; for (const [S, s] of [['L', 1], ['R', -1]]) {
        put('Head', mesh(cyl(0.18, 0.18, 0.12, 24), shell, [s * 0.55, 0.42, -0.02], [0, 0, H])); put('Head', mesh(new THREE.TorusGeometry(0.115, 0.024, 8, 24), cyan, [s * 0.615, 0.42, -0.02], [0, H, 0])); put('Head', mesh(new RoundedBoxGeometry(0.045, 0.42, 0.1, 2, 0.015), shell, [s * 0.6, 0.72, -0.08], [-0.25, 0, s * -0.16])); put('Head', mesh(new THREE.SphereGeometry(0.04, 10, 8), pink, [s * 0.635, 0.94, -0.135]));
        put('Arm' + S, mesh(new RoundedBoxGeometry(0.25, 0.2, 0.32, 3, 0.05), shell, [s * 0.07, 0.03, 0])); put('Arm' + S, mesh(new RoundedBoxGeometry(0.2, 0.03, 0.27, 2, 0.01), cyan, [s * 0.075, 0.14, 0])); put('Fore' + S, mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 22), cyan, [0, -0.13, 0], [H, 0, 0])); put('Shin' + S, mesh(new THREE.TorusGeometry(0.115, 0.02, 8, 22), cyan, [0, -0.2, 0], [H, 0, 0]));
        put('Chest', mesh(cyl(0.095, 0.115, 0.36, 18), shell, [s * 0.14, 0.2, -0.34])); put('Chest', mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20), pink, [s * 0.14, 0.27, -0.34], [H, 0, 0])); const f = mesh(new THREE.ConeGeometry(0.075, 0.22, 12), cyan, [s * 0.14, -0.08, -0.34], [Math.PI, 0, 0]); put('Chest', f); jets.push(f);
      }
      put('Chest', mesh(cyl(0.09, 0.09, 0.05, 6), cyan, [0, 0.2, 0.245], [H, 0, 0]));
      return t => jets.forEach((f, i) => { f.scale.y = 0.8 + Math.abs(Math.sin(t * 17 + i)) * 0.6; });
    },
    frost(put) {
      const ice = mat('#8fdcff', { flatShading: true, roughness: 0.12, emissive: '#1f86c9', emissiveIntensity: 0.35 }), pale = mat('#ecfaff', { flatShading: true, roughness: 0.2 }), fur = mat('#ffffff', { roughness: 0.95 }), shard = (r, h) => new THREE.ConeGeometry(r, h, 5), star = new THREE.Group();
      for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.36, h = 0.34 - Math.abs(k - 4) * 0.03; put('Head', mesh(shard(0.075, h), k % 2 ? pale : ice, [Math.sin(a) * 0.46, 0.84 + Math.cos(a) * 0.17, Math.cos(a) * 0.2 + 0.02], [0.12, 0, -a * 0.75])); }
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; put('Chest', mesh(new THREE.IcosahedronGeometry(0.1, 1), fur, [Math.sin(a) * 0.27, 0.41 + (k % 2) * 0.02, Math.cos(a) * 0.22])); }
      for (const [S, s] of [['L', 1], ['R', -1]]) { for (let k = 0; k < 3; k++) put('Arm' + S, mesh(shard(0.075, 0.34 - k * 0.05), k % 2 ? pale : ice, [s * (0.07 + k * 0.07), 0.17 - k * 0.07, 0], [0, 0, s * (-0.2 - k * 0.45)])); for (let k = 0; k < 6; k++) { const a = k * 1.047; put('Fore' + S, mesh(new THREE.IcosahedronGeometry(0.05, 1), fur, [Math.sin(a) * 0.08, -0.22, Math.cos(a) * 0.08])); put('Shin' + S, mesh(new THREE.IcosahedronGeometry(0.06, 1), fur, [Math.sin(a) * 0.1, -0.06, Math.cos(a) * 0.1])); } }
      for (let k = 0; k < 3; k++) star.add(mesh(new RoundedBoxGeometry(0.03, 0.24, 0.025, 2, 0.008), pale, [0, 0, 0], [0, 0, k * Math.PI / 3])); star.position.set(0, 0.17, 0.25); put('Chest', star);
      const c = cape(put, '#bfe8fb', '#ffffff'); return t => { c(t); star.rotation.z = t * 0.6; };
    },
    phoenix(put) {
      const tones = ['#b3201a', '#f0561c', '#ffb02e', '#ffe05a'].map((c, i) => mat(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.12 + i * 0.12 })), feather = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.11, 0.3, 0, 0.72); s.quadraticCurveTo(-0.11, 0.3, 0, 0); return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 8 }); })();
      for (let k = 0; k < 7; k++) put('Head', mesh(feather, tones[1 + k % 3], [(k - 3) * 0.035, 0.84, 0.12 - k * 0.012], [-0.5 - (k % 2) * 0.25, 0, (3 - k) * 0.24], [0.8, 0.72 - Math.abs(k - 3) * 0.08, 1])); put('Head', mesh(new THREE.OctahedronGeometry(0.075), glow('#ffe14a', 0.8), [0, 0.71, 0.47], [0, 0, 0], [1, 1.2, 0.5]));
      const wings = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.12, 0.3, -0.27); for (let r = 0; r < 3; r++) for (let k = 0; k < 7 - r; k++) g.add(mesh(feather, tones[r], [s * (0.05 + k * 0.045), 0.06 - k * 0.012, r * 0.022], [0, 0, s * (-0.35 - k * 0.27)], [1.25, 1.32 - r * 0.36 - Math.abs(k - 2) * 0.07, 1])); put('Chest', g); return g; });
      const tail = new THREE.Group(); tail.position.set(0, 0.02, -0.22); for (let k = 0; k < 5; k++) { tail.add(mesh(feather, tones[1 + k % 2], [(k - 2) * 0.04, 0, -k % 2 * 0.02], [Math.PI + 0.55, 0, (k - 2) * 0.2], [1.1, 1.25 - Math.abs(k - 2) * 0.16, 1])); } put('Hips', tail);
      for (const [S, s] of [['L', 1], ['R', -1]]) for (let k = 0; k < 4; k++) put('Arm' + S, mesh(feather, tones[k % 3 + 1], [s * (0.05 + k * 0.03), 0.09, (k - 1.5) * 0.07], [0, 0, s * (-1.9 - k * 0.1)], [0.8, 0.42, 1]));
      return t => { wings.forEach((g, i) => { const s = i ? -1 : 1; g.rotation.y = s * (0.3 + Math.sin(t * 3.4) * 0.2); g.rotation.z = s * Math.sin(t * 3.4) * 0.07; }); tail.rotation.y = Math.sin(t * 2.4) * 0.14; };
    },
    pharaoh(put) {
      const gold = mat('#ffc62e', { metalness: 0.35, roughness: 0.3, emissive: '#7a4300', emissiveIntensity: 0.35 }), blue = mat('#2a63b8', { roughness: 0.5 }), red = glow('#e5253f', 0.4);
      for (let k = 0; k < 6; k++) put('Head', mesh(new THREE.SphereGeometry(0.56, 30, 4, 0, Math.PI * 2, 0.08 + k * 0.185, 0.185), k % 2 ? blue : gold, [0, 0.41, -0.05], undefined, [1.03, 1, 1]));
      for (const s of [1, -1]) for (let k = 0; k < 6; k++) put('Head', mesh(new RoundedBoxGeometry(0.13, 0.095, 0.36 - k * 0.025, 2, 0.02), k % 2 ? blue : gold, [s * (0.52 - k * 0.014), 0.36 - k * 0.09, -0.02 + k * 0.035], [0, 0, s * 0.07]));
      const cobra = new THREE.CatmullRomCurve3([[0, 0.66, 0.48], [0, 0.74, 0.59], [0, 0.83, 0.55], [0, 0.89, 0.61]].map(p => new THREE.Vector3(...p))); put('Head', mesh(new THREE.TubeGeometry(cobra, 14, 0.035, 8), gold)); put('Head', mesh(new THREE.SphereGeometry(0.06, 12, 8), gold, [0, 0.9, 0.63], undefined, [1, 0.7, 1.25])); for (const s of [1, -1]) put('Head', mesh(new THREE.SphereGeometry(0.014, 8, 6), red, [s * 0.035, 0.92, 0.68]));
      [[0.4, 0.33, gold], [0.36, 0.36, blue], [0.32, 0.345, gold]].forEach(([y, r, m]) => put('Chest', mesh(cyl(r, r + 0.02, 0.045, 28), m, [0, y, 0.005], undefined, [1, 1, 0.84]))); put('Chest', mesh(new THREE.OctahedronGeometry(0.06), red, [0, 0.3, 0.29], undefined, [1, 1.2, 0.5]));
      put('Hips', mesh(new RoundedBoxGeometry(0.19, 0.36, 0.03, 2, 0.01), gold, [0, -0.15, 0.25], [-0.1, 0, 0])); put('Hips', mesh(new RoundedBoxGeometry(0.09, 0.32, 0.03, 2, 0.01), blue, [0, -0.15, 0.262], [-0.1, 0, 0]));
      for (const [S, s] of [['L', 1], ['R', -1]]) { put('Arm' + S, mesh(new THREE.SphereGeometry(0.17, 16, 10, 0, Math.PI * 2, 0, H), gold, [s * 0.03, 0, 0], [0, 0, s * -0.35])); put('Fore' + S, mesh(cyl(0.098, 0.092, 0.1, 18), gold, [0, -0.17, 0])); put('Shin' + S, mesh(cyl(0.122, 0.112, 0.08, 18), gold, [0, -0.12, 0])); }
      return cape(put, '#1f4f9e', '#ffc62e');
    }
  };
  const suit = (id, clan) => {
    const d = SUITS.find(s => s.id === id) || SUITS[0], c = d.suit ? d : clan;
    for (const k in fit) fit[k](false); // the scarf goes home before another outfit is built or worn
    if (make[d.id] && !extras[d.id]) { const parts = extras[d.id] = []; live[d.id] = make[d.id]((j, o) => { if (j) J[j].add(o); parts.push(o); }); if (ninja.dress) parts.push(...ninja.dress(parts)); }
    for (const k in extras) for (const o of extras[k]) o.visible = k === d.id;
    fit[d.id]?.(true); ninja.flat?.(ninja.root); // costumes repaint some of the ninja's own parts
    M.suit.color.set(c.suit); body.color.set(c.body || c.suit); hood.color.set(c.hood || c.suit); M.dark.color.set(c.dark); M.accent.color.set(c.accent);
    for (const k of ['wrap', 'skin', 'white', 'gold']) c[k] ? M[k].color.set(c[k]) : M[k].color.copy(base[k]);
    for (const m of [M.accent, M.white]) { m.emissive.set(d.glow || '#000'); m.emissiveIntensity = 0.8; }
    for (const m of [M.suit, body, hood]) { m.metalness = d.shine ? 0.35 : 0; m.roughness = d.shine ? 0.3 : 0.75; m.emissive.set(d.shine ? '#6b3a00' : '#000'); m.emissiveIntensity = 0.45; }
    ninja.dye?.(c, body, hood, !d.suit || id === 'jade');
    const own = live[d.id]; W.tick = t => { own?.(t); ninja.drape?.(t); };
  };
  // A bought blade replaces the katana both in the hand and on the back
  const own = [J.SwordHand, J.SwordBack, J.Sheath].flatMap(j => [...j.children]), held = {};
  const sword = id => {
    if (id !== 'katana' && !held[id]) {
      const a = blade(id), b = blade(id), up = /^(axe|scythe|maul|sun|staff|fan|claw)$/.test(id) ? 1 : -1, v = new THREE.Vector3(-0.616, 0.788, 0).multiplyScalar(up), x = new THREE.Vector3(0, 0, 1);
      b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(v, x), v)); b.position.set(up > 0 ? 0.16 : -0.2, up > 0 ? 0 : 0.5, -0.32); b.scale.setScalar(0.9);
      J.SwordHand.add(a); J.SwordBack.add(b); held[id] = [a, b]; ninja.dress?.(held[id]);
    }
    own.forEach(o => o.visible = id === 'katana'); for (const k in held) held[k].forEach(o => o.visible = k === id);
  };
  const showBlade = id => { if (id !== 'katana') return blade(id); const g = new THREE.Group(); J.SwordHand.children.slice(0, own.length).filter(o => own.includes(o)).forEach(o => { const c = o.clone(); c.visible = true; g.add(c); }); return g; };
  const W = { suit, sword, showBlade, thrower, tick: t => ninja.drape?.(t) };
  return W;
}
