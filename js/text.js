// أدوات النصوص: صيغة المذكر والمؤنث، والأرقام الهندية، والاختيار العشوائي.

export const gx = (s, gender) => String(s).replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, f) => (gender === 'f' ? f : m));

export const ar = (n) => Number(n).toLocaleString('ar-SA', { maximumFractionDigits: 0 });

export const SAR = (n) => `${ar(n)} ريال`;

export const pick = (a) => a[Math.floor(Math.random() * a.length)];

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
