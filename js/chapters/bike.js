// فصل الطفولة، اللعبة الرابعة (للأولاد): «مشوار الدراجة».
// توصّل صحن المرقوق لجدتك قبل أذان المغرب. الكاميرا من الجنب والشاشة بالعرض.
// السرعة ضد الصحن: كل مطب وانت مسرع ينكب منه. وفي التقاطعات لازم توقف عند الخط.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const DUR = 105;
const LEN = 440;
const INK = '#3a2a20';

const SAY = {
  grandpaOk: ['تفضل يا وليدي 👍', 'الله يحفظك!', 'شاطر، دقيت الجرس!'],
  grandpaBad: ['على هونك يا ولد!', 'الجرس وش فايدته؟!', 'كادك تدعمني! 😠'],
  grandpaSlow: ['دق الجرس المرة الجاية 😄', 'هلا هلا… تفضل.'],
  honk: ['📯 بيييب! وقف عند الخط وشوف!', '📯 انتبه يا ولد! التقاطع له وقفة!', '📯 بيب بيب! السيارات ما تشوفك!'],
  safe: ['✔️ وقفت وشفت… سالك!', '✔️ برافو! الطريق فاضي.', '✔️ ممتاز، كذا السلامة.'],
  wait: ['✋ سيارة جاية… انتظر!', '✋ اصبر شوي…'],
  bump: ['💥 المطب!', '💥 آخ الصحن!', '💥 بوم!'],
  hole: ['🕳️ حفرة!', '🕳️ يا ساتر!'],
  crash: ['💫 طحت!', '💫 أوووه!', '💫 الدراجة راحت يمين وأنا يسار!'],
  splash: ['💦 تبللت!', '💦 رشاش الجيران!'],
  bro: ['أسرع أسرع!', 'يمه! شوي شوي!', 'أبي أسوق أنا!', 'بقول لجدتي إنك سقت زين 😇'],
  door: ['❗ الباب!', '❗ انتبه!'],
};
const MODS = [
  { key: 'flat', icon: '🛞', name: 'بنشر!' },
  { key: 'chain', icon: '⛓️', name: 'الجنزير طاح!' },
  { key: 'dust', icon: '🌬️', name: 'غبار' },
  { key: 'bro', icon: '👦', name: 'أخوك راكب ورا' },
];
const GRANNY = {
  full: ['ما شاء الله! وصل مليان… تعال خذ تمرة وقهوة حليب.', 'هذا ولد أمه! الصحن ولا نقطة طاحت.', 'الله يحفظك يا وليدي، وصل حار بعد!'],
  half: ['نص الصحن؟ شربت منه في الطريق؟ 🤨', 'المرقوق وصل… بس الصلصة رسمت على الشارع.', 'زين، بس الصحن شكله طاح مرتين.'],
  empty: ['وين المرقوق؟! جبت لي الصحن فاضي؟ 😂', 'هذا صحن ولا خريطة الحي؟ كله منكب!', 'الحمدلله على السلامة… أهم شي انت، المرقوق نسويه بكرة.'],
  late: ['أذّن المغرب وانت للحين في الطريق؟ جدتك تتصل على أمك 📞', 'يا وليدي، أذن المغرب! المرقوق برد.'],
};
const END_SAY = {
  win: [
    ['qurshain', 'وقفت عند التقاطع ودقيت الجرس… هذي تربية!'],
    ['jadda', 'زمان كنا نمشي بالصحن على رجولنا… وانت بدراجة؟ دلع!'],
    ['maqult', 'ما قلت لك؟ شوي شوي توصل، والعجلة من الشيطان.'],
    ['areef', 'نصيحة محترفين: قبل المطب خفف، وبعده دعس.'],
    ['trend', 'مقطع «توصيل مرقوق بدون ما ينكب» ترند!'],
    ['wasfa', 'ركوب الدراجة يقوي الرجلين والقلب. كمل كذا!'],
    ['law', 'لو كان عندي دراجة زيك أيام زمان، كان وصلت الطايف.'],
    ['oloom', 'جدتك تمدحك قدام الجيران… أنا سمعتها.'],
  ],
  lose: [
    ['maqult', 'ما قلت لك؟ الطريق ما يبي عجلة.'],
    ['law', 'لو خففت عند المطبات بس…'],
    ['qurshain', 'صحن مرقوق كامل راح على الإسفلت… خسارة!'],
    ['wasfa', 'الخوذة أهم من المرقوق. تذكر هذا.'],
    ['jadda', 'ولا يهمك، أنا مرة رحت للجيران بصحن ورجعت بصحن ثاني.'],
    ['areef', 'المرة الجاية خل عينك على الطريق مو على الصحن.'],
    ['oloom', 'شافوك الجيران وانت تطيح… بس ما بقول لأحد. يمكن.'],
    ['trend', 'مقطع «أكبر كبّة مرقوق» جاب مليون مشاهدة 😂'],
  ],
  helmet: [['wasfa', 'طحت وراسك سليم بفضل الخوذة. شفت؟ عمتك دايم تعرف.']],
  noHelmet: [['wasfa', 'بدون خوذة؟! المرة الجاية الخوذة قبل الصحن، اتفقنا؟']],
};
const TRAITS = [
  ['careful', '🚦', 'حريص', (s) => s.home && s.crossings > 0 && s.stops === s.crossings],
  ['rushy', '😅', 'مستعجل', (s) => s.ran >= 2 || s.crashes >= 2],
  ['stunt', '🤸', 'بطل الحركات', (s) => s.jumps >= 8],
  ['helmet', '🪖', 'ملتزم', (s) => s.helmet],
  ['nice', '🔔', 'لطيف', (s) => s.kind],
  ['saver', '🪙', 'حويش', (s) => s.coins >= 8],
  ['steady', '🍲', 'إيده ثابتة', (s) => s.home && s.dish >= 90],
];

const svgImg = (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (c1, c2, k) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const a = p(c1), b = p(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };

export function startBike(root, opts) {
  const name = opts.name || 'فهد';
  const T = (s) => String(s).replace(/%n%/g, name).replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m) => m);
  const look0 = opts.look || defaultLook('m', 10);
  const meLook = { ...look0, gender: 'm', age: 10, head: 'none', beard: 0, glasses: false, acc: null, mood: 'happy' };
  const IMG = {
    me: svgImg(avatar(meLook, 120)),
    meSad: svgImg(avatar({ ...meLook, mood: 'sad' }, 120)),
    bro: svgImg(avatar({ ...defaultLook('m', 6), skin: look0.skin ?? 1, head: 'none' }, 120)),
    gp: svgImg(avatar(NARRATORS.qurshain.look, 120)),
    mom: avatar({ ...defaultLook('f', 36), skin: look0.skin ?? 1, scarf: 4 }, 54),
    granny: avatar(NARRATORS.jadda.look, 54),
  };

  root.innerHTML = `
  <div class="mg fb bk">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>🕌 <b id="mg-t">${ar(DUR)}</b></span>
      <span>🍲 <b id="bk-dish">١٠٠٪</b></span>
      <span>🪙 <b id="bk-c">٠</b></span>
      <span class="bk-prog"><i id="bk-bar"></i><em>👵</em></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <canvas id="mg-cv"></canvas>
    <div class="bk-pad left">
      <button class="mg-b bk-bell" data-k="bell">🔔<small>جرس</small></button>
      <button class="mg-b bk-brake" data-k="brake">🛑<small>بريك</small></button>
    </div>
    <div class="bk-pad right">
      <button class="mg-b bk-jump" data-k="jump">⬆️<small>نط</small></button>
      <button class="mg-b bk-go" data-k="go">🚲<small id="bk-gl">دعس</small></button>
    </div>
    <div class="mg-over" id="mg-over"></div>
  </div>`;

  const cv = root.querySelector('#mg-cv');
  const ctx = cv.getContext('2d');
  const $t = root.querySelector('#mg-t');
  const $dish = root.querySelector('#bk-dish');
  const $c = root.querySelector('#bk-c');
  const $bar = root.querySelector('#bk-bar');
  const $mod = root.querySelector('#mg-mod');
  const $over = root.querySelector('#mg-over');
  const $go = root.querySelector('[data-k=go]');
  const $gl = root.querySelector('#bk-gl');
  let W = 0, H = 0, PX = 40, dpr = 1, GY = 0;
  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    PX = Math.max(24, Math.min(W / 16, H / 7.6));
    // الشارع فوق الأزرار عشان ما تغطي المطبات
    GY = H > W ? H * 0.5 : Math.min(H * 0.62, H - 118 - PX * 0.6);
    root.querySelector('.mg').classList.toggle('port', H > W);
  }
  window.addEventListener('resize', resize);
  // لما ينلف الجوال: نعيد القياس بعد ما تخلص الشاشة لفتها عشان الرسم ما ينمط
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null; ro?.observe(cv);

  // ---------- المرحلة ----------
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__bike = () => S;
  let S;
  function buildLevel() {
    const obs = [];
    const cross = [150, 300, 400];
    const taken = (x, gap = 11) => obs.some((o) => Math.abs(o.x - x) < gap) || cross.some((c) => x > c - 16 && x < c + 6);
    const place = (type, n, extra = {}) => {
      for (let k = 0, made = 0; k < 400 && made < n; k++) {
        const x = rnd(25, LEN - 20);
        if (taken(x)) continue;
        obs.push({ type, x, done: false, ...extra }); made++;
      }
    };
    for (const x of cross) obs.push({ type: 'cross', x, stopped: false, passed: false, carT: 0, hasCar: Math.random() < 0.6 });
    place('gp', 1, { aside: false, waitT: 0 });
    place('bump', 8); place('hole', 4); place('door', 2, { open: 0 }); place('cat', 2, { y: -1.6 }); place('ball', 1, { y: -1.6 }); place('spr', 2);
    // ريالات: صفوف على الأرض، وبعضها فوق يبي نطة
    for (let k = 0; k < 14; k++) {
      const x = rnd(20, LEN - 15);
      if (cross.some((c) => Math.abs(c - x) < 8)) continue;
      const hi = Math.random() < 0.35;
      for (let i = 0; i < 3; i++) obs.push({ type: 'coin', x: x + i * 1.1, h: hi ? 1.3 + Math.sin(i / 2 * Math.PI) * 0.3 : 0.35, done: false });
    }
    return obs.sort((a, b) => a.x - b.x);
  }
  function makeHouses() {
    const hs = []; let x = -10;
    const cols = ['#f1dcc0', '#e9cfa6', '#f4e6d0', '#dcc09a', '#efd9b8', '#e6d2bb'];
    while (x < LEN * 0.6 + 40) { const w = rnd(5, 9); hs.push({ x, w, h: rnd(2.4, 4), col: pick(cols), palm: Math.random() < 0.35 }); x += w + rnd(0.2, 1.2); }
    return hs;
  }
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.7 ? pick(MODS) : null;
    S = {
      state: 'intro', t: 0, count: 0, mod, helmet: null,
      b: { x: 0, v: 0, z: 0, vz: 0, crash: 0, tilt: 0 },
      dish: 100, coins: 0, obs: buildLevel(), houses: makeHouses(),
      in: { go: false, brake: false },
      msg: null, parts: [], shake: 0, wheel: 0,
      flat: null, chain: null, modAt: rnd(90, 330), modOn: false, broT: 6,
      stats: { jumps: 0, crashes: 0, ran: 0, stops: 0, kind: false, rude: false },
    };
    $mod.textContent = '';
    showIntro();
  }
  function showIntro() {
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card">
        <div class="quote"><div class="frame sm">${IMG.mom}</div><div><b>أمك</b><p>«يا %n%، ودّ صحن المرقوق لجدتك قبل أذان المغرب… وانتبه لا ينكب!» 🍲</p></div></div>
        <p>خفف عند المطبات، و<b>وقف عند خط التقاطع</b> قبل ما تقطع، ودق الجرس للناس.</p>
        <h3>تلبس الخوذة؟</h3>
        <div class="mg-opts two"><button class="btn big green" data-mg="helmet" data-v="1">🪖 أكيد ألبسها</button><button class="btn big" data-mg="helmet" data-v="0">😎 بدونها</button></div>
        ${innerHeight > innerWidth ? '<button class="btn pill fb-rot" data-mg="land">📱↻ لف جوالك بالعرض… أحسن للعب</button>' : ''}
        <div class="mg-actions"><button class="btn pill" data-mg="exit">رجوع</button></div>
      </div>`);
  }
  function begin(helmet) {
    S.helmet = helmet;
    $over.className = 'mg-over'; $over.innerHTML = '';
    S.state = 'count'; S.count = 2.6;
    if (S.mod?.key === 'bro') { $mod.textContent = '👦 أخوك راكب ورا'; S.modOn = true; }
    if (S.mod?.key === 'dust') { $mod.textContent = '🌬️ غبار'; S.modOn = true; }
    msg(helmet ? '🪖 الخوذة على راسك… يلا!' : '😎 بدون خوذة؟ الله يستر…', 2.4);
  }

  // ---------- الإدخال ----------
  const keys = {};
  const onKey = (e, v) => {
    const k = e.key.toLowerCase();
    if (keys[k] === v) return;
    keys[k] = v;
    if (k === 'arrowright' || k === 'd') press('go', v);
    if (k === 'arrowleft' || k === 'a') press('brake', v);
    if (v && (k === ' ' || k === 'arrowup' || k === 'w')) press('jump', true);
    if (v && k === 'b') press('bell', true);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  };
  const kd = (e) => onKey(e, true);
  const ku = (e) => onKey(e, false);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  for (const el of root.querySelectorAll('[data-k]')) {
    const k = el.dataset.k;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* */ } el.classList.add('press'); press(k, true); });
    const up = () => { el.classList.remove('press'); press(k, false); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  root.addEventListener('contextmenu', (e) => e.preventDefault());
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-mg]'); if (b && !b.disabled) act(b.dataset.mg, b); });

  async function land() {
    try { await document.documentElement.requestFullscreen?.(); await screen.orientation?.lock?.('landscape'); } catch { /* ما يدعمها */ }
    setTimeout(resize, 300);
  }
  function act(a, el) {
    if (a === 'exit') { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); return stop(true); }
    if (a === 'again') return reset();
    if (a === 'land') return land();
    if (a === 'helmet' && S.state === 'intro') return begin(el.dataset.v === '1');
  }
  function press(k, down) {
    if (k === 'go') S.in.go = down;
    if (k === 'brake') S.in.brake = down;
    if (!down || S.state !== 'play') return;
    const b = S.b;
    if (k === 'go') {
      if (S.flat) { S.flat.got++; puff(b.x + 0.5, 1.6, '🎈'); if (S.flat.got >= S.flat.need) { S.flat = null; msg('🛞 تمام! الكفر انتفخ.', 1.8); } }
      if (S.chain) {
        const n = S.chain.p;
        if (n > 0.38 && n < 0.62) { S.chain.hits++; puff(b.x, 1.6, '✔️'); if (S.chain.hits >= 2) { S.chain = null; msg('⛓️ ركب الجنزير! يلا.', 1.8); } }
        else puff(b.x, 1.6, '❌');
      }
    }
    if (k === 'jump' && b.z === 0 && b.crash <= 0) { b.vz = S.mod?.key === 'bro' ? 5.6 : 6.4; S.stats.jumps++; }
    if (k === 'bell') {
      puff(b.x + 0.6, 2.4, '🔔');
      const gp = S.obs.find((o) => o.type === 'gp' && !o.aside && o.x - b.x > 0 && o.x - b.x < 10);
      if (gp) { gp.aside = true; S.stats.kind = true; say(gp, pick(SAY.grandpaOk)); }
    }
  }

  // ---------- مساعدات ----------
  const puff = (x, h, e) => S.parts.push({ x, h, e, t: 1 });
  const msg = (txt, t = 2.2) => { S.msg = { txt: T(txt), t }; };
  const say = (o, txt) => { o.say = T(txt); o.sayT = 2; };
  const spill = (n) => { const k = S.mod?.key === 'bro' ? 1.25 : 1; S.dish = Math.max(0, S.dish - n * k); };
  function crash(why) {
    const b = S.b;
    if (b.crash > 0) return;
    b.crash = S.helmet ? 1.1 : 1.9; b.v = 0; S.stats.crashes++;
    spill(15); S.shake = 0.35;
    msg(why || pick(SAY.crash), 1.6);
    if (navigator.vibrate) navigator.vibrate(120);
  }

  // ---------- التحديث ----------
  function update(dt) {
    if (S.msg) { S.msg.t -= dt; if (S.msg.t <= 0) S.msg = null; }
    for (const q of S.parts) q.t -= dt;
    S.parts = S.parts.filter((q) => q.t > 0);
    if (S.shake > 0) S.shake -= dt;
    if (S.state === 'count') { S.count -= dt; if (S.count <= 0) S.state = 'play'; return; }
    if (S.state !== 'play') return;
    S.t += dt;
    if (S.t >= DUR) return finish('late');
    const b = S.b, bro = S.mod?.key === 'bro';

    // المفاجأة في نص الطريق
    if (S.mod && !S.modOn && b.x >= S.modAt) {
      S.modOn = true;
      if (S.mod.key === 'flat') { S.flat = { need: 12, got: 0 }; msg('🛞 بنشر! اضغط «نفخ» بسرعة!', 2.6); $mod.textContent = '🛞 بنشر'; }
      if (S.mod.key === 'chain') { S.chain = { p: 0, dir: 1, hits: 0 }; msg('⛓️ الجنزير طاح! اضغط لما المؤشر يصير بالأخضر', 2.8); $mod.textContent = '⛓️ الجنزير'; }
    }
    if (S.chain) { S.chain.p += S.chain.dir * dt * 1.3; if (S.chain.p > 1) { S.chain.p = 1; S.chain.dir = -1; } if (S.chain.p < 0) { S.chain.p = 0; S.chain.dir = 1; } }

    // السرعة
    const vmax = S.flat ? 2.4 : bro ? 7.6 : 9;
    if (b.crash > 0) { b.crash -= dt; b.v = 0; }
    else {
      if (S.chain) b.v = Math.max(0, b.v - 2.2 * dt);
      else if (S.in.go) b.v = Math.min(vmax, b.v + (bro ? 4.6 : 6) * dt);
      else b.v = Math.max(0, b.v - 1.4 * dt);
      if (S.flat && !S.in.go) b.v = Math.max(b.v, 1.2);
      if (S.in.brake) b.v = Math.max(0, b.v - 14 * dt);
      if (b.v > vmax) b.v = Math.max(vmax, b.v - 6 * dt);
    }
    // النطة
    if (b.z > 0 || b.vz > 0) {
      b.z += b.vz * dt; b.vz -= 17 * dt;
      if (b.z <= 0) { b.z = 0; b.vz = 0; const hard = 0.4 + Math.max(0, b.v - 7) * 0.6; spill(hard); if (hard > 1.2) puff(b.x, 1.2, '💦'); }
    }
    const prevX = b.x;
    b.x += b.v * dt;
    S.wheel += b.v * dt * 2.2;
    if (bro) { S.broT -= dt; if (S.broT <= 0) { S.broT = rnd(7, 11); msg('👦 ' + pick(SAY.bro), 1.8); } }

    const front = b.x + 0.8;
    for (const o of S.obs) {
      if (o.sayT > 0) o.sayT -= dt;
      const dx = o.x - front;
      if (dx > 18 || dx < -12) continue;
      switch (o.type) {
        case 'coin':
          if (!o.done && Math.abs(o.x - b.x) < 0.7 && Math.abs(o.h - (b.z + 0.55)) < 0.7) { o.done = true; S.coins++; puff(o.x, o.h + 0.5, '+١'); }
          break;
        case 'bump':
          if (!o.done && dx < 0.2 && dx > -0.9 && b.z < 0.25) {
            o.done = true;
            if (b.v > 4) { spill(3 + (b.v - 4) * 3.2); b.v *= 0.55; S.shake = 0.2; msg(pick(SAY.bump), 1.2); } else spill(1);
          }
          if (dx < -0.9) o.done = true;
          break;
        case 'hole':
          if (!o.done && dx < 0.3 && dx > -1.1 && b.z < 0.2) { o.done = true; spill(6 + b.v * 2.2); b.v *= 0.3; b.crash = Math.max(b.crash, 0.4); S.shake = 0.25; msg(pick(SAY.hole), 1.2); }
          if (dx < -1.1) o.done = true;
          break;
        case 'spr':
          if (!o.done && dx < 0.5 && dx > -1.5) { o.done = true; b.v *= 0.9; msg(pick(SAY.splash), 1.2); puff(b.x, 2, '💦'); }
          break;
        case 'cat': case 'ball':
          // تقطع الشارع من الرصيف البعيد للقريب
          if (dx < 9 && o.y < 2) o.y += dt * (o.type === 'cat' ? 1.7 : 1.3);
          if (!o.done && Math.abs(dx + 0.4) < 0.75 && Math.abs(o.y) < 0.55 && b.z < 0.45) { o.done = true; crash(o.type === 'cat' ? '🐈 القطوة نطت… وانت طحت!' : '⚽ الكورة دخلت بين العجلات!'); }
          break;
        case 'door':
          if (dx < 5.5 && o.open === 0) { o.open = 2.2; puff(o.x, 2.2, '❗'); msg(pick(SAY.door), 1); }
          if (o.open > 0) o.open = Math.max(0.0001, o.open - dt);
          if (!o.done && o.open > 0.01 && Math.abs(dx) < 0.5) { o.done = true; crash('🚙 باب السيارة انفتح فجأة!'); }
          break;
        case 'gp':
          if (!o.aside) o.x += 0.5 * dt;
          else if (o.side < 1) o.side = Math.min(1, (o.side || 0) + dt * 1.5);
          if (!o.aside && dx < 0.6 && dx > -1) {
            if (b.v > 1.6) { b.v = 0; spill(10); S.stats.rude = true; S.shake = 0.2; say(o, pick(SAY.grandpaBad)); }
            else say(o, pick(SAY.grandpaSlow));
            o.aside = true; b.x = Math.min(b.x, o.x - 1.4); b.v = 0;
          }
          break;
        case 'cross': {
          const lineD = o.x - front;
          if (!o.passed) {
            if (!o.stopped && lineD > -0.2 && lineD < 5 && b.v < 0.45) {
              o.stopped = true;
              if (o.hasCar) { o.carT = 1.8; msg(pick(SAY.wait), 1.8); } else msg(pick(SAY.safe), 1.6);
            }
            if (o.carT > 0) { o.carT -= dt; if (o.carT <= 0) msg(pick(SAY.safe), 1.5); }
            if (lineD < -0.2) {
              o.passed = true;
              if (o.stopped && o.carT <= 0) S.stats.stops++;
              else { S.stats.ran++; spill(6); S.shake = 0.3; msg(pick(SAY.honk), 2.2); o.honk = 1.2; if (navigator.vibrate) navigator.vibrate([80, 40, 80]); }
            }
          }
          if (o.honk > 0) o.honk -= dt;
          break;
        }
      }
    }
    if (prevX < LEN && b.x >= LEN) return finish('home');
    // الواجهة
    $t.textContent = ar(Math.max(0, Math.ceil(DUR - S.t)));
    $dish.textContent = ar(Math.round(S.dish)) + '٪';
    $dish.parentElement.classList.toggle('neg', S.dish < 40);
    $c.textContent = ar(S.coins);
    $bar.style.width = `${clamp(b.x / LEN, 0, 1) * 100}%`;
    $gl.textContent = S.flat ? `نفخ ${ar(S.flat.got)}/${ar(S.flat.need)}` : S.chain ? 'ركّب' : 'دعس';
    $go.firstChild.textContent = S.flat ? '🎈' : S.chain ? '⛓️' : '🚲';
  }

  // ---------- الرسم ----------
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = S.t / DUR;
    // السما تغرب مع الوقت
    const sky = c.createLinearGradient(0, 0, 0, GY);
    sky.addColorStop(0, mix('#9fd3ee', '#f08a5d', k)); sky.addColorStop(1, mix('#e8f4fa', '#fbd38d', k));
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const b = S.b;
    const bx = W * 0.24;
    const sx = (x) => bx + (x - b.x) * PX;
    const sh = S.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    c.save(); c.translate(sh, 0);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    // الشمس
    c.font = `${PX * 1.4}px sans-serif`; c.fillText('☀️', W * 0.82, lerp(H * 0.14, GY - PX * 1.2, k));
    // المنارة عند بيت جدتك
    const mx = bx + (LEN + 6 - b.x) * PX * 0.5;
    if (mx < W + 80) { c.font = `${PX * 2.4}px sans-serif`; c.fillText('🕌', mx, GY - PX * 3.4); }
    // البيوت (تتحرك أبطأ)
    const top = GY - PX * 1.25;
    for (const h of S.houses) {
      const x0 = bx + (h.x - b.x * 0.5) * PX, w = h.w * PX, hh = h.h * PX;
      if (x0 > W || x0 + w < 0) continue;
      c.fillStyle = h.col; c.fillRect(x0, top - hh, w, hh);
      c.strokeStyle = 'rgba(58,42,32,.35)'; c.lineWidth = 2; c.strokeRect(x0, top - hh, w, hh);
      c.fillStyle = '#9ccbe0';
      for (let i = 0.7; i < h.w - 0.6; i += 1.6) c.fillRect(x0 + i * PX, top - hh + PX * 0.45, PX * 0.6, PX * 0.55);
      c.fillStyle = '#a7846b'; c.fillRect(x0 + w * 0.45, top - PX * 0.95, PX * 0.6, PX * 0.95);
      if (h.palm) { c.font = `${PX * 1.6}px sans-serif`; c.fillText('🌴', x0 + w + PX * 0.2, top - PX * 0.8); }
    }
    // الرصيف والشارع
    c.fillStyle = '#d9cbb3'; c.fillRect(0, top, W, PX * 0.45);
    c.fillStyle = '#8f8a82'; c.fillRect(0, top + PX * 0.45, W, H - top);
    c.fillStyle = '#7c776f'; c.fillRect(0, top + PX * 0.45, W, 4);
    c.fillStyle = 'rgba(255,255,255,.7)';
    for (let x = Math.floor(b.x / 3) * 3 - 6; x < b.x + 20; x += 3) c.fillRect(sx(x), GY + PX * 0.55, PX * 1.4, 4);
    c.fillStyle = '#d9cbb3'; c.fillRect(0, GY + PX * 1.05, W, H);
    // بيت جدتك
    const hx = sx(LEN + 1.5);
    if (hx < W + 200) {
      c.fillStyle = '#f6d6de'; c.fillRect(hx - PX * 0.5, top - PX * 3.2, PX * 5, PX * 3.2); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(hx - PX * 0.5, top - PX * 3.2, PX * 5, PX * 3.2);
      c.fillStyle = '#8a5a3c'; c.fillRect(hx + PX * 0.3, top - PX * 1.7, PX * 1.1, PX * 1.7);
      c.font = `${PX * 0.9}px sans-serif`; c.fillText('👵', hx + PX * 2.6, top - PX * 2.1);
      c.font = `700 ${PX * 0.38}px Marhey, sans-serif`; c.fillStyle = INK; c.fillText('بيت جدتي', hx + PX * 2, top - PX * 2.9);
    }
    // الأشياء على الطريق
    for (const o of S.obs) {
      const x = sx(o.x);
      if (x < -80 || x > W + 80) continue;
      switch (o.type) {
        case 'coin': if (!o.done) { const y = GY - o.h * PX; c.fillStyle = '#f3d14b'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y, PX * 0.22, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.font = `700 ${PX * 0.24}px Tajawal, sans-serif`; c.fillText('ر', x, y + 1); } break;
        case 'bump': c.fillStyle = '#e9c24a'; c.beginPath(); c.ellipse(x, GY + PX * 0.48, PX * 0.55, PX * 0.24, 0, Math.PI, 0); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = INK; for (let i = -1; i <= 1; i++) c.fillRect(x + i * PX * 0.25 - 2, GY + PX * 0.33, 4, PX * 0.12); break;
        case 'hole': c.fillStyle = '#3c3833'; c.beginPath(); c.ellipse(x, GY + PX * 0.5, PX * 0.7, PX * 0.14, 0, 0, 7); c.fill(); break;
        case 'spr': c.font = `${PX * 0.8}px sans-serif`; c.fillText('💦', x, GY - PX * 0.2 + Math.sin(now / 120) * 3); c.fillText('🌿', x, top - PX * 0.1); break;
        case 'cat': case 'ball': { const y = GY + PX * 0.2 + o.y * PX * 0.55; c.save(); c.translate(x, y); if (o.type === 'cat') c.scale(-1, 1); c.font = `${PX * (o.type === 'cat' ? 0.8 : 0.6)}px sans-serif`; c.fillText(o.type === 'cat' ? '🐈' : '⚽', 0, 0); c.restore(); break; }
        case 'door': {
          c.font = `${PX * 2}px sans-serif`; c.fillText('🚙', x + PX * 0.9, GY - PX * 0.05);
          if (o.open > 0.01) { c.fillStyle = '#5b8fd6'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(x - PX * 0.15, GY - PX * 1.1, PX * 0.3, PX * 1.2); c.strokeRect(x - PX * 0.15, GY - PX * 1.1, PX * 0.3, PX * 1.2); }
          break;
        }
        case 'gp': {
          const y = GY - (o.side || 0) * PX * 0.9, s = PX * 1.7;
          c.drawImage(IMG.gp, x - s / 2, y - s * 1.05, s, s * 140 / 120);
          if (o.sayT > 0 && o.say) bubble(c, x, y - s * 1.1, o.say);
          break;
        }
        case 'cross': {
          // الشارع اللي يقطع: فراغ بين البيوت
          c.fillStyle = '#8f8a82'; c.beginPath(); c.moveTo(x + PX * 0.6, top + PX * 0.45); c.lineTo(x + PX * 1.6, top - PX * 2.4); c.lineTo(x + PX * 3, top - PX * 2.4); c.lineTo(x + PX * 4.2, top + PX * 0.45); c.fill();
          if (!o.passed) { c.fillStyle = o.stopped ? 'rgba(140,196,90,.45)' : 'rgba(243,198,35,.4)'; c.fillRect(x - PX * 5.8, GY - PX * 0.1, PX * 5.8, PX * 0.75); }
          c.fillStyle = '#fff'; c.fillRect(x - 3, top + PX * 0.5, 6, GY + PX * 0.55 - top);
          c.font = `${PX * 0.85}px sans-serif`; c.fillText('🛑', x - PX * 0.5, top - PX * 0.6);
          c.font = `700 ${PX * 0.32}px Marhey, sans-serif`; c.fillStyle = INK; c.fillText('قف', x - PX * 0.5, top - PX * 1.2);
          if (o.carT > 0 || o.honk > 0) { const p = o.carT > 0 ? 1 - o.carT / 1.8 : 0.5; c.save(); c.translate(x + PX * lerp(1.7, 3.6, p), lerp(top - PX * 2.2, GY + PX * 0.2, p)); c.scale(1 + p, 1 + p); c.font = `${PX * 0.9}px sans-serif`; c.fillText('🚗', 0, 0); c.restore(); }
          if (o.honk > 0) { c.font = `${PX * 0.9}px sans-serif`; c.fillText('📯', x + PX * 2.6, top - PX * 1.6); }
          break;
        }
      }
    }
    drawBike(c, bx, now);
    for (const q of S.parts) { c.globalAlpha = Math.min(1, q.t * 2); c.font = `700 ${PX * 0.5}px Marhey, sans-serif`; c.fillStyle = '#2e6b12'; c.fillText(q.e, sx(q.x), GY - q.h * PX - (1 - q.t) * PX * 0.8); c.globalAlpha = 1; }
    c.restore();
    // غبار
    if (S.mod?.key === 'dust' && S.state !== 'intro') {
      const g = c.createLinearGradient(bx + PX * 2, 0, bx + PX * 7, 0);
      g.addColorStop(0, 'rgba(214,180,120,0)'); g.addColorStop(1, 'rgba(214,180,120,.93)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    // مؤشر الجنزير
    if (S.chain) {
      const w = Math.min(260, W * 0.4), x0 = (W - w) / 2, y0 = H * 0.3;
      rr(c, x0, y0, w, 22, 11, '#fff');
      c.fillStyle = '#8cc45a'; c.fillRect(x0 + w * 0.38, y0 + 3, w * 0.24, 16);
      c.fillStyle = INK; c.fillRect(x0 + w * S.chain.p - 3, y0 - 6, 6, 34);
      c.font = `700 15px Marhey, sans-serif`; c.textAlign = 'center'; c.fillText(`⛓️ اضغط «ركّب» بالأخضر (${ar(S.chain.hits)}/٢)`, W / 2, y0 + 44);
    }
    if (S.flat) {
      c.font = `700 17px Marhey, sans-serif`; c.fillStyle = INK; c.textAlign = 'center';
      c.fillText(`🛞 اضغط «نفخ» بسرعة! ${ar(S.flat.got)}/${ar(S.flat.need)}`, W / 2, H * 0.32);
    }
    if (S.msg) {
      c.font = `700 16px Marhey, Tajawal, sans-serif`;
      const w = Math.min(W - 16, c.measureText(S.msg.txt).width + 24);
      rr(c, (W - w) / 2, 8, w, 40, 14, '#fff7e0');
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.msg.txt, W / 2, 29, W - 30);
    }
    if (S.state === 'count') {
      c.fillStyle = 'rgba(251,243,230,.5)'; c.fillRect(0, 0, W, H);
      c.fillStyle = INK; c.textAlign = 'center';
      c.font = `700 ${Math.min(H * 0.3, 120)}px Marhey, sans-serif`; c.fillText(S.count > 0.3 ? ar(Math.ceil(S.count - 0.3)) : '🚲', W / 2, H * 0.4);
      c.font = `700 17px Marhey, sans-serif`; c.fillText('اضغط «دعس» مطوّل عشان تمشي، و«بريك» عشان توقف', W / 2, H * 0.4 + Math.min(H * 0.2, 80));
    }
  }
  function drawBike(c, x, now) {
    const b = S.b, r = PX * 0.48;
    const y = GY - b.z * PX;
    c.save(); c.translate(x, y);
    if (b.crash > 0) c.rotate(-0.5 + Math.sin(now / 60) * 0.05);
    else if (b.z > 0) c.rotate(-0.12);
    // الظل
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, b.z * PX + r * 0.95, PX * 1.2, PX * 0.12, 0, 0, 7); c.fill();
    const wl = -PX * 0.8, wr = PX * 0.8;
    for (const wx of [wl, wr]) {
      c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(wx, 0, r, 0, 7); c.stroke();
      c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const a = S.wheel + i * Math.PI / 4; c.beginPath(); c.moveTo(wx + Math.cos(a) * r, Math.sin(a) * r); c.lineTo(wx - Math.cos(a) * r, -Math.sin(a) * r); c.stroke(); }
      if (S.flat && wx === wr) { c.fillStyle = '#8f8a82'; c.fillRect(wx - r, r * 0.55, r * 2, r * 0.5); }
    }
    // الإطار
    c.strokeStyle = '#d9473b'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(wl, 0); c.lineTo(-PX * 0.1, -PX * 0.6); c.lineTo(wr * 0.75, -PX * 0.62); c.lineTo(wr, 0); c.moveTo(-PX * 0.1, -PX * 0.6); c.lineTo(0, 0); c.lineTo(wl, 0); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(wr * 0.75, -PX * 0.62); c.lineTo(wr * 0.7, -PX * 1.05); c.lineTo(wr * 0.95, -PX * 1.08); c.stroke();
    // الصحن ورا
    c.font = `${PX * 0.55}px sans-serif`; c.fillText(S.dish > 0 ? '🍲' : '🥣', wl + PX * 0.1, -PX * 0.85);
    // أخوك
    if (S.mod?.key === 'bro') { const s = PX * 1.05; c.drawImage(IMG.bro, wl - s * 0.55, -PX * 0.95 - s, s, s * 140 / 120); }
    // الولد
    const s = PX * 1.45;
    c.drawImage(b.crash > 0 ? IMG.meSad : IMG.me, -s * 0.55, -PX * 0.55 - s, s, s * 140 / 120);
    if (S.helmet) { c.fillStyle = '#4aa3df'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(-s * 0.05, -PX * 0.55 - s * 0.8, s * 0.33, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
    if (b.crash > 0) { c.font = `${PX * 0.5}px sans-serif`; c.fillText('💫', 0, -PX * 0.55 - s * 1.05); }
    c.restore();
  }
  function bubble(c, x, y, txt) {
    c.font = `700 ${Math.max(13, PX * 0.34)}px Marhey, Tajawal, sans-serif`;
    const w = c.measureText(txt).width + 18, h = Math.max(13, PX * 0.34) + 14;
    const bx = clamp(x, w / 2 + 4, W - w / 2 - 4);
    rr(c, bx - w / 2, y - h, w, h, 10, '#fff', true);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, bx, y - h / 2 + 1);
  }
  function rr(c, x, y, w, h, r, fillc, stroke = true) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = fillc; c.fill(); if (stroke) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
  }

  // ---------- النهاية ----------
  function finish(kind) {
    if (S.state === 'done') return;
    S.state = 'done';
    S.in.go = S.in.brake = false;
    const home = kind === 'home';
    const dish = Math.round(S.dish);
    const left = home ? Math.max(0, Math.floor(DUR - S.t)) : 0;
    const crossings = S.obs.filter((o) => o.type === 'cross' && o.passed).length;
    const st = { ...S.stats, home, dish, coins: S.coins, helmet: S.helmet, crossings };
    const score = Math.max(0, (home ? dish * 5 + left * 5 + 100 : Math.round(S.b.x / LEN * 150)) + S.coins * 20 + S.stats.stops * 60 - S.stats.ran * 50 + (S.stats.kind ? 40 : 0) + (S.helmet ? 40 : 0) - (S.stats.rude ? 30 : 0));
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.bike = sv.bike || { plays: 0, best: 0 };
    sv.bike.plays++;
    const best = score > sv.bike.best; if (best) sv.bike.best = score;
    for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    const win = home && dish >= 50;
    const gl = !home ? pick(GRANNY.late) : dish >= 80 ? pick(GRANNY.full) : dish >= 40 ? pick(GRANNY.half) : pick(GRANNY.empty);
    let pool = END_SAY[win ? 'win' : 'lose'];
    if (S.stats.crashes && Math.random() < 0.5) pool = S.helmet ? END_SAY.helmet : END_SAY.noHelmet;
    const [nk, line] = pick(pool);
    const n = NARRATORS[nk];
    const title = !home ? '🕌 أذّن المغرب!' : win ? '🎉 وصلت لجدتك!' : '🍲 وصلت… بس الصحن!';
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card ${win ? 'win' : 'lose'}">
        <h2>${title}</h2>
        <div class="quote"><div class="frame sm">${IMG.granny}</div><div><b>جدتك</b><p>«${gl}»</p></div></div>
        <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <div class="mg-stats">
          <span>🍲 الصحن ${ar(dish)}٪</span><span>🕌 باقي ${ar(left)} ث</span><span>🚦 وقفت ${ar(S.stats.stops)} من ${ar(crossings)}</span><span>🪙 ${ar(S.coins)}</span><span>💫 طحت ${ar(S.stats.crashes)}</span><span>${S.helmet ? '🪖 بالخوذة' : '😎 بدون خوذة'}</span>
        </div>
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي… العب مرة ثانية</span>'}</div>
        <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
        <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مشوار ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
      </div>`);
  }

  // ---------- الحلقة ----------
  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    update(dt);
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) {
    alive = false; cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize); ro?.disconnect();
    window.removeEventListener('keydown', kd);
    window.removeEventListener('keyup', ku);
    if (exit) opts.onExit?.();
  }
  reset();
  requestAnimationFrame(() => { resize(); raf = requestAnimationFrame(loop); });
  return { stop, debug: () => S };
}
