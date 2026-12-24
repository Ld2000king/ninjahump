// Runs in the browser: joins the parts of a beast into one list of points, and hands it to bake.js
import * as M from './models.js';
export function gather(id) {
  globalThis.BAKE = true; const { parts, add } = M[id]().root, seen = new Map(), out = [], ix = [], extra = add.filter(o => o.geometry.type !== 'SphereGeometry');
  for (const o of extra) { const g = o.geometry.clone(), n = g.attributes.position.count, c = [], m = []; for (let i = 0; i < n; i++) { c.push(0.35, 0.86, 1); m.push(1, 0); } const A = parts[0].attributes.color.constructor; g.setAttribute('color', new A(Float32Array.from(c), 3)); g.setAttribute('more', new A(Float32Array.from(m), 2)); parts.push(g); }
  for (const g of parts) {
    const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, K = g.attributes.more, at = [];
    for (let i = 0; i < P.count; i++) {
      const p = [P.getX(i), P.getY(i), P.getZ(i)], n = [N.getX(i), N.getY(i), N.getZ(i)], v = [...p, ...n, C.getX(i), C.getY(i), C.getZ(i), K.getX(i), K.getY(i), M.LIMB[id](...p, g.limb)], k = v.map(x => x.toFixed(3)).join();
      if (!seen.has(k)) { seen.set(k, out.length / 12); out.push(...v); } at.push(seen.get(k));
    }
    const x = g.index ? [...g.index.array] : at.map((_, i) => i); for (let i = 0; i < x.length; i += 3) { const [a, b, c] = [at[x[i]], at[x[i + 1]], at[x[i + 2]]]; if (a !== b && b !== c && a !== c) ix.push(a, b, c); }
  }
  return { v: out, ix };
}
