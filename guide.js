// Kyu, the little ninja who teaches a new player the rules during the first run on the river (not in races).
// The river waits while he teaches: enemies hold their blow, stones sink only a little, and a fall costs nothing.
import { T } from './i18n.js';

// tap: goes on at a tap. Otherwise the step ends when `until` has happened `times` times. mark: the button to press. need: skipped when it returns false
export const STEPS = [
  { say: 'היי! אני קיו, הנינג׳ה הכי קטן בנחל. בוא, אלמד אותך את הכללים!', pose: 'hi', tap: true },
  { say: 'שים אצבע על המסך, גרור לכיוון האבן ושחרר. ככה קופצים!', pose: 'point', hand: true, until: 'land', times: 2 },
  { say: 'כוון למרכז האבן: נחיתה מושלמת שווה יותר נקודות, ומטבעות מחכים באמצע.', pose: 'point', hand: true, until: 'land', times: 2 },
  { say: 'האבנים שוקעות כשעומדים עליהן! אל תתעכב, קפוץ הלאה.', pose: 'point', hand: true, until: 'land', times: 1 },
  { say: 'אויב! קפוץ לאבן שלו, ואז לחץ על המסך כדי להכות בחרב. במשחק אמיתי צריך למהר!', pose: 'point', setup: 'foe', until: 'kill', times: 1 },
  { say: 'עוד אחד! הפעם מרחוק: לחץ על הכפתור הזוהר וזרוק כוכב.', pose: 'point', setup: 'far', mark: 'star', until: 'kill', times: 1 },
  { say: 'לכל חליפה יש יכולת משלה, והיא נטענת כשקופצים. היא מוכנה, לחץ עליה!', pose: 'point', setup: 'power', mark: 'power', need: 'power', until: 'power', times: 1 },
  { say: 'והנה הדרקון! הוא נושא אותך קדימה, ומול בוס הוא נושך חזק. קרא לו!', pose: 'point', setup: 'dragon', mark: 'dragon', until: 'ride', times: 1 },
  { say: 'הוא נעלם... הדרקון בא רק לנינג׳ות נדירים, ואומרים שהוא מסתתר באחת התיבות. עד שתמצא אותו, החיה של השבט שלך תילחם לצידך!', pose: 'hi', tap: true, need: 'tease' },
  { say: 'תיבת אוצר! קפוץ עליה. בכל עיר מסתתרים בתיבות חליפה וכלי נשק מיוחדים.', pose: 'point', setup: 'chest', until: 'chest', times: 1 },
  { say: 'בכל עיר מחכה בוס. לחץ על אבן בלי סימון אדום כדי להתחמק, וכשהוא מותש לחץ עליו כדי להכות!', pose: 'point', tap: true },
  { say: 'זהו, אתה מוכן! נצח את השומרים, הבס את המכשף והצל את הנסיכה. בהצלחה!', pose: 'cheer', tap: true }
];
const RIDE = STEPS.findIndex(s => s.until === 'ride');
const PRAISE = ['יפה!', 'מעולה!', 'ככה עושים את זה!', 'וואו!'];

// host: { setup(kind), can(kind), hand() → [dx, dy] of the swipe or null, praise(text), done(skipped) }
export function createGuide(box, host) {
  const text = box.querySelector('p'), face = box.querySelector('img'), next = box.querySelector('#guide-next'), skip = box.querySelector('#guide-skip'), dots = box.querySelector('i'), hand = document.getElementById('guide-hand');
  let on = false, at = 0, n = 0, wait = 0, age = 0, lit = null;
  const mark = id => { lit?.classList.remove('beckon'); lit = id ? document.getElementById(id) : null; lit?.classList.add('beckon'); };
  const show = () => {
    let s = STEPS[at]; while (s && s.need && !host.can(s.need)) s = STEPS[++at]; if (!s) return end(false);
    n = age = 0; text.textContent = T(s.say); face.src = `menu/guide-${s.pose}.webp`; next.hidden = !s.tap; next.textContent = T(at === STEPS.length - 1 ? 'יוצאים לדרך!' : 'המשך'); dots.textContent = `${at + 1}/${STEPS.length}`; mark(s.mark); if (s.setup) host.setup(s.setup);
    box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
  };
  const stop = () => { on = false; mark(); box.hidden = hand.hidden = true; }, end = skipped => { stop(); host.done(skipped); };
  const tap = () => { if (!on || !STEPS[at].tap || age < 0.35) return; if (++at >= STEPS.length) end(false); else show(); };
  next.onclick = e => { e.stopPropagation(); age = 1; tap(); }; skip.onclick = e => { e.stopPropagation(); end(true); };
  return {
    get on() { return on; }, get step() { return at; }, get tapping() { return on && !!STEPS[at].tap; },
    // The dragon is only lent, up to the step where he is called
    get lent() { return on && at <= RIDE; },
    // Which kind of help is still wanted on the stones ahead
    get wants() { return on && !wait ? STEPS[at].setup : ''; },
    start() { on = true; at = wait = 0; box.hidden = false; }, begin: show, stop, tap,
    note(what) { if (!on || wait || STEPS[at].until !== what || ++n < STEPS[at].times) return; host.praise(T(PRAISE[at % PRAISE.length])); mark(); wait = 0.9; },
    // busy: the ninja is in the air or fighting, so the next words wait
    update(dt, busy, hidden) {
      if (!on) return; age += dt; box.hidden = hidden; if (wait && !busy && (wait -= dt) <= 0) { wait = 0; at++; show(); if (!on) return; }
      const d = STEPS[at].hand && !wait && !busy && !hidden && age > 0.5 && host.hand(); hand.hidden = !d; if (d) { hand.style.setProperty('--dx', d[0] + 'px'); hand.style.setProperty('--dy', d[1] + 'px'); }
    }
  };
}
