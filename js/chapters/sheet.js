// فصل أول وظيفة: «تقرير المدير» 📊
// المدير يبي التقرير… بس فيه أرقام غلط! المجاميع صحيحة، والغلط في الخانات.
// [اضغط|اضغطي] على اسم الصف أو العمود عشان الآلة الحاسبة 🧮 تجمعه، و[لاقِ|لاقي] الخانة الغلط و[صلّحها|صلّحيها]. بدون وقت 😌
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick, rint } from '../text.js';
import { perksJob, perkHtmlJob, saveJob } from './job.js';

const ROUNDS = [
  { title: 'مبيعات الفروع', rows: ['الرياض', 'جدة', 'الدمام'], cols: ['يناير', 'فبراير', 'مارس'], errs: 1, max: 60 },
  { title: 'طلبات المنتجات', rows: ['☕ قهوة', '🍵 شاي', '🧃 عصير', '💧 موية'], cols: ['الأحد', 'الاثنين', 'الثلاثاء'], errs: 2, max: 80 },
  { title: 'زيارات المتجر', rows: ['أبها', 'تبوك', 'حائل', 'القصيم'], cols: ['أسبوع ١', 'أسبوع ٢', 'أسبوع ٣', 'أسبوع ٤'], errs: 3, max: 95 },
];
const BOSS = [
  'المدير: «التقرير لازم يكون مضبوط… بعرضه على الإدارة العليا!» 😰',
  'المدير: «آخر واحد سلّمني تقرير غلط… صار يسوي القهوة للقسم ☕»',
  'المدير: «هالمرة أكبر… بس أنا واثق فيك 💪»',
];
const TRAITS = [
  ['eagleeye', '🦅', 'عين صقر', (s) => s.fixed === s.total && s.wrong === 0],
  ['excelpro', '📊', 'وحش[|ة] إكسل', (s) => s.fixed === s.total && s.calc <= s.total * 3],
  ['doublecheck', '🔍', '[يراجع|تراجع] كل شي', (s) => s.calc >= 10 && s.fixed === s.total],
  ['sloppy', '🫠', 'سلّم[|ت] وفيه غلط', (s) => s.missed >= 2],
];
const swapDigits = (n) => { const s = String(n); return s.length === 2 && s[0] !== s[1] ? +(s[1] + s[0]) : n + 9; };

export function startSheet(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksJob();
  root.innerHTML = T(`<div class="mg sheet">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>📊 <b id="sh-r">١</b>/٣</span><span>🧮 <b id="sh-c">٠</b></span><span>⭐ <b id="sh-s">٠</b></span></div>
    <div class="st-boss" id="st-boss"></div>
    <div class="st-wrap" id="st-wrap"></div>
    <div class="st-calc" id="st-calc">🧮 [اضغط|اضغطي] اسم صف أو عمود عشان أجمعه لك</div>
    <div class="st-pop" id="st-pop"></div>
    <div class="st-foot"><button class="btn big green" data-sub="1">📤 [سلّم|سلّمي] التقرير</button></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__sht = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function build(ri) {
    const R = ROUNDS[ri];
    const nr = R.rows.length; const nc = R.cols.length;
    const truth = R.rows.map(() => R.cols.map(() => rint(10, R.max)));
    const shown = truth.map((r) => [...r]);
    // الأغلاط في صفوف وأعمدة مختلفة
    const rs = [...Array(nr).keys()].sort(() => Math.random() - 0.5).slice(0, R.errs);
    const cs = [...Array(nc).keys()].sort(() => Math.random() - 0.5).slice(0, R.errs);
    const errs = rs.map((r, i) => [r, cs[i]]);
    for (const [r, c] of errs) {
      const v = truth[r][c];
      const bad = pick([swapDigits(v), v + 10, Math.max(1, v - 10), v + rint(3, 8)]);
      shown[r][c] = bad === v ? v + 7 : bad;
    }
    return { R, truth, shown, errs, fixed: new Set(), sel: null };
  }
  function reset() {
    S = { state: 'intro', ri: 0, score: 0, calc: 0, fixed: 0, wrong: 0, missed: 0, total: ROUNDS.reduce((n, r) => n + r.errs, 0), cur: null };
    const uses = { brain: 'تلميح: كم غلطة بالجدول', organized: 'الصفوف الصح تتلوّن ✅', calm: 'الغلط ما ينقص كثير', };
    card(`<h2>📊 تقرير المدير</h2>
      <p>المدير عطاك تقرير و قال: «[راجعه|راجعيه] قبل أعرضه!» 😅</p>
      <ul class="mk-rules"><li>✅ المجاميع (آخر صف وآخر عمود) صحيحة</li><li>🧮 [اضغط|اضغطي] اسم الصف أو العمود وأجمعه لك</li><li>🔍 الخانة الغلط = تقاطع صف غلط مع عمود غلط</li><li>✏️ [اضغط|اضغطي] الخانة و[اختر|اختاري] الرقم الصح</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlJob(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">📂 [افتح|افتحي] التقرير</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const rowSum = (t, r) => t[r].reduce((a, b) => a + b, 0);
  const colSum = (t, c) => t.reduce((a, row) => a + row[c], 0);
  function draw() {
    const C = S.cur; const { R } = C;
    $('#sh-r').textContent = ar(S.ri + 1); $('#sh-c').textContent = ar(S.calc); $('#sh-s').textContent = ar(S.score);
    const okRow = (r) => rowSum(C.shown, r) === rowSum(C.truth, r);
    const okCol = (c) => colSum(C.shown, c) === colSum(C.truth, c);
    const tint = P.has('organized');
    let h = `<table class="st-t"><caption>${R.title}${P.has('brain') ? ` <small>(🧠 فيه ${ar(R.errs - C.fixed.size)} غلط)</small>` : ''}</caption><tr><th></th>${R.cols.map((c, i) => `<th class="st-h ${tint && okCol(i) ? 'ok' : ''}" data-col="${i}">${c}</th>`).join('')}<th class="st-tot">المجموع</th></tr>`;
    R.rows.forEach((rn, r) => {
      h += `<tr><th class="st-h ${tint && okRow(r) ? 'ok' : ''}" data-row="${r}">${rn}</th>${R.cols.map((_, c) => `<td class="st-cell ${C.sel && C.sel[0] === r && C.sel[1] === c ? 'sel' : ''} ${C.fixed.has(`${r},${c}`) ? 'fixed' : ''}" data-cell="${r},${c}">${ar(C.shown[r][c])}</td>`).join('')}<td class="st-tot">${ar(rowSum(C.truth, r))}</td></tr>`;
    });
    h += `<tr><th class="st-tot">المجموع</th>${R.cols.map((_, c) => `<td class="st-tot">${ar(colSum(C.truth, c))}</td>`).join('')}<td class="st-tot">${ar(C.truth.flat().reduce((a, b) => a + b, 0))}</td></tr></table>`;
    $('#st-wrap').innerHTML = T(h);
  }
  function calc(kind, i) {
    const C = S.cur; S.calc++;
    const got = kind === 'row' ? rowSum(C.shown, i) : colSum(C.shown, i);
    const want = kind === 'row' ? rowSum(C.truth, i) : colSum(C.truth, i);
    const name = kind === 'row' ? C.R.rows[i] : C.R.cols[i];
    $('#st-calc').innerHTML = T(`🧮 <b>${name}</b>: ${ar(got)} ${got === want ? `= ${ar(want)} ✅` : `≠ ${ar(want)} ❌ <small>(الفرق ${ar(Math.abs(got - want))})</small>`}`);
    $('#sh-c').textContent = ar(S.calc);
  }
  function openCell(r, c) {
    const C = S.cur; C.sel = [r, c]; draw();
    if (C.fixed.has(`${r},${c}`)) { $('#st-pop').className = 'st-pop'; return; }
    const v = C.shown[r][c];
    const isErr = C.errs.some(([a, b]) => a === r && b === c);
    // الرقم الصح لهالخانة (لو غلط) = المكتوب + فرق الصف
    const right = isErr ? C.truth[r][c] : v;
    const opts = new Set(isErr ? [right] : []);
    for (const d of [10, -10, 9, -9, 5, 1]) { if (opts.size >= 3) break; const x = right + d; if (x > 0 && x !== v) opts.add(x); }
    const list = [...opts].sort(() => Math.random() - 0.5);
    $('#st-pop').className = 'st-pop show';
    $('#st-pop').innerHTML = T(`<b>✏️ ${C.R.rows[r]} · ${C.R.cols[c]}: ${ar(v)}</b><div class="st-opts">${list.map((x) => `<button class="qz-o" data-fix="${x}">${ar(x)}</button>`).join('')}<button class="qz-o keep" data-fix="keep">👍 صحيح، خلّه</button></div>`);
  }
  function fix(val) {
    const C = S.cur; const [r, c] = C.sel || []; if (r == null) return;
    const isErr = C.errs.some(([a, b]) => a === r && b === c);
    $('#st-pop').className = 'st-pop';
    if (val === 'keep') { C.sel = null; return draw(); }
    if (isErr && +val === C.truth[r][c]) {
      const own = C.errs.find(([a, b]) => a === r && b === c)[2];
      C.shown[r][c] = +val;
      if (own) { C.errs = C.errs.filter(([a, b]) => !(a === r && b === c)); $('#st-calc').innerHTML = T('↩️ رجّعتها زي ما كانت 😅'); C.sel = null; return draw(); }
      C.fixed.add(`${r},${c}`); S.fixed++; S.score += 40;
      $('#st-calc').innerHTML = T(pick(['✅ صح! صلّحتها', '✅ ممتاز، الرقم ضبط', '✅ 👏 عين صقر']));
    } else {
      S.wrong++; S.score -= P.has('calm') ? 5 : 10;
      if (!isErr) C.shown[r][c] = +val; // خرّب خانة صحيحة 😅
      $('#st-calc').innerHTML = T(isErr ? '❌ لا، مو هذا الرقم… [جرب|جربي] الآلة الحاسبة 🧮' : '😬 هذي الخانة كانت صح… و[غيرتها|غيرتيها]! ([رجّعها|رجّعيها])');
      if (!isErr) C.errs.push([r, c, 'own']); // تصير غلطة لازم ترجع
    }
    C.sel = null; draw();
  }
  function startRound() {
    S.cur = build(S.ri);
    $('#st-boss').textContent = T(BOSS[S.ri]);
    $('#st-calc').innerHTML = T('🧮 [اضغط|اضغطي] اسم صف أو عمود عشان أجمعه لك');
    draw();
  }
  function submit() {
    const C = S.cur;
    const left = C.errs.filter(([r, c]) => C.shown[r][c] !== C.truth[r][c]).length;
    // الخانات اللي خرّبها اللاعب وما رجّعها تنحسب غلط بعد
    S.missed += left; S.score -= left * 25;
    if (!left) S.score += 30;
    const msg = left ? `المدير: «فيه ${ar(left)} غلط… 🤨 بصلّحه أنا هالمرة»` : pick(['المدير: «ممتاز! 👏»', 'المدير: «هذا التقرير اللي أبيه 💯»', 'المدير: «مرتب! بعرضه كذا»']);
    S.ri++;
    if (S.ri >= ROUNDS.length) return finish(msg);
    card(`<h2>${left ? '😅' : '🎉'} ${msg}</h2><div class="mg-actions"><button class="btn big green" data-mg="next">📂 التقرير الجاي</button></div>`);
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play' && !$over.classList.contains('show')) {
      const rw = e.target.closest('[data-row]'); if (rw) return calc('row', +rw.dataset.row);
      const cl = e.target.closest('[data-col]'); if (cl) return calc('col', +cl.dataset.col);
      const ce = e.target.closest('[data-cell]'); if (ce) { const [r, c] = ce.dataset.cell.split(',').map(Number); return openCell(r, c); }
      const f = e.target.closest('[data-fix]'); if (f) return fix(f.dataset.fix);
      if (e.target.closest('[data-sub]')) return submit();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); startRound(); }
    if (b.dataset.mg === 'next' && S.state === 'play') { hide(); startRound(); }
  });

  function finish(lastMsg) {
    S.state = 'over';
    S.score = Math.max(0, S.score);
    const st = { fixed: S.fixed, total: S.total, wrong: S.wrong, calc: S.calc, missed: S.missed };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveJob('sheet', S.score, got.map((x) => x[0]));
    const perfect = S.missed === 0;
    const sayN = perfect ? pick([['maqult', 'ما قلت لك؟ الرياضيات اللي ذاكرتها نفعت.'], ['trend', '«موظف[|ة] الشهر» 🏆 من أول شهر!']])
      : pick([['qurshain', 'أنا أيامي كنا نحسب بالأصابع… وما نغلط 😏'], ['law', 'لو [جمعت|جمعتي] كل صف قبل [تسلّم|تسلّمين]… كان ضبط.']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${perfect ? '🏆 تقارير مضبوطة!' : '📊 خلصت التقارير'}</h2><p>${lastMsg}</p>
      <ul class="bs-report"><li>✅ صلّحت: ${ar(S.fixed)}/${ar(S.total)}</li><li>🧮 استخدمت الحاسبة: ${ar(S.calc)} مرة</li>${S.wrong ? `<li>❌ تصليح غلط: ${ar(S.wrong)}</li>` : ''}${S.missed ? `<li>🫠 غلط وصل للمدير: ${ar(S.missed)}</li>` : ''}</ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 تقارير ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, perfect ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
