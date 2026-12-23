// Music and sound effects, all made on the fly with Web Audio. The tunes themselves are in music.js.
import { song } from './music.js';

const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);
// Each boss gets the boss tune in a different key; the sorcerer is also faster
const BOSS_KEY = { valley: 0, maple: 4, night: -1, snow: 1, neon: 2, ice: -3, lava: -5, desert: -2, shadow: 3 }, BOSS_PACE = { shadow: 1.08 };
// The river under each world: [filter, frequency, volume]
const RIVER = { valley: ['bandpass', 700, 0.1], maple: ['bandpass', 760, 0.1], night: ['bandpass', 460, 0.08], snow: ['bandpass', 1250, 0.07], neon: ['bandpass', 520, 0.07], ice: ['bandpass', 1500, 0.05], lava: ['lowpass', 170, 0.3], desert: ['bandpass', 620, 0.08], shadow: ['bandpass', 300, 0.13] };
const MUSIC = 0.5, FX = 0.85, AHEAD = 0.35;

// ctx is only passed in when a tune is rendered to a file
export function createAudio({ ctx, muted = false, music = true } = {}) {
  let ac = null, out, musicBus, tint, dip, fxBus, room, buf, deck = null, want = null, flow = null;

  // ---- Instruments: short recordings computed once, then played at any pitch
  const build = () => {
    const R = 44100, blank = (c, n) => new AudioBuffer({ numberOfChannels: c, length: n, sampleRate: R }), make = (sec, f) => { const n = Math.ceil(sec * R), b = blank(1, n), d = b.getChannelData(0); f(d, n); let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= (top ? 0.9 / top : 0) * Math.min(1, (n - i) / (R * 0.02)); return b; };
    // Plucked string (Karplus-Strong)
    const string = (m, sec, soft) => make(sec, (d, n) => {
      const p = R / hz(m) - 0.5, L = Math.floor(p), k = p - L, ex = new Float32Array(L); let y = 0; for (let i = 0; i < L; i++) ex[i] = y += (rnd(-1, 1) - y) * soft; const at = Math.floor(L / 5);
      for (let i = 0; i < n; i++) { const a = i > L ? d[i - L] : 0, b = i > L + 1 ? d[i - L - 1] : 0, c = i > L + 2 ? d[i - L - 2] : 0; d[i] = (i < L ? ex[i] - 0.7 * ex[(i - at + L) % L] : 0) + 0.996 * ((1 - k) * (a + b) + k * (b + c)) / 2; }
    });
    const hit = (sec, f) => make(sec, (d, n) => { for (let i = 0; i < n; i++) d[i] = f(i / R); }), sweep = (f, up, fall) => t => Math.sin(2 * Math.PI * f * (t + up * (1 - Math.exp(-t * fall)) / fall));
    const skin = sweep(62, 1.2, 28), deep = sweep(44, 1, 22), thump = sweep(46, 4, 38); let lp = 0;
    const dull = c => lp += (rnd(-1, 1) - lp) * c;
    return {
      koto: [45, 57, 69, 81].map(m => [m, string(m, 1.9, 0.75)]), pluck: [33, 45, 57].map(m => [m, string(m, 1.4, 0.22)]),
      bell: [[76, hit(2.2, t => { const f = 2 * Math.PI * hz(76) * t; return Math.sin(f) * Math.exp(-t * 2.4) + 0.45 * Math.sin(f * 2.76) * Math.exp(-t * 5) + 0.2 * Math.sin(f * 5.4) * Math.exp(-t * 9); })]],
      taiko: hit(0.8, t => Math.tanh((skin(t) * Math.exp(-t * 6) + dull(0.12) * Math.exp(-t * 45) * 3) * 1.6)),
      low: hit(1.3, t => Math.tanh((deep(t) * Math.exp(-t * 3.4) + dull(0.06) * Math.exp(-t * 25) * 3) * 1.8)),
      kick: hit(0.4, t => Math.tanh(thump(t) * Math.exp(-t * 9) * 1.8)),
      snare: hit(0.22, t => rnd(-1, 1) * Math.exp(-t * 22) + Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 30)),
      wood: hit(0.12, t => (Math.sin(2 * Math.PI * 900 * t) + 0.5 * Math.sin(2 * Math.PI * 2430 * t)) * Math.exp(-t * 45)),
      shaker: hit(0.09, t => { const w = rnd(-1, 1); lp += (w - lp) * 0.5; return (w - lp) * Math.exp(-t * 55); }),
      gong: hit(3, t => [1, 1.48, 2.03, 2.74, 3.76, 5.1].reduce((a, k, i) => a + Math.sin(2 * Math.PI * 92 * k * t + i) * Math.exp(-t * (0.9 + i * 0.55)) / (1 + i * 0.35), 0) * Math.min(1, t * 60)),
      // Loops cleanly: the end is faded into the start
      noise: (() => { const n = R * 3, m = Math.floor(R * 0.2), b = blank(1, n), d = b.getChannelData(0), x = Float32Array.from({ length: n + m }, () => rnd(-1, 1)); for (let i = 0; i < n; i++) d[i] = i < m ? x[i] * Math.sqrt(i / m) + x[n + i] * Math.sqrt(1 - i / m) : x[i]; return b; })()
    };
  };
  // The echo has to match the device's own sample rate, so it waits for the first touch
  const hall = () => { const R = ac.sampleRate, n = Math.floor(R * 1.6), b = ac.createBuffer(2, n, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (rnd(-1, 1) - y) * 0.45; d[i] = y * (1 - i / n) ** 3; } } return b; };
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  const boot = c => {
    ac = c; buf ||= build();
    const squash = ac.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 6; squash.attack.value = 0.004; squash.release.value = 0.2; squash.connect(ac.destination);
    out = gain(muted ? 0 : 0.8, squash); fxBus = gain(FX, out);
    tint = ac.createBiquadFilter(); tint.type = 'lowpass'; tint.frequency.value = 18000; tint.connect(out); dip = gain(1, tint); musicBus = gain(MUSIC, dip);
    room = ac.createConvolver(); room.buffer = hall(); room.connect(gain(0.3, dip));
  };

  // ---- Building blocks. t is the time to start, v the volume
  const env = (g, t, v, up, dur, down) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.setValueAtTime(v, Math.max(t + up, t + dur - down)); g.gain.linearRampToValueAtTime(0, t + dur); };
  const sample = (b, t, v, to, rate = 1, dur = 0) => { const s = ac.createBufferSource(), g = gain(v, to); s.buffer = b; s.playbackRate.value = rate; s.connect(g); s.start(t); if (dur) { g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.12); s.stop(t + dur + 0.13); } };
  const pitched = (set, m, t, v, to, dur) => { const [base, b] = set.reduce((a, q) => Math.abs(q[0] - m) < Math.abs(a[0] - m) ? q : a); sample(b, t, v, to, 2 ** ((m - base) / 12), dur); };
  const osc = (type, f, t, dur, to, det = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + dur + 0.02); return o; };
  const wobble = (o, t, dur, rate, cents) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(cents, t + Math.min(0.5, dur)); osc('sine', rate, t, dur, g); for (const q of o) g.connect(q.detune); };
  const lowpass = (f, q, to) => { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = f; l.Q.value = q; l.connect(to); return l; };
  const PLAY = {
    koto: (m, t, d, v, to) => pitched(buf.koto, m, t, v, to), pluck: (m, t, d, v, to) => pitched(buf.pluck, m, t, v, to, d), bell: (m, t, d, v, to) => pitched(buf.bell, m, t, v * 0.8, to),
    flute: (m, t, d, v, to) => { d = d * 0.96 + 0.05; const g = gain(0, to), f = hz(m), o = osc('sine', f, t, d, g), p = osc('triangle', f, t, d, gain(0.25, g)), a = osc('sine', f * 2, t, d, gain(0.12, g)); env(g, t, v * 0.75, 0.06, d, 0.1); wobble([o, p, a], t, d, 5, 11); air(t, d, v * 0.05, to, f * 2, f * 2, 1.5, 0.05); },
    reed: (m, t, d, v, to) => { d *= 0.98; const g = gain(0, to), l = lowpass(2100, 2, g), f = hz(m), o = osc('sawtooth', f, t, d, gain(0.6, l)), p = osc('square', f, t, d, gain(0.35, l)); for (const q of [o, p]) { q.frequency.setValueAtTime(f * 0.95, t); q.frequency.exponentialRampToValueAtTime(f, t + 0.07); } env(g, t, v, 0.04, d, 0.07); wobble([o, p], t, d, 5.5, 22); },
    brass: (m, t, d, v, to) => { d *= 0.96; const g = gain(0, to), l = lowpass(600, 0.8, g), f = hz(m); l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(2600, t + 0.07); l.frequency.exponentialRampToValueAtTime(1100, t + Math.max(0.1, d)); const o = [osc('sawtooth', f, t, d, gain(0.5, l), -6), osc('sawtooth', f, t, d, gain(0.5, l), 6), osc('sawtooth', f / 2, t, d, gain(0.3, l))]; env(g, t, v, 0.03, d, 0.08); wobble(o, t, d, 5.2, 9); },
    lead: (m, t, d, v, to) => { d *= 0.9; const g = gain(0, to), l = lowpass(3400, 1, g), f = hz(m); osc('square', f, t, d, gain(0.5, l), -5); osc('sawtooth', f, t, d, gain(0.5, l), 7); env(g, t, v, 0.008, d, 0.06); },
    blip: (m, t, d, v, to) => { const g = gain(0, to); osc('square', hz(m), t, 0.13, lowpass(2600, 1, g)); env(g, t, v, 0.004, 0.13, 0.11); },
    synth: (m, t, d, v, to) => { d *= 0.85; const g = gain(0, to), l = lowpass(900, 5, g); l.frequency.setValueAtTime(950, t); l.frequency.exponentialRampToValueAtTime(220, t + d); osc('sawtooth', hz(m), t, d, l); osc('triangle', hz(m) * 2, t, d, gain(0.3, g)); env(g, t, v, 0.006, d, 0.05); },
    pad: (m, t, d, v, to) => { const g = gain(0, to), l = lowpass(1300, 0.4, g), f = hz(m); osc('triangle', f, t, d + 0.4, l, -7); osc('sawtooth', f, t, d + 0.4, gain(0.22, l), 7); env(g, t, v, 0.45, d + 0.4, 0.5); }
  };
  // Filtered noise that slides from f to g: wind, water, blades
  const air = (t, d, v, to, f, g, q = 1, up = 0.01, type = 'bandpass') => { const s = ac.createBufferSource(), l = ac.createBiquadFilter(), e = gain(0, to); s.buffer = buf.noise; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(g, t + d); s.connect(l).connect(e); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + up); e.gain.exponentialRampToValueAtTime(0.0005, t + d); s.start(t, rnd(0, 2)); s.stop(t + d + 0.02); };
  const slide = (type, f, g, t, d, v, to, cut = 0) => { const e = gain(0, to), o = osc(type, f, t, d, cut ? lowpass(cut, 0.7, e) : e); o.frequency.exponentialRampToValueAtTime(g, t + d); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + 0.008); e.gain.exponentialRampToValueAtTime(0.0005, t + d); };
  const run = (notes, t, gap, inst, v, to, d = 0.3) => notes.forEach((m, i) => PLAY[inst](m, t + i * gap, d, v, to));
  const clang = (t, v, to, f = 1) => { [2150, 3270, 4890, 6130].forEach((k, i) => slide('sine', k * f, k * f * 0.995, t, 0.5 - i * 0.09, v / (1 + i * 0.6), to)); };

  // ---- Effects
  const SCALE = [0, 2, 4, 7, 9];
  const FXS = {
    tap: (t, o) => sample(buf.wood, t, 0.2, o, 1.25),
    refuse: (t, o) => { sample(buf.wood, t, 0.45, o, 0.5); sample(buf.wood, t + 0.1, 0.45, o, 0.42); },
    swap: (t, o) => run([76, 83], t, 0.07, 'koto', 0.35, o),
    buy: (t, o) => { sample(buf.taiko, t, 0.6, o); run([79, 83, 86, 91], t, 0.07, 'koto', 0.4, o); run([91, 98], t + 0.28, 0.08, 'bell', 0.25, o); },
    train: (t, o) => { air(t, 0.5, 0.12, o, 500, 5000, 1, 0.3); run([67, 72, 76, 79, 84], t, 0.07, 'koto', 0.4, o); sample(buf.taiko, t + 0.35, 0.7, o); },
    coin: (t, o) => { slide('triangle', 1319, 1319, t, 0.07, 0.13, o); slide('triangle', 1976, 1976, t + 0.055, 0.22, 0.13, o); slide('sine', 3952, 3952, t + 0.055, 0.12, 0.03, o); },
    jump: (t, o) => { air(t, 0.3, 0.22, o, 500, 2200, 1.2, 0.08); slide('triangle', 250, 560, t, 0.16, 0.12, o); },
    land: (t, o) => { sample(buf.wood, t, 0.4, o, rnd(0.42, 0.5)); air(t, 0.16, 0.14, o, 900, 300, 0.8); drops(t + 0.04, 2, 0.05, o); },
    // Perfect landings climb the scale while the streak lasts
    perfect: (t, o, n = 1) => { const k = Math.min(9, n - 1), at = i => 72 + SCALE[(k + i) % 5] + 12 * Math.floor((k + i) / 5); sample(buf.wood, t, 0.35, o, 0.5); run([at(0), at(2), at(4)], t, 0.055, 'koto', 0.42, o); PLAY.bell(at(4), t + 0.11, 0, 0.22, o); },
    slash: (t, o) => { air(t, 0.2, 0.55, o, 6500, 1100, 1.4, 0.03); clang(t + 0.03, 0.03, o, rnd(0.95, 1.1)); },
    dash: (t, o) => { air(t, 0.32, 0.5, o, 700, 5200, 1.6, 0.12); slide('triangle', 300, 900, t, 0.2, 0.1, o); },
    throwing: (t, o) => { for (let i = 0; i < 5; i++) air(t + i * 0.045, 0.06, 0.34 - i * 0.05, o, 3200 + i * 350, 4200, 3, 0.012); clang(t, 0.015, o, 1.3); },
    hit: (t, o) => { sample(buf.taiko, t, 0.75, o, rnd(1.25, 1.45)); air(t, 0.13, 0.5, o, 2600, 500, 0.7); slide('square', 520, 110, t, 0.16, 0.08, o, 1500); },
    chip: (t, o) => { clang(t, 0.06, o, 0.8); sample(buf.wood, t, 0.5, o, 0.7); },
    parry: (t, o) => { clang(t, 0.12, o); clang(t + 0.05, 0.07, o, 1.34); sample(buf.wood, t, 0.7, o, 0.6); },
    ready: (t, o) => { clang(t, 0.035, o, 1.2); slide('sawtooth', 240, 620, t, 0.2, 0.09, o, 1800); },
    claw: (t, o) => { for (let i = 0; i < 3; i++) air(t + i * 0.05, 0.14, 0.38, o, 3600 - i * 500, 900, 1.8, 0.02); slide('sawtooth', 210, 90, t, 0.25, 0.14, o, 900); },
    hurt: (t, o) => { sample(buf.low, t, 0.8, o, 1.4); air(t, 0.18, 0.45, o, 1500, 250, 0.7); slide('square', 300, 70, t, 0.28, 0.13, o, 1200); },
    splash: (t, o, where) => {
      if (where === 'lava') { air(t, 0.9, 0.4, o, 5000, 1800, 0.6, 0.05, 'highpass'); slide('sine', 160, 45, t, 0.4, 0.4, o); for (let i = 0; i < 4; i++) slide('sine', rnd(90, 140), rnd(200, 300), t + 0.15 + i * 0.13, 0.1, 0.16, o); return; }
      if (where === 'shadow') { slide('sine', 700, 60, t, 1.1, 0.24, o); air(t, 1.1, 0.35, o, 1800, 150, 1, 0.1); return; }
      sample(buf.low, t, 0.4, o, 2); air(t, 0.55, 0.6, o, 2600, 500, 0.6, 0.02); air(t + 0.1, 0.5, 0.2, o, 4500, 2200, 0.7, 0.08); drops(t + 0.2, 6, 0.08, o);
    },
    plop: (t, o, where) => { if (where === 'lava') air(t, 0.5, 0.25, o, 5000, 2500, 0.6, 0.03, 'highpass'); else { air(t, 0.35, 0.32, o, 2000, 600, 0.6, 0.02); drops(t + 0.1, 3, 0.07, o); } },
    skid: (t, o) => { air(t, 0.45, 0.16, o, 5200, 3000, 2.5, 0.06); slide('sine', 1900, 1300, t, 0.4, 0.035, o); },
    power: (t, o) => { run([69, 74, 76, 81], t, 0.05, 'koto', 0.4, o); air(t, 0.5, 0.18, o, 600, 6000, 1.4, 0.25); PLAY.bell(93, t + 0.2, 0, 0.16, o); },
    fire: (t, o) => { air(t, 0.8, 0.5, o, 300, 1500, 0.6, 0.12); slide('sawtooth', 70, 180, t, 0.5, 0.16, o, 500); },
    laser: (t, o) => { slide('sawtooth', 2200, 180, t, 0.4, 0.16, o, 5000); slide('square', 1100, 90, t, 0.4, 0.08, o, 3000); air(t, 0.35, 0.16, o, 6000, 1200, 1); },
    pounce: (t, o) => { growl(t, 0.45, 190, 80, 0.3, o); air(t, 0.3, 0.25, o, 500, 2200, 1, 0.1); },
    dragon: (t, o) => { growl(t, 1.3, 70, 150, 0.55, o); FXS.splash(t, o); sample(buf.low, t, 0.8, o, 0.8); run([62, 69, 74, 81, 86], t + 0.15, 0.09, 'koto', 0.34, o); },
    roar: (t, o) => growl(t, 0.55, 150, 75, 0.4, o),
    spit: (t, o) => { growl(t, 0.4, 210, 90, 0.34, o); air(t, 0.45, 0.35, o, 1800, 400, 0.8, 0.03); },
    boom: (t, o) => { sample(buf.low, t, 0.9, o, 1.15); air(t, 0.5, 0.6, o, 1400, 120, 0.5, 0.008, 'lowpass'); },
    geyser: (t, o) => { air(t, 0.6, 0.4, o, 500, 2600, 0.6, 0.06); slide('sine', 60, 130, t, 0.4, 0.3, o); },
    ice: (t, o) => { for (let i = 0; i < 5; i++) slide('sine', rnd(2200, 4200), rnd(1800, 3000), t + i * 0.05, 0.16, 0.05, o); air(t, 0.4, 0.14, o, 6000, 2500, 1.5, 0.02); },
    slam: (t, o) => { sample(buf.low, t, 1, o, 0.85); sample(buf.taiko, t, 0.6, o, 0.8); air(t, 0.4, 0.4, o, 700, 90, 0.6, 0.008, 'lowpass'); },
    bubble: (t, o) => { drops(t, 5, 0.06, o); slide('sine', 300, 900, t, 0.3, 0.2, o); },
    phoenix: (t, o) => { FXS.fire(t, o); run([69, 76, 81, 88], t, 0.08, 'koto', 0.4, o); },
    chest: (t, o) => { for (let i = 0; i < 6; i++) sample(buf.wood, t + i * 0.055, 0.12 + i * 0.03, o, 0.4 + i * 0.05); slide('sawtooth', 120, 210, t, 0.35, 0.07, o, 700); },
    prize: (t, o) => { sample(buf.taiko, t, 0.7, o); run([67, 71, 74, 79, 83, 86, 91], t, 0.075, 'koto', 0.42, o); run([91, 95, 98], t + 0.5, 0.1, 'bell', 0.24, o); },
    jackpot: (t, o) => { run([79, 83, 86, 91, 95, 98], t, 0.06, 'bell', 0.26, o); },
    boing: (t, o) => { const e = gain(0, o), q = osc('triangle', 140, t, 0.8, e); for (let i = 0; i < 9; i++) q.frequency.linearRampToValueAtTime(i % 2 ? 200 + i * 45 : 420 + i * 50, t + 0.07 * (i + 1)); env(e, t, 0.3, 0.01, 0.8, 0.5); },
    zoom: (t, o) => { air(t, 0.9, 0.45, o, 400, 5000, 1.2, 0.3); slide('triangle', 260, 1300, t, 0.6, 0.12, o); },
    level: (t, o) => run([74, 79, 81, 86], t + 0.2, 0.08, 'koto', 0.32, o),
    badge: (t, o) => { run([79, 86, 91], t, 0.08, 'bell', 0.24, o); },
    world: (t, o) => { sample(buf.gong, t, 0.35, o, 1.5); run([62, 67, 69, 74, 79], t + 0.05, 0.09, 'koto', 0.38, o); },
    near: (t, o) => { sample(buf.gong, t, 0.6, o); for (let i = 0; i < 3; i++) sample(buf.low, t + i * 0.42, 0.5 + i * 0.15, o); },
    gong: (t, o) => { sample(buf.gong, t, 0.8, o, 0.85); [0, 0.14, 0.28].forEach(k => sample(buf.taiko, t + k, 0.8, o, 0.9)); },
    tired: (t, o) => { slide('sine', 620, 240, t, 0.5, 0.18, o); run([81, 88], t + 0.12, 0.09, 'bell', 0.24, o); },
    beaten: (t, o) => { sample(buf.gong, t, 0.6, o, 1.2); sample(buf.low, t, 0.9, o); run([67, 72, 76, 79, 84], t + 0.08, 0.1, 'koto', 0.5, o); [60, 64, 67, 72].forEach(m => PLAY.brass(m, t + 0.62, 1.1, 0.13, o)); run([91, 96], t + 0.7, 0.12, 'bell', 0.24, o); },
    princess: (t, o) => { run([67, 71, 74, 79, 83, 86], t + 0.2, 0.12, 'koto', 0.42, o); PLAY.flute(86, t + 0.95, 0.4, 0.22, o); PLAY.flute(91, t + 1.35, 1, 0.22, o); run([91, 95, 98], t + 1, 0.12, 'bell', 0.2, o); },
    win: (t, o) => { [0, 0.16, 0.32].forEach(k => sample(buf.taiko, t + k, 0.8, o)); [[67, 0, 0.15], [67, 0.16, 0.15], [72, 0.32, 0.3], [76, 0.64, 0.3], [79, 0.96, 1.1]].forEach(([m, k, d]) => { PLAY.brass(m, t + k, d, 0.17, o); PLAY.koto(m + 12, t + k, d, 0.35, o); }); [60, 64, 72].forEach(m => PLAY.brass(m, t + 0.96, 1.1, 0.1, o)); sample(buf.gong, t + 0.96, 0.4, o, 1.5); },
    lose: (t, o) => { [[76, 0], [72, 0.2], [69, 0.4], [64, 0.65]].forEach(([m, k]) => PLAY.koto(m, t + k, 1, 0.45, o)); PLAY.flute(57, t + 0.65, 1.2, 0.2, o); sample(buf.low, t + 0.65, 0.5, o); },
    record: (t, o) => { run([67, 72, 74, 79, 84], t, 0.09, 'koto', 0.45, o); sample(buf.taiko, t + 0.36, 0.7, o); run([91, 96], t + 0.5, 0.1, 'bell', 0.24, o); },
    count: (t, o) => { sample(buf.taiko, t, 0.9, o); PLAY.koto(69, t, 0.3, 0.35, o); },
    start: (t, o) => { sample(buf.gong, t, 0.45, o, 1.6); sample(buf.low, t, 0.9, o); PLAY.koto(81, t, 0.4, 0.45, o); PLAY.koto(76, t, 0.4, 0.35, o); },
    trap: (t, o) => { sample(buf.wood, t, 0.6, o, 0.8); clang(t + 0.05, 0.06, o, 0.7); },
    snap: (t, o) => { clang(t, 0.1, o, 0.75); sample(buf.wood, t, 0.8, o, 0.5); slide('square', 420, 120, t, 0.25, 0.08, o, 1400); },
    dodge: (t, o) => air(t, 0.22, 0.4, o, 1200, 4200, 1.4, 0.06)
  };
  const drops = (t, n, gap, o) => { for (let i = 0; i < n; i++) { const f = rnd(500, 1200); slide('sine', f, f * 1.9, t + i * gap + rnd(0, 0.03), 0.07, 0.09, o); } };
  const growl = (t, d, f, g, v, to) => { const e = gain(0, to), l = lowpass(700, 3, e); l.frequency.setValueAtTime(350, t); l.frequency.linearRampToValueAtTime(1300, t + d * 0.35); l.frequency.linearRampToValueAtTime(260, t + d); const o = [osc('sawtooth', f, t, d, l), osc('sawtooth', f * 1.03, t, d, l), osc('square', f / 2, t, d, gain(0.5, l))]; o[0].frequency.linearRampToValueAtTime(g, t + d); o[1].frequency.linearRampToValueAtTime(g * 1.03, t + d); o[2].frequency.linearRampToValueAtTime(g / 2, t + d); wobble(o, t, d, 27, 130); env(e, t, v, d * 0.15, d, d * 0.5); air(t, d, v * 0.5, to, 500, 260, 0.8, d * 0.2); };
  // Volume of each effect next to the music; anything not listed plays as written
  const LEVEL = {
    tap: 3, swap: 1.3, coin: 2.3, jump: 3.2, land: 2.4, perfect: 1.2, slash: 2.5, dash: 1.8, throwing: 2.7, hit: 1.5, chip: 2.3, parry: 2, ready: 3.2, claw: 2.5, hurt: 1.3, splash: 1.3, plop: 2, skid: 2, fire: 2.3, laser: 2.6,
    pounce: 0.7, dragon: 0.62, roar: 0.5, spit: 0.62, geyser: 2.1, ice: 3.6, slam: 0.85, bubble: 2.4, chest: 1.4, zoom: 1.7, near: 0.85, gong: 0.75, win: 0.75, beaten: 0.9, trap: 2.3, snap: 1.9, dodge: 2
  }, bus = {};
  // The music steps back for these, for as many seconds
  const DUCK = { win: 2, lose: 2, beaten: 1.8, gong: 1.4, near: 1.2, princess: 2.2, prize: 1.2, record: 1.4, dragon: 1, world: 0.9 }, last = {};
  const live = () => ac && !muted && ac.state !== 'suspended' && ac.state !== 'interrupted';
  const sfx = (name, arg, delay = 0) => {
    if (!live()) return; const f = FXS[name]; if (!f) return console.warn('No sound called ' + name);
    // The same sound twice at once is only louder, so play one
    const t = ac.currentTime + 0.005 + delay; if (Math.abs(t - (last[name] ?? -1)) < 0.045) return; last[name] = t; f(t, bus[name] ||= gain(LEVEL[name] || 1, fxBus), arg);
    if (DUCK[name]) { const g = dip.gain, n = ac.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(0.35, n, 0.05); g.setTargetAtTime(1, n + DUCK[name], 0.35); }
  };

  // ---- Music: a deck plays one tune; changing the tune fades one deck out and starts another
  const LEAD = { koto: 1.5, flute: 0.72, bell: 1.1 };
  const step = d => {
    const s = d.s, [part, inst, kit] = s.form[Math.floor(d.i / 128) % s.form.length], P = s.parts[part], n = d.i % 128, bar = n >> 4, q = n % 16, e = q >> 1, t = d.t, beat = d.sec * 2, c = P.chords[bar], key = d.key, v = () => rnd(0.88, 1.08);
    for (const [k, p] of Object.entries(s.drums[kit])) if (p[q] === 'x') sample(buf[k], t, { taiko: 0.42, low: 0.42, kick: 0.5, snare: 0.22, wood: 0.13, shaker: 0.1 }[k] * v() * (q % 8 ? 0.8 : 1), d.dry, k === 'taiko' && q % 8 ? 1.12 : 1);
    if (!(q & 1)) {
      const l = P.lead[bar][e]; if (l) PLAY[inst](l.m + key, t, l.len * beat, s.leadVol * v() * (LEAD[inst] || 1), d.wet);
      const a = s.arp[1][e]; if (a >= 0) { const N = c.notes.length; let r = c.root; while (r < 50) r += 12; PLAY[s.arp[0]](r + c.notes[a % N] + 12 * Math.floor(a / N) + key, t, beat, s.arp[2] * v(), d.wet); }
      const b = s.bass[1][e]; if (b !== '.') PLAY[s.bass[0]](c.root + (b === 'o' ? 12 : 0) + key, t, beat * (s.bass[1][e + 1] === '.' ? 2 : 1), s.bass[2] * v(), d.dry);
    }
    if (!q && s.pad) { let r = c.root; while (r < 48) r += 12; c.notes.forEach(k => PLAY.pad(r + k + key, t, d.sec * 16, s.pad * 0.16, d.wet)); }
  };
  const fill = until => { if (!deck) return; if (deck.t < ac.currentTime - 0.05) deck.t = ac.currentTime + 0.05; while (deck.t < until) { step(deck); deck.i++; deck.t += deck.sec; } };
  // A deck has a dry side for drums and bass and a wet side that also feeds the echo
  const start = id => {
    const t = ac.currentTime; if (deck) { const o = deck; for (const g of [o.dry.gain, o.send.gain]) { g.setValueAtTime(1, t); g.linearRampToValueAtTime(0, t + 0.6); } setTimeout(() => { o.dry.disconnect(); o.wet.disconnect(); o.send.disconnect(); }, 3000); deck = null; }
    if (!id) return; const [name, w] = id.split(':'), s = song(name), dry = gain(1, musicBus), wet = gain(1, dry), send = gain(1, room); wet.connect(send);
    deck = { id, s, dry, wet, send, i: 0, t: t + (ctx ? 0.05 : 0.25), sec: 15 / (s.bpm * (BOSS_PACE[w] || 1)), key: name === 'boss' ? BOSS_KEY[w] || 0 : 0 };
  };
  const river = w => {
    if (flow && flow.w === w) return; const t = ac.currentTime; if (flow) { const o = flow; o.g.gain.setTargetAtTime(0, t, 0.4); o.s.stop(t + 2.5); flow = null; } const r = RIVER[w]; if (!r) return;
    const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = gain(0, out), sway = gain(r[1] * 0.25, l.frequency); s.buffer = buf.noise; s.loop = true; l.type = r[0]; l.frequency.value = r[1]; l.Q.value = 0.7; s.connect(l).connect(g); g.gain.setTargetAtTime(r[2], t, 0.8);
    const o = ac.createOscillator(); o.frequency.value = 0.23; o.connect(sway); s.onended = () => { o.stop(); g.disconnect(); }; o.start(); s.start(); flow = { w, s, g };
  };
  let scene = {}, dull = false;
  const apply = () => {
    if (!ac) return; const id = !muted && music ? scene.song || null : null; if (id !== want) { want = id; start(id); }
    river(muted ? null : scene.river || null); if (dull !== !!scene.slow) { dull = !!scene.slow; tint.frequency.setTargetAtTime(dull ? 650 : 18000, ac.currentTime, 0.12); }
  };
  if (ctx) boot(ctx); else try { buf = build(); } catch (e) { console.warn(e); }
  return {
    sfx, names: Object.keys(FXS), fill,
    // Browsers only allow sound after a touch or a key, so this is called on each one
    wake: () => { try { if (!ac) { const C = self.AudioContext || self.webkitAudioContext; if (!C) return; boot(new C({ latencyHint: 'interactive' })); setInterval(() => live() && fill(ac.currentTime + AHEAD), 60); apply(); } if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => { }); } catch (e) { console.warn(e); } },
    sleep: () => { if (ac?.state === 'running') ac.suspend().catch(() => { }); },
    // What should be heard now: { song, river, slow }. Cheap enough to call on every frame
    scene: s => { scene = s; apply(); },
    get muted() { return muted; }, set muted(v) { muted = v; if (ac) out.gain.setTargetAtTime(v ? 0 : 0.8, ac.currentTime, 0.02); apply(); },
    get music() { return music; }, set music(v) { music = v; apply(); },
    get state() { return { ctx: ac?.state, song: deck?.id || null, step: deck?.i, river: flow?.w || null }; }
  };
}
