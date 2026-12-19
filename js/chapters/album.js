// فصل الشيخوخة (للبنات): «ألبوم العيلة» 📷
// الألبوم طاح والصور تلخبطت! رتبيها من الأقدم للأحدث… من العلامات اللي فيها: بيت الطين، التلفزيون الأبيض والأسود، الجوال أبو أزرار…
// كل ما تراجعين يقول لك «كم صورة بمكانها الصح» بس (مو أي وحدة!). ٢ ألبومات، بدون وقت.
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksOld, perkHtmlOld, saveOld } from './old.js';

// بالترتيب الصح (الأقدم أول)
const ALBUMS = [
  { name: '📕 ألبوم العيلة القديم', photos: [
    ['🏚️', 'جدتك وهي بنت صغيرة جنب بيت الطين… والصورة أبيض وأسود 🖤🤍'],
    ['📺', 'أمك طفلة، ووراها تلفزيون أبيض وأسود بإريل 📡'],
    ['👶', 'أنتِ بيبي… الصورة ملونة بس ألوانها باهتة'],
    ['📼', 'أنتِ بالمريول، وأبوك ماسك كاميرا فيديو كبيرة على كتفه'],
    ['📱', 'أنتِ بالجامعة… وكل البنات ماسكين جوالات أبو أزرار'],
    ['🤳', 'أول يوم دوام: سيلفي بجوال لمس'],
    ['🥽', 'حفيدتك تصورك وأنتِ لابسة نظارة الواقع الافتراضي 😂'],
  ] },
  { name: '📗 ألبوم الأعياد', photos: [
    ['🕯️', 'عيد بالحارة القديمة… والإضاءة فوانيس'],
    ['🎞️', 'عيد بكاميرا فيلم: الصورة فيها تاريخ برتقالي بالزاوية'],
    ['💿', 'عيد والأطفال حول جهاز ألعاب بأشرطة'],
    ['💻', 'عيد وجدك يكلم خالك المسافر بالكمبيوتر… والصوت يقطّع 😂'],
    ['📲', 'عيد وكل واحد ماسك جواله… إلا جدتك 🙄'],
    ['🚁', 'عيد وحفيدك يطيّر درون يصور العيلة من فوق'],
  ] },
];
const TRAITS = [
  ['historian', '📜', 'مؤرخة العيلة', (s) => s.checks <= 5],
  ['detective', '🔍', 'محققة الصور', (s) => s.done === 2 && s.checks <= 8],
  ['albumkeeper', '📷', 'حافظة الذكريات', (s) => s.done === 2],
];

export function startAlbum(root, opts) {
  const g = 'f';
  const T = (s) => gx(s, g);
  const P = perksOld();
  root.innerHTML = T(`<div class="mg album">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="al-n">📕</span><span>🔍 <b id="al-c">٠</b></span><span>⭐ <b id="al-s">٠</b></span></div>
    <div class="al-line" id="al-line"></div>
    <div class="al-msg" id="al-msg">👆 اضغطي صورتين عشان تبدلين مكانهم · الأقدم يمين ← الأحدث يسار</div>
    <div class="al-foot"><button class="btn big green" data-chk="1">🔍 راجعي الترتيب</button></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__alb = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', ai: 0, checks: 0, ac: 0, score: 0, done: 0, sel: null, order: [], fixed: new Set() };
    const uses = { brain: 'أول صورة وآخر صورة تبين لك', organized: 'الصور اللي بمكانها تتلوّن بعد كل مراجعة', forgetful: '' };
    card(`<h2>📷 ألبوم العيلة</h2>
      <p>الألبوم طاح من الرف… والصور تلخبطت! 😱</p>
      <ul class="mk-rules"><li>🔍 رتبي الصور من الأقدم للأحدث</li><li>💡 العلامات: البيوت، التلفزيونات، الجوالات، الكاميرات…</li><li>👆 اضغطي صورتين عشان تبدلينهم</li><li>🔍 المراجعة تقول لك «كم صورة بمكانها» بس</li><li>⏳ ما فيه وقت… خذي راحتك</li></ul>
      ${perkHtmlOld(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">📷 افتحي الألبوم</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const A = () => ALBUMS[S.ai];
  function start() {
    const n = A().photos.length;
    do { S.order = [...Array(n).keys()].sort(() => Math.random() - 0.5); } while (S.order.every((v, i) => v === i));
    S.fixed = new Set(); S.ac = 0; S.sel = null;
    if (P.has('brain')) { put(0, 0); put(n - 1, n - 1); S.fixed.add(0); S.fixed.add(n - 1); }
    $('#al-n').textContent = A().name;
    draw();
  }
  function put(photo, slot) { const j = S.order.indexOf(photo); [S.order[slot], S.order[j]] = [S.order[j], S.order[slot]]; }
  function draw() {
    $('#al-c').textContent = ar(S.checks); $('#al-s').textContent = ar(S.score);
    $('#al-line').innerHTML = T(S.order.map((p, i) => { const [ic, t] = A().photos[p]; return `<button class="al-ph ${S.sel === i ? 'sel' : ''} ${S.fixed.has(i) ? 'ok' : ''}" data-s="${i}"><b>${ar(i + 1)}</b><i>${ic}</i><span>${t}</span></button>`; }).join(''));
  }
  function tap(i) {
    if (S.fixed.has(i) && P.has('brain') && (i === 0 || i === S.order.length - 1)) return;
    if (S.sel === null) { S.sel = i; return draw(); }
    if (S.sel === i) { S.sel = null; return draw(); }
    [S.order[S.sel], S.order[i]] = [S.order[i], S.order[S.sel]];
    S.sel = null; draw();
  }
  function check() {
    S.checks++; S.ac++;
    const right = S.order.filter((p, i) => p === i).length; const n = S.order.length;
    if (P.has('organized')) S.fixed = new Set(S.order.map((p, i) => (p === i ? i : -1)).filter((x) => x >= 0));
    if (right === n) {
      const pts = Math.max(60, 220 - (S.ac - 1) * 30);
      S.score += pts; S.done++;
      S.state = 'between';
      S.fixed = new Set(S.order.map((_, i) => i)); draw();
      const last = S.ai >= ALBUMS.length - 1;
      setTimeout(() => card(`<h2>📷 الألبوم مرتب!</h2><p>${S.ac === 1 ? 'من أول مراجعة! 🤯' : `بعد ${ar(S.ac)} مراجعات 🙂`}</p><div class="mg-score"><b>+${ar(pts)}</b></div>
        <div class="mg-actions"><button class="btn big green" data-mg="next">${last ? '🏁 خلصت' : '📗 الألبوم الثاني'}</button></div>`, 'win'), 600);
      return;
    }
    $('#al-msg').innerHTML = T(`🔍 ${ar(right)} من ${ar(n)} صور بمكانها الصح ${right >= n - 2 ? '… قريب! 🔥' : ''}`);
    draw();
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const s = e.target.closest('[data-s]'); if (s) return tap(+s.dataset.s);
      if (e.target.closest('[data-chk]')) return check();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); start(); }
    if (b.dataset.mg === 'next' && S.state === 'between') { hide(); S.ai++; if (S.ai >= ALBUMS.length) return finish(); S.state = 'play'; $('#al-msg').innerHTML = T('👆 اضغطي صورتين عشان تبدلين مكانهم · الأقدم يمين ← الأحدث يسار'); start(); }
  });

  function finish() {
    S.state = 'over';
    const st = { checks: S.checks, done: S.done };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveOld('album', S.score, got.map((x) => x[0]));
    const sayN = S.checks <= 6 ? pick([['jadda', 'صورتي وأنا صغيرة! 🥹 وين لقيتيها؟'], ['oloom', 'معلومة: التلفزيون الملون ما انتشر عندنا إلا بعد الأبيض والأسود بسنين 🤓']])
      : pick([['trend', 'بنزّل الصور القديمة ترند: «#قبل_وبعد» 📸😂'], ['wasfa', 'رتبي الألبوم بالتواريخ يا بنتي… واكتبي وراء كل صورة!']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.checks <= 6 ? '📜 مؤرخة العيلة!' : '📷 الألبومات مرتبة'}</h2>
      <ul class="bs-report"><li>📷 ألبومات: ${ar(S.done)}/٢</li><li>🔍 مراجعات: ${ar(S.checks)}</li></ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 ألبوم ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.checks <= 10 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
