// المهام اليومية: ثلاث مهام كل يوم، تتجدد الفجر (٤ الصبح بتوقيت السعودية).
// المهام تتولد من جداول (أنشطة × شروط × أعداد، أعمار × حالات، نهايات، قرارات…)
// وكل مهمة طلعت لك ما ترجع لين تخلص كل المهام.
import { NARRATORS, TRAITS, HABITS, BACKGROUNDS, REGIONS } from './data.js';
import { ar, gx, pick } from './text.js';
import { ENDINGS } from './life/endings.js';
import { CHOICES } from './life/choices.js';
import { netWorth, debtTotal, kids, spouse, alive } from './life/engine.js';

const TASK_KEY = 'lkm.tasks.v1';

// ---------- مهام الفصول ----------
// [الفصل، مفتاح الحفظ، الاسم، الجنس، زعيم؟]
export const GAMES = [
  ['child', '_bath', 'موعد الحمام'], ['child', 'groc', 'مشوار البقالة'], ['child', 'bus', 'الباص جاء!'], ['child', 'mkt', 'السوق مع أمك'],
  ['child', 'rope', 'نطّة الحبل', 'f'], ['child', 'kit', 'مطبخ جدتي', 'f'], ['child', 'foot', 'مباراة الحارة', 'm'], ['child', 'bike', 'مشوار الدراجة', 'm'], ['child', 'boss', 'اجتماع أولياء الأمور', null, 1],
  ['school', 'quiz', 'الاختبار المفاجئ'], ['school', 'radio', 'الإذاعة المدرسية'], ['school', 'sci', 'مشروع العلوم'], ['school', 'plan', 'ليلة الواجبات'],
  ['school', 'sadu', 'نقشة السدو', 'f'], ['school', 'lib', 'أمينة المكتبة', 'f'], ['school', 'cant', 'طابور المقصف', 'm'], ['school', 'mon', 'عريف الفصل', 'm'], ['school', 'finals', 'الاختبارات النهائية', null, 1],
  ['hs', 'week', 'أسبوع في الثانوي'], ['hs', 'tracks', 'يوم المسارات'], ['hs', 'drive', 'تعليم السواقة'], ['hs', 'shop', 'مشروعي الصغير', 'f'], ['hs', 'camp', 'طلعة البر', 'm'], ['hs', 'admit', 'القدرات وليلة القبول', null, 1],
  ['uni', 'reg', 'التسجيل الساعة ١٢'], ['uni', 'group', 'المشروع الجماعي'], ['uni', 'online', 'محاضرة أونلاين'], ['uni', 'event', 'فعالية النادي', 'f'], ['uni', 'cook', 'طبخة السكن', 'm'], ['uni', 'defense', 'مناقشة التخرج', null, 1],
  ['job', 'interview', 'المقابلة الشخصية'], ['job', 'inbox', 'صندوق الإيميل'], ['job', 'sheet', 'تقرير المدير'], ['job', 'party', 'حفلة توديع زميلة', 'f'], ['job', 'commute', 'زحمة الدوام', 'm'], ['job', 'review', 'التقييم السنوي', null, 1],
  ['home', 'shopping', 'مقاضي الشهر'], ['home', 'furnish', 'تأثيث البيت'], ['home', 'gathering', 'جمعة العيلة'], ['home', 'garden', 'حديقة البيت', 'f'], ['home', 'fix', 'صيانة البيت', 'm'], ['home', 'eid', 'العيد في بيتك', null, 1],
  ['old', 'memories', 'صندوق الذكريات'], ['old', 'stories', 'قصص زمان'], ['old', 'meds', 'علبة الدواء'], ['old', 'album', 'ألبوم العيلة', 'f'], ['old', 'domino', 'دومينو المجلس', 'm'], ['old', 'legacy', 'لمّة الأجيال', null, 1],
];
const CH_NAME = { child: 'الطفولة', school: 'المدرسة', hs: 'الثانوي', uni: 'الجامعة', job: 'الوظيفة', home: 'البيت', old: 'الشيخوخة' };
// سياق اللاعب الحالي: الجنس، والفصول المفتوحة
let CTX = { g: null, open: null };
export const setTaskCtx = (c) => { CTX = { ...CTX, ...c }; };
const fitsCtx = (t) => (!t.g || !CTX.g || t.g === CTX.g) && (!t.chap || !CTX.open || CTX.open(t.chap));
const GEMS_KEY = 'lkm.gems.v1';
export const GEMS = { easy: 10, med: 20, hard: 35 };
export const BONUS = 25;
export const TIER_NAME = { easy: 'سهلة', med: 'متوسطة', hard: 'صعبة' };

const times = (n) => (n === 1 ? 'مرة وحدة' : n === 2 ? 'مرتين' : n <= 10 ? `${ar(n)} مرات` : `${ar(n)} مرة`);
const K = (n) => (n >= 1000000 ? `${ar(n / 1000000)} مليون` : `${ar(n / 1000)} ألف`);
const relAvg = (L) => { const r = alive(L).filter((x) => x.role !== 'friend'); return r.length ? r.reduce((a, x) => a + x.rel, 0) / r.length : 30; };

// ---------- الجداول ----------

// [النشاط، النص، أقل عمر، أكبر عمر، شرط إضافي]
const ACTS = [
  ['study', '[ذاكر|ذاكري] بجد', 6, 24], ['work', '[اشتغل|اشتغلي] بجد', 18, 65], ['hunt', '[دوّر|دوّري] وظيفة', 18, 60],
  ['play', '[العب|العبي] برا', 6, 12], ['gym', '[سو|سوي] رياضة', 13, 95], ['family', '[اقعد|اقعدي] مع أهلك', 6, 95],
  ['friends', '[اطلع مع الربع|اطلعي مع صديقاتك]', 13, 95], ['habit', '[قاوم|قاومي] عادتك السيئة', 16, 95], ['invest', '[استثمر|استثمري]', 18, 95],
  ['travel', '[سافر|سافري]', 16, 95], ['doctor', '[سو|سوي] فحص شامل', 18, 95], ['course', '[خذ|خذي] دورة', 18, 59],
  ['ipad', '[العب|العبي] بالآيباد', 6, 12], ['draw', '[ارسم|ارسمي] و[لون|لوني]', 6, 12], ['read', '[اقرأ|اقري] كتاب', 8, 95],
  ['hobby', '[جرب|جربي] هواية', 10, 95], ['cook', '[اطبخ|اطبخي] لأهلك', 12, 95], ['volunteer', '[تطوع|تطوعي]', 14, 95],
  ['side', '[اشتغل|اشتغلي] شغل جانبي', 18, 64], ['thrift', '[شد|شدي] الحزام', 16, 95], ['rest', '[ارتاح|ارتاحي]', 6, 95],
  ['cartoon', '[تفرج|تفرجي] كرتون', 6, 12], ['bike', '[سوق|سوقي] الدراجة', 6, 12], ['piggy', '[حوّش|حوّشي] مصروفك', 6, 17],
  ['gaming', '[العب|العبي] بلايستيشن', 10, 24], ['tutor', '[ساعد|ساعدي] زملاءك بالمذاكرة', 13, 22], ['grand', '[زور|زوري] جدك وجدتك', 6, 45],
  ['quran', '[احضر|احضري] حلقة تحفيظ', 6, 17], ['content', '[صوّر|صوّري] محتوى', 14, 95], ['clean', '[رتب|رتبي] غرفتك وأغراضك', 14, 95],
  ['spouse', '[اطلع مع زوجتك|اطلعي مع زوجك]', 18, 95, 'married'], ['kids', '[العب|العبي] مع عيالك', 20, 70, 'kids'], ['home', '[جدد|جددي] البيت', 25, 95],
  ['majlis', '[افتح|افتحي] المجلس للضيوف', 30, 95], ['garden', '[اهتم|اهتمي] بالزرع', 45, 95], ['budget', '[سو|سوي] ميزانية للبيت', 18, 95],
  ['grandkids', '[العب|العبي] مع الأحفاد', 50, 95, 'kids'],
];

// شروط وقت النشاط: [المفتاح، النص، الصعوبة، أقل عمر، أكبر عمر، الاختبار]
const CONDS = [
  ['any', '', 0, 0, 200, () => true],
  ['life', 'في حياة وحدة', 1, 0, 200, () => true],
  ['kid', '[وانت طفل|وانتي طفلة]', 1, 6, 12, (L) => L.age <= 12],
  ['teen', '[وانت مراهق|وانتي مراهقة]', 1, 13, 17, (L) => L.age >= 13 && L.age <= 17],
  ['youth', 'وعمرك بين ١٨ و٢٩', 1, 18, 29, (L) => L.age >= 18 && L.age <= 29],
  ['adult', 'وعمرك بين ٣٠ و٤٩', 1, 30, 49, (L) => L.age >= 30 && L.age <= 49],
  ['old', 'وعمرك فوق الخمسين', 1, 50, 200, (L) => L.age >= 50],
  ['married', '[وانت متزوج|وانتي متزوجة]', 1, 18, 200, (L) => !!spouse(L)],
  ['single', '[وانت عزوبي|وانتي عزوبية]', 1, 18, 200, (L) => !spouse(L) && L.age >= 18],
  ['rich', 'وفلوسك فوق ١٠٠ ألف', 2, 18, 200, (L) => L.cash >= 100000],
  ['debt', 'وعليك دين', 1, 18, 200, (L) => debtTotal(L) > 0],
  ['sad', '[وانت زعلان|وانتي زعلانة]', 2, 6, 200, (L) => L.st.happy < 45],
  ['stressed', '[وانت مضغوط|وانتي مضغوطة]', 2, 14, 200, (L) => L.st.stress >= 60],
  ['happy', '[وانت مبسوط|وانتي مبسوطة] مرة', 2, 6, 200, (L) => L.st.happy >= 70],
  ['jobless', '[وانت بدون شغل|وانتي بدون شغل]', 2, 18, 60, (L) => L.work.kind === 'jobless'],
  ['heir', '[وانت|وانتي] من الجيل الثاني أو أكثر', 2, 6, 200, (L) => (L.gen || 1) >= 2],
];

// حالات العمر: [المفتاح، النص، الصعوبة، أقل عمر، الاختبار]
const STATES = [
  ['none', '', 0, 0, () => true],
  ['married', '[وانت متزوج|وانتي متزوجة]', 1, 20, (L) => !!spouse(L)],
  ['single', '[وانت عزوبي|وانتي عزوبية]', 1, 25, (L) => !spouse(L)],
  ['nodebt', 'وما عليك ولا ريال دين', 1, 21, (L) => debtTotal(L) === 0],
  ['c50', 'وفلوسك فوق ٥٠ ألف', 1, 18, (L) => L.cash >= 50000],
  ['c200', 'وفلوسك فوق ٢٠٠ ألف', 2, 25, (L) => L.cash >= 200000],
  ['n500', 'وثروتك فوق نص مليون', 2, 30, (L) => netWorth(L) >= 500000],
  ['n1m', 'وثروتك فوق مليون', 3, 35, (L) => netWorth(L) >= 1000000],
  ['n3m', 'وثروتك فوق ٣ مليون', 3, 45, (L) => netWorth(L) >= 3000000],
  ['health', 'وصحتك فوق ٧٥', 1, 13, (L) => L.st.health >= 75],
  ['happy', '[وانت مبسوط|وانتي مبسوطة] فوق ٧٠', 1, 13, (L) => L.st.happy >= 70],
  ['rep', 'وسمعتك فوق ٧٠', 2, 16, (L) => L.st.rep >= 70],
  ['k2', 'وعندك ولدين أو بنتين أو أكثر', 1, 25, (L) => kids(L).length >= 2],
  ['k4', 'وعندك ٤ عيال أو أكثر', 2, 30, (L) => kids(L).length >= 4],
  ['k6', 'وعندك ٦ عيال أو أكثر', 3, 35, (L) => kids(L).length >= 6],
  ['own', 'وعندك بيت ملك', 2, 25, (L) => L.house === 'own'],
  ['biz', 'وعندك مشروعك الخاص', 2, 22, (L) => L.work.kind === 'biz'],
  ['nohabit', 'و[انت متخلص|انتي متخلصة] من عادتك السيئة', 2, 16, (L) => !!L.habit.key && L.habit.power === 0],
  ['trips3', 'و[سافرت|سافرتي] ٣ مرات أو أكثر', 1, 18, (L) => L.trips >= 3],
  ['notrip', 'وما [سافرت|سافرتي] ولا مرة', 1, 20, (L) => L.trips === 0],
  ['loved', 'والعايلة كلها تحبك (علاقتك فوق ٧٠)', 2, 13, (L) => relAvg(L) >= 70],
  ['jadda', 'وجدتك أم كان زمان للحين معك', 2, 13, (L) => L.narr.jadda?.alive],
  ['job', '[وانت موظف|وانتي موظفة]', 0, 20, (L) => L.work.kind === 'job'],
  ['calm', 'وضغطك تحت ٣٠', 2, 18, (L) => L.st.stress < 30],
];
const AGES = [13, 16, 18, 21, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95];

// ---------- المولّد ----------

let ALL = null;
export function allTasks() {
  if (ALL) return ALL;
  const T = [];
  const add = (t) => T.push(t);
  const tierOf = (s) => (s <= 1 ? 'easy' : s <= 3 ? 'med' : 'hard');

  // ١) الأنشطة × الشروط × الأعداد
  for (const [id, name, a0, a1, need] of ACTS) {
    for (const [ck, cl, cd, c0, c1, ct] of CONDS) {
      if (Math.max(a0, c0) > Math.min(a1, c1)) continue;
      if (need === 'married' && (ck === 'single' || c1 < 18)) continue;
      if (need === 'kids' && ['kid', 'teen', 'single'].includes(ck)) continue;
      if (id === 'invest' && ck === 'debt') continue;
      for (const n of [2, 3, 5, 8]) {
        const s = (n >= 8 ? 2 : n >= 5 ? 1 : 0) + cd;
        add({ id: `a:${id}:${ck}:${n}`, kind: 'act', n, scope: ck === 'life' ? 'life' : 'day', amax: Math.min(a1, c1), tier: tierOf(s), text: `${name} ${times(n)}${cl ? ` ${cl}` : ''}`, m: (d, L) => d.id === id && ct(L) });
      }
      if (ck === 'any' || ck === 'married' || ck === 'single') {
        for (const n of [2, 3]) add({ id: `y:${id}:${ck}:${n}`, kind: 'act', n, scope: 'year', amax: Math.min(a1, c1), tier: tierOf(n - 1 + cd), text: `${name} ${times(n)} في سنة وحدة${cl ? ` ${cl}` : ''}`, m: (d, L) => d.id === id && ct(L) });
      }
    }
  }

  // ١ب) نشاطين مختلفين في نفس السنة
  for (let i = 0; i < ACTS.length; i++) for (let j = i + 1; j < ACTS.length; j++) {
    const [a, an, a0, a1, an2] = ACTS[i];
    const [b, bn, b0, b1, bn2] = ACTS[j];
    const lo = Math.max(a0, b0), hi = Math.min(a1, b1);
    if (lo > hi || an2 || bn2 || ['invest', 'travel'].includes(a) || ['invest', 'travel'].includes(b)) continue;
    add({ id: `pr:${a}:${b}`, kind: 'act', n: 2, pair: [a, b], scope: 'year', amax: hi, tier: 'easy', text: `${an} و${bn} في نفس السنة`, m: (d) => d.id === a || d.id === b });
  }

  // ٢) وصّل لعمر × حالة
  for (const age of AGES) {
    for (const [sk, sl, sd, smin, st] of STATES) {
      if (age < smin) continue;
      if (sk === 'jadda' && age > 45) continue;
      if (sk === 'single' && age > 70) continue;
      const s = sd + (age >= 85 ? 2 : age >= 70 ? 1 : 0);
      add({ id: `r:${age}:${sk}`, kind: 'year', n: 1, amax: age, tier: tierOf(s), text: `[وصّل|وصّلي] لعمر ${ar(age)}${sl ? ` ${sl}` : ''}`, m: (d, L) => L.age === age && st(L) });
    }
  }

  // ٣) بدايات مختلفة: المدينة، والطبع، والعادة، ووضع الأسرة
  for (const r of REGIONS) for (const c of r.places) for (const age of [30, 50, 70]) {
    add({ id: `c:${c.name}:${age}`, kind: 'year', n: 1, amax: age, tier: age >= 70 ? 'hard' : 'med', text: `[عيش|عيشي] في ${c.name} لين عمر ${ar(age)}`, m: (d, L) => L.age === age && L.city.name === c.name });
  }
  for (const tr of TRAITS) for (const age of [25, 45, 65]) {
    add({ id: `t:${tr.key}:${age}`, kind: 'year', n: 1, amax: age, tier: age >= 65 ? 'hard' : 'med', text: `بشخصية فيها «${tr.name}» [وصّل|وصّلي] لعمر ${ar(age)}`, m: (d, L) => L.age === age && L.p.traits.includes(tr.key) });
  }
  for (const h of HABITS) {
    add({ id: `hb:${h.key}`, kind: 'year', n: 1, amax: 95, tier: 'hard', text: `[تخلص|تخلصي] من عادة «${h.name}» نهائياً`, m: (d, L) => L.habit.key === h.key && L.habit.power === 0 });
    add({ id: `hb2:${h.key}`, kind: 'year', n: 1, amax: 40, tier: 'hard', text: `[تخلص|تخلصي] من عادة «${h.name}» قبل عمر ٤٠`, m: (d, L) => L.age < 40 && L.habit.key === h.key && L.habit.power === 0 });
  }
  for (const b of BACKGROUNDS) for (const [v, lab] of [[300000, '٣٠٠ ألف'], [1000000, 'مليون'], [3000000, '٣ مليون']]) {
    add({ id: `bg:${b.key}:${v}`, kind: 'year', n: 1, amax: 95, tier: b.key === 'poor' || v >= 1000000 ? 'hard' : 'med', text: `[ابدأ|ابدئي] من «${b.name}» و[وصّل|وصّلي] ثروتك لـ${lab}`, m: (d, L) => L.p.background === b.key && netWorth(L) >= v });
  }

  // ٤) الفلوس قبل عمر معين
  for (const [v, d0] of [[50000, 0], [100000, 0], [250000, 1], [500000, 1], [1000000, 2], [2000000, 3], [5000000, 3]]) {
    for (const age of [25, 30, 40, 50, 60]) {
      if (v >= 1000000 && age < 30) continue;
      if (v >= 5000000 && age < 40) continue;
      add({ id: `m:${v}:${age}`, kind: 'year', n: 1, amax: age, tier: tierOf(d0 + (age <= 30 ? 1 : 0)), text: `[جمّع|جمّعي] ثروة ${K(v)} قبل عمر ${ar(age)}`, m: (d, L) => L.age <= age && netWorth(L) >= v });
    }
  }
  for (const age of [25, 30, 35, 40, 50]) add({ id: `nd:${age}`, kind: 'year', n: 1, amax: age, tier: age <= 30 ? 'hard' : 'med', text: `[سدد|سددي] كل ديونك قبل عمر ${ar(age)}`, m: (d, L) => L.age <= age && L.age >= 20 && debtTotal(L) === 0 && L.h?.maxDebt > 0 });

  // ٥) سنة بأرقام معينة
  const STAT = [['health', 'صحتك'], ['happy', 'سعادتك'], ['rep', 'سمعتك']];
  const STG = [['', 0, 200], ['[وانت طفل|وانتي طفلة]', 6, 12], ['[وانت مراهق|وانتي مراهقة]', 13, 17], ['وعمرك بين ١٨ و٢٩', 18, 29], ['وعمرك بين ٣٠ و٤٩', 30, 49], ['وعمرك فوق الخمسين', 50, 200]];
  STG.forEach(([sl, a0, a1], si) => {
    for (const [k, lab] of STAT) for (const v of [65, 80, 90]) {
      add({ id: `s:${k}:${v}:${si}`, kind: 'year', n: 1, amax: a1, tier: v >= 90 ? 'hard' : v >= 80 ? 'med' : 'easy', text: `[خلّص|خلّصي] سنة و${lab} فوق ${ar(v)}${sl ? ` ${sl}` : ''}`, m: (d, L) => L.age >= a0 && L.age <= a1 && L.st[k] >= v });
    }
    for (const v of [20, 30]) add({ id: `s:stress:${v}:${si}`, kind: 'year', n: 1, amax: a1, tier: v === 20 ? 'med' : 'easy', text: `[خلّص|خلّصي] سنة وضغطك تحت ${ar(v)}${sl ? ` ${sl}` : ''}`, m: (d, L) => L.age >= a0 && L.age <= a1 && L.st.stress < v });
  });

  // ٦) النهايات
  for (const e of ENDINGS) {
    if (e.secret || e.base) continue;
    add({ id: `e:${e.key}`, kind: 'end', n: 1, amax: 200, tier: 'hard', text: `[خلّص|خلّصي] حياة بنهاية «${e.name}»`, m: (d) => d.key === e.key });
  }
  add({ id: 'e:new1', kind: 'end', n: 1, amax: 200, tier: 'med', text: 'اكتشف[|ي] نهاية جديدة ما عندك في الألبوم', m: (d) => d.isNew });
  add({ id: 'e:new2', kind: 'end', n: 2, amax: 200, tier: 'hard', text: 'اكتشف[|ي] نهايتين جديدة في نفس اليوم', m: (d) => d.isNew });
  add({ id: 'e:secret', kind: 'end', n: 1, amax: 200, tier: 'hard', text: 'اكتشف[|ي] نهاية سرية', m: (d) => d.secret });
  for (const n of [1, 2, 3]) add({ id: `e:any:${n}`, kind: 'end', n, amax: 200, tier: n === 1 ? 'easy' : n === 2 ? 'med' : 'hard', text: `[خلّص|خلّصي] ${n === 1 ? 'حياة كاملة' : n === 2 ? 'حياتين كاملة' : '٣ حيوات كاملة'}`, m: () => true });
  for (const age of [60, 70, 80, 90]) add({ id: `e:age:${age}`, kind: 'end', n: 1, amax: 200, tier: age >= 80 ? 'hard' : 'med', text: `[خلّص|خلّصي] حياة وعمرك فوق ${ar(age)}`, m: (d, L) => L.age >= age });
  for (const k of [0, 3, 5, 7]) add({ id: `e:kids:${k}`, kind: 'end', n: 1, amax: 200, tier: k >= 5 ? 'hard' : 'med', text: k ? `[خلّص|خلّصي] حياة وعندك ${ar(k)} عيال أو أكثر` : '[خلّص|خلّصي] حياة بدون عيال', m: (d, L) => (k ? kids(L).length >= k : kids(L).length === 0) });
  for (const g of [2, 3, 4, 5, 6]) add({ id: `g:${g}`, kind: 'heir', n: 1, amax: 200, tier: g <= 2 ? 'med' : 'hard', text: g === 2 ? '[كمّل|كمّلي] حياتك بأحد عيالك' : `[وصّل|وصّلي] عيلتك للجيل ${ar(g)}`, m: (d, L) => (L.gen || 1) >= g });
  add({ id: 'g:girl', kind: 'heir', n: 1, amax: 200, tier: 'med', text: '[كمّل|كمّلي] حياتك ببنتك', m: (d, L) => L.p.gender === 'f' });
  add({ id: 'g:boy', kind: 'heir', n: 1, amax: 200, tier: 'med', text: '[كمّل|كمّلي] حياتك بولدك', m: (d, L) => L.p.gender === 'm' });

  // ٧) قرارات المواقف (اللي تجي فجأة)
  for (const [ev, txt] of CHOICES) {
    add({ id: `ch:${ev}:${txt}`, kind: 'choice', n: 1, amax: 200, tier: 'med', text: `لو جاك موقف فيه خيار «${txt}»، [اختاره|اختاريه]`, m: (d) => d.ev === ev && d.t === txt });
  }
  for (const n of [3, 6, 10]) add({ id: `ch:n:${n}`, kind: 'choice', n, amax: 200, tier: n >= 10 ? 'med' : 'easy', text: `[اتخذ|اتخذي] ${ar(n)} قرارات في المواقف`, m: () => true });
  for (const n of [1, 2, 4]) add({ id: `sd:${n}`, kind: 'seed', n, amax: 200, tier: n >= 4 ? 'hard' : n === 2 ? 'med' : 'easy', text: n === 1 ? 'خلّ قرار قديم يرجع لك (أبو ما قلت لك يحب هالشي)' : `خلّ ${ar(n)} قرارات قديمة ترجع لك`, m: () => true });

  // ٨) الناس
  const WHO = [['father', 'أبوك'], ['mother', 'أمك'], ['spouse', '[زوجتك|زوجك]'], ['kid', 'واحد من عيالك'], ['sib', 'واحد من إخوانك'], ['friend', '[صديقك|صديقتك]'], ...Object.entries(NARRATORS).map(([k, n]) => [k, n.name])];
  const PACT = [['time', (w) => `[اقضِ|اقضي] وقت مع ${w}`], ['gift', (w) => `[عط|عطي] ${w} هدية`], ['call', (w) => `[اتصل|اتصلي] على ${w}`], ['advice', (w) => `[اطلب|اطلبي] نصيحة من ${w}`], ['joke', (w) => `[قول|قولي] نكتة لـ${w}`], ['help', (w) => `[ساعد|ساعدي] ${w} بشغلة`]];
  for (const [rk, wl] of WHO) for (const [ak, af] of PACT) {
    if (ak === 'help' && !['father', 'mother', 'spouse'].includes(rk)) continue;
    for (const n of [1, 2, 3]) add({ id: `p:${rk}:${ak}:${n}`, kind: 'person', n, amax: 200, tier: n === 1 ? 'easy' : n === 2 ? 'med' : 'hard', text: `${af(wl)}${n > 1 ? ` ${times(n)}` : ''}`, m: (d) => d.k === ak && d.who === rk });
  }

  // ٩) السفر والاستثمار
  ['أبها', 'العلا', 'دبي', 'جورجيا', 'اليابان'].forEach((dest, i) => {
    for (const [ck, cl, , c0, c1, ct] of CONDS.filter(([k]) => ['any', 'youth', 'adult', 'old', 'married', 'single', 'debt'].includes(k))) {
      add({ id: `tr:${i}:${ck}`, kind: 'act', n: 1, amax: c1, tier: i >= 4 || ck === 'debt' ? 'med' : 'easy', text: `[سافر|سافري] ${dest}${cl ? ` ${cl}` : ''}`, m: (d, L) => d.id === 'travel' && d.arg === i && ct(L) && L.age >= c0 });
    }
  });
  for (const n of [4, 6, 9]) add({ id: `tr:life:${n}`, kind: 'act', n, scope: 'life', amax: 95, tier: n >= 9 ? 'hard' : 'med', text: `[سافر|سافري] ${ar(n)} سفرات في حياة وحدة`, m: (d) => d.id === 'travel' });
  [['deposit', 'وديعة بنكية'], ['stocks', 'الأسهم'], ['gold', 'الذهب'], ['partner', 'شراكة']].forEach(([k, n]) => {
    for (const [v, lab] of [[0, ''], [50000, ' بـ٥٠ ألف أو أكثر'], [200000, ' بـ٢٠٠ ألف أو أكثر']]) add({ id: `iv:${k}:${v}`, kind: 'act', n: 1, amax: 95, tier: v >= 200000 ? 'hard' : v ? 'med' : 'easy', text: `[استثمر|استثمري] في ${n}${lab}`, m: (d) => d.id === 'invest' && d.arg?.[0] === k && d.arg?.[1] >= v });
  });

  // ١٠) مهام الطقطقة
  const FUN = [
    ['f:broke', 'med', 95, '[عيش|عيشي] سنة كاملة وفلوسك أقل من ألف ريال (أبو قرشين بيغمى عليه)', (L) => L.age >= 18 && L.cash < 1000],
    ['f:nohealth', 'med', 95, '[خلّ|خلّي] صحتك تنزل تحت ٤٠… وبعدين [اسمع|اسمعي] محاضرة أم وصفة', (L) => L.st.health < 40],
    ['f:rep90', 'hard', 95, '[خلّ|خلّي] سمعتك فوق ٩٠ لين أم العلوم ما تلقى شي تقوله', (L) => L.st.rep >= 90],
    ['f:stress90', 'med', 95, '[وصّل|وصّلي] ضغطك فوق ٨٥ مثل البركان، وبعدين [هدّ|هدّي]', (L) => L.st.stress >= 85],
    ['f:40notrip', 'hard', 40, '[وصّل|وصّلي] لعمر ٤٠ وانت ما [طلعت|طلعتي] من مدينتك ولا مرة', (L) => L.age === 40 && L.trips === 0],
    ['f:30rich', 'hard', 30, '[صير|صيري] [مليونير|مليونيرة] قبل الثلاثين (أبو عرّيف يبي يعرف كيف)', (L) => L.age <= 30 && netWorth(L) >= 1000000],
    ['f:debt200', 'med', 95, '[خلّ|خلّي] ديونك توصل ٢٠٠ ألف… عشان تعرف شعور أبو لو', (L) => debtTotal(L) >= 200000],
    ['f:12kids', 'hard', 95, 'عشرة عيال أو أكثر! البيت يبي له إشارة مرور', (L) => kids(L).length >= 10],
    ['f:jobless5', 'med', 60, '[عيش|عيشي] ٥ سنين بدون شغل… وأم العلوم تسأل كل عزيمة', (L) => (L.h?.joblessYears || 0) >= 5],
    ['f:happy95', 'hard', 95, '[خلّ|خلّي] سعادتك ٩٥ أو أكثر… أم ترند بتغار', (L) => L.st.happy >= 95],
    ['f:allgone', 'med', 95, '[عيش|عيشي] لين ما يبقى من الرواة إلا اثنين', (L) => Object.values(L.narr).filter((n) => n.alive).length <= 2],
    ['f:own30', 'hard', 30, '[اشتر|اشتري] بيت ملك قبل الثلاثين', (L) => L.age <= 30 && L.house === 'own'],
    ['f:land', 'med', 95, '[اشتر|اشتري] أرض، و[انس|انسيها] لين تكبر', (L) => L.flags.land > 0],
    ['f:farm', 'med', 95, '[صير|صيري] [صاحب|صاحبة] مزرعة', (L) => L.flags.farm],
    ['f:pet', 'easy', 95, '[ربّ|ربّي] قطوة في البيت', (L) => L.flags.pet],
    ['f:writer', 'med', 95, '[اكتب|اكتبي] قصص لين وحدة منها تنتشر', (L) => L.flags.writer],
    ['f:cv', 'med', 95, '[اكذب|اكذبي] في السيرة الذاتية… وشوف وش يصير (لا [تسويها|تسوينها] بالحقيقة!)', (L) => L.flags.cvLie],
    ['f:nego', 'med', 95, '[فاوض|فاوضي] على راتبك و[انجح|انجحي]', (L) => L.flags.negotiator],
    ['f:consult', 'med', 95, '[صير|صيري] [مستشار|مستشارة] بعد التقاعد', (L) => L.flags.consultant],
    ['f:courses4', 'med', 95, '[خذ|خذي] ٤ دورات في حياة وحدة', (L) => (L.flags.courses || 0) >= 4],
    ['f:books10', 'hard', 95, '[اقرأ|اقري] ١٠ كتب في حياة وحدة', (L) => (L.flags.books || 0) >= 10],
    ['f:gifts5', 'med', 95, '[عط|عطي] ٥ هدايا في حياة وحدة', (L) => (L.gifts || 0) >= 5],
    ['f:good2', 'hard', 95, '[ازرع|ازرعي] خير يرجع لك مرتين', (L) => (L.goodSeeds || 0) >= 2],
    ['f:retire', 'easy', 95, '[تقاعد|تقاعدي]… وأخيراً [نم|نامي] بدون منبه', (L) => L.work.kind === 'retired'],
    ['f:biz10', 'hard', 95, '[خلّ|خلّي] مشروعك يكمل ١٠ سنين', (L) => (L.bizYears || 0) >= 10],
    ['f:lifer15', 'med', 95, '[اشتغل|اشتغلي] ١٥ سنة في نفس الوظيفة', (L) => L.work.kind === 'job' && L.work.years >= 15],
    ['f:jobs3', 'med', 95, '[غيّر|غيّري] وظيفتك ٣ مرات في حياة وحدة', (L) => (L.h?.jobs || 0) >= 3],
    ['f:calm10', 'hard', 95, '[عيش|عيشي] ١٠ سنين وضغطك تحت ٣٠', (L) => (L.h?.calmYears || 0) >= 10],
    ['f:happy10', 'hard', 95, '[عيش|عيشي] ١٠ سنين وسعادتك فوق ٧٠', (L) => (L.h?.happyYears || 0) >= 10],
    ['f:nodebt60', 'hard', 60, '[وصّل|وصّلي] لعمر ٦٠ وما [تسلفت|تسلفتي] ولا ريال طول حياتك', (L) => L.age === 60 && (L.h?.debtYears || 0) === 0],
  ];
  for (const [id, tier, amax, text, f] of FUN) add({ id, kind: 'year', n: 1, amax, tier, text, m: (d, L) => f(L) });

  // ٣) مهام الفصول
  for (const [chap, key, name, g, boss] of GAMES) {
    const q = `«${name}»`;
    if (boss) {
      add({ id: `gb:${key}`, kind: 'game', n: 1, chap, g, tier: 'med', text: `[جرّب|جرّبي] زعيم فصل ${CH_NAME[chap]}: ${q}`, m: (d) => d.key === key });
      add({ id: `gd:${key}`, kind: 'game', n: 1, chap, g, tier: 'hard', text: `[خلّص|خلّصي] فصل ${CH_NAME[chap]} بالفوز على زعيمه ${q}`, m: (d) => d.key === key && d.done });
      continue;
    }
    add({ id: `g1:${key}`, kind: 'game', n: 1, chap, g, tier: 'easy', text: `[العب|العبي] ${q}`, m: (d) => d.key === key });
    add({ id: `g2:${key}`, kind: 'game', n: 2, chap, g, tier: 'easy', text: `[العب|العبي] ${q} مرتين`, m: (d) => d.key === key });
    add({ id: `gr:${key}`, kind: 'game', n: 1, chap, g, tier: 'med', text: `[حطّم|حطّمي] رقمك القياسي في ${q}`, m: (d) => d.key === key && d.record });
  }
  for (const chap of Object.keys(CH_NAME)) {
    add({ id: `gm:${chap}`, kind: 'game', n: 3, pair: true, chap, tier: 'med', text: `[العب|العبي] ٣ ألعاب مختلفة من فصل ${CH_NAME[chap]}`, m: (d) => d.chap === chap });
    if (chap !== 'child') add({ id: `ph:${chap}`, kind: 'phase', n: 1, chap, tier: 'med', text: `[عش|عيشي] «مرّت السنين» لين فصل ${CH_NAME[chap]}`, m: (d) => d.to === chap });
  }

  ALL = T;
  return T;
}

// ---------- الحالة اليومية ----------

// اليوم يبدأ الفجر: ٤ الصبح بتوقيت السعودية = ١ الصبح بتوقيت غرينتش
export const dayKey = (t = Date.now()) => new Date(t - 3600e3).toISOString().slice(0, 10);
const prevDay = (k) => new Date(Date.parse(k) - 86400e3).toISOString().slice(0, 10);
export function msToReset(t = Date.now()) {
  const d = new Date(t - 3600e3);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) + 3600e3;
  return next - t;
}

function load() { try { return JSON.parse(localStorage.getItem(TASK_KEY)) || {}; } catch { return {}; } }
function store(s) { localStorage.setItem(TASK_KEY, JSON.stringify(s)); }

// اختيار ٣ مهام: وحدة سهلة ووحدة متوسطة ووحدة صعبة، من أنواع مختلفة، وما طلعت قبل
function draw(s, curAge, exclude = []) {
  const all = allTasks();
  const seen = new Set(s.seen || []);
  if (seen.size >= all.length - 10) { s.seen = []; seen.clear(); s.round = (s.round || 1) + 1; }
  const usedKinds = new Set(exclude.map((id) => all.find((t) => t.id === id)?.kind));
  const out = [];
  for (const tier of ['easy', 'med', 'hard']) {
    if (exclude.length && out.length + exclude.length >= 3) break;
    const unseen = (t) => !seen.has(t.id) && !exclude.includes(t.id) && !out.some((o) => o.id === t.id);
    let pool = all.filter((t) => t.tier === tier && unseen(t));
    // في رحلة الفصول: غالباً مهمة فصل، وأحياناً مهمة سنين
    if (CTX.open) {
      const ch = pool.filter((t) => (t.kind === 'game' || t.kind === 'phase') && fitsCtx(t));
      const yr = pool.filter((t) => t.kind === 'act' && t.scope !== 'life');
      pool = ch.length && (Math.random() < 0.75 || !yr.length) ? ch : yr.length ? yr : pool;
    }
    if (!pool.length) pool = all.filter(unseen);
    const fits = pool.filter((t) => t.amax == null || curAge == null || t.amax >= curAge);
    if (fits.length > 20) pool = fits;
    const fresh = pool.filter((t) => !usedKinds.has(t.kind));
    const t = pick(fresh.length ? fresh : pool);
    if (!t) continue;
    out.push(t);
    usedKinds.add(t.kind);
  }
  return out.map((t) => ({ id: t.id, p: 0, done: false }));
}

export function today(curAge = null) {
  const s = load();
  const k = dayKey();
  if (s.day !== k) {
    // الأيام المتتالية: إذا خلصت مهمة أمس، السلسلة تكمل
    s.streak = s.day === prevDay(k) && s.list?.some((x) => x.done) ? (s.streak || 0) + 1 : 0;
    s.day = k;
    s.list = draw(s, curAge);
    s.seen = [...(s.seen || []), ...s.list.map((x) => x.id)];
    s.swap = false;
    s.bonus = false;
    store(s);
  }
  // أول مرة بعد رحلة الفصول: نبدّل مهام اليوم القديمة إذا ما بديت فيها
  if (CTX.open && !s.v2) {
    s.v2 = true;
    if (!s.list?.some((x) => x.p > 0 || x.done)) { s.list = draw(s, curAge); s.seen = [...(s.seen || []), ...s.list.map((x) => x.id)]; }
    store(s);
  }
  return s;
}

export const streakDay = (s) => (s.streak || 0) + 1;
export const doubled = (s) => streakDay(s) % 7 === 0;

export function swapTask(i, curAge = null) {
  const s = today(curAge);
  if (s.swap || !s.list[i] || s.list[i].done) return s;
  const all = allTasks();
  const old = all.find((t) => t.id === s.list[i].id);
  const others = s.list.filter((_, j) => j !== i).map((x) => x.id);
  const seen = new Set(s.seen);
  const fits = all.filter((t) => t.tier === old.tier && !seen.has(t.id) && (t.amax == null || curAge == null || t.amax >= curAge) && (!CTX.open || ((t.kind === 'game' || t.kind === 'phase') && fitsCtx(t))));
  const t = pick(fits.length ? fits : all.filter((x) => x.tier === old.tier && !others.includes(x.id)));
  s.list[i] = { id: t.id, p: 0, done: false };
  s.seen.push(t.id);
  s.swap = true;
  store(s);
  return s;
}

export const taskById = (id) => allTasks().find((t) => t.id === id);

// ---------- التقدم: اللعبة ترسل إشارات، والمهام تتقدم ----------
// type: act | choice | person | year | end | heir | seed
export function track(type, L, d = {}) {
  let s;
  if (L && !L.lid) L.lid = Date.now().toString(36);
  try { s = today(L?.age); } catch { return []; }
  const won = [];
  const mult = doubled(s) ? 2 : 1;
  for (const x of s.list) {
    if (x.done) continue;
    const t = taskById(x.id);
    if (!t || t.kind !== type) continue;
    let ok = false;
    try { ok = !!t.m(d, L); } catch { ok = false; }
    if (!ok) continue;
    if (t.scope === 'life' && x.life !== L.lid) { x.life = L.lid; x.p = 0; }
    if (t.scope === 'year' && x.yr !== `${L.lid}:${L.age}`) { x.yr = `${L.lid}:${L.age}`; x.p = 0; x.g = []; }
    if (t.pair) { x.g ||= []; if (x.g.includes(d.id)) continue; x.g.push(d.id); x.p = x.g.length; } else x.p++;
    if (x.p >= t.n) {
      x.done = true;
      const g = GEMS[t.tier] * mult;
      addGems(g);
      won.push({ text: t.text, gems: g });
    }
  }
  if (!s.bonus && s.list.length && s.list.every((x) => x.done)) {
    s.bonus = true;
    const g = BONUS * mult;
    addGems(g);
    won.push({ text: '[خلصت|خلصتي] المهام الثلاث!', gems: g, bonus: true });
  }
  store(s);
  return won;
}

function addGems(g) {
  localStorage.setItem(GEMS_KEY, String((+(localStorage.getItem(GEMS_KEY) || 0)) + g));
}

export const taskCount = () => allTasks().length;
export const tx = (s, g) => gx(s, g || 'm');
