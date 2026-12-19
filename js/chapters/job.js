// فصل أول وظيفة (٢٢–٢٦): أشياء مشتركة بين ألعاب الفصل.
// الحفظ، والمزايا اللي تجيك من صفات الجامعة، ووظيفتك حسب تخصصك.
import { loadUni, myMajor } from './uni.js';

export const JOB_KEY = 'lkm.ch5.v1';
export function loadJob() {
  try { return JSON.parse(localStorage.getItem(JOB_KEY)) || { traits: {} }; } catch { return { traits: {} }; }
}
export function saveJob(game, score, traitKeys, extra = {}) {
  const sv = loadJob();
  sv.traits = sv.traits || {};
  sv[game] = sv[game] || { plays: 0, best: 0 };
  sv[game].plays++;
  const best = score > sv[game].best;
  if (best) sv[game].best = score;
  Object.assign(sv[game], extra);
  for (const k of traitKeys) sv.traits[k] = (sv.traits[k] || 0) + 1;
  localStorage.setItem(JOB_KEY, JSON.stringify(sv));
  return best;
}
export function patchJob(fn) { const sv = loadJob(); fn(sv); localStorage.setItem(JOB_KEY, JSON.stringify(sv)); }

const PERKS = [
  { key: 'brain', icon: '🧠', name: 'عقل مذاكر', from: ['sharpanswer', 'defensepro', 'honorsU', 'memorycook', 'goodprofs'] },
  { key: 'social', icon: '👥', name: 'اجتماعي[|ة]', from: ['teamglue', 'hostess', 'delegator', 'present'] },
  { key: 'calm', icon: '🧊', name: 'هادي[|ة]', from: ['calmdefense', 'zoompro', 'carefulcook'] },
  { key: 'organized', icon: '🗓️', name: 'منظم[|ة]', from: ['regpro', 'compact', 'plannerG', 'teamlead', 'eventqueen'] },
  { key: 'honest', icon: '🤍', name: 'سمعة نظيفة', from: ['honestleader'] },
  { key: 'creative', icon: '🎨', name: 'مبدع[|ة]', from: ['capthrow', 'chefU', 'soloworker'] },
];
const CURSES = [
  { key: 'procrast', icon: '⏳', name: '[مسوّف|مسوّفة]', from: ['burnoutU', 'zoomsleep', 'regfail'] },
  { key: 'nervy', icon: '😰', name: '[متوتر|متوترة]', from: ['memeU', 'chaosG', 'dodger', 'smokeboy'] },
  { key: 'shady', icon: '🙈', name: 'سمعة مهزوزة', from: ['creditthief'] },
];
export function perksJob() {
  const t = loadUni().traits || {};
  const score = (p) => p.from.reduce((n, k) => n + (t[k] || 0), 0);
  const good = PERKS.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  const bad = CURSES.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n >= 2).sort((a, b) => b.n - a.n).slice(0, 1);
  const has = new Set([...good, ...bad].map((p) => p.key));
  return { good, bad, has: (k) => has.has(k) };
}
export const perkHtmlJob = (P, uses) => {
  const all = [...P.good, ...P.bad];
  if (!all.length) return '<p class="mk-small">🎓 ما عندك مزايا من الجامعة… [العب|العبي] ألعاب فصل الجامعة عشان تجمع.</p>';
  return `<div class="sc-perks"><b>🎓 من الجامعة:</b>${all.map((p) => `<span class="${P.bad.includes(p) ? 'bad' : ''}">${p.icon} ${p.name}${uses[p.key] ? `<small>${uses[p.key]}</small>` : ''}</span>`).join('')}</div>`;
};

// الوظيفة حسب التخصص (أسماء الشركات من خيالنا)
const JOBS = {
  med: { title: 'طبيب[|ة] امتياز', place: 'مستشفى النخيل', icon: '🩺' },
  pharm: { title: 'صيدلي[|ة]', place: 'صيدليات الشفاء', icon: '💊' },
  eng: { title: 'مهندس[|ة] مشاريع', place: 'شركة البنيان', icon: '🏗️' },
  cs: { title: '[مطوّر|مطوّرة] برامج', place: 'شركة نخلة للحلول التقنية', icon: '💻' },
  acc: { title: '[محاسب|محاسبة]', place: 'مكتب الميزان', icon: '📊' },
  biz: { title: '[موظف|موظفة] تسويق', place: 'شركة الواحة التجارية', icon: '💼' },
  lang: { title: '[مترجم|مترجمة]', place: 'دار الجسور للترجمة', icon: '🌐' },
  media: { title: '[صانع|صانعة] محتوى', place: 'قناة الديرة', icon: '🎙️' },
  tech: { title: 'فني[|ة] صيانة', place: 'مصنع الصقر', icon: '🔧' },
};
export function myJob() { const m = myMajor(); return { ...JOBS[m.k], major: m }; }
// الراتب من المقابلة، أو راتب افتراضي
export const salaryOf = () => loadJob().interview?.salary || 8000;
