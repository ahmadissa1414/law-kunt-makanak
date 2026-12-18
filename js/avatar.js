// رسم الشخصية بالـSVG على شكل طبقات: جسم، رقبة، رأس، ملامح، شعر أو غطاء رأس، ملحقات.

export const SKINS = ['#f6d3b3', '#e8b48a', '#c98c5e', '#8d5a3b'];
export const HAIRS = ['#2b1d16', '#5a3825', '#8a5a2b', '#c9a06a', '#9a3b1f', '#a0703f', '#1c2438'];
export const SCARVES = ['#1f1a1c', '#2c3e66', '#d8c3a5', '#7d5a9e', '#4f8a6b', '#e79bb0', '#d4a83a', '#7a2333', '#3fb0b0', '#c9c9cf'];
export const DRESSES = ['#f2a7b8', '#9ccbe8', '#bfe0a2', '#f8c58d', '#b79be0', '#f3e36b', '#e86a5f', '#9fe3cf'];
// الألوان بعد هالأرقام من المتجر
export const BASE = { hair: 4, scarf: 6, dress: 4 };
export const PREMIUM = { hair: 'hair2', scarf: 'scarves2', dress: 'dresses2' };
export const SCARF_NAMES = ['أسود', 'كحلي', 'بيج', 'بنفسجي', 'أخضر', 'وردي', 'ذهبي', 'عنابي', 'تركواز', 'رمادي فاتح'];
export const ACCS = [['acc_shades', '🕶️ نظارة شمسية'], ['acc_crown', '👑 تاج'], ['acc_phones', '🎧 سماعات'], ['acc_bisht', '🧥 بشت'], ['acc_flower', '🌸 وردة'], ['acc_medal', '🏅 ميدالية']];
export const HEADS = [
  ['none', 'بدون'],
  ['taqiya', 'طاقية'],
  ['shemagh', 'شماغ'],
  ['ghutra', 'غترة'],
];

const INK = '#3a2a20';
let uid = 0;

export function defaultLook(gender, age) {
  return {
    gender, age,
    skin: 1, hair: 0,
    head: gender === 'm' ? (age >= 16 ? 'shemagh' : 'none') : undefined,
    beard: gender === 'm' && age >= 22 ? 1 : 0,
    scarf: 0, dress: 0, glasses: false, mood: 'happy',
  };
}

export function avatar(o, size = 120) {
  const id = 'a' + (++uid);
  const age = o.age ?? 25;
  const m = o.gender !== 'f';
  const kid = age < 13;
  const old = age >= 55;
  const skin = SKINS[o.skin ?? 1];
  const hair = old ? '#b9b4ad' : HAIRS[o.hair ?? 0];
  const head = m ? (o.head || 'none') : null;
  const covered = !m && !kid; // البنت من المراهقة وفوق بطرحة
  const parts = [];

  parts.push(`<defs><pattern id="${id}c" width="7" height="7" patternUnits="userSpaceOnUse">
    <rect width="7" height="7" fill="#fff"/><path d="M0 3.5H7M3.5 0V7" stroke="#d2343a" stroke-width="1.6"/></pattern></defs>`);

  // الخلف: طرحة أو شماغ أو شعر البنت
  if (covered) {
    const c = SCARVES[o.scarf ?? 0];
    parts.push(`<path d="M24 64 Q22 16 60 16 Q98 16 96 64 Q98 92 108 116 L12 116 Q22 92 24 64Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  } else if (m && (head === 'shemagh' || head === 'ghutra')) {
    const fill = head === 'shemagh' ? `url(#${id}c)` : '#fbfbf7';
    parts.push(`<path d="M25 58 Q22 18 60 17 Q98 18 95 58 L104 116 Q86 110 82 92 L38 92 Q34 110 16 116Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  } else if (!m && kid) {
    parts.push(`<path d="M28 60 Q24 20 60 20 Q96 20 92 60 L94 92 L26 92Z" fill="${hair}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    parts.push(`<circle cx="22" cy="50" r="10" fill="${hair}" stroke="${INK}" stroke-width="3"/><circle cx="98" cy="50" r="10" fill="${hair}" stroke="${INK}" stroke-width="3"/>`);
    parts.push(`<circle cx="30" cy="44" r="4" fill="#e85d75" stroke="${INK}" stroke-width="2"/><circle cx="90" cy="44" r="4" fill="#e85d75" stroke="${INK}" stroke-width="2"/>`);
  }

  // الجسم
  const shoulder = kid ? 22 : 14;
  let bodyFill = '#fbfbf7';
  if (!m) bodyFill = kid ? DRESSES[o.dress ?? 0] : '#232023';
  parts.push(`<path d="M${shoulder} 142 Q${shoulder + 2} 104 60 100 Q${118 - shoulder} 104 ${120 - shoulder} 142Z" fill="${bodyFill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  if (m) parts.push(`<path d="M60 104 V128" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><circle cx="60" cy="112" r="1.8" fill="${INK}"/><circle cx="60" cy="120" r="1.8" fill="${INK}"/>`);
  else if (kid) parts.push(`<path d="M44 104 Q60 114 76 104" fill="none" stroke="${INK}" stroke-width="2"/>`);

  // الرقبة والأذنين والرأس
  parts.push(`<rect x="51" y="84" width="18" height="20" rx="6" fill="${skin}" stroke="${INK}" stroke-width="3"/>`);
  if (m && (head === 'none' || head === 'taqiya')) {
    parts.push(`<circle cx="30" cy="62" r="7" fill="${skin}" stroke="${INK}" stroke-width="3"/><circle cx="90" cy="62" r="7" fill="${skin}" stroke="${INK}" stroke-width="3"/>`);
  }
  parts.push(`<ellipse cx="60" cy="60" rx="30" ry="32" fill="${skin}" stroke="${INK}" stroke-width="3"/>`);

  // اللحية والشنب تحت الفم
  if (m && age >= 18 && o.beard) {
    const bc = old ? '#d9d5cf' : hair;
    if (o.beard >= 2) parts.push(`<path d="M31 64 Q32 96 60 96 Q88 96 89 64 Q84 80 72 80 Q60 76 48 80 Q36 80 31 64Z" fill="${bc}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`);
    else parts.push(`<path d="M36 72 Q40 92 60 92 Q80 92 84 72 Q78 84 60 84 Q42 84 36 72Z" fill="${bc}" opacity=".85"/>`);
    parts.push(`<path d="M49 76 Q60 70 71 76 Q60 79 49 76Z" fill="${bc}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
  }

  // الملامح
  const mood = o.mood || 'happy';
  parts.push(`<circle cx="49" cy="60" r="3.6" fill="${INK}"/><circle cx="71" cy="60" r="3.6" fill="${INK}"/>`);
  parts.push(`<circle cx="50.2" cy="58.8" r="1.1" fill="#fff"/><circle cx="72.2" cy="58.8" r="1.1" fill="#fff"/>`);
  const brow = mood === 'angry'
    ? `<path d="M42 50 L54 54M78 50 L66 54" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
    : mood === 'sad'
      ? `<path d="M43 53 L54 50M77 53 L66 50" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
      : `<path d="M43 51 Q49 48 55 51M65 51 Q71 48 77 51" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  parts.push(brow);
  parts.push(`<ellipse cx="41" cy="70" rx="5" ry="3" fill="#f08b8b" opacity=".45"/><ellipse cx="79" cy="70" rx="5" ry="3" fill="#f08b8b" opacity=".45"/>`);
  const mouth = {
    happy: `<path d="M51 78 Q60 86 69 78" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    neutral: `<path d="M53 80 H67" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    sad: `<path d="M52 83 Q60 76 68 83" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    angry: `<path d="M52 82 Q60 77 68 82" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    tired: `<path d="M53 80 Q57 78 60 80 Q63 82 67 80" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  }[mood] || '';
  parts.push(mouth);
  if (old) parts.push(`<path d="M38 56 l-4 -2M38 61 l-5 0M82 56 l4 -2M82 61 l5 0" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`);

  // الأمام: شعر الولد، الطاقية، مقدمة الشماغ، الطرحة، غرة البنت
  if (m) {
    if (head === 'none') {
      if (old) parts.push(`<path d="M31 52 Q30 38 38 34 Q34 46 36 52Z M89 52 Q90 38 82 34 Q86 46 84 52Z" fill="${hair}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`);
      else parts.push(`<path d="M30 56 Q26 26 60 25 Q94 26 90 56 Q86 42 72 40 Q62 46 50 40 Q36 42 30 56Z" fill="${hair}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    } else if (head === 'taqiya') {
      parts.push(`<path d="M32 46 Q32 24 60 24 Q88 24 88 46 Q60 40 32 46Z" fill="#fbfbf7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M40 38 h40M44 32 h32" stroke="#c9c2b6" stroke-width="1.5"/>`);
    } else {
      const fill = head === 'shemagh' ? `url(#${id}c)` : '#fbfbf7';
      parts.push(`<path d="M28 58 Q26 28 60 27 Q94 28 92 58 Q86 44 60 42 Q34 44 28 58Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
      parts.push(`<ellipse cx="60" cy="27" rx="27" ry="6.5" fill="none" stroke="#1d1717" stroke-width="4.5"/><ellipse cx="60" cy="21" rx="24" ry="5.5" fill="none" stroke="#1d1717" stroke-width="4.5"/>`);
    }
  } else if (covered) {
    const c = SCARVES[o.scarf ?? 0];
    parts.push(`<path d="M28 62 Q26 26 60 25 Q94 26 92 62 Q88 44 60 41 Q32 44 28 62Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  } else {
    parts.push(`<path d="M30 54 Q30 28 60 28 Q90 28 90 54 Q78 40 66 44 Q60 36 52 44 Q40 40 30 54Z" fill="${hair}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  }

  if (o.glasses) {
    parts.push(`<g fill="rgba(255,255,255,.25)" stroke="${INK}" stroke-width="2.6"><circle cx="48" cy="61" r="8.5"/><circle cx="72" cy="61" r="8.5"/></g><path d="M56.5 60 Q60 57 63.5 60" fill="none" stroke="${INK}" stroke-width="2.4"/>`);
  }

  // إكسسوارات المتجر
  const acc = o.acc;
  if (acc === 'acc_bisht' && m && !kid) {
    parts.push(`<path d="M14 142 Q15 106 44 101 L50 142Z" fill="#5b3a1e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M106 142 Q105 106 76 101 L70 142Z" fill="#5b3a1e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M44 102 L50 142M76 102 L70 142" stroke="#d4a83a" stroke-width="3"/>`);
  }
  if (acc === 'acc_medal') parts.push(`<path d="M52 101 L60 116 L68 101" fill="none" stroke="#2c6fbf" stroke-width="3"/><circle cx="60" cy="121" r="7" fill="#e8c14a" stroke="${INK}" stroke-width="2.5"/><text x="60" y="124.5" font-size="8" text-anchor="middle" fill="${INK}">١</text>`);
  if (acc === 'acc_shades') parts.push(`<g fill="#1d1717" stroke="${INK}" stroke-width="2.4"><rect x="38" y="54" width="19" height="13" rx="5"/><rect x="63" y="54" width="19" height="13" rx="5"/></g><path d="M57 58 Q60 56 63 58" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M41 57 l5 0" stroke="#fff" stroke-width="1.6" opacity=".6"/>`);
  if (acc === 'acc_crown') parts.push(`<path d="M38 26 L42 8 L51 20 L60 4 L69 20 L78 8 L82 26Z" fill="#f3d14b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="18" r="2.6" fill="#e85d75"/>`);
  if (acc === 'acc_phones') parts.push(`<path d="M27 58 Q27 20 60 20 Q93 20 93 58" fill="none" stroke="#3b3f58" stroke-width="5"/><rect x="20" y="52" width="13" height="20" rx="5" fill="#e85d75" stroke="${INK}" stroke-width="2.5"/><rect x="87" y="52" width="13" height="20" rx="5" fill="#e85d75" stroke="${INK}" stroke-width="2.5"/>`);
  if (acc === 'acc_flower') parts.push(`<g transform="translate(86 34)"><circle r="5" cx="0" cy="-6" fill="#f7a8c4" stroke="${INK}" stroke-width="1.8"/><circle r="5" cx="6" cy="0" fill="#f7a8c4" stroke="${INK}" stroke-width="1.8"/><circle r="5" cx="0" cy="6" fill="#f7a8c4" stroke="${INK}" stroke-width="1.8"/><circle r="5" cx="-6" cy="0" fill="#f7a8c4" stroke="${INK}" stroke-width="1.8"/><circle r="3.4" fill="#f3d14b" stroke="${INK}" stroke-width="1.6"/></g>`);

  return `<svg viewBox="0 0 120 140" width="${size}" height="${size * 140 / 120}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${parts.join('')}</svg>`;
}
