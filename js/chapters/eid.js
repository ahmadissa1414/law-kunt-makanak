// فصل البيت والعيلة، الزعيم: «العيد في بيتك» 🌙
// ١) العيديات: [وزّع|وزّعي] على الأطفال بعدل (نفس العمر = نفس المبلغ، والأكبر ما ياخذ أقل) وبالميزانية.
// ٢) الضيافة: كل ضيف له اللي يناسبه (والخال عنده سكر! 🩺). ٣) صورة العيلة 📸. وفي الآخر: لقب العيد 🏆. بدون وقت.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHome, perkHtmlHome, saveHome, patchHome, loadHome } from './home.js';

const KIDS = [
  { name: 'سعود', age: 4, f: 0, line: '«أبي عيدية… ألف ريال!» 😂' },
  { name: 'لولو', age: 4, f: 1, line: '(تمد إيدها وتبتسم بخجل) 🥺' },
  { name: 'فيصل', age: 8, f: 0, line: '«بشتري فيها كورة ⚽»' },
  { name: 'ريما', age: 8, f: 1, line: '«بحطها بالحصالة!» 🐷' },
  { name: 'عبدالله', age: 12, f: 0, line: '«عيدية الكبار لو سمحت 😎»' },
  { name: 'جنى', age: 12, f: 1, line: '«ممكن تحولها لي؟ 📱» 😅' },
];
const BUDGET = 600;
const TRAY = [['coffee', '☕', 'قهوة وتمر'], ['plain', '☕', 'قهوة سادة بدون تمر'], ['juice', '🧃', 'عصير'], ['sweet', '🍬', 'حلاوة العيد']];
const GUESTS = [
  { k: 'qurshain', clue: '«عساكم من عوّاده!» (يجلس بالصدر)', want: ['coffee'] },
  { kid: true, name: 'بنت أختك الصغيرة', clue: '«عيدكم مبارك!» 🎀 (عمرها ٥)', want: ['juice', 'sweet'] },
  { k: 'law', clue: '«الدكتور قال لي أبعد عن السكر… لو أقدر 😩» 🩺', want: ['plain'] },
  { k: 'oloom', clue: '«معلومة: القهوة السعودية فيها هيل وزعفران 🤓»', want: ['coffee', 'plain'] },
  { kid: true, name: 'ولد عمك (١٤ سنة)', clue: '«وين العصير البارد؟» 🥵', want: ['juice'] },
];
const PHOTO = [
  { k: 'qurshain' }, { k: 'jadda' }, { k: 'maqult', tall: 1 }, { k: 'trend' }, { k: 'me' }, { kid: 1, name: 'سعود' },
];
// الخانات: ٠–٢ الصف الأمامي (جالسين)، ٣–٥ الصف الخلفي (واقفين)
const PRULES = [
  ['👴👵 جدك وجدتك بالصف الأمامي جنب بعض', (p) => p.qurshain < 3 && p.jadda < 3 && Math.abs(p.qurshain - p.jadda) === 1],
  ['🧒 الصغير بالصف الأمامي (عشان يبان!)', (p) => p.kid < 3],
  ['🦒 عمك أبو ما قلت لك (أطول واحد) بالنص ورا', (p) => p.maqult === 4],
  ['🤳 أم ترند بطرف الصف الخلفي (هي اللي تمسك الجوال)', (p) => p.trend === 3 || p.trend === 5],
];
const TITLES = [
  [(s) => s.total >= 520, '👑 [سلطان|سلطانة] العيد'],
  [(s) => s.fair && s.servOk >= 4, '🌙 [أبو|أم] العيال كلهم'],
  [(s) => s.servOk >= 4, '☕ [مضيف|مضيفة] العيد'],
  [(s) => s.fair, '⚖️ [العادل|العادلة] بالعيديات'],
  [() => true, '🎈 [محتفل|محتفلة] بالعيد'],
];
const TRAITS = [
  ['fairgiver', '⚖️', 'عادل[|ة] بالعيديات', (s) => s.fair],
  ['generous', '🎁', 'كريم[|ة]', (s) => s.given >= BUDGET - 60],
  ['carefulhost', '🩺', '[ينتبه|تنتبه] لصحة الضيوف', (s) => s.diabOk],
  ['photopro', '📸', '[منظم|منظمة] صورة العيلة', (s) => s.photoOk === 4],
  ['unfair', '😤', 'الأطفال يقارنون!', (s) => !s.fair],
];

export function startEid(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksHome();
  const look = opts.look || defaultLook(g, 30);
  const kidAv = (k, i) => avatar({ ...defaultLook(k.f ? 'f' : 'm', k.age), skin: i % 4, hair: i % 3, dress: i % 8 }, 48);
  const me = avatar({ ...look, gender: g, age: 30, head: g === 'm' ? 'shemagh' : undefined, mood: 'happy' }, 48);
  const pAv = (p) => (p.k === 'me' ? me : p.kid ? kidAv({ f: 0, age: 4 }, 0) : avatar(NARRATORS[p.k].look, 48));
  const pName = (p) => (p.k === 'me' ? T('[أنت|أنتِ]') : p.kid ? p.name : NARRATORS[p.k].name.split(' ').slice(0, 2).join(' '));
  root.innerHTML = T(`<div class="mg eid">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="ei-ph">💵 العيديات</span><span>⭐ <b id="ei-s">٠</b></span></div>
    <div class="ei-note" id="ei-note"></div>
    <div class="ei-stage" id="ei-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__eid = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', phase: 'eidi', amt: KIDS.map(() => 20), score: 0, gi: 0, servOk: 0, served: [], photo: {}, sel: null };
    const uses = { thrifty: 'ميزانية العيديات +١٠٠', heart: 'الأطفال يفرحون أكثر 🥹', social: 'الضيوف يمدحونك', organized: 'شروط الصورة تتلوّن' };
    card(`<h2>🌙 العيد في بيتك</h2>
      <p>أول عيد في بيتك… والعيلة كلها جاية تعايد! 🎉</p>
      <ul class="mk-rules"><li>💵 العيديات: نفس العمر = نفس المبلغ، والأكبر ما ياخذ أقل</li><li>☕ الضيافة: كل ضيف [اعطه|اعطيه] اللي يناسبه</li><li>📸 [رتّب|رتّبي] صورة العيلة</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlHome(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🌙 عيدكم مبارك!</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const budget = () => BUDGET + (P.has('thrifty') ? 100 : 0);
  const given = () => S.amt.reduce((a, b) => a + b, 0);
  function fairness() {
    const same = [4, 8, 12].every((a) => new Set(KIDS.map((k, i) => (k.age === a ? S.amt[i] : null)).filter((x) => x != null)).size === 1);
    const order = KIDS.every((k, i) => KIDS.every((k2, j) => !(k.age > k2.age && S.amt[i] < S.amt[j])));
    return { same, order, fair: same && order };
  }
  function drawEidi() {
    $('#ei-s').textContent = ar(S.score);
    const left = budget() - given();
    const F = fairness();
    $('#ei-note').innerHTML = T(`💵 الميزانية: ${ar(budget())} · الباقي: <b class="${left < 0 ? 'no' : ''}">${ar(left)}</b>`);
    $('#ei-stage').innerHTML = T(`<div class="ei-kids">${KIDS.map((k, i) => `<div class="ei-kid"><div class="frame">${kidAv(k, i)}</div><div><b>${k.name} <small>(${ar(k.age)} سنين)</small></b><small>${k.line}</small></div><button class="btn" data-k="${i}:-1">−</button><b class="ei-amt">${ar(S.amt[i])}</b><button class="btn" data-k="${i}:1" ${left < 10 ? 'disabled' : ''}>+</button></div>`).join('')}</div>
      <div class="ga-rules"><span class="${F.same ? 'ok' : 'no'}">${F.same ? '✅' : '❌'} نفس العمر = نفس المبلغ</span><span class="${F.order ? 'ok' : 'no'}">${F.order ? '✅' : '❌'} الأكبر ما ياخذ أقل من الأصغر</span><span class="${left >= 0 ? 'ok' : 'no'}">${left >= 0 ? '✅' : '❌'} بالميزانية</span></div>
      <div class="mg-actions"><button class="btn big green" data-give="1" ${left < 0 ? 'disabled' : ''}>🎁 [وزّع|وزّعي] العيديات</button></div>`);
  }
  function give() {
    const F = fairness(); S.fair = F.fair; S.given = given();
    S.score += (F.same ? 60 : 0) + (F.order ? 40 : 0) + Math.round(S.given / 10) + (P.has('heart') ? 20 : 0);
    const big = KIDS.map((k, i) => [k, S.amt[i]]).sort((a, b) => b[1] - a[1]);
    const line = F.fair ? pick(['الأطفال: «عيدنا أحلى عيد!! 🎉»', 'سعود: «بشتري كيس حلاو كبيييير 🍭»']) : `${KIDS.find((k, i) => KIDS.some((k2, j) => k.age === k2.age && S.amt[j] > S.amt[i]))?.name || big[big.length - 1][0].name}: «ليش ${big[0][0].name} أخذ أكثر؟! 😤» (بدأت المقارنات…)`;
    S.phase = 'serve';
    $('#ei-ph').textContent = '☕ الضيافة';
    card(`<h2>🎁 العيديات</h2><p>${line}</p><div class="mg-actions"><button class="btn big green" data-mg="next">🔔 [افتح|افتحي] الباب… الضيوف وصلوا!</button></div>`, F.fair ? 'win' : '');
  }
  function drawServe() {
    $('#ei-s').textContent = ar(S.score);
    const G = GUESTS[S.gi];
    const av = G.kid ? kidAv({ f: S.gi === 1 ? 1 : 0, age: S.gi === 1 ? 5 : 14 }, S.gi + 2) : avatar(NARRATORS[G.k].look, 64);
    $('#ei-note').innerHTML = T(`🔔 ضيف ${ar(S.gi + 1)} من ${ar(GUESTS.length)}`);
    $('#ei-stage').innerHTML = T(`<div class="pt-col"><div class="frame">${av}</div><b>${G.kid ? G.name : NARRATORS[G.k].name}</b><div class="iv-bub pop">${G.clue}</div></div>
      <div class="ei-tray">${TRAY.map(([k, i, t]) => `<button class="fn-ch" data-tray="${k}"><i>${i}</i><b>${t}</b></button>`).join('')}</div>`);
  }
  function serve(k) {
    const G = GUESTS[S.gi]; const ok = G.want.includes(k);
    if (ok) S.servOk++; if (G.k === 'law') S.diabOk = ok;
    S.score += ok ? 40 + (P.has('social') ? 5 : 0) : -10;
    const nm = G.kid ? G.name : NARRATORS[G.k].name.split(' ').slice(0, 2).join(' ');
    const line = ok ? pick(['«الله يعطيك العافية 🤲»', '«تسلم يدك… ضيافة تبيض الوجه»', '«عساك من عوّاده!»']) : G.k === 'law' ? '«تمر؟! لو تدري وش قال الدكتور… 😩» (رجّعه)' : G.kid ? '«قهوة؟! 😖 أنا صغير[|ة]!»' : '«ممم… لو فيه قهوة أحسن 😅»';
    $('#ei-stage').innerHTML = T(`<div class="pt-res"><b>${nm}</b><p>${line}</p></div>`);
    S.lock = true;
    setTimeout(() => {
      if (S.state !== 'play') return; S.lock = false; S.gi++;
      if (S.gi >= GUESTS.length) { S.phase = 'photo'; $('#ei-ph').textContent = '📸 الصورة'; return drawPhoto(); }
      drawServe();
    }, 1300);
  }
  const posOf = () => Object.fromEntries(PHOTO.map((p) => [p.k || 'kid', S.photo[p.k || 'kid']]));
  function drawPhoto() {
    $('#ei-s').textContent = ar(S.score);
    $('#ei-note').innerHTML = T('📸 «يلا صورة العيلة!» … [رتّبهم|رتّبيهم]');
    const at = (i) => PHOTO.find((p) => S.photo[p.k || 'kid'] === i);
    const slot = (i) => { const p = at(i); return `<button class="ei-slot ${i < 3 ? 'front' : 'back'}" data-slot="${i}">${p ? `<div class="frame">${pAv(p)}</div><small>${pName(p)}</small>` : `<span>${i < 3 ? '🪑' : '🧍'}</span>`}</button>`; };
    const all = PHOTO.every((p) => S.photo[p.k || 'kid'] != null);
    const pos = posOf(); const live = all || P.has('organized');
    $('#ei-stage').innerHTML = T(`<div class="ei-photo"><div class="row">${[3, 4, 5].map(slot).join('')}</div><div class="row">${[0, 1, 2].map(slot).join('')}</div></div>
      <div class="ga-tray">${PHOTO.filter((p) => S.photo[p.k || 'kid'] == null).map((p) => `<button class="ga-p ${S.sel === (p.k || 'kid') ? 'on' : ''}" data-ph="${p.k || 'kid'}"><div class="frame">${pAv(p)}</div><small>${pName(p)}</small></button>`).join('')}</div>
      <div class="ga-rules">${PRULES.map(([t, f]) => { const ok = all || P.has('organized') ? f(pos) : null; return `<span class="${live ? (ok ? 'ok' : 'no') : ''}">${live ? (ok ? '✅' : '❌') : '▫️'} ${t}</span>`; }).join('')}</div>
      <div class="mg-actions"><button class="btn big green" data-snap="1" ${all ? '' : 'disabled'}>📸 تشيييز!</button></div>`);
  }
  function tapSlot(i) {
    const who = Object.keys(S.photo).find((k) => S.photo[k] === i);
    if (who && !S.sel) { delete S.photo[who]; S.sel = who; return drawPhoto(); }
    if (!S.sel) return;
    if (who) delete S.photo[who];
    S.photo[S.sel] = i; S.sel = who || null;
    drawPhoto();
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play' && !$over.classList.contains('show') && !S.lock) {
      const k = e.target.closest('[data-k]');
      if (k && S.phase === 'eidi' && !k.disabled) { const [i, d] = k.dataset.k.split(':').map(Number); S.amt[i] = Math.max(10, S.amt[i] + d * 10); return drawEidi(); }
      const gv = e.target.closest('[data-give]'); if (gv && !gv.disabled && S.phase === 'eidi') return give();
      const t = e.target.closest('[data-tray]'); if (t && S.phase === 'serve') return serve(t.dataset.tray);
      const sl = e.target.closest('[data-slot]'); if (sl && S.phase === 'photo') return tapSlot(+sl.dataset.slot);
      const ph = e.target.closest('[data-ph]'); if (ph && S.phase === 'photo') { S.sel = S.sel === ph.dataset.ph ? null : ph.dataset.ph; return drawPhoto(); }
      const sn = e.target.closest('[data-snap]'); if (sn && !sn.disabled && S.phase === 'photo') return finish();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawEidi(); }
    if (b.dataset.mg === 'next' && S.phase === 'serve') { hide(); drawServe(); }
  });

  function finish() {
    S.state = 'over';
    const pos = posOf();
    S.photoOk = PRULES.filter(([, f]) => f(pos)).length;
    S.score += S.photoOk * 30 + (S.photoOk === 4 ? 40 : 0);
    S.score = Math.max(0, S.score);
    const st = { fair: S.fair, given: S.given, diabOk: S.diabOk, photoOk: S.photoOk, servOk: S.servOk, total: S.score };
    const got = TRAITS.filter((x) => x[3](st));
    const title = T(TITLES.find(([f]) => f(st))[1]);
    const best = saveHome('eid', S.score, got.map((x) => x[0]), { title });
    const prevDone = loadHome().homeDone;
    patchHome((sv) => { sv.homeDone = true; sv.title = title; });
    const sayN = S.score >= 480 ? pick([['jadda', 'الله يعيده علينا وعليكم… بيتك صار بيت العيد 🥹🌙'], ['maqult', 'ما قلت لك؟ العيد ما يحلى إلا ببيتك!']])
      : !S.fair ? ['qurshain', 'أيامنا العيدية ريال… والكل راضي 😏'] : !S.diabOk ? ['oloom', 'معلومة: اللي عنده سكر يحتاج قهوة سادة… انتبهوا لضيوفكم 🩺'] : pick([['law', 'لو [حطيت|حطيتي] عمك ورا بالنص… كان الصورة طلعت كاملة 😂'], ['trend', 'صورة العيلة صارت ترند القروب 📸🎉']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>📸 عيدكم مبارك!</h2>
      <div class="bo-cert"><h3>🏆 لقب العيد</h3><div class="ad-major">${title}</div><small>${prevDone ? 'عيد جديد… ولقب جديد' : 'أول عيد في بيتك'} 🌙</small></div>
      <ul class="bs-report"><li>💵 العيديات: ${ar(S.given)} ريال ${S.fair ? '⚖️ بعدل' : '😤 فيه مقارنات'}</li><li>☕ ضيافة صح: ${ar(S.servOk)}/${ar(GUESTS.length)}${S.diabOk ? ' · 🩺 انتبهت لخالك' : ''}</li><li>📸 الصورة: ${ar(S.photoOk)}/٤ شروط</li></ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <p class="mk-small">🎉 خلصت فصل البيت والعيلة!</p>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 عيد ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.score >= 400 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
