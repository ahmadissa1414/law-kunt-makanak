// رحلة الحياة: ترتيب الفصول، القفل، و«مرّت السنين» بين كل فصل والثاني.
// «مرّت السنين» هو اللي بقى من نظام السنوات القديم: قرار واحد عن السنين اللي راحت،
// وله أثر حقيقي: يزيد صفة في الفصل اللي قبل، فتطلع لك ميزة (أو عيب) في الفصل الجاي.

export const J_KEY = 'lkm.journey.v1';
export const ORDER = ['child', 'school', 'hs', 'uni', 'job', 'home', 'old'];
const SAVE = { child: 'lkm.ch1.v1', school: 'lkm.ch2.v1', hs: 'lkm.ch3.v1', uni: 'lkm.ch4.v1', job: 'lkm.ch5.v1', home: 'lkm.ch6.v1', old: 'lkm.ch7.v1' };
const DONE = { child: 'childDone', school: 'schoolDone', hs: 'hsDone', uni: 'uniDone', job: 'jobDone', home: 'homeDone', old: 'oldDone' };
const BOSS = { child: 'boss', school: 'finals', hs: 'admit', uni: 'defense', job: 'review', home: 'eid', old: 'legacy' };

export const CH = {
  child: { ic: '🧸', name: 'الطفولة', age: 8, boss: 'اجتماع أولياء الأمور' },
  school: { ic: '📚', name: 'المدرسة', age: 13, boss: 'الاختبارات النهائية' },
  hs: { ic: '🎒', name: 'الثانوي', age: 16, boss: 'القدرات وليلة القبول' },
  uni: { ic: '🎓', name: 'الجامعة', age: 20, boss: 'مناقشة التخرج' },
  job: { ic: '💼', name: 'الوظيفة', age: 24, boss: 'التقييم السنوي' },
  home: { ic: '🏠', name: 'البيت', age: 32, boss: 'العيد في بيتك' },
  old: { ic: '👴', name: 'الشيخوخة', age: 68, boss: 'لمّة الأجيال' },
};
export const BOSS_NEED = 3;
const DBG = () => /dbg/.test(location.hash) && !/jr/.test(location.hash); // للاختبار فقط

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
export const loadJ = () => read(J_KEY, { seen: {}, picks: {} });
const saveJ = (j) => localStorage.setItem(J_KEY, JSON.stringify(j));

export const isDone = (c) => !!read(SAVE[c], {})[DONE[c]];
export const idx = (c) => ORDER.indexOf(c);
export const unlocked = (c) => DBG() || idx(c) <= 0 || ORDER.slice(idx(c) - 1).some(isDone);
export const current = () => ORDER.find((c) => unlocked(c) && !isDone(c)) || 'old';
export const doneCount = () => ORDER.filter(isDone).length;
export const hasProgress = () => ORDER.some((c) => localStorage.getItem(SAVE[c]));

// كم لعبة (غير الزعيم) لعبت في هالفصل
export function played(c) {
  const sv = read(SAVE[c], {});
  let n = Object.entries(sv).filter(([k, v]) => k !== BOSS[c] && k !== 'traits' && v && typeof v === 'object' && !Array.isArray(v) && v.plays > 0).length;
  if (c === 'child' && sv.plays > 0) n++;
  return n;
}
// الفوز: الزعيم ينفتح لما تفوز في ٣ ألعاب من الفصل (مو بس تلعبها)
const WIN_KEY = 'lkm.wins.v1';
export const BOSS_ACTS = ['boss', 'finals', 'admit', 'def', 'rvw', 'eid', 'lgcy'];
export const winsOf = (c) => read(WIN_KEY, {})[c] || [];
export function markWin(c, act) {
  const w = read(WIN_KEY, {}); w[c] = w[c] || [];
  if (!w[c].includes(act)) { w[c].push(act); localStorage.setItem(WIN_KEY, JSON.stringify(w)); }
  const k = read(SKIP_KEY, {});
  if (k[c]?.includes(act)) { k[c] = k[c].filter((a) => a !== act); localStorage.setItem(SKIP_KEY, JSON.stringify(k)); }
}
// الألعاب اللي خسرت فيها مرتين و«تخطيتها»
const SKIP_KEY = 'lkm.skips.v1';
export const skipsOf = (c) => read(SKIP_KEY, {})[c] || [];
export function markSkip(c, act) {
  const k = read(SKIP_KEY, {}); k[c] = k[c] || [];
  if (!k[c].includes(act) && !winsOf(c).includes(act)) { k[c].push(act); localStorage.setItem(SKIP_KEY, JSON.stringify(k)); }
}
export const wonN = (c) => winsOf(c).filter((a) => !BOSS_ACTS.includes(a)).length;
export const bossOpen = (c) => DBG() || isDone(c) || wonN(c) >= BOSS_NEED;

// ---------- مرّت السنين ----------
// كل خيار يزيد صفة (t) في الفصل اللي قبل بمقدار ٢، فتتحول لميزة أو عيب في الفصل الجاي.
export const YEARS = {
  school: {
    title: 'الصيف قبل المتوسط', nar: 'qurshain', line: '[كبرت وصرت|كبرتي وصرتي] في المتوسط… بس قبلها فيه صيف كامل 🌞',
    q: 'وش [سويت|سويتي] في الإجازة؟',
    opts: [
      { ic: '📚', t: 'memory', txt: '[قريت|قريتي] قصص المكتبة كل يوم', res: '«ما شاء الله! صار عقلك مثل الدفتر» 📒', gain: '🧠 ذاكرة قوية' },
      { ic: '🤝', t: 'helper', txt: '[ساعدت|ساعدتي] أهلك في البيت والمشاوير', res: '«[هذا الولد الطيب|هذي البنت الطيبة]» 🥹', gain: '🤝 روح الفريق' },
      { ic: '🎮', t: 'lazy', txt: '[سهرت|سهرتي] على الألعاب لين الفجر', res: '«الساعة ٤ الفجر وعيونك مفتوحة؟! [بتنام|بتنامين] في الطابور» 😴', gain: '😴 نعسان[|ة]', bad: true },
    ],
  },
  hs: {
    title: 'آخر صيف قبل الثانوي', nar: 'oloom', line: '[خلصت|خلصتي] المتوسطة! الثانوي [يبي واحد جاهز|يبي وحدة جاهزة]…',
    q: 'كيف [قضيت|قضيتي] الصيف؟',
    opts: [
      { ic: '💻', t: 'nerd', txt: '[سجلت|سجلتي] في دورة برمجة صيفية', res: '«أشوفك مهندس[|ة] المستقبل» 🧑‍💻', gain: '🧠 عقل مذاكر' },
      { ic: '🌿', t: 'helpful', txt: '[تطوعت|تطوعتي] مع جمعية الحي', res: '«الكل صار يعرفك ويحبك» 💚', gain: '🗣️ اجتماعي[|ة]' },
      { ic: '📱', t: 'gamer', txt: 'صيف كامل على الجوال و«بكرة أبدأ»', res: '«بكرة… بكرة… وجا الثانوي و[انت تقول|انتي تقولين] بكرة» 🙃', gain: '⏰ مسوّف[|ة]', bad: true },
    ],
  },
  uni: {
    title: 'الصيف بين الثانوي والجامعة', nar: 'jadda', line: '[انقبلت|انقبلتي]! وبين التخرج وأول يوم جامعة فيه صيف طويل…',
    q: 'وش [سويت|سويتي] فيه؟',
    opts: [
      { ic: '📝', t: 'qudratpro', txt: '[قريت|قريتي] عن تخصصك من قبل', res: '«ما شاء الله، داخل[|ة] الجامعة جاهز[|ة]» 🎯', gain: '🧠 عقل مذاكر' },
      { ic: '🏕️', t: 'camper', txt: '[طلعت|طلعتي] رحلات مع العيلة والأصحاب', res: '«ذكريات حلوة… وصار عندك قروب للجامعة» 😄', gain: '🗣️ اجتماعي[|ة]' },
      { ic: '🛋️', t: 'burnout', txt: '[نمت|نمتي] ثلاث شهور «أستاهل راحة»', res: '«أول محاضرة ٨ الصبح… الله يعينك» 🥱', gain: '⏰ مسوّف[|ة]', bad: true },
    ],
  },
  job: {
    title: 'بعد التخرج', nar: 'maqult', line: '[تخرجت|تخرجتي]! 🎓 والحين جا وقت [تدوّر|تدوّرين] وظيفة…',
    q: 'وش [سويت|سويتي] قبل أول وظيفة؟',
    opts: [
      { ic: '🏢', t: 'teamlead', txt: '[سويت|سويتي] تدريب صيفي في شركة', res: '«عندك خبرة قبل لا [تتوظف|تتوظفين]! المدير بيحبك» 💼', gain: '📋 منظم[|ة]' },
      { ic: '🎤', t: 'present', txt: '[تدربت|تدربتي] على المقابلات مع صديق', res: '«[صرت تتكلم|صرتي تتكلمين] واثق[|ة] من نفسك» 😎', gain: '🗣️ اجتماعي[|ة]' },
      { ic: '😴', t: 'zoomsleep', txt: '[ارتحت|ارتحتي] لين يجيك اتصال', res: '«الوظيفة ما تطرق الباب… لازم [تطقها انت|تطقينها انتي]» 😅', gain: '⏰ مسوّف[|ة]', bad: true },
    ],
  },
  home: {
    title: 'سنين الوظيفة', nar: 'qurshain', line: 'صار لك سنين بالوظيفة… والحين عندك بيتك الخاص 🏠',
    q: 'وش كانت عادتك مع الراتب؟',
    opts: [
      { ic: '💰', t: 'wisemoney', txt: '[حطيت|حطيتي] جزء من كل راتب على جنب', res: '«هذا الكلام! القرش الأبيض لليوم الأسود» 🪙', gain: '💰 حكيم[|ة] بالفلوس' },
      { ic: '❤️', t: 'bigheart', txt: '[ساعدت|ساعدتي] أهلك والمحتاجين', res: '«الله يجزاك خير، البركة بتجي» 🤲', gain: '❤️ قلب[ه|ها] كبير' },
      { ic: '📱', t: 'spender', txt: 'كل ما نزل جوال جديد [اشتريته|اشتريتيه]', res: '«عندك ٤ جوالات… وولا ريال بالحساب» 🫠', gain: '💸 مبذّر[|ة]', bad: true },
    ],
  },
  old: {
    title: 'سنين البيت والعيلة', nar: 'jadda', line: 'مرت السنين بسرعة… والحين [صرت الجد|صرتي الجدة] 👴👵',
    q: 'وش كانت عادتك في البيت؟',
    opts: [
      { ic: '🌱', t: 'greenthumb', txt: '[زرعت|زرعتي] الحوش وصار حديقة', res: '«الحوش صار جنة! والأحفاد يحبون يلعبون فيه» 🌳', gain: '🛠️ إيد[ه|ها] تتلف بحرير' },
      { ic: '🍲', t: 'familyglue', txt: '[جمعت|جمعتي] العيلة كل جمعة', res: '«بيتك صار بيت العيلة الكبير» 🥹', gain: '🗣️ سوالف[ه|ها] تونّس' },
      { ic: '📦', t: 'clutter', txt: '[خزنت|خزنتي] كل شيء «يمكن نحتاجه»', res: '«المخزن فيه ٣٠ كرتون فاضي… ووين المفتاح؟» 🤦', gain: '🤔 [ينسى|تنسى] كثير', bad: true },
    ],
  },
};

// يحتاج «مرّت السنين» قبل يدخل الفصل؟
export const needsYears = (c) => !DBG() && idx(c) > 0 && unlocked(c) && !loadJ().seen[c] && !!YEARS[c];
export const yearsPick = (c) => loadJ().picks[c];

export function pickYears(c, i) {
  const j = loadJ();
  if (j.picks[c] != null) return;
  const o = YEARS[c].opts[i]; if (!o) return;
  const prev = ORDER[idx(c) - 1];
  const sv = read(SAVE[prev], {});
  sv.traits = sv.traits || {};
  sv.traits[o.t] = (sv.traits[o.t] || 0) + 2;
  localStorage.setItem(SAVE[prev], JSON.stringify(sv));
  j.picks[c] = i; saveJ(j);
}
export function seeYears(c) { const j = loadJ(); j.seen[c] = true; saveJ(j); }

// حياة جديدة = الرحلة تبدأ من الصفر
export function resetJourney() {
  Object.values(SAVE).forEach((k) => localStorage.removeItem(k));
  localStorage.removeItem(J_KEY);
  localStorage.removeItem('lkm.life.v1');
  localStorage.removeItem(WIN_KEY);
  localStorage.removeItem(SKIP_KEY);
  localStorage.removeItem('lkm.fails.v1');
  localStorage.setItem('lkm.chap', 'child');
}
