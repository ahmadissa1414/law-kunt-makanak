// فصل البيت والعيلة (للأولاد): «صيانة البيت» 🔧
// ٤ مشاكل بالبيت. [اعرف|اعرفي] السبب من العلامات، وبعدين [رتّب|رتّبي] الخطوات بالترتيب الصح… وفيه خطوات غلط (وخطيرة!) مخلوطة معها.
// أو [اتصل|اتصلي] بفني 📞 (يكلّف، بس أحياناً هو الصح!). بدون وقت.
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHome, perkHtmlHome, saveHome } from './home.js';

// steps: الصح بالترتيب. bad: خطوات غلط [نص، خطير؟، وش يصير]
const JOBS = [
  {
    ic: '🚰', name: 'الحنفية تنقط', story: 'طق… طق… طق… طول الليل 😩',
    diag: ['وش السبب؟', [['الجلدة اللي داخلها خربانة', 1], ['الموية زايدة بالخزان', 0], ['الحنفية زعلانة 😂', 0]]],
    steps: ['سكّر محبس الموية', 'فك راس الحنفية', 'غيّر الجلدة', 'ركّبها و[جرّب|جرّب]'],
    bad: [['اضربها بالمطرقة', 1, 'الحنفية طارت والموية رشّت السقف 💦😂'], ['لفّها بشريط لاصق', 0, 'الشريط سقط بعد ساعة… طق طق 🙄']],
    tech: 150, techRight: false,
  },
  {
    ic: '💡', name: 'الكهرباء طفت بالمطبخ', story: '[شغلت|شغلت] الغلاية والمايكرويف والمكوى بنفس الوقت… وطاااخ! 🌑',
    diag: ['وش صار؟', [['القاطع فصل من الحمل الزايد', 1], ['الكهرباء مقطوعة عن الحي كله', 0], ['اللمبة احترقت', 0]]],
    steps: ['طفّ الأجهزة اللي كانت شغالة', 'روح للطبلون', 'ارفع القاطع اللي نازل', 'شغّل الأجهزة وحدة وحدة'],
    bad: [['افتح الفيش بالمفك وهو شغال', 1, '⚡ لا لا لا! الكهرباء خطيرة… هذا أخطر شي ممكن تسويه'], ['ارفع القاطع وكل الأجهزة شغالة', 0, 'طاخ… فصل مرة ثانية 🌑']],
    tech: 200, techRight: false,
  },
  {
    ic: '❄️', name: 'المكيف ما يبرد', story: 'المكيف شغال… بس الهوا حار والغبار يطلع 🥵',
    diag: ['وش السبب الأغلب؟', [['الفلتر وسخ ومسدود', 1], ['المكيف خرب ولازم ينشرى جديد', 0], ['بطاريات الريموت', 0]]],
    steps: ['طفّ المكيف وافصله من الكهرباء', 'طلّع الفلتر', 'اغسله بالموية', 'نشّفه ورجّعه'],
    bad: [['نظّف الفلتر والمكيف شغال', 1, 'المروحة لقطت الفوطة… خطر! ⚠️'], ['رش عليه عطر 🌸', 0, 'صار حار… وريحته ورد 😂']],
    tech: 250, techRight: false,
  },
  {
    ic: '🔥', name: 'ريحة غاز بالمطبخ!', story: 'دخلت المطبخ… ريحة غاز قوية 😨',
    diag: ['وش أول شي؟', [['لا [تلمس|تلمسين] أي مفتاح كهرباء أو نار', 1], ['[شغّل|شغّلي] النور عشان [تشوف|تشوفين]', 0], ['[دوّر|دوّري] التسريب بالولاعة', 0]]],
    steps: ['افتح الشبابيك', 'سكّر محبس الغاز', 'اطلع[|ي] وطلّع العيلة برا', 'اتصل بالطوارئ أو الفني من برا'],
    bad: [['شغّل الشفاط', 1, '⚠️ أي شرارة مع الغاز خطيرة جداً! لا مفاتيح ولا نار'], ['ولّع الولاعة عشان تشوف', 1, '⚠️ لااا! الغاز مع النار خطر كبير']],
    tech: 0, techRight: true,
  },
];
const TRAITS = [
  ['handyman', '🔧', '[أبو|أم] الصيانة', (s) => s.perfect >= 3],
  ['safetyfirst', '🦺', 'السلامة أولاً', (s) => s.danger === 0],
  ['callpro', '📞', '[يتصل|تتصل] بالفني على كل شي', (s) => s.calls >= 3],
  ['riskydiy', '⚡', '[يخاطر|تخاطر]!', (s) => s.danger >= 2],
];

export function startFix(root, opts) {
  const g = 'm';
  const T = (s) => gx(s, g);
  const P = perksHome();
  root.innerHTML = T(`<div class="mg fix">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🔧 <b id="fx-i">١</b>/${ar(JOBS.length)}</span><span>💰 <b id="fx-m">٠</b></span><span>⭐ <b id="fx-s">٠</b></span></div>
    <div class="fx-prob" id="fx-prob"></div>
    <div class="fx-stage" id="fx-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__fix = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', ji: 0, phase: 'diag', score: 0, spent: 0, perfect: 0, danger: 0, calls: 0, seq: [], pool: [], log: [] };
    const uses = { brain: 'تعرف السبب أسهل', calm: 'ما تستعجل بالخطوات الخطيرة', thrifty: 'الفني يعطيك خصم ٥٠٪', organized: '' };
    card(`<h2>🔧 صيانة البيت</h2>
      <p>أول بيت لك… وأول مشاكل! 😅 ${ar(JOBS.length)} مشاكل تنتظرك.</p>
      <ul class="mk-rules"><li>🔍 اعرف السبب من العلامات</li><li>🧩 رتّب الخطوات بالترتيب الصح… وانتبه للخطوات الغلط</li><li>⚠️ بعض الخطوات خطيرة! السلامة أول شي</li><li>📞 تقدر تتصل بفني… يكلّف، بس أحياناً هو الصح</li><li>⏳ ما فيه وقت… خذ راحتك</li></ul>
      ${perkHtmlHome(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🧰 جيب الشنطة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const J = () => JOBS[S.ji];
  const techCost = () => Math.round(J().tech * (P.has('thrifty') ? 0.5 : 1));
  function hud() { $('#fx-i').textContent = ar(S.ji + 1); $('#fx-m').textContent = ar(S.spent); $('#fx-s').textContent = ar(S.score); }
  function drawDiag() {
    hud();
    const j = J(); S.job = j;
    $('#fx-prob').innerHTML = T(`<i>${j.ic}</i><div><b>${j.name}</b><p>${j.story}</p></div>`);
    $('#fx-stage').innerHTML = T(`<h3>🔍 ${j.diag[0]}</h3><div class="iv-ans">${j.diag[1].map((d, i) => [d, i]).sort(() => Math.random() - 0.5).map(([[t, ok], i]) => `<button class="qz-o ${P.has('brain') && ok ? 'hint' : ''}" data-dg="${i}">${t}</button>`).join('')}</div>`);
  }
  function diag(i) {
    const ok = J().diag[1][i][1];
    S.diagOk = !!ok;
    S.score += ok ? 25 : 0;
    S.phase = 'steps';
    const j = J();
    S.seq = [];
    S.pool = [...j.steps.map((t) => ({ t, ok: true })), ...j.bad.map(([t, d, w]) => ({ t, ok: false, d, w }))].sort(() => Math.random() - 0.5);
    S.msg = ok ? '✅ صح! الحين [رتّب|رتّبي] الخطوات:' : `🤔 مو بالضبط… السبب: «${j.diag[1].find((d) => d[1])[0]}». [رتّب|رتّبي] الخطوات:`;
    drawSteps();
  }
  function drawSteps() {
    hud();
    const j = J();
    $('#fx-stage').innerHTML = T(`<p class="fx-msg">${S.msg}</p>
      <div class="fx-seq">${j.steps.map((_, i) => `<div class="fx-slot ${S.seq[i] ? 'full' : ''}" ${S.seq[i] ? `data-un="${i}"` : ''}><b>${ar(i + 1)}</b>${S.seq[i] ? S.seq[i].t : ''}</div>`).join('')}</div>
      <div class="fx-pool">${S.pool.map((s, i) => (S.seq.includes(s) ? '' : `<button class="fx-step" data-st="${i}">${s.t}</button>`)).join('')}</div>
      <div class="mg-actions"><button class="btn big green" data-go="1" ${S.seq.length === j.steps.length ? '' : 'disabled'}>🔧 [نفّذ|نفّذي]</button><button class="btn" data-tech="1">📞 [اتصل|اتصلي] بفني${techCost() ? ` (${ar(techCost())} ريال)` : ''}</button></div>`);
  }
  function addStep(i) {
    const s = S.pool[i]; const j = J();
    if (S.seq.includes(s) || S.seq.length >= j.steps.length) return;
    S.seq.push(s); drawSteps();
  }
  function run() {
    const j = J();
    const bad = S.seq.find((s) => !s.ok);
    let right = 0; S.seq.forEach((s, i) => { if (s.ok && s.t === j.steps[i]) right++; });
    let res; let pts;
    if (bad) {
      if (bad.d) S.danger++;
      pts = -20 - (bad.d ? 30 : 0);
      res = `${bad.d ? '⚠️' : '😅'} «${bad.t}» → ${bad.w}`;
    } else if (right === j.steps.length) {
      S.perfect++; pts = 100 + (S.diagOk ? 20 : 0);
      res = pick(['✅ تصلّح! أبوك فخور فيك 💪', '✅ شغل محترفين! 🔧', '✅ ولا كأنك فني 😎']);
      if (j.techRight) res = '✅ تصرف سليم 👏 والفني جاء وصلّح التسريب. السلامة أهم شي!';
    } else { pts = right * 15; res = `🤏 الخطوات صحيحة بس الترتيب لخبطة… صح ${ar(right)} من ${ar(j.steps.length)}`; }
    S.score += pts; S.log.push([j.ic, j.name, bad ? (bad.d ? 'danger' : 'bad') : right === j.steps.length ? 'ok' : 'half']);
    next(res, pts, !bad && right === j.steps.length);
  }
  function tech() {
    const j = J(); const c = techCost();
    S.calls++; S.spent += c;
    let pts; let res;
    if (j.techRight) { pts = 60; res = '📞 قرار صح! بس [تذكّر|تذكّري]: [افتح|افتحي] الشبابيك و[اطلع|اطلعي] قبل [تتصل|تتصلين] من برا 🏃'; }
    else { pts = 30 - Math.round(c / 10); res = `📞 الفني جاء… «هذي تاخذ ٥ دقايق! 😄» وأخذ ${ar(c)} ريال`; }
    S.score += pts; S.log.push([j.ic, j.name, 'tech']);
    next(res, pts, j.techRight);
  }
  function next(res, pts, win) {
    S.phase = 'res';
    const last = S.ji >= JOBS.length - 1;
    card(`<h2>${J().ic} ${J().name}</h2><p>${res}</p><div class="mg-score"><b>${pts >= 0 ? '+' : ''}${ar(pts)}</b></div>
      <p class="mk-small">💡 الصح: ${J().steps.map((s, i) => `${ar(i + 1)}) ${s}`).join(' ← ')}</p>
      <div class="mg-actions"><button class="btn big green" data-mg="next">${last ? '🏁 خلصت' : '➡️ المشكلة الجاية'}</button></div>`, win ? 'win' : 'lose');
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play' && !$over.classList.contains('show')) {
      const d = e.target.closest('[data-dg]'); if (d && S.phase === 'diag') return diag(+d.dataset.dg);
      const st = e.target.closest('[data-st]'); if (st && S.phase === 'steps') return addStep(+st.dataset.st);
      const un = e.target.closest('[data-un]'); if (un && S.phase === 'steps') { S.seq.splice(+un.dataset.un, 1); return drawSteps(); }
      const go = e.target.closest('[data-go]'); if (go && !go.disabled && S.phase === 'steps') return run();
      if (e.target.closest('[data-tech]') && (S.phase === 'steps' || S.phase === 'diag')) return tech();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawDiag(); }
    if (b.dataset.mg === 'next' && S.phase === 'res') { hide(); S.ji++; if (S.ji >= JOBS.length) return finish(); S.phase = 'diag'; drawDiag(); }
  });

  function finish() {
    S.state = 'over';
    S.score = Math.max(0, S.score);
    const st = { perfect: S.perfect, danger: S.danger, calls: S.calls };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveHome('fix', S.score, got.map((x) => x[0]), { spent: S.spent });
    const sayN = S.danger ? ['areef', 'الكهرباء والغاز ما فيها تجربة… السلامة أول ⚠️'] : S.perfect >= 3 ? pick([['maqult', 'ما قلت لك؟ الرجال يعرف يصلّح بيته 🔧'], ['qurshain', 'وفّرت فلوس الفني… هذا ولدي! 💰😏']])
      : pick([['law', 'لو سكّرت المحبس أول… كان ما تبللت 😂'], ['oloom', 'معلومة: ٩٠٪ من مشاكل المكيف = فلتر وسخ 🤓']]);
    const nr = NARRATORS[sayN[0]];
    const ICON = { ok: '✅', half: '🤏', bad: '😅', danger: '⚠️', tech: '📞' };
    card(`<h2>${S.danger ? '⚠️ البيت سليم… بس انتبه!' : S.perfect >= 3 ? '🔧 أبو الصيانة!' : '🏠 خلصت الصيانة'}</h2>
      <ul class="bs-report">${S.log.map(([ic, n, r]) => `<li>${ic} ${n}: ${ICON[r]}</li>`).join('')}${S.spent ? `<li>💰 صرفت على الفني: ${ar(S.spent)} ريال</li>` : ''}</ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 صيانة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.danger === 0 && S.perfect >= 2 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
