// Race against a bot: first to the gate wins, and each side can get in the other's way.
import * as THREE from 'three';
import { buildNinja } from './ninja.js';
import { T } from './i18n.js';

// Tuning: change these to change how hard the bot is
export const R = {
  goal: 30, count: 3,
  think: [0.7, 1.25], miss: 0.06, catchUp: 0.25, easeOff: 0.5, lead: 4,
  starEvery: [5, 8], starTime: 1, starRange: 10, bladeEvery: [3, 5], bladeWarn: 0.6, trapOdds: 0.35, avoid: 0.35,
  stun: 1.3, stuck: 2, fallTime: 1.6, immune: 2,
  reach: 2.6, bladeCd: 4, trapCd: 9, reload: 7, winCoins: 25, loseCoins: 5
};
const LOOK = { suit: '#6a1b8a', dark: '#2a0b38', accent: '#39e07a' };

export function createRace({ scene, stones, TOP, fx, me }) {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const { puff, splash, ripple, tone, pop } = fx;

  // The rival, with an arrow over its head so it is easy to spot
  const ninja = buildNinja(LOOK), N = ninja.root; N.scale.setScalar(0.8); N.visible = false; scene.add(N);
  const mixer = new THREE.AnimationMixer(N), act = n => mixer.clipAction(ninja.clips.find(c => c.name === n));
  const idle = act('Idle'), jump = act('Jump'), slashA = act('Attack'), throwA = act('Throw'), acts = [idle, jump, slashA, throwA];
  for (const a of [jump, slashA, throwA]) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } slashA.timeScale = 1.7; throwA.timeScale = 1.45;
  const blend = (to, f = 0.1) => { for (const a of acts) if (a !== to && a.getEffectiveWeight() > 0) a.fadeOut(f); to.reset().setEffectiveWeight(1).fadeIn(f).play(); };
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.3, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: LOOK.accent })); scene.add(arrow);

  // Stars circling a stunned head
  const daze = () => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ffe14a' }); for (let k = 0; k < 4; k++) { const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), m); o.position.set(Math.sin(k * 1.57) * 0.45, 0, Math.cos(k * 1.57) * 0.45); g.add(o); } g.visible = false; scene.add(g); return g; };
  const myDaze = daze(), botDaze = daze();

  const ring = (color) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.66, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false })); m.renderOrder = 8; m.visible = false; scene.add(m); return m; };
  const warn = ring('#c14bff');

  // Traps: a ring of spikes on a stone. Green ones are yours, purple ones belong to the bot
  const spike = new THREE.ConeGeometry(0.07, 0.24, 6), spikeM = { me: new THREE.MeshStandardMaterial({ color: '#2fbf6b', emissive: '#0b5a2c' }), bot: new THREE.MeshStandardMaterial({ color: '#a13fe0', emissive: '#3d0b66' }) };
  let traps = [];
  const unplant = t => { scene.remove(t.g); traps = traps.filter(o => o !== t); };
  const plant = (s, by) => { if (s.i < 1 || s.i >= R.goal || traps.some(t => t.s === s)) return false; const g = new THREE.Group(); for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7, o = new THREE.Mesh(spike, spikeM[by]); o.position.set(Math.sin(a) * s.r * 0.62, 0.1, Math.cos(a) * s.r * 0.62); o.castShadow = true; g.add(o); } scene.add(g); traps.push({ s, by, g }); puff(s.x, 0.5, s.z, 6, ['#fff', '#ccc'], 1.2); tone(220, 440, 0.15, 0.1, 'square'); return true; };

  // Finish gate
  const gate = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#c93a2b' }), gold = new THREE.MeshStandardMaterial({ color: '#ffc62e', emissive: '#7a4a00' });
  const beam = (g, m, x, y, sx, sy, sz) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, 0); o.scale.set(sx, sy, sz); o.castShadow = true; gate.add(o); };
  const tube = new THREE.CylinderGeometry(1, 1, 1, 10), cube = new THREE.BoxGeometry(1, 1, 1);
  beam(tube, red, -3, 1.7, 0.18, 3.4, 0.18); beam(tube, red, 3, 1.7, 0.18, 3.4, 0.18); beam(cube, red, 0, 2.8, 6.2, 0.2, 0.2); beam(cube, gold, 0, 3.45, 7, 0.24, 0.34); gate.visible = false; scene.add(gate);

  // Flying stars, both directions
  let shots = [];
  const clearShot = q => { scene.remove(q.o); shots = shots.filter(o => o !== q); };
  const botStar = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#c14bff', emissive: '#6a1b8a', metalness: 0.3 }); for (let k = 0; k < 4; k++) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 4), m); o.rotation.z = -k * Math.PI / 2; o.position.set(Math.sin(k * Math.PI / 2) * 0.15, Math.cos(k * Math.PI / 2) * 0.15, 0); botStar.add(o); } botStar.rotation.x = Math.PI / 2; }

  const W = { on: false, goal: R.goal };
  let bot, t, count, stun, safe, botCd, bladeCd, trapCd, reloadT, done, time = 0;

  const groundY = s => TOP + s.m.position.y;
  const spot = s => { const mine = me.cur === s, side = mine ? (me.pos.x > s.x ? -1 : 1) : -1; return { x: s.x + side * Math.min(0.5, s.r * 0.55), z: s.z }; };
  const rest = () => { bot.state = 'think'; bot.wait = rnd(...R.think) + (bot.s.i - me.cur.i > R.lead ? R.easeOff : me.cur.i - bot.s.i > R.lead ? -R.catchUp : 0); };

  W.start = () => {
    W.stop(); W.on = true;
    const s = me.cur, p = spot(s);
    bot = { s, to: null, state: 'think', wait: 0.5, p: 0, stun: 0, yaw: 0, safe: 0, star: rnd(...R.starEvery), blade: rnd(...R.bladeEvery), swing: 0, from: new THREE.Vector3(), land: new THREE.Vector3(), vx: 0, vz: 0, throwing: 0 };
    t = 0; count = R.count; stun = safe = botCd = bladeCd = trapCd = reloadT = 0; done = false;
    N.visible = arrow.visible = true; N.position.set(p.x, TOP, p.z); N.rotation.set(0, 0, 0); mixer.stopAllAction(); idle.reset().play();
    pop(String(R.count)); tone(440, 440, 0.2, 0.1, 'triangle');
  };
  W.stop = () => {
    W.on = false; N.visible = arrow.visible = gate.visible = warn.visible = myDaze.visible = botDaze.visible = false;
    for (const x of [...traps]) unplant(x); for (const q of [...shots]) clearShot(q);
  };

  Object.defineProperties(W, {
    frozen: { get: () => W.on && (count > 0 || stun > 0) },
    bot: { get: () => bot },
    trapLeft: { get: () => Math.ceil(trapCd) },
    bladeLeft: { get: () => Math.ceil(bladeCd) }
  });
  const near = () => Math.hypot(N.position.x - me.pos.x, N.position.z - me.pos.z);
  const open = () => W.on && !done && count <= 0 && stun <= 0;
  const hittable = () => bot.state !== 'fall' && bot.safe <= 0 && bot.stun <= 0;
  W.canStar = () => open() && hittable() && near() < R.starRange && !shots.some(q => q.by === 'me');
  W.canSlash = () => open() && hittable() && bot.state !== 'fly' && bladeCd <= 0 && near() < R.reach;
  W.canTrap = () => open() && trapCd <= 0 && me.cur.i > 0 && me.cur.i < R.goal && !traps.some(x => x.s === me.cur);
  W.gap = () => bot.s.i - me.cur.i;

  const stunBot = d => { if (!hittable()) return; bot.stun = d; bot.swing = 0; warn.visible = false; puff(N.position.x, 1.4, N.position.z, 14, ['#fff', '#ffe14a'], 2.6); tone(700, 120, 0.25, 0.16, 'square'); };
  const dropBot = (dx, dz) => {
    const l = Math.hypot(dx, dz) || 1; bot.state = 'fall'; bot.p = 0; bot.vx = dx / l * 3; bot.vz = dz / l * 3; bot.from.copy(N.position); bot.wet = false; bot.swing = bot.stun = 0; bot.to = null;
    blend(jump, 0.05); jump.paused = true; jump.time = 0.83; tone(420, 60, 0.45, 0.2);
  };
  const hitMe = (d, word) => {
    if (safe > 0 || done) return;
    safe = d + R.immune; if (me.block()) return pop(T('הבועה חסמה!'));
    stun = d; pop(word); puff(me.pos.x, 1.3, me.pos.z, 14, ['#fff', '#c14bff'], 2.6); tone(180, 60, 0.3, 0.25, 'square'); me.stunned();
  };

  // What the player does to the bot
  W.throwStar = (o, extra) => { shots.push({ by: 'me', o, p: 0, from: new THREE.Vector3(me.pos.x, me.pos.y + 0.95, me.pos.z), d: Math.max(1, near()), stun: R.stun + extra, wait: 0.24 }); o.visible = false; scene.add(o); };
  W.slash = () => { if (!W.canSlash()) return false; bladeCd = R.bladeCd; pop(T('למים!')); puff(N.position.x, 1.2, N.position.z, 14, ['#fff', '#ffe14a'], 3); dropBot(N.position.x - me.pos.x, N.position.z - me.pos.z || 1); return true; };
  W.trap = () => { if (!W.canTrap() || !plant(me.cur, 'me')) return; trapCd = R.trapCd; pop(T('מלכודת!')); };
  W.zap = () => { if (hittable()) stunBot(R.stuck); };
  W.fell = () => { safe = R.fallTime + 1; stun = 0; };

  const leap = () => {
    const next = stones.filter(s => s.i === bot.s.i + 1);
    if (!next.length) return;
    let list = next; const clean = next.filter(s => !traps.some(x => x.s === s && x.by === 'me')); if (clean.length && Math.random() < R.avoid) list = clean;
    const s = list[Math.floor(Math.random() * list.length)];
    bot.to = s; bot.state = 'fly'; bot.p = 0; bot.from.copy(N.position); bot.hit = Math.random() >= R.miss || s.i >= R.goal;
    bot.land.set(s.x + (bot.hit ? 0 : s.r + 0.55), 0, s.z); bot.T = 0.42 + Math.hypot(s.x - N.position.x, s.z - N.position.z) * 0.06;
    bot.yaw = Math.atan2(bot.land.x - N.position.x, bot.land.z - N.position.z); blend(jump, 0.06); jump.paused = true;
  };

  const arrive = () => {
    bot.s = bot.to; bot.to = null; me.grow(); idle.reset(); blend(idle, 0.12); rest(); ripple(bot.s.x, bot.s.z, bot.s.r);
    const trap = traps.find(x => x.s === bot.s && x.by === 'me');
    if (trap) { unplant(trap); bot.stun = R.stuck; pop(T('היריב נתקע במלכודת!')); puff(N.position.x, 0.8, N.position.z, 12, ['#2fbf6b', '#fff'], 2.4); tone(500, 120, 0.3, 0.16, 'square'); }
    if (bot.s.i >= R.goal) finish(false);
  };

  const finish = win => { if (done) return; done = true; warn.visible = false; me.end(win); };
  W.arrived = () => { // the player just landed
    const trap = traps.find(x => x.s === me.cur && x.by === 'bot');
    if (trap) { unplant(trap); hitMe(R.stuck, T('נתקעת במלכודת!')); }
    if (me.cur.i >= R.goal) finish(true);
  };

  function botTurn(dt) {
    const p = N.position;
    bot.safe = Math.max(0, bot.safe - dt); bot.throwing = Math.max(0, bot.throwing - dt);
    if (bot.state === 'fall') {
      bot.p += dt; p.x = bot.from.x + bot.vx * bot.p; p.z = bot.from.z + bot.vz * bot.p; p.y = bot.from.y - bot.p * bot.p * 5 + bot.p * 3.5;
      if (!bot.wet && p.y < 0) { bot.wet = true; ripple(p.x, p.z, 0.6); splash(p.x, p.z, 20, 4); }
      N.visible = p.y > -2.4;
      if (bot.p >= R.fallTime) { const q = spot(bot.s); p.set(q.x, groundY(bot.s), q.z); N.visible = true; bot.safe = 1; bot.yaw = 0; mixer.stopAllAction(); idle.reset().play(); puff(q.x, 1, q.z, 10, ['#c14bff', '#fff'], 2); rest(); }
      return;
    }
    if (bot.state === 'fly') {
      bot.p = Math.min(1, bot.p + dt / bot.T); const k = bot.p; if (bot.hit) { const q = spot(bot.to); bot.land.set(q.x, 0, q.z); }
      p.set(bot.from.x + (bot.land.x - bot.from.x) * k, bot.from.y + ((bot.hit ? groundY(bot.to) : 0) - bot.from.y) * k + Math.sin(Math.PI * k) * 0.55, bot.from.z + (bot.land.z - bot.from.z) * k); jump.time = 0.207 + k * 0.644;
      if (k === 1) bot.hit ? arrive() : (ripple(p.x, p.z, 0.6), splash(p.x, p.z, 20, 4), dropBot(0, 1), bot.vx = bot.vz = 0, bot.wet = true);
      return;
    }
    const q = spot(bot.s), ease = Math.min(1, dt * 8); p.x += (q.x - p.x) * ease; p.z += (q.z - p.z) * ease; p.y = groundY(bot.s);
    if (bot.stun > 0) { bot.stun -= dt; return; }
    const ground = (me.state === 'aim' || me.state === 'charge') && safe <= 0;
    // Blade: a short wind-up, so there is time to jump away
    if (bot.swing > 0) {
      bot.yaw = Math.atan2(me.pos.x - p.x, me.pos.z - p.z); bot.swing -= dt;
      if (bot.swing <= 0) { warn.visible = false; if (ground && near() < R.reach) { if (me.block()) { safe = R.immune; pop(T('הבועה חסמה!')); } else { safe = R.immune + 1; me.knock(me.pos.x - p.x, me.pos.z - p.z || 1); } } rest(); }
      return;
    }
    bot.blade -= dt; bot.star -= dt;
    if (bot.blade <= 0 && ground && near() < R.reach) { bot.blade = rnd(...R.bladeEvery); bot.swing = R.bladeWarn; blend(slashA, 0.05); slashA.time = 0.05; tone(300, 700, 0.2, 0.12, 'sawtooth'); return; }
    if (bot.star <= 0 && ground && near() < R.starRange) {
      bot.star = rnd(...R.starEvery); bot.throwing = 0.6; bot.yaw = Math.atan2(me.pos.x - p.x, me.pos.z - p.z); blend(throwA, 0.06); throwA.time = 0.1;
      const o = botStar.clone(); scene.add(o); shots.push({ by: 'bot', o, p: 0, from: new THREE.Vector3(p.x, p.y + 0.95, p.z), to: new THREE.Vector3(me.pos.x, TOP + 0.8, me.pos.z), wait: 0.15 }); tone(900, 1700, 0.16, 0.07, 'triangle'); return;
    }
    if (!bot.throwing) { if (throwA.getEffectiveWeight() > 0.9 || slashA.getEffectiveWeight() > 0.9) blend(idle, 0.2); bot.yaw = 0; }
    bot.wait -= dt;
    if (bot.wait <= 0) { if (Math.random() < R.trapOdds && bot.s.i > me.cur.i) plant(bot.s, 'bot'); leap(); }
  }

  // dt is real time; wdt slows down with the slow-time power
  W.update = (dt, wdt) => {
    if (!W.on) return; time += dt;
    if (count > 0) { const was = Math.ceil(count); count -= dt; if (Math.ceil(count) !== was) { pop(count > 0 ? String(Math.ceil(count)) : T('קדימה!')); tone(count > 0 ? 440 : 880, count > 0 ? 440 : 880, 0.2, 0.12, 'triangle'); } }
    else if (!done) {
      t += dt; stun = Math.max(0, stun - dt); safe = Math.max(0, safe - dt); bladeCd = Math.max(0, bladeCd - dt); trapCd = Math.max(0, trapCd - dt);
      reloadT += dt; if (reloadT > R.reload) { reloadT = 0; me.reload(); }
      botTurn(wdt);
    }
    for (const q of [...shots]) {
      if (q.wait > 0) { q.wait -= dt; continue; }
      q.o.visible = true;
      if (q.by === 'me') {
        q.p = Math.min(1, q.p + dt * 13 / q.d); q.o.position.set(q.from.x + (N.position.x - q.from.x) * q.p, q.from.y + (N.position.y + 1.1 - q.from.y) * q.p, q.from.z + (N.position.z - q.from.z) * q.p); q.o.rotation.y += dt * 32;
        if (q.p === 1) { clearShot(q); if (hittable()) { pop(T('פגיעה!')); stunBot(q.stun); } }
      } else {
        q.p = Math.min(1, q.p + wdt / R.starTime); q.o.position.lerpVectors(q.from, q.to, q.p); q.o.rotation.z += dt * 24; warn.visible = q.p < 1; warn.position.set(q.to.x, TOP + 0.05, q.to.z); warn.scale.setScalar(1.6 - 0.6 * q.p);
        if (q.p === 1) { warn.visible = false; clearShot(q); if ((me.state === 'aim' || me.state === 'charge') && Math.hypot(me.pos.x - q.to.x, me.pos.z - q.to.z) < 0.75) hitMe(R.stun, T('נפגעת!')); }
      }
    }
    if (bot.swing > 0) { warn.visible = true; warn.position.set(me.pos.x, TOP + 0.05, me.pos.z); warn.scale.setScalar(1 + bot.swing); }
    for (const x of [...traps]) { if (!x.s.g.visible) { unplant(x); continue; } x.g.position.set(x.s.x, groundY(x.s), x.s.z); }
    const end = stones.find(s => s.i === R.goal); if (end) gate.position.set(0, 0, end.z0 + 0.7); gate.visible = !!end || gate.visible;
    mixer.update(wdt); N.rotation.set(bot.state === 'fall' && (bot.vx || bot.vz) ? -bot.p * 11 : 0, N.rotation.y + Math.atan2(Math.sin(bot.yaw - N.rotation.y), Math.cos(bot.yaw - N.rotation.y)) * Math.min(1, dt * 14), 0, 'YXZ');
    arrow.position.set(N.position.x, N.position.y + 2.35 + Math.sin(time * 4) * 0.08, N.position.z); arrow.visible = N.visible; arrow.rotation.y = time * 2;
    for (const [g, on, p] of [[myDaze, stun > 0, me.pos], [botDaze, bot.stun > 0, N.position]]) { g.visible = on; g.position.set(p.x, p.y + 1.85, p.z); g.rotation.y = time * 5; }
  };
  return W;
}
