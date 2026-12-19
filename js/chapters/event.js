// فصل الجامعة (للبنات): «فعالية النادي».
// انتي رئيسة النادي الطلابي! أول شي توزعين الأركان في القاعة (لغز بشروط)،
// وبعدين يوم الفعالية: مشاكل تطلع من كل ركن… وزّعي المتطوعات وحلّيها قبل تكبر.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksUni, perkHtmlUni, saveUni } from './uni.js';

const COLS = 4, ROWS = 4, DOOR = 15;
const PLAN_T = 75, DAY_T = 50;
const BOOTHS = [
  { k: 'reg', icon: '📝', name: 'التسجيل', rule: 'جنب الباب 🚪' },
  { k: 'stage', icon: '🎤', name: 'المسرح', rule: 'الصف الأول، وعلى فيش ⚡' },
  { k: 'photo', icon: '📸', name: 'ركن التصوير', rule: 'جنب المسرح' },
  { k: 'coffee', icon: '☕', name: 'القهوة', rule: 'على فيش ⚡، وبعيد عن المسرح' },
  { k: 'gifts', icon: '🎁', name: 'الهدايا', rule: 'جنب التسجيل' },
  { k: 'games', icon: '🎯', name: 'الألعاب', rule: 'بعيد عن المسرح والتسجيل' },
];
const CRISES = {
  reg: ['زحمة عند التسجيل! 😵', 'القلم خلص والأسماء كثير'], stage: ['المايك ما يشتغل! 🎤❌', 'الشاشة ما تعرض العرض'], photo: ['الإضاءة طفت 💡', 'الخلفية طاحت!'],
  coffee: ['القهوة خلصت! ☕', 'الأكواب خلصت'], gifts: ['الهدايا ما تكفي 🎁', 'ضاع كرتون الهدايا'], games: ['اللعبة خربت 🎯', 'خلاف على الدور… زعل!'],
};
const BAD = { coffee: 'صوت مكينة القهوة يغطي على المسرح! 🔊', games: 'صراخ الألعاب يغطي على المحاضرة! 📢', reg: 'طابور التسجيل سد الباب! 🚪', gifts: 'الناس تدوّر الهدايا… بعيدة!', photo: 'ركن التصوير بعيد، محد راح له 😕', stage: 'المسرح بدون كهرباء! ⚡❌' };
const MODS = [
  { key: 'small', icon: '🙋‍♀️', name: 'متطوعات قليل', desc: 'معك متطوعتين بس!' },
  { key: 'vip', icon: '🌟', name: 'زيارة العميدة', desc: 'ضيوف مهمين بيجون… لازم انتي تستقبلين!' },
  { key: 'rush', icon: '👯', name: 'حضور كثير', desc: 'الفعالية ترند! المشاكل أكثر وأسرع' },
];
const TRAITS = [
  ['plannerG', '🗺️', 'مخططة فعاليات', (s) => s.rules === 6],
  ['eventqueen', '👑', 'ملكة الفعاليات', (s) => s.missed === 0 && s.solved >= 6],
  ['delegator', '🙋‍♀️', 'توزع المهام صح', (s) => s.solved >= 8],
  ['hostess', '🌸', 'تعرف تستقبل', (s) => s.vipOk >= 1 && s.vipMiss === 0],
  ['chaosG', '🌀', 'الفوضى غلبتها', (s) => s.missed >= 3],
];
const nb = (a, b) => { const ra = Math.floor(a / COLS), ca = a % COLS, rb = Math.floor(b / COLS), cb = b % COLS; return Math.abs(ra - rb) + Math.abs(ca - cb) === 1; };
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

function rulesOk(pos, outlets) {
  const r = {};
  const has = (k) => pos[k] !== undefined && pos[k] !== null;
  r.reg = has('reg') && nb(pos.reg, DOOR);
  r.stage = has('stage') && pos.stage < COLS && outlets.includes(pos.stage);
  r.photo = has('photo') && has('stage') && nb(pos.photo, pos.stage);
  r.coffee = has('coffee') && outlets.includes(pos.coffee) && !(has('stage') && nb(pos.coffee, pos.stage));
  r.gifts = has('gifts') && has('reg') && nb(pos.gifts, pos.reg);
  r.games = has('games') && !(has('stage') && nb(pos.games, pos.stage)) && !(has('reg') && nb(pos.games, pos.reg));
  return r;
}
function solvable(outlets) {
  const cells = [...Array(COLS * ROWS).keys()].filter((c) => c !== DOOR);
  const order = ['stage', 'photo', 'coffee', 'reg', 'gifts', 'games'];
  const pos = {};
  const used = new Set();
  const go = (i) => {
    if (i === order.length) return Object.values(rulesOk(pos, outlets)).every(Boolean) && (solvable.last = { ...pos });
    const k = order[i];
    for (const c of cells) {
      if (used.has(c)) continue;
      pos[k] = c; used.add(c);
      const r = rulesOk(pos, outlets);
      const okSoFar = order.slice(0, i + 1).every((x) => r[x]);
      if (okSoFar && go(i + 1)) return true;
      used.delete(c); pos[k] = null;
    }
    return false;
  };
  return go(0);
}

export function startEvent(root, opts) {
  const g = 'f';
  const T = (s) => gx(s, g);
  const P = perksUni();
  const look = opts.look || defaultLook('f', 20);
  const vols = ['جود', 'لمى', 'رهف'];
  const dean = avatar({ ...defaultLook('f', 55), skin: 2, scarf: 1, glasses: true }, 54);
  root.innerHTML = `<div class="mg event">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="ev-ph">🗺️ التخطيط</span><span>⏱️ <b id="ev-t">٠</b></span><span>⭐ <b id="ev-s">٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="ev-hall" id="ev-hall"></div>
    <p class="sd-say" id="ev-say"></p>
    <div class="ev-bottom" id="ev-bottom"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__evt = () => S;
  let S, sol = null;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const say = (t) => { const el = $('#ev-say'); el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };

  function makeOutlets() {
    for (let i = 0; i < 200; i++) {
      const top = Math.floor(Math.random() * COLS);
      const rest = shuffle([...Array(COLS * ROWS).keys()].filter((c) => c >= COLS && c !== DOOR)).slice(0, 2);
      const o = [top, ...rest];
      if (solvable(o)) { sol = solvable.last; return o; }
    }
    return [1, 9, 12];
  }
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = { state: 'intro', mod, phase: 'plan', t: PLAN_T + (P.has('organized') ? 10 : 0), outlets: makeOutlets(), pos: {}, sel: null, rules: 0,
      crises: [], vol: (mod?.key === 'small' ? vols.slice(0, 2) : vols).map((n) => ({ n, busy: 0 })), me: 0, cT: 2.5, vipT: mod?.key === 'vip' ? 8 : 18, vipLeft: mod?.key === 'vip' ? 2 : 1, solved: 0, missed: 0, vipOk: 0, vipMiss: 0, score: 0, uid: 0 };
    S.sol = sol;
    $('#mg-mod').textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    $('#ev-ph').textContent = '🗺️ التخطيط';
    const uses = { brain: 'تشوفين الشروط تتحقق أوضح', organized: '+١٠ ثواني تخطيط', social: 'المتطوعات أسرع', calm: 'المشاكل تصبر أكثر', honest: '', creative: 'ركن التصوير يجيب نقاط زيادة', procrast: 'وقت التخطيط أقل', nervy: '', shady: '' };
    if (P.has('procrast')) S.t -= 10;
    card(`<h2>🎪 فعالية النادي</h2>
      <div class="quote"><div class="frame sm">${dean}</div><div><b>وكيلة الكلية</b><p>«يا رئيسة النادي، الفعالية بكرة! أبيها تبيّض الوجه 🌟»</p></div></div>
      <ul class="mk-rules"><li>🗺️ حطي ٦ أركان في القاعة… كل ركن له شرط</li><li>⚡ بعض الأركان تحتاج فيش كهرباء</li><li>🔧 يوم الفعالية: اضغطي على المشكلة وتروح لها متطوعة</li><li>🌟 الضيفة المهمة… لازم انتي تستقبلينها!</li></ul>
      ${perkHtmlUni(P, uses)}
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🗺️ يلا نخطط</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const at = (c) => BOOTHS.find((b) => S.pos[b.k] === c);
  function drawHall() {
    const r = rulesOk(S.pos, S.outlets);
    S.rules = Object.values(r).filter(Boolean).length;
    let h = '';
    for (let c = 0; c < COLS * ROWS; c++) {
      const b = at(c);
      const cr = S.phase === 'day' && b ? S.crises.find((x) => x.k === b.k) : null;
      const vip = S.phase === 'day' && c === DOOR ? S.crises.find((x) => x.k === 'vip') : null;
      h += `<button class="ev-c ${c === DOOR ? 'door' : ''} ${b ? 'has' : ''} ${b && S.phase === 'plan' ? (r[b.k] ? 'ok' : 'bad') : ''} ${cr || vip ? 'fire' : ''} ${(cr || vip)?.who ? 'fix' : ''}" data-c="${c}">
        ${S.outlets.includes(c) ? '<small class="pl">⚡</small>' : ''}${c === DOOR ? '<i>🚪</i>' : ''}${b ? `<i>${b.icon}</i>` : ''}
        ${cr ? `<em>${cr.who ? '🔧' : '⚠️'}</em><div class="qz-timer"><i style="width:${cr.t / cr.max * 100}%"></i></div>` : ''}${vip ? `<em>${vip.who ? '🤝' : '🌟'}</em><div class="qz-timer"><i style="width:${vip.t / vip.max * 100}%"></i></div>` : ''}</button>`;
    }
    $('#ev-hall').innerHTML = h;
    $('#ev-s').textContent = ar(S.phase === 'plan' ? S.rules : Math.round(S.score));
  }
  function drawBottom() {
    if (S.phase === 'plan') {
      const r = rulesOk(S.pos, S.outlets);
      $('#ev-bottom').innerHTML = T(`<div class="ev-booths">${BOOTHS.map((b) => `<button class="ev-b ${S.sel === b.k ? 'on' : ''} ${S.pos[b.k] !== undefined && S.pos[b.k] !== null ? (r[b.k] ? 'ok' : 'bad') : ''}" data-b="${b.k}"><i>${b.icon}</i><b>${b.name}</b><small>${b.rule}</small></button>`).join('')}</div>
        <button class="btn big green" data-mg="ready" ${BOOTHS.every((b) => S.pos[b.k] !== undefined && S.pos[b.k] !== null) ? '' : 'disabled'}>✅ القاعة جاهزة (${ar(S.rules)}/٦)</button>`);
    } else {
      $('#ev-bottom').innerHTML = T(`<div class="ev-vols"><span class="${S.me > 0 ? 'busy' : ''}"><div class="frame sm">${S.meSvg}</div><b>انتي</b></span>${S.vol.map((v) => `<span class="${v.busy > 0 ? 'busy' : ''}"><i>${v.busy > 0 ? '🏃‍♀️' : '🙋‍♀️'}</i><b>${v.n}</b></span>`).join('')}</div>
        <div class="ev-list">${S.crises.map((x) => `<span class="${x.who ? 'fix' : ''}">${x.icon} ${x.text}${x.who ? ` · ${x.who} عليها` : ''}</span>`).join('') || '<small class="mk-small">كل شي ماشي تمام… 😌</small>'}</div>`);
    }
  }
  function tapCell(c) {
    if (S.state !== 'play') return;
    if (S.phase === 'plan') {
      if (c === DOOR) return say('🚪 هذا الباب! ما ينفع نحط فيه شي');
      const here = at(c);
      if (S.sel) {
        if (here) S.pos[here.k] = null;
        S.pos[S.sel] = c; const b = BOOTHS.find((x) => x.k === S.sel); S.sel = null;
        const ok = rulesOk(S.pos, S.outlets)[b.k];
        say(ok ? `✅ ${b.name} في مكان صح` : `🤔 ${b.name}: ${b.rule}`);
      } else if (here) { S.pos[here.k] = null; S.sel = here.k; say(`✋ شلتي ${here.name}… وين نحطه؟`); }
      drawHall(); drawBottom(); return;
    }
    // يوم الفعالية
    const b = at(c);
    const cr = c === DOOR ? S.crises.find((x) => x.k === 'vip') : b ? S.crises.find((x) => x.k === b.k) : null;
    if (!cr || cr.who) return;
    if (cr.k === 'vip') {
      if (S.me > 0) return say('😅 انتي مشغولة… خلصي اللي بيدك!');
      cr.who = 'انتي'; cr.work = 2.5; S.me = 2.5; say('🌸 رحتي تستقبلين الضيفة… «حياكم الله!»');
    } else {
      const v = S.vol.find((x) => x.busy <= 0);
      if (v) { v.busy = (P.has('social') ? 2.6 : 3.4); cr.who = v.n; cr.work = v.busy; say(`🏃‍♀️ ${v.n} راحت لركن ${b.name}`); }
      else if (S.me <= 0) { S.me = 3.6; cr.who = 'انتي'; cr.work = 3.6; say('💪 كل المتطوعات مشغولات… رحتي بنفسك!'); }
      else return say('😵 كل الفريق مشغول!');
    }
    drawHall(); drawBottom();
  }
  function startDay() {
    S.phase = 'day'; S.t = DAY_T;
    S.meSvg = avatar({ ...look, gender: 'f', age: 20 }, 30);
    S.score = S.rules * 20 + (P.has('creative') && rulesOk(S.pos, S.outlets).photo ? 15 : 0);
    S.sol = null;
    $('#ev-ph').textContent = '🎪 يوم الفعالية';
    say(S.rules === 6 ? '🎉 القاعة مضبوطة! الناس بدت توصل…' : '😬 فيه أركان مو بمكانها… الله يستر!');
    drawHall(); drawBottom();
  }
  function spawn() {
    const r = rulesOk(S.pos, S.outlets);
    const weights = BOOTHS.map((b) => [b, r[b.k] ? 1 : 2.6]);
    const free = weights.filter(([b]) => !S.crises.some((x) => x.k === b.k));
    if (!free.length) return;
    let sum = free.reduce((a, [, w]) => a + w, 0), x = Math.random() * sum, b = free[0][0];
    for (const [bb, w] of free) { x -= w; if (x <= 0) { b = bb; break; } }
    const text = !r[b.k] && Math.random() < 0.6 ? BAD[b.k] : pick(CRISES[b.k]);
    const max = (P.has('calm') ? 13 : 10) * (S.mod?.key === 'rush' ? 0.85 : 1);
    S.crises.push({ id: ++S.uid, k: b.k, icon: b.icon, text, t: max, max, who: null });
  }
  root.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('[data-c]'); if (c) { e.preventDefault(); return tapCell(+c.dataset.c); }
    const b = e.target.closest('[data-b]'); if (b && S.phase === 'plan' && S.state === 'play') { e.preventDefault(); const k = b.dataset.b; S.sel = S.sel === k ? null : k; if (S.sel && S.pos[k] !== undefined) S.pos[k] = null; drawHall(); drawBottom(); }
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawHall(); drawBottom(); say('🗺️ اختاري ركن، وبعدين اضغطي على مكانه في القاعة'); }
    if (a === 'ready' && S.phase === 'plan') startDay();
  });

  let acc = 0;
  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt;
    $('#ev-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#ev-t').parentElement.classList.toggle('neg', S.t < 8);
    if (S.phase === 'plan') { if (S.t <= 0) { say('⏰ خلص وقت التخطيط!'); startDay(); } return; }
    if (S.t <= 0) return finish();
    S.cT -= dt * (S.mod?.key === 'rush' ? 1.35 : 1);
    if (S.cT <= 0) { S.cT = 3.6 + Math.random() * 2.2; spawn(); }
    S.vipT -= dt;
    if (S.vipLeft > 0 && S.vipT <= 0 && !S.crises.some((x) => x.k === 'vip')) { S.vipLeft--; S.vipT = 14; S.crises.push({ id: ++S.uid, k: 'vip', icon: '🌟', text: pick(['العميدة وصلت!', 'ضيفة من الإدارة عند الباب!']), t: 6, max: 6, who: null }); say('🌟 ضيفة مهمة عند الباب! انتي لازم تستقبلين!'); }
    if (S.me > 0) S.me -= dt;
    for (const v of S.vol) if (v.busy > 0) v.busy -= dt;
    for (const x of S.crises) {
      if (x.who) { x.work -= dt; if (x.work <= 0) { x.gone = true; S.solved++; S.score += x.k === 'vip' ? 30 : 15; if (x.k === 'vip') { S.vipOk++; say('🌟 العميدة: «ما شاء الله… تنظيم يجنن!» 😍'); } else say(pick(['✅ انحلت!', '✅ تمام، رجع كل شي', '✅ المتطوعة: «خلصت!» 💪'])); } }
      else { x.t -= dt; if (x.t <= 0) { x.gone = true; S.missed++; S.score -= x.k === 'vip' ? 25 : 10; if (x.k === 'vip') { S.vipMiss++; say('😬 الضيفة وقفت عند الباب ومحد استقبلها…'); } else say(`😣 ${x.text} — محد لحقها!`); } }
    }
    S.crises = S.crises.filter((x) => !x.gone);
    acc += dt; if (acc > 0.2) { acc = 0; drawHall(); drawBottom(); }
  }

  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const score = Math.max(0, Math.round(S.score));
    const st = { rules: S.rules, missed: S.missed, solved: S.solved, vipOk: S.vipOk, vipMiss: S.vipMiss };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveUni('event', score, got.map((x) => x[0]));
    const good = S.missed <= 1 && S.rules >= 5;
    const sayN = good ? pick([['trend', '«فعالية النادي» 🎪 صارت ترند الجامعة!'], ['maqult', 'ما قلت لك؟ التخطيط نص الشغل.']])
      : pick([['law', 'لو حطيتي القهوة بعيد عن المسرح… كان ما صار هالإزعاج.'], ['areef', 'حيلة: المتطوعة للمشاكل الصغيرة، وانتي للضيوف المهمين.'], ['qurshain', 'فعالية؟ أهم شي الضيافة… ببلاش طبعاً 😂']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${good ? '🎉 فعالية تبيّض الوجه!' : S.missed <= 3 ? '🙂 مشّت الحال' : '🌀 فوضى!'}</h2>
      <div class="quote"><div class="frame sm">${dean}</div><div><b>وكيلة الكلية</b><p>«${good ? 'ما شاء الله عليك! السنة الجاية الفعالية الكبيرة عليك 🌟' : S.missed <= 3 ? 'جهد حلو… نحتاج تنظيم أكثر شوي.' : 'هممم… نجلس نتكلم بعدين 😐'}»</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report"><li>🗺️ الأركان بمكانها: ${ar(S.rules)} من ٦</li><li>🔧 حليتي ${ar(S.solved)} مشكلة</li>${S.missed ? `<li>😣 فاتك ${ar(S.missed)}</li>` : '<li>👑 ولا مشكلة فاتتك!</li>'}${S.vipOk || S.vipMiss ? `<li>🌟 استقبلتي ${ar(S.vipOk)} ضيفة مهمة</li>` : ''}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith("«") ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 فعالية ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, good ? 'win' : 'lose');
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
