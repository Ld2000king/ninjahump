// The shop: a turning stage. The goods stand in a circle, a finger spins them, and whoever comes to the front gets the light,
// the colour of the room and the card with the price. Kyu keeps the shop. Only what can still be bought is here: the rest is in the locker.
// goods: { suit, sword, star, beast }. describe fills an element with what the item does. buy pays for it and answers whether it worked
const ROWS = [['suit', 'חליפות'], ['sword', 'חרבות'], ['star', 'כוכבים'], ['beast', 'חיה קוסמית']];
// The light each item brings. A sword without a line here takes the colour of its own trail
const GLOW = {
  samurai: '#d8402a', panda: '#5fbf5a', shadow: '#4a63e8', scout: '#a8763a', scarab: '#f0a81e', rush: '#8fd61e', paw: '#6fb4ee', dragon: '#1fa88a', crane: '#e8574a', ember: '#ff6a14', gold: '#ffc21e', jade: '#2fae5c', lionheart: '#e8942a', eclipse: '#8a3ff0',
  kunai: '#7d8fb8', venom: '#7ac52a', feather: '#ffc21e', boomerang: '#e8872a', plasma: '#22bfe0', fireball: '#ff5a1a', magma: '#f0762a',
  turtle: '#5a4ae0', whale: '#3a6cf0', phoenix: '#ff6a14', tiger: '#4a5cf0'
};
const TURN = 130, SEEN = 7; // finger pixels for one item, and how many places the circle has
export const artOf = (t, id) => `menu/${t === 'suit' ? 'stand' : 'arm-' + t}-${id}.webp`;

export function createMarket({ $, T, goods, has, coins, badge, describe, buy, wear, sfx, calm, actor }) {
  let tab = 'suit', list = [], pos = 0, goal = 0, front = -1, drag = null, frame = 0, last = 0, hush = 0, W = 0, H = 0;
  const ring = $('ring'), floor = $('floor'), coin = '<i class="coin"></i>', side = () => getComputedStyle($('market')).direction === 'rtl' ? -1 : 1;
  const sale = t => goods[t].filter(i => !i.chest && !has(t, i.id)).sort((a, b) => a.price - b.price), wrap = d => { const n = list.length; return ((d + n / 2) % n + n) % n - n / 2; };
  const say = (text, mood = 'hi', stay) => { $('keeper').src = `menu/guide-${mood}.webp`; $('says').textContent = text; $('says').classList.add('on'); clearTimeout(hush); if (!stay) hush = setTimeout(() => { $('says').classList.remove('on'); $('keeper').src = 'menu/guide-hi.webp'; }, 4200); };
  const card = () => {
    const i = list[front], mine = has(tab, i.id), short = i.price - coins(), b = tab === 'suit' && badge(i);
    $('w-name').textContent = i.name; $('w-count').textContent = `\u2066${front + 1}/${list.length}\u2069`; describe($('w-note'), tab, i.id);
    $('w-tier').hidden = !b; if (b) { $('w-tier').textContent = b[1]; $('w-tier').dataset.n = b[0]; }
    $('w-buy').setAttribute('aria-disabled', !mine && short > 0); $('w-buy').classList.toggle('mine', mine);
    $('w-buy').textContent = mine ? T('פתח בלוקר') : short > 0 ? T('חסרים לך {n} מטבעות', { n: short }) : T('קנה ב־{n} מטבעות', { n: i.price });
    ring.children[front].classList.toggle('sold', mine);
  };
  // Puts everyone in place on the circle, and changes the card when somebody else comes to the front
  const lay = () => {
    const n = list.length, step = Math.PI * 2 / Math.min(n, SEEN), wide = Math.min(W * 0.44, 250), dir = side(), now = ((Math.round(pos) % n) + n) % n;
    for (let k = 0; k < n; k++) {
      const b = ring.children[k], d = wrap(k - pos), far = Math.abs(d); if (far > 3.45) { b.style.visibility = 'hidden'; continue; }
      const z = Math.cos(d * step), near = ((z + 1) / 2) ** 2.2, s = 0.4 + near * 0.6, img = b.firstChild; if (!img.src) img.src = img.dataset.src;
      b.style.visibility = 'visible'; b.style.transform = `translate(${dir * Math.sin(d * step) * wide}px,${(near - 1) * H * 0.13}px) scale(${s})`; b.style.zIndex = Math.round(near * 20); b.style.opacity = Math.min(1, (3.45 - far) * 3);
      const dark = (0.45 + Math.round(near * 11) / 20).toFixed(2); if (b.dark !== dark) { b.dark = dark; b.classList.toggle('back', near < 0.4); img.style.filter = `brightness(${dark})`; }
    }
    $('plate').style.setProperty('--turn', `${-dir * pos * step}rad`);
    if (now === front) return;
    ring.children[front]?.classList.remove('front'); if (front >= 0) sfx('tap'); front = now; ring.children[front].classList.add('front'); const i = list[front]; $('market').style.setProperty('--glow', GLOW[i.id] || i.trail || '#ff9a2e'); card();
  };
  // Once the stage stands still, the picture in front gives way to the living ninja. A turn of the stage brings the picture back
  let live = null;
  const still = () => { live?.classList.remove('live'); live = null; };
  const perform = name => { const b = ring.children[front]; if (calm || !actor || tab !== 'suit' || !b) return false; try { if (actor.canvas.parentNode !== b) b.append(actor.canvas); actor.start(list[front].id, name); live = b; b.classList.add('live'); return true; } catch (e) { console.warn(e); still(); actor = null; return false; } };
  const run = t => { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (!drag) { pos += (goal - pos) * (calm ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(goal - pos) < 0.002) pos = goal; } lay(); frame = drag || pos !== goal ? requestAnimationFrame(run) : 0; };
  const roll = () => { if (!frame && list.length) { last = performance.now(); frame = requestAnimationFrame(run); } };
  const turn = by => { goal = Math.round(goal) + by; roll(); };
  const measure = () => { W = floor.clientWidth; H = floor.clientHeight; if (list.length && !$('market').hidden) lay(); };
  const fill = (t, id) => {
    still(); actor?.close(); tab = t; list = sale(t); front = -1; pos = goal = Math.max(0, list.findIndex(i => i.id === id)); cancelAnimationFrame(frame); frame = 0; const none = !list.length;
    for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.dataset.t === t);
    ring.className = t; ring.innerHTML = list.map((i, k) => `<button tabindex="-1" data-k="${k}" aria-label="${i.name}"><img alt="" draggable="false" data-src="${artOf(t, i.id)}"><b>${i.price} ${coin}</b></button>`).join('');
    $('tag').classList.toggle('none', none); $('w-prev').hidden = $('w-next').hidden = list.length < 2;
    if (none) { $('w-name').textContent = T('קנית הכול!'); $('w-note').textContent = ''; $('w-count').textContent = ''; $('w-tier').hidden = true; if (!ROWS.some(([k]) => sale(k).length)) say(T('קנית לי את כל החנות! תודה!'), 'cheer', true); return; }
    // The circle comes in with a spin
    if (!calm && !id && list.length > 2) { pos = goal - 2; roll(); } measure();
  };
  const jump = () => { const b = ring.children[front]; if (!b) return; b.classList.remove('jump'); void b.offsetWidth; b.classList.add('jump'); };
  $('kinds').innerHTML = ROWS.map(([t, name]) => `<button data-t="${t}">${T(name)}</button>`).join('');
  $('kinds').onclick = e => { const t = e.target.dataset.t; if (t) fill(t); };
  $('w-next').onclick = () => turn(1); $('w-prev').onclick = () => turn(-1);
  floor.addEventListener('pointerdown', e => { if (!e.isPrimary || !list.length) return; drag = { id: e.pointerId, x: e.clientX, from: pos, moved: 0, v: 0, at: e.clientX, t: e.timeStamp }; floor.setPointerCapture(e.pointerId); roll(); });
  floor.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t); drag.moved = Math.max(drag.moved, Math.abs(dx)); drag.v = drag.v * 0.6 + (e.clientX - drag.at) / dt * 0.4; drag.at = e.clientX; drag.t = e.timeStamp;
    if (list.length > 1) pos = drag.from - side() * dx / TURN;
  });
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return; const { moved, v, t, from } = drag, quick = e.timeStamp - t < 80 ? v : 0; drag = null; goal = Math.round(pos);
    if (e.type === 'pointerup' && moved < 8) { const b = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.parentNode === ring); if (b) { const d = Math.round(wrap(+b.dataset.k - pos)); if (d) goal += d; else if (!perform()) { jump(); sfx('dash'); } } }
    // A flick keeps the stage turning: the harder it is, the more items go by
    else if (list.length > 1) { const go = -side() * quick * 260 / TURN; goal = Math.round(pos + Math.max(-6, Math.min(6, go))); if (goal === Math.round(from) && Math.abs(quick) > 0.25) goal += Math.sign(go); }
    roll();
  };
  floor.addEventListener('pointerup', drop); floor.addEventListener('pointercancel', drop);
  $('w-buy').onclick = () => {
    if (pos !== goal) { pos = goal; lay(); } const i = list[front]; if (!i) return; if (has(tab, i.id)) return wear(tab, i.id);
    if (!buy(tab, i)) { say(T('אין לך מספיק מטבעות. צא למסע וחזור אליי!'), 'point'); return; }
    say(T('בחירה מעולה! זה כבר בלוקר שלך.'), 'cheer'); card(); if (!perform('flip')) jump(); $('market').classList.remove('sale'); void floor.offsetWidth; $('market').classList.add('sale');
  };
  addEventListener('keydown', e => { if ($('market').hidden || !/^Arrow(Left|Right)$/.test(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); if (list.length > 1) turn((e.code === 'ArrowRight' ? 1 : -1) * side()); }, true);
  addEventListener('resize', measure);
  return {
    enter(t = 'suit', id) { $('market').hidden = false; $('market').classList.remove('sale'); say(T('ברוכים הבאים! סובבו את הבמה עם האצבע')); fill(t, id); },
    // Called on every frame of the game while the shop is open
    draw(now) { if ($('market').hidden || tab !== 'suit' || !list.length) return; if (Math.abs(pos - Math.round(pos)) > 0.1 || !drag && Math.abs(goal - pos) > 0.1) return still(); if (live) actor.draw(now); else if (!drag) perform(); },
    leave() { still(); actor?.close(); cancelAnimationFrame(frame); frame = 0; drag = null; clearTimeout(hush); $('market').hidden = true; }
  };
}
