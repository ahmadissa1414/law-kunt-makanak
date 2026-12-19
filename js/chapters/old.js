// فصل الشيخوخة: أشياء مشتركة بين ألعاب الفصل.
// الحفظ، والمزايا اللي تجيك من صفات فصل البيت، وملخص حياتك من كل الفصول.
import { loadHome } from './home.js';
import { loadChild } from './bath.js';
import { loadSchool } from './school.js';
import { loadHS } from './hs.js';
import { loadUni, myMajor } from './uni.js';
import { loadJob, myJob } from './job.js';

export const OLD_KEY = 'lkm.ch7.v1';
export function loadOld() {
  try { return JSON.parse(localStorage.getItem(OLD_KEY)) || { traits: {} }; } catch { return { traits: {} }; }
}
export function saveOld(game, score, traitKeys, extra = {}) {
  const sv = loadOld();
  sv.traits = sv.traits || {};
  sv[game] = sv[game] || { plays: 0, best: 0 };
  sv[game].plays++;
  const best = score > sv[game].best;
  if (best) sv[game].best = score;
  Object.assign(sv[game], extra);
  for (const k of traitKeys) sv.traits[k] = (sv.traits[k] || 0) + 1;
  localStorage.setItem(OLD_KEY, JSON.stringify(sv));
  return best;
}
export function patchOld(fn) { const sv = loadOld(); fn(sv); localStorage.setItem(OLD_KEY, JSON.stringify(sv)); }

const PERKS = [
  { key: 'brain', icon: '🧠', name: 'ذاكرة حديد', from: ['smartshopper', 'firsttry', 'gardenplanner'] },
  { key: 'social', icon: '👥', name: 'سوالف[ه|ها] تونّس', from: ['familyglue', 'diplomat', 'coffeeetiq'] },
  { key: 'calm', icon: '🧊', name: 'روق[ه|ها] عالي', from: ['impulsefree', 'safetyfirst'] },
  { key: 'organized', icon: '🗓️', name: 'منظم[|ة]', from: ['interior', 'cozyhome', 'photopro'] },
  { key: 'heart', icon: '🤲', name: 'قلب[ه|ها] كبير', from: ['generous', 'fairgiver', 'carefulhost'] },
  { key: 'handy', icon: '🛠️', name: 'إيد[ه|ها] تتلف بحرير', from: ['greenthumb', 'harvester', 'handyman'] },
];
const CURSES = [
  { key: 'forgetful', icon: '🌀', name: '[ينسى|تنسى] كثير', from: ['clutter', 'overbudget', 'impulsebuyer'] },
  { key: 'grumpy', icon: '😤', name: '[متنرفز|متنرفزة] شوي', from: ['bluntone', 'unfair', 'riskydiy', 'plantkiller'] },
];
export function perksOld() {
  const t = loadHome().traits || {};
  const score = (p) => p.from.reduce((n, k) => n + (t[k] || 0), 0);
  const good = PERKS.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  const bad = CURSES.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n >= 2).sort((a, b) => b.n - a.n).slice(0, 1);
  const has = new Set([...good, ...bad].map((p) => p.key));
  return { good, bad, has: (k) => has.has(k) };
}
export const perkHtmlOld = (P, uses) => {
  const all = [...P.good, ...P.bad];
  if (!all.length) return '<p class="mk-small">🏠 ما عندك مزايا من البيت… [العب|العبي] ألعاب فصل البيت عشان تجمع.</p>';
  return `<div class="sc-perks"><b>🏠 من البيت:</b>${all.map((p) => `<span class="${P.bad.includes(p) ? 'bad' : ''}">${p.icon} ${p.name}${uses[p.key] ? `<small>${uses[p.key]}</small>` : ''}</span>`).join('')}</div>`;
};

// ملخص حياتك من كل الفصول (للقصص والشهادة)
export function lifeSummary() {
  const c = loadChild(); const s = loadSchool(); const h = loadHS(); const u = loadUni(); const j = loadJob(); const hm = loadHome();
  const mj = myMajor(); const jb = myJob();
  return [
    { ic: '🧸', name: 'الطفولة', done: !!c.childDone, txt: c.childDone ? ({ proud: 'أهلك فخورين فيك', ok: 'طفولة حلوة', angry: 'طفولة… شقية 😅' }[c.verdict] || 'طفولة حلوة') : 'ما خلصتها' },
    { ic: '📚', name: 'المتوسطة', done: !!s.schoolDone, txt: s.schoolDone ? `النهائي: ${s.finals?.last ?? '–'}٪` : 'ما خلصتها' },
    { ic: '🎒', name: 'الثانوي', done: !!h.hsDone, txt: h.hsDone ? `[انقبلت|انقبلتي] في ${mj.name}` : 'ما خلصته' },
    { ic: '🎓', name: 'الجامعة', done: !!u.uniDone, txt: u.uniDone ? `[تخرجت|تخرجتي] بمعدل ${Number(u.gpa || 0).toFixed(2)}` : 'ما خلصتها' },
    { ic: '💼', name: 'الوظيفة', done: !!j.jobDone, txt: j.jobDone ? `${jb.title} · ${'⭐'.repeat(j.review?.rating || 0)}` : 'ما خلصتها' },
    { ic: '🏠', name: 'البيت', done: !!hm.homeDone, txt: hm.homeDone ? (hm.title || 'بيت العيلة') : 'ما خلصته' },
  ];
}
export const lifeFacts = () => ({ major: myMajor().name, job: myJob().title, place: myJob().place, salary: loadJob().interview?.salary || 8000 });
