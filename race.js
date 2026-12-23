// Race against a bot: first to the gate wins, and each side can get in the other's way.
import * as THREE from 'three';
import { buildHero } from './hero.js';
import { buildBoss, WORLDS } from './worlds.js';
import { wardrobe, SUITS, SWORDS, STARS } from './gear.js';
import { STAGES, TRICKS, rival } from './ladder.js';
import { T } from './i18n.js';

// The rules both sides share. How fast and how clever the rival is comes from ladder.js, stage by stage
export const R = {
  goal: 30, count: 3,
  think: [0.7, 1.25], miss: 0.06, catchUp: 0.25, easeOff: 0.5, lead: 4,
  starEvery: [5, 8], starTime: 1, starRange: 10, bladeEvery: [3, 5], bladeWarn: 0.6, trapOdds: 0.35, avoid: 0.35,
  stun: 1.3, stuck: 2, fallTime: 1.6, immune: 2,
  reach: 2.6, bladeCd: 4, trapCd: 9, reload: 7,
  pace: 1, dodge: 0, dodgeCd: 4, double: 0, volley: false, tough: 0, recover: 0
};
const LOOK = { suit: '#6a1b8a', dark: '#2a0b38', accent: '#39e07a' };

export function createRace({ scene, stones, TOP, fx, me }) {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const { puff, splash, ripple, sfx, pop } = fx;

  let L = { ...R };
  // Who can race: a ninja in any outfit from the shop, or the boss of a world. One of them is on the river at a time
  const cast = (D, scale, tick) => {
    const mixer = new THREE.AnimationMixer(D.root), act = n => mixer.clipAction(D.clips.find(c => c.name === n)), c = { N: D.root, D, mixer, tick, idle: act('Idle'), jump: act('Jump'), slashA: act('Attack'), throwA: act('Throw') };
    for (const a of [c.jump, c.slashA, c.throwA]) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } c.slashA.timeScale = 1.7; c.throwA.timeScale = 1.45; D.root.scale.setScalar(scale); D.root.visible = false; scene.add(D.root); return c;
  };
  const ninja = buildHero(LOOK), closet = wardrobe(ninja), base = ninja.joints.Shuriken.children[0], racer = cast(ninja, 0.8, t => closet.tick(t)), bosses = {}; base.visible = false;
  let N, mixer, idle, jump, slashA, throwA, tick, D, tall = 0, star = STARS[0];
  const field = c => { if (N) N.visible = false; ({ N, D, mixer, idle, jump, slashA, throwA, tick } = c); }; field(racer);
  const any = l => l[Math.floor(Math.random() * l.length)];
  // now: the action on show. An action that never ran still reports full weight, so weights cannot tell
  let now = null;
  const blend = (to, f = 0.1) => { now = to; for (const a of [idle, jump, slashA, throwA]) if (a !== to && a.getEffectiveWeight() > 0) a.fadeOut(f); to.reset().setEffectiveWeight(1).fadeIn(f).play(); };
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
  const plant = (s, by) => { if (s.i < 1 || s.i >= L.goal || traps.some(t => t.s === s)) return false; const g = new THREE.Group(); for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7, o = new THREE.Mesh(spike, spikeM[by]); o.position.set(Math.sin(a) * s.r * 0.62, 0.1, Math.cos(a) * s.r * 0.62); o.castShadow = true; g.add(o); } scene.add(g); traps.push({ s, by, g }); puff(s.x, 0.5, s.z, 6, ['#fff', '#ccc'], 1.2); sfx('trap'); return true; };

  // Finish gate
  const gate = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#c93a2b' }), gold = new THREE.MeshStandardMaterial({ color: '#ffc62e', emissive: '#7a4a00' });
  const beam = (g, m, x, y, sx, sy, sz) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, 0); o.scale.set(sx, sy, sz); o.castShadow = true; gate.add(o); };
  const tube = new THREE.CylinderGeometry(1, 1, 1, 10), cube = new THREE.BoxGeometry(1, 1, 1);
  beam(tube, red, -3, 1.7, 0.18, 3.4, 0.18); beam(tube, red, 3, 1.7, 0.18, 3.4, 0.18); beam(cube, red, 0, 2.8, 6.2, 0.2, 0.2); beam(cube, gold, 0, 3.45, 7, 0.24, 0.34); gate.visible = false; scene.add(gate);

  // Flying stars, both directions
  let shots = [];
  const clearShot = q => { scene.remove(q.o); if (q.ring) scene.remove(q.ring); shots = shots.filter(o => o !== q); };
  const W = { on: false, stage: 0, tier: 1, name: '', get goal() { return L.goal; }, get tough() { return W.on ? L.tough : 0; }, get rules() { return L; } };
  // Pick the stage before the run starts: its rules, and who shows up. not: the outfit the player is wearing
  W.setup = (stage, tier, not) => {
    const s = STAGES[stage], w = WORLDS[s.world]; W.stage = stage; W.tier = tier; L = { ...R, ...rival(stage, tier, w.id) }; star = any(STARS);
    if (s.boss) { const b = bosses[w.id] ||= (() => { const o = buildBoss(w.id); return cast(o, 1, t => o.pose(t, false)); })(); field(b); tall = 0.75; W.name = w.boss; W.note = T(TRICKS[w.id].note); arrow.material.color.set('#ff4a2e'); }
    else { const suit = any(SUITS.filter(x => x.suit && x.id !== not)); field(racer); closet.suit(suit.id, LOOK); closet.sword(any(SWORDS).id); tall = 0.1; W.name = suit.name; W.note = ''; arrow.material.color.set(suit.accent); }
  };
  let bot, t, count, stun, safe, botCd, bladeCd, trapCd, reloadT, done, time = 0;

  const groundY = s => TOP + s.m.position.y;
  const spot = s => { const mine = me.cur === s, side = mine ? (me.pos.x > s.x ? -1 : 1) : -1; return { x: s.x + side * Math.min(0.5, s.r * 0.55), z: s.z }; };
  const rest = () => { bot.state = 'think'; bot.wait = rnd(...L.think) + (bot.s.i - me.cur.i > L.lead ? L.easeOff : me.cur.i - bot.s.i > L.lead ? -L.catchUp : 0); };

  W.start = () => {
    W.stop(); W.on = true;
    const s = me.cur, p = spot(s);
    bot = { s, to: null, state: 'think', wait: 0.5, p: 0, stun: 0, yaw: 0, safe: 0, star: rnd(...L.starEvery), blade: rnd(...L.bladeEvery), swing: 0, dodgeCd: 1, hop: 0, from: new THREE.Vector3(), land: new THREE.Vector3(), vx: 0, vz: 0, throwing: 0 };
    t = 0; count = L.count + 1.5; stun = safe = botCd = bladeCd = trapCd = reloadT = 0; done = false;
    N.visible = arrow.visible = true; N.position.set(p.x, TOP, p.z); N.rotation.set(0, 0, 0); mixer.stopAllAction(); idle.reset().setEffectiveWeight(1).play(); now = idle;
    me.meet(true);
  };
  // The race is over: clear the river and hand the rival over to the ceremony
  W.bow = () => { W.staged = true; arrow.visible = warn.visible = myDaze.visible = botDaze.visible = false; for (const x of [...traps]) unplant(x); for (const q of [...shots]) clearShot(q); return { root: N, mixer, clips: D.clips, joints: D.joints, tall }; };
  W.weights = () => [idle, jump, slashA, throwA].map(a => a.isRunning() || a.paused ? a.getEffectiveWeight() : 0);
  W.stop = () => {
    W.on = W.staged = false; N.visible = arrow.visible = gate.visible = warn.visible = myDaze.visible = botDaze.visible = false;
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
  const hittable = () => bot.state !== 'fall' && bot.hop <= 0 && bot.safe <= 0 && bot.stun <= 0;
  W.canStar = () => open() && hittable() && near() < L.starRange && !shots.some(q => q.by === 'me');
  W.canSlash = () => open() && hittable() && bot.state !== 'fly' && bladeCd <= 0 && near() < L.reach;
  W.canTrap = () => open() && trapCd <= 0 && me.cur.i > 0 && me.cur.i < L.goal && !traps.some(x => x.s === me.cur);
  W.gap = () => bot.s.i - me.cur.i;

  const stunBot = d => { if (!hittable()) return; bot.stun = d; bot.swing = 0; warn.visible = false; puff(N.position.x, 1.4, N.position.z, 14, ['#fff', '#ffe14a'], 2.6); sfx('hit'); };
  const dropBot = (dx, dz) => {
    const l = Math.hypot(dx, dz) || 1; bot.state = 'fall'; bot.p = 0; bot.vx = dx / l * 3; bot.vz = dz / l * 3; bot.from.copy(N.position); bot.wet = false; bot.swing = bot.stun = 0; bot.to = null;
    blend(jump, 0.05); jump.paused = true; jump.time = 0.83; sfx('dodge');
  };
  const hitMe = (d, word) => {
    if (safe > 0 || done) return;
    safe = d + L.immune; if (me.block()) return pop(T('הבועה חסמה!'));
    stun = d; pop(word); puff(me.pos.x, 1.3, me.pos.z, 14, ['#fff', '#c14bff'], 2.6); sfx('hurt'); me.stunned();
  };

  // The rival sees it coming: a somersault over a star, or a leap away from the blade. Then it needs a moment before the next one
  const dodges = () => { if (bot.dodgeCd > 0 || bot.state !== 'think' || bot.stun > 0 || bot.swing > 0 || Math.random() >= L.dodge) return false; bot.dodgeCd = L.dodgeCd; pop(T('התחמק!')); sfx('dodge'); puff(N.position.x, 0.6, N.position.z, 10, ['#fff', '#ccc'], 2.2); return true; };
  // What the player does to the bot
  W.throwStar = (o, extra) => { shots.push({ by: 'me', o, p: 0, from: new THREE.Vector3(me.pos.x, me.pos.y + 0.95, me.pos.z), d: Math.max(1, near()), stun: L.stun + extra, wait: 0.24, seen: false }); o.visible = false; scene.add(o); };
  W.slash = () => { if (!W.canSlash()) return false; bladeCd = L.bladeCd; if (dodges()) { leap(); return false; } pop(T('למים!')); puff(N.position.x, 1.2, N.position.z, 14, ['#fff', '#ffe14a'], 3); dropBot(N.position.x - me.pos.x, N.position.z - me.pos.z || 1); return true; };
  W.trap = () => { if (!W.canTrap() || !plant(me.cur, 'me')) return; trapCd = L.trapCd; pop(T('מלכודת!')); };
  W.zap = () => { if (hittable()) stunBot(L.stuck); };
  W.fell = () => { safe = R.fallTime + 1; stun = 0; };

  const leap = () => {
    let next = stones.filter(s => s.i === bot.s.i + 1);
    if (L.double && bot.s.i + 2 < L.goal && Math.random() < L.double) { const far = stones.filter(s => s.i === bot.s.i + 2 && Math.hypot(s.x - N.position.x, s.z - N.position.z) < 6.4); if (far.length) next = far; }
    if (!next.length) return;
    let list = next; const clean = next.filter(s => !traps.some(x => x.s === s && x.by === 'me')); if (clean.length && Math.random() < L.avoid) list = clean;
    const s = list[Math.floor(Math.random() * list.length)];
    bot.to = s; bot.state = 'fly'; bot.p = 0; bot.from.copy(N.position); bot.hit = Math.random() >= L.miss || s.i >= L.goal;
    bot.land.set(s.x + (bot.hit ? 0 : s.r + 0.55), 0, s.z); bot.T = (0.42 + Math.hypot(s.x - N.position.x, s.z - N.position.z) * 0.06) * L.pace;
    bot.yaw = Math.atan2(bot.land.x - N.position.x, bot.land.z - N.position.z); blend(jump, 0.06); jump.paused = true;
  };

  const arrive = () => {
    bot.s = bot.to; bot.to = null; me.grow(); idle.reset(); blend(idle, 0.12); rest(); ripple(bot.s.x, bot.s.z, bot.s.r);
    const trap = traps.find(x => x.s === bot.s && x.by === 'me');
    if (trap) { unplant(trap); bot.stun = L.stuck; pop(T('היריב נתקע במלכודת!')); puff(N.position.x, 0.8, N.position.z, 12, ['#2fbf6b', '#fff'], 2.4); sfx('snap'); }
    if (bot.s.i >= L.goal) finish(false);
  };

  const finish = win => { if (done) return; done = true; warn.visible = false; me.end(win); };
  W.arrived = () => { // the player just landed
    const trap = traps.find(x => x.s === me.cur && x.by === 'bot');
    if (trap) { unplant(trap); hitMe(R.stuck, T('נתקעת במלכודת!')); }
    if (me.cur.i >= L.goal) finish(true);
  };

  function botTurn(dt) {
    const p = N.position;
    bot.safe = Math.max(0, bot.safe - dt); bot.dodgeCd = Math.max(0, bot.dodgeCd - dt); bot.throwing = Math.max(0, bot.throwing - dt);
    if (bot.state === 'fall') {
      bot.p += dt; p.x = bot.from.x + bot.vx * bot.p; p.z = bot.from.z + bot.vz * bot.p; p.y = bot.from.y - bot.p * bot.p * 5 + bot.p * 3.5;
      if (!bot.wet && p.y < 0) { bot.wet = true; ripple(p.x, p.z, 0.6); splash(p.x, p.z, 20, 4); sfx('plop', WORLDS[STAGES[W.stage].world].id); }
      N.visible = p.y > -2.4;
      if (bot.p >= L.fallTime) { const q = spot(bot.s); p.set(q.x, groundY(bot.s), q.z); N.visible = true; bot.safe = 1 + L.recover * 0.6; bot.yaw = 0; mixer.stopAllAction(); idle.reset().setEffectiveWeight(1).play(); now = idle; puff(q.x, 1, q.z, 10, ['#c14bff', '#fff'], 2); rest(); }
      return;
    }
    if (bot.state === 'fly') {
      bot.p = Math.min(1, bot.p + dt / bot.T); const k = bot.p; if (bot.hit) { const q = spot(bot.to); bot.land.set(q.x, 0, q.z); }
      p.set(bot.from.x + (bot.land.x - bot.from.x) * k, bot.from.y + ((bot.hit ? groundY(bot.to) : 0) - bot.from.y) * k + Math.sin(Math.PI * k) * 0.55, bot.from.z + (bot.land.z - bot.from.z) * k); jump.time = 0.207 + k * 0.644;
      if (k === 1) bot.hit ? arrive() : (ripple(p.x, p.z, 0.6), splash(p.x, p.z, 20, 4), dropBot(0, 1), bot.vx = bot.vz = 0, bot.wet = true);
      return;
    }
    const q = spot(bot.s), ease = Math.min(1, dt * 8); p.x += (q.x - p.x) * ease; p.z += (q.z - p.z) * ease; p.y = groundY(bot.s);
    if (bot.stun > 0) { bot.hop = 0; if (now !== idle) blend(idle, 0.15); bot.stun -= dt; if (bot.stun <= 0) bot.safe = L.recover; return; }
    if (bot.hop > 0) { bot.hop -= dt; const k = 1 - Math.max(0, bot.hop) / 0.5; p.y += Math.sin(Math.PI * k) * 1.1; jump.time = 0.207 + k * 0.644; if (bot.hop <= 0) { idle.reset(); blend(idle, 0.12); } return; }
    const ground = (me.state === 'aim' || me.state === 'charge') && safe <= 0;
    // Blade: a short wind-up, so there is time to jump away
    if (bot.swing > 0) {
      bot.yaw = Math.atan2(me.pos.x - p.x, me.pos.z - p.z); bot.swing -= dt;
      if (bot.swing <= 0) { warn.visible = false; if (ground && near() < L.reach) { if (me.block()) { safe = L.immune; pop(T('הבועה חסמה!')); } else { safe = L.immune + 1; me.knock(me.pos.x - p.x, me.pos.z - p.z || 1); } } rest(); }
      return;
    }
    bot.blade -= dt; bot.star -= dt;
    if (bot.blade <= 0 && ground && near() < L.reach) { bot.blade = rnd(...L.bladeEvery); bot.swing = L.bladeWarn; blend(slashA, 0.05); slashA.time = 0.05; sfx('ready'); return; }
    if (bot.star <= 0 && ground && near() < L.starRange) {
      bot.star = rnd(...L.starEvery); bot.throwing = 0.6; bot.yaw = Math.atan2(me.pos.x - p.x, me.pos.z - p.z); blend(throwA, 0.06); throwA.time = 0.1;
      const aim = (x, z, wait) => { const o = closet.thrower(star.id, base), r = warn.clone(); r.visible = false; if (o.children[0] && star.id === 'star') o.children[0].visible = true; scene.add(o, r); o.visible = false; shots.push({ by: 'bot', o, ring: r, p: 0, from: new THREE.Vector3(p.x, p.y + 0.95, p.z), to: new THREE.Vector3(x, TOP + 0.8, z), wait }); };
      aim(me.pos.x, me.pos.z, 0.15);
      // The neon boss also covers stones ahead of the player, but always leaves one free
      if (L.volley) { const ahead = stones.filter(s => s.i === me.cur.i + 1).sort((a, b) => Math.hypot(a.x - me.pos.x, a.z - me.pos.z) - Math.hypot(b.x - me.pos.x, b.z - me.pos.z)); if (ahead.length > 1) aim(ahead[0].x, ahead[0].z, 0.3); }
      sfx('throwing'); return;
    }
    if (!bot.throwing) { if (now !== idle) blend(idle, 0.2); bot.yaw = 0; }
    bot.wait -= dt;
    if (bot.wait <= 0) { if (Math.random() < L.trapOdds && bot.s.i > me.cur.i) plant(bot.s, 'bot'); leap(); }
  }

  // dt is real time; wdt slows down with the slow-time power
  W.update = (dt, wdt) => {
    if (!W.on) return; time += dt; if (W.staged) { arrow.visible = myDaze.visible = botDaze.visible = false; mixer.update(dt); tick(time); return; }
    if (count > 0) { const was = Math.ceil(count); count -= dt; if (Math.ceil(count) !== was && count <= L.count) { me.meet(false); pop(count > 0 ? String(Math.ceil(count)) : T('קדימה!')); sfx(count > 0 ? 'count' : 'start'); } }
    else if (!done) {
      t += dt; stun = Math.max(0, stun - dt); safe = Math.max(0, safe - dt); bladeCd = Math.max(0, bladeCd - dt); trapCd = Math.max(0, trapCd - dt);
      reloadT += dt; if (reloadT > L.reload) { reloadT = 0; me.reload(); }
      botTurn(wdt);
    }
    for (const q of [...shots]) {
      if (q.wait > 0) { q.wait -= dt; continue; }
      q.o.visible = true;
      if (q.by === 'me') {
        q.p = Math.min(1, q.p + dt * 13 / q.d); q.o.position.set(q.from.x + (N.position.x - q.from.x) * q.p, q.from.y + (N.position.y + 1.1 - q.from.y) * q.p, q.from.z + (N.position.z - q.from.z) * q.p); q.o.rotation.y += dt * 32; if (q.p > 0.5 && !q.seen) { q.seen = true; if (dodges()) { bot.hop = 0.5; blend(jump, 0.05); jump.paused = true; } }
        if (q.p === 1) { clearShot(q); if (hittable()) { pop(T('פגיעה!')); stunBot(q.stun); } }
      } else {
        q.p = Math.min(1, q.p + wdt / L.starTime); q.o.position.lerpVectors(q.from, q.to, q.p); if (star.spin) q.o.rotation.y += dt * 24; else q.o.rotation.y = Math.atan2(q.to.x - q.from.x, q.to.z - q.from.z); q.ring.visible = q.p < 1; q.ring.position.set(q.to.x, TOP + 0.05, q.to.z); q.ring.scale.setScalar(1.6 - 0.6 * q.p);
        if (q.p === 1) { clearShot(q); if ((me.state === 'aim' || me.state === 'charge') && Math.hypot(me.pos.x - q.to.x, me.pos.z - q.to.z) < 0.75) hitMe(R.stun, T('נפגעת!')); }
      }
    }
    if (bot.swing > 0) { warn.visible = true; warn.position.set(me.pos.x, TOP + 0.05, me.pos.z); warn.scale.setScalar(1 + bot.swing); }
    for (const x of [...traps]) { if (!x.s.g.visible) { unplant(x); continue; } x.g.position.set(x.s.x, groundY(x.s), x.s.z); }
    const end = stones.find(s => s.i === L.goal); if (end) gate.position.set(0, 0, end.z0 + 0.7); gate.visible = !!end || gate.visible;
    mixer.update(wdt); tick(time); N.rotation.set(bot.state === 'fall' && (bot.vx || bot.vz) ? -bot.p * 11 : 0, N.rotation.y + Math.atan2(Math.sin(bot.yaw - N.rotation.y), Math.cos(bot.yaw - N.rotation.y)) * Math.min(1, dt * 14), 0, 'YXZ');
    arrow.position.set(N.position.x, N.position.y + 2.35 + tall + Math.sin(time * 4) * 0.08, N.position.z); arrow.visible = N.visible; arrow.rotation.y = time * 2;
    for (const [g, on, p] of [[myDaze, stun > 0, me.pos], [botDaze, bot.stun > 0, N.position]]) { g.visible = on; g.position.set(p.x, p.y + 1.85 + (p === me.pos ? 0 : tall * 0.8), p.z); g.rotation.y = time * 5; }
  };
  return W;
}
