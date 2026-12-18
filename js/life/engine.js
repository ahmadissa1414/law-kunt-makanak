// محرك الحياة: الحالة، ومرور السنة، والأنظمة السبعة، والبذور، والأفعال.
import { stageOf, REGIONS, NARRATORS } from '../data.js';
import { defaultLook, SCARVES } from '../avatar.js';
import { say } from './acttext.js';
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
    case 'study': fx(L, { perf: 10, stress: 4, happy: -2 }); return t(say('study'));
    case 'work': fx(L, { perf: 10, stress: 6 }); return t(say('work'));
    case 'biz': fx(L, { perf: 10, stress: 7 }); w.salary = Math.min(60000, roundTo(w.salary * (1 + rint(2, 8) / 100), 100)); return t(say('biz'));
    case 'hunt': return hunt(L);
    case 'gym': fx(L, { health: 6, happy: 3, stress: -6 }); return t(say('gym'));
    case 'play': fx(L, { health: 5, happy: 6 }); return t(say('play'));
    case 'ipad': fx(L, { happy: 6, health: -3 }); if (L.habit.key === 'phone') L.habit.power += 8; return t(say('ipad'));
    case 'family': relTo(L, 'family', 10); fx(L, { happy: 4, stress: -3 }); return t(isKid(L) ? say('familyKid') : say('family'));
    case 'friends': relTo(L, 'friend', 12); fx(L, { happy: 6, stress: -5, rep: has('social') ? 4 : 2, cash: -rint(3, 12) * 100 }); return t(say('friends'));
    case 'habit': {
      L.habit.power = Math.max(0, L.habit.power - (has('stubborn') ? 35 : 28));
      fx(L, { stress: 3 });
      if (L.habit.power === 0) { fx(L, { happy: 8, health: 4 }); note(L, t('[تخلصت|تخلصتي] من عادتك السيئة'), 6); return t('🎉 [تخلصت|تخلصتي] من عادتك السيئة نهائياً! حتى عمتك أم وصفة انبسطت.'); }
      return t(say('habit'));
    }
    case 'doctor': {
      fx(L, { cash: -800, health: 3 });
      const h = L.st.health;
      const s = h > 75 ? 'تحاليلك ممتازة، الدكتور قال: «لا تجيني إلا للسلام».' : h > 50 ? 'الدكتور قال وضعك مقبول، بس [انتبه|انتبهي] للأكل والنوم.' : h > 30 ? 'الدكتور شاف التحاليل ورفع حاجبه… قال لازم تغيير جدي في نمط حياتك.' : 'الدكتور قال الوضع خطير، ولازم [ترتاح|ترتاحين] و[تتعالج|تتعالجين] الحين.';
      const hb = L.habit.power > 0 && ['night', 'nightfood'].includes(L.habit.key) ? ' والسبب الأول: عادتك.' : '';
      return t(`الفحص كلّف ٨٠٠ ريال. ${s}${hb} ${say('doctorTail')}`);
    }
    case 'course': fx(L, { perf: 8, cash: -3000, stress: 2 }); L.flags.courses = (L.flags.courses || 0) + 1; return t(say('course', { a: SAR(3000) }));
    case 'grandkids': relTo(L, 'kid', 6); fx(L, { happy: 9, stress: -5, cash: -500 }); return t(say('grandkids'));
    case 'travel': {
      const [dest, cost, line] = TRIPS[arg];
      const loan = pay(L, cost);
      L.trips++;
      fx(L, { happy: 12 + (has('adventurous') ? 5 : 0), stress: -12, health: 2 });
      if (has('curious') || has('adventurous')) L.flags.travelBug = true;
      return t(`[سافرت|سافرتي] ${dest} بـ${SAR(cost)}. ${line}${chance(0.6) ? say('travelTail') : ''}${loan ? ' (والفلوس ما كفت، فصار عليك قرض.)' : ''}`);
    }
    case 'draw': fx(L, { happy: 6, stress: -3 }); return t(say('draw'));
    case 'read': fx(L, { perf: 4, happy: 2, stress: -3 }); L.flags.books = (L.flags.books || 0) + 1; return t(say('read'));
    case 'hobby': fx(L, { happy: 7, stress: -5, cash: L.age >= 18 ? -600 : 0 }); return t(say('hobby'));
    case 'cook': relTo(L, 'family', 6); fx(L, { happy: 3 }); return t(say('cook'));
    case 'volunteer': fx(L, { rep: 6, happy: 5, stress: -2 }); if (chance(0.08)) L.goodSeeds++; return t(say('volunteer'));
    case 'side': { const e = rint(2, 9) * 1000; fx(L, { cash: e, stress: 6, health: -1 }); return t(say('side', { a: SAR(e) })); }
    case 'thrift': L.flags.thrift = L.age; fx(L, { happy: -3, stress: 2, rel: { qurshain: 6 } }); return t(say('thrift'));
    case 'cartoon': fx(L, { happy: 6, stress: -3, health: -1 }); return t(say('cartoon'));
    case 'bike': fx(L, { health: 6, happy: 6 }); return t(say('bike'));
    case 'piggy': { const s = rint(2, 6) * 50; fx(L, { cash: s, happy: -1, rel: { qurshain: 6 } }); return t(say('piggy', { a: SAR(s) })); }
    case 'gaming': fx(L, { happy: 7, stress: -4, perf: -2, health: -1 }); return t(say('gaming'));
    case 'tutor': fx(L, { perf: 6, rep: 4, rel: { friend: 6 } }); return t(say('tutor'));
    case 'grand': relTo(L, 'jadda', 10); relTo(L, 'qurshain', 10); fx(L, { happy: 5, stress: -4 }); if (L.age < 18) L.cash += 100; return t(say('grand'));
    case 'quran': fx(L, { rep: 5, happy: 3, perf: 3, stress: -3 }); return t(say('quran'));
    case 'content': { const hit = chance(0.25); fx(L, { rep: hit ? 6 : 1, happy: hit ? 6 : -1, rel: { trend: 6 } }); return t(say(hit ? 'contentHit' : 'contentMiss')); }
    case 'clean': fx(L, { stress: -5, happy: 3, rel: { mother: 6 } }); return t(say('clean'));
    case 'spouse': relTo(L, 'spouse', 14); fx(L, { happy: 6, stress: -5, cash: -rint(3, 8) * 100 }); return t(say('spouse'));
    case 'kids': relTo(L, 'kid', 12); fx(L, { happy: 7, stress: -3 }); return t(say('kids'));
    case 'home': { const c = rint(8, 25) * 1000; const loan = pay(L, c); fx(L, { happy: 8, stress: 3 }); return t(say('home', { a: SAR(c) }) + (loan ? ' (والفاتورة صارت قرض.)' : '')); }
    case 'majlis': fx(L, { rep: 6, happy: 4, cash: -1500 }); relTo(L, 'oloom', 6); return t(say('majlis'));
    case 'garden': fx(L, { health: 4, happy: 6, stress: -6 }); return t(say('garden'));
    case 'budget': L.flags.thrift = L.age; fx(L, { stress: -2, rel: { qurshain: 8 } }); return t(say('budget'));
    case 'rest': fx(L, { health: 3, stress: -10, happy: 2 }); return t(say('rest'));
    case 'invest': {
      const [kind, amount] = arg;
      L.cash -= amount;
      const x = L.inv.find((i) => i.kind === kind);
      if (x) x.amount += amount; else L.inv.push({ kind, amount });
      return t(say('invest', { a: SAR(amount), w: INV_NAMES[kind] }));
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
  if (!chance(p)) { fx(L, { stress: 5, happy: -3 }); return t(say('huntFail')); }
  const old = w.kind === 'job' ? w.salary : 0;
  const sal = roundTo((w.edu === 'degree' ? rint(7000, 11000) : rint(4000, 6500)) * (0.9 + L.city.cost * 0.1) * (1 + Math.min(w.years, 10) * 0.03 * (w.kind === 'job' ? 1 : 0)), 250);
  if (w.kind === 'job' && sal <= old) { fx(L, { stress: 2 }); return t(`[لقيت|لقيتي] عرض بـ${SAR(sal)}، بس راتبك الحالي أحسن. [بقيت|بقيتي] مكانك.`); }
  const title = w.edu === 'degree' ? (L.p.gender === 'f' ? pick(['أخصائية', 'محللة', 'منسقة مشاريع']) : pick(['أخصائي', 'محلل', 'منسق مشاريع'])) : (L.p.gender === 'f' ? pick(['موظفة مبيعات', 'موظفة خدمة عملاء']) : pick(['موظف مبيعات', 'موظف خدمة عملاء']));
  Object.assign(w, { kind: 'job', title, salary: sal, years: 0 });
  hist(L).jobs++;
  fx(L, { happy: 10, stress: -8, rep: 3 });
  note(L, t(`[توظفت|توظفتي] ${title}`), 4);
  return t(`🎉 [توظفت|توظفتي]! ${title} براتب ${SAR(sal)} بالشهر. ${say('huntOk')}`);
}

// ---------- الوراثة: تكمل بأحد عيالك ----------

export function heirOf(L) {
  return kids(L).filter((k) => k.age >= 6).sort((a, b) => b.age - a.age)[0] || null;
}
