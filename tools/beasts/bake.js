// Makes the files in /beasts. Needs playwright and meshoptimizer, and a copy of three.js 0.170 (its package folder) in THREE_DIR:
//   THREE_DIR=... node tools/beasts/bake.js tiger 20000
// The file: how many points, corners of the skin and corners of the outline, then the box. A point takes 16 bytes:
// place (3 x uint16) and limb (uint16), normal (3 x int8) and sky (int8), colour (3 x uint8) and glow (uint8)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), [, , id, want = 20000, ink = 0.35] = process.argv, DIR = process.env.THREE_DIR;
(async () => {
  const { MeshoptSimplifier: S, MeshoptEncoder: E } = require('meshoptimizer'); await S.ready; await E.ready;
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(id, e.message));
  await p.route('**/*', r => { const u = new URL(r.request().url()).pathname; if (u === '/') return r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/v/build/three.module.min.js","three/addons/":"/v/examples/jsm/"}}</script>' }); const f = u.startsWith('/v/') ? path.join(DIR, u.slice(3)) : path.join(__dirname, u); return fs.existsSync(f) ? r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(f) }) : r.fulfill({ status: 404 }); });
  await p.goto('http://bake.local/'); const { v, ix } = await p.evaluate(async id => (await import('/page.js')).gather(id), id); await b.close();
  const n = v.length / 12, pos = new Float32Array(n * 3), att = new Float32Array(n * 9); for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) k < 3 ? pos[i * 3 + k] = v[i * 12 + k] : att[i * 9 + k - 3] = v[i * 12 + k];
  const [skin, err] = S.simplifyWithAttributes(Uint32Array.from(ix), pos, 3, att, 9, [0.35, 0.35, 0.35, 1.1, 1.1, 1.1, 0.7, 0.3, 0.5], null, want * 3, 1, ['Permissive']);
  const [line] = S.simplify(skin, pos, 3, Math.floor(skin.length * ink / 3) * 3, 1, ['Permissive']);
  const both = Uint32Array.from([...skin, ...line]), [remap, count] = E.reorderMesh(both.slice(), true, false), I = new Uint16Array(both.length), old = new Uint32Array(count); if (count > 65535) throw Error('too many points: ' + count);
  both.forEach((q, i) => { I[i] = remap[q]; old[remap[q]] = q; });
  const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const q of old) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[q * 3 + k]); hi[k] = Math.max(hi[k], pos[q * 3 + k]); } const size = Math.max(...hi.map((h, k) => h - lo[k]));
  const buf = Buffer.alloc(28 + count * 16 + I.byteLength); [count, skin.length, line.length].forEach((x, i) => buf.writeUInt32LE(x, i * 4)); [...lo, size].forEach((x, i) => buf.writeFloatLE(x, 12 + i * 4));
  const u = x => Math.max(0, Math.min(1, x)); for (let i = 0; i < count; i++) { const q = old[i], o = 28 + i * 16, a = k => att[q * 9 + k]; for (let k = 0; k < 3; k++) { buf.writeUInt16LE(Math.round((pos[q * 3 + k] - lo[k]) / size * 65535), o + k * 2); buf.writeInt8(Math.round(Math.max(-1, Math.min(1, a(k))) * 127), o + 8 + k); buf.writeUInt8(Math.round(Math.sqrt(u(a(3 + k))) * 255), o + 12 + k); } buf.writeUInt16LE(Math.round(u(a(8)) * 65535), o + 6); buf.writeInt8(Math.round(u(a(7)) * 127), o + 11); buf.writeUInt8(Math.round(u(a(6)) * 255), o + 15); }
  Buffer.from(I.buffer).copy(buf, 28 + count * 16); fs.writeFileSync(path.join(__dirname, '../../beasts', id + '.bin'), buf); console.log(id, 'from', ix.length / 3, 'to', skin.length / 3, '+ outline', line.length / 3, '| points', count, '|', Math.round(buf.length / 1024) + 'KB', '| error', err.toFixed(4));
})().catch(e => { console.log(id, e.message.slice(0, 600)); process.exit(1); });
