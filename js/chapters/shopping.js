// فصل البيت والعيلة: «مقاضي الشهر» 🛒
// أول مرة [تسوي|تسوين] مقاضي بيتك! عندك قائمة وميزانية. كل غرض له أكثر من خيار: حجم صغير، حجم كبير، عرض…
// الدروس: سعر الحبة أو الكيلو، والأغراض اللي تخرب (لا [تشتري|تشترين] أكثر من حاجتك)، وتاريخ الانتهاء، والشي اللي مو بالقائمة 🍫
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHome, perkHtmlHome, saveHome } from './home.js';

// كل خيار: n = كم حبة [تحتاج|تحتاجين] منه، p = سعر الحبة، q: best / ok / waste
const ITEMS = [
  { ic: '🍚', name: 'رز', need: '١٠ كيلو', opts: [['كيس ٥ كيلو', 2, 45, 'ok'], ['كيس ١٠ كيلو', 1, 79, 'best'], ['بالكيلو (١٠ كيلو)', 10, 10, 'ok']], tip: 'الرز ما يخرب… الكيس الكبير أوفر' },
  { ic: '🥛', name: 'حليب', need: '٦ لتر (لأسبوع)', opts: [['علبة ١ لتر', 6, 6, 'ok'], ['علبة ٢ لتر', 3, 10, 'best'], ['كرتون ١٢ لتر', 1, 54, 'waste', 'نصه خرب بالثلاجة 🤢'], ['🔥 نص السعر! (ينتهي بكرة)', 6, 3, 'waste', 'انتهى قبل [تشربه|تشربينه] 🤢']], tip: 'الحليب يخرب… [خذ|خذي] على قد حاجتك و[شيّك|شيّكي] التاريخ' },
  { ic: '🍅', name: 'طماط', need: '٢ كيلو', opts: [['كيلو', 2, 6, 'best'], ['صندوق ٥ كيلو', 1, 20, 'waste', 'الطماط ذبل وخرب 🍅💀'], ['طماط معلّب ٤٠٠ جم', 5, 4, 'ok']], tip: 'الخضار تخرب بسرعة' },
  { impulse: { ic: '🍫', name: 'شوكولاتة عند الرف', p: 12, line: 'عرض: ٣ بـ١٢ ريال!! 🍫' } },
  { ic: '🧻', name: 'مناديل', need: '٦ علب', opts: [['علبة وحدة', 6, 8, 'ok'], ['باكيت ٦ علب', 1, 39, 'best'], ['ماركة فخمة (علبة)', 6, 14, 'ok']], tip: 'المناديل ما تخرب… الباكيت أوفر' },
  { ic: '🧴', name: 'صابون', need: '٢ علب', opts: [['علبة', 2, 12, 'ok'], ['عرض ٢+١ مجاناً', 1, 24, 'best'], ['ماركة عالمية', 2, 25, 'ok']], tip: '٢+١ بنفس سعر ٢ = ربح علبة' },
  { impulse: { ic: '🎧', name: 'سماعة بلوتوث', p: 89, line: '«عرض اليوم فقط!» 🎧⚡ (مو بالقائمة…)' } },
  { ic: '🍗', name: 'دجاج', need: '٤ حبات', opts: [['حبة', 4, 18, 'ok'], ['عرض ٤ حبات', 1, 64, 'best'], ['كرتون ١٠ حبات', 1, 150, 'waste', 'الفريزر صغير… ٦ حبات ما دخلت 🥶']], tip: 'العرض على قد الحاجة هو الأحسن' },
  { ic: '🥚', name: 'بيض', need: '٣٠ بيضة', opts: [['طبق ٣٠', 1, 18, 'best'], ['كرتونة ١٥', 2, 10, 'ok'], ['بيض بلدي (٦)', 5, 8, 'ok']], tip: 'الطبق أوفر من كرتونتين' },
  { impulse: { ic: '🍿', name: 'شبس عائلي', p: 15, line: 'الكاشير: «تبي شبس؟ عليه عرض» 🍿' } },
];
const BUDGET = 400;
const TRAITS = [
  ['smartshopper', '🛒', '[متسوّق|متسوّقة] ذكي[|ة]', (s) => s.best >= 6],
  ['nowaste', '♻️', 'ما [يرمي|ترمي] أكل', (s) => s.waste === 0],
  ['impulsefree', '🧘', 'ما [تغريه|تغريها] العروض', (s) => s.impulse === 0],
  ['impulsebuyer', '🛍️', '«عرض!» = [اشترى|اشترت]', (s) => s.impulse >= 2],
  ['overbudget', '💳', 'طلع[|ت] فوق الميزانية', (s) => s.spent > BUDGET],
];

export function startShopping(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksHome();
  root.innerHTML = T(`<div class="mg shopping">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🛒 <b id="sp-i">١</b>/${ar(ITEMS.length)}</span><span>💰 <b id="sp-m">${ar(BUDGET)}</b></span><span>⭐ <b id="sp-s">٠</b></span></div>
    <div class="sp-list" id="sp-list"></div>
    <div class="sp-stage" id="sp-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__spg = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', i: 0, spent: 0, score: 0, best: 0, waste: 0, impulse: 0, cart: [], lock: false };
    const uses = { brain: 'تشوف[|ين] سعر الكيلو/الحبة', thrifty: 'ميزانية زيادة ٤٠', organized: 'القائمة مرتبة قدامك', spender: 'العروض تغريك أكثر 😅', heart: '' };
    card(`<h2>🛒 مقاضي الشهر</h2>
      <p>أول مقاضي لبيتك! معك <b>${ar(BUDGET + (P.has('thrifty') ? 40 : 0))} ريال</b> وقائمة.</p>
      <ul class="mk-rules"><li>🧮 [قارن|قارني] الأحجام: الكبير أوفر… بس مو دايم!</li><li>🤢 الأشياء اللي تخرب: [خذ|خذي] على قد حاجتك</li><li>📅 [شيّك|شيّكي] تاريخ الانتهاء</li><li>🍫 اللي مو بالقائمة… [فكّر|فكّري] قبل [تاخذه|تاخذينه]</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlHome(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🛒 [ادخل|ادخلي] السوبرماركت</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const budget = () => BUDGET + (P.has('thrifty') ? 40 : 0);
  function draw() {
    $('#sp-i').textContent = ar(S.i + 1);
    $('#sp-m').textContent = ar(budget() - S.spent);
    $('#sp-s').textContent = ar(S.score);
    $('#sp-list').innerHTML = T(`<b>📝 القائمة:</b> ${ITEMS.filter((x) => !x.impulse).map((x) => `<span class="${S.cart.some((c) => c.name === x.name) ? 'done' : ''}">${x.ic} ${x.name}</span>`).join('')}`);
    const it = ITEMS[S.i];
    if (it.impulse) {
      const m = it.impulse;
      $('#sp-stage').innerHTML = T(`<div class="sp-imp"><i>${m.ic}</i><b>${m.name}</b><p>${m.line}</p><div class="sp-price">${ar(m.p)} ريال</div>${P.has('spender') ? '<p class="mk-small">💸 (تحس[|ين] إنك محتاج[|ة] لها… 👀)</p>' : ''}</div>
        <div class="mg-actions"><button class="btn big" data-imp="1">🛍️ [حطها|حطيها] بالسلة</button><button class="btn big green" data-imp="0">🙅 مو بالقائمة</button></div>`);
      return;
    }
    S.bestK = it.opts.findIndex((o) => o[3] === 'best');
    $('#sp-stage').innerHTML = T(`<div class="sp-head"><i>${it.ic}</i><div><b>${it.name}</b><small>[تحتاج|تحتاجين]: ${it.need}</small></div></div>
      <div class="sp-opts">${it.opts.map(([lbl, n, p], k) => `<button class="sp-o" data-o="${k}"><span>${lbl}</span><b>${ar(p)} ريال${n > 1 ? ` <small>× ${ar(n)}</small>` : ''}</b>${P.has('brain') ? `<small class="u">المجموع ${ar(n * p)}</small>` : ''}</button>`).join('')}</div>`);
  }
  function choose(k) {
    const it = ITEMS[S.i]; const [lbl, n, p, q, oops] = it.opts[k];
    const cost = n * p;
    S.spent += cost;
    S.cart.push({ name: it.name, ic: it.ic, lbl, cost, q });
    let msg;
    if (q === 'best') { S.best++; S.score += 30; msg = pick(['✅ أوفر خيار!', '👏 ذكي[|ة]!', '💯 هذا هو']); }
    else if (q === 'ok') { S.score += 12; const bestOpt = it.opts.find((o) => o[3] === 'best'); msg = `🙂 مقبول… بس «${bestOpt[0]}» كان أوفر (${ar(bestOpt[1] * bestOpt[2])})`; }
    else { S.waste++; msg = `🤢 ${oops}`; }
    flash(msg, q !== 'waste', it.tip);
  }
  function impulse(yes) {
    const m = ITEMS[S.i].impulse;
    if (yes) { S.impulse++; S.spent += m.p; S.score -= 10; S.cart.push({ name: m.name, ic: m.ic, lbl: 'مو بالقائمة', cost: m.p, q: 'imp' }); flash(pick(['😅 دخلت السلة… وطلعت من الميزانية', '🛍️ «بس هالمرة!» 😂']), false); }
    else { S.score += 15; flash(pick(['🧘 صامد[|ة]!', '💪 الميزانية تشكرك']), true); }
  }
  function flash(msg, ok, tip) {
    S.lock = true;
    $('#sp-stage').innerHTML = T(`<div class="sp-res ${ok ? 'ok' : 'no'}"><b>${msg}</b>${tip ? `<p>💡 ${tip}</p>` : ''}</div>`);
    draw.t = setTimeout(() => {
      if (S.state !== 'play') return;
      S.lock = false; S.i++;
      if (S.i >= ITEMS.length) return finish();
      draw();
    }, 1500);
    $('#sp-m').textContent = ar(budget() - S.spent);
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play' && !S.lock) {
      const o = e.target.closest('[data-o]'); if (o) return choose(+o.dataset.o);
      const im = e.target.closest('[data-imp]'); if (im) return impulse(im.dataset.imp === '1');
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); draw(); }
  });

  function finish() {
    S.state = 'over';
    const left = budget() - S.spent;
    if (left >= 0) S.score += Math.round(left / 2); else S.score += left;
    S.score = Math.max(0, S.score);
    const st = { best: S.best, waste: S.waste, impulse: S.impulse, spent: S.spent - (P.has('thrifty') ? 40 : 0) };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveHome('shopping', S.score, got.map((x) => x[0]), { left });
    const good = left >= 0 && S.waste === 0;
    const sayN = good ? pick([['jadda', 'ما شاء الله، [تعرف|تعرفين] قيمة الريال… زي أيامنا.'], ['areef', 'معلومة: قارن «سعر الكيلو» مو سعر الكيس 🧮']])
      : S.impulse >= 2 ? ['qurshain', 'سماعة؟! أنا أسمع الأخبار من الراديو من ٤٠ سنة 📻😏'] : pick([['law', 'لو [شيّكت|شيّكتي] التاريخ… ما رميت الحليب.'], ['wasfa', 'الطماط يا حبيبي[|تي] كيلو كيلو، لا [تاخذ|تاخذين] صندوق!']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${good ? '🧾 مقاضي مثالية!' : left < 0 ? '💳 الفاتورة طلعت أكثر!' : '🧾 الفاتورة'}</h2>
      <div class="sp-receipt">${S.cart.map((c) => `<div class="${c.q}"><span>${c.ic} ${c.name} <small>${c.lbl}</small></span><b>${ar(c.cost)}</b></div>`).join('')}<div class="tot"><span>المجموع</span><b>${ar(S.spent)}</b></div></div>
      <ul class="bs-report"><li>💰 ${left >= 0 ? `باقي من الميزانية: ${ar(left)} ريال` : `تعديت الميزانية بـ${ar(-left)} ريال 😬`}</li><li>✅ أوفر خيار: ${ar(S.best)} من ${ar(7)}</li>${S.waste ? `<li>🤢 أكل خرب: ${ar(S.waste)}</li>` : ''}${S.impulse ? `<li>🛍️ أشياء مو بالقائمة: ${ar(S.impulse)}</li>` : ''}</ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مقاضي ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, good ? 'win' : 'lose');
  }
  reset();
  return { stop: () => clearTimeout(draw.t), debug: () => S };
}
