// What each cosmic beast does when it is called. The river dragon stays in index.html, for it carries the ninja; the others are here.
// g: what this needs from the game. A call lasts a few seconds, and the player goes on playing meanwhile.
import * as THREE from 'three';
import { BEASTS, BITE, beast } from './beasts.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, basic = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });
const FIRE = ['#ffe14a', '#ff9a2e', '#f2542b'], BOLT = ['#fff', '#ffe94a', '#7af0ff'], SEA = ['#fff', '#8fe8ff', '#5cc8ff'], JADE = ['#7ff5c8', '#fff', '#b98aff'];

export function createCosmic(g) {
  const { scene, N, TOP } = g, V = () => new THREE.Vector3(), a = V(), b = V(); let act = null;
  // Fire balls, a bolt of lightning and a wave: made once, hidden until needed
  const drop = new THREE.SphereGeometry(1, 18, 12); { const p = drop.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (1 + z * 0.75), p.getY(i) * (1 + z * 0.75), z * 2.4); } }
  const balls = Array.from({ length: 5 }, () => { const o = new THREE.Group(); [[0.36, '#140f24'], [0.32, '#ff4a14'], [0.23, '#ff9a1f'], [0.13, '#fff3a0']].forEach(([r, c], i) => { const m = new THREE.Mesh(drop, i ? basic(c) : new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide })); m.scale.setScalar(r); m.renderOrder = i; m.position.z = i * 0.05; if (i > 1) { m.material.depthTest = false; m.material.transparent = true; } o.add(m); }); o.visible = false; scene.add(o); return o; });
  const rod = new THREE.CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2), zaps = Array.from({ length: 2 }, () => { const o = new THREE.Group(); for (const [r, c, k] of [[0.05, '#ffffff', 1], [0.13, '#ffe94a', 0.75]]) for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(rod, basic(c, k)); m.userData = { i, r }; o.add(m); } o.visible = false; scene.add(o); return Object.assign(o, { life: 0, next: 0, from: V(), to: V() }); });
  const joints = Array.from({ length: 8 }, V), crack = o => { for (let i = 0; i < 8; i++) { joints[i].lerpVectors(o.from, o.to, i / 7); if (i && i < 7) joints[i].add(a.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.75)); } for (const m of o.children) { const { i, r } = m.userData, p = joints[i], q = joints[i + 1]; m.position.lerpVectors(p, q, 0.5); m.lookAt(q); m.scale.set(r, r, p.distanceTo(q) * 1.04); } };
  const zap = (from, to) => { const o = zaps.find(z => z.life <= 0) || zaps[0]; o.from.copy(from); o.to.copy(to); o.life = 0.3; o.next = 0; o.visible = true; };
  const sea = { t: { value: 0 } }, WAVE = `varying vec3 p; uniform float t;
    void main(){ float h=clamp(p.y/1.6,0.,1.), w=sin(p.x*1.4)*.05; vec3 c=mix(vec3(.03,.16,.42),vec3(.06,.42,.74),smoothstep(.0,.45,h+w)); c=mix(c,vec3(.2,.75,.93),smoothstep(.5,.56,h+w)); c=mix(c,vec3(.62,.96,1.),smoothstep(.8,.84,h+w));
      float s=sin(p.x*7.+sin(p.y*3.+p.x*2.)*1.3+sin(p.x*2.7)*2.); c=mix(c,vec3(.75,.97,1.),smoothstep(.86,.93,s)*smoothstep(1.,.45,abs(fract(p.y*.6-t*1.1+sin(p.x*3.)*.2)-.5)*2.)*.85);
      gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
    }`.replace(' #include', '\n#include');
  const wave = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(1.9, 0); s.bezierCurveTo(1, 0.15, 0.75, 1.55, -0.35, 1.6); s.bezierCurveTo(-0.95, 1.55, -1, 1, -0.75, 0.85); s.bezierCurveTo(-0.6, 1.15, -0.2, 1.1, -0.12, 0.7); s.bezierCurveTo(-0.08, 0.35, -0.3, 0.1, -0.55, 0); const X = new THREE.ExtrudeGeometry(s, { depth: 9, bevelEnabled: false, steps: 24, curveSegments: 12 }), p = X.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) - 4.5; p.setXYZ(i, p.getX(i) + Math.sin(z * 1.4) * 0.12 + z * z * 0.035, p.getY(i) * (0.94 + 0.1 * Math.sin(z * 2.3 + 1)), z); } X.rotateY(-Math.PI / 2); X.computeVertexNormals();
    const foam = new THREE.SphereGeometry(1, 10, 8), white = new THREE.MeshToonMaterial({ color: '#ffffff' }), body = new THREE.Mesh(X, new THREE.ShaderMaterial({ uniforms: sea, side: THREE.DoubleSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: WAVE })); wave.add(body); for (let i = 0; i < 46; i++) { const x = -4.4 + i * 0.196, m = new THREE.Mesh(foam, white); m.position.set(x, 1.38 + Math.sin(i * 2.4) * 0.12, -0.72 + x * x * 0.035); m.scale.setScalar(0.17 + 0.07 * Math.sin(i * 1.7)); m.userData.y = m.position.y; wave.add(m); } wave.visible = false; scene.add(wave); }

  const hide = () => { if (act) { act.m.root.visible = false; scene.remove(act.m.root); } act = null; for (const o of [...balls, ...zaps, wave]) o.visible = false; zaps.forEach(z => z.life = 0); g.guard(0); };
  const face = (o, to, tilt = 0) => o.rotation.set(tilt, Math.atan2(to.x - o.position.x, to.z - o.position.z), 0, 'YXZ');
  // The enemies a beast goes for, nearest first. Not the one the ninja is fighting right now
  const prey = rows => g.foes(rows), free = e => e.stone && !e.dead && !g.busy(e.stone), boss = () => g.arena(), chest = e => b.set(e.root.position.x, TOP + 1.05, e.root.position.z);
  const hit = (e, cols, word, pay) => { const p = e.root.position, l = Math.hypot(p.x - N.position.x, p.z - N.position.z) || 1; g.puff(p.x, 1.1, p.z, 18, cols, 3.4); g.kill(e, (p.x - N.position.x) / l, (p.z - N.position.z) / l, word, pay); };

  const DO = {
    phoenix: {
      size: 0.66, begin(s) { s.foe = boss(); s.x = N.position.x * (s.foe ? 0.4 : 0.8); s.z = s.foe ? s.foe.Z - 4.8 : N.position.z; s.list = s.foe ? [0, 1, 2] : prey(3).slice(0, 5); s.shots = []; g.sfx('phoenix'); g.puff(s.x, 1, s.z - 1, 24, FIRE, 4); },
      step(s, dt, t) {
        const r = s.m.root, up = soft(s.t / 0.75), last = 0.8 + s.list.length * 0.17 + 0.45, off = Math.max(0, s.t - last); r.position.set(s.x, -1.2 + up * 2.9 + Math.sin(t * 3.5) * 0.12 + off * off * 7, s.z - 3 + up * 1.2 + off * off * 9); r.rotation.set(0.5 - Math.min(0.75, off * 1.2), Math.sin(t * 2) * 0.06, 0); s.m.pose(t, 1); if (Math.random() < dt * 40) g.puff(r.position.x + (Math.random() - 0.5) * 2, r.position.y, r.position.z, 1, FIRE, 0.7);
        s.list.forEach((e, i) => { if (!s.shots[i] && s.t > 0.8 + i * 0.17) { r.updateMatrixWorld(); s.shots[i] = { e, f: 0, from: r.localToWorld(V().set(0, 1.12, 0.75)) }; balls[i].visible = true; g.sfx('fire'); } });
        s.shots.forEach((q, i) => { if (q.f >= 1) return; const e = q.e, o = balls[i]; if (s.foe) { if (boss() !== s.foe) { q.f = 1; o.visible = false; return; } b.copy(s.foe.root.position); b.y = 1.7; b.x += (i - 1) * 0.4; } else { if (!free(e)) { q.f = 1; o.visible = false; return; } chest(e); }
          q.f = Math.min(1, q.f + dt / 0.36); a.copy(o.position); o.position.lerpVectors(q.from, b, q.f); o.position.y += Math.sin(q.f * Math.PI) * 0.5; if (q.f < 1) o.lookAt(b); o.scale.setScalar(0.8 + Math.sin(t * 40 + i) * 0.08); g.puff(o.position.x, o.position.y, o.position.z, 1, FIRE, 0.6);
          if (q.f === 1) { o.visible = false; g.quake(0.22); g.sfx('boom'); if (s.foe) g.hurt(BITE.phoenix(s.level) / 3); else hit(e, FIRE, 'נשרף!', g.show('phoenix', s.level)); } });
        return off < 1;
      }
    },
    tiger: {
      size: 0.66, begin(s) { s.foe = boss(); s.list = s.foe ? [0, 1, 2] : prey(6).slice(0, 5); s.at = -1; s.p = V().set(N.position.x + (N.position.x > 0 ? -1 : 1) * 1.1, TOP, N.position.z - 2.2); s.from = s.p.clone(); s.to = s.p.clone(); s.leg = 1; s.T = 0.1; g.sfx('roar'); g.flash(); zap(a.set(s.p.x, 9, s.p.z), s.p); g.puff(s.p.x, 1, s.p.z, 20, BOLT, 4); g.sfx('laser'); },
      step(s, dt, t) {
        const r = s.m.root; if (s.t < 0.45) { r.position.copy(s.p); r.rotation.set(-0.12, 0, 0); s.m.pose(t, 0.15); return true; }
        s.leg += dt / s.T;
        if (s.leg >= 1) {
          if (s.at >= 0 && s.at < s.list.length && !s.done) { const e = s.list[s.at]; if (s.foe ? boss() === s.foe : free(e)) { const c = s.foe ? a.copy(s.foe.root.position).setY(1.6) : a.copy(chest(e)); zap(b.set(c.x + 1, 9, c.z + 1), c); g.quake(0.3); g.sfx('claw'); g.sfx('boom'); if (s.foe) g.hurt(BITE.tiger(s.level) / 3); else hit(e, BOLT, 'הוכה בברק!', 0); } }
          s.at++; while (!s.foe && s.at < s.list.length && !free(s.list[s.at])) s.at++; if (s.foe && boss() !== s.foe) s.at = 99;
          if (s.done) return false; s.leg = 0; s.from.copy(r.position); const last = s.at >= s.list.length;
          if (last) { s.done = true; s.to.set(s.from.x * 0.4, TOP, s.from.z + 11); s.T = 0.75; } else { if (s.foe) { const q = s.foe.root.position; s.to.set(q.x + [1.5, -1.5, 0.9][s.at], TOP, q.z + [-0.9, -0.7, -1.4][s.at]); } else { const q = s.list[s.at].root.position; s.to.set(q.x, TOP, q.z - 0.55); } s.T = Math.max(0.26, s.from.distanceTo(s.to) / 17); a.copy(s.from).setY(1.2); if (s.at) zap(a, b.copy(s.to).setY(1.2)); g.sfx('pounce'); }
        }
        const k = Math.min(1, s.leg), hop = s.foe ? 1.2 : 0.9; r.position.lerpVectors(s.from, s.to, k); r.position.y = TOP + Math.sin(k * Math.PI) * hop; const turn = Math.atan2(s.to.x - s.from.x, s.to.z - s.from.z), way = s.foe && !s.done ? Math.atan2(s.foe.root.position.x - r.position.x, s.foe.root.position.z - r.position.z) : turn; r.rotation.set(-Math.cos(k * Math.PI) * 0.4, way, 0, 'YXZ'); s.m.pose(t * 1.3, 1); g.puff(r.position.x, r.position.y + 0.4, r.position.z, 1, BOLT, 0.8); return true;
      }
    },
    turtle: {
      size: 0.52, begin(s) { s.T = g.show('turtle', s.level); g.guard(s.T); s.side = N.position.x > 0 ? -1 : 1; s.p = V().set(N.position.x + s.side * 1.5, -1.3, N.position.z + 0.2); g.splash(s.p.x, s.p.z, 20, 4); g.ripple(s.p.x, s.p.z, 1.2); g.sfx('bubble'); g.sfx('splash'); g.puff(N.position.x, 1, N.position.z, 18, JADE, 3); },
      step(s, dt, t) {
        const r = s.m.root, left = g.guarded(), p = N.position, caught = g.caught(); if (left <= 0) s.end = (s.end || 0) + dt; const out = s.end || 0;
        // It swims beside the ninja, and right under it when the ninja misses a stone
        const x = p.x + (caught ? 0 : s.side * 1.5), z = p.z + (caught ? 0 : 0.2) + out * 4, k = 1 - Math.exp(-dt * (caught ? 14 : 4.5)); a.copy(s.p); s.p.x += (x - s.p.x) * k; s.p.z += (z - s.p.z) * k; s.p.y += ((out ? -1.6 : caught ? Math.min(0.1, p.y - 0.6) : -0.02) - s.p.y) * (1 - Math.exp(-dt * 5));
        r.position.copy(s.p); r.position.y += Math.sin(t * 2.4) * 0.05; const v = (s.p.x - a.x) / Math.max(dt, 0.001); r.rotation.set(-0.12 + Math.sin(t * 1.7) * 0.05, Math.max(-0.9, Math.min(0.9, v * 0.25)) - s.side * 0.12, 0); s.m.pose(t, 1); return out < 0.9;
      }
    },
    whale: {
      size: 1.02, begin(s) { s.x = N.position.x * 0.5; s.z = N.position.z; s.foe = boss(); s.way = N.position.x > 0 ? 1 : -1; s.w = 13; g.sfx('geyser'); g.ripple(s.x - s.way * 2.6, s.z + 9, 2); },
      step(s, dt, t) {
        // A leap out of the water, across the river and towards the ninja, then the wave
        const r = s.m.root, k = s.t / 1.35, at = (q, v) => v.set(s.x + s.way * (-3 + 5.4 * q), -2 + Math.sin(q * Math.PI) * 5.2, s.z + 9.5 - q * 4.2); r.visible = k < 1; at(k, r.position); at(k + 0.04, a); r.lookAt(a); s.m.pose(t * 1.5, 1);
        if (!s.up && k > 0.12) { s.up = true; g.splash(r.position.x, r.position.z, 26, 6); g.sfx('splash'); } if (!s.down && k > 0.9) { s.down = true; g.splash(r.position.x, r.position.z, 26, 7); g.ripple(r.position.x, r.position.z, 2.4); g.quake(0.45); g.sfx('slam'); g.sfx('splash'); wave.visible = true; s.w = 5.6; }
        if (k > 0.45 && Math.random() < 0.6) g.puff(r.position.x, r.position.y + 0.8, r.position.z, 1, SEA, 1.6);
        if (!s.down) return true; s.w -= dt * 7.4; const z = s.z + s.w, big = soft((5.8 - s.w) / 1.4) * soft((s.w + 3.4) / 2); wave.position.set(s.x, -0.25, z); sea.t.value = t; wave.scale.set(1, Math.max(0.01, big) * 0.85, 1); wave.children.forEach((m, i) => { if (i) m.position.y = m.userData.y + Math.sin(t * 9 + i) * 0.06; }); g.puff(s.x + (Math.random() - 0.5) * 6, 1.1 * big, z, 1, SEA, 1.8);
        // It reaches the ninja: every coin on the stones comes along
        if (!s.paid && s.w < 0.6) { s.paid = true; g.sweep(g.show('whale', s.level)); g.puff(N.position.x, 1, N.position.z, 22, SEA, 3.4); g.sfx('splash'); if (s.foe && boss() === s.foe) { g.heal(); g.hurt(BITE.whale(s.level)); } }
        return s.w > -3.4;
      }
    }
  };
  return {
    get on() { return !!act; }, get id() { return act?.id || ''; }, get root() { return act?.m.root; },
    // Is there somebody to call it for?
    use: id => id === 'phoenix' || id === 'tiger' ? !!boss() || prey(id === 'phoenix' ? 3 : 6).length > 0 : true,
    start(id, level) { hide(); const m = beast(id); if (!m) return false; act = { id, m, t: 0, level }; m.root.scale.setScalar(DO[id].size); m.root.position.set(0, -9, 0); m.root.rotation.set(0, 0, 0); m.root.visible = true; scene.add(m.root); g.pop(BEASTS.find(x => x.id === id).name + '!'); DO[id].begin(act); return true; },
    step(dt, time) { for (const o of zaps) if (o.life > 0) { o.life -= dt; if ((o.next -= dt) <= 0) { o.next = 0.045; crack(o); } o.visible = o.life > 0; } if (!act) return; act.t += dt; const s = act; if (!DO[s.id].step(s, dt, time) && act === s) hide(); },
    stop: hide
  };
}
