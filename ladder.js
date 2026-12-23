// The race ladder: twenty-four stages on the world map, three to a world, and the third is a race against the world's boss.
// Tuning: k runs from 0 (gentlest) to 1 (fiercest); every number below is [at k = 0, at k = 1].
export const STAGES = Array.from({ length: 24 }, (_, i) => ({ i, world: Math.floor(i / 3), boss: i % 3 === 2, goal: [20, 24, 28][i % 3] }));
export const TIERS = [
  { id: 'easy', name: 'קל', from: 0, to: 0.46, pay: 1 },
  { id: 'normal', name: 'רגיל', from: 0.3, to: 0.69, pay: 1.5 },
  { id: 'hard', name: 'קשה', from: 0.55, to: 0.8, pay: 2 }
];
// Each boss brings one trick to the race
export const TRICKS = {
  valley: { note: 'קופץ לפעמים שתי שורות בבת אחת', set: k => ({ double: 0.16 + k * 0.2 }) },
  maple: { note: 'קל כמו עלה: כמעט לא עוצר לחשוב בין קפיצה לקפיצה', set: k => ({ think: [0.95 - k * 0.83, 1.35 - k * 1.08] }) },
  neon: { note: 'יורה על האבן שלך וגם על הבאה', set: () => ({ volley: true }) },
  ice: { note: 'משאיר מלכודת על כל אבן שהוא עוזב', set: () => ({ trapOdds: 1 }) },
  night: { note: 'מכה מקרוב שוב ושוב. אל תישאר לידו!', set: k => ({ bladeEvery: [3.2 - k * 1.4, 5 - k * 2] }) },
  lava: { note: 'זורק כוכבים כמעט בלי הפסקה', set: k => ({ starEvery: [3 - k * 1.2, 4.4 - k * 1.6] }) },
  desert: { note: 'מתחמק כמעט מכל דבר', set: k => ({ dodge: 0.7 + k * 0.2, dodgeCd: 2.4 - k * 0.6 }) },
  snow: { note: 'פרווה עבה: מתאושש מכל פגיעה במהירות', set: k => ({ stun: 0.75 - k * 0.3, stuck: 1.05 - k * 0.45, fallTime: 1.15 - k * 0.2 }) }
};
export function rival(stage, tier, world) {
  const s = STAGES[stage], d = TIERS[tier], k = Math.min(1, d.from + (d.to - d.from) * stage / (STAGES.length - 1) + (s.boss ? 0.05 : 0)), at = (a, b) => a + (b - a) * k;
  return {
    goal: s.goal, tough: k * 60,
    think: [at(1.3, 0.12), at(1.95, 0.3)], pace: at(1.1, 0.78), miss: at(0.12, 0.015), catchUp: at(0.15, 0.4), easeOff: at(0.8, 0.08), lead: at(3, 6),
    starEvery: [at(8, 3), at(12, 5)], starTime: at(1.15, 0.7), bladeEvery: [at(5, 2), at(8, 3.5)], bladeWarn: at(0.75, 0.42), trapOdds: at(0.15, 0.5), avoid: at(0.2, 0.95),
    dodge: at(0, 0.85), dodgeCd: at(6, 2.2),
    // The better the rival, the faster it gets over a hit, and the longer it is safe from the next one
    stun: at(1.4, 0.7), stuck: at(2, 1.1), fallTime: at(1.6, 1.15), recover: at(0.2, 2.2), double: Math.max(0, k - 0.5) * 0.2, volley: false, ...(s.boss ? TRICKS[world].set(k) : {})
  };
}
// Coins: full pay for a first win, a smaller sum for winning a stage again
export const pay = (stage, tier, win, fresh) => !win ? 5 : Math.round((STAGES[stage].boss ? 2 : 1) * (15 + stage * 2) * TIERS[tier].pay * (fresh ? 1 : 0.4));
export const cleanLadder = d => Object.fromEntries(TIERS.map(t => [t.id, Math.min(STAGES.length, Math.max(0, Math.floor(+d?.[t.id]) || 0))]));
