// فصل أول وظيفة (للبنات): «حفلة توديع زميلة» 🎂
// ١) اجمعي المساهمات: كل زميلة لها طبع… اقري كلامها واختاري كيف تطلبين منها (بدون إحراج!).
// ٢) اشتري الكيكة والهدية والزينة بالميزانية… وانتبهي للي تحبه واللي عندها حساسية منه 🥜
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksJob, perkHtmlJob, saveJob } from './job.js';

// kind: now (تدفع على طول) / shy (الخاص أحسن) / forget (تنسى… التذكير بالقروب يمشي) / tight (ميزانيتها ضيقة… لا تضغطين)
const COLS = [
  { name: 'أ. سارة', kind: 'now', line: 'أكيد! خذي ١٠٠ 💵 وأي شي ثاني قولي' },
  { name: 'ريم', kind: 'shy', line: '(تبتسم وتطالع الأرض) …أكيد بساهم 🙂' },
  { name: 'أ. نورة', kind: 'forget', line: 'إيه إيه! بس ذكريني تراني أنسى 😅' },
  { name: 'لمى', kind: 'tight', line: 'آخر الشهر والله… بس أبي أشارك 🥲' },
  { name: 'هند', kind: 'now', line: 'خذي ٥٠، وأنا أجيب البالونات من عندي 🎈' },
  { name: 'أ. منيرة', kind: 'forget', line: 'أنا عندي اجتماعات اليوم كله… بعدين أكيد' },
  { name: 'جود', kind: 'shy', line: '(بصوت واطي) كم المطلوب؟ …' },
  { name: 'أ. عبير', kind: 'tight', line: 'عندي أقساط هالشهر… بس الغالية تستاهل 💛' },
];
const ASK = [
  ['dm', '💬 رسالة خاصة لطيفة'],
  ['group', '📢 تذكير بالقروب'],
  ['free', '🤍 «ساهمي باللي تقدرين عليه»'],
];
// [المبلغ، المزاج]
const RESULT = {
  now: { dm: [100, 0], group: [100, 0], free: [100, 1] },
  shy: { dm: [70, 1], group: [30, -2], free: [50, 1] },
  forget: { dm: [40, 0], group: [80, 1], free: [30, 0] },
  tight: { dm: [30, 0], group: [20, -2], free: [40, 2] },
};
const LEAVER = { name: 'أ. أمل', likes: ['🌸 الورد', '☕ القهوة'], allergy: '🥜 الفول السوداني', hates: 'اللون البرتقالي 🧡' };
const SHOP = [
  { cat: 'cake', title: '🎂 الكيكة', items: [
    { ic: '🍫', name: 'كيكة شوكولاتة بالفول السوداني', p: 180, bad: 'allergy' },
    { ic: '☕', name: 'كيكة قهوة وكراميل', p: 160, like: 1 },
    { ic: '🍰', name: 'كيكة فانيلا بسيطة', p: 90 },
    { ic: '🎂', name: 'كيكة ٣ أدوار بصورتها 😂', p: 320 },
  ] },
  { cat: 'gift', title: '🎁 الهدية', items: [
    { ic: '💐', name: 'باقة ورد + كرت من الكل', p: 150, like: 1 },
    { ic: '☕', name: 'ماكينة قهوة صغيرة', p: 260, like: 1 },
    { ic: '🧸', name: 'دبدوب كبير 😅', p: 120 },
    { ic: '🖊️', name: 'قلم فخم محفور عليه اسمها', p: 200 },
  ] },
  { cat: 'decor', title: '🎈 الزينة', items: [
    { ic: '🧡', name: 'بالونات برتقالية (عرض!)', p: 40, bad: 'hate' },
    { ic: '🤍', name: 'زينة بيضاء وذهبية', p: 90 },
    { ic: '🌸', name: 'زينة ورد', p: 120, like: 1 },
    { ic: '🚫', name: 'بدون زينة', p: 0 },
  ] },
];
const TRAITS = [
  ['tactful', '🤝', 'لبقة', (s) => s.mood >= 6],
  ['partyplanner', '🎉', 'منظمة حفلات', (s) => s.matched >= 3 && !s.allergy && !s.over],
  ['budgetqueen', '💰', 'ملكة الميزانية', (s) => !s.over && s.left >= 0 && s.left <= 80],
  ['awkwardask', '😬', 'تحرج الناس', (s) => s.mood <= -3],
  ['allergyoops', '🥜', 'نست الحساسية!', (s) => s.allergy],
];

export function startParty(root, opts) {
  const g = 'f';
  const T = (s) => gx(s, g);
  const P = perksJob();
  root.innerHTML = `<div class="mg party">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="pt-ph">💵 الجمع</span><span>💰 <b id="pt-m">٠</b></span><span>😊 <b id="pt-mood">٠</b></span></div>
    <div class="pt-note" id="pt-note"></div>
    <div class="pt-stage" id="pt-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__pty = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const looks = COLS.map((c, i) => avatar({ ...defaultLook('f', 30), skin: i % 4, scarf: (i * 3) % 10, glasses: i % 3 === 0 }, 64));

  function reset() {
    S = { state: 'intro', phase: 'collect', ci: 0, money: 0, mood: 0, cart: {}, log: [] };
    const uses = { social: 'الناس يساهمون أكثر', brain: 'تعرفين طبع كل وحدة', organized: 'قائمة المشتريات مرتبة', honest: 'الكل واثق فيك' };
    card(`<h2>🎂 حفلة توديع زميلة</h2>
      <p>${LEAVER.name} بتنتقل لفرع ثاني 🥲… والبنات قالوا: «إنتِ نظّمي الحفلة!»</p>
      <ul class="mk-rules"><li>💵 اجمعي المساهمات… كل زميلة لها طبع، اقري كلامها</li><li>🙈 لا تحرجين أحد!</li><li>🛍️ بعدين اشتري الكيكة والهدية والزينة بالفلوس اللي جمعتيها</li><li>📝 انتبهي لـ«ملاحظات عن أمل»</li><li>⏳ ما فيه وقت… خذي راحتك</li></ul>
      ${perkHtmlJob(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">📋 ابدئي الجمع</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function hud() { $('#pt-m').textContent = ar(S.money); $('#pt-mood').textContent = (S.mood > 0 ? '+' : '') + ar(S.mood); }
  function drawCol() {
    hud();
    const c = COLS[S.ci];
    $('#pt-note').innerHTML = T(`👥 زميلة ${ar(S.ci + 1)} من ${ar(COLS.length)}`);
    const hint = P.has('brain') ? `<p class="mk-small">🧠 ${({ now: 'هذي تدفع على طول', shy: 'خجولة… الخاص أريح لها', forget: 'تنسى… التذكير قدام الكل يمشي معها', tight: 'ظروفها ضيقة… لا تضغطين' })[c.kind]}</p>` : '';
    $('#pt-stage').innerHTML = T(`<div class="pt-col"><div class="frame">${looks[S.ci]}</div><b>${c.name}</b><div class="iv-bub pop">«${c.line}»</div></div>${hint}
      <div class="pt-asks">${ASK.map(([k, t]) => `<button class="fn-ch" data-ask="${k}"><b>${t}</b></button>`).join('')}</div>`);
  }
  function ask(k) {
    const c = COLS[S.ci];
    let [amt, md] = RESULT[c.kind][k];
    if (P.has('social') && amt < 100) amt += 10;
    S.money += amt; S.mood += md;
    S.log.push([c.name, amt, md]);
    const react = md >= 1 ? pick(['🥰 «تسلمين، والله إنك ذوق»', '😊 «شكراً إنك فهمتيني»']) : md <= -2 ? pick(['😳 (انحرجت قدام الكل…)', '😶 (ردت بس بإيموجي واحد)']) : pick(['🙂 «تم!»', '👍']);
    $('#pt-stage').innerHTML = T(`<div class="pt-res"><b>${c.name}</b><p>${react}</p><div class="mg-score"><b>+${ar(amt)}</b><small>ريال</small></div></div>`);
    hud();
    S.ci++;
    setTimeout(() => { if (S.state !== 'play') return; if (S.ci >= COLS.length) startShop(); else drawCol(); }, 1100);
  }
  function startShop() {
    S.phase = 'shop';
    $('#pt-ph').textContent = '🛍️ التسوق';
    S.budget = S.money;
    drawShop();
  }
  const spent = () => Object.entries(S.cart).reduce((n, [cat, i]) => n + SHOP.find((x) => x.cat === cat).items[i].p, 0);
  function drawShop() {
    hud();
    const left = S.budget - spent();
    $('#pt-note').innerHTML = T(`<div class="pt-notes"><b>📝 ملاحظات عن ${LEAVER.name}:</b> تحب ${LEAVER.likes.join(' و')} · عندها حساسية من ${LEAVER.allergy} · ما تحب ${LEAVER.hates}</div>`);
    $('#pt-stage').innerHTML = T(`<div class="pt-budget ${left < 0 ? 'over' : ''}">💰 الميزانية: ${ar(S.budget)} · الباقي: <b>${ar(left)}</b></div>
      ${SHOP.map((sec) => `<h3>${sec.title}</h3><div class="pt-items">${sec.items.map((it, i) => `<button class="pt-it ${S.cart[sec.cat] === i ? 'on' : ''}" data-buy="${sec.cat}:${i}"><i>${it.ic}</i><span>${it.name}</span><b>${it.p ? `${ar(it.p)} ر` : 'مجاني'}</b></button>`).join('')}</div>`).join('')}
      <div class="mg-actions"><button class="btn big green" data-party="1" ${Object.keys(S.cart).length < 3 || left < 0 ? 'disabled' : ''}>🎉 جهّزي الحفلة</button></div>
      ${left < 0 ? '<p class="mk-small">😬 تعديتي الميزانية!</p>' : Object.keys(S.cart).length < 3 ? '<p class="mk-small">اختاري شي من كل قسم</p>' : ''}`);
  }
  function party() {
    S.state = 'over';
    const picks = SHOP.map((sec) => sec.items[S.cart[sec.cat]]);
    const allergy = picks.some((p) => p.bad === 'allergy');
    const hate = picks.some((p) => p.bad === 'hate');
    const matched = picks.filter((p) => p.like).length;
    const left = S.budget - spent();
    let lines = [];
    lines.push(allergy ? '🥜 أمل: «…فيها فول سوداني؟ 😨» (أكلت الكرت بدال الكيكة 😂)' : picks[0].like ? '☕ أمل: «كيكة قهوة؟! تعرفوني والله 🥹»' : '🎂 الكيكة حلوة 😋');
    lines.push(picks[1].like ? `🎁 أمل: «${picks[1].ic === '💐' ? 'الورد!! والكرت… بحتفظ فيه 🥹' : 'ماكينة قهوة؟!! بتذكركم كل صباح ☕'}»` : picks[1].ic === '🧸' ? '🧸 أمل: «ههههه وين أحطه بالمكتب؟ 😂»' : '🖊️ أمل: «شكراً، ذوق 🙂»');
    lines.push(hate ? '🧡 البالونات برتقالية… أمل ابتسمت ابتسامة مجاملة 😅' : picks[2].like ? '🌸 الزينة ورد… المكان صار يجنن 📸' : picks[2].p ? '✨ الزينة مرتبة' : '🪑 بدون زينة… عادي، المهم الجمعة');
    const score = Math.max(0, matched * 80 + (allergy ? -120 : 40) + (hate ? -30 : 20) + S.mood * 15 + Math.min(left, 100) * 0.5 + (left <= 80 ? 40 : 0) + Math.round(S.budget / 10));
    const st = { mood: S.mood, matched, allergy, over: left < 0, left };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveJob('party', Math.round(score), got.map((x) => x[0]), {});
    const great = matched >= 2 && !allergy && !hate;
    const sayN = great ? pick([['jadda', 'ما شاء الله، الحفلة تونّس… يا بختهم فيك.'], ['trend', '#حفلة_أمل 📸 صورها لفت القسم كله']])
      : allergy ? ['areef', 'أول قاعدة بالحفلات: اسألي عن الحساسية قبل الكيكة! 🥜'] : ['law', 'لو قريتي الملاحظات زين… كانت الحفلة أحلى.'];
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${great ? '🎉 أحلى حفلة توديع!' : allergy ? '😅 حفلة… لا تُنسى' : '🎂 الحفلة خلصت'}</h2>
      <ul class="bs-report">${lines.map((l) => `<li>${l}</li>`).join('')}<li>💵 جمعتي ${ar(S.budget)} ريال · ${left >= 0 ? `باقي ${ar(left)} رجّعتيها 🤍` : 'تعديتي!'}</li><li>😊 مزاج الزميلات: ${S.mood >= 3 ? 'الكل مرتاح 🥰' : S.mood >= 0 ? 'عادي 🙂' : 'فيه أحد انحرج 😬'}</li></ul>
      <div class="mg-score"><b>${ar(Math.round(score))}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 حفلة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, great ? 'win' : 'lose');
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const a = e.target.closest('[data-ask]'); if (a && S.phase === 'collect' && S.log.length === S.ci) return ask(a.dataset.ask);
      const bu = e.target.closest('[data-buy]');
      if (bu && S.phase === 'shop') { const [cat, i] = bu.dataset.buy.split(':'); S.cart[cat] = +i; return drawShop(); }
      const pa = e.target.closest('[data-party]'); if (pa && !pa.disabled && S.phase === 'shop') return party();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawCol(); }
  });
  reset();
  return { stop: () => {}, debug: () => S };
}
