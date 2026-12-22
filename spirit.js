// The special move: a river dragon rises out of the water, takes the ninja on its head and carries them ahead.
import * as THREE from 'three';
import { draw, foeTone, ink } from './ink.js';
import { horn } from './foes.js';

const LONG = 10.4, RINGS = 84, ROUND = 16, SPIKES = 30, std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, ...o }), V = (x, y, z) => new THREE.Vector3(x, y, z);
// How thick the body is at u, 0 at the neck and 1 at the tail
const thick = u => (0.33 + 0.12 * Math.sin(Math.min(1, u / 0.5) * Math.PI)) * (1 - Math.pow(u, 2.2) * 0.84);

// The skin: rows of scales on the back and wide plates on the belly. Across is the way round the body, from the belly up and down again
function skin() {
  const c = document.createElement('canvas'), W = c.width = 512, H = c.height = 128, x = c.getContext('2d'); x.fillStyle = '#17b3a4'; x.fillRect(0, 0, W, H);
  for (let j = -1; j < 5; j++) for (let i = -1; i < 17; i++) {
    const px = i * 32 + (j % 2 ? 16 : 0), py = j * 32, back = 1 - Math.min(1, Math.abs(px - W / 2) / 150);
    x.beginPath(); x.ellipse(px, py, 17, 30, 0, 0, Math.PI); x.closePath(); x.fillStyle = back > 0.45 ? '#0b7f8c' : back > 0.05 ? '#129c9a' : '#1fc7b0'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#075a6b'; x.stroke();
  }
  for (const s of [0, 1]) { const w = 92, a = s ? W - w : 0; x.fillStyle = '#ffe9a8'; x.fillRect(a, 0, w, H); x.fillStyle = '#e3ac55'; for (let j = 0; j < 4; j++) x.fillRect(a, j * 32, w, 7); x.fillStyle = '#075a6b'; x.fillRect(s ? a - 5 : a + w, 0, 5, H); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

export function buildSpirit() {
  const root = new THREE.Group(), lit = (c, e, k) => std(c, { emissive: e, emissiveIntensity: k }), scale = lit('#17b3a4', '#0a6f78', 0.35), deep = lit('#0b7f8c', '#064a58', 0.35), belly = lit('#ffe9a8', '#a86a10', 0.2), gold = lit('#ffc62e', '#8a4a00', 0.35), mane = lit('#ff5a3c', '#a81a10', 0.35), flame = lit('#ff9a3c', '#a83a10', 0.35), white = std('#fffbe8'), eye = lit('#ffe14a', '#ffb400', 0.8), black = std('#14060c'), red = std('#c4243a');
  const ball = new THREE.SphereGeometry(1, 20, 14), cone = new THREE.ConeGeometry(1, 1, 10), group = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const put = (p, g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, r = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(...r); o.castShadow = true; p.add(o); return o; };

  // ---- Head, facing +Z. The ninja stands behind the horns
  const head = group(root, 0, 0, 0), jaw = group(head, 0, -0.14, 0.18), whiskers = [], locks = [];
  put(head, ball, scale, 0, 0.02, 0, 0.45, 0.37, 0.52); put(head, ball, scale, 0, -0.01, 0.58, 0.29, 0.19, 0.56); put(head, ball, deep, 0, 0.15, 0.5, 0.15, 0.1, 0.52); put(head, ball, scale, 0, 0.07, 1.04, 0.23, 0.15, 0.15);
  put(head, ball, red, 0, -0.13, 0.55, 0.22, 0.06, 0.48); put(jaw, ball, scale, 0, -0.09, 0.4, 0.25, 0.09, 0.52); put(jaw, ball, belly, 0, -0.13, 0.36, 0.2, 0.08, 0.48); put(jaw, ball, red, 0, -0.02, 0.42, 0.18, 0.04, 0.42);
  put(jaw, horn([[0, -0.12, 0.72], [0, -0.32, 0.8], [0, -0.52, 0.66]], 0.09), mane);
  for (const s of [1, -1]) {
    // Eyes under heavy brows
    put(head, ball, eye, s * 0.3, 0.17, 0.37, 0.13, 0.125, 0.15, [0, s * 0.35, 0]); put(head, ball, black, s * 0.365, 0.175, 0.485, 0.034, 0.1, 0.04, [0, s * 0.5, 0]);
    put(head, horn([[s * 0.11, 0.2, 0.62], [s * 0.28, 0.33, 0.38], [s * 0.42, 0.42, 0.06], [s * 0.54, 0.54, -0.2]], 0.085), gold);
    put(head, ball, scale, s * 0.13, 0.15, 1.02, 0.095, 0.08, 0.11); put(head, ball, black, s * 0.14, 0.11, 1.125, 0.034, 0.024, 0.02);
    // Antlers
    put(head, horn([[s * 0.2, 0.3, -0.05], [s * 0.34, 0.62, -0.28], [s * 0.42, 0.86, -0.66], [s * 0.36, 1.06, -0.98]], 0.085), gold); put(head, horn([[s * 0.36, 0.66, -0.33], [s * 0.58, 0.84, -0.32], [s * 0.7, 1.06, -0.42]], 0.052), gold); put(head, horn([[s * 0.41, 0.84, -0.62], [s * 0.6, 0.98, -0.78], [s * 0.66, 1.16, -0.96]], 0.045), gold);
    // Teeth, the long ones in front
    for (const [z, l] of [[0.98, 0.19], [0.8, 0.1], [0.65, 0.1], [0.5, 0.08]]) put(head, cone, white, s * (0.18 + (1 - z) * 0.1), -0.13 - l * 0.4, z, 0.035, l, 0.035, [Math.PI, 0, 0]); for (const [z, l] of [[0.71, 0.13], [0.55, 0.07], [0.4, 0.07]]) put(jaw, cone, white, s * 0.19, l * 0.4, z, 0.03, l, 0.03);
    // A mane of flames along the cheeks
    for (let k = 0; k < 5; k++) { const g = group(head, s * (0.36 - k * 0.012), 0.2 - k * 0.12, -0.16), l = 1 - Math.abs(k - 1.5) * 0.13; put(g, horn([[0, 0, 0.1], [s * 0.26 * l, 0.02, -0.18], [s * 0.36 * l, 0.1 - k * 0.05, -0.55 * l], [s * 0.56 * l, 0.2 - k * 0.08, -0.86 * l]], 0.12), k % 2 ? flame : mane); locks.push([g, s, k]); }
    const w = group(head, s * 0.2, 0.04, 1); put(w, horn([[0, 0, 0], [s * 0.35, 0.16, 0.04], [s * 0.72, 0.02, -0.4], [s * 0.9, 0.2, -0.95], [s * 1.12, 0.06, -1.45]], 0.036, 22), gold); whiskers.push([w, s]);
  }

  // ---- Legs, and the flame at the end of the tail
  const legs = [[0.2, 1], [0.2, -1], [0.56, 1], [0.56, -1]].map(([u, s]) => {
    const g = group(root, 0, 0, 0), k = u < 0.4 ? 1.15 : 1, r = thick(u); g.scale.setScalar(k); put(g, ball, scale, s * r * 0.95, -0.1, 0, 0.17, 0.24, 0.26, [0.5, 0, s * 0.5]); put(g, ball, deep, s * (r + 0.17), -0.3, -0.17, 0.095, 0.1, 0.25, [0.35, 0, 0]);
    put(g, horn([[s * (r + 0.17), -0.24, -0.3], [s * (r + 0.24), -0.14, -0.5], [s * (r + 0.36), -0.12, -0.72]], 0.07), mane); const paw = group(g, s * (r + 0.18), -0.38, 0.03); put(paw, ball, scale, 0, 0, 0, 0.12, 0.08, 0.13); for (let i = -1; i < 2; i++) put(paw, horn([[i * 0.07, 0, 0.06], [i * 0.11, 0, 0.2], [i * 0.12, -0.12, 0.27]], 0.04), white); return { g, u, s };
  });
  const tail = group(root, 0, 0, 0); for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.2, l = 1.05 - Math.abs(k - 2) * 0.2; put(tail, horn([[0, 0, 0.12], [x * 0.9, 0.03, -0.25 * l], [x * 1.5, -0.02, -0.65 * l], [x * 1.2, 0.05, -l]], 0.11), k % 2 ? flame : mane); }
  draw(root);

  // ---- Body: one smooth skin along the path, and a crest of spikes. Both are laid anew in every frame
  const sheet = (n, uv, index) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); return g; };
  const uv = [], ix = [], sx = []; for (let j = 0; j <= RINGS; j++) for (let i = 0; i <= ROUND; i++) uv.push(i / ROUND, j / RINGS * 13); for (let j = 0; j < RINGS; j++) for (let i = 0; i < ROUND; i++) { const a = j * (ROUND + 1) + i, b = a + ROUND + 1; ix.push(a, b, b + 1, a, b + 1, a + 1); }
  for (let k = 0; k < SPIKES; k++) { const a = k * 4; sx.push(a, a + 1, a + 3, a, a + 3, a + 2, a + 1, a + 2, a + 3); }
  const body = sheet((RINGS + 1) * (ROUND + 1), uv, ix), crest = sheet(SPIKES * 4, null, sx), hide = foeTone(lit('#ffffff', '#0a4a50', 0.25)); hide.map = skin();
  for (const [g, m] of [[body, hide], [crest, foeTone(mane)]]) { const o = new THREE.Mesh(g, m), l = new THREE.Mesh(g, ink); o.castShadow = true; o.frustumCulled = l.frustumCulled = false; root.add(o, l); }

  root.name = 'Spirit'; root.visible = false;
  const a = V(), b = V(), P = Array.from({ length: RINGS + 1 }, () => V()), X = P.map(() => V()), Y = P.map(() => V()), Z = P.map(() => V()), up = V(0, 1, 0), m4 = new THREE.Matrix4();
  // at(d) gives the point d metres along the flight, before 0 and past the end too
  return { root, pose(at, d, t) {
    at(d + 0.5, a); at(d + 0.8, b); head.position.copy(a); if (b.distanceToSquared(a) > 1e-6) head.lookAt(b);
    jaw.rotation.x = 0.2 + Math.max(0, Math.sin(t * 5)) * 0.32; for (const [g, s] of whiskers) g.rotation.set(Math.sin(t * 4 + s) * 0.14, s * Math.sin(t * 3.2) * 0.12, 0); for (const [g, s, k] of locks) g.rotation.set(Math.sin(t * 8 - k) * 0.1, s * Math.sin(t * 9 - k * 0.8) * 0.12, 0);
    for (let j = 0; j <= RINGS; j++) { const s = j / RINGS * LONG, i = s / 0.42, k = Math.min(1, i / 4); at(d + 0.42 - s, P[j]); P[j].x += Math.sin(t * 7 - i * 0.55) * 0.17 * k; P[j].y += Math.cos(t * 6 - i * 0.6) * 0.11 * k; }
    for (let j = 0; j <= RINGS; j++) { Z[j].subVectors(P[Math.max(0, j - 1)], P[Math.min(RINGS, j + 1)]).normalize(); X[j].crossVectors(up, Z[j]); if (X[j].lengthSq() < 1e-4) X[j].set(1, 0, 0); X[j].normalize(); Y[j].crossVectors(Z[j], X[j]); }
    const p = body.attributes.position, q = crest.attributes.position;
    for (let j = 0, n = 0; j <= RINGS; j++) { const r = thick(j / RINGS); for (let i = 0; i <= ROUND; i++, n++) { const w = i / ROUND * Math.PI * 2, x = Math.sin(w) * r, y = -Math.cos(w) * r * 0.96; p.setXYZ(n, P[j].x + X[j].x * x + Y[j].x * y, P[j].y + X[j].y * x + Y[j].y * y, P[j].z + X[j].z * x + Y[j].z * y); } }
    for (let k = 0; k < SPIKES; k++) {
      const f = 4 + k * (RINGS - 8) / SPIKES, j = Math.floor(f), e = Math.min(RINGS, j + 3), r = thick(j / RINGS), r2 = thick(e / RINGS), h = (k % 2 ? 0.75 : 1) * (0.14 + r * 0.6), dot = (n, o, i, x, y) => q.setXYZ(k * 4 + n, P[i].x + X[i].x * x + Y[i].x * y + o * Z[i].x, P[i].y + X[i].y * x + Y[i].y * y + o * Z[i].y, P[i].z + X[i].z * x + Y[i].z * y + o * Z[i].z);
      dot(0, 0, j, 0, r * 0.9); dot(1, 0, e, r2 * 0.22, r2 * 0.85); dot(2, 0, e, r2 * -0.22, r2 * 0.85); dot(3, -h * 0.7, e, 0, r2 + h);
    }
    for (const g of [body, crest]) { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }
    const sit = (g, u) => { const j = Math.round(u * RINGS); g.position.copy(P[j]); g.quaternion.setFromRotationMatrix(m4.makeBasis(X[j], Y[j], Z[j])); }; legs.forEach(({ g, u, s }, i) => { sit(g, u); g.rotateX(Math.sin(t * 5 + i * 1.7) * 0.22); }); sit(tail, 1); tail.rotateY(Math.sin(t * 7 - 13) * 0.3);
  } };
}
