// فصل البيت والعيلة: أشياء مشتركة بين ألعاب الفصل.
// الحفظ، والمزايا اللي تجيك من صفات فصل الوظيفة، والراتب.
import { loadJob } from './job.js';

export const HOME_KEY = 'lkm.ch6.v1';
export function loadHome() {
  try { return JSON.parse(localStorage.getItem(HOME_KEY)) || { traits: {} }; } catch { return { traits: {} }; }
}
export function saveHome(game, score, traitKeys, extra = {}) {
  const sv = loadHome();
  sv.traits = sv.traits || {};
  sv[game] = sv[game] || { plays: 0, best: 0 };
  sv[game].plays++;
  const best = score > sv[game].best;
  if (best) sv[game].best = score;
  Object.assign(sv[game], extra);
  for (const k of traitKeys) sv.traits[k] = (sv.traits[k] || 0) + 1;
  localStorage.setItem(HOME_KEY, JSON.stringify(sv));
  return best;
}
export function patchHome(fn) { const sv = loadHome(); fn(sv); localStorage.setItem(HOME_KEY, JSON.stringify(sv)); }

const PERKS = [
  { key: 'brain', icon: '🧠', name: 'عين صقر', from: ['eagleeye', 'excelpro', 'phishhunter'] },
  { key: 'social', icon: '👥', name: 'لبق[|ة]', from: ['tactful', 'hiredpro', 'politeM', 'partyplanner'] },
  { key: 'calm', icon: '🧊', name: 'هادي[|ة]', from: ['doublecheck', 'selfaware'] },
  { key: 'organized', icon: '🗓️', name: 'منظم[|ة]', from: ['inboxzero', 'punctual', 'shortcut'] },
  { key: 'honest', icon: '🤍', name: 'صريح[|ة]', from: ['honestint', 'honestreview'] },
  { key: 'thrifty', icon: '🏦', name: 'حكيم[|ة] بالفلوس', from: ['wisemoney', 'budgetqueen', 'negotiator'] },
  { key: 'heart', icon: '🤲', name: 'قلب[ه|ها] كبير', from: ['bigheart'] },
];
const CURSES = [
  { key: 'spender', icon: '💸', name: '[مبذّر|مبذّرة]', from: ['spender', 'phished'] },
  { key: 'nervy', icon: '😰', name: '[متلخبط|متلخبطة]', from: ['replyallguy', 'awkwardask', 'allergyoops', 'sloppy'] },
  { key: 'procrast', icon: '⏳', name: '«بكرة»', from: ['latecomer', 'bluffer'] },
];
export function perksHome() {
  const t = loadJob().traits || {};
  const score = (p) => p.from.reduce((n, k) => n + (t[k] || 0), 0);
  const good = PERKS.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  const bad = CURSES.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n >= 2).sort((a, b) => b.n - a.n).slice(0, 1);
  const has = new Set([...good, ...bad].map((p) => p.key));
  return { good, bad, has: (k) => has.has(k) };
}
export const perkHtmlHome = (P, uses) => {
  const all = [...P.good, ...P.bad];
  if (!all.length) return '<p class="mk-small">💼 ما عندك مزايا من الوظيفة… [العب|العبي] ألعاب فصل الوظيفة عشان تجمع.</p>';
  return `<div class="sc-perks"><b>💼 من الوظيفة:</b>${all.map((p) => `<span class="${P.bad.includes(p) ? 'bad' : ''}">${p.icon} ${p.name}${uses[p.key] ? `<small>${uses[p.key]}</small>` : ''}</span>`).join('')}</div>`;
};
// راتبك بعد التقييم، أو من المقابلة، أو افتراضي
export const homeSalary = () => { const j = loadJob(); return j.newSalary || j.interview?.salary || 8000; };
// الفلوس اللي في الحصالة (تتحدث من ميزانية الشهر)
export const homeSavings = () => loadHome().savings ?? 3000;
