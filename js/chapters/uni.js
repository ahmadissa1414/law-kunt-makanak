// فصل الجامعة (١٨–٢٢): أشياء مشتركة بين ألعاب الفصل.
// الحفظ، والمزايا اللي تجيك من صفات الثانوي، وتخصصك.
import { loadHS } from './hs.js';

export const UNI_KEY = 'lkm.ch4.v1';
export function loadUni() {
  try { return JSON.parse(localStorage.getItem(UNI_KEY)) || { traits: {} }; } catch { return { traits: {} }; }
}
export function saveUni(game, score, traitKeys, extra = {}) {
  const sv = loadUni();
  sv.traits = sv.traits || {};
  sv[game] = sv[game] || { plays: 0, best: 0 };
  sv[game].plays++;
  const best = score > sv[game].best;
  if (best) sv[game].best = score;
  Object.assign(sv[game], extra);
  for (const k of traitKeys) sv.traits[k] = (sv.traits[k] || 0) + 1;
  localStorage.setItem(UNI_KEY, JSON.stringify(sv));
  return best;
}
export function patchUni(fn) { const sv = loadUni(); fn(sv); localStorage.setItem(UNI_KEY, JSON.stringify(sv)); }

const PERKS = [
  { key: 'brain', icon: '🧠', name: 'عقل مذاكر', from: ['weekstudy', 'scholar', 'coder', 'medic', 'qudratpro', 'strategist'] },
  { key: 'social', icon: '👥', name: 'اجتماعي[|ة]', from: ['weeksocial', 'politeseller', 'respectful', 'haggler2', 'camper'] },
  { key: 'calm', icon: '🧊', name: 'هادي[|ة]', from: ['weekbalance', 'carefuldriver', 'safedriver', 'fireguard', 'tentpro'] },
  { key: 'organized', icon: '🗓️', name: 'منظم[|ة]', from: ['workaholic', 'parkpro', 'planb', 'dreamer'] },
  { key: 'honest', icon: '🤍', name: 'سمعة نظيفة', from: ['weekfamily', 'bizgirl'] },
  { key: 'creative', icon: '🎨', name: 'مبدع[|ة]', from: ['followheart', 'trader', 'quickfinger'] },
];
const CURSES = [
  { key: 'procrast', icon: '⏳', name: '[مسوّف|مسوّفة]', from: ['burnout'] },
  { key: 'nervy', icon: '😰', name: '[متوتر|متوترة]', from: ['panicky', 'dadfired', 'unlucky'] },
  { key: 'shady', icon: '🙈', name: 'سمعة مهزوزة', from: ['overpromise', 'leadfoot'] },
];
export function perksUni() {
  const t = loadHS().traits || {};
  const score = (p) => p.from.reduce((n, k) => n + (t[k] || 0), 0);
  const good = PERKS.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  const bad = CURSES.map((p) => ({ ...p, n: score(p) })).filter((p) => p.n >= 2).sort((a, b) => b.n - a.n).slice(0, 1);
  const has = new Set([...good, ...bad].map((p) => p.key));
  return { good, bad, has: (k) => has.has(k) };
}
export const perkHtmlUni = (P, uses) => {
  const all = [...P.good, ...P.bad];
  if (!all.length) return '<p class="mk-small">🎓 ما عندك مزايا من الثانوي… [العب|العبي] ألعاب فصل الثانوي عشان تجمع.</p>';
  return `<div class="sc-perks"><b>🎓 من الثانوي:</b>${all.map((p) => `<span class="${P.bad.includes(p) ? 'bad' : ''}">${p.icon} ${p.name}${uses[p.key] ? `<small>${uses[p.key]}</small>` : ''}</span>`).join('')}</div>`;
};

// التخصص (من ليلة القبول)، ولو ما فيه نعطيه تخصص عام.
export const MAJORS = {
  med: { icon: '🩺', name: 'الطب', grp: 'health', courses: ['تشريح ١', 'فسيولوجي', 'كيمياء حيوية', 'أنسجة', 'أخلاقيات المهنة', 'إحصاء حيوي', 'علم الأدوية'] },
  pharm: { icon: '💊', name: 'الصيدلة', grp: 'health', courses: ['كيمياء عضوية', 'علم الأدوية', 'صيدلة سريرية', 'فسيولوجي', 'إحصاء حيوي', 'تقنية صيدلية', 'سموم'] },
  eng: { icon: '🏗️', name: 'الهندسة', grp: 'cs', courses: ['تفاضل ٢', 'فيزياء ٢', 'استاتيكا', 'رسم هندسي', 'مواد هندسية', 'برمجة ١', 'معادلات تفاضلية'] },
  cs: { icon: '💻', name: 'علوم الحاسب', grp: 'cs', courses: ['برمجة ٢', 'هياكل بيانات', 'خوارزميات', 'قواعد بيانات', 'شبكات', 'رياضيات متقطعة', 'نظم تشغيل'] },
  acc: { icon: '📊', name: 'المحاسبة', grp: 'biz', courses: ['محاسبة مالية', 'تكاليف', 'مراجعة', 'اقتصاد جزئي', 'إحصاء', 'قانون تجاري', 'زكاة وضريبة'] },
  biz: { icon: '💼', name: 'إدارة الأعمال', grp: 'biz', courses: ['مبادئ إدارة', 'تسويق', 'موارد بشرية', 'اقتصاد كلي', 'إحصاء', 'ريادة أعمال', 'سلوك تنظيمي'] },
  lang: { icon: '🌐', name: 'اللغات والترجمة', grp: 'gen', courses: ['ترجمة ١', 'قواعد متقدمة', 'أدب إنجليزي', 'صوتيات', 'كتابة أكاديمية', 'ترجمة فورية', 'لسانيات'] },
  media: { icon: '🎙️', name: 'الإعلام', grp: 'gen', courses: ['تحرير صحفي', 'تصوير', 'إعلام رقمي', 'علاقات عامة', 'إخراج', 'كتابة إعلانية', 'نظريات الإعلام'] },
  tech: { icon: '🔧', name: 'الكلية التقنية', grp: 'cs', courses: ['كهرباء ١', 'دوائر', 'صيانة', 'سلامة مهنية', 'رسم فني', 'تمديدات', 'تحكم آلي'] },
};
export function myMajor() {
  const k = loadHS().major;
  return { k: MAJORS[k] ? k : 'biz', ...(MAJORS[k] || MAJORS.biz) };
}
