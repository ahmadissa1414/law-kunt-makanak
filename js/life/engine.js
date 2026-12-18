// محرك الحياة: الحالة، ومرور السنة، والأنظمة السبعة، والبذور، والأفعال.
import { stageOf, REGIONS, NARRATORS } from '../data.js';
import { defaultLook, SCARVES } from '../avatar.js';
import { gx, px, ar, SAR, pick, chance, rint, roundTo, clamp } from '../text.js';

export const NAMES = {
  m: ['سعد', 'محمد', 'عبدالله', 'فهد', 'خالد', 'سلطان', 'ناصر', 'تركي', 'بدر', 'ماجد', 'عمر', 'يوسف', 'راشد', 'سامي'],
  f: ['هيا', 'نورة', 'سارة', 'مها', 'ريم', 'لطيفة', 'منيرة', 'أمل', 'شهد', 'جود', 'لمى', 'غلا', 'دانة', 'رهف'],
};

export const ROLE = {
  father: 'أبوك', mother: 'أمك', sib: ['أخوك', 'أختك'], spouse: ['زوجك', 'زوجتك'], kid: ['ولدك', 'بنتك'], friend: ['صديقك', 'صديقتك'],
};

let pid = 0;
const newId = () => `p${Date.now().toString(36)}${(++pid).toString(36)}`;

export const T = (L, s) => gx(s, L.p.gender);
export const stage = (L) => stageOf(L.age).key;
export const isKid = (L) => L.age < 13;
export const person = (L, id) => L.people.find((x) => x.id === id);
export const alive = (L, role) => L.people.filter((x) => x.alive && (!role || x.role === role));
export const spouse = (L) => L.people.find((x) => x.role === 'spouse' && x.alive);
export const kids = (L) => alive(L, 'kid');
export const roleName = (x) => {
  const r = ROLE[x.role];
  return Array.isArray(r) ? r[x.gender === 'f' ? 1 : 0] : r;
};

function makePerson(role, gender, age, skin, extra = {}) {
  const look = defaultLook(gender, age);
  look.skin = clamp(skin + rint(-1, 1), 0, 3);
  look.hair = rint(0, 2);
  if (gender === 'm') { look.head = age < 14 ? 'none' : pick(['shemagh', 'shemagh', 'ghutra', 'none']); look.beard = age >= 22 ? rint(1, 2) : 0; }
  else { look.scarf = rint(0, SCARVES.length - 1); look.dress = rint(0, 3); }
  look.glasses = age > 50 && chance(0.4);
  return { id: newId(), role, gender, age, alive: true, rel: rint(55, 75), look, name: pick(NAMES[gender]), ...extra };
}

// ---------- بداية الحياة ----------

export function startLife(profile, past) {
  const p = profile;
  const age = p.age;
  const info = past.info || {};
  const region = REGIONS.find((r) => r.key === p.region);
  const city = region.places.find((c) => c.name === p.city) || region.places[0];
  const has = (k) => p.traits.includes(k);
  const lid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const L = {
    v: 1, lid, fam: p.fam || lid, pace: p.pace || 2, dream: p.dream || null, p, age, year: 0, born: p.born || new Date().getFullYear() - age,
    city: { name: city.name, region: region.name, cost: city.cost, jobs: city.jobs },
    cash: past.cash,
    debts: past.debts.map(([name, left]) => ({ name, left, pay: roundTo(Math.max(6000, left / 5), 500) })),
    inv: [],
    work: { kind: info.kind || 'school', title: info.title, salary: past.salary || 0, years: info.kind === 'student' ? rint(0, 2) : rint(1, 6), perf: info.perf || 55, edu: info.edu || 'school', major: info.major },
    st: {
      health: clamp(88 - Math.max(0, age - 45) * 0.9 - (['night', 'nightfood'].includes(p.habit) ? 4 : 0) + rint(-4, 4)),
      happy: 60 + rint(-5, 5),
      rep: clamp(45 + (has('social') ? 10 : 0) + (has('kind') ? 8 : 0) + (has('showoff') ? 4 : 0) - (has('angry') ? 8 : 0) + rint(-5, 5)),
      stress: clamp(30 + (info.kind === 'jobless' ? 20 : 0) + (past.debts.length ? 10 : 0)),
    },
    habit: { key: p.habit, power: 70 },
    house: info.house || 'family',
    people: [], narr: {},
    tp: 0, seeds: [], done: {}, flags: {}, queue: [], log: [], later: [], sum: null,
    trips: 0, goodSeeds: 0, gifts: 0, bizYears: info.kind === 'biz' ? rint(2, 8) : 0, wealth50: null, peak: 0,
    dead: null, ending: null,
  };
  const skin = p.look.skin ?? 1;

  // الأهل: يعيشون غالباً إذا اللاعب صغير
  const fAge = age + rint(26, 36);
  const mAge = age + rint(22, 30);
  const aliveP = (a) => (a < 70 ? 0.97 : a < 80 ? 0.7 : a < 90 ? 0.35 : 0.05);
  const father = makePerson('father', 'm', fAge, skin);
  const mother = makePerson('mother', 'f', mAge, skin);
  father.alive = chance(aliveP(fAge));
  mother.alive = chance(aliveP(mAge));
  L.people.push(father, mother);

  // الإخوان: اللي اختاره اللاعب، وإلا عشوائي
  let sg;
  if (info.bros != null || info.sis != null) sg = [...Array(info.bros || 0).fill('m'), ...Array(info.sis || 0).fill('f')];
  else { const n = age < 18 ? info.sibs ?? rint(0, 3) : rint(0, 4); sg = Array.from({ length: Math.min(n, 4) }, () => (chance(0.5) ? 'm' : 'f')); }
  for (const g of sg) L.people.push(makePerson('sib', g, clamp(age + rint(-6, 6), 1, 90), skin));

  if (past.married) {
    const sg = p.gender === 'm' ? 'f' : 'm';
    const sp = makePerson('spouse', sg, clamp(age + (sg === 'f' ? rint(-6, 0) : rint(0, 6)), 18, 95), skin);
    sp.rel = rint(60, 80);
    L.people.push(sp);
    const kg = past.sons != null ? [...Array(past.sons).fill('m'), ...Array(past.daughters || 0).fill('f')].sort(() => Math.random() - 0.5) : Array.from({ length: past.kids }, () => (chance(0.5) ? 'm' : 'f'));
    const used = new Set();
    kg.forEach((g, i) => {
      const ka = clamp(age - 24 - i * rint(1, 3) - rint(0, 3), 0, 70);
      const k = makePerson('kid', g, ka, skin);
      for (let n = 0; n < 10 && used.has(k.name); n++) k.name = pick(NAMES[g]);
      used.add(k.name);
      L.people.push(k);
    });
  }
  if (info.friend) L.people.push(makePerson('friend', p.gender, age, skin, { name: info.friend }));

  // الرواة: الجد والجدة كبار، والأعمام والأخوال أكبر من اللاعب بجيل، وبنت العم قريبة من عمره
  for (const k of Object.keys(NARRATORS)) {
    const nAge = k === 'jadda' || k === 'qurshain' ? age + rint(48, 56) : k === 'trend' ? age + rint(-3, 4) : age + rint(22, 32);
    L.narr[k] = { rel: rint(45, 65), age: nAge, alive: chance(aliveP(nAge)) };
  }
  L.narr.trend.alive = true;
  L.narr.maqult.alive = true;

  // بذور الماضي، وبذرة العادة السيئة الطويلة
  for (const s of past.seeds || []) plant(L, s.key, [s.delay, s.delay + 4], 0.8, 'ماضيك');
  if (['night', 'nightfood'].includes(p.habit) && age < 55) plant(L, 'habit_sugar', [12, 18], 0.75, p.habit === 'night' ? 'السهر' : 'أكل الليل');

  L.tp = tpFor(L);
  L.peak = netWorth(L);
  return L;
}

// ---------- أدوات ----------

export const hist = (L) => (L.h ||= { debtYears: 0, joblessYears: 0, retiredYears: 0, stressYears: 0, calmYears: 0, happyYears: 0, healthyYears: 0, maxJob: 0, jobs: 0, married: false, maxKids: 0, maxDebt: 0 });
export const acts = (L, id) => L.acts?.[id] || 0;

export const tpFor = (L) => (isKid(L) ? 3 : 5);

export function fx(L, o = {}) {
  for (const k of ['health', 'happy', 'rep', 'stress']) if (o[k]) L.st[k] = clamp(L.st[k] + o[k]);
  if (o.perf) L.work.perf = clamp(L.work.perf + o.perf);
  if (o.cash) L.cash = Math.round(L.cash + o.cash);
  if (o.rel) for (const [who, n] of Object.entries(o.rel)) relTo(L, who, n);
  if (L.age < 18) L.st.health = Math.max(L.st.health, 25);
}

// يعدّل العلاقة مع شخص أو دور أو راوي
export function relTo(L, who, n) {
  if (L.narr[who]) { L.narr[who].rel = clamp(L.narr[who].rel + n); return; }
  const list = L.people.filter((x) => x.alive && (x.id === who || x.role === who || (who === 'family' && ['father', 'mother', 'sib', 'spouse', 'kid'].includes(x.role))));
  for (const x of list) x.rel = clamp(x.rel + n);
}

export function plant(L, key, [a, b], p = 0.7, from = '', data = {}) {
  L.seeds.push({ key, at: L.age + rint(a, b), until: L.age + b + 6, p, from, data, planted: L.age });
}

export const later = (L, s) => L.later.push(s);

// يسجل القرار المهم عشان «أفضل قرار وأسوأ قرار» في النهاية
export const note = (L, text, score) => L.log.push({ age: L.age, text, score });

export function pay(L, amount, debtName = 'قرض شخصي') {
  if (L.cash >= amount) { L.cash -= amount; return false; }
  const short = amount - Math.max(0, L.cash);
  L.cash = 0;
  addDebt(L, debtName, short);
  return true;
}

export function addDebt(L, name, amount) {
  const d = L.debts.find((x) => x.name === name);
  if (d) { d.left += amount; d.pay = roundTo(Math.max(d.pay, d.left / 5), 500); }
  else L.debts.push({ name, left: Math.round(amount), pay: roundTo(Math.max(3000, amount / 5), 500) });
}

export const debtTotal = (L) => L.debts.reduce((a, d) => a + d.left, 0);
export const invTotal = (L) => L.inv.reduce((a, x) => a + x.amount, 0);
export const netWorth = (L) => L.cash + invTotal(L) - debtTotal(L) + (L.flags.land ? L.flags.land : 0);

export function repPhrase(L) {
  const r = L.st.rep;
  if (L.age < 13) return r >= 60 ? T(L, '[ولد|بنت] مؤدب[|ة] والكل يمدحك') : r >= 35 ? T(L, '[ولد طيب بس شقي|بنت طيبة بس شقية]') : T(L, 'المدرسة تعرف اسمك… من كثر الشكاوي');
  if (r >= 80) return 'اسمك يسبقك';
  if (r >= 62) return 'الناس تمدحك بالمجالس';
  if (r >= 42) return T(L, 'معروف[|ة] بالطيب');
  if (r >= 25) return 'اسمك عادي، محد يذكرك';
  return 'الناس تتكلم عنك… وما يمدحون';
}

export function mood(L) {
  const { health, happy, stress } = L.st;
  if (health < 30) return 'tired';
  if (stress > 80) return 'angry';
  if (happy < 35) return 'sad';
  if (happy > 62 && health > 45) return 'happy';
  return 'neutral';
}

export const MOOD_WORD = { happy: '[مبسوط|مبسوطة]', neutral: '[رايق|رايقة]', sad: '[زعلان|زعلانة]', tired: '[تعبان|تعبانة]', angry: '[معصّب|معصّبة]' };

export function jobLine(L) {
  const w = L.work;
  return {
    school: () => `[يدرس|تدرس] في المدرسة`,
    student: () => `[طالب|طالبة] جامعة${w.major ? ` (${w.major})` : ''}`,
    job: () => `${w.title}، ${SAR(w.salary)} بالشهر`,
    biz: () => `[صاحب|صاحبة] ${w.title}`,
    jobless: () => `[يدور|تدور] وظيفة`,
    retired: () => `[متقاعد|متقاعدة]، ${SAR(w.salary)} بالشهر`,
    gap: () => 'سنة راحة',
  }[w.kind]?.() || '';
}

// ---------- مرور السنة ----------

export function newYear(L, pickEvents) {
  const before = { ...L.st, cash: L.cash, net: netWorth(L) };
  const lines = [];
  L.year++;
  L.age++;
  L.later = [];
  for (const x of L.people) if (x.alive) x.age++;
  for (const n of Object.values(L.narr)) n.age++;
  const st = stage(L);
  const w = L.work;
  const has = (k) => L.p.traits.includes(k);

  // الدخل
  let inc = 0;
  if (w.kind === 'job') inc = w.salary * 12;
  else if (w.kind === 'retired') inc = w.salary * 12;
  else if (w.kind === 'biz') {
    const luck = 0.55 + Math.random() * 0.9 + (w.perf - 50) / 120;
    inc = Math.round(w.salary * 12 * luck);
    L.bizYears++;
    if (luck < 0.75) lines.push(T(L, 'سنة صعبة على مشروعك، والزباين قلّوا.'));
    else if (luck > 1.25) lines.push(T(L, 'مشروعك ماشي فوق الريح هالسنة!'));
  } else if (w.kind === 'student') inc = 990 * 12;
  else if (w.kind === 'school') inc = { rich: 2400, mid: 1000, poor: 350 }[L.p.background] * (L.age < 13 ? 1 : 1.6);

  // المصاريف
  const c = L.city.cost;
  let exp = 0;
  if (w.kind === 'school' || (w.kind === 'student' && L.house === 'family') || (L.house === 'family' && L.age < 30 && w.kind !== 'job')) exp = Math.round(inc * 0.75);
  else {
    exp = 16000 * c;
    if (spouse(L)) exp += 12000 * c;
    exp += kids(L).filter((k) => k.age < 22).length * 7000 * c;
    if (L.house === 'rent') exp += 26000 * c;
    if (L.house === 'family') exp += 4000;
    if (L.p.habit === 'impulse') exp *= 1.2;
    if (has('showoff')) exp *= 1.12;
    if (has('stingy')) exp *= 0.85;
    if (L.age >= 60) exp *= 0.85;
    // المصاريف تكبر مع الدخل: كل ما زاد الراتب زادت «الضروريات»
    const style = has('stingy') ? 0.7 : L.p.habit === 'impulse' || has('showoff') ? 0.95 : 0.86;
    exp = Math.round(Math.max(exp, inc * style));
    if (L.flags.thrift === L.age - 1) { exp = Math.round(exp * 0.88); lines.push(T(L, 'شد الحزام نفع: المصاريف نزلت هالسنة.')); }
  }

  // الديون
  let paid = 0;
  for (const d of L.debts) {
    if (d.name === 'بطاقة ائتمان' && d.left < 150000) d.left = Math.round(d.left * 1.12);
    const amt = Math.min(d.left, d.pay);
    d.left -= amt;
    paid += amt;
  }
  const closed = L.debts.filter((d) => d.left <= 0);
  for (const d of closed) lines.push(T(L, `[خلّصت|خلّصتي] ${d.name}! أخيراً.`));
  L.debts = L.debts.filter((d) => d.left > 0);

  // الاستثمارات
  for (const x of L.inv) {
    const r = { deposit: 0.035, stocks: (Math.random() - 0.4) * 0.5, gold: (Math.random() - 0.3) * 0.22, partner: (Math.random() - 0.45) * 0.7 }[x.kind] ?? 0;
    x.amount = Math.max(0, Math.round(x.amount * (1 + r)));
  }
  L.inv = L.inv.filter((x) => x.amount > 0);

  L.cash += inc - exp - paid;
  if (L.cash < 0) {
    addDebt(L, 'بطاقة ائتمان', -L.cash);
    lines.push(T(L, 'المصاريف كانت أكثر من الدخل، والفرق صار على البطاقة الائتمانية.'));
    L.cash = 0;
    fx(L, { stress: 10, happy: -4 });
  }

  // الصحة
  const decay = L.age < 30 ? 0 : L.age < 45 ? rint(0, 2) : L.age < 60 ? rint(1, 3) : L.age < 75 ? rint(2, 5) : rint(4, 8);
  let dh = -decay;
  const hp = L.habit.power;
  if (L.habit.key && hp > 0) {
    if (['night', 'nightfood'].includes(L.habit.key)) dh -= hp > 40 ? 2 : 1;
    if (L.habit.key === 'phone') { dh -= 1; L.st.happy -= 1; }
    if (L.habit.key === 'procrast') L.work.perf -= 2;
    if (L.habit.key === 'roadrage') L.st.stress += 2;
  }
  if (L.st.stress > 70) dh -= 3;
  if (L.age < 30 && L.st.health < 70) dh += 3;
  fx(L, { health: dh });

  // الضغط والسعادة والسمعة والأداء
  const baseStress = { jobless: 60, job: 40, biz: 50, school: 28, student: 35, retired: 18, gap: 25 }[w.kind] ?? 35;
  const debtLoad = debtTotal(L) > Math.max(inc, 20000) ? 12 : 0;
  L.st.stress = clamp(Math.round(L.st.stress + (baseStress + debtLoad - L.st.stress) * 0.35));
  const rels = alive(L).filter((x) => x.role !== 'friend');
  const relAvg = rels.length ? rels.reduce((a, x) => a + x.rel, 0) / rels.length : 50;
  const target = 45 + (relAvg - 50) * 0.35 + (L.st.health - 60) * 0.2 - (L.st.stress - 40) * 0.25 + (has('calm') ? 5 : 0) + (has('sensitive') ? -3 : 0);
  L.st.happy = clamp(Math.round(L.st.happy + (target - L.st.happy) * 0.3));
  L.st.rep = clamp(Math.round(L.st.rep + (50 - L.st.rep) * 0.06));
  const perfBase = has('ambitious') ? 65 : has('lazy') ? 40 : 52;
  w.perf = clamp(Math.round(w.perf + (perfBase - w.perf) * 0.25 - (L.st.stress > 75 ? 4 : 0)));
  w.years++;

  // العلاقات تبرد إذا ما انتبهت لها
  for (const x of L.people) if (x.alive) x.rel = clamp(x.rel - (x.role === 'spouse' ? 3 : x.role === 'friend' ? 3 : 2));
  for (const n of Object.values(L.narr)) n.rel = clamp(n.rel - 1);

  // الأعمار: الكبار يرحلون بهدوء، والعيال يكبرون
  const deaths = [];
  for (const x of L.people) {
    if (!x.alive) continue;
    if (x.age > 68 && chance((x.age - 66) * 0.018)) { x.alive = false; deaths.push({ kind: 'person', id: x.id }); }
  }
  for (const [k, n] of Object.entries(L.narr)) {
    if (n.alive && n.age > 70 && chance((n.age - 68) * 0.02)) { n.alive = false; deaths.push({ kind: 'narr', key: k }); }
  }
  const sp = spouse(L);
  for (const k of kids(L)) if (k.age === 18) later(L, px(`${k.name} {صار عمره|صار عمرها} ١٨! الحين {يسوق ويطلب|تسوق وتطلب} فلوس بنزين.`, k.gender));

  // سجل الحياة: يستخدم في النهايات
  const h = hist(L);
  if (debtTotal(L) > 0) h.debtYears++;
  if (w.kind === 'jobless') h.joblessYears++;
  if (w.kind === 'retired') h.retiredYears++;
  if (L.st.stress >= 65) h.stressYears++;
  if (L.st.stress <= 30) h.calmYears++;
  if (L.st.happy >= 70) h.happyYears++;
  if (L.st.health >= 75) h.healthyYears++;
  if (w.kind === 'job') h.maxJob = Math.max(h.maxJob, w.years);
  if (sp) h.married = true;
  h.maxKids = Math.max(h.maxKids, kids(L).length);
  h.maxDebt = Math.max(h.maxDebt, debtTotal(L));

  // الثروة عند الخمسين، والقمة
  if (L.age === 50) L.wealth50 = netWorth(L);
  L.peak = Math.max(L.peak, netWorth(L));

  // البذور والمواقف
  L.queue = [];
  for (const d of deaths) L.queue.push({ id: 'death', data: d });
  const due = [];
  L.seeds = L.seeds.filter((s) => {
    if (L.age < s.at) return true;
    if (L.age > s.until) return false;
    due.push(s);
    return false;
  });
  L.queue.push(...pickEvents(L, due));

  // نهاية العمر
  const deathP = L.age >= 95 ? 1 : L.age >= 70 ? (L.age - 68) * 0.012 + (L.st.health < 30 ? 0.12 : 0) : 0;
  if (L.st.health <= 0 || (L.age >= 70 && chance(deathP))) L.dead = L.st.health <= 0 ? 'health' : 'age';

  L.tp = tpFor(L);
  L.sum = { inc, exp: exp + paid, lines, before, sp: !!sp };
  return L;
}

// تقديم كذا سنة مرة وحدة: السنين اللي بالنص هادية (بس القرارات القديمة والمواقف الإجبارية)،
// وأي موقف مهم يوقف التقديم
export function advance(L, pickEvents, k = 1, onYear = null) {
  const keep = [];
  const lines = [];
  const later = [];
  let inc = 0;
  let exp = 0;
  let before = null;
  let n = 0;
  for (let i = 0; i < k; i++) {
    const last = i === k - 1;
    newYear(L, (LL, due) => pickEvents(LL, due, !last));
    n++;
    onYear?.(L);
    keep.push(...L.queue);
    lines.push(...L.sum.lines);
    later.push(...L.later);
    inc += L.sum.inc;
    exp += L.sum.exp;
    before ||= L.sum.before;
    if (L.dead || (!last && L.queue.length)) break;
  }
  L.queue = keep;
  L.later = later;
  L.sum = { ...L.sum, inc, exp, lines, before, years: n };
  return L;
}

// ملخص السنة بعد ما تخلص المواقف
export function finishYear(L) {
  const s = L.sum;
  const out = [...s.lines, ...L.later];
  const dh = L.st.health - s.before.health;
  if (dh <= -6) out.push(T(L, '[حسيت|حسيتي] إنك [تعبان|تعبانة] أكثر من العادة هالسنة.'));
  else if (dh >= 6) out.push(T(L, 'صحتك أحسن من السنة اللي فاتت، وانت [حاس|حاسة] فيها.'));
  const dhap = L.st.happy - s.before.happy;
  if (dhap <= -8) out.push('السنة كانت ثقيلة على نفسيتك.');
  else if (dhap >= 8) out.push('من أحلى سنينك، والابتسامة ما فارقتك.');
  if (L.st.stress > 75) out.push(T(L, '[نايم|نايمة] قليل ومشدود[|ة] طول الوقت.'));
  s.out = out;
  s.net = netWorth(L) - s.before.net;
  return s;
}

// ---------- الأفعال (نقاط الوقت) ----------

export function actionsFor(L) {
  const w = L.work;
  const st = stage(L);
  const A = [];
  const kid = isKid(L);
  if (w.kind === 'school' || w.kind === 'student') A.push(['study', '📚', '[ذاكر|ذاكري] بجد']);
  if (w.kind === 'job') A.push(['work', '💼', '[اشتغل|اشتغلي] بجد']);
  if (w.kind === 'biz') A.push(['biz', '🏪', '[طوّر|طوّري] مشروعك']);
  if (['jobless', 'gap'].includes(w.kind) || (w.kind === 'job' && L.age < 60)) A.push(['hunt', '🔎', w.kind === 'job' ? '[دوّر|دوّري] وظيفة أحسن' : '[دوّر|دوّري] وظيفة']);
  if (kid) A.push(['play', '⚽', '[العب|العبي] برا']);
  else A.push(['gym', '🏃', 'رياضة']);
  A.push(['family', '👨‍👩‍👧', kid ? '[ساعد|ساعدي] أمك' : '[اقعد|اقعدي] مع أهلك']);
  if (!kid) A.push(['friends', '☕', '[اطلع مع الربع|اطلعي مع صديقاتك]']);
  if (L.age >= 16 && L.habit.key && L.habit.power > 0) A.push(['habit', '💪', '[عالج|عالجي] عادتك']);
  if (L.age >= 18) A.push(['invest', '📈', '[استثمر|استثمري]']);
  if (L.age >= 16) A.push(['travel', '✈️', '[سافر|سافري]']);
  if (L.age >= 18) A.push(['doctor', '🩺', 'فحص شامل']);
  if (L.age >= 18 && L.age < 60 && w.kind !== 'student') A.push(['course', '🎓', '[خذ|خذي] دورة']);
  if (kid) A.push(['ipad', '📱', '[العب|العبي] بالآيباد']);
  if (kid) A.push(['draw', '🖍️', '[ارسم|ارسمي] و[لون|لوني]']);
  if (L.age >= 8) A.push(['read', '📖', '[اقرأ|اقري] كتاب']);
  if (L.age >= 10) A.push(['hobby', '🎨', '[جرب|جربي] هواية']);
  if (L.age >= 12) A.push(['cook', '🍳', '[اطبخ|اطبخي] لأهلك']);
  if (L.age >= 14) A.push(['volunteer', '🤝', '[تطوع|تطوعي]']);
  if (L.age >= 18 && L.age < 65 && w.kind !== 'biz') A.push(['side', '💻', 'شغل جانبي']);
  if (L.age >= 16) A.push(['thrift', '🐷', '[شد|شدي] الحزام']);
  A.push(['rest', '😴', '[ارتاح|ارتاحي]']);
  if (kid) A.push(['cartoon', '📺', '[تفرج|تفرجي] كرتون']);
  if (kid) A.push(['bike', '🚲', '[سوق|سوقي] الدراجة']);
  if (L.age < 18) A.push(['piggy', '🪙', '[حوّش|حوّشي] مصروفك']);
  if (L.age >= 10 && L.age < 25) A.push(['gaming', '🎮', '[العب|العبي] بلايستيشن']);
  if (L.age >= 13 && L.age < 23) A.push(['tutor', '✏️', '[ساعد|ساعدي] زملاءك بالمذاكرة']);
  if (L.narr.jadda?.alive || L.narr.qurshain?.alive) A.push(['grand', '👵', '[زور|زوري] جدك وجدتك']);
  if (L.age >= 6 && L.age < 18) A.push(['quran', '📿', '[احضر|احضري] حلقة تحفيظ']);
  if (L.age >= 14) A.push(['content', '🎬', '[صوّر|صوّري] محتوى']);
  if (L.age >= 14) A.push(['clean', '🧹', '[رتب|رتبي] غرفتك وأغراضك']);
  if (spouse(L)) A.push(['spouse', '💑', `[اطلع مع زوجتك|اطلعي مع زوجك]`]);
  if (kids(L).some((k) => k.age < 18)) A.push(['kids', '🧸', '[العب|العبي] مع عيالك']);
  if (L.age >= 25 && L.house !== 'family') A.push(['home', '🛋️', '[جدد|جددي] البيت']);
  if (L.age >= 30) A.push(['majlis', '🫖', '[افتح|افتحي] المجلس للضيوف']);
  if (L.age >= 45) A.push(['garden', '🌴', '[اهتم|اهتمي] بالزرع']);
  if (L.age >= 18) A.push(['budget', '🧮', '[سو|سوي] ميزانية للبيت']);
  if (st === 'elder' && kids(L).length) A.push(['grandkids', '🧒', '[العب|العبي] مع الأحفاد']);
  return A.map(([id, icon, name]) => ({ id, icon, name }));
}

const TRIPS = [
  ['أبها', 3500, 'الضباب والجو البارد خلوك [تنسى|تنسين] الشغل.'],
  ['العلا', 5000, 'صورك مع الصخور صارت خلفية جوال العايلة كلها.'],
  ['دبي', 9000, '[رجعت|رجعتي] بشنطة زيادة كلها أشياء ما تحتاجها.'],
  ['جورجيا', 12000, '[أكلت|أكلتي] خبز بالجبن لين صار اسمك على المطعم.'],
  ['اليابان', 28000, '[ضعت|ضعتي] في محطة القطار ساعتين، وكانت أحلى ساعتين.'],
];

export function doAction(L, id, arg) {
  const w = L.work;
  const has = (k) => L.p.traits.includes(k);
  const t = (s) => T(L, s);
  L.tp--;
  (L.acts ||= {})[id] = (L.acts[id] || 0) + 1;
  switch (id) {
    case 'study': fx(L, { perf: 10, stress: 4, happy: -2 }); return t(pick(['[ذاكرت|ذاكرتي] بالمكتبة، و[اكتشفت|اكتشفتي] إن الصمت فيها مخيف.', '[حليت|حليتي] نماذج اختبارات سابقة، والسؤال الصعب طلع نفسه بالضبط.', '[ذاكرت|ذاكرتي] بطريقة البومودورو: ٢٥ دقيقة مذاكرة و٤٠ دقيقة جوال.', '[لخصت|لخصتي] المنهج بألوان، وصار الملخص أحلى من الكتاب.', '[قفلت|قفلتي] الجوال و[ذاكرت|ذاكرتي]، والدرجات بدت تحس فيك.', '[سهرت|سهرتي] على المذاكرة، و[المعلم لاحظ|المعلمة لاحظت].', '[ذاكرت|ذاكرتي] مع [صديقك|صديقتك] وطلعتوا أذكى من المنهج.', '[سويت|سويتي] جدول مذاكرة ملون، و[مشيت|مشيتي] عليه ثلاث أيام كاملة… إنجاز!', '[شرحت|شرحتي] الدرس لزملائك، و[اكتشفت|اكتشفتي] إن أحسن طريقة [تفهم|تفهمين] فيها: إنك [تشرح|تشرحين].']));
    case 'work': fx(L, { perf: 10, stress: 6 }); return t(pick(['[حضرت|حضرتي] ٦ اجتماعات كان ممكن تكون إيميل واحد.', 'مديرك قال «شغل ممتاز»… وعطاك شغل زيادة كمكافأة.', '[طلعت|طلعتي] آخر واحد من المكتب، حتى عامل النظافة سلّم عليك.', '[حليت|حليتي] مشكلة عجز عنها القسم كله، وصار اسمك «المنقذ».', '[شربت|شربتي] ٧ أكواب قهوة، والشغل خلص، والنوم راح.', '[قدمت|قدمتي] عرض قدام الإدارة بدون ما [تتلعثم|تتلعثمين]… إلا مرة.', '[جيت|جيتي] بدري و[رحت|رحتي] متأخر، ومديرك بدا يحفظ اسمك.', '[خلصت|خلصتي] مشروع كان معلق من سنة، والفريق صفق لك.', '[اشتغلت|اشتغلتي] زيادة، بس ظهرك بدا يشتكي.', '[رتبت|رتبتي] ملفات القسم كلها، والحين الكل يسألك وين الأشياء.', '[رديت|رديتي] على ١٢٠ إيميل في يوم واحد، والإيميل رقم ١٢١ كان «شكراً».']));
    case 'biz': fx(L, { perf: 10, stress: 7 }); w.salary = Math.min(60000, roundTo(w.salary * (1 + rint(2, 8) / 100), 100)); return t(pick(['[عدلت|عدلتي] المنيو و[حسنت|حسنتي] الخدمة، والزباين بدوا يرجعون.', '[سويت|سويتي] عرض «اشتر واحد والثاني علينا»، والزحمة وصلت للشارع.', '[فتحت|فتحتي] حساب للمشروع في السوشال، وأول متابع كان أمك.']));
    case 'hunt': return hunt(L);
    case 'gym': fx(L, { health: 6, happy: 3, stress: -6 }); return t(pick(['[رفعت|رفعتي] أوزان، وثاني يوم ما [قدرت|قدرتي] ترفع[|ين] الكوب.', '[ركضت|ركضتي] ٥ كيلو، والساعة الذكية صفقت لك.', '[سجلت|سجلتي] في تحدي ٣٠ يوم، و[كملت|كملتي] ٢٩… إنجاز.', '[سويت|سويتي] يوغا الصبح، والقطوة قلدتك.', '[لعبت|لعبتي] كورة مع ربعك، و[سجلت|سجلتي] هدف… في مرماكم.', '[تمرنت|تمرنتي] بانتظام، والدرج صار أسهل.', '[مشيت|مشيتي] كل يوم بعد المغرب، و[صرت|صرتي] [تعرف|تعرفين] كل قطاوة الحي.', '[دخلت|دخلتي] نادي و[صورت|صورتي] أول يوم، و[رحت|رحتي] بعدها فعلاً!', '[لعبت|لعبتي] بادل مع العايلة، والكل طلع خبير بعد أول ضربة.']));
    case 'play': fx(L, { health: 5, happy: 6 }); return t(pick(['[لعبت|لعبتي] كورة لين أذن المغرب، و[رجعت|رجعتي] للبيت بركبة مجروحة وابتسامة.', 'سويتوا سباق دراجات في الحارة، و[طلعت الثاني|طلعتي الثانية] من ثلاثة.', '[لعبت|لعبتي] غميمة، و[تخبيت|تخبيتي] زين لدرجة إن الكل نساك.']));
    case 'ipad': fx(L, { happy: 6, health: -3 }); if (L.habit.key === 'phone') L.habit.power += 8; return t(pick(['[خلصت|خلصتي] ثلاث ألعاب، وعيونك صارت مربعات.', '[بنيت|بنيتي] مدينة كاملة في اللعبة، وغرفتك للحين مكركبة.']));
    case 'family': relTo(L, 'family', 10); fx(L, { happy: 4, stress: -3 }); return t(isKid(L) ? pick(['[ساعدت|ساعدتي] أمك في المطبخ، وعطتك أكبر قطعة كيك.', '[رتبت|رتبتي] غرفتك بدون ما أحد يقول لك، وأمك ظنتك مريض[|ة].']) : pick(['جلسة عشا مع الأهل، وأبوك حكى نفس القصة للمرة المية… و[ضحكت|ضحكتي].', '[رحت|رحتي] مع أهلك البر، والشاهي على الحطب له طعم ثاني.', '[ودّيت|ودّيتي] أمك السوق، و[رجعت|رجعتي] بأكياس كثير ولا واحد منها لك.', 'سفرة غدا الجمعة، والكل يتكلم بنفس الوقت، ومحد يسمع أحد… وكانت أحلى جمعة.', 'لعبتوا كيرم مع العايلة، وأبوك غش وقال «هذي قوانين زمان».', '[رتبت|رتبتي] ألبوم صور قديم مع أهلك، وضحكتوا على تسريحات الثمانينات.', 'أمك علمتك وصفتها السرية… بشرط ما [تقولها|تقولينها] لأحد.']));
    case 'friends': relTo(L, 'friend', 12); fx(L, { happy: 6, stress: -5, rep: has('social') ? 4 : 2, cash: -rint(3, 12) * 100 }); return t(pick([L.p.gender === 'f' ? 'جمعة بنات وقهوة، والسوالف ما خلصت لين الفجر.' : 'سهرة استراحة وبلوت، و[خسرت|خسرتي] كل الصكات.', 'طلعتوا كشتة، و[انت اللي نسيت|انتي اللي نسيتي] الولاعة.', 'جربتوا مطعم جديد، والفاتورة كانت أكبر من الصحون.', 'سوّيتوا رحلة كشتة، والخيمة طارت قبل لا تنصب.', '[جلست|جلستي] مع الربع في الكوفي ٤ ساعات على كوب واحد.', 'لعبتوا «من الكذاب؟» و[انكشفت|انكشفتي] من أول جولة.', 'سولفتوا عن أيام المدرسة لين الفجر، وكل واحد يحلف إن قصته صح.']));
    case 'habit': {
      L.habit.power = Math.max(0, L.habit.power - (has('stubborn') ? 35 : 28));
      fx(L, { stress: 3 });
      if (L.habit.power === 0) { fx(L, { happy: 8, health: 4 }); note(L, t('[تخلصت|تخلصتي] من عادتك السيئة'), 6); return t('🎉 [تخلصت|تخلصتي] من عادتك السيئة نهائياً! حتى عمتك أم وصفة انبسطت.'); }
      return t(pick(['[قاومت|قاومتي] العادة أسبوع كامل، وبعدها [طحت|طحتي] مرة وحدة بس.', '[حطيت|حطيتي] منبه وتذكير، والعادة بدت تخف.', '[قلت|قلتي] لأهلك يراقبونك، وصاروا أشد من الشرطة.']));
    }
    case 'doctor': {
      fx(L, { cash: -800, health: 3 });
      const h = L.st.health;
      const s = h > 75 ? 'تحاليلك ممتازة، الدكتور قال: «لا تجيني إلا للسلام».' : h > 50 ? 'الدكتور قال وضعك مقبول، بس [انتبه|انتبهي] للأكل والنوم.' : h > 30 ? 'الدكتور شاف التحاليل ورفع حاجبه… قال لازم تغيير جدي في نمط حياتك.' : 'الدكتور قال الوضع خطير، ولازم [ترتاح|ترتاحين] و[تتعالج|تتعالجين] الحين.';
      const hb = L.habit.power > 0 && ['night', 'nightfood'].includes(L.habit.key) ? ' والسبب الأول: عادتك.' : '';
      return t(`الفحص كلّف ٨٠٠ ريال. ${s}${hb}`);
    }
    case 'course': fx(L, { perf: 8, cash: -3000, stress: 2 }); L.flags.courses = (L.flags.courses || 0) + 1; return t('[خذيت|خذيتي] دورة بـ٣٬٠٠٠ ريال، و[تعلمت|تعلمتي] أشياء تنفعك في الشغل.');
    case 'grandkids': relTo(L, 'kid', 6); fx(L, { happy: 9, stress: -5, cash: -500 }); return t(pick(['[عطيت|عطيتي] الأحفاد عيدية مبكرة، وصاروا يحبونك أكثر من أهلهم.', '[علمت|علمتي] الأحفاد لعبة من أيام زمان، وهم علموك تيك توك.']));
    case 'travel': {
      const [dest, cost, line] = TRIPS[arg];
      const loan = pay(L, cost);
      L.trips++;
      fx(L, { happy: 12 + (has('adventurous') ? 5 : 0), stress: -12, health: 2 });
      if (has('curious') || has('adventurous')) L.flags.travelBug = true;
      return t(`[سافرت|سافرتي] ${dest} بـ${SAR(cost)}. ${line}${loan ? ' (والفلوس ما كفت، فصار عليك قرض.)' : ''}`);
    }
    case 'draw': fx(L, { happy: 6, stress: -3 }); return t(pick(['[رسمت|رسمتي] العايلة كلها، وأبوك طلع بدون شعر. علقوها على الثلاجة.', '[لونت|لونتي] بحر بنفسجي وشمس خضراء. المعلمة قالت: «فنان[|ة]».']));
    case 'read': fx(L, { perf: 4, happy: 2, stress: -3 }); L.flags.books = (L.flags.books || 0) + 1; return t(pick(['[قريت|قريتي] كتاب تاريخ، و[صرت|صرتي] [تصحح|تصححين] معلومات الكل في المجلس.', '[قريت|قريتي] رواية خلتك [تسهر|تسهرين] لين الفجر… عادتك السيئة انبسطت.', '[قريت|قريتي] كتاب تطوير ذات، و[كتبت|كتبتي] ٥ أهداف… ونسيتها ثاني يوم.', '[قريت|قريتي] كتاب طبخ، والحين [تعرف|تعرفين] ١٠ أنواع رز نظرياً.', '[قريت|قريتي] كتاب كامل! و[صرت|صرتي] [تقول|تقولين] «قريت مرة إن…» في كل سالفة.', '[بديت|بديتي] رواية و[نمت|نمتي] في الصفحة ١٠… بس [كملتها|كملتيها] بالأخير.', '[قريت|قريتي] كتاب عن إدارة الفلوس، وجدك أبو قرشين صار يحبك أكثر.']));
    case 'hobby': fx(L, { happy: 7, stress: -5, cash: L.age >= 18 ? -600 : 0 }); return t(pick(['[جربت|جربتي] الرسم بالقهوة، والنتيجة لوحة وكوب ما ينشرب.', '[تعلمت|تعلمتي] شطرنج، و[غلبت|غلبتي] أبو عرّيف… هو قال إنه سمح لك.', '[جربت|جربتي] الفخار، وطلع معك شي بين الكوب والمزهرية.', '[تعلمت|تعلمتي] تصوير الطيور، وكل صورك فيها حمامة وحدة.', '[جربت|جربتي] الخط العربي، والحين توقيعك صار لوحة.', '[تعلمت|تعلمتي] تصوير بالجوال، وكل أكلة صارت جلسة تصوير قبل لا تنأكل.', '[زرعت|زرعتي] نعناع في البلكونة، وعاش! إنجاز السنة.', '[تعلمت|تعلمتي] عزف عود… الجيران تعلموا الصبر.']));
    case 'cook': relTo(L, 'family', 6); fx(L, { happy: 3 }); return t(pick(['[سويت|سويتي] مطازيز، والجدة قالت «قريب من طبخي»… أعلى مدح ممكن.', '[حرقت|حرقتي] البيض، بس القهوة كانت ممتازة.', '[سويت|سويتي] عشا للعايلة، والصحون رجعت فاضية. الحمد لله.', '[جربت|جربتي] تسوي بيتزا، وطلعت شكلها خريطة السعودية.', '[طبخت|طبختي] كبسة، والكل قال «لذيذة» وهم يشربون موية كثير.', '[سويت|سويتي] كيكة، وطلعت شكلها غريب وطعمها خيال.', '[جربت|جربتي] وصفة من تيك توك، والمطبخ يحتاج تنظيف ثلاث أيام.']));
    case 'volunteer': fx(L, { rep: 6, happy: 5, stress: -2 }); if (chance(0.08)) L.goodSeeds++; return t(pick(['[ساعدت|ساعدتي] في حملة تبرع بالدم، وعطوك عصير وتمر وشكر كبير.', '[درّست|درّستي] أطفال الحي القراءة، وواحد منهم صار يقرا لوحات المحلات بصوت عالي.', '[وزعت|وزعتي] سلال غذائية في رمضان، والدعوات كانت أكثر من السلال.', '[زرعت|زرعتي] أشجار مع جمعية بيئية، وشجرتك أطولهم… ببطء.', '[تطوعت|تطوعتي] في توزيع وجبات إفطار صايم، والابتسامات كانت تكفي.', '[شاركت|شاركتي] في تنظيف شاطئ، و[لقيت|لقيتي] نعال واحد من كل مقاس.', '[ساعدت|ساعدتي] في جمعية الحي، والكل صار يعرفك.']));
    case 'side': { const e = rint(2, 9) * 1000; fx(L, { cash: e, stress: 6, health: -1 }); return t(pick([`[اشتغلت|اشتغلتي] توصيل طلبات بالويكند و[جمعت|جمعتي] ${SAR(e)}.`, `[سويت|سويتي] تصاميم لمحلات الحي، و[طلعت|طلعتي] ${SAR(e)} زيادة.`, `[درّست|درّستي] خصوصي بالليل، و[كسبت|كسبتي] ${SAR(e)}… وصبر لا ينتهي.`])); }
    case 'thrift': L.flags.thrift = L.age; fx(L, { happy: -3, stress: 2, rel: { qurshain: 6 } }); return t(pick(['[قررت|قررتي] هالسنة: لا مطاعم، لا طلبات، لا «بس هالمرة». المصاريف بتنزل.', '[فتحت|فتحتي] جدول مصاريف، و[اكتشفت|اكتشفتي] إن القهوة اليومية تكلف مثل سفرة.']));
    case 'cartoon': fx(L, { happy: 6, stress: -3, health: -1 }); return t(pick(['[تفرجت|تفرجتي] حلقات كرتون ورا بعض لين نادتك أمك للعشا خمس مرات.', '[حفظت|حفظتي] أغنية البداية، والحين البيت كله يغنيها غصب عنهم.']));
    case 'bike': fx(L, { health: 6, happy: 6 }); return t(pick(['[لفيت|لفيتي] الحارة عشر مرات، و[صرت|صرتي] [تعرف|تعرفين] كل مطب فيها.', '[تعلمت|تعلمتي] تسوق بيد وحدة… وبعدها [تعلمت|تعلمتي] إن الركبة لها حدود.']));
    case 'piggy': { const s = rint(2, 6) * 50; fx(L, { cash: s, happy: -1, rel: { qurshain: 6 } }); return t(`[حوّشت|حوّشتي] ${SAR(s)} بدل الحلاو. جدك أبو قرشين قال: «هذا [ولدي|بنتي]!»`); }
    case 'gaming': fx(L, { happy: 7, stress: -4, perf: -2, health: -1 }); return t(pick(['[فزت|فزتي] على ولد عمك في فيفا، والقروب ما سكت أسبوع.', '[لعبت|لعبتي] لين الفجر، والصبح المدرسة كانت ضبابية.', '[وصلت|وصلتي] آخر مرحلة… والكهرب طفى قبل ما [تحفظ|تحفظين].']));
    case 'tutor': fx(L, { perf: 6, rep: 4, rel: { friend: 6 } }); return t('[شرحت|شرحتي] لزملائك الدرس، و[فهمته|فهمتيه] [انت|انتي] أكثر منهم.');
    case 'grand': relTo(L, 'jadda', 10); relTo(L, 'qurshain', 10); fx(L, { happy: 5, stress: -4 }); if (L.age < 18) L.cash += 100; return t(pick(['جدتك سوت لك قرصان، وجدك حكى قصة الذيب للمرة المية.', 'جدك عطاك عيدية في غير وقت العيد: «لا [تقول|تقولين] لأبوك».', '[جلست|جلستي] معهم ساعتين، و[طلعت|طلعتي] بدعوات تكفي سنة.']));
    case 'quran': fx(L, { rep: 5, happy: 3, perf: 3, stress: -3 }); return t(pick(['[حفظت جزء كامل، والمعلم قال|حفظتي جزء كامل، والمعلمة قالت] «ما شاء الله» قدام الكل.', 'الحلقة صارت أحلى وقت بالأسبوع، و[ربعها صاروا ربعك|بناتها صاروا صديقاتك].']));
    case 'content': { const hit = chance(0.25); fx(L, { rep: hit ? 6 : 1, happy: hit ? 6 : -1, rel: { trend: 6 } }); return t(hit ? '[صورت|صورتي] مقطع عن يومك، وجاب ٢٠٠ ألف مشاهدة! بنت عمك أم ترند غارت.' : '[صورت|صورتي] ١٢ مقطع، وأعلى واحد جاب ٤٧ مشاهدة… ٣٠ منها [انت|انتي].'); }
    case 'clean': fx(L, { stress: -5, happy: 3, rel: { mother: 6 } }); return t(pick(['[رتبت|رتبتي] الدولاب و[لقيت|لقيتي] ٢٠٠ ريال في جيب قديم!', '[تخلصت|تخلصتي] من أغراض ما تحتاجها، والغرفة صارت أوسع والنفسية أرتب.']));
    case 'spouse': relTo(L, 'spouse', 14); fx(L, { happy: 6, stress: -5, cash: -rint(3, 8) * 100 }); return t(pick(['عشا برا بدون جوالات، وتذكرتوا أول سنة زواج.', 'مشيتوا على الكورنيش، وسوالفكم ما خلصت.']));
    case 'kids': relTo(L, 'kid', 12); fx(L, { happy: 7, stress: -3 }); return t(pick(['[لعبت|لعبتي] مع عيالك تحدي مين يضحك أول… و[خسرت|خسرتي].', '[بنيت|بنيتي] معهم قلعة كراتين في الصالة، وصارت أهم مبنى في البيت.', '[ساعدت|ساعدتي] عيالك بالواجب، و[اكتشفت|اكتشفتي] إن الرياضيات تغيرت.']));
    case 'home': { const c = rint(8, 25) * 1000; const loan = pay(L, c); fx(L, { happy: 8, stress: 3 }); return t(`[جددت|جددتي] الكنب والستاير بـ${SAR(c)}. البيت صار يفتح النفس${loan ? '، والفاتورة صارت قرض' : ''}.`); }
    case 'majlis': fx(L, { rep: 6, happy: 4, cash: -1500 }); relTo(L, 'oloom', 6); return t(pick(['[فتحت|فتحتي] المجلس، والقهوة ما وقفت. الكل طلع يمدحك.', 'عزيمة كبيرة، والذبيحة ما كفت… بس السمعة كفت وزادت.']));
    case 'garden': fx(L, { health: 4, happy: 6, stress: -6 }); return t(pick(['[زرعت|زرعتي] طماطم وريحان، وأول طماطماية صورتها العايلة كلها.', 'النخلة اللي في الحوش طلعت أول عذق. فرحة ما تنوصف.']));
    case 'budget': L.flags.thrift = L.age; fx(L, { stress: -2, rel: { qurshain: 8 } }); return t('[سويت|سويتي] جدول: دخل، مصاريف، ادخار. الأرقام صارت واضحة، والمصاريف بتنزل السنة الجاية.');
    case 'rest': fx(L, { health: 3, stress: -10, happy: 2 }); return t(pick(['[نمت|نمتي] قيلولة «١٠ دقايق»… وصحيت[|ي] المغرب.', '[تفرجت|تفرجتي] مسلسل كامل في يومين، والكنبة صار فيها شكلك.', '[قفلت|قفلتي] الإشعارات يوم كامل، والعالم ما خرب.', '[طلعت|طلعتي] البر لحالك مع دلة، والهدوء كان أحلى ضيف.', '[نمت|نمتي] ١٠ ساعات بدون منبه. حسيت إنك [انولدت|انولدتي] من جديد.', 'يوم كامل بدون جوال… [صمدت|صمدتي] ساعتين، بس كانت أحلى ساعتين.', '[جلست|جلستي] في البلكونة مع كوب شاي، و[فكرت|فكرتي] في لا شي. علاج مجاني.']));
    case 'invest': {
      const [kind, amount] = arg;
      L.cash -= amount;
      const x = L.inv.find((i) => i.kind === kind);
      if (x) x.amount += amount; else L.inv.push({ kind, amount });
      return t(`[حطيت|حطيتي] ${SAR(amount)} في ${INV_NAMES[kind]}. نشوف وش يصير.`);
    }
  }
  return '';
}

export const INV_NAMES = { deposit: 'وديعة بنكية', stocks: 'الأسهم', gold: 'الذهب', partner: 'شراكة' };
export { TRIPS };

export function hunt(L) {
  const w = L.work;
  const t = (s) => T(L, s);
  const base = { degree: 0.55, hs: 0.35, school: 0.1 }[w.edu] ?? 0.3;
  const p = base + (L.city.jobs - 3) * 0.07 + (L.st.rep - 50) / 200 + (w.perf - 50) / 250 + (L.flags.courses || 0) * 0.04;
  if (!chance(p)) { fx(L, { stress: 5, happy: -3 }); return t(pick(['[قدمت|قدمتي] على ١٥ وظيفة، وردوا عليك بإيميل «نعتذر» مؤدب جداً.', '[وصلت|وصلتي] للمقابلة الأخيرة، واختاروا قريب مدير الفرع.'])); }
  const old = w.kind === 'job' ? w.salary : 0;
  const sal = roundTo((w.edu === 'degree' ? rint(7000, 11000) : rint(4000, 6500)) * (0.9 + L.city.cost * 0.1) * (1 + Math.min(w.years, 10) * 0.03 * (w.kind === 'job' ? 1 : 0)), 250);
  if (w.kind === 'job' && sal <= old) { fx(L, { stress: 2 }); return t(`[لقيت|لقيتي] عرض بـ${SAR(sal)}، بس راتبك الحالي أحسن. [بقيت|بقيتي] مكانك.`); }
  const title = w.edu === 'degree' ? (L.p.gender === 'f' ? pick(['أخصائية', 'محللة', 'منسقة مشاريع']) : pick(['أخصائي', 'محلل', 'منسق مشاريع'])) : (L.p.gender === 'f' ? pick(['موظفة مبيعات', 'موظفة خدمة عملاء']) : pick(['موظف مبيعات', 'موظف خدمة عملاء']));
  Object.assign(w, { kind: 'job', title, salary: sal, years: 0 });
  hist(L).jobs++;
  fx(L, { happy: 10, stress: -8, rep: 3 });
  note(L, t(`[توظفت|توظفتي] ${title}`), 4);
  return t(`🎉 [توظفت|توظفتي]! ${title} براتب ${SAR(sal)} بالشهر.`);
}

// ---------- الوراثة: تكمل بأحد عيالك ----------

export function heirOf(L) {
  return kids(L).filter((k) => k.age >= 6).sort((a, b) => b.age - a.age)[0] || null;
}
