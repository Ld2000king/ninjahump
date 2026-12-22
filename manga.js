// Manga effects for the shop, trimmed from the janimation kit. All of them remove themselves.
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
let layer;

function spawn(html, x, y, frames, timing) {
  if (RM) return;
  if (!layer) { layer = document.createElement('div'); layer.className = 'ja-fx'; document.body.appendChild(layer); }
  const e = document.createElement('div'); e.innerHTML = html; e.style.left = x + 'px'; e.style.top = y + 'px'; layer.appendChild(e);
  e.animate(frames, { fill: 'backwards', ...timing }).onfinish = () => e.remove();
  return e;
}
const svg = (w, h, box, body) => `<svg width="${w}" height="${h}" viewBox="${box}" style="display:block;overflow:visible">${body}</svg>`;
const mid = (k = 1, extra = '') => `translate(-50%,-50%) scale(${k}) ${extra}`;

// Big sound-effect lettering
export function sfx(x, y, text, size = 56) {
  const at = (k, dx = 0) => `translate(calc(-50% + ${dx}px),-50%) rotate(-10deg) scale(${k}) skewX(-8deg)`;
  spawn(`<span class="ja-sfx" style="font-size:${size}px">${text}</span>`, x, y, [
    { transform: at(2.4), opacity: 0 }, { transform: at(0.88), opacity: 1, offset: 0.14 }, { transform: at(1, 3), offset: 0.28 }, { transform: at(1, -3), offset: 0.34 }, { transform: at(1), opacity: 1, offset: 0.75 }, { transform: at(1.05), opacity: 0 }
  ], { duration: 950, easing: 'ease-out' });
}
// Radial speed lines
export function speedLines(x, y, r = 60) {
  let lines = '';
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + rnd(-0.12, 0.12), a0 = r + rnd(0, 10), a1 = r + 45 + rnd(-15, 15); lines += `<line x1="${Math.cos(a) * a0}" y1="${Math.sin(a) * a0}" x2="${Math.cos(a) * a1}" y2="${Math.sin(a) * a1}" stroke="#17152e" stroke-width="${rnd(1.2, 2.8)}" stroke-linecap="round"/>`; }
  const S = r * 2 + 130;
  spawn(svg(S, S, `${-S / 2} ${-S / 2} ${S} ${S}`, lines), x, y, [{ transform: mid(0.6), opacity: 0 }, { transform: mid(1), opacity: 1, offset: 0.25 }, { transform: mid(1.25), opacity: 0 }], { duration: 420 });
}
// Paper shards
export function shards(x, y, n = 8) {
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), d = rnd(40, 100); spawn(svg(10, 14, '0 0 10 14', `<path d="M5 0 10 6 5 14 0 6Z" fill="#fff" stroke="#e5342b" stroke-width="1.6"/>`), x, y, [{ transform: mid(0.4), opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d + 20}px)) rotate(${rnd(-260, 260)}deg)`, opacity: 0 }], { duration: rnd(500, 800), easing: 'cubic-bezier(.2,.8,.4,1)' }); }
}
// Smoke puff
export function puff(x, y, dx = 0, size = 34) {
  const dots = [[20, 32, 11], [32, 24, 13], [43, 33, 10], [31, 37, 12]], ring = (grow, fill) => dots.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r + grow}" fill="${fill}"/>`).join('');
  spawn(svg(size, size, '0 0 60 60', ring(2, '#17152e') + ring(0, '#fff')), x, y, [{ transform: mid(0.2), opacity: 1 }, { transform: mid(1), opacity: 1, offset: 0.45 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% - 18px)) scale(1.15)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
}
// Three impact strokes
export function ticks(x, y) {
  spawn(svg(26, 22, '0 0 26 22', `<g stroke="#e5342b" stroke-width="3" stroke-linecap="round"><line x1="4" y1="18" x2="2" y2="6"/><line x1="12" y1="18" x2="13" y2="3"/><line x1="20" y1="18" x2="24" y2="7"/></g>`), x, y, [{ transform: mid(0.2), opacity: 1 }, { transform: 'translate(-50%,-70%) scale(1.1)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%,-90%)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' });
}
