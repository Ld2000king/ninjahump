// The shop: a stall in the street market. Kyu stands behind the counter, the goods stand on wooden shelves on one long page,
// and tapping one opens its card with the price. Only what can still be bought is here: the rest is in the locker.
// goods: { suit, sword, star }. describe fills an element with what the item does. buy pays for it and answers whether it worked
const ROWS = [['suit', 'חליפות'], ['sword', 'חרבות'], ['star', 'כוכבים']];
export const artOf = (t, id) => `menu/${t === 'suit' ? 'lead' : 'arm-' + t}-${id}.webp`;

export function createMarket({ $, T, goods, has, coins, badge, describe, buy, wear, sfx }) {
  let open = null, from = null;
  const sale = t => goods[t].filter(i => !i.chest && !has(t, i.id)), coin = '<i class="coin"></i>';
  const say = (text, mood = 'hi') => { $('keeper').src = `menu/guide-${mood}.webp`; $('says').textContent = text; };
  const shelves = () => {
    const cash = coins(), any = ROWS.some(([t]) => sale(t).length);
    $('shelves').innerHTML = ROWS.map(([t, name]) => {
      const list = sale(t);
      return `<section id="row-${t}"><h2>${T(name)}</h2>${list.length ? `<div class="shelf">${list.map(i => `<button data-t="${t}" data-id="${i.id}"${cash < i.price ? ' class="far"' : ''}><img loading="lazy" alt="" src="${artOf(t, i.id)}"><b>${i.price} ${coin}</b><span>${i.name}</span></button>`).join('')}${'<i class="gap"></i>'.repeat((3 - list.length % 3) % 3)}</div>` : `<p>${T('קנית הכול!')}</p>`}</section>`;
    }).join('');
    if (!any) say(T('קנית לי את כל החנות! תודה!'), 'cheer');
  };
  const card = () => {
    const { t, i } = open, mine = has(t, i.id), short = i.price - coins();
    $('w-art').src = artOf(t, i.id); $('w-name').textContent = i.name; describe($('w-note'), t, i.id);
    { const b = t === 'suit' && badge(i); $('w-tier').hidden = !b; if (b) { $('w-tier').textContent = b[1]; $('w-tier').dataset.n = b[0]; } }
    $('w-buy').setAttribute('aria-disabled', !mine && short > 0); $('w-buy').textContent = mine ? T('פתח בלוקר') : short > 0 ? T('חסרים לך {n} מטבעות', { n: short }) : T('קנה ב־{n} מטבעות', { n: i.price });
    $('w-shut').textContent = T(mine ? 'להמשיך בחנות' : 'חזרה למדפים');
  };
  const show = (t, id) => { const i = goods[t].find(i => i.id === id); if (!i) return; from = document.activeElement; open = { t, i }; $('ware').hidden = false; $('stall').inert = $('market-shut').inert = true; card(); $('w-buy').focus({ preventScroll: true }); };
  const hide = () => { if (!open) return; const { t, i } = open; open = null; $('ware').hidden = true; $('stall').inert = $('market-shut').inert = false; const at = $('stall').scrollTop; shelves(); $('stall').scrollTop = at; (from?.isConnected ? from : $('shelves').querySelector(`[data-t="${t}"][data-id="${i.id}"]`) || $('market-shut')).focus({ preventScroll: true }); };
  $('shelves').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.t, b.dataset.id); };
  $('w-shut').onclick = hide; $('ware').onclick = e => { if (e.target === $('ware')) hide(); };
  $('w-buy').onclick = () => {
    const { t, i } = open; if (has(t, i.id)) return wear(t, i.id);
    if (!buy(t, i)) { say(T('אין לך מספיק מטבעות. צא למסע וחזור אליי!'), 'point'); return; }
    say(T('בחירה מעולה! זה כבר בלוקר שלך.'), 'cheer'); card();
  };
  addEventListener('keydown', e => { if (e.code === 'Escape' && open) { e.stopImmediatePropagation(); hide(); } }, true);
  return {
    enter(t, id) { $('market').hidden = false; $('stall').inert = $('market-shut').inert = false; say(T('ברוכים הבאים לחנות שלי! מה תרצו לקנות?')); shelves(); $('stall').scrollTop = 0; if (id) show(t, id); },
    leave() { open = null; $('ware').hidden = true; $('stall').inert = $('market-shut').inert = false; $('market').hidden = true; }
  };
}
