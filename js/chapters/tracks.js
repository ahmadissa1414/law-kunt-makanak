// فصل الثانوي، اللعبة الثانية: «يوم المسارات».
// ألعاب صغيرة سريعة (كل وحدة ٤ ثواني) من ٤ مسارات… وفي الآخر نشوف أي مسار يناسبك.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHS, perkHtmlHS, saveHS, patchHS, TRACKS } from './hs.js';

const ROUND = 16;
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const A = (n) => ar(n);
let G = (s) => s; // يتحدد حسب الجنس

// كل لعبة: { t: المسار, q: التعليمات, make(box, done) } — done(true|false)
const MICRO = [
  // 🩺 الصحة
  { t: 'health', q: 'وين القلب؟', make(box, done) {
    const o = shuffle(['🫀', '🧠', '🫁', '🦴', '🦷', '👁️']);
    box.innerHTML = `<div class="tk-grid six">${o.map((x) => `<button data-v="${x}">${x}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === '🫀'); };
  } },
  { t: 'health', q: 'اختار الأكل الصحي!', make(box, done) {
    const good = pick(['🥦', '🥕', '🍎', '🥗']);
    const o = shuffle([good, ...shuffle(['🍩', '🍟', '🍫', '🥤', '🍭']).slice(0, 3)]);
    box.innerHTML = `<div class="tk-grid four">${o.map((x) => `<button data-v="${x}">${x}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === good); };
  } },
  { t: 'health', q: 'اضغط لما الحرارة ٣٧!', make(box, done) {
    let v = 35, dir = 1;
    box.innerHTML = '<div class="tk-big" id="tk-th">🌡️ ٣٥٫٠</div><button class="btn big green" id="tk-go">✋ الحين!</button>';
    const th = box.querySelector('#tk-th');
    const iv = setInterval(() => { v += 0.09 * dir; if (v > 39.5 || v < 35) dir *= -1; th.textContent = `🌡️ ${ar(Math.floor(v))}٫${ar(Math.floor(v * 10) % 10)}`; th.classList.toggle('ok', v >= 36.6 && v <= 37.4); }, 30);
    box.querySelector('#tk-go').onclick = () => done(v >= 36.6 && v <= 37.4);
    return () => clearInterval(iv);
  } },
  { t: 'health', q: 'كم مرة دق القلب؟', make(box, done) {
    const n = rint(3, 6);
    box.innerHTML = '<div class="tk-big beat" id="tk-h">🫀</div><div class="tk-row" id="tk-o"></div>';
    const h = box.querySelector('#tk-h'); let k = 0;
    const iv = setInterval(() => { if (k >= n) { clearInterval(iv); h.textContent = '❓'; box.querySelector('#tk-o').innerHTML = shuffle([n, n - 1, n + 1]).map((x) => `<button class="btn" data-v="${x}">${A(x)}</button>`).join(''); return; } h.classList.remove('pump'); void h.offsetWidth; h.classList.add('pump'); k++; }, 380);
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(+b.dataset.v === n); };
    return () => clearInterval(iv);
  } },
  // 💻 الحاسب
  { t: 'cs', q: 'رتّب من الصغير للكبير!', make(box, done) {
    const ns = shuffle([rint(1, 9), rint(10, 29), rint(30, 59), rint(60, 99)]);
    const sorted = [...ns].sort((a, b) => a - b); let i = 0;
    box.innerHTML = `<div class="tk-grid four">${ns.map((x) => `<button data-v="${x}">${A(x)}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; if (+b.dataset.v !== sorted[i]) return done(false); b.disabled = true; b.classList.add('ok'); if (++i === 4) done(true); };
  } },
  { t: 'cs', q: 'امسك البق! 🐛', make(box, done) {
    box.innerHTML = `<div class="tk-grid nine">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}"></button>`).join('')}</div>`;
    let at = rint(0, 8);
    const show = () => box.querySelectorAll('[data-i]').forEach((b, i) => { b.textContent = i === at ? '🐛' : '💾'; });
    show();
    const iv = setInterval(() => { at = rint(0, 8); show(); }, 650);
    box.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) done(+b.dataset.i === at); };
    return () => clearInterval(iv);
  } },
  { t: 'cs', q: 'كمّل النمط!', make(box, done) {
    const st = rint(1, 5), d = pick([2, 3, 5, 10]);
    const seq = [0, 1, 2, 3].map((k) => st + k * d), a = st + 4 * d;
    box.innerHTML = `<div class="tk-big">${seq.map(A).join('، ')}، ❓</div><div class="tk-row">${shuffle([a, a + d, a - 1]).map((x) => `<button class="btn" data-v="${x}">${A(x)}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(+b.dataset.v === a); };
  } },
  { t: 'cs', q: 'شغّل كل المفاتيح!', make(box, done) {
    const on = [0, 1, 2, 3].map(() => Math.random() < 0.4);
    if (on.every(Boolean)) on[0] = false;
    const draw = () => { box.innerHTML = `<div class="tk-grid four">${on.map((v, i) => `<button class="sw ${v ? 'ok' : ''}" data-i="${i}">${v ? '🟢' : '⚫'}</button>`).join('')}</div>`; };
    draw();
    box.onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; if (on[i]) return done(false); on[i] = true; draw(); if (on.every(Boolean)) done(true); };
  } },
  // 💼 إدارة الأعمال
  { t: 'biz', q: 'أي صفقة أربح؟', make(box, done) {
    const offers = [0, 1, 2].map(() => { const b = rint(2, 9); return [b, b + rint(1, 9)]; });
    const best = Math.max(...offers.map(([b, s]) => s - b));
    box.innerHTML = `<div class="tk-col">${offers.map(([b, s]) => `<button class="btn" data-v="${s - b}">${G('[اشتر|اشتري]')} بـ${A(b)} و${G('[بيع|بيعي]')} بـ${A(s)}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(+b.dataset.v === best); };
  } },
  { t: 'biz', q: 'اجمع المبلغ بالضبط!', make(box, done) {
    const goal = rint(6, 13); let sum = 0;
    const draw = () => { box.innerHTML = `<div class="tk-big">🎯 ${A(goal)} ريال · معك <b>${A(sum)}</b></div><div class="tk-row">${[1, 2, 5].map((c) => `<button class="btn coin" data-v="${c}">🪙 ${A(c)}</button>`).join('')}</div>`; };
    draw();
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; sum += +b.dataset.v; if (sum > goal) return done(false); draw(); if (sum === goal) done(true); };
  } },
  { t: 'biz', q: '[بيع|بيعي] لما السعر أعلى شي!', make(box, done) {
    let t = 0, v = 0;
    box.innerHTML = `<div class="tk-big" id="tk-p">📈</div><div class="tk-bar"><i id="tk-pb"></i></div><button class="btn big green" id="tk-go">💰 ${G('[بيع|بيعي]')}!</button>`;
    const pb = box.querySelector('#tk-pb'), p = box.querySelector('#tk-p');
    const iv = setInterval(() => { t += 0.07; v = (Math.sin(t * 2.2) + 1) / 2; pb.style.width = `${v * 100}%`; pb.classList.toggle('ok', v > 0.85); p.textContent = `📈 ${A(Math.round(50 + v * 50))} ريال`; }, 30);
    box.querySelector('#tk-go').onclick = () => done(v > 0.85);
    return () => clearInterval(iv);
  } },
  { t: 'biz', q: 'وين الغلط في الفاتورة؟', make(box, done) {
    const rows = [0, 1, 2].map(() => { const a = rint(5, 40), b = rint(5, 40); return [a, b, a + b]; });
    const bad = rint(0, 2); rows[bad][2] += pick([-10, 10, 1, -1]);
    box.innerHTML = `<div class="tk-col">${rows.map(([a, b, c], i) => `<button class="btn" data-i="${i}">${A(a)} + ${A(b)} = ${A(c)}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) done(+b.dataset.i === bad); };
  } },
  // 📚 العام
  { t: 'gen', q: 'وش العاصمة؟', make(box, done) {
    const [c, a, ...w] = pick([['فرنسا', 'باريس', 'ليون', 'نيس'], ['اليابان', 'طوكيو', 'أوساكا', 'كيوتو'], ['مصر', 'القاهرة', 'الإسكندرية', 'أسوان'], ['الإمارات', 'أبوظبي', 'دبي', 'الشارقة'], ['تركيا', 'أنقرة', 'إسطنبول', 'إزمير'], ['المغرب', 'الرباط', 'الدار البيضاء', 'مراكش'], ['أستراليا', 'كانبرا', 'سيدني', 'ملبورن']]);
    box.innerHTML = `<div class="tk-big">🌍 ${c}</div><div class="tk-col">${shuffle([a, ...w]).map((x) => `<button class="btn" data-v="${x}">${x}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === a); };
  } },
  { t: 'gen', q: 'الكتابة الصح؟', make(box, done) {
    const [a, w] = pick([['هذا', 'هاذا'], ['لكن', 'لاكن'], ['ذهبوا', 'ذهبو'], ['إن شاء الله', 'انشاء الله'], ['مدرسة', 'مدرسه'], ['ذلك', 'ذالك'], ['شكراً', 'شكرن']]);
    box.innerHTML = `<div class="tk-row">${shuffle([a, w]).map((x) => `<button class="btn big" data-v="${x}">${x}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === a); };
  } },
  { t: 'gen', q: 'وش معنى الكلمة؟', make(box, done) {
    const [k, a, ...w] = pick([['شجاع', 'جريء', 'خايف', 'كسلان'], ['ذكي', 'نبيه', 'غبي', 'طويل'], ['ضخم', 'كبير', 'صغير', 'سريع'], ['مسرور', 'فرحان', 'زعلان', 'تعبان'], ['عاجل', 'سريع', 'بطيء', 'بارد'], ['كريم', 'جواد', 'بخيل', 'جديد']]);
    box.innerHTML = `<div class="tk-big">«${k}»</div><div class="tk-col">${shuffle([a, ...w]).map((x) => `<button class="btn" data-v="${x}">${x}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === a); };
  } },
  { t: 'gen', q: 'مين الغريب؟', make(box, done) {
    const [odd, ...rest] = pick([['🪑', '🍎', '🍌', '🍊'], ['🚗', '🐱', '🐶', '🐰'], ['⚽', '🎻', '🎺', '🥁'], ['🌧️', '✏️', '📏', '📐'], ['🍕', '🐟', '🐙', '🐬']]);
    const o = shuffle([odd, ...rest]);
    box.innerHTML = `<div class="tk-grid four">${o.map((x) => `<button data-v="${x}">${x}</button>`).join('')}</div>`;
    box.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === odd); };
  } },
];
const TRAITS = [
  ['medic', '🩺', 'روح طبيب[|ة]', (s) => s.rate.health >= 0.75 && s.res.health[1] >= 3],
  ['coder', '💻', '[مبرمج|مبرمجة] بالفطرة', (s) => s.rate.cs >= 0.75 && s.res.cs[1] >= 3],
  ['trader', '💼', 'عقل تاجر[|ة]', (s) => s.rate.biz >= 0.75 && s.res.biz[1] >= 3],
  ['scholar', '📚', '[مثقف|مثقفة]', (s) => s.rate.gen >= 0.75 && s.res.gen[1] >= 3],
  ['quickfinger', '⚡', 'أصابع سريعة', (s) => s.ok >= 13],
  ['followheart', '❤️', '[يمشي|تمشي] ورا قلب[ه|ها]', (s) => s.chosen && s.chosen !== s.rec],
];

export function startTracks(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  G = T;
  const P = perksHS();
  const guide = avatar({ ...defaultLook(g === 'f' ? 'f' : 'm', 45), skin: 2, head: g === 'm' ? 'ghutra' : undefined, scarf: 4, glasses: true }, 54);
  root.innerHTML = `<div class="mg tracks">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🎮 <b id="tk-n">٠</b>/${ar(ROUND)}</span><span>❤️ <b id="tk-l">٣</b></span><span>⭐ <b id="tk-s">٠</b></span></div>
    <div class="tk-q" id="tk-q"></div>
    <div class="qz-timer"><i id="tk-tm"></i></div>
    <div class="tk-box" id="tk-box"></div>
    <div class="tk-flash" id="tk-flash"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $box = $('#tk-box'), $over = $('#mg-over'), $q = $('#tk-q');
  if (location.hash.includes('dbg')) window.__trk = () => S;
  let S, timer = 0, clean = null;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    clearTimeout(timer); clean?.();
    const byT = {}; for (const m of MICRO) (byT[m.t] = byT[m.t] || []).push(m);
    const list = shuffle(Object.values(byT).flatMap((a) => a));
    S = { state: 'intro', list: list.slice(0, ROUND), i: -1, lives: 3 + (P.has('calm') ? 1 : 0), ok: 0, score: 0, res: { health: [0, 0], cs: [0, 0], biz: [0, 0], gen: [0, 0] }, skip: P.has('creative') ? 1 : 0 };
    $('#tk-l').textContent = ar(S.lives);
    $box.innerHTML = ''; $q.textContent = '';
    const uses = { brain: '+نص ثانية لكل لعبة', calm: '❤️ قلب زيادة', creative: 'تتخطى لعبة وحدة', organized: 'تشوف المسار قبل كل لعبة', social: 'المرشد يشجعك', honest: 'المرشد يثق في اختيارك', procrast: 'تبدأ متأخر شوي', nervy: 'الوقت أقل شوي', shady: '' };
    card(`<h2>🧭 يوم المسارات</h2>
      <div class="quote"><div class="frame sm">${guide}</div><div><b>المرشد[|ة] الطلابي[|ة]</b><p>«قبل [تختار|تختارين] مسارك في الثانوي، [جرب|جربي] شوي من كل مسار… بسرعة!»</p></div></div>
      <div class="tk-legend">${Object.values(TRACKS).map((t) => `<span>${t.icon} ${t.name}</span>`).join('')}</div>
      <ul class="mk-rules"><li>⚡ ${ar(ROUND)} لعبة صغيرة، كل وحدة ثواني</li><li>❤️ ٣ أغلاط وتخلص</li></ul>
      ${perkHtmlHS(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🚀 يلا!</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const dur = () => Math.max(2.6, 4.6 - S.i * 0.1) + (P.has('brain') ? 0.5 : 0) - (P.has('nervy') ? 0.3 : 0);
  function next() {
    clean?.(); clean = null;
    S.i++;
    if (S.i >= S.list.length || S.lives <= 0) return finish();
    $('#tk-n').textContent = ar(S.i + 1);
    const m = S.list[S.i];
    S.cur = m; S.state = 'flash';
    const fl = $('#tk-flash');
    fl.innerHTML = T(`${P.has('organized') ? `<small>${TRACKS[m.t].icon} ${TRACKS[m.t].name}</small>` : ''}<b>${m.q}</b>`);
    fl.className = 'tk-flash show';
    $box.innerHTML = ''; $q.textContent = '';
    timer = setTimeout(play, 750);
  }
  function play() {
    const m = S.cur;
    $('#tk-flash').className = 'tk-flash';
    $q.innerHTML = T(`${TRACKS[m.t].icon} ${m.q}${S.skip ? ' <button class="btn pill" id="tk-skip">⏭️</button>' : ''}`);
    S.state = 'play';
    let fin = false;
    const done = (ok) => {
      if (fin || S.state !== 'play') return; fin = true;
      clearTimeout(timer); S.state = 'res';
      S.res[m.t][1]++;
      if (ok) { S.ok++; S.res[m.t][0]++; S.score += 10 + Math.round(S.left * 5); }
      else { S.lives--; if (navigator.vibrate) navigator.vibrate(80); }
      $('#tk-l').textContent = ar(S.lives); $('#tk-s').textContent = ar(S.score);
      $box.classList.add(ok ? 'win' : 'lose');
      $q.innerHTML = ok ? pick(['✅ صح!', '✅ برافو!', '✅ سريع!', '✅ ممتاز!']) : '❌ أوووه!';
      timer = setTimeout(() => { $box.classList.remove('win', 'lose'); next(); }, 600);
    };
    $box.onclick = null;
    clean = m.make($box, done) || null;
    const d = dur(); S.left = d; const t0 = performance.now();
    const tm = $('#tk-tm');
    const tick = () => { if (fin) return; S.left = d - (performance.now() - t0) / 1000; tm.style.width = `${Math.max(0, S.left / d * 100)}%`; if (S.left <= 0) return done(false); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const sk = $('#tk-skip');
    if (sk) sk.onclick = () => { if (fin) return; fin = true; S.skip--; clearTimeout(timer); S.state = 'res'; $q.textContent = '⏭️ تخطيت'; timer = setTimeout(next, 400); };
  }
  function finish() {
    clean?.(); clean = null;
    S.state = 'choose';
    const rate = Object.fromEntries(Object.entries(S.res).map(([k, [o, n]]) => [k, n ? o / n : 0]));
    const top = Math.max(...Object.values(rate));
    const rec = pick(Object.keys(rate).filter((k) => rate[k] === top));
    S.rate = rate; S.rec = rec;
    $box.innerHTML = ''; $q.textContent = '';
    card(`<h2>${S.lives > 0 ? '🎉 خلصت!' : '💔 خلصت القلوب'}</h2>
      <div class="tk-rates">${Object.entries(TRACKS).map(([k, t]) => `<div class="${k === rec ? 'top' : ''}"><span>${t.icon} ${t.name}</span><div><i style="width:${rate[k] * 100}%"></i></div><b>${ar(S.res[k][0])}/${ar(S.res[k][1])}</b></div>`).join('')}</div>
      <div class="quote"><div class="frame sm">${guide}</div><div><b>المرشد[|ة]</b><p>«واضح إن مسار <b>${TRACKS[rec].name}</b> يناسبك! بس القرار قرارك…»</p></div></div>
      <h3>[اختار|اختاري] مسارك:</h3>
      <div class="tk-pick">${Object.entries(TRACKS).map(([k, t]) => `<button class="btn ${k === rec ? 'green' : ''}" data-tr="${k}">${t.icon} ${t.name}</button>`).join('')}</div>`);
  }
  function chosen(k) {
    S.state = 'over'; S.chosen = k;
    const st = { rate: S.rate, res: S.res, ok: S.ok, chosen: k, rec: S.rec };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveHS('tracks', S.score, got.map((x) => x[0]));
    patchHS((sv) => { sv.track = k; });
    const say = k === S.rec ? pick([['maqult', 'ما قلت لك؟ اللي تحبه وتنجح فيه… هذا مسارك.'], ['qurshain', `${TRACKS[k].name}؟ زين! بس لا [تنسى|تنسين] تعلمني كيف أوفر 😂`], ['trend', `«دخلت ${TRACKS[k].name}» 🎓 ترند الثانوي!`]])
      : pick([['law', 'لو [سمعت|سمعتي] كلام المرشد… بس يمكن قلبك أصدق.'], ['jadda', 'اختار اللي يريحك يا [ولدي|بنتي]، والتوفيق من الله.'], ['areef', 'حيلة: المسار مو نهاية الدنيا، الجامعة فيها فرص ثانية.']]);
    const n = NARRATORS[say[0]];
    card(`<h2>${TRACKS[k].icon} ${TRACKS[k].name}</h2>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report"><li>✅ [نجحت|نجحتي] في ${ar(S.ok)} من ${ar(S.res.health[1] + S.res.cs[1] + S.res.biz[1] + S.res.gen[1])} لعبة</li><li>🧭 المرشد نصحك بـ${TRACKS[S.rec].name}${k === S.rec ? ' و[سمعت|سمعتي] كلامه' : ''}</li><li>🎓 مسارك ينفعك في ليلة القبول</li></ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>${say[1].startsWith("«") ? say[1] : `«${say[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 يوم ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, 'win');
  }
  root.addEventListener('click', (e) => {
    const tr = e.target.closest('[data-tr]'); if (tr && S.state === 'choose') return chosen(tr.dataset.tr);
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { hide(); next(); }
  });
  function stop(exit) { clearTimeout(timer); clean?.(); S.state = 'over'; if (exit) opts.onExit?.(); }
  reset();
  return { stop, debug: () => S };
}
