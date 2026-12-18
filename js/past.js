// يكتب ماضي الشخصية حسب عمرها وخلفيتها وصفاتها ومدينتها.
// الماضي فيه بذور مخفية ما تنعرض للاعب، تطلع بعدين في اللعب.
import { stageOf } from './data.js';
import { gx, ar, SAR, pick, chance, rint, roundTo, count } from './text.js';

const ORD = ['أول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس'];

export function gradeOf(age) {
  if (age <= 11) return `${ORD[age - 6]} ابتدائي`;
  if (age <= 14) return `${ORD[age - 12]} متوسط`;
  return `${ORD[age - 15]} ثانوي`;
}

const FRIENDS = {
  m: ['فيصل', 'تركي', 'عبدالله', 'سعود', 'ماجد', 'نواف', 'بندر', 'خالد'],
  f: ['ريم', 'جود', 'لمى', 'شهد', 'غلا', 'نوف', 'العنود', 'رهف'],
};

const MEMORIES = {
  child: [
    'أول يوم مدرسة [بكيت|بكيتي] لين جاب لك أبوك عصير وكيكة.',
    '[كسرت|كسرتي] مزهرية جدتك و[لصقتها|لصقتيها] بالسلوتيب، ولليوم محد درى.',
    '[حاولت|حاولتي] [تبيع|تبيعين] حلاو لعيال الحارة، و[أكلت|أكلتي] نص البضاعة.',
    'مرة [تخبيت|تخبيتي] في الدولاب وقت الغميمة، و[نمت|نمتي] فيه لين المغرب.',
    '[قصيت|قصيتي] شعرك بنفسك قبل العيد بيوم، والصور شاهدة.',
    '[خبيت|خبيتي] الشهادة تحت المرتبة، وأمك لقتها وهي تنظف.',
    'عندكم قطو [سميته|سميتيه] «مشمش»، وهو للحين ما يعترف فيك.',
  ],
  teen: [
    '[أرسلت|أرسلتي] صورة الواجب الغلط لقروب الفصل كامل، والكل نقل منك.',
    '[سويت|سويتي] قناة يوتيوب، وفيها ٣ مشتركين: أمك وخالتك وحسابك الثاني.',
    '[نجحت|نجحتي] في الرياضيات بعد دور ثاني ودعوات جدتك.',
    '[جربت|جربتي] [تطبخ|تطبخين] لأهلك مرة، وطلبوا من المطعم بعدها بنص ساعة.',
    'أول جوال لك كان مستعمل من أخوك، وفيه صوره لليوم.',
    '[صرت|صرتي] [مسؤول|مسؤولة] الإذاعة الصباحية أسبوع، وبعدها سحبوا منك المايك.',
  ],
  youth: [
    'job:أول راتب [صرفته|صرفتيه] في أسبوع، و[قضيت|قضيتي] باقي الشهر على الشاهي والبسكويت.',
    '[اشتركت|اشتركتي] في نادي رياضي سنة كاملة، و[رحت|رحتي] ثلاث مرات، منها مرة للتسجيل.',
    '[حاولت|حاولتي] [تبيع|تبيعين] عطور أونلاين، والمخزون لليوم في دولابك.',
    'عندك [صديق تسلف منه ويسلف منك|صديقة تسلفين منها وتسلف منك]، ومحد يعرف مين المديون الحين.',
    'nojob:[قدمت|قدمتي] على ٤٠ وظيفة بنفس السيرة الذاتية، وفيها غلطة إملائية في اسمك.',
  ],
  adult: [
    'قروب العايلة فيه ٤٢ رسالة «صباح الخير» كل يوم، و[ترد|تردين] على وحدة.',
    '[اشتريت|اشتريتي] جهاز مشي قبل سنتين، والحين صار علاقة ملابس.',
    '[حاولت|حاولتي] [تسوي|تسوين] رجيم سبع مرات، وكلها خلصت يوم الخميس.',
    'عندك درج في المطبخ فيه كل شواحن العالم، ولا واحد يشحن جوالك.',
  ],
  elder: [
    'gk:[تحكي|تحكين] لأحفادك عن أيام زمان، وهم يصورونك سناب.',
    'خط جوالك كبير لدرجة إن الجيران يقرون رسايلك من الشباك.',
    'لك كرسي محدد في المجلس، ومحد يتجرأ يجلس عليه.',
    '[زرعت|زرعتي] نخلة قبل ٣٠ سنة، وتمرها الحين يتوزع على العايلة كلها.',
  ],
};

const HABIT_LINES = {
  kid: {
    night: '[تسهر|تسهرين] على الآيباد تحت البطانية لين يطفي أبوك الراوتر.',
    nightfood: '[تفتح|تفتحين] الثلاجة بالليل على أطراف أصابعك، والثلاجة تفضحك بصوتها.',
    procrast: 'واجبات الإجازة [تحلها|تحلينها] ليلة الدوام.',
    impulse: 'مصروفك كله يروح على بطاقات وألعاب من البقالة.',
    phone: 'آيباد أخوك صار حقك بوضع اليد.',
    roadrage: '[تعصب|تعصبين] إذا أحد سبقك في الدراجة.',
  },
  big: {
    night: 'آخر مرة [شفت|شفتي] الشروق كان لأنك ما [نمت|نمتي].',
    nightfood: 'المطعم اللي جنبكم يعرف طلبك من صوتك.',
    procrast: 'عندك موعد أسنان [مأجله|مأجلته] من ٣ سنين.',
    impulse: 'في مطبخك ثلاث قلايات هوائية، وحدة منها ما انفتحت.',
    phone: 'عندك ٤٧ قروب واتساب، مكتوم منها ٤٥.',
    roadrage: 'عندك مخالفة ساهر غالية لدرجة إنك [تفكر|تفكرين] تبروزها.',
  },
};

const TRAIT_LINES = {
  social: { kid: 'عندك ثلاث [أصدقاء مقربين، وكل أسبوع واحد منهم|صديقات مقربات، وكل أسبوع وحدة منهن] [زعلان|زعلانة] منك.', big: 'كل خميس جلسة مع [الربع|الصديقات]، وكل جمعة غدا عند الأهل.' },
  curious: { kid: '[تسأل|تسألين] أمك ٢٠٠ سؤال باليوم، وآخرها دايم «ليش؟».', big: '[تقرأ|تقرأين] عن كل شي، وآخر شي [قريت|قريتي] عنه: كيف تنام البطاريق.' },
  adventurous: { kid: '[طحت|طحتي] من الدراجة ٧ مرات هالسنة، والركبة صارت خريطة.', big: '[سافرت|سافرتي] لأبها مرة بدون حجز، و[نمت|نمتي] في السيارة.' },
  stingy: { kid: 'حصالتك مقفلة بقفل، والمفتاح مخبى في مكان ما [تتذكره|تتذكرينه].', big: '[تحتفظ|تحتفظين] بأكياس البقالة في كيس أكياس البقالة.' },
  showoff: { kid: '[تقول|تقولين] [لعيال|لبنات] الفصل إن أبوك يعرف لاعب الهلال.', big: 'صورة سيارتك في الحالة أكثر من صورتك [انت|انتي].' },
  ambitious: { kid: '[تبي|تبين] [تصير|تصيرين] [طيار|طيارة] و[دكتور|دكتورة] و[يوتيوبر|يوتيوبرة] بنفس الوقت.', big: 'عندك دفتر أفكار مشاريع، أوله مطعم وآخره تطبيق.' },
};

// الشغل حسب التخصص: [المسمى، المسمى للمؤنث، أقل راتب، أعلى راتب]
const MAJORS = [
  ['هندسة', 'مهندس', 'مهندسة', 9000, 13000],
  ['علوم حاسب', 'مبرمج', 'مبرمجة', 8000, 12500],
  ['تمريض', 'ممرض', 'ممرضة', 7000, 10000],
  ['محاسبة', 'محاسب', 'محاسبة', 6500, 9000],
  ['إدارة أعمال', 'موظف بنك', 'موظفة بنك', 7000, 10000],
  ['تربية', 'معلم', 'معلمة', 7000, 9500],
];
const HS_JOBS = [
  ['بائع في محل جوالات', 'بائعة في محل عطور', 4000, 5500],
  ['موظف استقبال في فندق', 'موظفة استقبال في مستشفى', 4500, 6000],
  ['مندوب توصيل', 'كاشيرة في سوبرماركت', 4000, 5000],
];

const SEEDS = {
  child: [['kid_friend', 'صديق الطفولة يرجع بعد سنين'], ['vase', 'سر المزهرية ينكشف'], ['teacher', 'معلم الفصل يتذكرك يوم']],
  teen: [['teacher', 'معلم يتذكرك وينفعك'], ['channel', 'القناة القديمة تنحفر'], ['crush_rumor', 'إشاعة الفصل ترجع']],
  grown: [['loan_friend', 'صديق قديم مستلف ٢٠٠٠ ريال'], ['forgotten_sub', 'اشتراك منسي يخصم كل شهر'], ['old_cv', 'شركة قديمة محتفظة بسيرتك'], ['land', 'أرض رخيصة عرضوها عليك ورفضت']],
};

function kidsPhrase(s, d) {
  const a = s ? count(s, 'ولد واحد', 'ولدين', 'أولاد', 'ولد') : '';
  const b = d ? count(d, 'بنت وحدة', 'بنتين', 'بنات', 'بنت') : '';
  return [a, b].filter(Boolean).join(' و');
}

// حدود اختيارات اللاعب حسب العمر
export function pastLimits(age) {
  const grown = age >= 18;
  return {
    grown,
    maxKids: age < 20 ? 0 : Math.min(10, Math.floor((age - 19) / 1.5)),
    works: !grown ? [] : [['job', '[موظف|موظفة]'], ['biz', '[صاحب|صاحبة] مشروع'], ['jobless', '[أدور|أدور] وظيفة'], ...(age <= 35 ? [['student', '[طالب|طالبة] جامعة']] : []), ...(age >= 45 ? [['retired', '[متقاعد|متقاعدة]']] : [])],
    houses: !grown ? [] : [['family', 'مع أهلي'], ['rent', 'إيجار'], ['own', 'بيت ملك']],
  };
}

function sibsPhrase(bros, sis, g) {
  const a = bros ? count(bros, 'أخ واحد', 'أخوين', 'إخوان', 'أخ') : '';
  const b = sis ? count(sis, 'أخت وحدة', 'أختين', 'أخوات', 'أخت') : '';
  return [a, b].filter(Boolean).join(' و') || gx('[وحيد|وحيدة] أهلك', g);
}

export function writePast(p, place, o = {}) {
  const g = p.gender;
  const t = (s) => gx(s, g);
  const age = p.age;
  const st = stageOf(age).key;
  const bg = p.background;
  const bgMul = { rich: 2.2, mid: 1, poor: 0.35 }[bg];
  const has = (k) => p.traits.includes(k);
  const story = [];
  const facts = [];
  let cash = 0;
  const debts = [];
  let job = null;
  let salary = 0;
  let married = false;
  let kids = 0;
  let sons = 0;
  const bros = o.bros ?? rint(0, 3);
  const sis = o.sis ?? rint(0, 2);
  let daughters = 0;
  const info = { kind: 'school', edu: 'school', major: null, title: null, sibs: 0, friend: null, house: 'family', grandkids: 0, perf: 55 };

  if (st === 'child' || st === 'teen') {
    const grade = gradeOf(age);
    const sibs = bros + sis;
    const friend = pick(FRIENDS[g === 'f' ? 'f' : 'm']);
    info.sibs = sibs;
    info.friend = friend;
    story.push(t(`عمرك ${ar(age)}، [تدرس|تدرسين] ${grade} في ${place.name}، و[صديقك|صديقتك] [المقرب|المقربة] ${friend}.`));
    facts.push(['🎒', 'الدراسة', grade]);
    facts.push(['👨‍👩‍👧', 'الإخوان', sibsPhrase(bros, sis, g)]);
    if (st === 'child') {
      cash = roundTo(rint(60, 160) * bgMul, 5);
      facts.push(['🪙', 'المصروف', `${SAR(roundTo(rint(25, 45) * bgMul, 5))} بالأسبوع`]);
    } else {
      cash = roundTo(rint(250, 700) * bgMul, 10);
      const level = has('ambitious') ? pick(['ممتاز', 'ممتاز', 'جيد جداً']) : has('lazy') ? pick(['جيد', 'على الحافة']) : pick(['جيد جداً', 'جيد', 'ممتاز']);
      facts.push(['📊', 'المستوى', level]);
      info.perf = { 'ممتاز': 80, 'جيد جداً': 65, 'جيد': 50, 'على الحافة': 30 }[level];
      if (age >= 15 && (bg === 'poor' || has('ambitious')) && chance(0.6)) {
        const earned = rint(10, 18) * 100;
        cash += earned;
        story.push(t(`[اشتغلت|اشتغلتي] الصيف الماضي في ${pick(['محل عصيرات', 'مكتبة الحي', 'محل ألعاب في المول'])}، و[جمعت|جمعتي] ${SAR(earned)}.`));
      }
    }
  } else {
    // شاب وفوق: الدراسة والشغل
    let edu;
    let student = false;
    const degreeP = { rich: 0.8, mid: 0.65, poor: 0.45 }[bg] + (has('ambitious') ? 0.1 : 0) - (has('lazy') ? 0.1 : 0);
    const major = pick(MAJORS);
    if (o.work ? o.work === 'student' : st === 'youth' && age <= 22 && chance(0.6)) {
      student = true;
      Object.assign(info, { kind: 'student', edu: 'hs', major: major[0] });
      edu = `طالب ${major[0]}`;
      story.push(t(`عمرك ${ar(age)}، [تدرس|تدرسين] ${major[0]} في جامعة ${place.name === 'الرياض' ? 'الملك سعود' : place.name}.`));
      edu = t(`[طالب|طالبة] ${major[0]}`);
      cash = roundTo(rint(800, 2500) * bgMul, 50);
    } else {
      const degree = age >= 22 && chance(degreeP);
      edu = degree ? `بكالوريوس ${major[0]}` : 'ثانوي';
      Object.assign(info, { edu: degree ? 'degree' : 'hs', major: degree ? major[0] : null });
      const seniority = st === 'youth' ? 1 : st === 'adult' ? 1.45 + rint(0, 3) / 10 : 1.7;
      const placeMul = 0.9 + place.cost * 0.1;
      const jobless = o.work ? o.work === 'jobless' : chance(place.jobs <= 2 ? 0.18 : 0.08) && st !== 'elder';
      if (o.work ? o.work === 'retired' : st === 'elder' && (age >= 60 ? chance(0.9) : chance(0.25))) {
        const base = degree ? rint(major[3], major[4]) : rint(4500, 6000);
        salary = roundTo(base * 1.6 * 0.65, 100);
        job = t(`[متقاعد|متقاعدة]، [كنت|كنتي] ${degree ? (g === 'f' ? major[2] : major[1]) : (g === 'f' ? 'موظفة' : 'موظف')}`);
        facts.push(['🧓', 'الشغل', t('[متقاعد|متقاعدة]')]);
        Object.assign(info, { kind: 'retired', title: degree ? (g === 'f' ? major[2] : major[1]) : (g === 'f' ? 'موظفة' : 'موظف') });
        facts.push(['💵', 'التقاعد', `${SAR(salary)} بالشهر`]);
      } else if (jobless) {
        job = t('[تدور|تدورين] وظيفة');
        facts.push(['🔎', 'الشغل', job]);
        info.kind = 'jobless';
      } else if (o.work ? o.work === 'biz' : st !== 'youth' && (has('ambitious') || has('adventurous')) && chance(0.35)) {
        const biz = pick(['محل قهوة', 'مغسلة سيارات', 'متجر عبايات أونلاين', 'مطعم برجر صغير', 'مؤسسة صيانة']);
        salary = roundTo(rint(6000, 16000) * placeMul, 500);
        job = t(`[صاحب|صاحبة] ${biz}`);
        facts.push(['🏪', 'الشغل', job]);
        Object.assign(info, { kind: 'biz', title: biz });
        facts.push(['💵', 'الدخل', `حوالي ${SAR(salary)} بالشهر، ويتغير`]);
      } else if (degree) {
        salary = roundTo(rint(major[3], major[4]) * seniority * placeMul, 250);
        job = g === 'f' ? major[2] : major[1];
        Object.assign(info, { kind: 'job', title: job });
        facts.push(['💼', 'الشغل', job]);
        facts.push(['💵', 'الراتب', `${SAR(salary)} بالشهر`]);
      } else {
        const hs = pick(HS_JOBS);
        salary = roundTo(rint(hs[2], hs[3]) * Math.min(seniority, 1.4) * placeMul, 250);
        job = g === 'f' ? hs[1] : hs[0];
        Object.assign(info, { kind: 'job', title: job });
        facts.push(['💼', 'الشغل', job]);
        facts.push(['💵', 'الراتب', `${SAR(salary)} بالشهر`]);
      }

      // الزواج والعيال
      const marryP = st === 'youth' ? Math.max(0, Math.min(0.7, (age - 21) * 0.09)) : st === 'adult' ? 0.85 : 0.9;
      married = o.married ? o.married === 'yes' : chance(marryP);
      if (married) {
        if (o.sons != null || o.daughters != null) {
          sons = o.sons || 0;
          daughters = o.daughters || 0;
        } else {
          const maxKids = st === 'youth' ? Math.max(0, Math.floor((age - 22) / 2)) : st === 'adult' ? 5 : 6;
          kids = Math.min(maxKids, st === 'youth' ? rint(0, 3) : rint(1, maxKids));
          for (let i = 0; i < kids; i++) if (chance(0.5)) sons++; else daughters++;
        }
        kids = sons + daughters;
      }

      let intro = `عمرك ${ar(age)}، ${job || ''} في ${place.name}`;
      if (married) intro += kids ? t(`، [متزوج|متزوجة] وعندك ${kidsPhrase(sons, daughters)}`) : t('، [متزوج|متزوجة] من فترة قريبة');
      else intro += t('، و[عزوبي|عزباء] للحين');
      story.push(intro + '.');

      // الديون والسكن
      if (salary && st !== 'elder' && chance(0.45)) {
        const left = roundTo(rint(15, 70) * 1000, 1000);
        debts.push(['قرض سيارة', left]);
        story.push(t(`عليك قرض سيارة، باقي منه ${SAR(left)}.`));
      }
      if ((has('showoff') || p.habit === 'impulse') && salary && st !== 'elder' && chance(0.5)) {
        const left = roundTo(rint(8, 40) * 1000, 1000);
        debts.push(['قرض شخصي', left]);
        story.push(t(`${debts.length > 1 ? 'و' : ''}[أخذت|أخذتي] قرض شخصي «صغير» عشان ${pick(['السفرة', 'الجوال الجديد', 'الكنب الجديد', 'العرس'])}، باقي منه ${SAR(left)}.`));
      }
      if (st !== 'youth') {
        const own = st === 'elder' ? chance(0.8) : chance(bg === 'rich' ? 0.6 : 0.4);
        info.house = own ? (st === 'adult' && chance(0.6) ? 'mortgage' : 'own') : 'rent';
        facts.push(['🏠', 'السكن', { mortgage: 'بيت ملك، وعليه قسط', own: 'بيت ملك', rent: 'إيجار' }[info.house]]);
      }
      if (st === 'elder' && age >= 55 && married && kids) {
        const gk = rint(1, Math.min(14, (age - 50) * 2));
        info.grandkids = gk;
        facts.push(['🧒', 'الأحفاد', gk === 1 ? 'حفيد واحد' : gk === 2 ? 'حفيدين' : `${ar(gk)} أحفاد`]);
        story.push(t(`الدكتور قال لك [خفف|خففي] السكر، و[خففته|خففتيه] من ثلاث ملاعق لملعقتين ونص.`));
      }

      // المدخرات
      let months = rint(0, st === 'youth' ? 5 : 14);
      if (has('stingy')) months += rint(4, 10);
      if (p.habit === 'impulse' || has('showoff')) months = Math.floor(months / 3);
      cash = roundTo(Math.max(300, (salary || 3000) * months * 0.45 * (bg === 'rich' ? 1.6 : bg === 'poor' ? 0.7 : 1)), 100);
    }
    if (student && o.married === 'yes') {
      married = true;
      sons = o.sons || 0;
      daughters = o.daughters || 0;
      kids = sons + daughters;
      story.push(t(kids ? `[متزوج|متزوجة] وعندك ${kidsPhrase(sons, daughters)}، و[تذاكر|تذاكرين] بين الرضاعة والواجبات.` : '[متزوج|متزوجة] و[تدرس|تدرسين]، والمذاكرة صارت على صوت الغسالة.'));
    }
    facts.push(['👨‍👩‍👧', 'الإخوان', sibsPhrase(bros, sis, g)]);
    facts.unshift(['🎓', 'الدراسة', edu]);
    if (student) facts.push(['💼', 'الشغل', t('[متفرغ|متفرغة] للدراسة')]);
    facts.push(['💍', 'الحالة', married ? (kids ? t(`[متزوج|متزوجة]، ${kidsPhrase(sons, daughters)}`) : t('[متزوج|متزوجة]')) : t('[عزوبي|عزباء]')]);
  }

  // ذكريات، وعادة، وصفة
  const hasGk = facts.some((f) => f[1] === 'الأحفاد');
  const ok = { job: !!salary, nojob: !salary && !!job, gk: hasGk };
  const pool = MEMORIES[st].filter((m) => {
    const c = m.match(/^(\w+):/);
    return !c || ok[c[1]];
  }).map((m) => m.replace(/^\w+:/, ''));
  const nMem = st === 'child' ? 3 : 2;
  for (let i = 0; i < nMem && pool.length; i++) story.push(t(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]));
  const big = age >= 13 ? 'big' : 'kid';
  story.push(t(HABIT_LINES[big][p.habit]));
  const tl = p.traits.map((k) => TRAIT_LINES[k]).filter(Boolean);
  if (tl.length) story.push(t(pick(tl)[big]));

  for (const [name, amount] of debts) facts.push(['🧾', name, SAR(amount)]);

  const seedPool = SEEDS[st === 'child' ? 'child' : st === 'teen' ? 'teen' : 'grown'];
  const seeds = [pick(seedPool)].map(([key, text]) => ({ key, text, delay: rint(2, 10) }));

  if (st === 'youth') info.house = married ? 'rent' : 'family';
  if (o.house && age >= 18) {
    info.house = o.house;
    const f = facts.find((x) => x[1] === 'السكن');
    const word = { family: 'مع الأهل', rent: 'إيجار', own: 'بيت ملك', mortgage: 'بيت ملك، وعليه قسط' }[o.house];
    if (f) f[2] = word; else facts.push(['🏠', 'السكن', word]);
  }
  info.bros = bros;
  info.sis = sis;
  return { story, facts, cash, job, salary, married, kids, sons, daughters, debts, seeds, info };
}
