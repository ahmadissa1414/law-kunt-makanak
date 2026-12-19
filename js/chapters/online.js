// فصل الجامعة: «محاضرة أونلاين».
// المحاضرة من البيت… والبيت ما يعرف إن عندك محاضرة! [سكّر|سكّري] المايك وقت الإزعاج، والكاميرا وقت الفضايح،
// و[افتح|افتحي] المايك لما [الدكتور|الدكتورة] [ينادي|تنادي] اسمك.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksUni, perkHtmlUni, saveUni, myMajor } from './uni.js';

const DUR = 80;
const NOISE = [
  ['👩', '«يا [ولدي|بنتي]! الغدا جاهز!!» 📣'], ['🥤', 'أمك شغّلت الخلاط… ززززز'], ['🎮', 'أخوك: «قووووووول!!» ⚽'], ['🔔', 'جرس الباب… «طلب التوصيل!» 🛵'],
  ['👶', 'ولد خالتك الصغير يصيح 😭'], ['🧹', 'العاملة شغّلت المكنسة'], ['🐐', 'جدك فاتح مقطع ماعز بأعلى صوت 😂'], ['📞', 'أبوك يتكلم بالجوال: «هلا والله! هلا!»'],
];
const CAM = [
  ['🩳', 'أخوك يمر وراك بالبيجامة 🙈'], ['🐈', 'القطة نطّت قدام الكاميرا!'], ['🫖', 'أمك دخلت بصينية شاهي: «سلّم على أصحابك» 😅'], ['🧦', 'انتبهت إن الغرفة مكركبة وراك!'],
  ['🤳', 'أختك تسوي سناب وراك'], ['🍝', 'انسكب الأكل على تيشيرتك 😬'],
];
const QS = {
  health: [['كم عظمة في جسم الإنسان البالغ؟', '٢٠٦', ['١٠٠', '٣٠٠']], ['أكبر عضو في جسم الإنسان؟', 'الجلد', ['القلب', 'الكبد']], ['وش وظيفة كريات الدم الحمراء؟', 'تنقل الأكسجين', ['تهضم الأكل', 'تحارب الزكام']], ['القلب فيه كم حجرة؟', '٤', ['٢', '٦']]],
  cs: [['كم بت في البايت؟', '٨', ['٢', '١٠']], ['الحاسب يعدّ بأي نظام؟', 'الثنائي', ['العشري', 'الروماني']], ['وش معنى CPU؟', 'وحدة المعالجة المركزية', ['وحدة التبريد', 'كرت الشاشة']], ['صفحات الويب تنبني بأي لغة؟', 'HTML', ['Excel', 'PDF']]],
  biz: [['الربح يساوي؟', 'الإيرادات − التكاليف', ['الإيرادات + التكاليف', 'عدد الزباين']], ['العرض كثير والطلب قليل… السعر؟', 'ينزل', ['يرتفع', 'ما يتغير']], ['ضريبة القيمة المضافة في السعودية؟', '١٥٪', ['٥٪', '٥٠٪']], ['وش معنى ROI؟', 'العائد على الاستثمار', ['رقم الفاتورة', 'رأس المال']]],
  gen: [['عاصمة اليابان؟', 'طوكيو', ['بكين', 'سيول']], ['جمع «مقال»؟', 'مقالات', ['مقاول', 'مقيلات']], ['«Hello» بالعربي؟', 'مرحبا', ['مع السلامة', 'شكراً']], ['مين كتب «رسالة الغفران»؟', 'أبو العلاء المعري', ['المتنبي', 'الجاحظ']]],
};
const MODS = [
  { key: 'lag', icon: '🐢', name: 'النت ضعيف', desc: 'الأزرار تتأخر نص ثانية… [احسب|احسبي] حسابك!' },
  { key: 'mom', icon: '👩', name: 'أمك فاضية اليوم', desc: 'إزعاج البيت أكثر من العادة' },
  { key: 'quiz', icon: '📝', name: 'كويز مفاجئ', desc: '[الدكتور|الدكتورة] بيسألك أكثر من مرة!' },
];
const TRAITS = [
  ['zoompro', '💻', '[محترف|محترفة] أونلاين', (s) => s.emb === 0 && s.ok >= 6],
  ['memeU', '😂', 'صار[|ت] ميم الدفعة', (s) => s.shames >= 2],
  ['sharpanswer', '🎯', 'جواب[ه|ها] حاضر', (s) => s.qn >= 2 && s.qok === s.qn],
  ['present', '✍️', 'دايم حاضر[|ة]', (s) => s.att >= 1 && s.attMiss === 0],
  ['zoomsleep', '😴', '[نام|نامت] بالمحاضرة', (s) => s.missName >= 1],
];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

export function startOnline(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(s, g);
  const P = perksUni();
  const M = myMajor();
  const look = opts.look || defaultLook(g, 20);
  const docLook = { ...defaultLook(g, 52), skin: 2, glasses: true, beard: g === 'm' ? 1 : 0, scarf: 1 };
  const mates = [0, 1, 2].map((i) => avatar({ ...defaultLook(g, 20), skin: (i + 1) % 4, hair: i + 2 }, 34));
  root.innerHTML = `<div class="mg online">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>⏱️ <b id="on-t">٠</b></span><span>⭐ <b id="on-s">٠</b></span><span class="on-emb">😳 <i><b id="on-e"></b></i></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="on-screen">
      <div class="on-doc"><div class="frame sm">${avatar(docLook, 50)}</div><div class="on-bub" id="on-bub">…</div></div>
      <div class="on-tiles">${mates.map((m, i) => `<div class="on-tile">${i === 1 ? '<span>📷🚫</span>' : m}<small>${pick(g === 'f' ? ['جود', 'لمى', 'رهف'] : ['سلطان', 'ماجد', 'تركي'])}</small></div>`).join('')}<div class="on-tile me" id="on-me"></div></div>
      <div class="on-q" id="on-q"></div>
    </div>
    <div class="on-home" id="on-home"><span>🏠</span><p>البيت هادي… للحين 🤫</p></div>
    <div class="on-ctl">
      <button class="mg-b" id="on-mic">🎤<small>مقفل</small></button>
      <button class="mg-b" id="on-cam">📷<small>مقفلة</small></button>
      <button class="mg-b" id="on-chat">✍️<small>حاضر</small></button>
    </div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__onl = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const bub = (t) => { const el = $('#on-bub'); el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  const home = (icon, t, cls = '') => { $('#on-home').className = `on-home ${cls}`; $('#on-home').innerHTML = T(`<span>${icon}</span><p>${t}</p>`); };

  function plan(mod) {
    // جدول الأحداث: كل حدث يجي بعد اللي قبله
    const kinds = ['cams', 'noise', 'name', 'noise', 'cam', 'attend', 'noise', 'name', 'cam', 'noise', 'attend', 'noise', 'name', 'cam', 'noise'];
    if (mod?.key === 'mom') kinds.splice(5, 0, 'noise', 'noise');
    if (mod?.key === 'quiz') kinds.splice(9, 0, 'name', 'name');
    const ev = []; let t = 3;
    const noises = shuffle(NOISE), cams = shuffle(CAM), qs = shuffle(QS[M.grp] || QS.gen);
    let ni = 0, ci = 0, qi = 0;
    for (const k of kinds) {
      const e = { k, at: t };
      if (k === 'noise') { e.d = noises[ni++ % noises.length]; e.dur = 3.5; }
      if (k === 'cam') { e.d = cams[ci++ % cams.length]; e.dur = 3; }
      if (k === 'name') { e.q = qs[qi++ % qs.length]; e.dur = 10; }
      if (k === 'attend') e.dur = 4.5;
      if (k === 'cams') e.dur = 3.5;
      ev.push(e);
      t += e.dur + 1.2 + Math.random() * 1.6;
    }
    return ev.filter((e) => e.at < DUR - 4);
  }
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = { state: 'intro', mod, t: DUR, el: 0, mic: false, cam: false, ev: plan(mod), cur: null, score: 0, emb: 0, shames: 0, ok: 0, qn: 0, qok: 0, att: 0, attMiss: 0, missName: 0, camWanted: false, pend: [] };
    $('#mg-mod').textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    drawCtl(); home('🏠', 'البيت هادي… للحين 🤫'); $('#on-q').innerHTML = ''; bub('…');
    const uses = { brain: 'الجواب الصح يبان أوضح', calm: 'الإحراج يأثر أقل', social: 'أصحابك يغطون عليك مرة', organized: 'تعرف[|ين] وش الجاي بثانية', honest: '', creative: '', procrast: '', nervy: 'الإحراج يأثر أكثر', shady: '' };
    card(`<h2>💻 محاضرة أونلاين</h2>
      <div class="quote"><div class="frame sm">${avatar(docLook, 54)}</div><div><b>[الدكتور|الدكتورة]</b><p>«صباح الخير يا شباب[|ات]… اليوم المحاضرة أونلاين. أبي الكل يكون معي 👀»</p></div></div>
      <ul class="mk-rules"><li>🎤 [سكّر|سكّري] المايك لما يصير إزعاج بالبيت</li><li>📷 [سكّر|سكّري] الكاميرا لما تصير فضيحة… و[افتحها|افتحيها] لما [الدكتور|الدكتورة] [يطلب|تطلب]</li><li>🙋 لما ينادون اسمك: [افتح|افتحي] المايك و[جاوب|جاوبي]</li><li>✍️ «اللي حاضر يكتب»… [اضغط|اضغطي] حاضر بسرعة</li></ul>
      ${perkHtmlUni(P, uses)}
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🔗 [ادخل|ادخلي] المحاضرة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function drawCtl() {
    if (`${S.mic}${S.cam}` !== S.ctlKey) { S.ctlKey = `${S.mic}${S.cam}`;
    $('#on-mic').className = `mg-b ${S.mic ? 'on live' : ''}`; $('#on-mic').innerHTML = `${S.mic ? '🎤' : '🔇'}<small>${S.mic ? 'مفتوح' : 'مقفل'}</small>`;
    $('#on-cam').className = `mg-b ${S.cam ? 'on live' : ''}`; $('#on-cam').innerHTML = T(`${S.cam ? '📷' : '🚫'}<small>${S.cam ? 'مفتوحة' : 'مقفلة'}</small>`); }
    const key = `${S.mic}${S.cam}`;
    if (key !== S.meKey) { S.meKey = key; $('#on-me').innerHTML = `${S.cam ? avatar({ ...look, gender: g, age: 20 }, 34) : `<span>${name[0]}</span>`}<small>${S.mic ? '🎤' : '🔇'} انت[|ي]</small>`.replace('انت[|ي]', g === 'f' ? 'انتي' : 'انت'); }
    $('#on-me').classList.toggle('talk', S.mic);
    $('#on-s').textContent = ar(Math.round(S.score));
    $('#on-e').style.width = `${S.emb}%`;
  }
  const delay = (fn) => (S.mod?.key === 'lag' ? setTimeout(fn, 550) : fn());
  function shame(t) {
    const amt = (P.has('calm') ? 14 : 20) * (P.has('nervy') ? 1.3 : 1);
    if (P.has('social') && !S.covered) { S.covered = true; bub('😅 [خويك|صديقتك] في الشات: «يا دكتور[|ة] النت عنده يقطع»… غطّى عليك!'); return; }
    S.emb = Math.min(100, S.emb + amt); S.shames++;
    bub(t); $('.mg.online').classList.add('shaky'); setTimeout(() => $('.mg.online')?.classList.remove('shaky'), 450);
    if (navigator.vibrate) navigator.vibrate(100);
    if (S.emb >= 100) finish();
  }
  function startEv(e) {
    S.cur = { ...e, t: e.dur, done: false, hit: false };
    const c = S.cur;
    if (e.k === 'noise') { home(e.d[0], e.d[1], 'loud'); }
    if (e.k === 'cam') { home(e.d[0], e.d[1], 'cam'); }
    if (e.k === 'cams') { S.camWanted = true; bub('«لو سمحتوا… الكل يفتح الكاميرا 📷»'); }
    if (e.k === 'attend') { bub('«اللي حاضر يكتب في الشات ✍️»'); $('#on-chat').classList.add('ready'); }
    if (e.k === 'name') { c.phase = 'mic'; bub(`«${name}… معنا؟ 🙋 تقدر[|ين] [تجاوب|تجاوبين]؟»`); }
  }
  function endEv() {
    const c = S.cur; if (!c) return;
    if (c.k === 'noise') { if (!c.hit) { S.score += 15; S.ok++; } home('🏠', pick(['هدأ البيت… 😮‍💨', 'رجع الهدوء 🤫', 'نجوت… هالمرة 😅'])); }
    if (c.k === 'cam') { if (!c.hit) { S.score += 15; S.ok++; } home('🏠', 'تمام… محد شاف شي 😌'); }
    if (c.k === 'cams') { if (!S.cam) { shame(`«${name}… ليه الكاميرا مقفلة؟ 🤨»`); } else { S.score += 10; S.ok++; } }
    if (c.k === 'attend') { $('#on-chat').classList.remove('ready'); if (!c.done) { S.attMiss++; S.score -= 10; bub(`«${name}… مكتوب[|ة] غياب 📋»`); } }
    if (c.k === 'name' && !c.done) { S.missName++; S.qn++; shame(`«${name}؟… ${name}؟؟ 🤨 واضح [نايم|نايمة]»`); $('#on-q').innerHTML = ''; }
    S.cur = null;
  }
  function answer(k) {
    const c = S.cur; if (!c || c.k !== 'name' || c.phase !== 'ans' || c.done) return;
    c.done = true; S.qn++;
    const ok = c.opts[k] === c.q[1];
    $('#on-q').innerHTML = '';
    if (ok) { S.qok++; S.ok++; S.score += 30; bub(pick(['«ممتاز! 👏»', '«صح عليك!»', '«أحسنت… هذا الطالب[|ة] المتابع[|ة]»'])); }
    else { S.score -= 5; bub(`«لا… الجواب: ${c.q[1]} 😐»`); }
    c.t = Math.min(c.t, 1);
  }
  $('#on-mic').addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.state !== 'play') return; delay(() => { S.mic = !S.mic; drawCtl(); const c = S.cur; if (c?.k === 'name' && c.phase === 'mic' && S.mic) { c.phase = 'ans'; c.opts = shuffle([c.q[1], ...c.q[2]]); $('#on-q').innerHTML = T(`<p>❓ ${c.q[0]}</p><div>${c.opts.map((o, i) => `<button class="btn pill ${P.has('brain') && o === c.q[1] ? 'hint' : ''}" data-ans="${i}">${o}</button>`).join('')}</div>`); bub('«تفضّل[|ي]… سؤال:»'); c.t = Math.max(c.t, 6); } }); });
  $('#on-cam').addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.state !== 'play') return; delay(() => { S.cam = !S.cam; drawCtl(); }); });
  $('#on-chat').addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.state !== 'play') return; const c = S.cur; if (c?.k === 'attend' && !c.done) { c.done = true; S.att++; S.score += 15; S.ok++; $('#on-chat').classList.remove('ready'); bub('✍️ «حاضر[|ة]» — [الدكتور|الدكتورة]: «تمام 👍»'); drawCtl(); } else bub('✍️ كتبت «حاضر»… بس محد سأل 😂'); });
  root.addEventListener('pointerdown', (e) => { const a = e.target.closest('[data-ans]'); if (a) { e.preventDefault(); answer(+a.dataset.ans); drawCtl(); } });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); bub('«نبدأ… الشريحة الأولى 📑»'); }
  });

  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt; S.el += dt;
    $('#on-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    if (S.t <= 0) return finish();
    if (!S.cur && S.ev.length && S.el >= S.ev[0].at) startEv(S.ev.shift());
    if (P.has('organized') && !S.cur && S.ev.length && S.ev[0].at - S.el < 1 && !S.ev[0].warned) { S.ev[0].warned = true; home('👀', { noise: 'أسمع صوت جاي…', cam: 'أحد جاي للغرفة…', name: '[الدكتور|الدكتورة] يطالع القائمة…', attend: '[الدكتور|الدكتورة] فتح الشات…', cams: '[الدكتور|الدكتورة] يطالع الشاشة…' }[S.ev[0].k]); }
    const c = S.cur;
    if (c) {
      c.t -= dt;
      const grace = c.dur - c.t;
      if (c.k === 'noise' && S.mic && grace > 1.1 && !c.hit) { c.hit = true; shame(pick(['😂 الكل سمع البيت! «هههههه»', '😂 الشات: «وش هالصوت؟!» 🤣', '😂 [الدكتور|الدكتورة]: «سكّر المايك لو سمحت!» 😑'])); }
      if (c.k === 'cam' && S.cam && grace > 1.1 && !c.hit) { c.hit = true; shame(pick(['📸 أحد صوّر الشاشة… بتنتشر 😂', '😂 الكل شاف! الشات: «🤣🤣🤣»'])); }
      if (c.k === 'name' && c.phase === 'mic' && grace > 3.8) { c.done = false; c.t = 0; }
      if (c.k === 'name' && c.phase === 'ans' && c.t <= 0 && !c.done) { c.done = true; S.qn++; S.score -= 5; $('#on-q').innerHTML = ''; bub('«… طيب، نكمل 🙄»'); }
      if (c.t <= 0) endEv();
    }
    if (S.mic && !c) S.score -= dt * 0.5; // المايك مفتوح بدون داعي
    if (S.camWanted && S.cam) S.score += dt * 0.6;
    drawCtl();
  }

  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const score = Math.max(0, Math.round(S.score - S.emb));
    const st = { emb: S.emb, shames: S.shames, ok: S.ok, qn: S.qn, qok: S.qok, att: S.att, attMiss: S.attMiss, missName: S.missName };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveUni('online', score, got.map((x) => x[0]));
    const meme = S.emb >= 100;
    const sayN = meme ? pick([['trend', '«الطالب[|ة] اللي سمعنا أمه[|ا]» 😂 صار ترند الدفعة!'], ['qurshain', 'المايك المفتوح ببلاش… بس الفضيحة غالية 😂']])
      : S.emb === 0 ? pick([['maqult', 'ما قلت لك؟ زر المايك أهم زر بالجامعة.'], ['areef', 'حيلة: خل إصبعك على زر المايك طول المحاضرة 😎']])
        : pick([['law', 'لو [سكّرت|سكّرتي] المايك ثانية بدري… كان محد سمع.'], ['jadda', 'زمان نروح المدرسة على رجولنا… وانتم تدرسون بالبيجامة 😄']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${meme ? '😂 [صرت|صرتي] ميم الدفعة!' : S.emb === 0 ? '💻 محاضرة بدون فضايح!' : S.emb < 50 ? '🙂 عدّت… تقريباً' : '😳 محاضرة محرجة'}</h2>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report"><li>😳 الإحراج: ${ar(Math.round(S.emb))}٪${S.shames ? ` (${ar(S.shames)} مرة)` : ''}</li><li>🙋 جاوبت ${ar(S.qok)} من ${ar(S.qn)} صح</li><li>✍️ التحضير: ${S.attMiss ? `فاتك ${ar(S.attMiss)} مرة` : 'حاضر[|ة] دايم'}</li></ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith("«") ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 محاضرة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, meme ? 'lose' : 'win');
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
