// فصل الشيخوخة: «صندوق الذكريات» 🧠
// لقيت صندوق قديم فوق الدولاب! [اقلب|اقلبي] البطاقات و[لاقِ|لاقي] كل اثنين متشابهين… وكل زوج يطلّع لك ذكرى من حياتك.
// جولتين (١٦ بطاقة وبعدها ٢٠). بدون وقت، والبطاقات ترجع على مهلها.
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksOld, perkHtmlOld, saveOld, lifeFacts } from './old.js';

const ITEMS = (F) => [
  ['📻', 'راديو جدك', 'كنا نسمع «ما يطلبه المستمعون» كل جمعة 📻'],
  ['☎️', 'تلفون أبو قرص', 'كل رقم تلف القرص وتنتظر… ونحفظ الأرقام كلها بالراس!'],
  ['📼', 'شريط فيديو', 'شريط الكرتون اللي نعيده ألف مرة… لين انقطع 😂'],
  ['🫖', 'دلة القهوة', 'أول دلة [شريتها|شريتها] لبيتك… للحين ريحة الهيل فيها ☕'],
  ['🕰️', 'ساعة الجدار', 'تدق كل ساعة… وتصحّينا لصلاة الفجر'],
  ['📷', 'كاميرا فيلم', '٢٤ صورة بس! وكنا ننتظر أسبوع عشان نحمّضها 🎞️'],
  ['🎓', 'صورة التخرج', `يوم [تخرجت|تخرجتي] من ${F.major}… أمك ما وقفت دموعها 🥹`],
  ['💌', 'أول ظرف راتب', `أول راتب ${ar(F.salary)} ريال… [حسيت|حسيتي] إنك تملك الدنيا 💸`],
  ['🚲', 'دراجتك القديمة', 'طحت منها ألف مرة… والركبة للحين تشهد 😅'],
  ['🎒', 'شنطة المدرسة', 'فيها للحين قلم رصاص مكسور وعلكة ناشفة 🤢😂'],
];
const ROUNDS = [8, 10];
const TRAITS = [
  ['ironmemory', '🧠', 'ذاكرت[ه|ها] حديد', (s) => s.miss <= 8],
  ['nostalgic', '🥹', '[يحن|تحن] لأيام زمان', (s) => s.read >= 12],
  ['patient', '🐢', 'صبور[|ة]', (s) => s.done === 2],
  ['scattered', '🌀', '«وين حطيت نظارتي؟»', (s) => s.miss >= 22],
];

export function startMemories(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksOld();
  const F = lifeFacts();
  root.innerHTML = T(`<div class="mg memories">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>📦 <b id="me-r">١</b>/٢</span><span>❌ <b id="me-m">٠</b></span><span>⭐ <b id="me-s">٠</b></span></div>
    <div class="me-grid" id="me-grid"></div>
    <div class="me-story" id="me-story">📦 [اقلب|اقلبي] بطاقتين…</div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__mem = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', ri: 0, miss: 0, score: 0, read: 0, done: 0, open: [], lock: false };
    const uses = { brain: 'تشوف[|ين] البطاقات ٣ ثواني بالبداية', calm: 'البطاقات ترجع أبطأ', forgetful: 'الذاكرة تخونك شوي 😅' };
    card(`<h2>🧠 صندوق الذكريات</h2>
      <p>لقيت صندوق قديم فوق الدولاب… مليان ذكريات! 📦</p>
      <ul class="mk-rules"><li>🃏 [اقلب|اقلبي] بطاقتين: لو متشابهة تبقى مفتوحة</li><li>🥹 كل زوج يطلع لك ذكرى من حياتك</li><li>📦 جولتين: ١٦ بطاقة وبعدها ٢٠</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlOld(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">📦 [افتح|افتحي] الصندوق</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function deal() {
    const n = ROUNDS[S.ri];
    const pool = ITEMS(F).slice().sort(() => Math.random() - 0.5).slice(0, n);
    S.cards = [...pool, ...pool].map((it, i) => ({ it, id: i, up: false, got: false })).sort(() => Math.random() - 0.5);
    S.pairs = 0; S.open = [];
    $('#me-r').textContent = ar(S.ri + 1);
    if (P.has('brain')) { S.cards.forEach((c) => { c.up = true; }); S.lock = true; draw(); setTimeout(() => { S.cards.forEach((c) => { c.up = false; }); S.lock = false; draw(); }, 3000); } else draw();
  }
  function draw() {
    $('#me-m').textContent = ar(S.miss); $('#me-s').textContent = ar(S.score);
    $('#me-grid').className = `me-grid n${S.cards.length}`;
    $('#me-grid').innerHTML = S.cards.map((c, i) => `<button class="me-c ${c.up || c.got ? 'up' : ''} ${c.got ? 'got' : ''}" data-i="${i}"><span>${c.up || c.got ? c.it[0] : '❓'}</span></button>`).join('');
  }
  function flip(i) {
    const c = S.cards[i];
    if (S.lock || c.up || c.got) return;
    c.up = true; S.open.push(c); draw();
    if (S.open.length < 2) return;
    const [a, b] = S.open;
    if (a.it === b.it) {
      a.got = b.got = true; S.open = []; S.pairs++; S.read++; S.score += 40;
      $('#me-story').innerHTML = T(`<b>${a.it[0]} ${a.it[1]}</b><p>${a.it[2]}</p>`);
      draw();
      if (S.pairs === ROUNDS[S.ri]) setTimeout(roundEnd, 900);
      return;
    }
    S.miss++; S.score = Math.max(0, S.score - (P.has('forgetful') ? 6 : 4));
    S.lock = true;
    setTimeout(() => { a.up = b.up = false; S.open = []; S.lock = false; if (S.state === 'play') draw(); }, P.has('calm') ? 1800 : 1300);
  }
  function roundEnd() {
    S.done++;
    S.ri++;
    if (S.ri >= ROUNDS.length) return finish();
    S.state = 'between';
    card(`<h2>📦 الصندوق الأول خلص!</h2><p>تحته صندوق ثاني… أكبر 😄</p><div class="mg-actions"><button class="btn big green" data-mg="next">📦 [افتحه|افتحيه]</button></div>`, 'win');
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') { const c = e.target.closest('[data-i]'); if (c) return flip(+c.dataset.i); }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); deal(); }
    if (b.dataset.mg === 'next' && S.state === 'between') { S.state = 'play'; hide(); $('#me-story').innerHTML = T('📦 [اقلب|اقلبي] بطاقتين…'); deal(); }
  });

  function finish() {
    S.state = 'over';
    S.score += Math.max(0, 200 - S.miss * 8);
    const st = { miss: S.miss, read: S.read, done: S.done };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveOld('memories', S.score, got.map((x) => x[0]));
    const sayN = S.miss <= 10 ? pick([['jadda', 'ما شاء الله، ذاكرتك أحسن من ذاكرتي وأنا بعمرك!'], ['qurshain', 'والراديو حقي… للحين يشتغل 📻😏']])
      : pick([['areef', 'معلومة: ألعاب الذاكرة تنشّط المخ… [العب|العبي] كل يوم 🧠'], ['law', 'لو [ركزت|ركزتي] بأماكن البطاقات… كان خلصت أسرع.']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.miss <= 10 ? '🧠 ذاكرة حديد!' : '📦 فتحت الصناديق كلها'}</h2>
      <ul class="bs-report"><li>🥹 ذكريات: ${ar(S.read)}</li><li>❌ محاولات غلط: ${ar(S.miss)}</li></ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 صندوق ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.miss <= 14 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
