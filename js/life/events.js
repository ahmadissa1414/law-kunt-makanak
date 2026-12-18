// المواقف والبذور. النصوص فيها [مذكر|مؤنث] وتنحل في الواجهة.
// كل خيار له أثر على بُعدين على الأقل، والأرقام مخفية عن اللاعب.
import { fx, relTo, plant, later, note, pay, addDebt, stage, isKid, spouse, kids, alive, person, roleName, hunt, NAMES, debtTotal } from './engine.js';
import { defaultLook, SCARVES } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, SAR, pick, chance, rint, roundTo, clamp } from '../text.js';

const has = (L, k) => L.p.traits.includes(k);
const M = (L) => L.p.gender !== 'f';
const job = (L) => L.work.kind === 'job';
const grown = ['youth', 'adult', 'elder'];

function newKid(L, gender, name) {
  const look = defaultLook(gender, 0);
  look.skin = L.p.look.skin ?? 1;
  const k = { id: `k${Date.now().toString(36)}${rint(100, 999)}`, role: 'kid', gender, age: 0, alive: true, rel: 80, look, name };
  L.people.push(k);
  return k;
}

function newSpouse(L) {
  const g = M(L) ? 'f' : 'm';
  const age = clamp(L.age + (g === 'f' ? rint(-6, 0) : rint(0, 6)), 18, 90);
  const look = defaultLook(g, age);
  look.skin = clamp((L.p.look.skin ?? 1) + rint(-1, 1), 0, 3);
  if (g === 'f') look.scarf = rint(0, SCARVES.length - 1); else look.beard = rint(1, 2);
  const sp = { id: `s${Date.now().toString(36)}`, role: 'spouse', gender: g, age, alive: true, rel: 75, look, name: pick(NAMES[g]) };
  L.people.push(sp);
  return sp;
}

// ---------- المواقف ----------

export const EVENTS = {
  // ===== أحداث النظام =====
  school_end: {
    force: (L) => L.work.kind === 'school' && L.age >= 18,
    text: (L) => `🎓 خلصت الثانوية بنسبة ${ar(clamp(Math.round(55 + L.work.perf * 0.42), 60, 99))}٪! الكل يسألك: «وش ناوي[|ة] [تسوي|تسوين]؟»`,
    hint: (L) => ['law', 'أنا لو رجع فيني الزمن، كان دخلت الجامعة… أو ما دخلتها. ما أدري، بس لا تندم[|ين] مثلي.'],
    opts: () => [
      { t: 'أدخل الجامعة', go: (L) => { const maj = L.work.perf > 70 ? pick(['هندسة', 'علوم حاسب', 'طب']) : L.work.perf > 50 ? pick(['إدارة أعمال', 'محاسبة', 'تمريض']) : pick(['تاريخ', 'إدارة أعمال', 'تربية']); Object.assign(L.work, { kind: 'student', major: maj, years: 0, edu: 'hs' }); fx(L, { happy: 6, stress: 6 }); note(L, `دخلت الجامعة (${maj})`, 3); return `انقبلت في ${maj}! المكافأة الجامعية بتنزل كل شهر… ٩٩٠ ريال بالتمام.`; } },
      { t: 'دبلوم وأتوظف أسرع', go: (L) => { Object.assign(L.work, { kind: 'student', major: 'دبلوم تقني', years: 2, edu: 'hs' }); fx(L, { stress: 3 }); return 'سجلت دبلوم سنتين. أسرع، وسوق العمل يحب الشغل باليد.'; } },
      { t: 'أتوظف على طول', go: (L) => { L.work.kind = 'jobless'; L.work.edu = 'hs'; return hunt(L); } },
      { t: 'سنة راحة أفكر فيها', go: (L) => { Object.assign(L.work, { kind: 'gap', years: 0, edu: 'hs' }); fx(L, { happy: 8, stress: -10 }); plant(L, 'gap_year', [3, 8], 0.8, 'سنة الراحة بعد الثانوية'); return 'سنة كاملة بدون منبه. أمك تسأل كل يوم: «وبعدين؟»'; } },
    ],
  },
  gap_end: {
    force: (L) => L.work.kind === 'gap' && L.work.years >= 1,
    text: () => 'خلصت سنة الراحة، وأبوك صار يحط إعلانات الوظايف جنب صحنك كل فطور.',
    opts: () => [
      { t: 'أدخل الجامعة متأخر سنة', go: (L) => { Object.assign(L.work, { kind: 'student', major: pick(['إدارة أعمال', 'علوم حاسب', 'محاسبة']), years: 0 }); return `دخلت ${L.work.major}، وأكبر واحد في الدفعة بسنة… محد لاحظ.`; } },
      { t: 'أدور وظيفة', go: (L) => { L.work.kind = 'jobless'; return hunt(L); } },
    ],
  },
  uni_end: {
    force: (L) => L.work.kind === 'student' && L.work.years >= (L.work.major === 'دبلوم تقني' ? 2 : 4),
    text: (L) => `🎓 تخرجت من ${L.work.major}! أمك وزعت حلا على العمارة كلها. الحين وش الخطوة الجاية؟`,
    hint: (L) => ['qurshain', 'الوظيفة الثابتة نعمة يا [ولدي|بنتي]، المشاريع للي عندهم ظهر.'],
    opts: () => [
      { t: 'أدور وظيفة في مدينتي', go: (L) => { L.work.edu = L.work.major === 'دبلوم تقني' ? 'hs' : 'degree'; L.work.kind = 'jobless'; return hunt(L); } },
      { t: 'أكمل ماجستير', if: (L) => L.work.perf > 55 && L.work.major !== 'دبلوم تقني', go: (L) => { Object.assign(L.work, { kind: 'student', years: 2, major: `ماجستير ${L.work.major}`, edu: 'degree' }); fx(L, { stress: 6, perf: 6 }); L.flags.master = true; return 'سجلت ماجستير. سنتين زيادة من القهوة والبحوث.'; } },
      { t: 'أفتح مشروعي الصغير', go: (L) => { L.work.edu = 'degree'; const loan = pay(L, 30000, 'قرض مشروع'); Object.assign(L.work, { kind: 'biz', title: pick(['كشك قهوة مختصة', 'متجر هدايا أونلاين', 'استوديو تصوير']), salary: rint(3, 8) * 1000, years: 0, perf: 55 }); fx(L, { stress: 12, happy: 6 }); note(L, 'فتحت مشروعي بعد التخرج', 2); return `فتحت ${L.work.title}${loan ? ' بقرض' : ''}. الحين انت المدير والموظف والمحاسب.`; } },
    ],
  },
  promotion: {
    w: 6, cool: 3, st: grown,
    if: (L) => job(L) && L.work.years >= 3 && L.work.perf > 62 && L.age < 60 && L.work.salary < 38000,
    text: (L) => `مديرك ناداك لمكتبه وسكّر الباب… «شغلك عاجبنا، ونبي نرقيك. راتبك الحين ${SAR(L.work.salary)}.»`,
    hint: () => ['areef', 'اطلب الضعف! أنا لو مكانك ما أطلع من المكتب إلا ومعي سيارة الشركة.'],
    opts: () => [
      { t: 'أقبل الترقية وأشكره', go: (L) => { L.work.salary = roundTo(L.work.salary * 1.15, 250); L.work.years = 0; fx(L, { happy: 8, stress: 8, rep: 4 }); note(L, 'قبلت الترقية', 4); return `مبروك! راتبك صار ${SAR(L.work.salary)}، ومعه إيميلات أكثر بالليل.`; } },
      { t: 'أفاوض على راتب أعلى', go: (L) => { if (chance(0.35 + (L.st.rep - 50) / 120 + (L.work.perf - 60) / 150)) { L.work.salary = roundTo(L.work.salary * 1.25, 250); L.work.years = 0; fx(L, { happy: 10, stress: 8, rep: 5 }); L.flags.negotiator = true; return `ابتسم وقال «ما عليه، تستاهل». راتبك صار ${SAR(L.work.salary)}! صرت معروف[|ة] بالمفاوض[|ة] القوي[|ة].`; } fx(L, { rep: -6, happy: -6 }); L.flags.greedy = true; return 'المدير برد وقال: «نشوف السنة الجاية». والترقية راحت لزميلك.'; } },
      { t: 'أعتذر، مرتاح كذا', go: (L) => { fx(L, { stress: -6, happy: 2 }); plant(L, 'missed_promo', [3, 6], 0.6, 'رفضت الترقية'); return 'رجعت لمكتبك وكملت كوب القهوة على راحتك.'; } },
    ],
  },
  fired: {
    w: 8, cool: 3, st: grown,
    if: (L) => job(L) && L.work.perf < 38,
    text: () => 'مديرك أرسل لك: «نبي نتكلم بعد الدوام». وما حط وجه مبتسم.',
    hint: () => ['maqult', 'كل يوم تتأخر الصبح كان يتسجل… ما قلت لك؟'],
    opts: () => [
      { t: 'أعتذر وأوعده أتحسن', go: (L) => { if (chance(0.5 + (L.st.rep - 50) / 100)) { fx(L, { perf: 18, stress: 8 }); return 'عطاك فرصة أخيرة. الحين كل الأعين عليك.'; } L.work.kind = 'jobless'; fx(L, { happy: -12, stress: 15, rep: -5 }); note(L, 'انفصلت من شغلي', -5); return 'ما نفع الاعتذار. رجعت البيت بكرتون فيه كوبك ونبتة صغيرة.'; } },
      { t: 'أقدم استقالتي بكرامة', go: (L) => { L.work.kind = 'jobless'; fx(L, { happy: -6, stress: 8, rep: 2 }); note(L, 'استقلت قبل ما يفصلوني', -2); return 'طلعت ورأسك مرفوع… والحساب البنكي منخفض.'; } },
    ],
  },
  retire: {
    force: (L) => job(L) && L.age >= 60,
    text: (L) => `وصلت الستين! الشركة سوت لك حفلة وكيكة مكتوب عليها اسمك غلط. التقاعد بيكون تقريباً ${SAR(roundTo(L.work.salary * 0.65, 100))} بالشهر.`,
    opts: () => [
      { t: 'أتقاعد وأرتاح', go: (L) => { Object.assign(L.work, { kind: 'retired', salary: roundTo(L.work.salary * 0.65, 100) }); fx(L, { stress: -20, happy: 6 }); return 'أول يوم تقاعد صحيت الساعة ٦ من العادة… وما عرفت وش تسوي.'; } },
      { t: 'أكمل كم سنة كمستشار', go: (L) => { L.work.salary = roundTo(L.work.salary * 0.8, 250); L.work.title = `مستشار[|ة]`; L.work.years = 0; fx(L, { stress: 4, rep: 4 }); L.flags.consultant = L.age + 4; return 'صرت مستشار[|ة]: تحضر الاجتماعات وتقول «في وقتنا كنا…».'; } },
    ],
  },
  consultant_end: {
    force: (L) => L.flags.consultant && L.age >= L.flags.consultant && job(L),
    text: () => 'خلصت فترة الاستشارة. الشباب في الشركة صاروا يسألونك عن الطابعة بس.',
    opts: () => [{ t: 'أتقاعد خلاص', go: (L) => { Object.assign(L.work, { kind: 'retired', salary: roundTo(L.work.salary * 0.7, 100) }); fx(L, { stress: -15, happy: 5 }); return 'تقاعدت رسمياً. الحين الوقت كله لك.'; } }],
  },
  death: {
    text: (L, d) => {
      if (d.kind === 'narr') { const n = NARRATORS[d.key]; return `💐 ${n.name} انتقل[|ت] إلى رحمة الله. البيت ما عاد مثل قبل، وكلامه[|ا] باقي في بالك.`; }
      const x = person(L, d.id);
      return `💐 ${roleName(x)} ${x.name} انتقل${x.gender === 'f' ? 'ت' : ''} إلى رحمة الله وهو${x.gender === 'f' ? 'ي' : ''} في ${ar(x.age)} سنة.`;
    },
    opts: () => [{ t: 'الله يرحمه ويغفر له', go: (L, d) => { const close = d.kind === 'narr' ? L.narr[d.key].rel : person(L, d.id).rel; fx(L, { happy: -Math.round(6 + close / 8), stress: 6 }); if (d.kind === 'person' && ['father', 'mother'].includes(person(L, d.id).role) && L.age >= 18) { const inh = roundTo(rint(20, 150) * 1000 * ({ rich: 2.5, mid: 0.8, poor: 0.15 }[L.p.background]), 1000); L.cash += inh; later(L, `وصلك نصيبك من الورث: ${SAR(inh)}.`); } return 'العايلة اجتمعت، والقلوب قربت من بعض. الحياة تكمل.'; } }],
  },
  sick: {
    w: 10, cool: 2, st: grown,
    if: (L) => L.st.health < 38,
    text: () => 'صار لك أسبوع [تحس|تحسين] بدوخة وتعب، وكل ما قمت من الكنب [تقول|تقولين] «يا الله».',
    hint: () => ['wasfa', 'حلبة وزنجبيل وعسل، وغطِّ رجولك… لا لا، روح المستشفى الحين، أنا جادة.'],
    opts: () => [
      { t: 'أروح المستشفى وأتعالج', go: (L) => { pay(L, 2500); fx(L, { health: 16, stress: -4 }); note(L, 'ما أجلت علاجي', 3); return 'التحاليل والعلاج كلفت ٢٬٥٠٠ ريال، بس رجعت تمشي بدون «يا الله».'; } },
      { t: 'أجرب وصفات عمتي', go: (L) => { fx(L, { health: chance(0.4) ? 5 : -3, rel: { wasfa: 10 } }); return 'شربت خلطة لونها أخضر غامق. عمتك انبسطت، وجسمك… محتار.'; } },
      { t: 'أتجاهل، بتروح لحالها', go: (L) => { fx(L, { health: -6 }); plant(L, 'ignored_sick', [1, 3], 0.7, 'تجاهلت التعب'); note(L, 'تجاهلت تعبي', -4); return 'كملت حياتك عادي… والتعب كمّل معك.'; } },
    ],
  },
  marriage: {
    w: 7, cool: 3, st: ['youth', 'adult'],
    if: (L) => !spouse(L) && L.age >= 22 && L.age <= 42 && !L.flags.noMarry,
    text: (L) => (M(L) ? 'خالتك أم العلوم اتصلت: «لقيت لك بنت حلال، أهلها طيبين، وتشتغل، وتعرف تسوي كبسة». المهر والعرس بيكلفون تقريباً ٨٠ ألف.' : 'خالتك أم العلوم اتصلت: «فيه واحد متقدم لك، موظف وأهله طيبين، وأمه تعرف أمك من أيام المدرسة».'),
    hint: () => ['oloom', 'أنا أعرف عن أهلهم كل شيء، حتى وش تعشوا أمس. توكل[|ي] على الله!'],
    opts: (L) => [
      { t: 'توكلنا على الله', go: (L) => { const sp = newSpouse(L); const loan = M(L) ? pay(L, 80000, 'قرض زواج') : (L.cash -= Math.min(L.cash, 15000), false); fx(L, { happy: 16, stress: 6, rep: 4, rel: { oloom: 12 } }); if (L.house === 'family') L.house = 'rent'; note(L, `تزوجت ${sp.name}`, 7); return `ألف مبروك! تزوجت ${sp.name}${loan ? '، والعرس صار عليه قرض' : ''}. القاعة كانت مليانة، ونص الحضور ما تعرفهم.`; } },
      { t: 'عرس بسيط بدون تكاليف', go: (L) => { const sp = newSpouse(L); if (M(L)) pay(L, 30000, 'قرض زواج'); fx(L, { happy: 14, rep: -2, rel: { oloom: 5, trend: -8 } }); if (L.house === 'family') L.house = 'rent'; L.flags.simpleWedding = true; note(L, `تزوجت ${sp.name} بعرس بسيط`, 8); return `تزوجت ${sp.name} بعرس صغير في البيت. بنت عمك أم ترند زعلت لأن ما فيه شي يتصور.`; } },
      { t: 'مو الحين، باقي بدري', go: (L) => { fx(L, { rel: { oloom: -8 }, happy: -1 }); if (L.age > 34) L.flags.noMarry = chance(0.3); return 'خالتك سكرت الخط وهي تقول: «براحتك… بس العمر يمشي».'; } },
    ],
  },
  baby: {
    w: 8, cool: 1, st: ['youth', 'adult'],
    if: (L) => spouse(L) && L.age < 47 && kids(L).length < 6,
    text: () => '👶 جاكم مولود جديد! المستشفى يبي اسم للشهادة… والكل عنده رأي.',
    opts: () => {
      const g = chance(0.5) ? 'm' : 'f';
      const names = [...NAMES[g]].sort(() => Math.random() - 0.5).slice(0, 3);
      return names.map((n) => ({ t: n, go: (L) => { newKid(L, g, n); fx(L, { happy: 12, stress: 8, cash: -5000 }); return `${n} نوّر البيت! وانتهى عصر النوم الطويل.`.replace('نوّر', g === 'f' ? 'نوّرت' : 'نوّر'); } }));
    },
  },
  job_offer_city: {
    w: 5, once: true, st: ['youth', 'adult'],
    if: (L) => job(L) && L.work.salary >= 4000 && L.age < 50,
    text: (L) => { const city = L.city.name === 'جدة' ? 'الرياض' : 'جدة'; L.flags.offerCity = city; return `جاك عرض شغل في ${city} براتب ${SAR(roundTo(L.work.salary * 1.65, 250))}، وانت الحين ${SAR(L.work.salary)}. الانتقال بيكلفك تقريباً ٥٬٠٠٠ ريال. أهلك و[ربعك|صديقاتك] كلهم هنا.`; },
    hint: () => pick([['law', 'أنا رفضت عرض مثله قبل ٢٠ سنة… وللحين أحلم فيه.'], ['qurshain', 'الغربة تاكل الزيادة يا [ولدي|بنتي]، احسبها زين.']]),
    opts: () => [
      { t: 'أقبل وأنتقل', go: (L) => { const c = L.flags.offerCity; L.work.salary = roundTo(L.work.salary * 1.65, 250); L.work.years = 0; pay(L, 5000); L.city = { ...L.city, name: c, cost: 1.2, jobs: 5 }; if (L.house === 'family') L.house = 'rent'; relTo(L, 'family', -10); relTo(L, 'friend', -15); fx(L, { happy: -6, stress: 8 }); later(L, 'الغربة أول سنة صعبة، والإيجار الجديد أكل جزء من الزيادة.'); plant(L, 'moved_away', [3, 8], 0.6, `انتقلت لـ${c}`); note(L, `انتقلت لـ${c} عشان الشغل`, 3); return `شديت الرحال لـ${c}. الشقة صغيرة، بس الراتب كبير.`; } },
      { t: 'أرفض وأبقى', go: (L) => { relTo(L, 'family', 6); fx(L, { happy: 3, stress: -3 }); plant(L, 'stayed_home', [3, 9], 0.6, 'رفضت عرض المدينة الثانية'); return 'بقيت جنب أهلك. أمك ما قالت شي، بس سوت لك أكلتك المفضلة.'; } },
      { t: 'أفاوض على العرض', go: (L) => { const r = (L.st.rep - 50) / 100 + (L.work.perf - 55) / 120; if (chance(0.3 + r)) { L.work.salary = roundTo(L.work.salary * 1.25, 250); L.work.years = 0; fx(L, { happy: 10, rep: 6 }); L.flags.negotiator = true; return `مديرك الحالي سمع بالعرض ورفع راتبك لـ${SAR(L.work.salary)} عشان تبقى! أفضل الحلين.`; } if (chance(0.5)) { fx(L, { happy: -5, rep: -4 }); L.flags.greedy = true; return 'الشركة الثانية سحبت العرض. وكلمة «طماع» وصلت لمكتبك بطريقة ما.'; } fx(L, { happy: 4 }); return 'رفعوا العرض شوي، بس قررت تبقى. على الأقل عرفت قيمتك.'; } },
      { t: 'أرفض وأفتح مشروعي', go: (L) => { const loan = pay(L, 40000, 'قرض مشروع'); Object.assign(L.work, { kind: 'biz', title: pick(['محل قهوة', 'مغسلة سيارات', 'متجر عطور', 'مطعم برجر']), salary: rint(5, 12) * 1000, years: 0 }); fx(L, { stress: 15, happy: 5 }); plant(L, 'biz_outcome', [2, 5], 0.9, 'فتحت مشروعك بدل الوظيفة'); note(L, 'تركت الوظيفة وفتحت مشروعي', 2); return `قدمت استقالتك وفتحت ${L.work.title}${loan ? ' بقرض' : ''}. جدك أبو قرشين ما رد على اتصالك.`; } },
    ],
  },

  // ===== الطفولة =====
  kid_bully: {
    w: 5, once: true, st: ['child'],
    text: () => 'ولد في الفصل كل يوم ياخذ سندويشتك وقت الفسحة، ويقول: «هذي ضريبة الطابور».',
    opts: () => [
      { t: 'أقول للأستاذ', go: (L) => { fx(L, { rep: 4, happy: 4 }); return 'الأستاذ وقفه في الطابور، والسندويشة رجعت لك… مقضومة.'; } },
      { t: 'أواجهه بنفسي', go: (L) => { if (chance(has(L, 'angry') ? 0.6 : 0.4)) { fx(L, { happy: 8, rep: 6 }); return 'وقفت قدامه وقلت «لا». انصدم ومشى، وصرت بطل الفصل.'; } fx(L, { happy: -5, rep: -3 }); return 'تهاوشتوا وانطلبتوا الاثنين للمدير. أمك جات المدرسة بالعباية والنظرة.'; } },
      { t: 'أعطيه نص سندويشتي', go: (L) => { fx(L, { happy: 2 }); plant(L, 'bully_friend', [8, 16], 0.7, 'لما عطيت الولد نص سندويشتك'); note(L, 'شاركت أكلي مع اللي يتنمر علي', 3); return 'انصدم، وقال «شكراً» بصوت واطي. من بكرة صار يوقف معك بالطابور.'; } },
    ],
  },
  kid_money: {
    w: 5, once: true, st: ['child'],
    text: () => 'لقيت ٥٠ ريال في ساحة المدرسة، ومحد شافك.',
    hint: () => ['jadda', 'كان زمان الخمسين تشتري بقالة كاملة… بس اللي مو لك مو لك يا [ولدي|بنتي].'],
    opts: () => [
      { t: 'أسلمها للإدارة', go: (L) => { fx(L, { rep: 8, happy: 3, rel: { jadda: 6 } }); plant(L, 'honest_kid', [6, 14], 0.6, 'لما سلمت الخمسين للإدارة'); L.goodPlanted = (L.goodPlanted || 0) + 1; note(L, 'سلمت الفلوس اللي لقيتها', 5); return 'المدير قرأ اسمك في الإذاعة: «طالب أمين». أبوك صوّر الشهادة.'; } },
      { t: 'أشتري حلاو للفصل كله', go: (L) => { fx(L, { happy: 8, rep: 3, rel: { friend: 10 } }); return 'صرت أحب واحد في الفصل لمدة يومين كاملة.'; } },
      { t: 'أحطها في حصالتي', go: (L) => { fx(L, { cash: 50, happy: 2, rel: { qurshain: 5 } }); return 'الحصالة صارت أثقل… وضميرك شوي.'; } },
    ],
  },
  kid_gift: {
    w: 5, once: true, st: ['child'],
    text: () => 'أبوك نجح في شغله وقال: «اختر هدية: آيباد ولا دراجة؟»',
    opts: () => [
      { t: 'آيباد!', go: (L) => { fx(L, { happy: 10, health: -3 }); if (L.habit.key === 'phone') L.habit.power += 12; return 'آيباد جديد! أول أسبوع ما شافك أحد إلا وقت الأكل.'; } },
      { t: 'دراجة!', go: (L) => { fx(L, { happy: 9, health: 6 }); return 'صرت ملك[|ة] الحارة، والركب صار فيها خرايط جديدة.'; } },
      { t: 'أبي قيمتها فلوس', go: (L) => { fx(L, { cash: 900, rel: { qurshain: 10 } }); return 'أبوك ضحك وعطاك الفلوس. جدك أبو قرشين قال: «هذا [ولدي|بنتي] الصدق».'; } },
    ],
  },
  kid_play: {
    w: 5, once: true, st: ['child'],
    text: () => 'المدرسة بتسوي مسرحية آخر السنة، والأستاذ يسألك وش الدور اللي [تبيه|تبينه].',
    opts: () => [
      { t: 'دور البطل', go: (L) => { fx(L, { rep: 6, stress: 4, happy: 5 }); return 'نسيت جملتين، بس صفقوا لك أكثر واحد. أمك صورت المسرحية كاملة بالطول.'; } },
      { t: 'شجرة في الخلفية', go: (L) => { fx(L, { happy: 3, stress: -2 }); return 'كنت أفضل شجرة شافتها المدرسة. ثابت[|ة] وما تحركت.'; } },
      { t: 'أكتب المسرحية بنفسي', go: (L) => { fx(L, { perf: 8, rep: 4 }); plant(L, 'writer', [8, 18], 0.5, 'لما كتبت مسرحية المدرسة'); return 'كتبت قصة عن قطو يصير وزير. الأستاذ قال «إبداع» وهو يحاول ما يضحك.'; } },
    ],
  },

  // ===== المراهقة =====
  teen_cheat: {
    w: 5, once: true, st: ['teen'],
    text: () => 'قبل الاختبار بليلة، انتشرت «الأجوبة» في قروب الفصل.',
    hint: () => ['maqult', 'اللي ينقل اليوم، ينكشف بكرة… أو بعد بكرة. بس ينكشف.'],
    opts: () => [
      { t: 'أنقلها، الكل بينقل', go: (L) => { fx(L, { perf: 6, stress: -4 }); plant(L, 'cheat_caught', [1, 4], 0.45, 'لما نقلت أجوبة الاختبار'); note(L, 'نقلت أجوبة الاختبار', -4); return 'جبت الدرجة الكاملة. بس صرت [تخاف|تخافين] كل ما ناداك المرشد.'; } },
      { t: 'أذاكر بنفسي', go: (L) => { fx(L, { perf: 4, stress: 5, rep: 2 }); return 'سهرت وذاكرت. الأجوبة طلعت غلط أصلاً، وانت نجحت.'; } },
      { t: 'أبلّغ المعلم', go: (L) => { fx(L, { rep: 6, rel: { friend: -15 } }); note(L, 'بلغت عن تسريب الأجوبة', 2); return 'الاختبار تغير، والقروب كله زعلان منك. المعلم يبتسم لك كل يوم.'; } },
    ],
  },
  teen_summer: {
    w: 6, cool: 2, st: ['teen'],
    text: () => 'جت الإجازة الصيفية، ثلاث شهور كاملة قدامك.',
    hint: () => ['law', 'لو تعلمت شي في صيفك… أنا ضيعت عشرين صيف على النوم.'],
    opts: () => [
      { t: 'دورة برمجة', go: (L) => { fx(L, { perf: 8, happy: -2, cash: -600 }); plant(L, 'coding', [4, 10], 0.65, 'دورة البرمجة الصيفية'); return 'سويت أول تطبيق: زر يقول «السلام عليكم». أبوك فخور ما فهم شي.'; } },
      { t: 'شغل صيفي', go: (L) => { const e = rint(15, 30) * 100; fx(L, { cash: e, rep: 4, stress: 3 }); return `اشتغلت في محل وجمعت ${SAR(e)}. أول فلوس من عرق جبينك!`; } },
      { t: 'نوم وسناب', go: (L) => { fx(L, { happy: 8, perf: -3 }); if (L.habit.key === 'phone') L.habit.power += 8; return 'نمت للعصر كل يوم، وتابعت ٤٠٠ ستوري باليوم. صيف أسطوري… وما صار فيه شي.'; } },
    ],
  },
  teen_viral: {
    w: 4, once: true, st: ['teen', 'youth'],
    text: () => 'مقطع لك وانت [تطيح|تطيحين] في نافورة المول انتشر، وصار فيه ٢ مليون مشاهدة!',
    hint: () => ['trend', 'هذي فرصتك! الترند ما يجي مرتين، سوِّ حساب الحين!'],
    opts: () => [
      { t: 'أستغل الشهرة وأسوي حساب', go: (L) => { fx(L, { rep: 8, happy: 6, rel: { trend: 15 } }); plant(L, 'influencer', [2, 6], 0.8, 'لما سويت حساب بعد مقطع النافورة'); return 'سويت حساب «[بطل|بطلة] النافورة». ٥٠ ألف متابع في أسبوع!'; } },
      { t: 'أطلب يحذفونه', go: (L) => { fx(L, { happy: -2, rep: 2 }); return 'المقطع انحذف… بعد ما حفظه نص الكوكب.'; } },
      { t: 'أضحك معهم وأمشي', go: (L) => { fx(L, { happy: 5, rep: 4 }); return 'علقت «النافورة كانت تستاهل». الناس حبوا روحك الرياضية.'; } },
    ],
  },
  teen_skip: {
    w: 5, once: true, st: ['teen'],
    text: (L) => { const f = alive(L, 'friend')[0]; return `${f ? f.name : '[صديقك|صديقتك]'} يقول: «خلنا نطوف المدرسة اليوم ونروح المول، محد بيدري».`; },
    opts: () => [
      { t: 'أروح معه', go: (L) => { fx(L, { happy: 6, perf: -4, rel: { friend: 10 } }); if (chance(0.5)) { fx(L, { rel: { father: -12, mother: -8 }, rep: -4 }); return 'المدرسة اتصلت على أبوك وانت في المول. الطريق للبيت كان أطول طريق في حياتك.'; } return 'يوم أسطوري في المول، ومحد درى… للحين.'; } },
      { t: 'أرفض وأروح المدرسة', go: (L) => { fx(L, { perf: 3, rel: { friend: -6 } }); return 'رحت المدرسة، وصار اختبار مفاجئ. الحمد لله إنك رحت.'; } },
      { t: 'أقنعه نروح المدرسة', go: (L) => { if (chance(0.5)) { fx(L, { rel: { friend: 8 }, rep: 3 }); return 'اقتنع، وبعدها بسنين قال لك: «أنقذتني ذاك اليوم».'; } fx(L, { rel: { friend: -4 } }); return 'قال «انت ممل[|ة]» وراح لحاله.'; } },
    ],
  },

  // ===== الشباب =====
  loan_friend: {
    w: 5, cool: 6, st: ['youth', 'adult'],
    if: (L) => L.cash > 6000,
    text: (L) => { const f = alive(L, 'friend')[0]; return `${f ? f.name : '[صديقك|صديقتك]'} يبي يتسلف منك ٥٬٠٠٠ ريال: «أرجعها لك أول ما ينزل الراتب، وعد!»`; },
    hint: () => ['qurshain', 'السلف تلف، والرد خلف. أنا ما أسلف حتى نفسي.'],
    opts: () => [
      { t: 'أسلفه', go: (L) => { fx(L, { cash: -5000, rel: { friend: 12 } }); plant(L, 'friend_repays', [3, 9], 0.85, 'لما سلفت صديقك ٥ آلاف'); L.goodPlanted = (L.goodPlanted || 0) + 1; return 'حولت له المبلغ، وأرسل لك «الله يجزاك خير» مع ٣ وجوه تبكي.'; } },
      { t: 'أعتذر بلطف', go: (L) => { fx(L, { rel: { friend: -10, qurshain: 6 } }); return 'قال «ولا يهمك» بنبرة يهمه.'; } },
      { t: 'أعطيه ٢٬٥٠٠ هدية بدون رد', go: (L) => { fx(L, { cash: -2500, rel: { friend: 18 }, happy: 4 }); L.goodPlanted = (L.goodPlanted || 0) + 1; plant(L, 'gift_friend', [4, 12], 0.7, 'لما عطيت صديقك فلوس بدون رد'); return 'رفض أول، وبعدين أخذها وعيونه تلمع.'; } },
    ],
  },
  car_choice: {
    w: 5, once: true, st: ['youth'],
    if: (L) => L.age >= 19 && ['job', 'biz', 'student'].includes(L.work.kind),
    text: () => 'جاء وقت السيارة! المعارض مليانة عروض، وأبوك يقول: «لا تغرك الأقساط».',
    hint: () => ['trend', 'خذ[|ي] الجديدة! وش بيقولون الناس إذا طلعت بسيارة موديل قديم؟'],
    opts: () => [
      { t: 'جديدة بالأقساط', go: (L) => { addDebt(L, 'قرض سيارة', 95000); fx(L, { happy: 10, rep: has(L, 'showoff') ? 8 : 4, rel: { trend: 8 }, stress: 4 }); note(L, 'سيارة جديدة بالأقساط', -2); return 'ريحة السيارة الجديدة! والقسط معك خمس سنين.'; } },
      { t: 'مستعملة نظيفة كاش', go: (L) => { const loan = pay(L, 32000); fx(L, { happy: 5, rel: { qurshain: 8 } }); plant(L, 'used_car', [1, 4], 0.5, 'السيارة المستعملة'); note(L, 'سيارة مستعملة بدل الأقساط', 3); return `اشتريت مستعملة نظيفة${loan ? ' (وكملت الباقي بقرض)' : ''}. المكيف يشتغل بس إذا ضربته.`; } },
      { t: 'أكمل على التوصيل والمشي', go: (L) => { fx(L, { cash: 2000, health: 3, happy: -3 }); return 'وفرت فلوس، وصرت تعرف كل سواقين التطبيقات بالاسم.'; } },
    ],
  },
  crypto: {
    w: 4, once: true, st: ['youth', 'adult'],
    if: (L) => L.cash > 12000,
    text: () => 'أبو عرّيف في الديوانية: «فيه عملة رقمية جديدة اسمها تمرة كوين، بتطير للقمر! أنا حاط فيها نص راتبي».',
    hint: () => ['areef', 'ثق فيني، أنا توقعت الأسهم قبل ٢٠٠٦… بالعكس، بس توقعتها.'],
    opts: () => [
      { t: 'أحط ١٠ آلاف', go: (L) => { L.cash -= 10000; plant(L, 'crypto', [1, 3], 1, 'تمرة كوين', { amt: 10000 }); fx(L, { stress: 6, rel: { areef: 10 } }); return 'اشتريت «تمرة كوين». تشيك السعر كل ساعة، حتى وانت [تصلي|تصلين] التراويح تفكر فيه.'; } },
      { t: 'أحط ألف بس أجرب', go: (L) => { L.cash -= 1000; plant(L, 'crypto', [1, 3], 1, 'تمرة كوين', { amt: 1000 }); return 'حطيت ألف ريال «للتجربة». أبو عرّيف قال: «جبان[|ة] بس ماشي».'; } },
      { t: 'لا شكراً', go: (L) => { fx(L, { rel: { areef: -6, qurshain: 6 } }); plant(L, 'crypto_skip', [1, 3], 1, 'تمرة كوين'); return 'أبو عرّيف هز راسه: «بتندم».'; } },
    ],
  },
  side_hustle: {
    w: 4, once: true, st: ['youth', 'adult'],
    if: (L) => job(L),
    text: () => 'جتك فكرة: متجر أونلاين يبيع بخور ومعمول بتغليف فخم. رأس المال تقريباً ٨٬٠٠٠ ريال.',
    hint: () => ['areef', 'فكرة مليون! بس غيّر الاسم لشي إنجليزي، الناس تحب كذا.'],
    opts: () => [
      { t: 'أفتحه جنب وظيفتي', go: (L) => { pay(L, 8000); fx(L, { stress: 10, happy: 4 }); plant(L, 'side_store', [1, 3], 1, 'متجر البخور والمعمول'); return 'سويت الحساب وصورت المنتجات على الطاولة. أول طلب جاك من… أمك.'; } },
      { t: 'أشتغل فريلانس بدال', go: (L) => { const e = rint(6, 15) * 1000; fx(L, { cash: e, stress: 8, perf: 3 }); return `اشتغلت مشاريع بالليل وطلعت ${SAR(e)} زيادة. بس النوم صار ترف.`; } },
      { t: 'ما عندي وقت', go: (L) => { plant(L, 'missed_store', [3, 7], 0.5, 'فكرة متجر البخور'); return 'خليت الفكرة في الملاحظات، جنب ١٢ فكرة ثانية.'; } },
    ],
  },
  gym_sub: {
    w: 4, cool: 4, st: grown,
    text: () => 'عرض في النادي: اشتراك سنة كاملة بـ٢٬٤٠٠ ريال بدل ٤٬٠٠٠. «العرض ينتهي الليلة!»',
    opts: () => [
      { t: 'أشترك سنة', go: (L) => { L.cash -= 2400; if (has(L, 'lazy') || L.habit.key === 'procrast' ? chance(0.7) : chance(0.3)) { later(L, 'رحت النادي ٤ مرات طول السنة. الاشتراك صار أغلى كوب ماء شربته.'); fx(L, { happy: -2 }); } else { fx(L, { health: 9, happy: 5, stress: -6 }); later(L, 'التزمت بالنادي! حتى الموظف هناك صار يسلم عليك بالاسم.'); } return 'دفعت وطلعت ومعك بطاقة النادي وثقة عالية.'; } },
      { t: 'أمشي بالحي ببلاش', go: (L) => { fx(L, { health: 5, stress: -3 }); return 'المشي بعد المغرب صار روتين، ومعه سوالف الجيران.'; } },
      { t: 'أبدأ بكرة', go: (L) => { fx(L, { health: -1 }); return 'بكرة… إن شاء الله.'; } },
    ],
  },
  wedding_invite: {
    w: 4, once: true, st: ['youth', 'adult'],
    text: () => 'عرس ولد خالك بنفس أسبوع سفرتك اللي حاجزها من ثلاث شهور.',
    hint: () => ['oloom', 'الكل بيلاحظ مين غاب. أنا شخصياً بسجل الأسماء.'],
    opts: () => [
      { t: 'ألغي السفرة وأروح العرس', go: (L) => { fx(L, { cash: -1500, happy: -3, rep: 5, rel: { family: 6, oloom: 8 } }); L.flags.cousinFriend = true; return 'رحت العرس ورقصت العرضة. خسرت رسوم الإلغاء، وكسبت قلوب العايلة.'; } },
      { t: 'أعتذر وأسافر', go: (L) => { fx(L, { happy: 10, stress: -8, rel: { oloom: -10 } }); L.trips++; plant(L, 'skip_wedding', [6, 12], 0.8, 'لما غبت عن عرس ولد خالك'); return 'سفرة حلوة… بس قروب العايلة كان فيه صورة للعرس ومكانك فاضي.'; } },
      { t: 'أروح العرس وأسافر بعده', go: (L) => { fx(L, { cash: -2500, rep: 3, rel: { oloom: 5 }, stress: 4 }); return 'رحت العرس ساعة، وطلعت للمطار بالثوب. الطيارة تأخرت أصلاً.'; } },
    ],
  },
  cv_lie: {
    w: 4, once: true, st: ['youth', 'adult'],
    if: (L) => ['jobless', 'job'].includes(L.work.kind),
    text: () => 'تكتب سيرتك الذاتية للتقديم على وظيفة حلوة، وفيها خانة: «اللغات».',
    hint: () => ['areef', 'اكتب[|ي] صيني! محد بيختبرك، صدقني.'],
    opts: () => [
      { t: 'أكتب: أجيد الصينية', go: (L) => { L.flags.cvLie = true; fx(L, { rep: 2 }); plant(L, 'cv_lie', [2, 6], 0.75, 'لما كتبت إنك تجيد الصينية'); note(L, 'كذبت في السيرة الذاتية', -5); return 'السيرة صارت تلمع. وانت ما تعرف إلا «ني هاو».'; } },
      { t: 'أكتب الحقيقة', go: (L) => { fx(L, { rep: 3 }); return 'كتبت «عربي وإنجليزي متوسط». صادق[|ة] ومرتاح[|ة].'; } },
      { t: 'أتعلم لغة فعلاً أول', go: (L) => { fx(L, { perf: 6, cash: -1500, stress: 4 }); L.flags.courses = (L.flags.courses || 0) + 1; return 'سجلت دورة إنجليزي. الحين [تقدر|تقدرين] تطلب قهوة بثقة.'; } },
    ],
  },
  helped_old_man: {
    w: 4, once: true, st: grown,
    text: () => 'في السوبرماركت، شايب يحاول يشيل كيس رز ٢٠ كيلو للسيارة، وانت مستعجل[|ة] على موعد.',
    opts: () => [
      { t: 'أساعده يوصله للسيارة', go: (L) => { fx(L, { rep: 3, happy: 4, stress: 2 }); plant(L, 'old_man_boss', [3, 12], 0.7, 'لما ساعدت الشايب في السوبرماركت'); L.goodPlanted = (L.goodPlanted || 0) + 1; return 'وصلت الرز وتأخرت ١٠ دقايق. دعا لك دعوة طويلة.'; } },
      { t: 'أنادي له عامل المحل', go: (L) => { fx(L, { rep: 1 }); return 'ناديت العامل ومشيت. وصلت موعدك في الوقت.'; } },
      { t: 'أمشي، مستعجل[|ة]', go: (L) => { fx(L, { happy: -2 }); return 'مشيت، بس صورته وهو يسحب الكيس بقت في بالك طول اليوم.'; } },
    ],
  },

  // ===== الكبار =====
  kid_phone: {
    w: 5, once: true, st: ['adult', 'elder'],
    if: (L) => kids(L).some((k) => k.age >= 10 && k.age <= 16),
    text: (L) => { const k = kids(L).find((x) => x.age >= 10 && x.age <= 16); L.flags.phoneKid = k.id; return `${k.name} يبي جوال بـ٥٬٠٠٠ ريال: «كل اللي في فصلي عندهم!»`.replace('يبي', k.gender === 'f' ? 'تبي' : 'يبي').replace('فصلي', 'فصلي'); },
    opts: () => [
      { t: 'أشتريه له', go: (L) => { const k = person(L, L.flags.phoneKid); L.cash -= 5000; k.rel = clamp(k.rel + 15); k.spoiled = (k.spoiled || 0) + 1; plant(L, 'spoiled_kid', [6, 12], 0.7, `لما اشتريت جوال لـ${k.name}`, { id: k.id }); return 'الفرحة ما تنوصف… لمدة أسبوع، وبعدها طلع جوال أحدث.'; } },
      { t: 'يجمع نصه من مصروفه', go: (L) => { const k = person(L, L.flags.phoneKid); k.rel = clamp(k.rel - 4); k.wise = (k.wise || 0) + 1; plant(L, 'responsible_kid', [6, 14], 0.7, `لما خليت ${k.name} يجمع نص الجوال`, { id: k.id }); L.goodPlanted = (L.goodPlanted || 0) + 1; note(L, 'علمت عيالي قيمة الفلوس', 6); fx(L, { cash: -2500 }); return 'تذمّر أول، وبعد ٦ شهور اشتراه بفخر وحافظ عليه كأنه ذهب.'; } },
      { t: 'لا، الجوال القديم يكفي', go: (L) => { const k = person(L, L.flags.phoneKid); k.rel = clamp(k.rel - 10); return 'سكر الباب بقوة، والبيت صار فيه جو بارد يومين.'; } },
    ],
  },
  land_offer: {
    w: 4, once: true, st: ['adult', 'youth'],
    if: (L) => L.age >= 27,
    text: () => 'واحد من معارفك يعرض عليك أرض برا المدينة بـ٨٠ ألف: «الحين صحرا، بس المدينة بتوصلها».',
    hint: () => ['law', 'أنا رفضت أرض مثلها… والحين عليها مول. لا تسوي مثلي.'],
    opts: () => [
      { t: 'أشتريها', go: (L) => { const loan = pay(L, 80000, 'قرض أرض'); L.flags.land = 80000; plant(L, 'land_value', [6, 12], 1, 'الأرض اللي اشتريتها برا المدينة'); fx(L, { stress: 6 }); note(L, 'اشتريت أرض برا المدينة', 3); return `صرت مالك أرض${loan ? ' (بقرض)' : ''}. تروح لها كل شهر و[تطالع|تطالعين] فيها بفخر. هي صحرا.`; } },
      { t: 'أفكر فيها شوي', go: (L) => { plant(L, 'missed_land', [6, 12], 0.75, 'الأرض اللي ما اشتريتها'); return 'فكرت… وفكرت… والرجال باعها لغيرك.'; } },
      { t: 'لا، مو وقتها', go: (L) => { fx(L, { rel: { qurshain: 4 } }); return 'قلت «لا» وكملت يومك عادي.'; } },
    ],
  },
  family_fight: {
    w: 4, cool: 6, st: ['adult', 'elder'],
    if: (L) => alive(L, 'sib').length >= 2,
    text: () => 'إخوانك متهاوشين على موضوع قديم، وقروب العايلة صار ساحة معركة.',
    opts: () => [
      { t: 'أتدخل وأصلح بينهم', go: (L) => { if (chance(0.55 + (L.st.rep - 50) / 100)) { fx(L, { rep: 8, stress: 5, rel: { sib: 8 } }); note(L, 'صلحت بين إخواني', 6); return 'جمعتهم على عشا، وطلعوا متصالحين. صرت «حكيم[|ة] العايلة».'; } fx(L, { stress: 10, rel: { sib: -5 } }); return 'الحين الاثنين زعلانين منك بعد. مهمة صعبة.'; } },
      { t: 'أبعد عن المشاكل', go: (L) => { fx(L, { stress: -2, rel: { sib: -3 } }); return 'كتمت القروب ونمت مرتاح[|ة]. بس الموضوع ما انحل.'; } },
      { t: 'أوقف مع الكبير', go: (L) => { fx(L, { rep: -2, rel: { sib: -4 }, stress: 3 }); return 'الكبير ممنون، والصغير حاطك في قائمة سوداء.'; } },
    ],
  },
  partner_offer: {
    w: 4, once: true, st: ['adult'],
    if: (L) => L.cash > 50000,
    text: () => 'صديق قديم يعرض عليك شراكة في مطعم مندي جديد: «حط ٥٠ ألف، والأرباح نص بنص».',
    hint: () => ['areef', 'مندي؟ هذا ذهب! الناس ما تشبع مندي.'],
    opts: () => [
      { t: 'أدخل شريك', go: (L) => { L.cash -= 50000; L.inv.push({ kind: 'partner', amount: 50000 }); plant(L, 'partner', [2, 5], 0.9, 'شراكة مطعم المندي'); fx(L, { stress: 5, rel: { areef: 6 } }); note(L, 'دخلت شراكة مطعم المندي', 1); return 'وقعت العقد، وأول صحن مندي كان على حساب المطعم… يعني على حسابك.'; } },
      { t: 'أعطيه نصيحة بس', go: (L) => { fx(L, { rep: 2 }); return 'عطيته نصايح مجانية، وقال «أحسن من الفلوس»… ما تدري يقصدها ولا لا.'; } },
      { t: 'لا، فلوسي مرتاحة', go: (L) => { fx(L, { rel: { qurshain: 5 } }); return 'فلوسك بقت في الحساب، وصديقك لقى شريك ثاني.'; } },
    ],
  },
  diet: {
    w: 5, cool: 5, st: ['adult', 'elder'],
    if: (L) => L.st.health < 65,
    text: () => 'الدكتور شاف الميزان وقال: «لازم ننزل ١٠ كيلو قبل الزيارة الجاية».',
    hint: () => ['wasfa', 'خبز البر بدل الأبيض، وامش بعد العشا. هذي وصفتي الوحيدة الصحيحة.'],
    opts: () => [
      { t: 'أبدأ نظام جدي', go: (L) => { if (has(L, 'lazy') ? chance(0.4) : chance(0.75)) { fx(L, { health: 12, happy: 4 }); if (L.habit.key === 'nightfood') L.habit.power = Math.max(0, L.habit.power - 30); note(L, 'غيرت أكلي ورياضتي', 5); return 'نزلت ١٢ كيلو! حتى الثياب القديمة رجعت تدخل.'; } fx(L, { health: 2, happy: -3 }); return 'التزمت شهر… وبعدين جات عزيمة.'; } },
      { t: 'رجيم الخميس', go: (L) => { fx(L, { health: 1 }); return 'كل أسبوع تبدأ رجيم يوم الأحد، وينتهي الخميس بمندي.'; } },
      { t: 'الدكتور يبالغ', go: (L) => { fx(L, { health: -4 }); plant(L, 'ignored_sick', [2, 5], 0.5, 'لما قلت الدكتور يبالغ'); return 'غيرت الدكتور. الجديد ما عنده ميزان.'; } },
    ],
  },

  // ===== كبار السن =====
  grandkids_friday: {
    w: 5, once: true, st: ['elder'],
    if: (L) => kids(L).length > 0,
    text: () => 'الأحفاد يبون يجون كل جمعة، والبيت بعدها يصير كأن مر فيه إعصار صغير.',
    opts: () => [
      { t: 'البيت مفتوح لهم كل جمعة', go: (L) => { fx(L, { happy: 12, stress: 4, cash: -3000, rel: { kid: 12 } }); note(L, 'فتحت بيتي للأحفاد كل جمعة', 6); return 'الجمعة صارت أحلى يوم بالأسبوع، والكنب صار عليه رسومات.'; } },
      { t: 'مرة بالشهر تكفي', go: (L) => { fx(L, { happy: 3, stress: -3, rel: { kid: -3 } }); return 'البيت صار أهدى… وأهدى من اللازم أحياناً.'; } },
      { t: 'أعلمهم ألعاب زمان', go: (L) => { fx(L, { happy: 10, rep: 4, rel: { kid: 10, jadda: 8 } }); return 'علمتهم الكيرم والدنانة، وصاروا يتركون الآيباد عشانك.'; } },
    ],
  },
  scam_msg: {
    w: 5, once: true, st: ['adult', 'elder'],
    text: () => 'جتك رسالة: «مبروك! ربحت سيارة 🚗 أرسل بيانات بطاقتك البنكية لاستلام الجائزة».',
    hint: () => ['trend', 'هذي نصب مية بالمية! حتى أنا أعرفها.'],
    opts: () => [
      { t: 'أرسل البيانات، يمكن صدق', go: (L) => { const lost = Math.min(Math.max(L.cash, 0), rint(8, 20) * 1000); L.cash -= lost; fx(L, { happy: -10, stress: 10 }); note(L, 'صدقت رسالة نصب', -6); return `انسحب من حسابك ${SAR(lost)}، وما فيه سيارة. الدرس: البنك ما يطلب بياناتك برسالة أبداً.`; } },
      { t: 'أحذفها وأحذر القروب', go: (L) => { fx(L, { rep: 5, rel: { family: 3 } }); return 'حذرت قروب العايلة، وثلاثة اعترفوا إنهم كانوا بيرسلون.'; } },
      { t: 'أسأل عيالي أول', go: (L) => { fx(L, { rel: { kid: 5 } }); return 'ولدك ضحك وقال «نصب يا الغالي». وعلمك كيف تحظر الرقم.'; } },
    ],
  },
  farm: {
    w: 4, once: true, st: ['elder'],
    if: (L) => L.cash > 60000,
    text: () => 'مزرعة صغيرة فيها ٤٠ نخلة معروضة للبيع بـ٦٠ ألف. تتخيل نفسك تشرب القهوة تحت النخل.',
    hint: () => ['jadda', 'كان زمان كل بيت عنده نخلة… والنخلة ما تخذل أهلها.'],
    opts: () => [
      { t: 'أشتريها', go: (L) => { L.cash -= 60000; L.flags.farm = true; fx(L, { happy: 12, health: 4, stress: -8 }); plant(L, 'farm_dates', [1, 3], 1, 'المزرعة'); note(L, 'اشتريت مزرعة النخل', 5); return 'صرت صاحب[|ة] مزرعة! أول يوم قضيته تعد النخل… ٤٠ بالضبط.'; } },
      { t: 'أكتفي بنخلة في البيت', go: (L) => { fx(L, { happy: 4, cash: -500 }); return 'زرعت نخلة في الحوش. سميتها، وتسلم عليها كل صباح.'; } },
    ],
  },
  memoir: {
    w: 4, once: true, st: ['elder'],
    text: () => 'أحفادك يبون يسجلون قصصك أيام زمان وينزلونها في يوتيوب.',
    hint: () => ['trend', 'أخيراً أحد في العايلة بيصير ترند غيري!'],
    opts: () => [
      { t: 'أحكي كل شي', go: (L) => { fx(L, { rep: 8, happy: 8, rel: { trend: 10, kid: 6 } }); return 'أول حلقة «يوم ضيعت الغنم» جابت ١٠٠ ألف مشاهدة!'; } },
      { t: 'بس القصص الحلوة', go: (L) => { fx(L, { rep: 4, happy: 5 }); return 'حكيت قصص البطولات بس. التفاصيل المحرجة بقت سر.'; } },
      { t: 'لا، خلوا الماضي ماضي', go: (L) => { fx(L, { happy: -1 }); return 'الأحفاد زعلوا شوي، وراحوا صوروا القطو بداله.'; } },
    ],
  },

  // ===== للكل =====
  habit_moment: {
    w: 5, cool: 3, st: ['teen', 'youth', 'adult', 'elder'],
    if: (L) => L.habit.key && L.habit.power > 20,
    text: (L) => ({
      night: 'الساعة ٣ الفجر وانت صاحي[|ة] [تتفرج|تتفرجين] على مقاطع طبخ… وما [تطبخ|تطبخين].',
      nightfood: 'الساعة ١٢ بالليل، والثلاجة تناديك باسمك.',
      procrast: 'عندك شي مهم لازم يخلص اليوم. والساعة الحين ١١ بالليل.',
      impulse: 'إعلان: «خصم ٧٠٪ على جهاز تقطيع خضار بـ١٢ شفرة!» والسلة جاهزة.',
      phone: 'فتحت الجوال «دقيقة» تشوف الساعة… وصار لك ساعتين.',
      roadrage: 'واحد دخل قدامك بدون إشارة، والبوري تحت يدك.',
    }[L.habit.key]),
    opts: (L) => [
      { t: { night: 'أنام الحين', nightfood: 'أشرب موية وأنام', procrast: 'أخلصه الحين', impulse: 'أسكّر التطبيق', phone: 'أحط الجوال بعيد', roadrage: 'أتنفس وأخليه' }[L.habit.key], go: (L) => { L.habit.power = Math.max(0, L.habit.power - 12); fx(L, { health: 2, stress: -2 }); return 'قاومت! خطوة صغيرة، بس العادة حست فيها.'; } },
      { t: { night: 'مقطع واحد بس', nightfood: 'لقمة وحدة بس', procrast: 'بكرة الصبح', impulse: 'أطلبه، يمكن أحتاجه', phone: 'خمس دقايق بس', roadrage: 'أعلمه درس' }[L.habit.key], go: (L) => { L.habit.power = Math.min(100, L.habit.power + 6); const e = { night: { health: -3 }, nightfood: { health: -3 }, procrast: { perf: -6, stress: 6 }, impulse: { cash: -450 }, phone: { perf: -3, happy: -2 }, roadrage: { stress: 6, cash: chance(0.3) ? -500 : 0 } }[L.habit.key]; fx(L, e); return { night: 'المقطع الواحد صار عشرة، وصحيت كأن عليك تريلة.', nightfood: 'اللقمة صارت صحن كامل، والميزان زعلان.', procrast: 'بكرة الصبح طلع عندك شي ثاني. كالعادة.', impulse: 'وصل الجهاز. استخدمته مرة، والحين في الدرج.', phone: 'الخمس دقايق صارت فلم كامل.', roadrage: 'لحقته وزمرت… وجتك مخالفة ٥٠٠ ريال. هو؟ راح.' }[L.habit.key]; } },
    ],
  },
  charity: {
    w: 3, cool: 5, st: grown,
    if: (L) => L.cash > 3000,
    text: () => 'جارك الكبير في السن تعطلت مكيفات بيته في عز الصيف، وما عنده يصلحها.',
    opts: () => [
      { t: 'أتكفل بالتصليح', go: (L) => { fx(L, { cash: -2500, happy: 8, rep: 6 }); L.goodPlanted = (L.goodPlanted || 0) + 1; plant(L, 'neighbor_good', [2, 8], 0.7, 'لما صلحت مكيف جارك'); note(L, 'صلحت مكيف جاري', 6); return 'رجع البرد لبيته، ورجع الدعاء لك كل ما شافك.'; } },
      { t: 'أدور له جمعية خيرية', go: (L) => { fx(L, { rep: 3, happy: 3 }); return 'تواصلت مع جمعية الحي، وصلحوا المكيف خلال أسبوع.'; } },
      { t: 'ما أقدر الحين', go: (L) => { fx(L, { happy: -2 }); return 'مرّت أيام الصيف ثقيلة… عليه وعليك.'; } },
    ],
  },
};

// ---------- البذور: نتائج القرارات القديمة ----------
// from: اسم القرار القديم، ويطلع في تذكير عمك أبو ما قلت لك.

const good = (L) => { L.goodSeeds++; };

export const SEEDS = {
  gap_year: {
    text: () => 'تذكر سنة الراحة بعد الثانوية؟',
    opts: () => [{ t: 'وش صار؟', go: (L) => { if (chance(0.5)) { fx(L, { happy: 5 }); return 'طلعت أحسن سنة في حياتك: فيها عرفت وش [تبي|تبين] فعلاً.'; } fx(L, { happy: -4, rel: { law: 6 } }); return 'خالك أبو لو قال: «لو ما ضيعتها، كان الحين متقدم[|ة] سنة». وجعتك شوي.'; } }],
  },
  missed_promo: {
    text: () => 'الترقية اللي رفضتها قبل سنين… راحت لزميلك، والحين صار مديرك.',
    opts: () => [{ t: 'عادي، مرتاح[|ة]', go: (L) => { fx(L, { happy: -3, stress: 3, rel: { law: 4 } }); return 'كل اجتماع [تقول|تقولين] «حاضر يا أستاذ» وانت [تبتسم|تبتسمين] من قلب مكسور.'; } }],
  },
  ignored_sick: {
    text: () => 'التعب اللي تجاهلته رجع… وأقوى.',
    opts: () => [{ t: 'أروح المستشفى الحين', go: (L) => { pay(L, 6000); fx(L, { health: -8, stress: 8, happy: -6 }); return 'تنومت أسبوع في المستشفى، والفاتورة ٦٬٠٠٠ ريال. الدكتور قال: «لو جيت بدري كان أسهل».'; } }],
  },
  bully_friend: {
    if: (L) => L.age >= 18,
    text: () => 'تذكر الولد اللي كان ياخذ سندويشتك وعطيته نصها؟ صار مدير شركة، وشافك في مكان عام وعرفك!',
    opts: (L) => [
      { t: 'أسلم عليه', go: (L) => { good(L); if (['jobless', 'job', 'gap'].includes(L.work.kind) && L.age < 55) { L.work = { ...L.work, kind: 'job', title: L.p.gender === 'f' ? 'مشرفة' : 'مشرف', salary: roundTo(Math.max(L.work.salary * 1.3, 8000), 250), years: 0 }; fx(L, { happy: 10 }); return `عرض عليك وظيفة عنده براتب ${SAR(L.work.salary)}! قال: «نص السندويشة ذيك ما نسيتها».`; } fx(L, { happy: 8, rep: 4 }); return 'عزمك على قهوة، وضحكتوا على أيام الطابور.'; } },
    ],
  },
  honest_kid: {
    if: (L) => L.age >= 16,
    text: () => 'المدير اللي قرأ اسمك في الإذاعة يوم سلمت الخمسين ريال… تذكرك.',
    opts: () => [{ t: 'وش صار؟', go: (L) => { good(L); fx(L, { rep: 8, perf: 6, happy: 6 }); return 'كتب لك خطاب توصية قوي: «أمين من صغره». الخطاب فتح لك أبواب.'; } }],
  },
  writer: {
    if: (L) => L.age >= 18,
    text: () => 'المسرحية اللي كتبتها في المدرسة… أستاذك القديم نشرها في كتاب قصص الطلاب!',
    opts: () => [
      { t: 'أكمل كتابة', go: (L) => { fx(L, { rep: 6, happy: 8 }); L.flags.writer = true; return 'كتبت قصص قصيرة بالليل، ووحدة منها انتشرت في تويتر.'; } },
      { t: 'ذكرى حلوة بس', go: (L) => { fx(L, { happy: 4 }); return 'صورت الصفحة وحطيتها في البرواز.'; } },
    ],
  },
  cheat_caught: {
    text: () => 'المدرسة اكتشفت إن الاختبار اللي نقلت أجوبته كان مسرب، وراجعوا الأوراق.',
    opts: () => [{ t: 'أعترف', go: (L) => { fx(L, { rep: -4, perf: -4, rel: { father: -4 } }); return 'اعترفت وعدت الاختبار. أبوك زعل، بس قال: «زين إنك اعترفت».'; } }, { t: 'أنكر', go: (L) => { fx(L, { rep: -10, stress: 8 }); return 'خط النقل كان واضح. انحرمت من شهادة التفوق، والكل درى.'; } }],
  },
  coding: {
    if: (L) => L.age >= 18,
    text: () => 'دورة البرمجة الصيفية اللي سويتها وانت مراهق[|ة]؟ شركة تقنية شافت مشروعك القديم.',
    opts: () => [{ t: 'أكلمهم', go: (L) => { if (['jobless', 'job', 'gap', 'student'].includes(L.work.kind) && L.work.kind !== 'student') { const s = roundTo(Math.max(L.work.salary * 1.25, 9500), 250); Object.assign(L.work, { kind: 'job', title: L.p.gender === 'f' ? 'مطورة برمجيات' : 'مطور برمجيات', salary: s, years: 0 }); fx(L, { happy: 10 }); return `توظفت ${L.work.title} براتب ${SAR(s)}! الزر اللي يقول «السلام عليكم» كان البداية.`; } const e = 8000; fx(L, { cash: e, happy: 6 }); return `سويت لهم مشروع جانبي بـ${SAR(e)}.`; } }],
  },
  influencer: {
    text: () => 'حساب «[بطل|بطلة] النافورة» اللي سويته… للحين فيه متابعين!',
    opts: () => [
      { t: 'أقبل إعلانات', go: (L) => { const e = rint(10, 40) * 1000; fx(L, { cash: e, rep: chance(0.6) ? 5 : -6, rel: { trend: 10 } }); return `أعلنت عن مطاعم ومنتجات، وطلعت ${SAR(e)}. بعض المتابعين قالوا «بعت مبادئك عشان برجر».`; } },
      { t: 'أقفل الحساب', go: (L) => { fx(L, { happy: 3, stress: -4 }); return 'قفلت الحساب وارتحت. النافورة صارت ذكرى.'; } },
    ],
  },
  used_car: {
    text: () => 'السيارة المستعملة اللي اشتريتها كاش… قررت تتقاعد في نص الطريق.',
    opts: () => [{ t: 'أصلحها', go: (L) => { pay(L, 6000); fx(L, { stress: 6 }); return 'الورشة قالت «القير». الفاتورة ٦٬٠٠٠ ريال. جدك أبو قرشين قال: «للحين أرخص من الأقساط».'; } }],
  },
  crypto: {
    text: () => 'تمرة كوين اللي اشتريتها بنصيحة أبو عرّيف…',
    opts: () => [{ t: 'أشيك المحفظة', go: (L, s) => { const a = s.data.amt; if (chance(0.25)) { L.cash += a * 6; fx(L, { happy: 15, rel: { areef: 15 } }); note(L, 'تمرة كوين طارت', 5); return `طارت للقمر! فلوسك صارت ${SAR(a * 6)}. أبو عرّيف يذكرك بهالشي كل جمعة… للأبد.`; } fx(L, { happy: -8, rel: { areef: -12, qurshain: 6 } }); note(L, 'خسرت في تمرة كوين', -4); return `العملة صارت تسوى أقل من تمرة حقيقية. راحت ${SAR(a)}. أبو عرّيف غير رقمه.`; } }],
  },
  crypto_skip: {
    text: () => 'تمرة كوين اللي رفضتها…',
    opts: () => [{ t: 'وش صار فيها؟', go: (L) => { if (chance(0.25)) { fx(L, { happy: -6, rel: { law: 6 } }); return 'طارت ٦ أضعاف. خالك أبو لو أرسل لك: «لو حطيت…». حظرته يومين.'; } fx(L, { happy: 5, rel: { qurshain: 8 } }); return 'انهارت تماماً، وأبو عرّيف خسر نص راتبه. جدك أبو قرشين ابتسم ابتسامة المنتصر.'; } }],
  },
  side_store: {
    text: () => 'متجر البخور والمعمول اللي فتحته جنب وظيفتك…',
    opts: () => [{ t: 'كيف ماشي؟', go: (L) => { if (chance(0.45 + (L.work.perf - 50) / 150)) { const e = rint(15, 60) * 1000; L.cash += e; fx(L, { happy: 10, rep: 5 }); note(L, 'متجري الجانبي نجح', 6); return `انفجر في رمضان! كسبت ${SAR(e)}، وصار عندك عملاء من الكويت.`; } fx(L, { happy: -5 }); return 'باقي عندك ٢٠٠ علبة معمول. صارت هدايا العيد للعايلة… لثلاث سنين.'; } }],
  },
  missed_store: {
    text: () => 'فكرة متجر البخور والمعمول اللي خليتها في الملاحظات؟ واحد ثاني سواها.',
    opts: () => [{ t: 'ونجح؟', go: (L) => { fx(L, { happy: -4, rel: { law: 8 } }); return 'إيه، ونفس التغليف اللي تخيلته. خالك أبو لو أرسل لك الإعلان بدون تعليق.'; } }],
  },
  skip_wedding: {
    text: () => 'تذكر عرس ولد خالك اللي غبت عنه عشان السفرة؟ الحين هو مدير القروض في البنك اللي قدمت عليه.',
    opts: () => [{ t: 'أكلمه', go: (L) => { if (chance(0.5)) { fx(L, { happy: -4, stress: 6 }); return 'قال: «النظام ما يسمح». ونظر لك نفس نظرة العرس اللي ما حضرته.'; } fx(L, { happy: 3 }); return 'نسي الموضوع وساعدك. طلع أطيب منك.'; } }],
  },
  cv_lie: {
    text: () => 'السيرة اللي كتبت فيها «أجيد الصينية»… الشركة جابت وفد من الصين، ومديرك يبيك تترجم.',
    opts: () => [
      { t: 'أعترف', go: (L) => { fx(L, { rep: -10, happy: -5, perf: -5 }); return 'المدير سكت ثلاث ثواني، وبعدها ضحك. بس ما نسي.'; } },
      { t: 'أحاول أترجم', go: (L) => { fx(L, { rep: -15, stress: 12 }); return 'قلت «ني هاو» خمس مرات بنبرات مختلفة. الوفد انبسط، ومديرك لا.'; } },
    ],
  },
  old_man_boss: {
    text: () => 'الشايب اللي ساعدته في السوبرماركت؟ طلع أبو المدير اللي [بتقابله|بتقابلينه] اليوم!',
    opts: () => [{ t: 'يا صغر الدنيا', go: (L) => { good(L); if (job(L) || L.work.kind === 'jobless') { L.work.kind = 'job'; L.work.salary = roundTo(Math.max(L.work.salary * 1.25, 7500), 250); L.work.title = L.work.title || (L.p.gender === 'f' ? 'موظفة' : 'موظف'); L.work.years = 0; fx(L, { happy: 10, rep: 6 }); return `أبوه دخل المكتب وقال: «هذا اللي شال الرز». حصلت الوظيفة براتب ${SAR(L.work.salary)}.`; } fx(L, { rep: 8, happy: 6 }); return 'عزمك على الغدا، وصار يرسل لك تمر كل موسم.'; } }],
  },
  friend_repays: {
    text: () => 'تذكر الـ٥ آلاف اللي سلفتها [صديقك|صديقتك]؟',
    opts: () => [{ t: 'وش صار؟', go: (L) => { if (chance(has(L, 'kind') ? 0.75 : 0.6)) { good(L); const back = L.cash < 10000 ? 10000 : 5000; L.cash += back; relTo(L, 'friend', 15); return back > 5000 ? 'رجع ومعه ١٠ آلاف: «عرفت إنك مزنوق، والباقي هدية». أحسن توقيت في حياتك.' : 'رجعها كاملة ومعها علبة تمر. السلف ما تلف دايم.'; } relTo(L, 'friend', -25); fx(L, { happy: -4, rel: { qurshain: 8 } }); return 'اختفى. رقمه صار «الرقم المطلوب غير متاح». جدك أبو قرشين ما قال شي… بس نظراته قالت.'; } }],
  },
  gift_friend: {
    text: () => 'الفلوس اللي عطيتها [صديقك|صديقتك] هدية قبل سنين…',
    opts: () => [{ t: 'وش صار؟', go: (L) => { good(L); relTo(L, 'friend', 20); fx(L, { happy: 8, rep: 5 }); return 'صار تاجر، وجاك في يوم ضيق ودفع عنك فاتورة كبيرة بدون ما تطلب.'; } }],
  },
  moved_away: {
    text: () => 'من يوم انتقلت للمدينة الجديدة…',
    opts: () => [{ t: 'وش صار؟', go: (L) => { const f = alive(L, 'father')[0] || alive(L, 'mother')[0]; if (f && f.rel < 55) { fx(L, { happy: -8, stress: 8 }); relTo(L, f.id, 10); return `${roleName(f)} تعب، وانت بعيد. رحت له بأول طيارة، وقعدت جنبه أسبوعين.`; } if (chance(0.5)) { fx(L, { happy: 8 }); L.work.salary = roundTo(L.work.salary * 1.15, 250); return 'المدينة الجديدة ضبطت معك: ترقية، وأصدقاء جدد، وقهوة مفضلة.'; } fx(L, { happy: 4 }); return 'تعودت على المدينة، وصرت [تقول|تقولين] «عندنا» عن الحي الجديد.'; } }],
  },
  stayed_home: {
    text: () => 'العرض اللي رفضته عشان تبقى جنب أهلك…',
    opts: () => [{ t: 'وش صار؟', go: (L) => { if (chance(0.5)) { fx(L, { rel: { law: 8 }, happy: -3 }); return 'خالك أبو لو: «لو رحت كان الحين مدير[|ة]». وطلع نفس الكلام في كل عزيمة.'; } fx(L, { happy: 6, rep: 4 }); if (job(L)) L.work.salary = roundTo(L.work.salary * 1.15, 250); return 'صديق يعرفك من زمان رشحك لفرصة أحسن في مدينتك، لأنك قريب[|ة] ومعروف[|ة].'; } }],
  },
  biz_outcome: {
    text: () => 'المشروع اللي فتحته بدل الوظيفة…',
    opts: () => [{ t: 'وين وصل؟', go: (L) => { if (L.work.kind !== 'biz') return 'سكرته من زمان، وصار ذكرى في سجلك التجاري.'; if (chance(0.45 + (L.work.perf - 50) / 120)) { L.work.salary = roundTo(L.work.salary * 1.8, 500); fx(L, { happy: 10, rep: 8 }); note(L, 'مشروعي كبر', 7); return 'كبر وفتحت فرع ثاني! جدك أبو قرشين سكت… وهذا عنده أعلى درجات المدح.'; } L.work.salary = roundTo(L.work.salary * 0.6, 500); fx(L, { happy: -8, stress: 10, rel: { qurshain: 6 } }); return 'الأرباح نزلت، والإيجار ما نزل. جدك أبو قرشين: «قلت لك الراتب الثابت نعمة».'; } }],
  },
  spoiled_kid: {
    if: (L, s) => person(L, s.data.id)?.alive && person(L, s.data.id).age >= 18,
    text: (L, s) => `${person(L, s.data.id).name} كبر، وجاك يطلب تسدد قرض سيارته: «٤٠ ألف بس، وأنا [ولدك|ولدك] الغالي».`,
    opts: () => [
      { t: 'أسدده', go: (L, s) => { pay(L, 40000); const k = person(L, s.data.id); k.rel = clamp(k.rel + 8); fx(L, { stress: 6 }); return 'سددته. وبعد شهرين طلب سفرة.'; } },
      { t: 'آن الأوان يعتمد على نفسه', go: (L, s) => { const k = person(L, s.data.id); k.rel = clamp(k.rel - 12); fx(L, { stress: -2 }); note(L, 'علمت ولدي يعتمد على نفسه', 4); return 'زعل، وبعدها بسنة جاك يشكرك: «تعلمت».'; } },
    ],
  },
  responsible_kid: {
    if: (L, s) => person(L, s.data.id)?.alive && person(L, s.data.id).age >= 17,
    text: (L, s) => `${person(L, s.data.id).name} اللي خليته يجمع نص الجوال زمان…`,
    opts: () => [{ t: 'وش سوى؟', go: (L, s) => { good(L); const k = person(L, s.data.id); k.rel = clamp(k.rel + 15); fx(L, { happy: 10, cash: 3000 }); return `${k.name} اشتغل وفتح مشروع صغير، وأول ربح جاب لك منه هدية: «علمتني قيمة الفلوس».`; } }],
  },
  land_value: {
    text: () => 'الأرض اللي اشتريتها برا المدينة… المدينة وصلت لها!',
    opts: () => [
      { t: 'أبيعها', go: (L) => { const v = L.flags.land * rint(3, 6); L.cash += v; L.flags.land = 0; fx(L, { happy: 14 }); note(L, 'بعت الأرض بأضعاف سعرها', 9); return `بعتها بـ${SAR(v)}! الصحرا صارت ذهب.`; } },
      { t: 'أحتفظ فيها', go: (L) => { L.flags.land *= rint(3, 6); fx(L, { happy: 8 }); return `قيمتها الحين ${SAR(L.flags.land)}. تزورها كل شهر و[تطالع|تطالعين] فيها بفخر أكبر.`; } },
    ],
  },
  missed_land: {
    text: () => 'الأرض اللي فكرت فيها وما اشتريتها…',
    opts: () => [{ t: 'كم صارت؟', go: (L) => { fx(L, { happy: -6, rel: { law: 10 } }); note(L, 'ما اشتريت الأرض', -4); return 'صار جنبها مول، وسعرها ٤٠٠ ألف. خالك أبو لو اتصل: «تذكر؟ لو…».'; } }],
  },
  partner: {
    text: () => 'شراكة مطعم المندي…',
    opts: () => [{ t: 'كيف الأرباح؟', go: (L) => { const x = L.inv.find((i) => i.kind === 'partner'); if (chance(0.5)) { if (x) x.amount = Math.round(x.amount * 1.8); fx(L, { happy: 8 }); return 'المطعم صار له طابور كل جمعة، ونصيبك تضاعف تقريباً.'; } if (x) x.amount = Math.round(x.amount * 0.3); fx(L, { happy: -8, stress: 8 }); return 'شريكك كان يصرف من الصندوق على سفراته. المطعم تسكر، وطلع لك الفتات.'; } }],
  },
  neighbor_good: {
    text: () => 'جارك اللي صلحت له المكيف…',
    opts: () => [{ t: 'وش صار؟', go: (L) => { good(L); fx(L, { rep: 6, happy: 6 }); return 'ولده رجع من الابتعاث دكتور، وصار يعالجك ببلاش ويقول: «هذا أقل شي».'; } }],
  },
  farm_dates: {
    text: () => 'موسم التمر في مزرعتك!',
    opts: () => [
      { t: 'أبيع المحصول', go: (L) => { const e = rint(8, 25) * 1000; L.cash += e; fx(L, { happy: 6 }); plant(L, 'farm_dates', [1, 2], 1, 'المزرعة'); return `بعت التمر بـ${SAR(e)}. السكري ما يخيب.`; } },
      { t: 'أوزعه على العايلة', go: (L) => { relTo(L, 'family', 10); fx(L, { rep: 6, happy: 8 }); plant(L, 'farm_dates', [1, 2], 1, 'المزرعة'); return 'كل بيت في العايلة وصله كرتون. صرت «أبو[|أم] التمر» رسمياً.'; } },
    ],
  },
  habit_sugar: {
    if: (L) => L.habit.power > 20,
    text: () => 'الدكتور شاف تحاليلك وقال: «يا حبيبي السكر عندك صار رقم جوال».',
    opts: () => [
      { t: 'أغير نمط حياتي', go: (L) => { L.habit.power = 0; fx(L, { health: -6, happy: -3, stress: 6 }); return 'تركت السهر وأكل الليل بالقوة. صعبة، بس الأرقام بدت تنزل.'; } },
      { t: 'أكمل، الدكتور يبالغ', go: (L) => { fx(L, { health: -15, stress: 4 }); return 'كملت على نفس النظام، وصارت حبة الدوا رفيقك الصباحي.'; } },
    ],
  },
  // بذور الماضي المكتوب
  kid_friend: {
    text: (L) => { const f = alive(L, 'friend')[0]; return `${f ? f.name : '[صديقك|صديقتك]'} من أيام الطفولة رجع للحي بعد سنين!`; },
    opts: () => [{ t: 'أسلم عليه', go: (L) => { relTo(L, 'friend', 20); fx(L, { happy: 8 }); return 'تذكرتوا كل شي، حتى المقالب اللي محد درى عنها.'; } }],
  },
  vase: {
    text: () => 'جدتك جابت المزهرية اللي كسرتها ولصقتها بالسلوتيب زمان وقالت: «تحسب إني ما دريت؟»',
    opts: () => [{ t: 'أعترف أخيراً', go: (L) => { fx(L, { happy: 6, rel: { jadda: 15 } }); return 'ضحكت لين دمعت عيونها، وقالت: «دريت من أول يوم، بس عجبني السلوتيب».'; } }],
  },
  teacher: {
    if: (L) => L.age >= 16,
    text: () => 'معلمك القديم صادفك وتذكرك بالاسم!',
    opts: () => [{ t: 'أسلم عليه', go: (L) => { fx(L, { rep: 4, happy: 5, perf: 3 }); return 'قال: «كنت متأكد إنك بتصير شي». ما تدري يمدح ولا يتمنى.'; } }],
  },
  channel: {
    text: () => 'قناة اليوتيوب القديمة اللي فيها ٣ مشتركين… أحد لقاها!',
    opts: () => [{ t: 'يا فضيحتي', go: (L) => { fx(L, { rep: chance(0.5) ? 4 : -4, happy: 3, rel: { trend: 8 } }); return 'المقطع القديم انتشر في قروب العايلة. أمك للحين مشتركة.'; } }],
  },
  crush_rumor: {
    text: () => 'الإشاعة القديمة من أيام الفصل رجعت في عزيمة… والكل يضحك.',
    opts: () => [{ t: 'أضحك معهم', go: (L) => { fx(L, { happy: 4, rep: 2 }); return 'ضحكت معهم، والسالفة ماتت خلال دقيقتين.'; } }],
  },
  loan_friend: {
    text: () => 'الصديق القديم اللي مستلف منك ٢٬٠٠٠ ريال من زمان… اتصل!',
    opts: () => [{ t: 'أرد عليه', go: (L) => { if (chance(0.6)) { good(L); L.cash += 2000; return 'رجعها كاملة ومعها اعتذار طويل. الأمانة ما تموت.'; } fx(L, { happy: -2 }); return 'يبي يتسلف ٢٬٠٠٠ ثانية. قلت له «نكمل الأولى أول».'; } }],
  },
  forgotten_sub: {
    text: () => 'لقيت في كشف الحساب اشتراك منسي يخصم ٤٩ ريال كل شهر… من ٦ سنين!',
    opts: () => [{ t: 'ألغيه الحين', go: (L) => { fx(L, { happy: -3, rel: { qurshain: 6 } }); return 'ألغيته. حسبتها: ٣٬٥٢٨ ريال راحت على تطبيق ما تتذكر اسمه. جدك أبو قرشين ما نام الليلة.'; } }],
  },
  old_cv: {
    if: (L) => L.age < 58,
    text: () => 'شركة قديمة كنت مقدم[|ة] عليها من سنين اتصلت: «سيرتك للحين عندنا، تبي[|ن] تجي مقابلة؟»',
    opts: () => [{ t: 'أروح', go: (L) => { if (chance(0.5)) { L.work.kind = 'job'; L.work.salary = roundTo(Math.max(L.work.salary * 1.2, 7000), 250); L.work.title = L.work.title || (L.p.gender === 'f' ? 'موظفة' : 'موظف'); L.work.years = 0; fx(L, { happy: 8 }); return `انقبلت براتب ${SAR(L.work.salary)}. السيرة القديمة طلعت كنز.`; } return 'المقابلة كانت حلوة، بس اختاروا غيرك. على الأقل تذكروك.'; } }, { t: 'لا، مرتاح[|ة]', go: (L) => { fx(L, { stress: -2 }); return 'شكرتهم وكملت يومك.'; } }],
  },
  land: {
    text: () => 'الأرض الرخيصة اللي عرضوها عليك زمان ورفضتها…',
    opts: () => [{ t: 'وش صار فيها؟', go: (L) => { fx(L, { happy: -5, rel: { law: 8 } }); return 'صارت حي كامل. خالك أبو لو ما فوّت الفرصة: «لو…».'; } }],
  },
};

// ---------- اختيار مواقف السنة ----------

export function pickEvents(L, due) {
  const out = [];
  const st = stage(L);
  for (const s of due) {
    const def = SEEDS[s.key];
    if (!def) continue;
    if (def.if && !def.if(L, s)) { if (L.age < s.until) { s.at = L.age + 1; L.seeds.push(s); } continue; }
    if (chance(s.p)) out.push({ id: `seed:${s.key}`, data: s });
  }
  const avail = Object.entries(EVENTS).filter(([id, e]) => {
    if (id === 'death') return false;
    if (e.once && L.done[id] != null) return false;
    if (e.cool && L.done[id] != null && L.age - L.done[id] < e.cool) return false;
    if (e.force) return e.force(L);
    if (e.st && !e.st.includes(st)) return false;
    return !e.if || e.if(L);
  });
  for (const [id, e] of avail) if (e.force) { out.push({ id }); L.done[id] = L.age; }
  let n = isKid(L) ? 1 : rint(1, 2);
  n = Math.max(out.length ? 0 : 1, n - out.length);
  const pool = avail.filter(([, e]) => !e.force);
  for (let i = 0; i < n && pool.length; i++) {
    const total = pool.reduce((a, [, e]) => a + (e.w || 4), 0);
    let r = Math.random() * total;
    const k = pool.findIndex(([, e]) => (r -= e.w || 4) < 0);
    const [id] = pool.splice(Math.max(0, k), 1)[0];
    out.push({ id });
    L.done[id] = L.age;
  }
  return out.slice(0, 4);
}

export function getEvent(item) {
  if (item.id.startsWith('seed:')) return { ...SEEDS[item.id.slice(5)], seed: true };
  return EVENTS[item.id];
}
