// The manga look that every character shares: three flat tones, a little light along the edges, and an ink outline.
// The player's ninja (hero.js) draws its own outline, for its outfits change. draw() does it all for enemies and bosses.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const tones = new THREE.DataTexture(new Uint8Array([105, 180, 255].flatMap(v => [v, v, v, 255])), 3, 1); tones.minFilter = tones.magFilter = THREE.NearestFilter; tones.needsUpdate = true;
// Makes flat copies of materials. edge and glow are uniforms: the colour and the strength of the light along the edges
export const flatTones = (edge, glow) => m => {
  const t = new THREE.MeshToonMaterial({ name: m.name, color: m.color, gradientMap: tones, side: m.side, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, vertexColors: m.vertexColors, map: m.map }); t.flatShading = m.flatShading;
  t.onBeforeCompile = s => {
    s.uniforms.edgeC = edge; s.uniforms.edgeK = glow;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 edgeC;\nuniform float edgeK;\nvoid main() {').replace('#include <opaque_fragment>', 'float rim = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.) * smoothstep(-.35, .6, normal.y * .7 + normal.x * .5);\noutgoingLight += edgeC * rim * edgeK;\n#include <opaque_fragment>');
  };
  t.customProgramCacheKey = () => 'hero'; return t;
};

export const foeTone = flatTones({ value: new THREE.Color('#ffd9b8') }, { value: 0.3 });
// The same width whatever the size of the part, and none for what is shrunk away
export const ink = new THREE.MeshBasicMaterial({ color: '#140f24', side: THREE.BackSide });
ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);\nmvPosition.xyz += normalize(normalMatrix * normal) * .016 * min(1., 20. * length(modelViewMatrix[0].xyz));\ngl_Position = projectionMatrix * mvPosition;'); };
ink.customProgramCacheKey = () => 'ink';

// The outline needs far fewer points than the part itself: those closer than weld become one, and faces left with no area go
const shell = (g, matrix, weld) => {
  let s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(g.attributes.position.array), 3)); if (g.index) s.setIndex([...g.index.array]);
  if (matrix) s.applyMatrix4(matrix); s = mergeVertices(s, weld);
  const x = s.index.array, keep = [], back = matrix?.determinant() < 0; for (let i = 0; i < x.length; i += 3) { const [a, b, c] = [x[i], x[i + 1], x[i + 2]]; if (a !== b && b !== c && c !== a) keep.push(a, back ? c : b, back ? b : c); }
  s.setIndex(keep); s.computeVertexNormals(); return s;
};
const solid = m => !m.transparent && !m.isMeshBasicMaterial && !(m.emissiveIntensity > 0.85 && m.emissive?.getHex());

// poses: functions that put the model in its different states, to find out which parts move by themselves
export function draw(root, poses = []) {
  const seen = new Map(), look = () => root.traverse(o => {
    if (!o.isMesh) return; o.updateMatrix(); let up = true; for (let p = o; p && p !== root.parent; p = p.parent) up &&= p.visible;
    const e = seen.get(o), k = o.matrix.elements; if (!e) seen.set(o, { at: [...k], up, was: o.visible, own: false }); else { if (o.visible !== e.was || k.some((v, i) => Math.abs(v - e.at[i]) > 1e-5)) e.own = true; e.up ||= up; }
  });
  look(); for (const f of poses) { f(); look(); }
  const flat = new Map(), still = new Map(), add = (home, g) => { const o = new THREE.Mesh(g, ink); o.name = 'ink'; home.add(o); };
  for (const [o, e] of seen) {
    const m = o.material; if (e.up && solid(m)) { if (e.own) add(o, shell(o.geometry, null, 1e-4)); else { if (!still.has(o.parent)) still.set(o.parent, []); still.get(o.parent).push(o); } }
    // The flat copy keeps the very same colours, so a model can go on changing them
    if (m.isMeshStandardMaterial) { if (!flat.has(m)) flat.set(m, Object.assign(foeTone(m), { color: m.color, emissive: m.emissive })); o.material = flat.get(m); }
  }
  for (const [home, list] of still) {
    const gs = list.map(o => shell(o.geometry, o.matrix, 0.022));
    add(home, mergeGeometries(gs)); gs.forEach(g => g.dispose());
  }
  return root;
}
