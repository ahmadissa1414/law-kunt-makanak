// بطاقة التحليل الكوميدية: تطلع من الصفات الثلاث والعادة السيئة.
import { TRAITS, HABITS, COMBOS, TRAIT_PREDICT, METERS } from './data.js';
import { gx } from './text.js';

function seeded(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function analyse(p) {
  const g = p.gender;
  const traits = p.traits.map((k) => TRAITS.find((t) => t.key === k));
  const habit = HABITS.find((h) => h.key === p.habit);
  const rnd = seeded(p.name + p.traits.join() + p.habit);

  const combo = COMBOS.find(([pair]) => pair.every((k) => p.traits.includes(k)));
  const prediction = gx(combo ? combo[1] : TRAIT_PREDICT[traits[0].key], g);

  const meters = METERS.map(([label, up, down]) => {
    let v = 45 + (rnd() * 24 - 12);
    for (const k of p.traits) {
      if (up.includes(k)) v += 22;
      if (down.includes(k)) v -= 20;
    }
    return { label: gx(label, g), value: Math.max(3, Math.min(97, Math.round(v))) };
  });

  return {
    title: gx(traits[0].title, g),
    lines: traits.map((t) => gx(t.line, g)),
    habitLine: gx(habit.line, g),
    prediction,
    meters,
    narrator: { key: habit.narrator, text: gx(habit.tip, g) },
  };
}
