// أدوات النصوص: صيغة المذكر والمؤنث، والأرقام الهندية، والاختيار العشوائي.

export const gx = (s, gender) => String(s).replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, f) => (gender === 'f' ? f : m));

export const ar = (n) => Number(n).toLocaleString('ar-SA', { maximumFractionDigits: 0 });

export const SAR = (n) => `${ar(n)} ريال`;

// الاختيار العشوائي بذاكرة: يفضّل الكلام اللي ما طلع لك من زمان، عشان ما يتكرر عليك.
// الذاكرة محفوظة في الجهاز، وتشمل كل الحيوات.
const SEEN_KEY = 'lkm.seen.v1';
const hasLS = typeof localStorage !== 'undefined';
let seen = null;
let seq = 0;
let timer = null;
const keyOf = (x) => (typeof x === 'string' ? x : Array.isArray(x) && x.every((v) => typeof v === 'string') ? x.join('¦') : null);
function mem() {
  if (seen) return seen;
  try { const o = JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; seen = new Map(o.m || []); seq = o.s || 0; } catch { seen = new Map(); }
  return seen;
}
function flush() {
  timer = null;
  let arr = [...seen];
  if (arr.length > 4000) { arr.sort((a, b) => b[1] - a[1]); arr = arr.slice(0, 3000); seen = new Map(arr); }
  try { localStorage.setItem(SEEN_KEY, JSON.stringify({ m: arr, s: seq })); } catch { /* المساحة خلصت */ }
}
export const pick = (a) => {
  if (!a || a.length < 2 || !hasLS) return a?.[Math.floor(Math.random() * (a?.length || 0))];
  const ks = a.map(keyOf);
  if (ks.some((k) => k === null || k.length < 6)) return a[Math.floor(Math.random() * a.length)];
  const m = mem();
  let best = [];
  let bt = Infinity;
  ks.forEach((k, i) => { const v = m.get(k) || 0; if (v < bt) { bt = v; best = [i]; } else if (v === bt) best.push(i); });
  const i = best[Math.floor(Math.random() * best.length)];
  m.set(ks[i], ++seq);
  if (!timer) timer = setTimeout(flush, 400);
  return a[i];
};

export const chance = (p) => Math.random() < p;

export const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export const roundTo = (n, step) => Math.round(n / step) * step;

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// يعدّ بالعربي: ولد، ولدين، ٣ عيال…
export function count(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n <= 10) return `${ar(n)} ${few}`;
  return `${ar(n)} ${many || one}`;
}

// اسم الشي حسب الجنس: {name, nameF}
export const gname = (o, gender) => (gender === 'f' && o.nameF ? o.nameF : o.name);

export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

// صيغة شخص ثاني (مو اللاعب): {مذكر|مؤنث} حسب جنسه
export const px = (s, gender) => String(s).replace(/\{([^}|]*)\|([^}]*)\}/g, (_, m, f) => (gender === 'f' ? f : m));
