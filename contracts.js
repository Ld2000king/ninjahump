// Ninja contracts: three short missions at a time. A finished one pays and is replaced by a new one right away.
import { T } from './i18n.js';

// best: the most in one run. Otherwise the number adds up from run to run. world: needs that world to be open
export const JOBS = {
  row: { note: 'בצע {n} נחיתות מושלמות ברצף', goals: [3, 4, 6], best: true },
  reach: { note: 'הגע לאבן {n} במשחק אחד', goals: [25, 40, 60], best: true },
  score: { note: 'צבור {n} נקודות במשחק אחד', goals: [60, 110, 170], best: true },
  coins: { note: 'אסוף {n} מטבעות במשחק אחד', goals: [30, 60, 100], best: true },
  star: { note: 'הפל {n} אויבים עם כוכבים', goals: [3, 6, 10] },
  sword: { note: 'הפל {n} אויבים עם החרב', goals: [4, 8, 14] },
  beast: { one: 'הפל אויב גדול אחד', note: 'הפל {n} אויבים גדולים', goals: [1, 3, 5] },
  chest: { note: 'פתח {n} תיבות', goals: [2, 4, 6] },
  power: { note: 'השתמש {n} פעמים ביכולת של החליפה', goals: [4, 8, 12] },
  boss: { one: 'נצח בוס אחד', note: 'נצח {n} בוסים', goals: [1, 2, 3] },
  race: { one: 'נצח מרוץ אחד', note: 'נצח {n} מרוצים', goals: [1, 2, 3] },
  ice: { note: 'נחת על {n} אבני קרח חלקות', goals: [8, 16, 28], world: 3 },
  vent: { note: 'נחת על {n} אבנים עם גייזר', goals: [4, 8, 14], world: 4 }
};
const PAY = [20, 40, 70];
export const goalOf = c => JOBS[c.id].goals[c.lv], payOf = c => PAY[c.lv];

// Contracts get harder after every three that are finished
export function deal(book, worlds, not = '') {
  const free = Object.keys(JOBS).filter(id => id !== not && !book.list.some(c => c.id === id) && !(JOBS[id].world > worlds)), id = free[Math.floor(Math.random() * free.length)];
  return { id, lv: Math.min(2, Math.floor(book.done / 3)), n: 0 };
}
export function cleanBook(d, worlds) {
  const num = v => Math.max(0, Math.floor(+v) || 0), book = { done: num(d?.done), swap: Math.floor(+(d?.swap ?? -1)) || 0, list: [] };
  for (const c of Array.isArray(d?.list) ? d.list : []) if (JOBS[c?.id] && book.list.length < 3 && !book.list.some(o => o.id === c.id)) book.list.push({ id: c.id, lv: Math.min(2, num(c.lv)), n: num(c.n) });
  while (book.list.length < 3) book.list.push(deal(book, worlds)); return book;
}
// Returns the contracts this step has finished; they are already replaced in the book
export function work(book, id, v, worlds) {
  const won = [];
  book.list.forEach((c, i) => { if (c.id !== id) return; c.n = JOBS[id].best ? Math.max(c.n, v) : c.n + v; if (c.n >= goalOf(c)) { won.push(c); book.done++; book.list[i] = deal(book, worlds, id); } });
  return won;
}
export const title = c => T(goalOf(c) === 1 ? JOBS[c.id].one : JOBS[c.id].note, { n: goalOf(c) });
export const bookList = (book, swap) => book.list.map((c, i) => { const g = goalOf(c), n = Math.min(g, c.n); return `<li><div><b>${title(c)}</b><span class="bar"><s style="width:${n / g * 100}%"></s></span></div><em>${n}/${g}<br><span><i class="coin"></i>${payOf(c)}</span></em>${swap === undefined ? '' : `<button data-swap="${i}" aria-disabled="${!swap}" aria-label="${T('החלפת החוזה')}">↻</button>`}</li>`; }).join('');
