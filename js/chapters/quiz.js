// فصل المدرسة، اللعبة الأولى: «الاختبار المفاجئ».
// ١٢ سؤال بوقت. ورقة جارك جنبك… بس انتبه لعيون الأستاذ.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perks, perkHtml, questions, saveSchool, times } from './school.js';

const N_Q = 12;
const Q_TIME = 13;

const MODS = [
  { key: 'angry', icon: '😤', name: 'المعلم[|ة] معصب[|ة]', desc: 'وقت كل سؤال أقل بثانيتين!' },
  { key: 'whisper', icon: '🤫', name: 'الوشوشة', desc: 'طلاب ورا يوشوشون إجابات… أغلبها غلط!' },
  { key: 'power', icon: '💡', name: 'الكهرب تطفي', desc: 'النور يطفي شوي في نص الاختبار.' },
  { key: 'bonus', icon: '⭐', name: 'السؤال الذهبي', desc: 'آخر سؤال درجته دبل!' },
];
const END_SAY = {
  high: [
    ['maqult', 'ما قلت لك؟ اللي يذاكر أول بأول ما يخاف من المفاجآت.'],
    ['qurshain', 'درجة كاملة ببلاش! هذي أرخص فرحة في الدنيا.'],
    ['oloom', 'سمعت المعلم يقول لزميله إنك أذكى واحد في الفصل.'],
    ['trend', '«جبت الدرجة الكاملة» ستوري ولا أحلى 😎'],
  ],
  mid: [
    ['law', 'لو [ذاكرت|ذاكرتي] أمس ساعة بس… كان طار الاختبار.'],
    ['areef', 'حيلة: [حل|حلي] اللي [تعرفه|تعرفينه] أول، وارجع للصعب.'],
    ['wasfa', 'الفطور الزين يخلي المخ يشتغل. [كلت|كلتي] اليوم؟'],
    ['jadda', 'زمان كان المعلم يسأل شفهي… وما فيه خيارات!'],
  ],
  low: [
    ['maqult', 'ما قلت لك؟ «بذاكر بكرة» ما تنفع في الاختبار المفاجئ.'],
    ['jadda', 'ما عليه يا [ولدي|بنتي]، الطيحة الأولى تعلم.'],
    ['law', 'لو [ركزت|ركزتي] على ورقتك بدل ورقة جارك…'],
    ['oloom', 'الأستاذ قال بيتصل على أهلك… أنا ما قلت شي!'],
  ],
};
const TRAITS = [
  ['nerd', '🧠', '[دافور|دافورة]', (s) => s.pct >= 0.85],
  ['clean', '🤝', 'ما [يغش|تغش]', (s) => s.peeks === 0 && s.done],
  ['cheat', '👀', '[يغش|تغش]', (s) => s.peeks >= 2],
  ['speedy', '⚡', 'سريع[|ة] الجواب', (s) => s.avg > 0 && s.avg < 3.2 && s.pct >= 0.6],
  ['nervous', '😰', '[يتوتر|تتوتر]', (s) => s.timeouts >= 3],
];

export function startQuiz(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const P = perks();
  const teacher = g === 'f' ? avatar({ ...defaultLook('f', 35), skin: 1, scarf: 7, glasses: true }, 64) : avatar({ ...defaultLook('m', 40), skin: 2, head: 'ghutra', beard: 1, glasses: true }, 64);
  const mate = g === 'f' ? 'ريم' : 'سعد';
  const mateSvg = avatar({ ...defaultLook(g, 13), skin: 2, hair: 1, head: g === 'm' ? 'none' : undefined, scarf: 3 }, 44);

  root.innerHTML = T(`
  <div class="mg quiz">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>📝 <b id="qz-n">١</b>/${ar(N_Q)}</span>
      <span>✔️ <b id="qz-ok">٠</b></span>
      <span>🔥 <b id="qz-st">٠</b></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <div class="qz-top">
      <div class="qz-teacher"><div class="frame sm">${teacher}</div><div class="qz-eye" id="qz-eye">✍️</div></div>
      <div class="qz-board" id="qz-board">اختبار مفاجئ! 📝</div>
    </div>
    <div class="qz-stage" id="qz-stage"></div>
    <div class="qz-desk">
      <div class="qz-mate"><div class="frame sm">${mateSvg}</div><small>${mate}</small></div>
      <button class="btn pill" id="qz-peek">👀 ورقة ${mate}</button>
      <button class="btn pill" id="qz-cut" hidden>✂️ احذف ٢</button>
      <button class="btn pill" id="qz-skip" hidden>⏭️ [أأجل|أأجل] السؤال</button>
    </div>
    <div class="mg-over" id="mg-over"></div>
  </div>`);
  const $ = (s) => root.querySelector(s);
  const $stage = $('#qz-stage'), $eye = $('#qz-eye'), $board = $('#qz-board'), $over = $('#mg-over'), $mod = $('#mg-mod');
  const $peek = $('#qz-peek'), $cut = $('#qz-cut'), $skip = $('#qz-skip');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__quiz = () => S;
  let S;

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    const qs = questions(N_Q, { mathShare: 0.4, level: 2 });
    S = {
      state: 'intro', mod, qs, i: -1, ok: 0, streak: 0, best: 0, score: 0, peeks: 0, caught: 0, timeouts: 0, times: [],
      eye: 'board', eyeT: 3, cuts: P.has('mind') ? 1 : 0, skips: P.has('focus') ? 1 : 0, later: [], left: 0, qt: 0, lock: false, wh: 0, dark: 0, darkDone: false,
    };
    $mod.textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    const uses = { mind: '✂️ حذف إجابتين', calc: '+٣ث للحساب', speed: '+٢ث لكل سؤال', trust: 'المعلم ما يشك فيك كثير', focus: '⏭️ تأجيل سؤال', sleepy: 'تتثاوب 😴', hasty: 'وقتك أقل ثانية' };
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card">
      <h2>📝 اختبار مفاجئ!</h2>
      <div class="quote"><div class="frame sm">${teacher}</div><div><b>المعلم[|ة]</b><p>«طلعوا ورقة وقلم… اختبار سريع، ${ar(N_Q)} سؤال! واللي أشوفه يطالع ورقة غيره، ورقته تنسحب!»</p></div></div>
      ${perkHtml(P, uses)}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">✏️ [أبدأ|أبدأ]</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`);
  }
  const qTime = (q) => Q_TIME + (P.has('speed') ? 2 : 0) + (q.math && P.has('calc') ? 3 : 0) - (S.mod?.key === 'angry' ? 2 : 0) - (P.has('hasty') ? 1 : 0);

  function next() {
    S.i++;
    if (S.i >= S.qs.length && S.later.length) { S.qs.push(S.later.shift()); }
    if (S.i >= S.qs.length) return finish();
    const q = S.qs[S.i];
    S.cur = q; S.qt = qTime(q); S.left = S.qt; S.lock = false; S.peeked = null; S.cutDone = false; S.t0 = performance.now();
    const gold = S.mod?.key === 'bonus' && S.i === S.qs.length - 1 && !S.later.length;
    S.gold = gold;
    $('#qz-n').textContent = ar(Math.min(S.i + 1, N_Q));
    $stage.innerHTML = `
      <div class="qz-q ${gold ? 'gold' : ''}"><i>${q.cat}</i><p>${gold ? '⭐ ' : ''}${q.q}</p></div>
      <div class="qz-timer"><i id="qz-tm"></i></div>
      <div class="qz-opts">${q.opts.map((o, k) => `<button class="qz-o" data-o="${k}"><b>${'أبجد'[k]}</b>${o}</button>`).join('')}</div>`;
    $peek.disabled = false; $cut.hidden = !S.cuts; $skip.hidden = !S.skips;
  }
  function answer(k) {
    if (S.lock || S.state !== 'play') return;
    S.lock = true;
    const q = S.cur, btns = [...$stage.querySelectorAll('.qz-o')];
    const used = (performance.now() - S.t0) / 1000;
    const right = k >= 0 && q.opts[k] === q.ans;
    if (k >= 0) S.times.push(used); else S.timeouts++;
    btns.forEach((b, j) => { if (q.opts[j] === q.ans) b.classList.add('ok'); else if (j === k) b.classList.add('no'); b.disabled = true; });
    if (right) {
      S.ok++; S.streak++; S.best = Math.max(S.best, S.streak);
      const pts = (10 + Math.round(Math.max(0, S.left)) + Math.min(5, S.streak - 1) * 2) * (S.gold ? 2 : 1);
      S.score += pts;
      $board.textContent = pick(['صح! ✔️', 'ممتاز!', 'أحسنت!', 'برافو!']) + ` +${ar(pts)}`;
    } else {
      S.streak = 0;
      $board.textContent = k < 0 ? '⏰ خلص الوقت!' : 'غلط ❌';
    }
    $('#qz-ok').textContent = ar(S.ok); $('#qz-st').textContent = ar(S.streak);
    setTimeout(() => S.state === 'play' && next(), 900);
  }
  function peek() {
    if (S.lock || S.state !== 'play' || S.peeked) return;
    S.peeks++;
    const watching = S.eye === 'class';
    if (watching) {
      S.caught++;
      if (navigator.vibrate) navigator.vibrate(100);
      if (S.caught >= 2) { S.state = 'caught'; return finish(true); }
      $board.textContent = T('😠 «%n%! عيونك على ورقتك!» هالسؤال صفر');
      S.lock = true; S.streak = 0;
      [...$stage.querySelectorAll('.qz-o')].forEach((b) => { b.disabled = true; });
      setTimeout(() => S.state === 'play' && next(), 1400);
      return;
    }
    // جارك يعرف ٦٠٪ بس
    const q = S.cur;
    const k = Math.random() < 0.6 ? q.opts.indexOf(q.ans) : q.opts.findIndex((o) => o !== q.ans);
    S.peeked = k;
    $stage.querySelectorAll('.qz-o')[k].classList.add('peek');
    $peek.disabled = true;
  }
  function cut() {
    if (!S.cuts || S.lock || S.cutDone) return;
    S.cuts--; S.cutDone = true; $cut.hidden = true;
    const q = S.cur;
    const wrong = [...$stage.querySelectorAll('.qz-o')].filter((b) => q.opts[+b.dataset.o] !== q.ans).slice(0, 2);
    wrong.forEach((b) => { b.disabled = true; b.classList.add('gone'); });
  }
  function skipQ() {
    if (!S.skips || S.lock) return;
    S.skips--; $skip.hidden = true; S.lock = true;
    S.later.push(S.cur);
    S.qs.splice(S.i, 1); S.i--;
    $board.textContent = 'أجلته للآخر ⏭️';
    setTimeout(() => S.state === 'play' && next(), 500);
  }

  $stage.addEventListener('click', (e) => { const b = e.target.closest('.qz-o'); if (b && !b.disabled) answer(+b.dataset.o); });
  $peek.addEventListener('click', peek);
  $cut.addEventListener('click', cut);
  $skip.addEventListener('click', skipQ);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; $over.className = 'mg-over'; $over.innerHTML = ''; next(); }
  });
  const kd = (e) => { const k = '1234'.indexOf(e.key); if (k >= 0) answer(k); };
  window.addEventListener('keydown', kd);

  // ---------- الوقت ----------
  function tick(dt) {
    if (S.state !== 'play') return;
    // عيون المعلم
    S.eyeT -= dt;
    if (S.eyeT <= 0) {
      if (S.eye === 'board') { S.eye = 'turn'; S.eyeT = 0.8; }
      else if (S.eye === 'turn') { S.eye = 'class'; S.eyeT = P.has('trust') ? 1.4 + Math.random() : 2 + Math.random() * 1.5; }
      else { S.eye = 'board'; S.eyeT = 2.4 + Math.random() * 2.5; }
    }
    $eye.textContent = S.eye === 'board' ? '✍️' : S.eye === 'turn' ? '😑' : '👀';
    $eye.className = 'qz-eye ' + S.eye;
    if (S.lock) return;
    S.left -= dt;
    const tm = $stage.querySelector('#qz-tm');
    if (tm) { tm.style.width = `${Math.max(0, S.left / S.qt * 100)}%`; tm.classList.toggle('low', S.left < 3); }
    if (S.left <= 0) answer(-1);
    // الوشوشة
    if (S.mod?.key === 'whisper') { S.wh -= dt; if (S.wh <= 0) { S.wh = 2.5 + Math.random() * 2; const q = S.cur; const o = Math.random() < 0.3 ? q.ans : pick(q.opts.filter((x) => x !== q.ans)); $board.textContent = `🤫 «الجواب ${o}!»`; } }
    // الكهرب
    if (S.mod?.key === 'power' && !S.darkDone && S.i === 5) { S.darkDone = true; S.dark = 3; }
    if (S.dark > 0) { S.dark -= dt; root.querySelector('.mg').classList.toggle('dark', S.dark > 0); if (S.dark <= 0) $board.textContent = '💡 رجع النور!'; }
    if (P.has('sleepy') && Math.random() < dt / 9) { const m = root.querySelector('.mg'); m.classList.remove('yawn'); void m.offsetWidth; m.classList.add('yawn'); }
  }

  // ---------- النهاية ----------
  function finish(caught = false) {
    S.state = 'over';
    root.querySelector('.mg').classList.remove('dark');
    const total = N_Q;
    const pct = caught ? 0 : S.ok / total;
    const grade = Math.round(pct * 20);
    const avg = S.times.length ? S.times.reduce((a, b) => a + b, 0) / S.times.length : 0;
    const st = { pct, peeks: S.peeks, done: !caught, avg, timeouts: S.timeouts };
    const got = TRAITS.filter((x) => x[3](st));
    const score = caught ? 0 : S.score;
    const best = saveSchool('quiz', score, got.map((x) => x[0]), { lastGrade: grade });
    const tier = pct >= 0.8 ? 'high' : pct >= 0.5 ? 'mid' : 'low';
    const [nk, line] = pick(END_SAY[tier]);
    const n = NARRATORS[nk];
    const R = [`✔️ صح ${ar(S.ok)} من ${ar(total)}`, `🔥 أطول سلسلة صح: ${ar(S.best)}`];
    if (S.timeouts) R.push(`⏰ خلص الوقت في ${ar(S.timeouts)} سؤال`);
    if (S.peeks) R.push(`👀 [طالعت|طالعتي] ورقة ${mate} ${times(S.peeks)}${S.caught ? `، و[انمسكت|انمسكتي] ${times(S.caught)}` : ''}`);
    else R.push('🤝 ولا مرة [طالعت|طالعتي] ورقة أحد');
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card ${tier === 'low' ? 'lose' : 'win'}">
      <h2>${caught ? '😱 انسحبت ورقتك!' : tier === 'high' ? '🌟 درجة عالية!' : tier === 'mid' ? '🙂 مو بطال' : '😬 تحتاج مذاكرة'}</h2>
      <div class="quote"><div class="frame sm">${teacher}</div><div><b>المعلم[|ة]</b><p>«${caught ? 'قلت لك عيونك على ورقتك! صفر، وبكلم أهلك.' : grade >= 18 ? 'ما شاء الله! أعلى درجة في الفصل.' : grade >= 14 ? 'زين، بس فيه أخطاء من الاستعجال.' : grade >= 10 ? 'نجحت على الحافة… ذاكر أكثر.' : 'هذي الدرجة ما تعجبني أبد.'}»</p></div></div>
      <div class="qz-grade"><b>${ar(grade)}</b><small>من ٢٠</small></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 اختبار ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
    </div>`);
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now; tick(dt);
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
