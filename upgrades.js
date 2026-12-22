// Upgrades of the ninja itself: five skills with five levels each. They count in the river journey, not in races.
export const LEVELS = 5, COST = [120, 280, 550, 950, 1500];
// gain: how much one level adds. show: the total at level l, as the shop writes it
export const SKILLS = [
  { id: 'speed', icon: '速', name: 'מהירות', note: 'קפיצות מהירות יותר, ועוד זמן להכות אויב', gain: 0.07, show: l => `+${l * 7}%` },
  { id: 'power', icon: '力', name: 'עוצמה', note: 'מכות חזקות יותר נגד בוסים וחיות גדולות', gain: 0.12, show: l => `+${l * 12}%` },
  { id: 'leap', icon: '跳', name: 'מרחק קפיצה', note: 'קפיצות ארוכות יותר, עד דילוג על שורה שלמה', gain: 0.06, show: l => `+${l * 6}%` },
  { id: 'charge', icon: '気', name: 'טעינה', note: 'היכולת המיוחדת נטענת אחרי פחות קפיצות', gain: 0.09, show: l => `-${l * 9}%` },
  { id: 'dragon', icon: '龍', name: 'מהלך הדרקון', note: 'הדרקון לוקח אותך רחוק יותר ופוגע חזק יותר בבוס', gain: 1, show: l => String(4 + l) }
];
export const cleanSkills = d => Object.fromEntries(SKILLS.map(({ id }) => [id, Math.min(LEVELS, Math.max(0, Math.floor(+d?.[id]) || 0))]));
// paid holds what each level cost when it was bought. Levels without a note were bought at the first prices
const FIRST = [60, 130, 240, 400, 650];
export const levelKey = (id, l) => `skill:${id}:${l}`;
export const spentOn = (skills, paid) => SKILLS.reduce((a, { id }) => { for (let l = 0; l < skills[id]; l++) a += paid[levelKey(id, l)] ?? FIRST[l]; return a; }, 0);
