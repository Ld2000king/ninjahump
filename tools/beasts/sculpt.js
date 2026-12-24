// Sculpting: a body is one smooth skin made of blended volumes, with colour, shade and stars worked out at every point
import * as THREE from 'three';
export const C = c => new THREE.Color(c), mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), h = (a, b, c) => hash(X + a, Y + b, Z + c); return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w); };
// Distance to the border between cells, 0 on the border
export const cells = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const p = X + i, q = Y + j, r = Z + k, d = Math.hypot(p + 0.2 + hash(p, q, r) * 0.6 - x, q + 0.2 + hash(r, p, q) * 0.6 - y, r + 0.2 + hash(q, r, p) * 0.6 - z); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
export const curve = (pts, n = 14) => new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal').getPoints(n);
const along = (rs, t) => { const f = t * (rs.length - 1), i = Math.min(rs.length - 2, Math.floor(f)); return mix(rs[i], rs[i + 1], f - i); };

export class Body {
  constructor() { this.p = []; this.bump = null; this.paint = null; }
  add(f, c, o = {}) { this.p.push({ f, c: C(c), k: o.k ?? 0.08, sym: !!o.sym, cut: !!o.cut, glow: o.glow || 0, sky: o.sky ?? 1, tag: o.tag || '' }); return this; }
  ell(c, r, col, o = {}) { const m = o.rot && new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot)).transpose()).elements, [a, b, d] = c, [p, q, s] = r, lo = Math.min(...r);
    return this.add((x, y, z) => { x -= a; y -= b; z -= d; if (m) { const X = m[0] * x + m[3] * y + m[6] * z, Y = m[1] * x + m[4] * y + m[7] * z; z = m[2] * x + m[5] * y + m[8] * z; x = X; y = Y; } const u = x / p, v = y / q, w = z / s, k0 = Math.sqrt(u * u + v * v + w * w), k1 = Math.sqrt(u * u / p / p + v * v / q / q + w * w / s / s); return k0 < 1e-3 ? -lo : k0 * (k0 - 1) / k1; }, col, o); }
  tube(pts, rs, col, o = {}) { const n = o.n || (pts.length < 3 ? 1 : pts.length * 4), P = pts.length < 3 ? pts.map(p => V(...p)) : curve(pts, n), R = P.map((_, i) => along(rs, i / (P.length - 1))), sy = o.flat || 1;
    return this.add((x, y, z) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, px = x - a.x, py = y - a.y, pz = z - a.z, t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)), e = Math.hypot(px - bx * t, (py - by * t) / sy, pz - bz * t) - mix(R[i], R[i + 1], t); if (e < d) d = e; } return d; }, col, o); }
  at(x, y, z, out) {
    let d = 1e9, r = 0, g = 0, b = 0, e = 0, s = 1;
    for (const p of this.p) { const q = p.f(p.sym ? Math.abs(x) : x, y, z);
      if (p.cut) { const h = Math.max(p.k - Math.abs(d + q), 0) / p.k, w = sm(-0.4 * p.k, 0.5 * p.k, -q - d); d = Math.max(d, -q) + h * h * p.k / 4; if (out && p.c) { r = mix(r, p.c.r, w); g = mix(g, p.c.g, w); b = mix(b, p.c.b, w); e = mix(e, p.glow, w); s = mix(s, p.sky, w); } continue; }
      const h = Math.max(p.k - Math.abs(d - q), 0) / p.k; if (out) { const w = clamp(0.5 + (d - q) / p.k * 0.9); r = mix(r, p.c.r, w); g = mix(g, p.c.g, w); b = mix(b, p.c.b, w); e = mix(e, p.glow, w); s = mix(s, p.sky, w); }
      d = Math.min(d, q) - h * h * p.k / 4; }
    if (this.bump) d -= this.bump(x, y, z, d); if (out) { out.r = r; out.g = g; out.b = b; out.e = e; out.s = s; } return d;
  }
  // The point where a ray from inside leaves the body
  out(o, dir, far = 3) { let t = 0; const p = V(); for (let i = 0; i < 90; i++) { p.copy(dir).multiplyScalar(t).add(o); const d = this.at(p.x, p.y, p.z); if (d > -0.002) { if (i) break; } t += Math.max(0.006, -d * 0.7); if (t > far) break; } return p.clone(); }
  normal(p, e = 0.01) { const f = (x, y, z) => this.at(p.x + x * e, p.y + y * e, p.z + z * e), a = f(1, -1, -1), b = f(-1, -1, 1), c = f(-1, 1, -1), d = f(1, 1, 1); return V(a - b - c + d, -a - b + c + d, -a + b - c + d).normalize(); }
  mesh([x0, y0, z0], [x1, y1, z1], h = 0.02) {
    const B = 6, nx = Math.ceil((x1 - x0) / h / B) * B + 1, ny = Math.ceil((y1 - y0) / h / B) * B + 1, nz = Math.ceil((z1 - z0) / h / B) * B + 1, D = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k), done = new Uint8Array(D.length), blocks = [];
    for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) { const c = this.at(x0 + (i + B / 2) * h, y0 + (j + B / 2) * h, z0 + (k + B / 2) * h); if (Math.abs(c) < B * h * 1.7) blocks.push([i, j, k]); else if (c < 0) for (let c2 = 0; c2 <= B; c2++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = id(i + a, j + b, k + c2); if (!done[q]) D[q] = -1; } }
    for (const [i, j, k] of blocks) for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = id(i + a, j + b, k + c); if (!done[q]) { done[q] = 1; D[q] = this.at(x0 + (i + a) * h, y0 + (j + b) * h, z0 + (k + c) * h); } }
    const pos = [], ix = [], at = new Map(), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
    for (const [bi, bj, bk] of blocks) for (let k = bk; k < bk + B; k++) for (let j = bj; j < bj + B; j++) for (let i = bi; i < bi + B; i++) { let m = 0; for (let q = 0; q < 8; q++) { v[q] = D[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m++; } if (!m || m === 8) continue;
      let X = 0, Y = 0, Z = 0, n = 0; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); X += mix(a & 1, b & 1, t); Y += mix(a >> 1 & 1, b >> 1 & 1, t); Z += mix(a >> 2, b >> 2, t); n++; } at.set(id(i, j, k), pos.length / 3); pos.push(x0 + (i + X / n) * h, y0 + (j + Y / n) * h, z0 + (k + Z / n) * h); }
    const quad = (a, b, c, d, f) => { if ([a, b, c, d].some(q => q === undefined)) return; f ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c); };
    for (const q of at.keys()) { const i = q % nx, j = Math.floor(q / nx) % ny, k = Math.floor(q / nx / ny), s = D[q] < 0, g = (a, b, c) => at.get(id(i + a, j + b, k + c)); if (i && j && k) { if (s !== D[id(i + 1, j, k)] < 0) quad(g(0, -1, -1), g(0, 0, -1), g(0, 0, 0), g(0, -1, 0), s); if (s !== D[id(i, j + 1, k)] < 0) quad(g(-1, 0, -1), g(-1, 0, 0), g(0, 0, 0), g(0, 0, -1), s); if (s !== D[id(i, j, k + 1)] < 0) quad(g(-1, -1, 0), g(0, -1, 0), g(0, 0, 0), g(-1, 0, 0), s); } }
    const n = pos.length / 3, N = new Float32Array(n * 3), K = new Float32Array(n * 3), M = new Float32Array(n * 2), p = V(), o = {};
    for (let i = 0; i < n; i++) { p.fromArray(pos, i * 3); const u = this.normal(p, h * 0.7); p.addScaledVector(u, -clamp(this.at(p.x, p.y, p.z), -h, h) * 0.8); p.toArray(pos, i * 3); u.toArray(N, i * 3); this.at(p.x, p.y, p.z, o); this.paint?.(p, u, o);
      let ao = 0; for (const [s, w] of [[0.05, 1.2], [0.13, 0.7], [0.28, 0.4]]) ao += clamp((s - this.at(p.x + u.x * s, p.y + u.y * s, p.z + u.z * s)) / s) * w; const f = 1 - 0.5 * clamp(ao / 1.5); K.set([o.r * f, o.g * mix(1, f, 1.12), o.b * mix(1, f, 0.85)], i * 3); M.set([o.e, o.s], i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setAttribute('more', new THREE.BufferAttribute(M, 2)); g.setIndex(ix); return g;
  }
}
// A blade with a lens-shaped cut: feathers, fins, tufts, flames. wide(t) and thick give its size, tone(t, v) its colour, v from -1 to 1 across
export function blade(pts, { wide, thick = 0.02, up = [0, 0, 1], tone, glow = 0, sky = 0, n = 22, m = 7, cup = 0, wave = null }) {
  const P = curve(pts, n), pos = [], col = [], mo = [], ix = [], U = V(...up).normalize(), T = V(), S = V(), N = V(), c = new THREE.Color(), R = m * 2;
  for (let i = 0; i <= n; i++) { const t = i / n; T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize(); S.crossVectors(U, T).normalize(); N.crossVectors(T, S); const w = Math.max(0.0015, wide(t)), h = thick * (0.25 + 0.75 * Math.sqrt(Math.max(0, w / Math.max(...[0.3, 0.5, 0.7].map(wide)))));
    for (let j = 0; j < R; j++) { const a = j / R * Math.PI * 2, v = Math.cos(a), k = wave ? 1 + wave(t, v) : 1, q = V().copy(P[i]).addScaledVector(S, v * w * k).addScaledVector(N, Math.sin(a) * h - cup * v * v * w); pos.push(q.x, q.y, q.z); tone(t, v, c); col.push(c.r, c.g, c.b); mo.push(typeof glow === 'function' ? glow(t, v) : glow, sky); }
    if (i) for (let j = 0; j < R; j++) { const a = (i - 1) * R + j, b = (i - 1) * R + (j + 1) % R; ix.push(a, b, a + R, b, b + R, a + R); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('more', new THREE.Float32BufferAttribute(mo, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Any plain shape, in one colour, so that it can join the others
export function solid(g, c, glow = 0, sky = 0, matrix) { g = g.clone(); if (matrix) g.applyMatrix4(matrix); const n = g.attributes.position.count, k = C(c), a = new Float32Array(n * 3), m = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a.set([k.r, k.g, k.b], i * 3); m.set([glow, sky], i * 2); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('more', new THREE.BufferAttribute(m, 2)); g.deleteAttribute('uv'); return g; }
export const mirror = g => { const q = g.clone(); q.scale(-1, 1, 1); if (!q.index) q.setIndex([...Array(q.attributes.position.count).keys()]); const x = q.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; return q; };

const steps = new Uint8Array(256 * 4); for (let i = 0; i < 256; i++) { const x = i / 255, v = 0.46 + 0.3 * sm(0.4, 0.47, x) + 0.24 * sm(0.66, 0.74, x); steps.set([v * 255, v * 255, v * 255, 255], i * 4); } const tones = new THREE.DataTexture(steps, 256, 1); tones.needsUpdate = true;
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float star(vec3 p,float s,float r,float few){p*=s;vec3 i=floor(p),f=fract(p)-.5;float h=h3(i);if(h<few)return 0.;vec3 o=(vec3(h3(i+3.1),h3(i+7.7),h3(i+1.3))-.5)*.5;return smoothstep(r,r*.45,length(f-o));}`;
// Clean manga tones like the rest of the game, with a night sky under the skin, light along the edges and a gloss
export function skin({ mist = '#7a5cff', mist2 = '#22c8ff', rim = '#bfe6ff', rimK = 0.7, gloss = 0.35, stars = 1 } = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: tones });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { mist: { value: C(mist) }, mist2: { value: C(mist2) }, rimC: { value: C(rim) }, rimK: { value: rimK }, gloss: { value: gloss }, stars: { value: stars } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 more; varying vec2 vMore; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMore=more; vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMore; varying vec3 vP; uniform vec3 mist,mist2,rimC; uniform float rimK,gloss,stars;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 own=diffuseColor.rgb; float sk=clamp(vMore.y,0.,1.);
      if(sk>.01){float a=n3(vP*2.3+4.)*.6+n3(vP*5.1)*.3+n3(vP*11.)*.1,b=n3(vP*1.9+19.)*.65+n3(vP*4.6+3.)*.35; diffuseColor.rgb=mix(diffuseColor.rgb,mist,smoothstep(.4,.95,a)*.7*sk); diffuseColor.rgb=mix(diffuseColor.rgb,mist2,smoothstep(.45,.95,b)*.6*sk);}`)
      .replace('#include <opaque_fragment>', `vec3 nn=normalize(normal),vv=normalize(vViewPosition); float fr=1.-clamp(dot(nn,vv),0.,1.);
      outgoingLight+=rimC*smoothstep(.62,.8,fr)*smoothstep(-.2,.55,nn.x*.75+nn.y*.55)*rimK*(1.-vMore.x);
      vec3 hh=normalize(normalize(vec3(-.45,.75,.62))+vv); outgoingLight+=vec3(smoothstep(.965,.985,dot(nn,hh)))*gloss;
      float st=max(star(vP,13.,.16,.8),max(star(vP+5.,6.5,.13,.82),star(vP+9.,24.,.2,.86)*.7)); outgoingLight=mix(outgoingLight,vec3(1.),st*stars*sk);
      outgoingLight=mix(outgoingLight,own*1.12+.04,clamp(vMore.x,0.,1.));
      #include <opaque_fragment>`); };
  return m;
}
export const INK = (w = 0.013, c = '#140f24') => { const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);\nmvPosition.xyz += normalize(normalMatrix * normal) * ${w};\ngl_Position = projectionMatrix * mvPosition;`); }; m.customProgramCacheKey = () => 'ink' + w; return m; };
export function eye(r, dir, { iris = '#ffd23a', rimC = '#b8560a', white = '#fff', slit = 0.32, big = 0.62 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), R = 256 * big; x.fillStyle = white; x.fillRect(0, 0, 512, 512); const g = x.createRadialGradient(256, 300, 10, 256, 256, R); g.addColorStop(0, '#fff'); g.addColorStop(0.35, iris); g.addColorStop(1, rimC); x.fillStyle = '#140f24'; x.beginPath(); x.arc(256, 256, R + 12, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(256, 256, R, 0, 7); x.fill();
  x.fillStyle = '#140f24'; x.beginPath(); x.ellipse(256, 256, R * slit, R * 0.78, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(256 - R * 0.36, 256 - R * 0.4, R * 0.24, 0, 7); x.fill(); x.beginPath(); x.arc(256 + R * 0.36, 256 + R * 0.42, R * 0.11, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const s = new THREE.SphereGeometry(r, 48, 32), P = s.attributes.position, uv = s.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, 0.5 + P.getX(i) / r * 0.62, P.getZ(i) > 0 ? 0.5 + P.getY(i) / r * 0.62 : 0.01);
  const o = new THREE.Mesh(s, new THREE.MeshBasicMaterial({ map: t })); o.quaternion.setFromUnitVectors(V(0, 0, 1), V(...dir).normalize()); return o;
}
export function render(root, { look = [0, 0, 0], size = 1300, fov = 20, pad = 1.05, key = '#fff4e2', fill = '#8f9cff' } = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(), hold = new THREE.Group(); hold.rotation.set(...look); hold.add(root); s.add(hold); hold.updateMatrixWorld(true); const box = new THREE.Box3(), q = V(); root.traverse(o => { if (o.isMesh && !o.userData.skip) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) box.expandByPoint(q.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); } });
  const c = box.getCenter(V()), d = box.getSize(V()), m = Math.max(d.x, d.y) * pad, L = new THREE.DirectionalLight(key, 2.7), R = Math.max(d.x, d.y, d.z) * 0.75; L.position.copy(c).add(V(-3.2, 5, 5.2)); L.target.position.copy(c); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.1, far: 20 }); L.shadow.normalBias = 0.03; L.shadow.radius = 2; s.add(L, L.target, new THREE.HemisphereLight('#ffffff', fill, 1.5));
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 80); cam.position.set(c.x, c.y, c.z + d.z * 0.35 + m / 2 / Math.tan(fov * Math.PI / 360)); cam.lookAt(c); r.render(s, cam); const u = r.domElement.toDataURL(); let tri = r.info.render.triangles; r.dispose(); r.forceContextLoss(); return [u, tri];
}
