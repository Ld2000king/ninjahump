// The player's ninja in manga style: flat shading, an ink outline and a drawn face. It stands on the joints and the animations of
// ninja.js, and keeps the names of its meshes (joint_material), so every outfit, blade and clip made for that body fits this one too.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildNinja, CLANS } from './ninja.js';

const R = 0.46, H = Math.PI / 2, { sin, cos, abs, sqrt, exp, atan2 } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// What the ink and the light along the edges look like. night is for the Night Spirit outfit
const INK = { day: { ink: '#140f24', edge: '#9fb4ff', glow: 0.4 }, night: { ink: '#2fc4e6', edge: '#56dcff', glow: 0.95 } };

// A sheet of points from f(u, v), both 0..1
const sheet = (nu, nv, f) => {
  const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.push(q.x, q.y, q.z); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; ix.push(a, a + 1, c + 1, a, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
// Joins the normals along the seam of a sheet that goes all the way round
const seamless = (g, nu) => { const n = g.attributes.normal, a = V(), b = V(); for (let i = 0; i < n.count; i += nu + 1) { a.fromBufferAttribute(n, i).add(b.fromBufferAttribute(n, i + nu)).normalize(); n.setXYZ(i, a.x, a.y, a.z); n.setXYZ(i + nu, a.x, a.y, a.z); } return g; };
const bend = (g, f) => { const p = g.attributes.position, q = V(); for (let i = 0; i < p.count; i++) { f(q.fromBufferAttribute(p, i)); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
const lathe = (pts, rows, n) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(q => new THREE.Vector2(...q))).getPoints(rows), n);
const move = (g, p, r = [0, 0, 0], s = [1, 1, 1]) => g.applyMatrix4(new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s)));
// Faces outward, whichever way it was built: the ink needs that
const outward = g => {
  g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), p = g.attributes.position, n = g.attributes.normal, a = V(), b = V(); let k = 0; for (let i = 0; i < p.count; i++) k += a.fromBufferAttribute(p, i).sub(c).dot(b.fromBufferAttribute(n, i));
  if (k < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; } return g;
};
const dir = (az, el) => V(sin(az) * cos(el), sin(el), cos(az) * cos(el)), onHead = (d, k) => V(d.x * R * 1.05 * k, 0.4 + d.y * R * 0.96 * k, d.z * R * k);

// The face is a drawing. eyes: a colour for eyes that only glow
function drawFace(x, { skin, eyes, white = '#fffdf8' }, light) {
  const line = '#1b1220', w = 112, h = eyes ? 58 : 88, inner = eyes ? 16 : 8, flat = light ? '#000' : null, dusk = '#' + new THREE.Color(skin).multiplyScalar(0.5).getHexString();
  const g = x.createLinearGradient(0, 60, 0, 470); g.addColorStop(0, flat || dusk); g.addColorStop(0.42, flat || skin); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); if (light && !eyes) return;
  for (const s of [1, -1]) {
    if (!eyes) { const b = x.createRadialGradient(512 + s * 290, 370, 5, 512 + s * 290, 370, 95); b.addColorStop(0, '#ff7a5a55'); b.addColorStop(1, '#ff7a5a00'); x.fillStyle = b; x.fillRect(0, 0, 1024, 512); }
    x.save(); x.translate(512 + s * 205, 270); x.scale(s, 1);
    const eye = () => { x.beginPath(); x.moveTo(-w, inner); x.bezierCurveTo(-w * 0.7, inner * 0.6 - h, w * 0.35, -h * 1.45, w, -h * 0.42); x.bezierCurveTo(w * 1.02, h * 0.5, w * 0.4, h * 1.05, -w * 0.15, h); x.bezierCurveTo(-w * 0.65, h * 0.95, -w * 0.92, h * 0.6, -w, inner); x.closePath(); };
    if (eyes) { x.shadowColor = x.fillStyle = eyes; x.shadowBlur = 38; eye(); x.fill(); x.fill(); x.shadowBlur = 0; x.fillStyle = '#f2ffff'; x.save(); x.scale(0.93, 0.9); eye(); x.fill(); x.restore(); x.restore(); continue; }
    x.save(); eye(); x.fillStyle = white; x.fill(); x.clip();
    const ix = -13, iy = 2, r = 76, q = x.createLinearGradient(0, iy - r, 0, iy + r); q.addColorStop(0, '#3a1410'); q.addColorStop(1, '#ff7a35'); const disc = (a, b, c, d, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, c, d, 0, 0, 7); x.fill(); };
    disc(ix, iy, r * 0.86, r, q); x.lineWidth = 7; x.strokeStyle = '#3a1410'; x.stroke(); disc(ix, iy, r * 0.42, r * 0.52, '#0b0810'); disc(ix + s * r * 0.34, iy - r * 0.42, r * 0.27, r * 0.32, '#fff'); disc(ix - s * r * 0.36, iy + r * 0.48, r * 0.13, r * 0.13, '#ffffffbb'); x.restore();
    // Lid and brow
    x.fillStyle = x.strokeStyle = line; x.beginPath(); x.moveTo(-w - 4, 12); x.bezierCurveTo(-w * 0.7, -h - 7, w * 0.35, -h * 1.45 - 26, w + 30, -h * 0.42 - 20); x.bezierCurveTo(w * 0.9, -h * 0.6, w * 0.35, -h * 1.4, -w * 0.55, 5 - h * 0.72); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-w * 0.95, -104); x.quadraticCurveTo(w * 0.2, -157, w * 1.15, -153); x.lineTo(w, -144); x.quadraticCurveTo(w * 0.1, -126, -w * 0.95, -78); x.closePath(); x.fill(); x.lineWidth = 8; x.lineJoin = 'round'; x.stroke(); x.restore();
  }
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return [t, c.getContext('2d')]; };

export function buildHero(clan = CLANS[0]) {
  const N = buildNinja(clan), J = N.joints, M = N.materials, edge = { value: new THREE.Color() }, glow = { value: 0 };
  // ---- Materials: three flat tones, and a little light along the edges
  const tones = new THREE.DataTexture(new Uint8Array([105, 180, 255].flatMap(v => [v, v, v, 255])), 3, 1); tones.minFilter = tones.magFilter = THREE.NearestFilter; tones.needsUpdate = true;
  const toon = m => {
    const t = new THREE.MeshToonMaterial({ name: m.name, color: m.color, gradientMap: tones, side: m.side, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, vertexColors: m.vertexColors, map: m.map }); t.flatShading = m.flatShading;
    t.onBeforeCompile = s => {
      s.uniforms.edgeC = edge; s.uniforms.edgeK = glow;
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 edgeC;\nuniform float edgeK;\nvoid main() {').replace('#include <opaque_fragment>', 'float rim = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.) * smoothstep(-.35, .6, normal.y * .7 + normal.x * .5);\noutgoingLight += edgeC * rim * edgeK;\n#include <opaque_fragment>');
    };
    t.customProgramCacheKey = () => 'hero'; return t;
  };
  for (const k in M) M[k] = toon(M[k]);
  const [faceT, faceX] = canvas(1024, 512), [litT, litX] = canvas(512, 256), [plateT, px] = canvas(256, 100); litX.scale(0.5, 0.5);
  // deep: flaps of the coat. mask: the cloth over the nose, a shade under the hood
  Object.assign(M, { deep: toon(M.suit), mask: toon(M.suit), face: toon(new THREE.MeshToonMaterial({ name: 'face', map: faceT })), plate: toon(new THREE.MeshToonMaterial({ name: 'plate', map: plateT })) }); M.face.emissiveMap = litT; M.face.emissive.set('#fff');
  { const g = px.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#cfd9e6'); g.addColorStop(1, '#93a0b6'); px.fillStyle = g; px.fillRect(0, 0, 256, 100); px.strokeStyle = px.fillStyle = '#262c5a'; px.lineWidth = 5; px.strokeRect(7, 7, 242, 86); px.lineWidth = 8; px.lineCap = 'round';
    for (let k = 0; k < 3; k++) { px.beginPath(); for (let i = 0; i <= 30; i++) px.lineTo(83 + i * 3, 33 + k * 17 + sin(i / 10 * Math.PI) * 7); px.stroke(); } for (const q of [26, 230]) { px.beginPath(); px.arc(q, 50, 7, 0, 7); px.fill(); } }

  // ---- Shapes. The wrist and shin wraps, the katana and the shuriken stay as they were
  const keep = /^(Fore|SwordBack|Sheath|SwordHand|Shuriken)|^Shin._wrap/; for (const j in J) for (const o of [...J[j].children]) if (o.isMesh) { if (keep.test(o.name)) o.material = M[o.name.split('_')[1]]; else { J[j].remove(o); o.geometry.dispose(); } }
  const parts = new Map(), add = (j, m, g, ...at) => { if (!g.index) g = mergeVertices(g); if (at.length) move(g, ...at); const k = j + '_' + m; if (!parts.has(k)) parts.set(k, []); parts.get(k).push(outward(g)); };
  const ball = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), pill = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8);

  // Head: the hood runs from the rim of the opening round to the back
  add('Head', 'face', sheet(20, 10, (u, v) => onHead(dir((u - 0.5) * 2.1, (v - 0.5) * 0.98 - 0.02), 1)));
  add('Head', 'suit', seamless(sheet(48, 20, (u, v) => {
    const a = u * Math.PI * 2, c = cos(a), s = sin(a), k = (abs(c / 0.93) ** 3 + abs(s / 0.345) ** 3) ** (-1 / 3), t = v < 0.2 ? v * v * 0.8 : 0.032 + (v - 0.2) * 1.21, psi = k + t * (Math.PI - k), d = V(sin(psi) * c, sin(psi) * s, cos(psi));
    const q = onHead(d, 0.985 + 0.095 * ease(0, 0.025, t) - 0.02 * ease(0.03, 0.12, t)); q.z -= ease(0.2, 1, d.y) * ease(0.5, -0.7, d.z) * 0.045;
    return q.addScaledVector(d, 0.006 * sin(d.x * 13 + d.y * 8) * sin(d.y * 11 - d.z * 5) * ease(0.05, 0.3, t));
  }), 48));
  const top = az => -0.2 + 0.115 * exp(-az * az * 9) - 0.05 * abs(az);
  add('Head', 'mask', sheet(34, 16, (u, v) => {
    const az = (u - 0.5) * 2.9, t = v ** 1.3, el = top(az) + (-1.25 - top(az)) * t, rim = Math.min(ease(0, 0.06, t), ease(0, 0.05, Math.min(u, 1 - u)));
    return onHead(dir(az, el), 1.012 + 0.07 * rim + 0.05 * exp(-az * az * 16 - ((el + 0.22) * 5) ** 2) + 0.011 * sin((t * 3.4 + abs(az) ** 1.4 * 0.55) * Math.PI * 2) * ease(0.05, 0.5, abs(az) + 0.12) * ease(0, 0.12, t) * (1 - t * 0.6));
  }));
  const bandAt = (az, s) => 0.47 - 0.03 * cos(az) + s;
  add('Head', 'accent', seamless(sheet(48, 6, (u, v) => { const az = (u * 2 - 1) * Math.PI, s = -cos(v * Math.PI); return onHead(dir(az, bandAt(az, s * 0.135)), 1.062 + 0.036 * sqrt(1 - s ** 4)); }), 48));
  add('Head', 'accent', ball(0.07), [0, 0.6, -0.51], undefined, [1.25, 0.95, 0.8]);
  add('Head', 'plate', sheet(14, 6, (u, v) => { const az = (u - 0.5) * 0.95, e = Math.min(ease(0, 0.08, u), ease(0, 0.08, 1 - u), ease(0, 0.17, v), ease(0, 0.17, 1 - v)); return onHead(dir(az, bandAt(az, (v * 2 - 1) * 0.115)), 1.085 + 0.04 * e); }));

  // Body: a coat with a crossed collar, a scarf in rolls and a sash
  const trunk = [[0, -0.1], [0.2, -0.08], [0.232, 0.03], [0.262, 0.16], [0.288, 0.28], [0.262, 0.37], [0.17, 0.44], [0, 0.47]], line = new THREE.SplineCurve(trunk.slice(2, 7).map(q => new THREE.Vector2(...q))).getPoints(40), wide = y => line.reduce((a, c) => abs(c.y - y) < abs(a.y - y) ? c : a).x;
  add('Chest', 'suit', bend(lathe(trunk, 16, 28), q => { const k = 1 + 0.03 * sin(q.y * 34 + abs(atan2(q.x, q.z)) * 4) * ease(0.3, -0.02, q.y); q.x *= k; q.z *= 0.8 * k; }));
  for (const [s, off] of [[-1, 0.022], [1, 0.034]]) add('Chest', 'dark', sheet(6, 16, (u, v) => { const w = (u - 0.5) * 0.14, x = s * (0.15 - 0.3 * v) + w * 0.8, y = 0.42 - 0.4 * v + w * 0.6 * s, r = wide(y); return V(x, y, 0.8 * sqrt(Math.max(0.0004, r * r - x * x)) - 0.004 + off * sqrt(1 - abs(u * 2 - 1) ** 5)); }));
  for (const [r, t, y, w, d, ph] of [[0.195, 0.07, 0.47, 1.12, 0.98, 0], [0.215, 0.06, 0.395, 1.13, 1.02, 2]]) add('Chest', 'accent', bend(new THREE.TorusGeometry(r, t, 9, 36), q => { const a = atan2(q.y, q.x), k = 1 + 0.05 * sin(a * 5 + ph) + 0.025 * sin(a * 9 + q.z * 30); q.x *= w * k; q.y *= d * k; q.z *= 1 + 0.18 * sin(a * 3 + ph); }), [0, y, 0.012], [H + 0.09, 0, 0]);
  add('Hips', 'suit', lathe([[0, 0.17], [0.2, 0.16], [0.25, 0.08], [0.262, -0.02], [0.24, -0.12], [0.15, -0.17], [0, -0.18]], 12, 24), [0, 0, 0], undefined, [1, 1, 0.82]);
  for (const s of [1, -1]) {
    add('Hips', 'deep', sheet(8, 6, (u, v) => { const x = (u - 0.5) * (0.25 + 0.07 * v); return V(x, 0.05 - 0.31 * v, s * (0.216 + 0.05 * v + 0.012 * sin(u * Math.PI * 3) * v - 0.12 * x * x)); }));
    add('Hips', 'accent', sheet(8, 1, (u, v) => { const x = (u - 0.5) * 0.325; return V(x, -0.225 - 0.035 * v, s * (0.27 + 0.012 * sin(u * Math.PI * 3) - 0.12 * x * x)); }));
  }
  for (let k = 0; k < 3; k++) add('Hips', 'accent', new THREE.TorusGeometry(0.243 + 0.006 * (k % 2), 0.03, 7, 28), [0, 0.035 + k * 0.042, 0], [H, (k - 1) * 0.05, 0], [1.03, 0.87, 1]);
  add('Hips', 'accent', new RoundedBoxGeometry(0.1, 0.1, 0.07, 2, 0.03), [0.09, 0.075, 0.236]); for (const [x, r, l] of [[0.075, -0.16, 0.27], [0.12, 0.2, 0.22]]) add('Hips', 'accent', sheet(4, 6, (u, v) => V((u - 0.5) * (0.05 + 0.045 * v), -l * v, 0.02 * sin(v * 5 + u * 2))), [x, 0.04, 0.262], [-0.12, 0, r]);

  for (const [S, s] of [['L', 1], ['R', -1]]) {
    add('Arm' + S, 'suit', bend(lathe([[0, 0.1], [0.09, 0.085], [0.125, 0.02], [0.12, -0.1], [0.118, -0.2], [0.09, -0.27], [0, -0.285]], 14, 16), q => { const k = 1 + 0.045 * sin(q.y * 55 + atan2(q.x, q.z) * 2) * ease(0.02, -0.12, q.y); q.x *= k; q.z *= k; }));
    add('Arm' + S, 'dark', seamless(sheet(20, 6, (u, v) => { const a = u * Math.PI * 2, e = 1.45 * (1 - v), r = 0.148 + 0.012 * ease(0.75, 1, v); return V(cos(a) * cos(e) * r + s * 0.018, sin(e) * r * 0.92 - 0.035, sin(a) * cos(e) * r * 1.04); }), 20), [0, 0, 0], [0, 0, s * -0.3]);
    add('Hand' + S, 'dark', ball(0.078), [0, -0.035, 0], undefined, [0.82, 1.05, 1.05]); for (let k = 0; k < 4; k++) add('Hand' + S, 'dark', pill(0.024, 0.045), [s * -0.012, -0.012 - k * 0.034, k === 3 ? 0.054 : 0.066], [0, 0, H]); add('Hand' + S, 'dark', pill(0.025, 0.05), [s * -0.052, -0.012, 0.045], [0.95, 0, s * 0.3]);
    add('Leg' + S, 'suit', bend(lathe([[0, 0.1], [0.09, 0.08], [0.135, 0], [0.158, -0.12], [0.172, -0.25], [0.155, -0.35], [0.1, -0.41], [0, -0.42]], 14, 22), q => { const a = atan2(q.x, q.z), k = 1 + 0.05 * sin(a * 6 + q.y * 9) * ease(-0.02, -0.25, q.y); q.x *= k; q.z *= k; }));
    add('Shin' + S, 'suit', bend(lathe([[0, 0.09], [0.1, 0.07], [0.145, -0.01], [0.135, -0.08], [0.09, -0.12], [0, -0.13]], 9, 20), q => { const k = 1 + 0.045 * sin(atan2(q.x, q.z) * 7); q.x *= k; q.z *= k; }));
    for (const [x, w, l] of [[-0.047, 0.8, 1], [0.034, 1.12, 0.95]]) add('Foot' + S, 'dark', bend(ball(0.1, 16, 10), q => { const f = ease(-0.02, 0.1, q.z); q.x = q.x * 0.72 * w + s * x * f; q.y = Math.max(q.y * (0.95 - 0.42 * f), -0.062) - 0.012 - f * 0.012; q.z = q.z * 1.15 + f * 0.105 * l; }));
    add('Foot' + S, 'wrap', new RoundedBoxGeometry(0.18, 0.028, 0.31, 2, 0.013), [0, -0.088, 0.05]);
  }
  for (const [k, list] of parts) { const [j, m] = k.split('_'), o = new THREE.Mesh(mergeGeometries(list), M[m]); o.name = k; o.castShadow = o.receiveShadow = m !== 'face'; if (/^(deep|mask|plate|face)$/.test(m) || m === 'accent' || m === 'dark') o.material.side = THREE.DoubleSide; J[j].add(o); }

  // ---- Ink: a slightly bigger copy, inside out. One for all the still parts of a joint, so that it costs few draw calls
  const ink = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .014;'); };
  const outline = (home, meshes) => {
    const list = meshes.map(o => { o.updateMatrix(); const s = o.geometry, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(s.attributes.position.array), 3)); if (s.attributes.normal) g.setAttribute('normal', s.attributes.normal.clone()); g.setIndex(s.index ? [...s.index.array] : Array.from({ length: s.attributes.position.count }, (_, i) => i)); if (!s.attributes.normal) g.computeVertexNormals();
      if (o.matrix.determinant() < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; } return g.applyMatrix4(o.matrix); });
    const m = new THREE.Mesh(mergeGeometries(list), ink); m.name = 'ink'; list.forEach(g => g.dispose()); home.add(m); return m;
  };
  // Anything put on later gets the same look: flat tones, and ink around what is solid
  const known = new Map(), flat = o => o.traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) { if (!known.has(m.material)) known.set(m.material, toon(m.material)); m.material = known.get(m.material); } });
  const solid = o => o.isMesh && o.material !== ink && !o.material.transparent && !o.material.isMeshBasicMaterial && !(o.material.emissiveIntensity > 1 && o.material.emissive?.getHex());
  const dress = list => {
    const made = [], still = new Map(); list.forEach(flat);
    for (const o of list) { if (solid(o) && o.parent) { if (!still.has(o.parent)) still.set(o.parent, []); still.get(o.parent).push(o); } const groups = []; o.traverse(g => { if (g !== ink && (g !== o || !g.isMesh)) groups.push(g); }); for (const g of groups) { const inside = g.children.filter(solid); if (inside.length) outline(g, inside); } }
    for (const [home, l] of still) made.push(outline(home, l)); return made;
  };
  for (const j in J) if (j !== 'Shuriken') { const l = J[j].children.filter(o => solid(o) && !/_(face|plate)$/.test(o.name)); if (l.length) outline(J[j], l); }

  // ---- Cloth: one smooth ribbon along each chain of joints
  const around = 8, rows = 14, m4 = new THREE.Matrix4(), T = V(), Z = V(), X = V(), q = V();
  const ribbons = [[['Scarf1', 'Scarf2', 'Scarf3', 'Scarf4', 'Scarf5'], 0.13, 0.3, 1], [['TailL1', 'TailL2'], 0.055, 0.115, 0.35], [['TailR1', 'TailR2'], 0.055, 0.115, 0.35]].map(([names, w0, w1, wave]) => {
    const g = sheet(around, rows, (u, v) => V(u, v, 0)); g.index.array.reverse(); const o = new THREE.Mesh(g, M.accent), l = new THREE.Mesh(g, ink); o.name = names[0] + '_accent'; l.name = 'ink'; o.castShadow = true; o.frustumCulled = l.frustumCulled = false; J[names[0]].add(o, l);
    return { names, w0, w1, wave, g, pts: [...names, 0].map(() => V()), side: [...names, 0].map(() => V()) };
  });
  for (const r of ribbons) r.curve = new THREE.CatmullRomCurve3(r.pts);
  const drape = (t = 0) => {
    for (const r of ribbons) {
      const n = r.names.length, P = r.g.attributes.position; m4.identity();
      for (let i = 0; i <= n; i++) { if (i && i < n) { const o = J[r.names[i]]; o.updateMatrix(); m4.multiply(o.matrix); } r.pts[i].set(0, i === n ? -0.235 : 0, 0).applyMatrix4(m4); r.side[i].set(1, 0, 0).transformDirection(m4); }
      for (let j = 0; j <= rows; j++) {
        const v = j / rows, f = Math.min(v * n, n - 0.001), i = Math.floor(f), w = r.w0 + (r.w1 - r.w0) * sqrt(v); r.curve.getPoint(v, q); r.curve.getTangent(v, T); X.lerpVectors(r.side[i], r.side[i + 1], f - i).normalize(); Z.crossVectors(X, T).normalize();
        for (let k = 0; k <= around; k++) { const a = k / around * Math.PI * 2, u = cos(a) / 2, h = 0.011 * sin(a) + r.wave * ease(0, 0.25, v) * (0.028 * sin(u * 9 + v * 4 + t * 2) + 0.02 * cos(u * 15)); P.setXYZ(j * (around + 1) + k, q.x + X.x * u * w + Z.x * h, q.y + X.y * u * w + Z.y * h, q.z + X.z * u * w + Z.z * h); }
      }
      P.needsUpdate = true; r.g.computeVertexNormals();
    }
  };
  // ---- Colours that follow from the outfit's: c is the outfit or the clan, body and hood the materials it dyed
  let drawn = ''; const plate = J.Head.getObjectByName('Head_plate');
  const dye = (c = clan, body = M.suit, hood = M.suit, own = true) => {
    M.deep.color.copy(body.color).lerp(M.dark.color, 0.55); M.mask.color.copy(hood.color).lerp(M.dark.color, 0.3); plate.visible = own;
    const look = INK[c.night ? 'night' : 'day']; ink.color.set(look.ink); edge.value.set(look.edge); glow.value = look.glow;
    const f = { skin: c.skin || '#f6c49b', eyes: c.eyes, white: c.eyes ? undefined : c.white }, key = JSON.stringify(f); if (key === drawn) return; drawn = key;
    drawFace(faceX, f); drawFace(litX, f, true); M.face.emissiveIntensity = f.eyes ? 1 : 0; faceT.needsUpdate = litT.needsUpdate = true;
  };
  dye(); drape(); return { ...N, toon, dress, flat, drape, dye };
}
