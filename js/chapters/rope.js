// فصل الطفولة، مهمة البنات الأولى: «نطّة الحبل».
// في حوش البيت مع بنات الجيران: الحبل يلف، وأنتي تنطّين على الإيقاع وتنزلين إذا قالوا «انزلي!».
// بعدها يجي دورك تلفّين الحبل لصاحبتك: بشويش ولا بسرعة؟
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const INK = '#3a2a20';
const AIR = 0.44;   // مدة النطّة
const DUCK = 0.45;  // مدة النزول
const LIVES = 3;

const svgImg = (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
const times = (n) => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : `${ar(n)} ${n <= 10 ? 'مرات' : 'مرة'}`);
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);

// الأهازيج: ٨ مقاطع لكل وحدة (لفة لكل مقطع)
const CHANTS = [
  ['يا حبلي', 'يا حبلي', 'لفّ لفّة', 'حلوة', 'نطّة', 'نطّتين', 'لين', 'السما!'],
  ['واحد', 'اثنين', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية!'],
  ['أمي', 'تنادي', 'العشا', 'جاهز', 'بس أنا', 'أنطّ', 'أنطّ', 'أكثر!'],
  ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'عطلة!'],
  ['تفاحة', 'موزة', 'برتقالة', 'ليمونة', 'رمانة', 'عنبة', 'تمرة', 'حبّة!'],
  ['يا شمس', 'يا قمر', 'نطّي', 'لا تطيحي', 'الحبل', 'يزيد', 'يزيد', 'يزيييد!'],
  ['ألف', 'باء', 'تاء', 'ثاء', 'جيم', 'حاء', 'خاء', 'دال!'],
  ['البنت', 'الشاطرة', 'تنطّ', 'وما تطيح', 'والبنت', 'الكسلانة', 'تقعد', 'تصيح!'],
];
const PERIODS = [1.05, 0.9, 0.78, 0.68, 0.6];

const MODS = [
  { key: 'sister', icon: '👧', name: 'أختك الصغيرة تبي تلعب', desc: 'بتطلب تدخل معك في النص.' },
  { key: 'neighbor', icon: '🪟', name: 'الجارة تطل من الشباك', desc: 'بتسولف بصوت عالي وتشتتك!' },
  { key: 'sun', icon: '☀️', name: 'الشمس حارة', desc: 'كل ما نطّيتي تعبتي… اشربي موية بين الجولات.' },
  { key: 'fast', icon: '🔥', name: 'تحدي البنات!', desc: 'جولة خامسة سريعة مرة… تقدرين؟' },
];
const NEIGHBOR = ['يا أم سعد! شفتي الحراج اليوم؟', 'البنات لا تكسرون الزرع!', 'يا بنت! أمك في البيت؟', 'هههه هذي النطّة ولا بلاش!', 'الله الله! زمان كنا نلعب نفسها!', 'وطّوا الصوت شوي!'];
const FRIENDS_WIN = ['ياااي! 👏', 'كفوو!', 'شاطرة!', 'هيييه!', 'برافو!'];
const FRIENDS_MISS = ['طاحت! 😂', 'أوبس!', 'لا لا لا!', 'هههه الحبل مسكك!', 'مرة ثانية!'];

const END_SAY = [
  ['jadda', 'كنا نلعبها بحبل الغسيل… وأمي تهاوشنا إذا وسّخناه!'],
  ['wasfa', 'النطّ رياضة تقوي القلب والعظام، ربع ساعة باليوم تكفي.'],
  ['trend', 'تحدي نطّة الحبل… ترند الحارة الجديد! 🔥'],
  ['oloom', 'سمعت صوتكم لين بيتنا… وأنا ما أتنصت، بس الشباك مفتوح.'],
  ['maqult', 'ما قلت لك؟ الإيقاع كله في الرجلين… والقلب.'],
  ['areef', 'السر: لا تطالعين الحبل، طالعي يد اللي تلف.'],
  ['law', 'لو كنت أنطّ كذا وأنا صغير… كان ما صار عندي ركب تطقطق.'],
  ['qurshain', 'لعبة ما تكلف شي! حبل بريالين ومتعة بمليون. هذي اللعب ولا بلاش.'],
];

const TRAITS = [
  ['rhythm', '🎵', 'إيقاعها مضبوط', (s) => s.jumps >= 20 && s.misses === 0],
  ['bravegirl', '🔥', 'تحب التحدي', (s) => s.fastDone],
  ['kindgirl', '💛', 'حنونة', (s) => s.sister || s.gentle],
  ['fair', '🤝', 'عادلة', (s) => s.turnOk >= 6 && s.gentle],
  ['prank', '😈', 'مشاغبة', (s) => s.prank],
  ['showoff', '👏', 'استعراضية', (s) => s.claps >= 5],
  ['patient', '🧘', 'صبورة', (s) => s.misses >= 2 && s.verses >= 4],
];

export function startRope(root, opts) {
  const name = opts.name || 'نورة';
  const look = { ...(opts.look || defaultLook('f', 9)), gender: 'f', age: 9, glasses: false, acc: null };
  const imgMe = svgImg(avatar({ ...look, mood: 'happy' }, 120));
  const imgMeSad = svgImg(avatar({ ...look, mood: 'sad' }, 120));
  const f1Look = { ...defaultLook('f', 9), skin: 2, hair: 1, dress: 1 };
  const f2Look = { ...defaultLook('f', 10), skin: 0, hair: 3, dress: 5 };
  const imgF1 = svgImg(avatar(f1Look, 120));
  const imgF2 = svgImg(avatar(f2Look, 120));
  const imgSis = svgImg(avatar({ ...look, age: 5, dress: 6, mood: 'happy' }, 120));
  const f1Svg = avatar(f1Look, 54);

  root.innerHTML = `
  <div class="mg rope">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span id="rp-lives"></span>
      <span>⭐ <b id="rp-score">٠</b></span>
      <span>🎵 <b id="rp-verse">١</b></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <canvas id="mg-cv"></canvas>
    <div class="rp-pad" id="rp-pad">
      <button class="rp-b duck" data-k="duck">⬇️<small>انزلي</small></button>
      <button class="rp-b clap" data-k="clap">👏</button>
      <button class="rp-b jump" data-k="jump">⬆️<small>نطّي</small></button>
    </div>
    <div class="mg-over" id="mg-over"></div>
  </div>`;
  const cv = root.querySelector('#mg-cv');
  const ctx = cv.getContext('2d');
  const $lives = root.querySelector('#rp-lives');
  const $score = root.querySelector('#rp-score');
  const $verse = root.querySelector('#rp-verse');
  const $mod = root.querySelector('#mg-mod');
  const $over = root.querySelector('#mg-over');
  const $pad = root.querySelector('#rp-pad');
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  window.addEventListener('resize', resize);
  // لما ينلف الجوال: نعيد القياس بعد ما تخلص الشاشة لفتها عشان الرسم ما ينمط
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null; ro?.observe(cv);

  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__rope = () => S;
  let S;
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    const chants = shuffle(CHANTS);
    const nV = mod?.key === 'fast' ? 5 : 4;
    S = {
      state: 'intro', mod, chants, nV, v: 0, turn: 0, theta: 0, period: PERIODS[0], turns: [],
      jumpT: -1, duckT: -1, clapT: -1, lives: LIVES, score: 0, jumps: 0, misses: 0, claps: 0, stopT: 0,
      say: '', sayT: 0, sayWho: 0, heat: 0, sister: false, sisterAsked: false, neighborT: 4, nbSay: '', nbT: 0,
      phase: 'jump', turnTaps: [], turnTarget: 0.85, turnOk: 0, gentle: false, prank: false, fastDone: false, versesDone: 0,
      friendZ: 0, friendJumpT: -1, friendTrip: 0, mood: 0,
    };
    $mod.textContent = mod ? `${mod.icon} ${mod.name}` : '';
    hud();
    $over.className = 'mg-over show';
    $over.innerHTML = `<div class="mg-card">
      <h2>🪢 نطّة الحبل</h2>
      <div class="quote"><div class="frame sm">${f1Svg}</div><div><b>بنت الجيران</b><p>«يا ${name}! تعالي نلعب حبل! إحنا نلف وأنتي تنطّين… وبعدين دورك تلفين لي.»</p></div></div>
      <ul class="mk-rules"><li>⬆️ نطّي لما يوصل الحبل لرجولك</li><li>⬇️ إذا قالوا «انزلي!» الحبل يجي فوق… انزلي</li><li>👏 صفقي وأنتي في الهوا = نقاط زيادة</li></ul>
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🪢 يلا نلعب</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`;
  }
  function makeVerse(v) {
    const types = [];
    for (let i = 0; i < 8; i++) {
      let t = 'j';
      if (v >= 1 && i >= 2 && i <= 6 && Math.random() < 0.22 + v * 0.04 && types[i - 1] !== 'd') t = 'd';
      types.push(t);
    }
    return types;
  }
  function startVerse() {
    S.period = PERIODS[Math.min(S.v, PERIODS.length - 1)] * (S.sister ? 1.12 : 1);
    S.turns = makeVerse(S.v);
    S.turn = 0; S.theta = Math.PI; S.state = 'play';
    $verse.textContent = ar(S.v + 1);
    say(S.v === 0 ? 'يلا! واحد… اثنين…' : S.v === S.nV - 1 && S.mod?.key === 'fast' ? 'الجولة السريعة!! 🔥' : `الجولة ${ar(S.v + 1)}! أسرع شوي…`, 1.4);
  }

  // ---------- الإدخال ----------
  function press(k) {
    if (S.state === 'turning') { if (k === 'jump' || k === 'turn') turnTap(); return; }
    if (S.state !== 'play') return;
    if (k === 'jump' && S.jumpT < 0 && S.duckT < 0) { S.jumpT = 0; if (S.mod?.key === 'sun') S.heat = Math.min(1, S.heat + 0.035); }
    if (k === 'duck' && S.jumpT < 0) S.duckT = 0;
    if (k === 'clap' && S.jumpT >= 0 && S.clapT < 0) { S.clapT = 0; S.claps++; S.score += 5; }
  }
  $pad.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); press(b.dataset.k); });
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); press(S?.state === 'turning' ? 'turn' : 'jump'); });
  const kd = (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'arrowup' || k === 'w') { e.preventDefault(); press('jump'); }
    if (k === 'arrowdown' || k === 's') { e.preventDefault(); press('duck'); }
    if (k === 'c') press('clap');
  };
  window.addEventListener('keydown', kd);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b || b.disabled) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'go' && S.state === 'intro') { closeOver(); startVerse(); }
    if (a === 'sis') { S.sister = b.dataset.v === '1'; closeOver(); say(S.sister ? 'أختك: «ياااي! 🥰»' : 'أختك: «😢 طيب…»', 1.6); setTimeout(() => S.state === 'pause' && startVerse(), 900); }
    if (a === 'water') { S.heat = Math.max(0, S.heat - 0.6); S.drank = true; closeOver(); setTimeout(() => S.state === 'pause' && startVerse(), 400); }
    if (a === 'nowater') { closeOver(); startVerse(); }
    if (a === 'tempo') { S.gentle = b.dataset.v === 'slow'; S.prank = b.dataset.v === 'fast'; S.turnTarget = S.gentle ? 0.85 : 0.5; closeOver(); startTurning(); }
  });
  function closeOver() { $over.className = 'mg-over'; $over.innerHTML = ''; }
  function say(t, hold = 1.2, who = 0) { S.say = t; S.sayT = hold; S.sayWho = who; }

  // ---------- التحديث ----------
  function update(dt) {
    if (S.sayT > 0) S.sayT -= dt;
    if (S.nbT > 0) S.nbT -= dt;
    if (S.jumpT >= 0) { S.jumpT += dt; if (S.jumpT > AIR) S.jumpT = -1; }
    if (S.duckT >= 0) { S.duckT += dt; if (S.duckT > DUCK) S.duckT = -1; }
    if (S.clapT >= 0) { S.clapT += dt; if (S.clapT > 0.3) S.clapT = -1; }
    if (S.state === 'turning') return updateTurning(dt);
    if (S.state !== 'play') return;
    if (S.stopT > 0) { S.stopT -= dt; if (S.stopT <= 0 && S.lives <= 0) finish(); return; }
    // الجارة
    if (S.mod?.key === 'neighbor') { S.neighborT -= dt; if (S.neighborT <= 0) { S.neighborT = 3 + Math.random() * 3; S.nbSay = pick(NEIGHBOR); S.nbT = 2.2; } }
    const heatK = S.mod?.key === 'sun' ? 1 - S.heat * 0.25 : 1; // التعب يقصر النطّة
    const prev = S.theta;
    S.theta += (Math.PI * 2 / S.period) * dt;
    // الحبل يعدي تحت الرجلين عند θ = 2πk
    const k0 = Math.floor(prev / (Math.PI * 2)), k1 = Math.floor(S.theta / (Math.PI * 2));
    if (k1 > k0) {
      const type = S.turns[S.turn];
      let ok;
      if (type === 'd') ok = S.duckT >= 0.02 && S.jumpT < 0;
      else ok = S.jumpT >= 0.05 && S.jumpT <= AIR * heatK - 0.03;
      if (ok) {
        S.jumps++; S.score += 10 + S.v * 2;
        if (Math.random() < 0.18) say(pick(FRIENDS_WIN), 0.8, Math.random() < 0.5 ? 1 : 2);
      } else {
        S.misses++; S.lives--; S.stopT = 1.1; S.mood = 1.1;
        if (navigator.vibrate) navigator.vibrate(80);
        say(type === 'd' ? 'قلنا انزلي! 😂' : pick(FRIENDS_MISS), 1.1, 1);
        S.theta = Math.PI * 2 * k1 + Math.PI; // الحبل يوقف فوق
      }
      S.turn++;
      if (S.lives <= 0) return;
      if (S.turn >= 8) endVerse();
    }
    if (S.mood > 0) S.mood -= dt;
  }
  function endVerse() {
    S.versesDone++;
    if (S.mod?.key === 'fast' && S.v === S.nV - 1) S.fastDone = true;
    S.v++;
    S.state = 'pause';
    hud();
    if (S.v >= S.nV) { say('دورك تلفين! 🔄', 1.5); setTimeout(askTempo, 900); return; }
    if (S.mod?.key === 'sister' && !S.sisterAsked && S.v === 2) {
      S.sisterAsked = true;
      $over.className = 'mg-over show';
      $over.innerHTML = `<div class="mg-card"><h2>👧 أختك الصغيرة</h2><p>«${name}! أبغى أنطّ معك! الله يخليك!»</p><p class="mk-small">إذا دخلت، الحبل بيصير أبطأ شوي… بس هي تتلخبط 😅</p>
        <div class="mg-opts two"><button class="btn big green" data-mg="sis" data-v="1">💛 تعالي</button><button class="btn big" data-mg="sis" data-v="0">✋ بعدين</button></div></div>`;
      return;
    }
    if (S.mod?.key === 'sun' && S.heat > 0.15) {
      $over.className = 'mg-over show';
      $over.innerHTML = `<div class="mg-card"><h2>☀️ حر!</h2><p>تعبتي من الشمس… نطّتك صارت أقصر.</p>
        <div class="mg-opts two"><button class="btn big green" data-mg="water">💧 أشرب موية</button><button class="btn big" data-mg="nowater">💪 أكمّل</button></div></div>`;
      return;
    }
    setTimeout(() => S.state === 'pause' && startVerse(), 900);
  }

  // ---------- دورك تلفين ----------
  function askTempo() {
    S.state = 'pause';
    $over.className = 'mg-over show';
    $over.innerHTML = `<div class="mg-card"><h2>🔄 دورك تلفين!</h2>
      <div class="quote"><div class="frame sm">${f1Svg}</div><div><b>بنت الجيران</b><p>«لفّي بشويش الله يخليك… أنا ما أعرف أنطّ زين 🥺»</p></div></div>
      <p class="mk-small">اضغطي «لفّي» مع كل لفة… والمهم تكونين ثابتة على نفس السرعة.</p>
      <div class="mg-opts two"><button class="btn big green" data-mg="tempo" data-v="slow">💛 بشويش</button><button class="btn big" data-mg="tempo" data-v="fast">😈 بسرعة!</button></div></div>`;
  }
  function startTurning() {
    S.state = 'turning'; S.phase = 'turn'; S.turnTaps = []; S.turnOk = 0; S.theta = Math.PI; S.spin = 0; S.lastTap = -1; S.turnN = 0;
    $pad.classList.add('turning');
    say('اضغطي «لفّي» على الإيقاع! 🔄', 1.6);
  }
  function turnTap() {
    const now = performance.now() / 1000;
    if (S.spin > 0) return; // الحبل للحين يلف
    if (S.lastTap > 0) {
      const iv = now - S.lastTap;
      const good = Math.abs(iv - S.turnTarget - 0.05) < 0.28;
      if (good && S.turnOk < 7) S.turnOk++;
    }
    S.lastTap = now;
    S.spin = S.turnTarget; S.spinFrom = S.theta;
  }
  function updateTurning(dt) {
    if (S.spin > 0) {
      const step = Math.min(dt, S.spin);
      const prev = S.theta;
      S.theta += (Math.PI * 2 / S.turnTarget) * step;
      S.spin -= step;
      // صاحبتك تنط
      const k0 = Math.floor((prev - 0.3) / (Math.PI * 2)), k1 = Math.floor((S.theta - 0.3) / (Math.PI * 2));
      if (k1 > k0) S.friendJumpT = 0;
      const c0 = Math.floor(prev / (Math.PI * 2)), c1 = Math.floor(S.theta / (Math.PI * 2));
      if (c1 > c0) {
        S.turnN++;
        if (S.prank && S.turnN >= 3 && !S.tripped) { S.tripped = true; S.friendTrip = 1.2; say('آآآي! حرام عليك! 😭', 1.4, 1); }
        else if (Math.random() < 0.25) say(pick(['ياي! 😄', 'هههه', 'أحسن من أمس!', 'كمّلي!']), 0.8, 1);
        if (S.turnN >= 8) { S.state = 'pause'; setTimeout(finish, 900); }
      }
      if (S.spin <= 0) S.theta = Math.ceil(S.theta / (Math.PI * 2)) * Math.PI * 2 + Math.PI - Math.PI; // يوقف تحت
    }
    if (S.friendJumpT >= 0) { S.friendJumpT += dt; if (S.friendJumpT > 0.4) S.friendJumpT = -1; }
    if (S.friendTrip > 0) S.friendTrip -= dt;
  }

  function hud() {
    $lives.textContent = '💗'.repeat(Math.max(0, S.lives)) + '🤍'.repeat(LIVES - Math.max(0, S.lives));
    $score.textContent = ar(S.score);
    $verse.textContent = ar(Math.min(S.nV, S.v + 1));
  }

  // ---------- النهاية ----------
  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    $pad.classList.remove('turning');
    const turnScore = S.phase === 'turn' ? S.turnOk * 10 : 0;
    const total = S.score + turnScore + (S.gentle ? 40 : 0);
    const st = { jumps: S.jumps, misses: S.misses, fastDone: S.fastDone, sister: S.sister, gentle: S.gentle, prank: S.prank, turnOk: S.turnOk, claps: S.claps, verses: S.versesDone };
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.rope = sv.rope || { plays: 0, best: 0 };
    sv.rope.plays++;
    const best = total > sv.rope.best; if (best) sv.rope.best = total;
    for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    const [nk, line] = pick(END_SAY);
    const n = NARRATORS[nk];
    const R = [`🪢 نطّيتي ${ar(S.jumps)} نطّة`, S.misses ? `😅 الحبل مسكك ${times(S.misses)}` : '✨ ولا مرة مسكك الحبل!', `🎵 خلّصتي ${ar(S.versesDone)} من ${ar(S.nV)} أهازيج`];
    if (S.claps) R.push(`👏 صفقتي ${times(S.claps)} في الهوا`);
    if (S.mod?.key === 'sister') R.push(S.sister ? '👧 دخّلتي أختك معك 💛' : '👧 أختك قعدت تتفرج 😢');
    if (S.mod?.key === 'sun') R.push(S.drank ? '💧 شربتي موية في الحر' : '☀️ كمّلتي بدون موية… انتبهي لنفسك!');
    if (S.phase === 'turn') R.push(S.prank ? '😈 لفّيتي بسرعة وطاحت صاحبتك' : `🔄 لفّيتي لصاحبتك بثبات ${ar(S.turnOk)} من ٧`);
    const win = S.lives > 0;
    $over.className = 'mg-over show';
    $over.innerHTML = `
      <div class="mg-card ${win ? 'win' : 'lose'}">
        <h2>${win ? '🪢 بطلة الحبل!' : '😅 الحبل غلبك هالمرة'}</h2>
        <div class="mg-score"><b>${ar(total)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي… العبي مرة ثانية</span>'}</div>
        <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
        <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 جولة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
      </div>`;
  }

  // ---------- الرسم ----------
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // السما والحوش
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, S.mod?.key === 'sun' ? '#ffe29a' : '#bfe0f2'); sky.addColorStop(1, '#fbf3e6');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const GY = H * 0.74;
    // جدار الحوش
    c.fillStyle = '#e8cfa6'; c.fillRect(0, GY - H * 0.36, W, H * 0.36);
    c.strokeStyle = 'rgba(58,42,32,.18)'; c.lineWidth = 2;
    for (let y = GY - H * 0.36; y < GY; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#c99a6b'; c.fillRect(0, GY - H * 0.36 - 10, W, 10);
    // الشباك والجارة
    const wx = W * 0.78, wy = GY - H * 0.3;
    rr(c, wx - 34, wy - 26, 68, 52, 6, '#9ccbe0');
    if (S.mod?.key === 'neighbor' && S.nbT > 0) { c.font = '34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('👵', wx, wy + 2); }
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(wx, wy - 26); c.lineTo(wx, wy + 26); c.stroke();
    if (S.mod?.key === 'sun') { c.font = '44px sans-serif'; c.textAlign = 'center'; c.fillText('☀️', W * 0.15, H * 0.12); }
    // الأرض
    c.fillStyle = '#d9c2a0'; c.fillRect(0, GY, W, H - GY);
    c.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < W; x += 34) c.fillRect(x, GY, 2, H - GY);
    const U = Math.min(W / 4.4, H / 3.7);
    const cx = W / 2;
    const lx = cx - U * 1.62, rx = cx + U * 1.62;
    const handY = GY - U * 0.75;
    const turning = S.phase === 'turn';
    // اللي يلفون: يسار صاحبة 1 (أو أنتي في دورك)، يمين صاحبة 2
    const leftImg = turning ? imgMe : imgF1;
    const jumper = turning ? imgF1 : imgMe;
    // الحبل
    const th = S.theta;
    const isDuck = !turning && S.state === 'play' && S.turns[S.turn] === 'd';
    const amp = U * 1.25;
    const lowY = isDuck ? GY - U * 1.25 : GY - 2; // أدنى نقطة
    const ropeY = handY + (Math.cos(th) * 0.5 + 0.5) * (lowY - handY) - (1 - (Math.cos(th) * 0.5 + 0.5)) * amp;
    const front = Math.sin(th) > 0;
    const drawRope = () => {
      c.strokeStyle = '#e2574c'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(lx + U * 0.25, handY); c.quadraticCurveTo(cx, ropeY * 2 - handY, rx - U * 0.25, handY); c.stroke();
    };
    if (!front) drawRope();
    // اللي يلفون
    person(c, leftImg, lx, GY, U * 1.25, 1, 0);
    person(c, imgF2, rx, GY, U * 1.25, -1, 0);
    // النطاطة
    let z = 0, sq = 1;
    if (turning) {
      if (S.friendJumpT >= 0) z = Math.sin(S.friendJumpT / 0.4 * Math.PI) * U * 0.55;
      person(c, S.friendTrip > 0 ? imgF1 : jumper, cx, GY - z, U * 1.25, 1, S.friendTrip > 0 ? 0.5 : 0);
    } else {
      const heatK = S.mod?.key === 'sun' ? 1 - S.heat * 0.25 : 1;
      if (S.jumpT >= 0) z = Math.max(0, Math.sin(Math.min(1, S.jumpT / (AIR * heatK)) * Math.PI)) * U * 0.6;
      if (S.duckT >= 0) sq = 0.68;
      person(c, S.mood > 0 ? imgMeSad : imgMe, cx, GY - z, U * 1.25, 1, 0, sq);
      if (S.clapT >= 0) { c.font = `${U * 0.4}px sans-serif`; c.textAlign = 'center'; c.fillText('👏', cx + U * 0.45, GY - z - U * 1.1); }
      if (S.sister) { const sz = S.jumpT >= 0 ? z * 0.7 : 0; person(c, imgSis, cx + U * 0.55, GY - sz, U * 0.8, 1, 0, sq); }
    }
    if (front) drawRope();
    // الأهزوجة
    if (!turning && S.state !== 'intro') {
      const ch = S.chants[S.v % S.chants.length] || [];
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const word = ch[Math.min(7, S.turn)] || '';
      const next = S.turns[S.turn] === 'd' ? '⬇️ انزلي!' : word;
      c.font = `700 ${Math.min(34, U * 0.5)}px Marhey, sans-serif`;
      const w = c.measureText(next).width + 34;
      rr(c, cx - w / 2, H * 0.06, w, Math.min(52, U * 0.75), 18, S.turns[S.turn] === 'd' ? '#ffe3a3' : '#fff');
      c.fillStyle = INK; c.fillText(next, cx, H * 0.06 + Math.min(26, U * 0.37) + 1);
      // نقاط اللفات
      for (let i = 0; i < 8; i++) {
        c.beginPath(); c.arc(cx + (i - 3.5) * 18, H * 0.06 + Math.min(52, U * 0.75) + 16, 6, 0, 7);
        c.fillStyle = i < S.turn ? '#8cc45a' : i === S.turn ? '#f0a742' : '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
        if (S.turns[i] === 'd') { c.fillStyle = INK; c.font = '9px sans-serif'; c.fillText('⬇', cx + (i - 3.5) * 18, H * 0.06 + Math.min(52, U * 0.75) + 16); }
      }
    }
    if (turning) {
      c.textAlign = 'center'; c.font = `700 18px Marhey, sans-serif`; c.fillStyle = INK;
      c.fillText(`🔄 ${ar(Math.min(8, S.turnN))} / ٨`, cx, H * 0.1);
    }
    if (S.sayT > 0 && S.say) {
      const bx = S.sayWho === 1 ? lx : S.sayWho === 2 ? rx : cx;
      bubble(c, Math.max(80, Math.min(W - 80, bx)), GY - U * 1.75, S.say);
    }
    if (S.nbT > 0) bubble(c, Math.min(W - 90, wx - 20), wy - 34, S.nbSay);
    if (S.mod?.key === 'sun' && S.heat > 0.3) { c.fillStyle = `rgba(255,170,60,${S.heat * 0.18})`; c.fillRect(0, 0, W, H); }
  }
  function person(c, img, x, gy, s, face, rot = 0, sq = 1) {
    c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(x, gy + 2, s * 0.3, s * 0.07, 0, 0, 7); c.fill();
    c.save(); c.translate(x, gy); c.scale(face, sq); c.rotate(rot);
    c.drawImage(img, -s / 2, -s * 140 / 120, s, s * 140 / 120);
    c.restore();
  }
  function bubble(c, x, y, txt) {
    c.font = `700 15px Marhey, Tajawal, sans-serif`;
    const w = Math.min(W - 16, c.measureText(txt).width + 20), h = 30;
    const bx = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
    rr(c, bx - w / 2, y - h, w, h, 12, '#fff');
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, bx, y - h / 2 + 1, w - 10);
  }
  function rr(c, x, y, w, h, r, fillc, stroke = true) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = fillc; c.fill(); if (stroke) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.04, (now - (last || now)) / 1000);
    last = now;
    update(dt);
    if (S.state !== 'over') hud();
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) {
    alive = false; cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize); ro?.disconnect();
    window.removeEventListener('keydown', kd);
    if (exit) opts.onExit?.();
  }
  reset();
  requestAnimationFrame(() => { resize(); raf = requestAnimationFrame(loop); });
  return { stop, debug: () => S };
}
