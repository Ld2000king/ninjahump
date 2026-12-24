// The stage of the shop: a round stone in the river, in front of the city that a suit comes from. It has its own scene, light and camera,
// and nothing here is built before the shop opens. dispose() lets go of it all when the shop closes.
import * as THREE from 'three';
import { WORLDS, scenery } from './worlds.js';
import { draw } from './ink.js';
import { blade } from './gear.js';

// sky: from the top down to the horizon. ridge: the hills, far to near. rim: the glow round the feet and behind the ninja. key: strength of the light
const LOOK = {
  room: { sky: ['#0d0b28', '#17143f', '#221c58', '#2a2268'], sun: '#ffd98a', ridge: ['#2b2560', '#1f1a4a', '#141036'], light: '#dcd8ff', rim: '#5cecff', mote: ['#ffe6a8', '#8fdcff', '#ffe6a8'], stone: '#3d3878', gold: '#5cecff', key: 0.95 },
  valley: { sky: ['#0f3d4a', '#1f8a78', '#8fd08a', '#f7f0b0'], sun: '#fffbd8', ridge: ['#4f9a70', '#2b6f58', '#174a44'], light: '#fff6d8', rim: '#8dff7a', mote: ['#b8f06a', '#ffe88a', '#ff9ac4'], stone: '#7d8a72', gold: '#ffd23d' },
  maple: { sky: ['#3b1238', '#a02a3c', '#f0722c', '#ffc25a'], sun: '#fff0b0', ridge: ['#8d2f45', '#5e1f3c', '#36142e'], light: '#ffe2b8', rim: '#ff7a2a', mote: ['#ff6a1f', '#ffc23d', '#e8431f'], stone: '#7a5560', gold: '#ffc23d' },
  neon: { sky: ['#0c0a2c', '#2a1a6a', '#8a2aa8', '#ff5ab0'], sun: '#ffe0f6', ridge: ['#3a2a80', '#241b5c', '#130f38'], light: '#f0e6ff', rim: '#3df0ff', mote: ['#3df0ff', '#ff4fc0', '#ffe14a'], stone: '#4c4f86', gold: '#3df0ff', key: 0.72 },
  ice: { sky: ['#0e2f5e', '#2a72b4', '#7cc0ea', '#d8f2ff'], sun: '#ffffff', ridge: ['#5f9ccc', '#3d75a8', '#22507e'], light: '#f2fbff', rim: '#62d8ff', mote: ['#ffffff', '#bfeaff', '#7fd8ff'], stone: '#6d9cc0', gold: '#d8f6ff', key: 0.86 },
  night: { sky: ['#0b0b33', '#23206e', '#5a3fb0', '#e07ac8'], sun: '#fff8d8', ridge: ['#3a2f8a', '#241d63', '#141040'], light: '#e8e4ff', rim: '#62b8ff', mote: ['#ffd98a', '#ff9ad0', '#ffffff'], stone: '#4a4a86', gold: '#ffd23d' },
  lava: { sky: ['#1c0a14', '#6a1618', '#e0461a', '#ffb23a'], sun: '#ffe88a', ridge: ['#5a1c1e', '#381318', '#1d0b12'], light: '#ffe0b8', rim: '#ff5a1a', mote: ['#ff7a1a', '#ffd23d', '#ff4a1a'], stone: '#5c4448', gold: '#ff9a2e' },
  desert: { sky: ['#1f4a80', '#4fa3c0', '#ffd58a', '#fff0c0'], sun: '#fffbe0', ridge: ['#e0a860', '#b87a44', '#7d4c36'], light: '#fff0d0', rim: '#ffc62e', mote: ['#ffe88a', '#ffc62e', '#fff6d8'], stone: '#a8845c', gold: '#ffd23d', key: 0.92 },
  snow: { sky: ['#123a6b', '#2f78b8', '#7fbce6', '#d6ecfa'], sun: '#ffffff', ridge: ['#6c9dca', '#4577a8', '#28507e'], light: '#f4faff', rim: '#7fc8ff', mote: ['#ffffff', '#dff4ff', '#ffffff'], stone: '#64809f', gold: '#ffe9a8', key: 0.82 },
  shadow: { sky: ['#08061c', '#1f1450', '#4b2a9a', '#a05ae8'], sun: '#e8d8ff', ridge: ['#33206e', '#20144a', '#100a2a'], light: '#e4dcff', rim: '#a65cff', mote: ['#c58aff', '#4fe9ff', '#ffffff'], stone: '#453b70', gold: '#b98aff' }
};
// Suits that are bought belong to a city as well
const HOME = { jade: 'valley', lionheart: 'desert', eclipse: 'shadow', classic: 'valley', samurai: 'maple', panda: 'valley', shadow: 'shadow', dragon: 'lava', gold: 'desert', ember: 'lava', scout: 'valley', scarab: 'desert', rush: 'neon', paw: 'snow', crane: 'maple' };
export const homeOf = suit => suit.chest || HOME[suit.id] || 'valley';
// One to six stars, by how hard the suit is to get. They say nothing about its strength
export const TIER = [, 'רגיל', 'מיוחד', 'נדיר', 'אפי', 'אגדי', 'מיסטיק'], tierOf = s => s.mystic ? 6 : s.chest ? 4 : !s.price ? 1 : s.price <= 500 ? 2 : s.price <= 1100 ? 3 : s.price <= 1500 ? 4 : 5;

// Stances, added on top of the idle clip. hand: the sword is drawn
const legs = { LegL: [-0.1, 0.15, 0.4], LegR: [-0.05, -0.15, -0.4], ShinL: [0.16, 0, -0.26], ShinR: [0.12, 0, 0.26], FootL: [-0.05, 0.3, -0.1], FootR: [-0.05, -0.3, 0.1] }, hip = { ArmL: [0.2, 0, 0.75], ForeL: [-0.3, 0, -1.35] }, open = { ArmL: [0.05, 0, 0.78], ForeL: [-0.45, 0, 0.15] };
const STANCE = {
  proud: { hand: true, ...legs, ...open, ArmR: [0.1, 0, -1.2], ForeR: [-0.25, 0, -0.42], HandR: [0, -1.3, -0.1], Head: [0.02, 0.05, -0.03] },
  cocky: { hand: true, ...legs, ...hip, ArmR: [0.1, 0, -1.35], ForeR: [-0.2, 0, -0.62], HandR: [0, -1.3, 0.12], Head: [0.02, 0.14, 0.1] },
  high: { hand: true, ...legs, ...open, ArmL: [0.3, 0, 1.05], ArmR: [-0.3, 0, -1.8], ForeR: [-0.1, 0, -0.5], HandR: [0, -1.3, 0.35], Head: [-0.06, -0.1, -0.06] },
  calm: { ...legs, ...hip, ArmR: [0.2, 0, -0.75], ForeR: [-0.3, 0, 1.35], Head: [0.03, 0.08, 0.03] }
};
const STAND = { jade: 'proud', lionheart: 'high', eclipse: 'cocky', samurai: 'high', panda: 'cocky', shadow: 'cocky', dragon: 'high', gold: 'calm', ember: 'proud', scout: 'cocky', scarab: 'high', rush: 'cocky', paw: 'high', crane: 'proud', guard: 'calm', cyber: 'cocky', frost: 'proud', phoenix: 'high', pharaoh: 'calm', kitsune: 'proud', rabbit: 'cocky', owl: 'proud' };

const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const picture = (w, h, f) => { const o = document.createElement('canvas'); o.width = w; o.height = h; f(o.getContext('2d')); const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });

// The bamboo river has no scenery of its own in worlds.js, for the game builds it apart
function bamboo() {
  const leaf = std('#2f8a4c'), pale = std('#5fb554'), wood = std('#6a4632'), rock = std('#8d8f84'), glow = std('#ffe14a', { emissive: '#ffb400', emissiveIntensity: 0.6 }), ball = new THREE.SphereGeometry(1, 18, 12), tube = new THREE.CylinderGeometry(1, 1, 1, 12), cube = new THREE.BoxGeometry(1, 1, 1);
  const m = (g, mt, x, y, z, a, b, c) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); o.scale.set(a, b, c); return o; }, all = (...a) => { const g = new THREE.Group(); g.add(...a); return g; };
  const tree = () => all(m(tube, wood, 0, 0.9, 0, 0.13, 1.8, 0.13), m(ball, leaf, 0, 2.2, 0, 0.95, 0.72, 0.95), m(ball, pale, 0.55, 1.75, 0.3, 0.6, 0.45, 0.6), m(ball, pale, -0.55, 1.85, -0.2, 0.62, 0.46, 0.62));
  const cane = () => all(...[0, 1, 2, 3, 4].flatMap(i => { const h = 2.4 + (i * 37 % 10) / 6, x = Math.sin(i * 2.4) * 0.45, z = Math.cos(i * 2.4) * 0.45; return [m(tube, pale, x, h / 2, z, 0.07, h, 0.07), m(ball, leaf, x + 0.2, h, z, 0.36, 0.08, 0.14), m(ball, leaf, x - 0.18, h * 0.76, z, 0.32, 0.07, 0.13)]; }));
  const lamp = () => all(m(cube, rock, 0, 0.08, 0, 0.6, 0.16, 0.6), m(tube, rock, 0, 0.45, 0, 0.12, 0.7, 0.12), m(cube, glow, 0, 1.02, 0, 0.32, 0.34, 0.32), m(cube, rock, 0, 1.28, 0, 0.72, 0.16, 0.72));
  return [cane, tree, cane, tree, lamp, tree, lamp, cane];
}

function sky(c) {
  return picture(512, 1108, x => {
    x.scale(512 / 780, 512 / 780); const cx = 390, cy = 640, R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(7);
    const g = x.createLinearGradient(0, 0, 0, 1180); c.sky.forEach((k, i) => g.addColorStop([0, 0.32, 0.68, 1][i], k)); x.fillStyle = g; x.fillRect(0, 0, 780, 1688);
    const ray = x.createRadialGradient(cx, cy, 150, cx, cy, 1000); ray.addColorStop(0, c.sun + '55'); ray.addColorStop(1, c.sun + '00'); x.fillStyle = ray;
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + 0.08; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 1300 * Math.cos(a), cy + 1300 * Math.sin(a)); x.lineTo(cx + 1300 * Math.cos(a + 0.13), cy + 1300 * Math.sin(a + 0.13)); x.fill(); }
    const halo = x.createRadialGradient(cx, cy, 180, cx, cy, 460); halo.addColorStop(0, c.sun + 'aa'); halo.addColorStop(1, c.sun + '00'); x.fillStyle = halo; x.fillRect(0, 0, 780, 1688); x.fillStyle = c.sun; x.beginPath(); x.arc(cx, cy, 232, 0, 7); x.fill();
    const cloud = (X, Y, k, light, dark) => { const puffs = Array.from({ length: 9 }, (_, i) => [X + (i - 4) * 46 * k, Y - Math.sin((i + 0.5) / 9 * 3.14) * 52 * k * (0.6 + R() * 0.7), (34 + R() * 26) * k]); for (const [f, o] of [[dark, 9 * k], [light, 0]]) { x.fillStyle = f; for (const [a, b, r] of puffs) { x.beginPath(); x.arc(a, b + o, r, 0, 7); x.fill(); } x.fillRect(X - 200 * k, Y - 6 * k + o, 400 * k, 30 * k); } };
    cloud(110, 330, 0.95, mix(c.sky[1], c.sky[2], 0.55), mix(c.sky[1], c.sky[0], 0.25)); cloud(700, 250, 0.8, mix(c.sky[1], c.sky[2], 0.4), mix(c.sky[1], c.sky[0], 0.35)); cloud(690, 760, 1.15, mix(c.sky[2], c.sky[3], 0.55), mix(c.sky[2], c.sky[1], 0.25)); cloud(60, 850, 1.25, mix(c.sky[2], c.sky[3], 0.4), mix(c.sky[2], c.sky[1], 0.35));
    c.ridge.forEach((k, n) => { x.fillStyle = k; x.beginPath(); x.moveTo(0, 1688); for (let X = 0; X <= 780; X += 20) x.lineTo(X, 930 + n * 70 - Math.abs(Math.sin(X * 0.0062 + n * 2.1)) * (190 - n * 55) - Math.sin(X * 0.05 + n) * 9); x.lineTo(780, 1688); x.fill(); const f = x.createLinearGradient(0, 880 + n * 70, 0, 1080 + n * 70); f.addColorStop(0, c.sky[3] + '00'); f.addColorStop(1, c.sky[3] + '55'); x.fillStyle = f; x.fillRect(0, 880 + n * 70, 780, 1000); });
  });
}
function deck(c) {
  return picture(768, 768, x => {
    const k = v => '#' + new THREE.Color(c.stone).multiplyScalar(v).getHexString(), R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(11); x.scale(0.75, 0.75); x.translate(512, 512); x.fillStyle = k(1.12); x.fillRect(-512, -512, 1024, 1024);
    for (let i = 0; i < 16; i++) for (const [a, b] of [[300, 500], [140, 300]]) { const t = i * 0.3927 + (a > 200 ? 0 : 0.196); x.fillStyle = k(0.95 + R() * 0.35); x.strokeStyle = k(0.45); x.lineWidth = 7; x.beginPath(); x.arc(0, 0, b, t, t + 0.3927); x.arc(0, 0, a, t + 0.3927, t, true); x.closePath(); x.fill(); x.stroke(); }
    x.strokeStyle = x.fillStyle = c.gold; for (const [r, w] of [[488, 14], [300, 10], [140, 10]]) { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * 0.7854); x.beginPath(); x.moveTo(0, -455); x.lineTo(26, -395); x.lineTo(0, -335); x.lineTo(-26, -395); x.fill(); x.restore(); }
  });
}
// The locker room: planks on the wall and the floor, an open wardrobe with the weapons in it, lamps, and the moon in a round window
function room(c) {
  const g = new THREE.Group(), cube = new THREE.BoxGeometry(1, 1, 1), box = (m, x, y, z, a, b, d, home = g) => { const o = new THREE.Mesh(cube, m); o.position.set(x, y, z); o.scale.set(a, b, d); home.add(o); return o; };
  const wood = std('#4a3f8f'), dark = std('#1c1748'), deep = std('#2c2566'), trim = std('#6f62c8'), warm = std('#e8872a', { emissive: '#ff8a1f', emissiveIntensity: 0.35 }), red = std('#b52d4a'), glow = std('#5cecff', { emissive: '#35d6ff', emissiveIntensity: 0.8 });
  for (let i = -9; i <= 9; i++) box(i % 2 ? deep : std('#322a72'), i * 1.02, 3.2, -4.2, 1, 9, 0.12);
  for (let i = -9; i <= 9; i++) box(i % 2 ? std('#3a2f63') : std('#443873'), i * 1.02, -0.68, 1, 1, 0.12, 12);
  box(trim, 0, -0.35, -4.05, 20, 0.35, 0.12); box(trim, 0, 5.7, -4.05, 20, 0.22, 0.16);
  // The wardrobe: a deep box, two open doors, a lit rail
  box(dark, 0, 1.75, -3.5, 2.2, 4.7, 0.3); for (const s of [-1, 1]) { box(trim, s * 1.12, 1.75, -3, 0.14, 4.9, 1.1); const door = new THREE.Group(); door.position.set(s * 1.2, 1.75, -2.45); door.rotation.y = s * -0.75; g.add(door); box(wood, s * 0.6, 0, 0, 1.2, 4.8, 0.12, door); box(deep, s * 0.6, 0, 0.07, 0.9, 4.3, 0.04, door); for (let k = 0; k < 3; k++) box(trim, s * 0.6, 1.5 - k * 0.22, 0.1, 0.6, 0.07, 0.03, door); }
  box(trim, 0, 4.2, -3, 2.5, 0.2, 1.2); box(glow, 0, 3.98, -2.6, 1.9, 0.08, 0.08); box(wood, 0, -0.55, -3, 2.5, 0.25, 1.2);
  [['bolt', -0.8], ['flame', -0.4], ['ice', 0.4], ['axe', 0.8]].forEach(([id, x]) => { const b = blade(id); b.rotation.set(-Math.PI / 2, 0, 0); b.position.set(x, 2.75, -2.8); b.scale.setScalar(0.8); g.add(b); });
  // Beyond the wardrobe: a chest, a bench and paper lamps, for wide screens
  for (const s of [-1, 1]) { const rope = box(dark, s * 1.3, 5, -2.2, 0.04, 5, 0.04), lamp = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 12), warm); lamp.scale.y = 1.2; lamp.position.set(s * 1.3, 2.62, -2.2); g.add(lamp); for (const [y, a] of [[-0.12, 0.19], [0, 0.215], [0.12, 0.19]]) { const hoop = new THREE.Mesh(new THREE.TorusGeometry(a, 0.014, 6, 28).rotateX(Math.PI / 2), red); hoop.position.set(s * 1.3, 2.62 + y, -2.2); g.add(hoop); } for (const y of [-0.26, 0.26]) box(dark, s * 1.3, 2.62 + y, -2.2, 0.2, 0.06, 0.2); rope.position.y = 5.4; box(red, s * 4.6, 0, -2.9, 1.7, 1, 1); box(trim, s * 4.6, 0.55, -2.9, 1.8, 0.14, 1.1); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 12, 40), trim), moon = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), std('#8fb8ff', { emissive: '#5f8fe8', emissiveIntensity: 0.6 })); for (const s of [-1, 1]) { const a = ring.clone(), b = moon.clone(); a.position.set(s * 4.6, 3, -4); b.position.set(s * 4.6, 3, -4.05); g.add(a, b); }
  return g;
}
const WATER = `uniform float t;uniform vec3 a,b,c,s,f;varying vec3 w;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.3);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
void main(){vec2 p=w.xz+30.;p.x+=t*.12;p.y+=.12*sin(p.x*1.3+t*.8);float v=n(p*vec2(.8,1.6))*.65+n(p*vec2(1.9,3.8)-t*.15)*.35;vec3 o=mix(a,b,smoothstep(.34,.4,v));o=mix(o,c,.85*smoothstep(.02,.01,abs(v-.6)));
float d=length(w.xz);o=mix(o,c,.9*smoothstep(.05,.0,abs(d-3.02-.1*sin(atan(w.z,w.x)*9.+t*1.6))));float g=smoothstep(1.7,.0,abs(w.x))*smoothstep(-1.,-14.,w.z);o=mix(o,s,g*step(.52,n(p*vec2(.7,5.)-t*.4))*.9);o=mix(o,f,smoothstep(-5.,-18.,w.z)*.75);gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`;

// ninja: the player's own ninja, which is lent to the stage while the shop is open. calm: no moving scenery
export function createStage(ninja, calm) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 0.1, 80), home = new THREE.Group(), N = ninja.root, J = ninja.joints, S = 1.25; home.scale.setScalar(S); scene.add(home);
  const hemi = new THREE.HemisphereLight(), lamp = (x, y, z) => { const d = new THREE.DirectionalLight('#fff', 1); d.position.set(x, y, z); scene.add(d); return d; }, key = lamp(-3.2, 5.5, 5), rimA = lamp(4.5, 3, -4), rimB = lamp(-5, 2, -3.5); scene.add(hemi);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4 });
  let set = null, city = '', stance = null, kept = null, spin = 0, speed = 0, drag = null, from = null, born = 0, now = 0, sparks = [];
  const free = o => { scene.remove(o.g); o.g.traverse(m => { if (m.isSprite) return m.material.dispose(); if (!m.isMesh) return; m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); }); o.soft.dispose(); o.sky.dispose(); };
  const build = id => {
    if (city === id) return; if (set) free(set); city = id; const c = LOOK[id], inside = id === 'room', w = WORLDS.find(k => k.id === id) || WORLDS[0], g = new THREE.Group(), k = c.key || 1; set = { g, sky: sky(c), c };
    const add = o => { g.add(o); return o; }, R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(99);
    scene.background = set.sky; scene.fog = new THREE.Fog(c.sky[2], 16, 40); hemi.color.set(c.light); hemi.groundColor.set(c.ridge[1]); hemi.intensity = 0.85 * k; key.color.set(c.light); key.intensity = 2.15 * k; rimA.color.set(c.rim); rimA.intensity = 1.4 * k; rimB.color.set(c.mote[1]); rimB.intensity = 0.9 * k;
    const U = set.U = { t: { value: 0 }, a: { value: new THREE.Color(w.deep) }, b: { value: new THREE.Color(w.water) }, c: { value: new THREE.Color(w.foam) }, s: { value: new THREE.Color(c.sun) }, f: { value: new THREE.Color(c.sky[2]) } };
    if (!inside) add(new THREE.Mesh(new THREE.PlaneGeometry(70, 44).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: WATER }))).position.y = -0.62;
    const base = new THREE.Group(), stone = std(c.stone), low = std(mix(c.stone, '#000000', 0.4)), gold = std(c.gold, { metalness: 0.35, roughness: 0.3, emissive: c.gold, emissiveIntensity: 0.28 }); for (const [m, a, b, h, y] of [[low, 2.55, 2.8, 0.3, -0.5], [gold, 2.5, 2.5, 0.05, -0.33], [stone, 2.15, 2.4, 0.28, -0.19], [gold, 2.12, 2.12, 0.05, -0.045]]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 48), m); o.position.y = y; base.add(o); }
    draw(base); base.traverse(o => { if (o.isMesh && o.name !== 'ink') o.receiveShadow = true; }); add(base); const top = add(new THREE.Mesh(new THREE.CircleGeometry(2.08, 56).rotateX(-Math.PI / 2), std('#fff', { map: deck(c) }))); top.position.y = -0.015; top.receiveShadow = true;
    if (inside) { scene.fog = null; const o = room(c); draw(o); o.traverse(m => { if (m.isMesh && m.name !== 'ink') m.receiveShadow = true; }); add(o); }
    const make = inside ? null : id === 'valley' ? bamboo() : scenery(id), bank = std(w.bank), hill = new THREE.SphereGeometry(1, 20, 10);
    if (!inside) [[0, -2.7, -5.4, 1.15], [2, 3.3, -8.5, 1.5], [1, 2.75, -4.6, 1.1], [5, -3.7, -9, 1.5], [4, -2.6, -2.9, 0.62], [7, 4.9, -11, 1.6], [6, 2.7, -2.7, 0.62], [3, -5.6, -12, 1.7]].forEach(([n, x, z, s], i) => { const isle = add(new THREE.Mesh(hill, bank)); isle.scale.set(1.5 * s, 0.35, 1.1 * s); isle.position.set(x, -0.62, z); const o = make[n](i); draw(o); o.position.set(x, -0.32, z); o.rotation.y = i * 0.8; o.scale.multiplyScalar(s); add(o); });
    const glow = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    set.rings = [[1.18, 1.24, 0.95], [1.32, 1.345, 0.7]].map(([a, b, o]) => { const r = add(new THREE.Mesh(new THREE.RingGeometry(a, b, 64).rotateX(-Math.PI / 2), glow(c.rim, o))); r.position.y = 0.02; return r; });
    set.soft = picture(64, 64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
    const sprite = (color, opacity) => add(new THREE.Sprite(new THREE.SpriteMaterial({ map: set.soft, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    const aura = sprite(c.rim, 0.42); aura.position.set(0, 1.35, -1.4); aura.scale.set(5, 5.4, 1);
    set.motes = Array.from({ length: 34 }, (_, i) => { const m = sprite(c.mote[i % 3], 0.9), z = (R() - 0.5) * 5; m.scale.setScalar(0.04 + R() * 0.07); return { m, x: (R() - 0.5) * 5, y: R() * 4.4, z, v: 0.12 + R() * 0.25, p: R() * 6 }; });
    const petal = new THREE.Shape(); [[0, -0.5], [0.2, -0.12], [0.16, 0.26], [0, 0.5], [-0.16, 0.26], [-0.2, -0.12]].forEach((p, i) => petal[i ? 'lineTo' : 'moveTo'](...p)); const leaf = new THREE.ShapeGeometry(petal), tints = c.mote.map(color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false }));
    set.leaves = Array.from({ length: inside ? 0 : 22 }, (_, i) => { const m = add(new THREE.Mesh(leaf, tints[i % 3])), a = i * 0.9, r = 1.5 + R() * 1.4; m.scale.setScalar(0.1 + R() * 0.14); return { m, x: Math.sin(a) * r, y: R() * 4.4, z: Math.cos(a) * r * (i % 6 ? -1 : 0.8), v: 0.25 + R() * 0.3, p: R() * 6 }; });
    scene.add(g); aspect();
  };
  // The sky covers the screen whatever its shape
  const aspect = () => { if (!set) return; const a = cam.aspect / (512 / 1108), t = set.sky; if (a > 1) { t.repeat.set(1, 1 / a); t.offset.set(0, Math.min(1 - 1 / a, 0.62 - 0.5 / a)); } else { t.repeat.set(a, 1); t.offset.set((1 - a) / 2, 0); } };
  const relax = () => { if (kept) for (const [j, q, s] of kept) { J[j].quaternion.copy(q); J[j].scale.copy(s); } kept = stance = null; };
  return {
    scene, cam, home, get rim() { return set.c.rim; },
    open(top) { from = N.parent; home.add(N); home.position.y = -top * S; spin = 0.25; speed = 0; drag = null; },
    // Takes the ninja in, or gives it back, and leaves the scenery standing
    lend(on) { if (on) { from = N.parent; home.add(N); home.position.y = 0; } else { from?.add(N); from = null; } },
    close() { relax(); from?.add(N); from = null; for (const s of sparks) scene.remove(s.m); sparks = []; if (set) free(set); set = null; city = ''; scene.background = null; },
    // The city of a suit, or the given place, and a stance that shows it off when full is true
    show(suit, full, place, pose) { build(place || homeOf(suit)); relax(); if (!full) return; stance = STANCE[pose || STAND[suit.id] || 'proud']; kept = Object.keys({ ...stance, SwordHand: 1, SwordBack: 1 }).filter(j => J[j]).map(j => [j, J[j].quaternion.clone(), J[j].scale.clone()]); born = now; },
    // A finger on the stage turns the ninja
    grab(id, x) { drag = { id, x }; speed = 0; }, turn(id, x) { if (drag?.id !== id) return; const d = (x - drag.x) * 0.011; drag.x = x; spin += d; speed = d * 40; }, drop(id) { if (!drag || id !== undefined && drag.id !== id) return; drag = null; },
    burst(colors) { for (let i = 0; i < 26; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: set.soft, color: colors[i % colors.length], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })), a = i * 0.7; m.position.set(0, 1.2, 0.8); scene.add(m); sparks.push({ m, t: 0, v: new THREE.Vector3(Math.sin(a) * 2.6, 1.4 + Math.random() * 2.6, Math.cos(a) * 1.4) }); } },
    // Fits the ninja between two heights of the screen, given as parts of it. wide: room for a weapon beside it
    frame(y0, y1, aspectNow, wide) { cam.aspect = aspectNow; const t = Math.tan(cam.fov * Math.PI / 360) * 2, high = 2.85, V = Math.max(high / Math.max(0.12, y1 - y0), (wide ? 4 : 3.35) / aspectNow), d = V / t, mid = 1.22, y = mid - (0.5 - (y0 + y1) / 2) * V; cam.position.set(wide ? 0.5 : 0, y + d * 0.17, d * 0.985); cam.lookAt(cam.position.x, y, 0); cam.updateProjectionMatrix(); aspect(); },
    tick(dt, time) {
      now = time; if (!set) return spin; if (!drag) { speed *= Math.exp(-dt * 3); spin += speed * dt; const back = Math.atan2(Math.sin(0.12 - spin), Math.cos(0.12 - spin)); if (Math.abs(speed) < 0.25) spin += back * Math.min(1, dt * 0.9); }
      if (stance) { const b = Math.sin(time * 2.1) * 0.03, k = Math.min(1, (time - born) * 5), e = 1 - (1 - k) ** 3; for (const j in stance) if (J[j]) { const [x, y, z] = stance[j], q = J[j].rotation, s = /R$/.test(j) ? -1 : 1; q.set(x * e, y * e, z * e + (/^Arm/.test(j) ? b * s : 0)); } if (stance.hand) { J.SwordHand.scale.setScalar(1); J.SwordBack.scale.setScalar(0.001); } }
      const t = calm ? 0 : time; set.U.t.value = t; set.rings.forEach((r, i) => r.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.02));
      for (const o of set.motes) o.m.position.set(o.x + Math.sin(t * 0.7 + o.p) * 0.25, (o.y + t * o.v) % 4.4 - 0.4, o.z); for (const o of set.leaves) { o.m.position.set(o.x + Math.sin(t * 0.9 + o.p) * 0.35, 4 - (o.y + t * o.v) % 4.4, o.z); o.m.rotation.set(t * 0.9 + o.p, t * 0.6, o.p); }
      sparks = sparks.filter(s => { s.t += dt; s.v.y -= dt * 5; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(0.22 * (1 - s.t / 0.9)); if (s.t < 0.9) return true; scene.remove(s.m); s.m.material.dispose(); return false; }); return spin;
    }
  };
}
