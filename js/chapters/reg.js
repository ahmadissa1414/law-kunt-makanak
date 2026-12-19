// فصل الجامعة: «التسجيل الساعة ١٢».
// النظام يفتح نص الليل، والكل يسجّل معك. [سجّل|سجّلي] ٥ مواد بدون تعارض، و[ابعد|ابعدي] عن الثامنة الصبح لو تقدر[|ين]!
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksUni, perkHtmlUni, saveUni, myMajor } from './uni.js';

const DUR = 70;
const NEED = 5;
const DAYS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس'];
const DSHORT = ['ح', 'ن', 'ث', 'ر', 'خ'];
const PATTERNS = [[0, 2], [1, 3], [0, 3], [4], [1, 4], [2]];
const TIMES = ['٨ ص', '١٠ ص', '١٢ م', '٢ م'];
const DOCS_M = [['د. خالد', 3, 'يشرح زين'], ['د. منصور', 1, 'يحضّر بالأسماء'], ['د. فيصل', 2, 'اختباراته طويلة'], ['د. عبدالله', 3, 'يعطي درجات'], ['د. سامي', 1, 'يقفل الباب ٨:٠١'], ['د. ناصر', 2, 'كويس بس يطوّل']];
const DOCS_F = [['د. هيا', 3, 'تشرح زين'], ['د. منيرة', 1, 'تحضّر بالأسماء'], ['د. ريم', 2, 'اختباراتها طويلة'], ['د. لطيفة', 3, 'تعطي درجات'], ['د. سارة', 1, 'تقفل الباب ٨:٠١'], ['د. نوف', 2, 'كويسة بس تطوّل']];
const MODS = [
  { key: 'lag', icon: '⏳', name: 'السيرفر ثقيل', desc: 'كل شوي يعلّق ثانيتين… والمقاعد تخلص!' },
  { key: 'wifi', icon: '📶', name: 'الراوتر', desc: 'في نص التسجيل أحد بيطفي الراوتر 😤' },
  { key: 'rush', icon: '🏃', name: 'الدفعة كلها صاحية', desc: 'المقاعد تخلص أسرع من العادة!' },
];
const TRAITS = [
  ['regpro', '🗓️', '[ملك|ملكة] التسجيل', (s) => s.n === NEED && s.eights === 0],
  ['compact', '🧳', 'جدول مضغوط', (s) => s.n === NEED && s.days <= 3],
  ['earlybird8', '🌅', 'صاحب[|ة] الثامنة', (s) => s.eights >= 2],
  ['goodprofs', '⭐', '[يعرف|تعرف] الدكاترة', (s) => s.n >= 4 && s.rating >= 2.5],
  ['regfail', '😵', 'التسجيل غلبك', (s) => s.n < 4],
];
const conflict = (a, b) => a.time === b.time && a.days.some((d) => b.days.includes(d));
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export function startReg(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksUni();
  const M = myMajor();
  const friend = avatar({ ...defaultLook(g, 20), skin: 2, hair: 1, glasses: true }, 54);
  root.innerHTML = `<div class="mg reg">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>⏱️ <b id="rg-t">٠</b></span><span>📚 <b id="rg-n">٠</b>/${ar(NEED)}</span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="rg-grid" id="rg-grid"></div>
    <p class="sd-say" id="rg-say"></p>
    <div class="rg-list" id="rg-list"></div>
    <div class="rg-foot"><button class="btn big green" id="rg-done" disabled>✅ اعتمد الجدول</button></div>
    <div class="rg-lag" id="rg-lag"><b>⏳</b><span id="rg-lagt">جاري التحميل…</span></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__reg = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const say = (t) => { const el = $('#rg-say'); el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };

  function build() {
    const names = shuffle(M.courses).slice(0, NEED);
    // حل مضمون أول، وبعدين شعب زيادة
    let sol;
    for (let tries = 0; tries < 200; tries++) {
      sol = [];
      for (let i = 0; i < NEED; i++) {
        const cands = shuffle(PATTERNS.flatMap((d) => [0, 1, 2, 3].map((t) => ({ days: d, time: t })))).filter((c) => !sol.some((s) => conflict(s, c)) && (c.time > 0 || Math.random() < 0.4));
        if (!cands.length) break;
        sol.push(cands[0]);
      }
      if (sol.length === NEED) break;
    }
    const docs = g === 'f' ? DOCS_F : DOCS_M;
    let uid = 0;
    return names.map((n, i) => {
      const secs = [sol[i], ...Array.from({ length: 2 }, () => ({ days: pick(PATTERNS), time: rint(0, 3) }))].map((s, k) => {
        const [dn, r, tag] = pick(docs);
        return { id: ++uid, ...s, doc: dn, r, tag, seats: k === 0 ? rint(9, 15) : rint(3, 18), sol: k === 0 };
      });
      return { n, code: n.length <= 8 ? n : n.split(' ')[0], secs: shuffle(secs), reg: null, lost: false };
    });
  }
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = { state: 'intro', mod, t: DUR + (P.has('organized') ? 8 : 0), open: P.has('procrast') ? 4 : 1.5, courses: build(), lag: 0, lagT: 6 + Math.random() * 4, wifiAt: mod?.key === 'wifi' ? 14 + Math.random() * 10 : -1, rej: 0, held: P.has('social') };
    $('#mg-mod').textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    $('#rg-list').innerHTML = ''; $('#rg-grid').innerHTML = ''; $('#rg-lag').className = 'rg-lag';
    const uses = { brain: 'الشعب اللي تتعارض تبان باهتة', organized: '+٨ ثواني', social: 'خويك يحجز لك مقعد', calm: 'السيرفر ما يوترك', honest: '', creative: '', procrast: '[نمت|نمتي]… [بديت|بديتي] متأخر[|ة]', nervy: '', shady: '' };
    card(`<h2>🗓️ التسجيل الساعة ١٢</h2>
      <div class="quote"><div class="frame sm">${friend}</div><div><b>[خويك|صديقتك]</b><p>«الساعة ١١:٥٩! أول ما يفتح النظام [سجّل|سجّلي] بسرعة… الشعب الحلوة تخلص بدقيقة 😱»</p></div></div>
      <p>تخصصك: <b>${M.icon} ${M.name}</b>. [سجّل|سجّلي] ${ar(NEED)} مواد.</p>
      <ul class="mk-rules"><li>⚠️ لا [تسجل|تسجلين] شعبتين بنفس الوقت (تعارض)</li><li>💺 المقاعد تنقص كل ثانية… [الحق|الحقي]!</li><li>🌅 الثامنة الصبح تنقص من نقاطك، والأيام الأقل أحسن</li><li>⭐ الدكتور الزين يفرق</li></ul>
      ${perkHtmlUni(P, uses)}
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">💻 [افتح|افتحي] البوابة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const regd = () => S.courses.filter((c) => c.reg);
  function drawGrid() {
    const cells = [];
    for (let t = 0; t < 4; t++) {
      cells.push(`<i>${TIMES[t]}</i>`);
      for (let d = 0; d < 5; d++) {
        const c = regd().find((x) => x.reg.time === t && x.reg.days.includes(d));
        cells.push(`<span class="${c ? 'on' : ''} ${t === 0 ? 'eight' : ''}">${c ? c.code : ''}</span>`);
      }
    }
    $('#rg-grid').innerHTML = `<i></i>${DSHORT.map((d) => `<b>${d}</b>`).join('')}${cells.join('')}`;
  }
  function drawList() {
    const mine = regd().map((c) => c.reg);
    $('#rg-list').innerHTML = S.courses.map((c, ci) => `<div class="rg-c ${c.reg ? 'done' : ''} ${c.lost ? 'lost' : ''}">
      <div class="rg-ch"><b>${c.reg ? '✅' : c.lost ? '🔒' : '📘'} ${c.n}</b>${c.reg ? `<button class="btn pill" data-drop="${ci}">✖ حذف</button>` : c.lost ? '<small>كل الشعب انقفلت</small>' : ''}</div>
      ${c.reg ? '' : c.secs.map((s) => { const cf = mine.some((m) => conflict(m, s)); const full = s.seats <= 0; return `<button class="rg-s ${full ? 'full' : ''} ${cf && P.has('brain') ? 'cf' : ''} ${s.seats > 0 && s.seats <= 3 ? 'low' : ''}" data-sec="${ci}:${s.id}"><span>${s.days.map((d) => DAYS[d]).join(' · ')}</span><span class="${s.time === 0 ? 'eight' : ''}">${TIMES[s.time]}</span><span>${s.doc} ${'⭐'.repeat(s.r)}<small>${s.tag}</small></span><em>${full ? 'مكتملة' : `💺${ar(Math.ceil(s.seats))}`}</em></button>`; }).join('')}
    </div>`).join('');
    $('#rg-n').textContent = ar(regd().length);
    $('#rg-done').disabled = !regd().length || S.state !== 'play';
  }
  function tapSec(ci, id) {
    if (S.state !== 'play') return;
    if (S.open > 0) return say('🔒 «النظام مغلق حالياً»… باقي ثواني!');
    if (S.lag > 0) return;
    const c = S.courses[ci]; const s = c.secs.find((x) => x.id === id);
    if (!s || c.reg) return;
    if (s.seats <= 0) return say('😭 الشعبة اكتملت!');
    const other = regd().find((x) => conflict(x.reg, s));
    if (other) { S.rej++; shake(); return say(`⚠️ تعارض مع ${other.n}!`); }
    c.reg = s; s.seats--;
    say(s.time === 0 ? pick(['🌅 الثامنة الصبح… الله يعينك', '🌅 سجلت الثامنة! باي باي نوم 😴']) : s.r === 3 ? pick(['⭐ دكتور[|ة] زين[|ة]! 👌', '⭐ يقولون شرح[ه|ها] ولا أروع']) : s.r === 1 ? '😬 ' + s.tag + '… الله يستر' : '✅ تم التسجيل');
    if (regd().length === NEED) say('🎉 الخمس مواد! [اعتمد|اعتمدي] الجدول');
    drawGrid(); drawList();
  }
  function shake() { const el = root.querySelector('.mg'); el.classList.add('shaky'); setTimeout(() => el.classList.remove('shaky'), 400); }
  function drop(ci) {
    if (S.state !== 'play' || S.lag > 0) return;
    const c = S.courses[ci]; if (!c.reg) return;
    c.reg.seats++; c.reg = null; say('🗑️ حذفت المادة… لا يروح مقعدك!');
    drawGrid(); drawList();
  }

  root.addEventListener('pointerdown', (e) => {
    const s = e.target.closest('[data-sec]'); if (s) { e.preventDefault(); const [ci, id] = s.dataset.sec.split(':').map(Number); return tapSec(ci, id); }
    const d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); return drop(+d.dataset.drop); }
  });
  $('#rg-done').addEventListener('click', () => { if (S.state === 'play' && regd().length) finish(); });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawGrid(); drawList(); say(P.has('procrast') ? '😴 نمت… الساعة ١٢:٠٣! بسرعة!' : '⏰ ١١:٥٩:٥٨…'); }
  });

  let acc = 0;
  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt;
    $('#rg-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#rg-t').parentElement.classList.toggle('neg', S.t < 10);
    if (S.t <= 0) return finish();
    if (S.open > 0) { S.open -= dt; if (S.open <= 0) say('🟢 النظام فتح! [سجّل|سجّلي]!'); return; }
    // المقاعد
    const rate = (S.mod?.key === 'rush' ? 1.6 : 1) * 0.38;
    for (const c of S.courses) for (const s of c.secs) {
      if (s.seats <= 0) continue;
      if (Math.random() < dt * rate * (s.r === 3 ? 1.6 : s.r === 1 ? 0.5 : 1) * (s.sol ? 0.6 : 1)) s.seats -= 1;
      if (s.seats <= 0 && S.held && !c.reg && s.sol) { s.seats = 1; S.held = false; say('👥 خويك حجز لك مقعد في ' + c.n + '!'); }
    }
    for (const c of S.courses) if (!c.reg && !c.lost && c.secs.every((s) => s.seats <= 0)) { c.lost = true; say(`🔒 ${c.n} انقفلت كل شعبها! 😭`); }
    // السيرفر والراوتر
    if (S.lag > 0) { S.lag -= dt; if (S.lag <= 0) $('#rg-lag').className = 'rg-lag'; }
    else if (S.mod?.key === 'lag') { S.lagT -= dt; if (S.lagT <= 0) { S.lagT = 8 + Math.random() * 5; S.lag = P.has('calm') ? 1.3 : 2.2; $('#rg-lagt').textContent = 'جاري التحميل…'; $('#rg-lag').className = 'rg-lag show'; } }
    if (S.wifiAt > 0 && DUR - S.t > S.wifiAt) { S.wifiAt = -1; S.lag = 4; $('#rg-lagt').textContent = g === 'f' ? '📶 «مين طفى الراوتر؟!» — «أنا، الكل نايم!» 👩' : '📶 «مين طفى الراوتر؟!» — «أنا، روح نام!» 👩'; $('#rg-lag').className = 'rg-lag show'; }
    acc += dt; if (acc > 0.25) { acc = 0; drawList(); }
  }

  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const R = regd();
    const n = R.length;
    const eights = R.filter((c) => c.reg.time === 0).length;
    const days = new Set(R.flatMap((c) => c.reg.days)).size;
    const rating = n ? R.reduce((a, c) => a + c.reg.r, 0) / n : 0;
    const score = Math.round(n * 100 - eights * 15 + (n === NEED ? (5 - days) * 20 : 0) + R.reduce((a, c) => a + c.reg.r * 10, 0) + Math.max(0, S.t) * 2 - S.rej * 5);
    const st = { n, eights, days, rating };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveUni('reg', score, got.map((x) => x[0]), { n });
    const sayN = n === NEED && eights === 0 ? pick([['maqult', 'ما قلت لك؟ اللي يسجل بدري يرتاح الفصل كله.'], ['trend', '«جدولي بدون ثامنة» 😎 ترند الدفعة!']])
      : n < 4 ? pick([['jadda', 'ما عليه يا [ولدي|بنتي]، الحذف والإضافة جاي… لا [تزعل|تزعلين].'], ['law', 'لو [سجلت|سجلتي] أول ما فتح… كان المواد ما راحت.']])
        : pick([['areef', 'حيلة: سجّل المادة اللي شعبها قليلة أول، والباقي بعدين.'], ['qurshain', 'ثامنة الصبح؟ زين! توفر فلوس القهوة… تنام بالمحاضرة 😂']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${n === NEED ? (eights ? '📚 [سجلت|سجلتي] كل شي!' : '🎉 جدول الأحلام!') : n >= 3 ? '😅 جدول ناقص' : '😭 التسجيل غلبك'}</h2>
      <div class="rg-grid mini">${$('#rg-grid').innerHTML}</div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report"><li>📚 سجلت ${ar(n)} من ${ar(NEED)} مواد</li><li>🌅 الثامنة الصبح: ${eights ? `${ar(eights)} ${eights === 1 ? 'مادة' : 'مواد'}` : 'ولا مادة 😎'}</li><li>📅 تداوم ${ar(days)} ${days >= 3 ? 'أيام' : days === 2 ? 'يومين' : 'يوم'} بالأسبوع</li>${S.rej ? `<li>⚠️ حاولت تسجل تعارض ${ar(S.rej)} مرة</li>` : ''}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith("«") ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 فصل جديد</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, n >= 4 ? 'win' : 'lose');
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
