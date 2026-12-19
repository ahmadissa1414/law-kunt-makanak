// فصل الشيخوخة: «علبة الدواء» 💊
// الدكتور كتب لك وصفة… [رتّب|رتّبي] الحبوب في علبة الأسبوع: ٦ الصبح (على الريق)، ٨ الصبح (بعد الفطور)، ٢ الظهر (بعد الغدا)، ١٠ بالليل (قبل النوم).
// [اقرأ|اقرئي] الوصفة زين: «كل ٨ ساعات»، «على الريق»، «لا ينأخذ مع…». ٣ وصفات، و[اسأل|اسألي] الصيدلي يراجع لك. بدون وقت.
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksOld, perkHtmlOld, saveOld } from './old.js';

const SLOTS = [['🌅', '٦ الصبح', 'على الريق'], ['🍳', '٨ الصبح', 'بعد الفطور'], ['🍛', '٢ الظهر', 'بعد الغدا'], ['🌙', '١٠ بالليل', 'قبل النوم']];
const FOOD = [1, 2];
const MEDS = {
  bp: { ic: '💊', name: 'دواء الضغط', rx: 'حبة وحدة كل يوم الصبح بعد الفطور', ok: (s) => eq(s, [1]), hint: 'الصبح بعد الفطور = ٨ الصبح' },
  stomach: { ic: '🟣', name: 'دواء المعدة', rx: 'حبة على الريق قبل الفطور', ok: (s) => eq(s, [0]), hint: 'على الريق = قبل أي أكل' },
  chol: { ic: '⚪', name: 'دواء الكوليسترول', rx: 'حبة قبل النوم', ok: (s) => eq(s, [3]), hint: 'قبل النوم = ١٠ بالليل' },
  abx: { ic: '🔵', name: 'مضاد حيوي', rx: '٣ مرات باليوم، كل ٨ ساعات بالضبط', ok: (s) => eq(s, [0, 2, 3]), hint: '٦ الصبح ← ٢ الظهر ← ١٠ بالليل = كل ٨ ساعات' },
  vitd: { ic: '🟡', name: 'فيتامين د', rx: 'حبة وحدة مع أكلة', ok: (s) => s.length === 1 && FOOD.includes(s[0]), hint: 'مع أكلة = بعد الفطور أو الغدا' },
  iron: { ic: '🔴', name: 'حديد', rx: 'حبة بعد الأكل… ولا تاخذه مع الكالسيوم بنفس الوقت!', ok: (s, A) => s.length === 1 && FOOD.includes(s[0]) && !(A.calc || []).includes(s[0]), hint: 'بعد أكلة، بس مو بنفس وقت الكالسيوم' },
  calc: { ic: '🥛', name: 'كالسيوم', rx: 'حبة مع الأكل', ok: (s, A) => s.length === 1 && FOOD.includes(s[0]) && !(A.iron || []).includes(s[0]), hint: 'مع أكلة، وبعيد عن الحديد' },
};
function eq(a, b) { return a.length === b.length && b.every((x) => a.includes(x)); }
const ROUNDS = [['bp', 'stomach', 'chol'], ['bp', 'abx', 'vitd', 'chol'], ['stomach', 'abx', 'iron', 'calc', 'bp']];
const TRAITS = [
  ['carefulrx', '📋', '[يقرأ|تقرأ] الوصفة زين', (s) => s.first === 3],
  ['pharmafriend', '👩‍⚕️', 'صاحب[|ة] الصيدلي', (s) => s.checks >= 7],
  ['healthyelder', '💪', 'صحت[ه|ها] حديد', (s) => s.first >= 2],
];

export function startMeds(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksOld();
  root.innerHTML = T(`<div class="mg meds">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>📋 <b id="md-r">١</b>/٣</span><span>👩‍⚕️ <b id="md-c">٠</b></span><span>⭐ <b id="md-s">٠</b></span></div>
    <div class="md-box" id="md-box"></div>
    <div class="md-rx" id="md-rx"></div>
    <div class="md-foot"><div class="md-msg" id="md-msg">👆 [اختر|اختاري] دواء، وبعدين [اضغط|اضغطي] الوقت</div><button class="btn big green" data-chk="1">👩‍⚕️ [خل|خلي] الصيدلي يراجع</button></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__med = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', ri: 0, A: {}, sel: null, checks: 0, rc: 0, first: 0, score: 0 };
    const uses = { brain: 'الكلمات المهمة بالوصفة ملوّنة', organized: 'الصيدلي يقول لك وش الغلط بالضبط', forgetful: 'الصيدلي يذكّرك 😅' };
    card(`<h2>💊 علبة الدواء</h2>
      <p>الدكتور: «هذي أدويتك… [انتبه|انتبهي] للمواعيد!» 🩺</p>
      <ul class="mk-rules"><li>📋 [اقرأ|اقرئي] كل وصفة زين</li><li>👆 [اختر|اختاري] الدواء و[اضغط|اضغطي] الوقت (مرة ثانية تشيله)</li><li>👩‍⚕️ الصيدلي يراجع لك… وكل ما [صلّحت|صلّحتي] من أول مرة أحسن</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlOld(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">💊 [افتح|افتحي] العلبة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const R = () => ROUNDS[S.ri];
  const hl = (t) => (P.has('brain') ? t.replace(/(على الريق|قبل النوم|كل ٨ ساعات بالضبط|بعد الفطور|مع أكلة|مع الأكل|بعد الأكل|لا تاخذه مع الكالسيوم)/g, '<mark>$1</mark>') : t);
  function draw(res) {
    $('#md-r').textContent = ar(S.ri + 1); $('#md-c').textContent = ar(S.checks); $('#md-s').textContent = ar(S.score);
    $('#md-box').innerHTML = T(SLOTS.map(([ic, t, sub], i) => `<button class="md-slot ${S.sel ? 'can' : ''}" data-slot="${i}"><b>${ic} ${t}</b><small>${sub}</small><div>${R().filter((k) => (S.A[k] || []).includes(i)).map((k) => `<span>${MEDS[k].ic}</span>`).join('')}</div></button>`).join(''));
    $('#md-rx').innerHTML = T(R().map((k) => { const m = MEDS[k]; const r = res?.[k]; return `<button class="md-med ${S.sel === k ? 'on' : ''} ${r === true ? 'ok' : r === false ? 'no' : ''}" data-med="${k}"><i>${m.ic}</i><div><b>${m.name}</b><small>${hl(m.rx)}</small>${r === false && (P.has('organized') || P.has('forgetful')) ? `<em>💡 ${m.hint}</em>` : ''}</div>${r === true ? '✅' : r === false ? '❌' : ''}</button>`; }).join(''));
  }
  function toggle(i) {
    if (!S.sel) return;
    const a = S.A[S.sel] = S.A[S.sel] || [];
    const j = a.indexOf(i); if (j >= 0) a.splice(j, 1); else a.push(i);
    draw();
  }
  function check() {
    S.checks++; S.rc++;
    const res = Object.fromEntries(R().map((k) => [k, MEDS[k].ok(S.A[k] || [], S.A)]));
    const bad = R().filter((k) => !res[k]);
    if (!bad.length) {
      const pts = S.rc === 1 ? 150 : Math.max(40, 150 - (S.rc - 1) * 30);
      if (S.rc === 1) S.first++;
      S.score += pts;
      draw(res);
      const last = S.ri >= ROUNDS.length - 1;
      S.state = 'between';
      setTimeout(() => card(`<h2>👩‍⚕️ «كل شي مضبوط!»</h2><p>${S.rc === 1 ? 'من أول مرة! 👏' : `بعد ${ar(S.rc)} مراجعات 🙂`}</p><div class="mg-score"><b>+${ar(pts)}</b></div>
        <div class="mg-actions"><button class="btn big green" data-mg="next">${last ? '🏁 خلصت' : '📋 الوصفة الجاية'}</button></div>`, 'win'), 600);
      return;
    }
    $('#md-msg').innerHTML = T(`👩‍⚕️ ${pick(['«ممم… فيه شي مو مضبوط»', '«لحظة… راجع[|ي] هذي»', '«قريب! بس…»'])} ❌ ${bad.map((k) => MEDS[k].name).join('، ')}`);
    draw(res);
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const m = e.target.closest('[data-med]'); if (m) { S.sel = S.sel === m.dataset.med ? null : m.dataset.med; return draw(); }
      const s = e.target.closest('[data-slot]'); if (s) return toggle(+s.dataset.slot);
      if (e.target.closest('[data-chk]')) return check();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); draw(); }
    if (b.dataset.mg === 'next' && S.state === 'between') {
      hide(); S.ri++;
      if (S.ri >= ROUNDS.length) return finish();
      S.state = 'play'; S.A = {}; S.sel = null; S.rc = 0; $('#md-msg').innerHTML = T('👆 [اختر|اختاري] دواء، وبعدين [اضغط|اضغطي] الوقت'); draw();
    }
  });

  function finish() {
    S.state = 'over';
    const st = { first: S.first, checks: S.checks };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveOld('meds', S.score, got.map((x) => x[0]));
    const sayN = S.first === 3 ? pick([['areef', 'معلومة: «كل ٨ ساعات» يعني ٣ مرات موزعة… مو ٣ حبات الصبح!'], ['jadda', 'الله يعطيك الصحة… مرتب[|ة] حتى بالدواء 🥹']])
      : pick([['qurshain', 'أنا أدويتي أحطها جنب القهوة… عشان ما أنساها ☕😏'], ['oloom', 'معلومة: الحديد والكالسيوم يتعاركون… لا تاخذهم سوا 🤓']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.first === 3 ? '💊 ولا غلطة!' : '💊 العلبة جاهزة'}</h2>
      <ul class="bs-report"><li>📋 وصفات من أول مراجعة: ${ar(S.first)}/٣</li><li>👩‍⚕️ مراجعات الصيدلي: ${ar(S.checks)}</li></ul>
      <p class="mk-small">⚠️ بالحقيقة: [اسأل|اسألي] الصيدلي أو الدكتور دايم عن أدويتك 🩺</p>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 أسبوع ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.first >= 2 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
