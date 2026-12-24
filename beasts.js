// The cosmic beasts: who they are, and their models. A model is one light file from /beasts (made by tools/beasts) that loads when it
// is first needed. All movement of wings, legs and fins happens on the graphics card, in MOVE.
import * as THREE from 'three';

// gain: the word before the number that grows with every level of the dragon move, and show: that number
export const BEASTS = [
  { id: 'dragon', name: 'דרקון הנחל', price: 0, note: 'לוקח אותך על הראש כמה שורות קדימה. מול בוס הוא נושך', gain: 'שורות בכל טיסה', show: l => 4 + l },
  { id: 'turtle', name: 'צב הכוכבים', price: 1200, note: 'לא נופלים ולא נפגעים. מי שמפספס אבן, הצב תופס אותו', gain: 'שניות של הגנה', show: l => 6 + l },
  { id: 'whale', name: 'לוויתן הירח', price: 1800, note: 'גל ענק מביא אליך את כל המטבעות. מול בוס הוא גם פוגע ומחזיר לב', gain: 'מטבעות נוספים בכל גל', show: l => 5 + l * 3 },
  { id: 'phoenix', name: 'עוף החול', price: 2500, note: 'יורה כדורי אש על כל האויבים עד 3 שורות ממך. מול בוס כולם פוגעים בו', gain: 'מטבעות נוספים על כל אויב', show: l => 1 + l },
  { id: 'tiger', name: 'נמר הברק', price: 3200, note: 'מזנק עם ברק מאויב לאויב, עד 5 אויבים. מול בוס: 3 מכות חזקות', gain: 'נזק לבוס', show: l => Math.round((4.2 + l * 1.05) * 10) }
];
export const beastArt = id => `menu/arm-beast-${id}.webp`;

// place, direction, size and colours of the eyes, then how narrow the pupil is
const EYES = {
  tiger: [[0.195, 1.695, 1.42], [0.32, -0.02, 1], 0.115, '#fff04a', '#ff9a0a', '#fffbe0', 0.24, 0.84], phoenix: [[0.135, 1.245, 0.3], [0.62, 0, 1], 0.062, '#7af0ff', '#0a6ab8', '#fff', 0.42, 0.8],
  turtle: [[0.205, 0.742, 2], [0.55, 0.03, 1], 0.092, '#ffd23a', '#c85a0a', '#fff', 0.3, 0.8], whale: [[0.65, 0.05, 0.815], [1, 0.03, 0.75], 0.1, '#6ae0ff', '#1a4ac0', '#fff', 0.6, 0.84]
};
// Clouds of light under the skin, then the light along the edges, the gloss and the stars
const SKIN = { tiger: ['#5a3ae8', '#2aa8ff', '#9fe8ff', 0.75, 0.22, 1], phoenix: ['#7a5cff', '#22c8ff', '#ffe9a0', 0.45, 0.12, 0], turtle: ['#c04aff', '#3a7aff', '#b8fff0', 0.55, 0.3, 1], whale: ['#c84ae0', '#2a9aff', '#a8e0ff', 0.6, 0.05, 1] };
// p: a point, n: its normal, limb: 1 on a wing or a fin, uT: time, uK: how strong the movement is
const MOVE = {
  tiger: `float leg=smoothstep(.85,.2,p.y)*smoothstep(.2,.5,abs(p.z+.2)),a=uT*11.+(p.z<-.2?2.7:0.)+clamp(p.x*6.,-1.,1.)*.35; p.z+=sin(a)*.34*leg*uK; p.y+=max(0.,cos(a))*.2*leg*uK;
    float q=max(0.,-1.15-p.z)*step(.8,p.y); p.x+=sin(uT*4.+p.z*2.-p.y)*.22*q;`,
  phoenix: `float s=p.x<0.?-1.:1.,far=max(0.,abs(p.x)-1.),a=limb*(sin(uT*7.)*.5+sin(uT*7.-.9)*.24*far)*uK,c=cos(a),d=sin(a); vec2 o=vec2(.25,.42),v=vec2(abs(p.x),p.y)-o; if(limb>0.){p.x=s*(v.x*c-v.y*d+o.x);p.y=v.x*d+v.y*c+o.y; vec2 m=vec2(n.x*s,n.y); n.x=s*(m.x*c-m.y*d); n.y=m.x*d+m.y*c;}
    float q=max(0.,-.55-p.y)*(1.-limb); p.x+=sin(uT*4.+p.y*2.4)*.12*q; p.z+=cos(uT*3.+p.y*2.)*.12*q;`,
  turtle: `float s=p.x<0.?-1.:1.,a=limb*sin(uT*3.4-(p.z<0.?1.6:0.))*.42*uK,c=cos(a),d=sin(a); vec2 o=vec2(.8,.15),v=vec2(abs(p.x),p.y)-o; if(limb>0.){p.x=s*(v.x*c-v.y*d+o.x);p.y=v.x*d+v.y*c+o.y;}`,
  whale: `float s=p.x<0.?-1.:1.,a=limb*sin(uT*3.6-.7)*.34*uK,c=cos(a),d=sin(a); vec2 o=vec2(.6,-.24),v=vec2(abs(p.x),p.y)-o; if(limb>0.){p.x=s*(v.x*c-v.y*d+o.x);p.y=v.x*d+v.y*c+o.y;} float q=max(0.,.3-p.z); p.y+=sin(uT*3.6+p.z*.9)*.09*q*sqrt(q)*uK;`
};
const steps = new Uint8Array(1024); for (let i = 0; i < 256; i++) { const s = (a, b) => { const t = Math.min(1, Math.max(0, (i / 255 - a) / (b - a))); return t * t * (3 - 2 * t); }, v = (0.46 + 0.3 * s(0.4, 0.47) + 0.24 * s(0.66, 0.74)) * 255; steps.set([v, v, v, 255], i * 4); }
const tones = new THREE.DataTexture(steps, 256, 1); tones.needsUpdate = true;
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float star(vec3 p,float s,float r,float few){p*=s;vec3 i=floor(p),f=fract(p)-.5;if(h3(i)<few)return 0.;vec3 o=(vec3(h3(i+3.1),h3(i+7.7),h3(i+1.3))-.5)*.5;return smoothstep(r,r*.45,length(f-o));}`;

// The three ways a beast is drawn: the skin, the ink line around it, and its shadow. All move alike
function dress(id, beat) {
  const head = `#include <common>\nattribute vec2 more; attribute float limb; uniform float uT,uK;\nvoid move(inout vec3 p,inout vec3 n){${MOVE[id]}}`, [mist, mist2, rim, rimK, gloss, stars] = SKIN[id];
  const skin = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: tones }), ink = new THREE.MeshBasicMaterial({ color: '#140f24', side: THREE.BackSide }), dark = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  skin.onBeforeCompile = s => {
    Object.assign(s.uniforms, beat, { mist: { value: new THREE.Color(mist) }, mist2: { value: new THREE.Color(mist2) }, rimC: { value: new THREE.Color(rim) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', head + '\nvarying vec2 vMore; varying vec3 vP;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 moved=position; move(moved,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=moved; vMore=more; vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMore; varying vec3 vP; uniform vec3 mist,mist2,rimC;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 own=diffuseColor.rgb; float sk=clamp(vMore.y,0.,1.);
      if(sk>.01){float a=n3(vP*2.3+4.)*.65+n3(vP*5.1)*.35,b=n3(vP*1.9+19.)*.65+n3(vP*4.6+3.)*.35; diffuseColor.rgb=mix(diffuseColor.rgb,mist,smoothstep(.4,.95,a)*.7*sk); diffuseColor.rgb=mix(diffuseColor.rgb,mist2,smoothstep(.45,.95,b)*.6*sk);}`)
      .replace('#include <opaque_fragment>', `vec3 nn=normalize(normal),vv=normalize(vViewPosition); float fr=1.-clamp(dot(nn,vv),0.,1.);
      outgoingLight+=rimC*smoothstep(.62,.8,fr)*smoothstep(-.2,.55,nn.x*.75+nn.y*.55)*${rimK.toFixed(2)}*(1.-vMore.x);
      outgoingLight+=vec3(smoothstep(.965,.985,dot(nn,normalize(normalize(vec3(-.45,.75,.62))+vv))))*${gloss.toFixed(2)};
      ${stars ? 'if(sk>.01)outgoingLight=mix(outgoingLight,vec3(1.),max(star(vP,13.,.16,.8),star(vP+5.,6.5,.13,.82))*sk);' : ''}
      outgoingLight=mix(outgoingLight,own*1.12+.04,clamp(vMore.x,0.,1.));
      #include <opaque_fragment>`);
  };
  ink.onBeforeCompile = s => { Object.assign(s.uniforms, beat); s.vertexShader = s.vertexShader.replace('#include <common>', head).replace('#include <begin_vertex>', 'vec3 transformed=position,line=normal; move(transformed,line);').replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);\nmvPosition.xyz+=normalize(normalMatrix*line)*' + (id === 'phoenix' ? '.0085' : '.013') + '*max(.55,length(modelMatrix[0].xyz));\ngl_Position=projectionMatrix*mvPosition;'); };
  dark.onBeforeCompile = s => { Object.assign(s.uniforms, beat); s.vertexShader = s.vertexShader.replace('#include <common>', head).replace('#include <begin_vertex>', 'vec3 transformed=position,line=vec3(0.,1.,0.); move(transformed,line);'); };
  for (const [m, k] of [[skin, 'skin'], [ink, 'ink'], [dark, 'dark']]) m.customProgramCacheKey = () => `beast-${id}-${k}`; return { skin, ink, dark };
}

function eye(place, dir, r, iris, edge, white, slit, big, s) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), R = 128 * big, disc = (a, b, q, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); }; x.fillStyle = white; x.fillRect(0, 0, 256, 256);
  const g = x.createRadialGradient(128, 150, 5, 128, 128, R); g.addColorStop(0, '#fff'); g.addColorStop(0.35, iris); g.addColorStop(1, edge); disc(128, 128, R + 6, '#140f24'); disc(128, 128, R, g); x.fillStyle = '#140f24'; x.beginPath(); x.ellipse(128, 128, R * slit, R * 0.78, 0, 0, 7); x.fill(); disc(128 - R * 0.36, 128 - R * 0.4, R * 0.24, '#fff'); disc(128 + R * 0.36, 128 + R * 0.42, R * 0.11, '#fff');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const b = new THREE.SphereGeometry(r, 28, 18), P = b.attributes.position, uv = b.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, 0.5 + P.getX(i) / r * 0.62, P.getZ(i) > 0 ? 0.5 + P.getY(i) / r * 0.62 : 0.01);
  const o = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ map: t })); o.position.set(place[0] * s, place[1], place[2]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dir[0] * s, dir[1], dir[2]).normalize()); return o;
}

// The layout of the file is written down in tools/beasts/bake.js
function build(id, data) {
  const d = new DataView(data), n = d.getUint32(0, true), skinN = d.getUint32(4, true), lineN = d.getUint32(8, true), lo = [12, 16, 20].map(o => d.getFloat32(o, true)), size = d.getFloat32(24, true), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), more = new Float32Array(n * 2), limb = new Float32Array(n);
  for (let i = 0; i < n; i++) { const o = 28 + i * 16; for (let k = 0; k < 3; k++) { pos[i * 3 + k] = lo[k] + d.getUint16(o + k * 2, true) / 65535 * size; nor[i * 3 + k] = d.getInt8(o + 8 + k) / 127; col[i * 3 + k] = (d.getUint8(o + 12 + k) / 255) ** 2; } limb[i] = d.getUint16(o + 6, true) / 65535; more[i * 2] = d.getUint8(o + 15) / 255; more[i * 2 + 1] = d.getInt8(o + 11) / 127; }
  const at = 28 + n * 16, attrs = { position: [pos, 3], normal: [nor, 3], color: [col, 3], more: [more, 2], limb: [limb, 1] }, shape = (from, count) => { const g = new THREE.BufferGeometry(); for (const k in attrs) g.setAttribute(k, attrs[k][2] ||= new THREE.BufferAttribute(...attrs[k])); g.setIndex(new THREE.BufferAttribute(new Uint16Array(data.slice(at + from * 2, at + (from + count) * 2)), 1)); return g; };
  const beat = { uT: { value: 0 }, uK: { value: 1 } }, { skin, ink, dark } = dress(id, beat), root = new THREE.Group(), body = new THREE.Mesh(shape(0, skinN), skin), line = new THREE.Mesh(shape(skinN, lineN), ink); body.castShadow = true; body.customDepthMaterial = dark; body.frustumCulled = line.frustumCulled = false; line.name = 'ink'; root.name = 'Beast_' + id;
  root.add(body, line, ...[1, -1].map(s => eye(...EYES[id], s))); return { id, root, pose(t, k = 1) { beat.uT.value = t; beat.uK.value = k; } };
}

const ready = {}, waiting = {};
export const beast = id => ready[id] || null;
// Loads a beast once. After a failure it can be asked for again
export const loadBeast = id => EYES[id] ? waiting[id] ||= fetch(`./beasts/${id}.bin`).then(r => { if (!r.ok) throw Error(`beasts/${id}.bin: ${r.status}`); return r.arrayBuffer(); }).then(b => ready[id] = build(id, b)).catch(e => { delete waiting[id]; throw e; }) : Promise.resolve(null);
