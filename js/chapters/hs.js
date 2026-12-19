// فصل الثانوي (١٥–١٨): أشياء مشتركة بين ألعاب الفصل.
// الحفظ، والمزايا اللي تجيك من صفات المتوسطة.
import { loadSchool } from './school.js';

export const HS_KEY = 'lkm.ch3.v1';
export function loadHS() {
  try { return JSON.parse(localStorage.getItem(HS_KEY)) || { traits: {} }; } catch { return { traits: {} }; }
}
export function saveHS(game, score, traitKeys, extra = {}) {
  const sv = loadHS();
  sv.traits = sv.traits || {};
  sv[game] = sv[game] || { plays: 0, best: 0 };
  sv[game].plays++;
  const best = score > sv[game].best;
  if (best) sv[game].best = score;
  Object.assign(sv[game], extra);
  for (const k of traitKeys) sv.traits[k] = (sv.traits[k] || 0) + 1;
  localStorage.setItem(HS_KEY, JSON.stringify(sv));
  return best;
}
export function patchHS(fn) { const sv = loadHS(); fn(sv); localStorage.setItem(HS_KEY, JSON.stringify(sv)); }

const PERKS = [
  { key: 'brain', icon: '🧠', name: 'عقل مذاكر', from: ['nerd', 'scientist', 'engineer', 'reader', 'topclass', 'sharpeye'] },
  { key: 'social', icon: '👥', name: 'اجتماعي[|ة]', from: ['teamplayer', 'speaker', 'eyecontact', 'reliable', 'helpful', 'sharing', 'kindsib'] },
  { key: 'calm', icon: '🧊', name: 'هادي[|ة]', from: ['cool', 'calm', 'quietkeeper', 'leader'] },
  { key: 'organized', icon: '🗓️', name: 'منظم[|ة]', from: ['planner', 'balanced', 'libneat', 'earlybird', 'healthy'] },
  { key: 'honest', icon: '🤍', name: 'سمعة نظيفة', from: ['clean', 'honest', 'incorrupt', 'honestcoin', 'queuefair', 'fairboss'] },
  { key: 'creative', icon: '🎨', name: 'مبدع[|ة]', from: ['artist', 'solo', 'speedy'] },
];
const CURSES = [
  { key: 'procrast', icon: '⏳', name: '[مسوّف|مسوّفة]', from: ['procrast', 'gamer', 'rushart'] },
  { key: 'nervy', icon: '😰', name: '[متوتر|متوترة]', from: ['nervous', 'shy'] },
  { key: 'shady', icon: '🙈', name: 'سمعة مهزوزة', from: ['cheat', 'cutter', 'bribed', 'rough', 'favor'] },
];
export function perksHS() {
  const t = loadSchool().traits || {};
  const score = (p) => p.from.reduce((n, k) => n + (t[k] || 0), 0);
  const good = PERKS.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  const bad = CURSES.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n >= 2).sort((a, b) => b.n - a.n).slice(0, 1);
  const has = new Set([...good, ...bad].map((p) => p.key));
  return { good, bad, has: (k) => has.has(k) };
}
export const perkHtmlHS = (P, uses) => {
  const all = [...P.good, ...P.bad];
  if (!all.length) return '<p class="mk-small">📚 ما عندك مزايا من المتوسطة… [العب|العبي] ألعاب فصل المدرسة عشان تجمع.</p>';
  return `<div class="sc-perks"><b>📚 من المتوسطة:</b>${all.map((p) => `<span class="${P.bad.includes(p) ? 'bad' : ''}">${p.icon} ${p.name}${uses[p.key] ? `<small>${uses[p.key]}</small>` : ''}</span>`).join('')}</div>`;
};

// المسارات في الثانوي
export const TRACKS = {
  health: { icon: '🩺', name: 'الصحة والحياة' },
  cs: { icon: '💻', name: 'علوم الحاسب والهندسة' },
  biz: { icon: '💼', name: 'إدارة الأعمال' },
  gen: { icon: '📚', name: 'المسار العام' },
};
