// فصل البيت والعيلة: «جمعة العيلة» 👨‍👩‍👧‍👦
// العيلة كلها جاية غدا الجمعة في بيتك! ١) [وزّع|وزّعي] الكراسي حول السفرة حسب الشروط (كل واحد له طبع 😂)
// ٢) [صب|صبي] القهوة بالترتيب الصح: [ابدأ|ابدئي] بالكبير وبعدين اليمين. ٣) الأسئلة المحرجة… [رد|ردي] بلباقة. بدون وقت.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHome, perkHtmlHome, saveHome } from './home.js';

// الكراسي: ٠ راس السفرة، ١–٣ جهة الشباك، ٤ جنب الباب، ٥–٧ جهة المطبخ. يمين اللي بالراس = جهة المطبخ (٧ ثم ٦…)
const SEATS = [
  { x: 50, y: 6, tag: '👑 الراس' }, { x: 84, y: 24, tag: '🪟' }, { x: 84, y: 50, tag: '🪟' }, { x: 84, y: 76, tag: '🪟' },
  { x: 50, y: 94, tag: '🚪 الباب' }, { x: 16, y: 76, tag: '🍳' }, { x: 16, y: 50, tag: '🍳' }, { x: 16, y: 24, tag: '🍳' },
];
const WIN = [1, 2, 3]; const KITCHEN = [5, 6, 7];
const adj = (a, b) => (a - b + 8) % 8 === 1 || (b - a + 8) % 8 === 1;
const opp = (a, b) => (a + 4) % 8 === b;
const RULES = [
  ['👑 جدك أبو قرشين في راس السفرة', (s) => s.qurshain === 0],
  ['👵 جدتك جنب جدك', (s) => s.jadda != null && s.qurshain != null && adj(s.jadda, s.qurshain)],
  ['🙊 خالك أبو لو وعمك أبو ما قلت لك مو جنب بعض («لو…» «ما قلت لك؟» 😂)', (s) => s.law != null && s.maqult != null && !adj(s.law, s.maqult)],
  ['📸 بنت عمك أم ترند جنب الشباك (الإضاءة للتصوير)', (s) => WIN.includes(s.trend)],
  ['🍲 عمتك أم وصفة جهة المطبخ (تشرف على الأكل)', (s) => KITCHEN.includes(s.wasfa)],
  ['📚 خالتك أم العلوم قدام خالك (تصحح معلوماته 🤓)', (s) => s.oloom != null && s.law != null && opp(s.oloom, s.law)],
  ['🧑 [أنت|أنتِ] جنب الباب عشان [تخدم|تخدمين]', (s) => s.me === 4],
];
const QUESTIONS = [
  ['maqult', '«كم راتبك؟» 👀', [['الحمد لله، مستورة وأحسن من غيري 😊', 2], ['(يقول الرقم بالضبط… وكل العيلة تسمع)', 0], ['وش دخلك؟ 😤', -2]]],
  ['wasfa', '«ليش ما [سويت|سويتي] المندي بطريقتي؟»', [['[جربت|جربتي] طريقتي… والمرة الجاية [علّميني|علّميني] طريقتك 🙂', 2], ['طريقتك قديمة 😅', -2], ['(يسكت ويغيّر الموضوع)', 0]]],
  ['jadda', '«أيامنا… كنا نجيب الموية من البير…» (قصة طويلة 📜)', [['[اسمع|اسمعي] وأسأل[|ي]: «وبعدين يا جدة؟» 🥹', 2], ['([يطالع|تطالع] الجوال) 📱', -2], ['«إيه إيه…» 😐', 0]]],
  ['trend', '«ممكن أصورك للستوري؟ 📸»', [['لا بلاش أنا، صوّري الأكل والسفرة 😄', 2], ['أوكي… (ويطلع بأسوأ زاوية 😂)', 0], ['ليش [تصوريني|تصوريني]؟! 😠', -1]]],
];
const PEOPLE = ['qurshain', 'jadda', 'maqult', 'law', 'oloom', 'wasfa', 'trend', 'me'];
const TRAITS = [
  ['familyglue', '🧩', '[يجمع|تجمع] العيلة', (s) => s.seatsOk === 7],
  ['coffeeetiq', '☕', '[يعرف|تعرف] السنع', (s) => s.coffeeErr === 0],
  ['diplomat', '🕊️', 'دبلوماسي[|ة]', (s) => s.talk >= 6],
  ['bluntone', '😬', 'لسان[ه|ها] طويل', (s) => s.talk < 0],
];

export function startGathering(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksHome();
  const look = opts.look || defaultLook(g, 30);
  const AV = Object.fromEntries(PEOPLE.map((k) => [k, k === 'me' ? avatar({ ...look, gender: g, age: 30, head: g === 'm' ? 'shemagh' : undefined }, 44) : avatar(NARRATORS[k].look, 44)]));
  const NAME = (k) => (k === 'me' ? T('[أنت|أنتِ]') : NARRATORS[k].name.split(' ').slice(0, 2).join(' '));
  root.innerHTML = T(`<div class="mg gathering">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="ga-ph">🪑 الكراسي</span><span>⭐ <b id="ga-s">٠</b></span></div>
    <div class="ga-table" id="ga-table"></div>
    <div class="ga-tray" id="ga-tray"></div>
    <div class="ga-panel" id="ga-panel"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__gat = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', phase: 'seat', seat: {}, sel: null, score: 0, served: [], coffeeErr: 0, qi: 0, talk: 0, qs: QUESTIONS.slice().sort(() => Math.random() - 0.5).slice(0, 3) };
    const uses = { social: 'الأسئلة المحرجة أسهل', organized: 'الشروط تتلوّن وانت [ترتب|ترتبين]', honest: '', heart: 'جدتك تحبك أكثر 🥹' };
    card(`<h2>👨‍👩‍👧‍👦 جمعة العيلة</h2>
      <p>العيلة كلها جاية غدا الجمعة في بيتك! 🍲</p>
      <ul class="mk-rules"><li>🪑 [وزّع|وزّعي] الكراسي حسب الشروط… كل واحد له طبع 😂</li><li>☕ [صب|صبي] القهوة: [ابدأ|ابدئي] بالكبير، وبعدين على يمينه بالدور</li><li>🙊 الأسئلة المحرجة: [رد|ردي] بلباقة</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlHome(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🍲 [جهّز|جهّزي] السفرة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const whoAt = (i) => Object.keys(S.seat).find((k) => S.seat[k] === i);
  function drawTable() {
    $('#ga-s').textContent = ar(S.score);
    $('#ga-table').innerHTML = T(`<div class="ga-cloth">🍲🍗🥗</div>${SEATS.map((s, i) => { const k = whoAt(i); return `<button class="ga-seat ${k ? 'full' : ''} ${S.phase === 'coffee' && k && S.served.includes(k) ? 'served' : ''}" data-seat="${i}" style="left:${s.x}%;top:${s.y}%">${k ? `<div class="frame">${AV[k]}</div><small>${NAME(k)}</small>` : `<span>${s.tag}</span>`}</button>`; }).join('')}`);
  }
  function drawSeat() {
    drawTable();
    $('#ga-tray').innerHTML = T(PEOPLE.filter((k) => S.seat[k] == null).map((k) => `<button class="ga-p ${S.sel === k ? 'on' : ''}" data-who="${k}"><div class="frame">${AV[k]}</div><small>${NAME(k)}</small></button>`).join('') || '<p class="mk-small">✅ الكل جالس</p>');
    const all = Object.keys(S.seat).length === PEOPLE.length;
    const live = P.has('organized') || all;
    $('#ga-panel').innerHTML = T(`<div class="ga-rules">${RULES.map(([t, f]) => { const ok = f(S.seat); return `<span class="${live ? (ok ? 'ok' : 'no') : ''}">${live ? (ok ? '✅' : '❌') : '▫️'} ${t}</span>`; }).join('')}</div>
      <div class="mg-actions"><button class="btn big green" data-sit="1" ${all ? '' : 'disabled'}>🍽️ تفضلوا!</button></div>`);
  }
  function tapSeat(i) {
    if (S.phase === 'coffee') return serve(i);
    const k = whoAt(i);
    if (k && !S.sel) { delete S.seat[k]; S.sel = k; return drawSeat(); }
    if (!S.sel) return;
    if (k) delete S.seat[k];
    S.seat[S.sel] = i; S.sel = k || null;
    drawSeat();
  }
  function sit() {
    const ok = RULES.filter(([, f]) => f(S.seat)).length;
    S.seatsOk = ok; S.score += ok * 25 + (ok === RULES.length ? 50 : 0);
    const bad = RULES.filter(([, f]) => !f(S.seat));
    const line = ok === RULES.length ? pick(['جدك: «ما شاء الله، كل واحد بمكانه 👌»', 'جدتك: «الله يحفظك… مرتّبة الجمعة 🥹»']) : `${bad[0][0].split(' ')[0]} ${pick(['(فيه أحد مو مرتاح بمكانه 😅)', '(صار نقاش جانبي… 🙄)'])}`;
    S.phase = 'coffee';
    $('#ga-ph').textContent = '☕ القهوة';
    $('#ga-tray').innerHTML = '';
    // الترتيب الصح: من الراس (أكبر واحد) وبعدين اليمين حول السفرة
    const order = [];
    for (let d = 0; d < 8; d++) { const k = whoAt((S.seat.qurshain - d + 8) % 8); if (k && k !== 'me') order.push(k); }
    S.order = order;
    drawTable();
    $('#ga-panel').innerHTML = T(`<p class="ga-line">${line}</p><p>☕ [صب|صبي] القهوة: [اضغط|اضغطي] على الضيوف بالترتيب الصح (الكبير أول، وبعدين اللي على يمينه حول السفرة… يمين جدك = جهة المطبخ 🍳)</p>`);
  }
  function serve(i) {
    const k = whoAt(i); if (!k || k === 'me' || S.served.includes(k)) return;
    const want = S.order[S.served.length];
    if (k !== want) {
      S.wrongHere = (S.wrongHere || 0) + 1;
      if (S.wrongHere <= 2) { S.coffeeErr++; S.score -= 10; }
      const who = want === 'qurshain' ? 'جدك' : NAME(want);
      $('#ga-panel').innerHTML = T(`<p class="ga-line no">😳 ${NAME(k)}: «لا لا… ${S.served.length === 0 ? 'ابدأ بجدك!' : `${who} قبلي، على اليمين`}»</p><p>☕ ${S.wrongHere >= 2 ? `💡 الدور على: <b>${who}</b>` : '[كمّل|كمّلي]…'}</p>`);
      return;
    }
    S.wrongHere = 0;
    S.served.push(k); S.score += 10;
    drawTable();
    $('#ga-panel').innerHTML = T(`<p class="ga-line">☕ ${NAME(k)}: ${pick(['«تسلم يدك»', '«الله يعطيك العافية»', '«زادك الله من فضله»', '«بس… يكفي» (ويهز الفنجال 😄)'])}</p>`);
    if (S.served.length === S.order.length) setTimeout(() => { if (S.state === 'play') { S.phase = 'talk'; $('#ga-ph').textContent = '🙊 السوالف'; drawQ(); } }, 1100);
  }
  function drawQ() {
    const [k, q, ans] = S.qs[S.qi];
    $('#ga-panel').innerHTML = T(`<div class="rv-boss"><div class="frame">${AV[k]}</div><p><b>${NARRATORS[k].name}:</b><br>${q}</p></div>
      <div class="iv-ans">${ans.map((a, i) => [a, i]).sort(() => Math.random() - 0.5).map(([[t], i]) => `<button class="qz-o" data-ans="${i}">${t}</button>`).join('')}</div>`);
  }
  function answer(i) {
    let v = S.qs[S.qi][2][i][1];
    if (P.has('social') && v === 0) v = 1;
    S.talk += v; S.score += v * 20;
    S.qi++;
    if (S.qi >= S.qs.length) return finish();
    drawQ();
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const s = e.target.closest('[data-seat]'); if (s) return tapSeat(+s.dataset.seat);
      const w = e.target.closest('[data-who]'); if (w && S.phase === 'seat') { S.sel = S.sel === w.dataset.who ? null : w.dataset.who; return drawSeat(); }
      const st = e.target.closest('[data-sit]'); if (st && !st.disabled && S.phase === 'seat') return sit();
      const a = e.target.closest('[data-ans]'); if (a && S.phase === 'talk') return answer(+a.dataset.ans);
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawSeat(); }
  });

  function finish() {
    S.state = 'over';
    S.score = Math.max(0, S.score + (P.has('heart') ? 20 : 0));
    const st = { seatsOk: S.seatsOk, coffeeErr: S.coffeeErr, talk: S.talk };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveHome('gathering', S.score, got.map((x) => x[0]));
    const great = S.seatsOk === 7 && S.coffeeErr === 0 && S.talk >= 4;
    const sayN = great ? pick([['jadda', 'الله يجمعنا دايم على خير… بيتك صار بيت العيلة 🥹'], ['maqult', 'ما قلت لك؟ [ولدنا|بنتنا] [يعرف|تعرف] السنع!']])
      : S.talk < 0 ? ['oloom', 'معلومة: الكلمة الطيبة صدقة… والرد الحاد يجيب نقاش ساعة 🤓'] : pick([['law', 'لو [بديت|بديتي] بجدك بالقهوة… كان ما أحد علّق.'], ['trend', 'الجمعة كانت حلوة… بس الستوري طلع فيه نقاش عمي وخالي 😂']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${great ? '🥰 أحلى جمعة!' : '🍲 خلصت الجمعة'}</h2>
      <ul class="bs-report"><li>🪑 شروط الجلسة: ${ar(S.seatsOk)}/${ar(7)}</li><li>☕ القهوة: ${S.coffeeErr ? `غلطت بالترتيب ${ar(S.coffeeErr)} مرة` : 'بالترتيب الصح 👌'}</li><li>🙊 السوالف: ${S.talk >= 4 ? 'لبق[|ة] 🕊️' : S.talk >= 0 ? 'عادي 🙂' : 'فيه أحد زعل 😬'}</li></ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 جمعة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, great ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
