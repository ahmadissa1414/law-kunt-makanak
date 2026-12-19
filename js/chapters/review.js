// فصل أول وظيفة، الزعيم: «التقييم السنوي… وأول راتب» 🏆
// ١) [حط|حطي] إنجازاتك تحت المعيار الصح (الإنجاز، التعاون، الالتزام، المبادرة)… وفيه أشياء ما تنحسب إنجاز 😂
// ٢) سؤال المدير الصعب. ٣) أول راتب: [وزّع|وزّعي] الراتب بحكمة (± ٥٠٠). وفي الآخر: شهادة خبرة 📜
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksJob, perkHtmlJob, loadJob, saveJob, patchJob, myJob, salaryOf } from './job.js';
import { sfx } from '../sfx.js';

const CRIT = [['done', '🎯', 'الإنجاز'], ['team', '🤝', 'التعاون'], ['commit', '⏰', 'الالتزام'], ['init', '💡', 'المبادرة']];
const EVID = [
  ['done', '📊', 'سلّمت ١٢ تقرير بدون أخطاء'],
  ['done', '📈', 'زادت مبيعات حملتي ١٥٪'],
  ['team', '🙋', 'دربت الموظف الجديد أسبوعين'],
  ['team', '🎂', 'نظّمت حفلة توديع للقسم'],
  ['commit', '📅', 'ما غبت ولا يوم طول السنة'],
  ['commit', '⏰', 'سلّمت كل المهام قبل موعدها'],
  ['init', '🎣', 'اكتشفت إيميل احتيال وبلّغت تقنية المعلومات'],
  ['init', '🛠️', 'اقترحت نظام أرشفة وفّر ساعتين يومياً'],
  ['none', '🍩', 'جبت دونات للقسم ٣ مرات'],
  ['none', '📸', 'صورتي بالبروفايل احترافية'],
];
const TOUGH = [
  ['«فيه يوم سلّمت التقرير متأخر… وش صار؟»', [['اعترف إني ما رتبت وقتي، والحين أستخدم جدول مهام 📅', 2], ['كان النظام عطلان 🙄', 0], ['زميلي هو اللي أخّرني', -1]]],
  ['«وش تبي[|ن] تطور في نفسك السنة الجاية؟»', [['مهارة العرض قدام الإدارة، وسجلت بدورة 🎤', 2], ['كل شي تمام، ما أحتاج 😎', -1], ['أبي ترقية بس 💸', 0]]],
];
const BUD = [
  ['family', '🤲', 'مساعدة الأهل'],
  ['save', '🏦', 'ادخار'],
  ['needs', '🛒', 'مصاريف (أكل، بنزين، فواتير)'],
  ['car', '🚗', 'قسط السيارة'],
  ['gift', '🎁', 'هدية للوالدين'],
  ['phone', '📱', 'جوال جديد'],
];
const CAR = 1500;
const TRAITS = [
  ['selfaware', '🪞', '[يعرف|تعرف] قيمة شغل[ه|ها]', (s) => s.placed >= 7 && s.wrongs <= 1],
  ['wisemoney', '🏦', 'حكيم[|ة] بالفلوس', (s) => s.wisdom >= 85],
  ['bigheart', '🤲', 'قلب[ه|ها] كبير', (s) => s.family > 0 && s.gift > 0],
  ['spender', '📱', 'الراتب طار أول أسبوع', (s) => s.phone >= s.salary * 0.35 || s.save === 0],
  ['honestreview', '🤍', 'صريح[|ة] بالتقييم', (s) => s.tough >= 4],
];

export function startReview(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksJob();
  const J = myJob();
  const look = opts.look;
  root.innerHTML = `<div class="mg review">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="rv-ph">🏆 التقييم</span><span>⭐ <b id="rv-s">٠</b></span></div>
    <div class="rv-note" id="rv-note"></div>
    <div class="rv-stage" id="rv-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__rvw = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    const salary = salaryOf();
    S = { state: 'intro', phase: 'sort', score: 0, cards: EVID.map((e, i) => ({ k: e[0], ic: e[1], t: e[2], i, at: null })).sort(() => Math.random() - 0.5), sel: null, tq: 0, tough: 0, salary, bud: { family: 0, save: 0, needs: 0, car: 0, gift: 0, phone: 0 } };
    const uses = { brain: 'تلميح للمعيار الصح', honest: 'المدير يصدقك', organized: 'تشوف[|ين] نسبة الادخار', calm: '', social: 'المدير يحبك 🙂' };
    card(`<h2>🏆 التقييم السنوي… وأول راتب</h2>
      <p>مرت سنة في ${J.place}! المدير بيقيّمك… وبعدها <b>أول راتب</b> 💸</p>
      <ul class="mk-rules"><li>🗂️ [حط|حطي] كل إنجاز تحت المعيار الصح</li><li>🍩 فيه أشياء ما تنحسب إنجاز… [ارمها|ارميها] بالسلة</li><li>❓ المدير بيسألك سؤالين صعبين</li><li>💸 [وزّع|وزّعي] الراتب (${ar(salary)} ريال) بحكمة</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlJob(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">📂 [ادخل|ادخلي] مكتب المدير</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  // ١) الفرز
  function drawSort() {
    $('#rv-s').textContent = ar(S.score);
    $('#rv-note').innerHTML = T('🗂️ [اختر|اختاري] إنجاز، وبعدين [اضغط|اضغطي] المعيار حقه');
    const free = S.cards.filter((c) => c.at === null);
    $('#rv-stage').innerHTML = T(`<div class="rv-cards">${free.map((c) => `<button class="rv-card ${S.sel === c.i ? 'sel' : ''}" data-card="${c.i}"><i>${c.ic}</i>${c.t}${P.has('brain') && S.sel === c.i ? `<small>🧠 ${c.k === 'none' ? 'ممم… هذا إنجاز؟' : CRIT.find((x) => x[0] === c.k)[2] + '؟'}</small>` : ''}</button>`).join('') || '<p>✅ رتبت كل شي!</p>'}</div>
      <div class="rv-crit">${CRIT.map(([k, i, t]) => `<button class="rv-box" data-crit="${k}"><b>${i} ${t}</b>${S.cards.filter((c) => c.at === k).map((c) => `<span>${c.ic}</span>`).join('')}</button>`).join('')}<button class="rv-box bin" data-crit="none"><b>🗑️ ما ينحسب</b>${S.cards.filter((c) => c.at === 'none').map((c) => `<span>${c.ic}</span>`).join('')}</button></div>
      ${free.length ? '' : '<div class="mg-actions"><button class="btn big green" data-next="tough">📤 [قدّم|قدّمي] التقييم</button></div>'}`);
  }
  function place(k) {
    const c = S.cards.find((x) => x.i === S.sel); if (!c) return;
    c.at = k; S.sel = null; drawSort();
  }
  function grade() {
    S.placed = S.cards.filter((c) => c.at === c.k).length;
    S.wrongs = S.cards.length - S.placed;
    S.score += S.placed * 30 - S.wrongs * 10;
    const per = CRIT.map(([k, i, t]) => [i, t, S.cards.filter((c) => c.k === k && c.at === k).length]);
    S.rating = Math.round((S.placed / S.cards.length) * 3 + 1.5) ; // من ٥
    return per;
  }
  // ٢) السؤال الصعب
  function drawTough() {
    S.phase = 'tough';
    const [q, ans] = TOUGH[S.tq];
    $('#rv-note').innerHTML = T(`<div class="rv-boss">${avatar({ gender: g, age: 48, skin: 2, hair: 1, head: g === 'm' ? 'ghutra' : undefined, beard: g === 'm' ? 1 : 0, scarf: 1, glasses: true, mood: 'happy' }, 56)}<p>${q}</p></div>`);
    $('#rv-stage').innerHTML = T(`<div class="iv-ans">${ans.map((a, i) => [a, i]).sort(() => Math.random() - 0.5).map(([[t], i]) => `<button class="qz-o" data-tough="${i}">${t}</button>`).join('')}</div>`);
  }
  function answerTough(i) {
    const v = TOUGH[S.tq][1][i][1];
    sfx(v === 2 ? 'ding' : v === 0 ? 'buzz' : 'tick');
    S.tough += v; S.score += v * 25 + (P.has('honest') && v === 2 ? 15 : 0);
    S.tq++;
    if (S.tq < TOUGH.length) return drawTough();
    S.rating = Math.max(1, Math.min(5, S.rating + (S.tough >= 4 ? 1 : S.tough < 0 ? -1 : 0)));
    S.raise = [0, 0, 3, 5, 8, 12][S.rating];
    S.phase = 'result';
    const stars = '⭐'.repeat(S.rating) + '☆'.repeat(5 - S.rating);
    card(`<h2>📋 نتيجة التقييم</h2><div class="rv-stars">${stars}</div>
      <p>${S.rating >= 4 ? 'المدير: «سنة ممتازة! 👏 الشركة محظوظة فيك»' : S.rating >= 3 ? 'المدير: «سنة حلوة… ونبي أكثر 💪»' : 'المدير: «نحتاج نشتغل على أشياء… 🤨»'}</p>
      ${S.raise ? `<div class="mg-score"><b>+${ar(S.raise)}٪</b><small>زيادة على الراتب 📈</small></div>` : '<p>😶 ما فيه زيادة هالسنة…</p>'}
      <p>والحين… وصلت رسالة البنك: <b>نزل الراتب! 💸</b></p>
      <div class="mg-actions"><button class="btn big green" data-next="budget">💸 [وزّع|وزّعي] الراتب</button></div>`, S.rating >= 3 ? 'win' : 'lose');
  }
  // ٣) الميزانية
  const used = () => Object.values(S.bud).reduce((a, b) => a + b, 0);
  function drawBudget() {
    S.phase = 'budget';
    $('#rv-ph').textContent = '💸 أول راتب';
    const left = S.salary - used();
    $('#rv-note').innerHTML = T(`📩 «تم إيداع ${ar(S.salary)} ريال» … [وزّعها|وزّعيها] 👇${P.has('organized') ? `<br><small>🗓️ الادخار الحين ${ar(Math.round(S.bud.save / S.salary * 100))}٪ (الأحسن ١٠–٢٠٪ أو أكثر)</small>` : ''}`);
    $('#rv-stage').innerHTML = T(`<div class="rv-left ${left === 0 ? 'ok' : ''}">باقي: <b>${ar(left)}</b> ريال</div>
      <div class="rv-bud">${BUD.map(([k, i, t]) => `<div class="rv-row"><span>${i} ${t}${k === 'car' ? `<small>القسط ${ar(CAR)}</small>` : ''}</span><button class="btn" data-b="${k}:-1">−</button><b>${ar(S.bud[k])}</b><button class="btn" data-b="${k}:1" ${left < 500 ? 'disabled' : ''}>+</button></div>`).join('')}</div>
      <div class="mg-actions"><button class="btn big green" data-next="done" ${left !== 0 ? 'disabled' : ''}>✅ [اعتمد|اعتمدي] الميزانية</button></div>
      ${left ? '<p class="mk-small">[وزّع|وزّعي] كل الراتب (كل ضغطة = ٥٠٠)</p>' : ''}`);
  }
  function wisdom() {
    const b = S.bud; const s = S.salary; let w = 0; const notes = [];
    const sp = b.save / s;
    if (sp >= 0.2) { w += 30; notes.push('🏦 ادخرت أكثر من ٢٠٪ 💪'); } else if (sp >= 0.1) { w += 22; notes.push('🏦 ادخار حلو'); } else if (b.save > 0) { w += 10; notes.push('🏦 ادخار… قليل شوي'); } else notes.push('🏦 ولا ريال ادخار؟! 😱');
    if (b.car >= CAR) { w += 20; notes.push('🚗 القسط مدفوع ✅'); } else notes.push('🚗 القسط ناقص… البنك بيتصل 📞😬');
    if (b.needs >= s * 0.25) { w += 20; notes.push('🛒 المصاريف مغطاة'); } else { w += 5; notes.push('🛒 المصاريف ما تكفي… بتآكل[|ين] أندومي آخر الشهر 🍜'); }
    if (b.family > 0) { w += 15; notes.push('🤲 ساعدت الأهل… الله يرضى عليك'); }
    if (b.gift > 0) { w += 10; notes.push(`🎁 هدية الوالدين… أمك دمعت 🥹`); }
    if (b.phone >= s * 0.35) { w -= 15; notes.push('📱 جوال بثلث الراتب؟! 😂'); } else if (b.phone > 0) { w += 5; notes.push('📱 جوال معقول'); }
    if (b.car > CAR + 500) notes.push('🚗 دفعت زيادة على القسط… مو غلط بس الادخار أحسن');
    return { w: Math.max(0, Math.min(100, w)), notes };
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play' && !$over.classList.contains('show')) {
      const c = e.target.closest('[data-card]'); if (c && S.phase === 'sort') { S.sel = +c.dataset.card; return drawSort(); }
      const k = e.target.closest('[data-crit]'); if (k && S.phase === 'sort' && S.sel !== null) return place(k.dataset.crit);
      const t = e.target.closest('[data-tough]'); if (t && S.phase === 'tough') return answerTough(+t.dataset.tough);
      const bb = e.target.closest('[data-b]');
      if (bb && S.phase === 'budget' && !bb.disabled) { const [kk, d] = bb.dataset.b.split(':'); S.bud[kk] = Math.max(0, S.bud[kk] + d * 500); if (used() > S.salary) S.bud[kk] -= 500; return drawBudget(); }
    }
    const n = e.target.closest('[data-next]');
    if (n && !n.disabled && S?.state === 'play') {
      if (n.dataset.next === 'tough' && S.phase === 'sort') { grade(); S.tq = 0; return drawTough(); }
      if (n.dataset.next === 'budget' && S.phase === 'result') { hide(); return drawBudget(); }
      if (n.dataset.next === 'done' && S.phase === 'budget') return finish();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawSort(); }
  });

  function finish() {
    S.state = 'over';
    const W = wisdom();
    S.score = Math.max(0, S.score + W.w * 4 + S.rating * 40);
    const st = { placed: S.placed, wrongs: S.wrongs, wisdom: W.w, family: S.bud.family, gift: S.bud.gift, phone: S.bud.phone, save: S.bud.save, salary: S.salary, tough: S.tough };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveJob('review', S.score, got.map((x) => x[0]), { rating: S.rating, wisdom: W.w });
    patchJob((sv) => { sv.jobDone = true; sv.newSalary = Math.round(S.salary * (1 + S.raise / 100)); });
    const sayN = W.w >= 85 ? pick([['jadda', 'الله يبارك لك برزقك… وأحسنت، الادخار بركة.'], ['maqult', 'ما قلت لك؟ أول راتب يعلّمك كل شي.']])
      : S.bud.phone >= S.salary * 0.35 ? ['qurshain', 'أول راتب حقي اشتريت فيه ساعة… للحين تمشي ⌚😏'] : pick([['areef', 'قاعدة ٥٠/٣٠/٢٠: احتياجات، رغبات، ادخار 💡'], ['law', 'لو [ادخرت|ادخرتي] من أول راتب… بعد سنة تشوف الفرق.']]);
    const nr = NARRATORS[sayN[0]];
    const today = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    card(`<h2>📜 شهادة خبرة</h2>
      <div class="bo-cert"><h3>شهادة خبرة</h3><p>تشهد ${J.place} بأن ${opts.name ? `<b>${opts.name}</b>` : 'حاملها'} [عمل|عملت] لدينا بوظيفة <b>${J.title}</b> لمدة سنة، ${S.rating >= 4 ? 'وكان[|ت] مثالاً في الإنجاز والتعاون' : S.rating >= 3 ? 'وكان[|ت] مثالاً في الالتزام' : 'ونتمنى ل[ه|ها] التوفيق'}.</p><div class="ad-major">${'⭐'.repeat(S.rating)}</div><small>${today}</small></div>
      <ul class="bs-report">${W.notes.map((x) => `<li>${x}</li>`).join('')}<li>🧠 حكمة مالية: ${ar(W.w)}٪</li>${S.raise ? `<li>📈 راتبك الجديد: ${ar(Math.round(S.salary * (1 + S.raise / 100)))} ريال</li>` : ''}</ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <p class="mk-small">🎉 خلصت فصل أول وظيفة!</p>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 سنة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, W.w >= 60 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S, look };
}
