// فصل المدرسة (للبنات): «أمينة المكتبة».
// الكتب تتكدس على العربية: رتبيها على الرفوف، ودوري للبنات الكتب اللي يطلبونها، وهدّي الطاولات… قبل تزعل أبلة هيا.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick } from '../text.js';
import { perks, perkHtml, saveSchool } from './school.js';

const DUR = 70;
const CART_MAX = 8;
const SUBJ = [
  { k: 'sci', icon: '🔬', name: 'علوم', c: '#a8d8b9', books: ['ليش السماء زرقا؟', 'رحلة إلى المريخ', 'عالم الحشرات', 'تجارب في المطبخ', 'جسم الإنسان', 'أسرار المحيط'] },
  { k: 'story', icon: '📖', name: 'قصص', c: '#f6c3d0', books: ['القطة اللي تبي تطير', 'مغامرات سلمى', 'كنز الجزيرة', 'الأميرة والجمل', 'سر البيت القديم', 'الشجرة اللي تتكلم'] },
  { k: 'geo', icon: '🌍', name: 'جغرافيا', c: '#bfe0f2', books: ['أطلس العالم', 'صحراء الربع الخالي', 'جبال السروات', 'أنهار العالم', 'جزر فرسان', 'خرائط ومدن'] },
  { k: 'math', icon: '🧮', name: 'رياضيات', c: '#f3e36b', books: ['ألغاز الأرقام', 'الكسور بسهولة', 'جدول الضرب يغني', 'هندسة المثلثات', 'حساب الفلوس', 'لعبة الأعداد'] },
  { k: 'art', icon: '🎨', name: 'فنون', c: '#d9c3ec', books: ['تعلمي الرسم', 'ألوان الطبيعة', 'فن الخط العربي', 'أشغال يدوية', 'السدو والنسيج', 'الرسم بالرصاص'] },
];
const HIST = { k: 'hist', icon: '🏰', name: 'تاريخ', c: '#f8c58d', books: ['قصة الدرعية', 'طريق البخور', 'آثار العلا', 'قصر المصمك', 'الحضارات القديمة', 'مدائن صالح'] };
const MODS = [
  { key: 'rush', icon: '📦', name: 'وصلت شحنة كتب', desc: 'الكتب تجي أسرع على العربية!' },
  { key: 'exam', icon: '📝', name: 'أسبوع الاختبارات', desc: 'المكتبة مليانة… والإزعاج يطلع بسرعة.' },
  { key: 'new', icon: '🏰', name: 'رف جديد', desc: 'فيه رف تاريخ جديد… انتبهي له!' },
  { key: 'helper', icon: '👧', name: 'أختك الصغيرة', desc: 'جات تساعدك… وأحياناً تلخبط 😅' },
];
const END_SAY = {
  high: [['areef', 'حيلة: طالعي الرمز اللي على الكتاب، مو لون الغلاف.'], ['trend', '«رتبت مكتبة المدرسة كلها» 📚 ترند الدوافير!'], ['jadda', 'اللي تحب الكتب ما تضيع أبد.']],
  mid: [['qurshain', 'الكتاب ببلاش في المكتبة! ليش أحد يشتري؟'], ['law', 'لو ما لخبطتي رف العلوم… كان أبلة هيا ابتسمت.'], ['wasfa', 'القراءة قبل النوم تهدي الأعصاب، جربيها.']],
  low: [['oloom', 'أبلة هيا تقول ما عاد تعطيك مفتاح المكتبة… أنا سمعت!'], ['maqult', 'ما قلت لك؟ الترتيب يبي هدوء مو عجلة.'], ['qurshain', 'كتاب ضايع = فلوس ضايعة! دوريه 😤']],
};
const kutub = (n) => `${ar(n)} ${n === 1 ? 'كتاب' : n === 2 ? 'كتابين' : n <= 10 ? 'كتب' : 'كتاب'}`;
const TRAITS = [
  ['libneat', '📚', 'منظمة', (s) => s.placed >= 12 && s.acc >= 0.9],
  ['helpful', '🙋', 'تخدم غيرها', (s) => s.served >= 3],
  ['quietkeeper', '🤫', 'تحب الهدوء', (s) => s.avgNoise < 30],
  ['messy', '🌀', 'تلخبط', (s) => s.wrong >= 5],
  ['reader', '🔎', 'تقرأ التفاصيل', (s) => s.trickOk >= 3],
];

export function startLibrary(root, opts) {
  const P = perks();
  const lib = avatar({ ...defaultLook('f', 50), skin: 1, scarf: 1, glasses: true }, 54);
  root.innerHTML = `<div class="mg library">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="lb-t">٠</b></span><span>📚 <b id="lb-ok">٠</b></span><span class="mo-nz">🔊 <i><b id="lb-nz"></b></i></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="lb-top"><div class="lb-tables" id="lb-tables"></div><div class="lb-req" id="lb-req"></div></div>
    <div class="lb-shelves" id="lb-shelves"></div>
    <p class="sd-say" id="lb-say"></p>
    <div class="lb-cart"><div class="lb-book" id="lb-book"></div><div class="lb-q" id="lb-q"></div></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__lib = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = `<div class="mg-card ${cls}">${h}</div>`; };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    const subs = mod?.key === 'new' ? [...SUBJ, HIST] : SUBJ;
    S = {
      state: 'intro', mod, subs, t: DUR, cart: [], bookT: 0.5, shelf: Object.fromEntries(subs.map((s) => [s.k, 1])),
      placed: 0, wrong: 0, served: 0, missed: 0, fell: 0, trickOk: 0, trickN: 0, req: null, reqT: 7, fetch: false,
      tables: [0, 0, 0], noise: 0, noiseSum: 0, ticks: 0, tbT: 2, helpT: 5, score: 0,
    };
    $('#mg-mod').textContent = mod ? `${mod.icon} ${mod.name}` : '';
    drawAll();
    const uses = { mind: 'تتذكرين وين كل كتاب', focus: 'الغلاف المضلل ما يخدعك', speed: '+١٠ث', calc: 'تشوفين عدد كل رف', bold: '«شششش» تكفي مرة', team: 'البنات يساعدونك', trust: 'أبلة هيا تصبر عليك', sleepy: 'تتثاوبين', hasty: 'أحياناً تحطين الكتاب غلط' };
    card(`<h2>📚 أمينة المكتبة</h2>
      <div class="quote"><div class="frame sm">${lib}</div><div><b>أبلة هيا</b><p>«اليوم انتي أمينة المكتبة! رتبي الكتب على رفوفها، وساعدي البنات، والأهم: هدوء!»</p></div></div>
      <ul class="mk-rules"><li>📕 اضغطي على الرف الصح للكتاب اللي فوق العربية</li><li>🔎 الرمز هو اللي يحدد الرف… الغلاف أحياناً يكذب!</li><li>🙋 لو بنت طلبت كتاب: اضغطي على طلبها وبعدين الرف</li><li>🤫 اضغطي على الطاولة اللي تسولف</li></ul>
      ${perkHtml(P, uses).replace(/\[([^\]|]*)\|([^\]]*)\]/g, '$2')}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🔑 افتحي المكتبة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
    if (P.has('speed')) S.t += 10;
  }
  const sub = (k) => S.subs.find((s) => s.k === k);
  function newBook() {
    const s = pick(S.subs);
    const late = S.t < DUR - 15;
    const trick = late && !P.has('focus') && Math.random() < 0.35;
    const cover = trick ? pick(S.subs.filter((x) => x.k !== s.k)).c : s.c;
    return { k: s.k, title: pick(s.books), cover, trick };
  }
  function drawAll() { drawShelves(); drawCart(); drawTables(); drawReq(); hud(); }
  function drawShelves() {
    $('#lb-shelves').innerHTML = S.subs.map((s) => `<button class="lb-sh ${S.fetch ? 'fetch' : ''}" data-sh="${s.k}" style="--c:${s.c}"><i>${s.icon}</i><b>${s.name}</b><span>${'▮'.repeat(Math.min(8, S.shelf[s.k]))}</span>${P.has('calc') ? `<small>${ar(S.shelf[s.k])}</small>` : ''}</button>`).join('');
  }
  function drawCart() {
    const b = S.cart[0];
    $('#lb-book').innerHTML = b ? `<div class="lb-cover" style="--c:${b.cover}"><i>${sub(b.k).icon}</i><b>${b.title}</b></div>` : '<small>العربية فاضية 👌</small>';
    $('#lb-q').innerHTML = S.cart.slice(1).map((x) => `<span style="--c:${x.cover}"></span>`).join('') + (S.cart.length >= CART_MAX - 2 ? '<em>⚠️ بتطيح!</em>' : '');
  }
  function drawTables() {
    $('#lb-tables').innerHTML = S.tables.map((v, i) => `<button class="lb-tb ${v ? 'talk' : ''}" data-tb="${i}"><i>${v ? '🗣️' : '📖'}</i><span>👧👧</span></button>`).join('');
  }
  function drawReq() {
    const r = S.req;
    $('#lb-req').innerHTML = r ? `<button class="lb-rq ${S.fetch ? 'on' : ''}" data-rq="1"><i>🙋</i><span>«أبغى كتاب <b>${r.title}</b>»${P.has('mind') ? ` <small>${sub(r.k).icon}</small>` : ''}</span><div class="qz-timer"><i style="width:${r.t / r.max * 100}%"></i></div></button>` : '';
  }
  function hud() {
    $('#lb-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#lb-ok').textContent = ar(S.placed);
    const nz = $('#lb-nz'); nz.style.width = `${S.noise}%`; nz.classList.toggle('hot', S.noise > 70);
  }
  function say(t) { const e = $('#lb-say'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  function shelfTap(k) {
    if (S.state !== 'play') return;
    if (S.fetch && S.req) {
      S.fetch = false;
      if (S.req.k === k && S.shelf[k] > 0) { S.shelf[k]--; S.served++; S.score += 15; say(pick(['🙋 «شكراً! هذا هو بالضبط»', '🙋 «انتي أحسن أمينة مكتبة!»', '🙋 «لقيتيه بسرعة! 😍»'])); S.req = null; S.reqT = 8 + Math.random() * 4; }
      else if (S.req.k === k) say('📭 الرف فاضي… لازم ترتبين كتب عليه أول');
      else { S.score -= 3; say(`🤔 «لا، هذا مو كتابي…»`); }
      drawAll(); return;
    }
    const b = S.cart[0]; if (!b) return;
    let target = k;
    if (P.has('hasty') && Math.random() < 0.06) target = pick(S.subs).k;
    S.cart.shift();
    if (b.trick) S.trickN++;
    if (target === b.k) { S.placed++; S.shelf[b.k]++; S.score += 10; if (b.trick) { S.trickOk++; say('🔎 ما خدعك الغلاف! 👏'); } }
    else { S.wrong++; S.score -= 5; say(b.trick ? `🙈 الغلاف خدعك! هذا كتاب ${sub(b.k).name}` : `❌ «${b.title}» مكانه ${sub(b.k).name}`); }
    drawAll();
  }
  function hush(i) {
    if (S.state !== 'play' || !S.tables[i]) return;
    S.tables[i] -= P.has('bold') ? 2 : 1;
    if (S.tables[i] <= 0) { S.tables[i] = 0; say(pick(['🤫 «آسفين…»', '🤫 سكتوا', '🤫 «طيب طيب»'])); }
    drawTables();
  }
  root.addEventListener('pointerdown', (e) => {
    const sh = e.target.closest('[data-sh]'); if (sh) { e.preventDefault(); return shelfTap(sh.dataset.sh); }
    const tb = e.target.closest('[data-tb]'); if (tb) { e.preventDefault(); return hush(+tb.dataset.tb); }
    const rq = e.target.closest('[data-rq]'); if (rq && S.state === 'play') { e.preventDefault(); S.fetch = !S.fetch; drawShelves(); drawReq(); }
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); }
  });

  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt;
    if (S.t <= 0) return finish();
    // الكتب
    S.bookT -= dt;
    if (S.bookT <= 0) {
      S.bookT = (S.mod?.key === 'rush' ? 1.7 : 2.4) - (1 - S.t / DUR) * 0.5;
      if (S.cart.length >= CART_MAX) { S.cart.pop(); S.fell++; S.score -= 5; say('💥 طاح كتاب من العربية!'); }
      S.cart.push(newBook()); drawCart();
    }
    // الأخت الصغيرة
    if (S.mod?.key === 'helper') {
      S.helpT -= dt;
      if (S.helpT <= 0 && S.cart.length > 1) {
        S.helpT = 5;
        const b = S.cart.pop();
        if (Math.random() < 0.7) { S.shelf[b.k]++; say(`👧 أختك حطت «${b.title}» في مكانه`); }
        else { S.wrong++; say('👧 أختك حطت كتاب في الرف الغلط 😅'); }
        drawAll();
      }
    }
    // الطلبات
    if (S.req) {
      S.req.t -= dt;
      if (S.req.t <= 0) { S.missed++; S.req = null; S.fetch = false; S.reqT = 6; say('😒 البنت راحت بدون كتاب…'); drawShelves(); }
      drawReq();
    } else {
      S.reqT -= dt;
      if (S.reqT <= 0) {
        const s = pick(S.subs.filter((x) => S.shelf[x.k] > 0)) || pick(S.subs);
        const max = P.has('trust') ? 15 : 12;
        S.req = { k: s.k, title: pick(s.books), t: max, max }; drawReq();
      }
    }
    // الطاولات
    S.tbT -= dt * (S.mod?.key === 'exam' ? 1.5 : 1) * (P.has('team') ? 0.8 : 1);
    if (S.tbT <= 0) { S.tbT = 2.5 + Math.random() * 2.5; const i = Math.floor(Math.random() * 3); S.tables[i] = Math.min(3, S.tables[i] + 1); drawTables(); }
    const talk = S.tables.reduce((a, b) => a + b, 0);
    S.noise = Math.max(0, Math.min(100, S.noise + (talk * 5 - 7) * dt * (S.mod?.key === 'exam' ? 1.3 : 1)));
    S.noiseSum += S.noise * dt; S.ticks += dt;
    if (S.noise >= 100) { S.closed = true; return finish(); }
    hud();
  }
  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const tries = S.placed + S.wrong;
    const acc = tries ? S.placed / tries : 0;
    const avgNoise = S.ticks ? S.noiseSum / S.ticks : 0;
    const st = { placed: S.placed, acc, served: S.served, avgNoise, wrong: S.wrong, trickOk: S.trickOk };
    const got = TRAITS.filter((x) => x[3](st));
    const score = Math.max(0, Math.round(S.score + (100 - avgNoise) * 1.5 - (S.closed ? 60 : 0)));
    const best = saveSchool('lib', score, got.map((x) => x[0]));
    const tier = S.closed ? 'low' : acc >= 0.85 && S.served >= 2 ? 'high' : acc >= 0.6 ? 'mid' : 'low';
    const [nk, line] = pick(END_SAY[tier]);
    const n = NARRATORS[nk];
    const R = [`📚 رتبتي ${kutub(S.placed)}${S.wrong ? `، و${ar(S.wrong)} في الرف الغلط` : ' كلها صح ✨'}`];
    R.push(S.served ? `🙋 لقيتي ${kutub(S.served)} للبنات${S.missed ? `، و${ar(S.missed)} راحوا بدون` : ''}` : '🙋 ولا بنت لقت كتابها…');
    if (S.trickN) R.push(`🔎 الأغلفة المضللة: عرفتي ${ar(S.trickOk)} من ${ar(S.trickN)}`);
    if (S.fell) R.push(`💥 طاح من العربية ${kutub(S.fell)}`);
    R.push(`🔊 متوسط الإزعاج: ${ar(Math.round(avgNoise))}٪`);
    card(`<h2>${S.closed ? '😱 أبلة هيا قفلت المكتبة!' : tier === 'high' ? '🌟 مكتبة مرتبة!' : tier === 'mid' ? '🙂 زين' : '😅 فوضى كتب'}</h2>
      <div class="quote"><div class="frame sm">${lib}</div><div><b>أبلة هيا</b><p>«${S.closed ? 'الإزعاج وصل للممر! الكل يطلع.' : tier === 'high' ? 'ما شاء الله، المكتبة ما كانت مرتبة كذا من سنين!' : tier === 'mid' ? 'شغل حلو، بس فيه كتب تايهة.' : 'بقعد يومين أرتب وراك 😩'}»</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 يوم ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, tier === 'low' ? 'lose' : 'win');
  }
  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
