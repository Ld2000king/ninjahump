// Achievements and lifetime numbers, and the two screens that show them.
import { T } from './i18n.js';

export const STATS = ['games', 'stones', 'perfects', 'dragons', 'bosses', 'worlds', 'races', 'wins', 'beaten', 'chests'];
// key: a lifetime number, or best (record score) / items (shop purchases)
export const ACHIEVEMENTS = [
  { id: 'steps', icon: '足', name: 'צעדים ראשונים', note: 'נחת על {n} אבנים', key: 'stones', goal: 10, reward: 5 },
  { id: 'walker', icon: '道', name: 'דרך ארוכה', note: 'נחת על {n} אבנים', key: 'stones', goal: 500, reward: 40 },
  { id: 'sharp', icon: '中', name: 'בול במרכז', note: 'בצע {n} נחיתות מושלמות', key: 'perfects', goal: 25, reward: 25 },
  { id: 'score50', icon: '上', name: 'מטפס', note: 'הגע לשיא של {n} נקודות', key: 'best', goal: 50, reward: 20 },
  { id: 'score150', icon: '王', name: 'אגדת הנחל', note: 'הגע לשיא של {n} נקודות', key: 'best', goal: 150, reward: 60 },
  { id: 'dragon1', icon: '忍', name: 'צייד הנחל', note: 'נצח אויב ראשון', key: 'dragons', goal: 1, reward: 5 },
  { id: 'dragon50', icon: '滅', name: 'אימת הנחל', note: 'נצח {n} אויבים', key: 'dragons', goal: 50, reward: 50 },
  { id: 'boss1', icon: '鬼', name: 'מפיל בוסים', note: 'נצח בוס ראשון', key: 'bosses', goal: 1, reward: 30 },
  { id: 'boss5', icon: '覇', name: 'שליט העולמות', note: 'נצח {n} בוסים', key: 'bosses', goal: 5, reward: 80 },
  { id: 'world5', icon: '旅', name: 'מטייל', note: 'הגע ל־{n} עולמות', key: 'worlds', goal: 5, reward: 70 },
  { id: 'promise', icon: '姫', name: 'הבטחה אחת', note: 'הבס את המכשף והצל את הנסיכה', key: 'beaten', goal: 9, reward: 200 },
  { id: 'win1', icon: '勝', name: 'ניצחון ראשון', note: 'נצח את הבוט במרוץ', key: 'wins', goal: 1, reward: 20 },
  { id: 'win10', icon: '冠', name: 'אלוף המרוצים', note: 'נצח {n} מרוצים', key: 'wins', goal: 10, reward: 60 },
  { id: 'buy1', icon: '買', name: 'קנייה ראשונה', note: 'קנה פריט בחנות', key: 'items', goal: 1, reward: 10 },
  { id: 'buy5', icon: '蔵', name: 'אספן', note: 'קנה {n} פריטים בחנות', key: 'items', goal: 5, reward: 40 }
];

// Saves from before the maple forest, the lantern city and the snow peak joined the journey (v below 2) count six worlds and fifteen race stages.
// These turn such numbers into places in the longer journey, so nobody loses a world that was already open.
const MOVED = [0, 1, 3, 4, 6, 7, 9];
export const SAVE = 2, NEW_WORLDS = ['maple', 'night', 'snow'], movedWorlds = n => MOVED[Math.min(6, n)];
export const movedStages = n => { n = Math.min(15, Math.max(0, Math.floor(+n) || 0)); return n % 3 ? (movedWorlds(Math.floor(n / 3) + 1) - 1) * 3 + n % 3 : movedWorlds(n / 3) * 3; };
export const cleanStats = d => Object.fromEntries(STATS.map(k => [k, Math.max(0, Math.floor(+d?.[k]) || 0)]));
export const cleanDone = d => Array.isArray(d) ? [...new Set(d.filter(id => ACHIEVEMENTS.some(a => a.id === id)))] : [];
export const rank = done => T(done >= 12 ? 'אגדה' : done >= 8 ? 'מאסטר' : done >= 4 ? 'לוחם' : 'טירון');

export const achievementList = (values, done) => ACHIEVEMENTS.map(a => {
  const got = done.includes(a.id), have = got ? a.goal : Math.min(a.goal, values[a.key] || 0);
  return `<li class="${got ? 'got' : ''}"><i aria-hidden="true">${a.icon}</i><div><b>${T(a.name)}</b><small>${T(a.note, { n: a.goal })}</small><span class="bar"><s style="width:${have / a.goal * 100}%"></s></span></div><em>${got ? '✓' : `${have}/${a.goal}<br><span><i class="coin"></i>${a.reward}</span>`}</em></li>`;
}).join('');

export const statList = rows => rows.map(([label, value]) => `<div><b>${value}</b><small>${T(label)}</small></div>`).join('');
