// الربط بين الفصول والحياة: حياة وحدة (L من محرك السنين) تمشي مع الرحلة.
// - نتائج كل فصل تتحول لأرقام في حياتك (syncFrom)
// - وحالتك بعد «مرّت السنين» تعطيك مزايا أو عيوب في الفصل الجاي (statTraits)
import { startLife, fx, relTo, netWorth } from './life/engine.js';
import { writePast } from './past.js';
import { REGIONS } from './data.js';
import { CH, ORDER, isDone } from './journey.js';
import { loadChild } from './chapters/bath.js';
import { loadSchool } from './chapters/school.js';
import { loadHS } from './chapters/hs.js';
import { loadUni, myMajor } from './chapters/uni.js';
import { loadJob, myJob } from './chapters/job.js';
import { loadHome } from './chapters/home.js';
import { clamp, SAR } from './text.js';

export const LIFE_KEY = 'lkm.life.v1';
export const loadL = () => { try { return JSON.parse(localStorage.getItem(LIFE_KEY)); } catch { return null; } };
export const saveL = (L) => localStorage.setItem(LIFE_KEY, JSON.stringify(L));
export const journeyL = () => { const L = loadL(); return L && L.journey && !L.ending ? L : null; };

// حياة جديدة للرحلة: تبدأ من عمر الفصل
export function newJourneyLife(profile, age = 8, extra = {}) {
  const p = { ...profile, age, pace: 1, dream: profile.dream || null };
  const region = REGIONS.find((r) => r.key === p.region) || REGIONS[0];
  const city = region.places.find((c) => c.name === p.city) || region.places[0];
  p.region = region.key; p.city = city.name;
  const past = writePast(p, city);
  const L = startLife(p, past);
  Object.assign(L, { journey: true, synced: {}, gen: 1 }, extra);
  saveL(L);
  return L;
}

// يكبّر الحياة بهدوء لين عمر معين (بدون مواقف)
export function ageTo(L, age, newYear) {
  let n = 0;
  while (L.age < age && n++ < 80) {
    newYear(L, () => []);
    if (L.dead) { L.dead = null; L.st.health = Math.max(L.st.health, 15); }
  }
}

// ---------- الفصل ← الحياة ----------
export function syncFrom(L, c) {
  L.synced = L.synced || {};
  if (L.synced[c] || !isDone(c)) return [];
  L.synced[c] = true;
  const out = [];
  const w = L.work;
  if (c === 'child') {
    const v = loadChild().verdict;
    if (v === 'proud') { fx(L, { rep: 8, happy: 5 }); relTo(L, 'family', 8); out.push('🧸 أهلك فخورين فيك: سمعتك وعلاقتك بأهلك ارتفعت'); }
    else if (v === 'angry') { fx(L, { rep: -6 }); relTo(L, 'family', -4); out.push('🧸 طفولة شقية… سمعتك نزلت شوي 😅'); }
    else { fx(L, { happy: 3 }); out.push('🧸 طفولة حلوة: سعادتك زادت'); }
  }
  if (c === 'school') {
    const p = loadSchool().finals?.last ?? 70;
    w.perf = clamp(Math.round(35 + p * 0.5));
    out.push(`📚 نتيجتك النهائية ${p}٪ صارت مستواك الدراسي`);
  }
  if (c === 'hs') {
    const m = myMajor();
    Object.assign(w, { kind: 'student', major: m.name, edu: 'hs', years: 0 });
    fx(L, { happy: 6 });
    out.push(`🎒 [انقبلت|انقبلتي] في ${m.name}`);
  }
  if (c === 'uni') {
    const g = loadUni().gpa || 3;
    Object.assign(w, { kind: 'job', edu: 'degree', title: '[متدرب|متدربة] بعد التخرج', salary: 4000, years: 0, perf: clamp(Math.round(30 + g * 10)) });
    fx(L, { rep: Math.round((g - 3) * 6), happy: 5 });
    out.push(`🎓 [تخرجت|تخرجتي] بمعدل ${g.toFixed(2)}، و[بديت|بديتي] تدريب براتب ٤٬٠٠٠`);
    if (L.inheritPending) { L.cash += L.inheritPending; out.push(`💰 وصلك ورث ${L.parent?.gender === 'f' ? 'أمك' : 'أبوك'}: ${SAR(L.inheritPending)}`); L.inheritPending = 0; }
  }
  if (c === 'job') {
    const j = loadJob(); const jb = myJob();
    const sal = j.newSalary || j.interview?.salary || 8000;
    Object.assign(w, { kind: 'job', title: jb.title, salary: sal, years: 0, perf: clamp(25 + (j.review?.rating || 3) * 13) });
    fx(L, { happy: 8, stress: -5 });
    out.push(`💼 [صرت|صرتي] ${jb.title} براتب ${SAR(sal)}`);
  }
  if (c === 'home') {
    const h = loadHome();
    L.house = 'own';
    relTo(L, 'family', h.title ? 10 : 4);
    fx(L, { happy: 6, cash: (h.savings ?? 3000) * 4 });
    out.push(`🏠 بيتك صار ملكك${h.title ? `، ولقبك «${h.title}» رفع علاقتك بالعيلة` : ''}`);
  }
  saveL(L);
  return out;
}

// يجهز حياة الرحلة: لو ما فيه، يسويها من الملف الشخصي، ويحدّث نتائج الفصول اللي خلصت
export function ensureL(profile, newYear) {
  let L = journeyL();
  if (!L) {
    if (!profile) return null;
    L = newJourneyLife(profile, 8);
  }
  const lines = [];
  for (const c of ORDER) {
    if (!isDone(c)) break;
    if (L.age < CH[c].age) ageTo(L, CH[c].age, newYear);
    lines.push(...syncFrom(L, c));
  }
  if (lines.length) L.lastLine = lines.join('، ');
  saveL(L);
  return L;
}

// ---------- الحياة ← الفصل الجاي ----------
// كل فصل يقرأ صفات الفصل اللي قبله؛ هنا نزيد صفات حسب حالتك بعد السنين
const STAT_T = {
  school: { brain: 'memory', social: 'team', calm: 'careful', rep: 'honest', nervy: 'rush' },
  hs: { brain: 'nerd', social: 'teamplayer', calm: 'cool', rep: 'clean', nervy: 'nervous' },
  uni: { brain: 'weekstudy', social: 'weeksocial', calm: 'weekbalance', rep: 'weekfamily', nervy: 'panicky' },
  job: { brain: 'sharpanswer', social: 'teamglue', calm: 'calmdefense', rep: 'honestleader', nervy: 'memeU' },
  home: { brain: 'eagleeye', social: 'tactful', calm: 'doublecheck', rep: 'honestint', nervy: 'sloppy' },
  old: { brain: 'smartshopper', social: 'familyglue', calm: 'impulsefree', rep: 'generous', nervy: 'bluntone' },
};
const SAVE = { child: 'lkm.ch1.v1', school: 'lkm.ch2.v1', hs: 'lkm.ch3.v1', uni: 'lkm.ch4.v1', job: 'lkm.ch5.v1', home: 'lkm.ch6.v1' };

export function statTraits(L, c) {
  const map = STAT_T[c]; const prev = ORDER[ORDER.indexOf(c) - 1];
  if (!map || !prev) return [];
  const rels = L.people.filter((x) => x.alive && x.role !== 'friend');
  const relAvg = rels.length ? rels.reduce((a, x) => a + x.rel, 0) / rels.length : 50;
  const add = []; const lines = [];
  if (L.work.perf >= 68) { add.push([map.brain, 1]); lines.push('📚 مستواك عالي ← ميزة «عقل»'); }
  if (L.st.happy >= 68 || relAvg >= 70) { add.push([map.social, 1]); lines.push('😊 علاقاتك ومزاجك حلوين ← ميزة اجتماعية'); }
  if (L.st.stress <= 30) { add.push([map.calm, 1]); lines.push('🧘 [رايق|رايقة] ← ميزة الهدوء'); }
  if (L.st.rep >= 65) { add.push([map.rep, 1]); lines.push('⭐ سمعتك طيبة ← ميزة السمعة'); }
  if (L.st.stress >= 65 || L.st.health < 35) { add.push([map.nervy, 2]); lines.push('😵 [مضغوط|مضغوطة] أو [تعبان|تعبانة] ← عيب في الفصل الجاي'); }
  if (!add.length) return ['🙂 حياتك ماشية عادي… لا ميزة ولا عيب من السنين'];
  let sv; try { sv = JSON.parse(localStorage.getItem(SAVE[prev])) || {}; } catch { sv = {}; }
  sv.traits = sv.traits || {};
  for (const [k, n] of add) sv.traits[k] = (sv.traits[k] || 0) + n;
  localStorage.setItem(SAVE[prev], JSON.stringify(sv));
  return lines;
}

// ملخص صغير للرئيسية
export function meters(L) {
  return { cash: Math.round(L.cash), net: Math.round(netWorth(L)), health: Math.round(L.st.health), happy: Math.round(L.st.happy), rep: Math.round(L.st.rep), age: L.age };
}
