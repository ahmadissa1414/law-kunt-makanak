// فصل الطفولة، اللعبة السادسة (للاثنين): «السوق مع أمك».
// سوق شعبي زحمة يوم الخميس: [تمشي|تمشين] ورا أمك بين الناس، و[تساعدها|تساعدينها] في ٤ محطات، و[تقاوم|تقاومين] الإغراءات… ولا [تضيع|تضيعين]!
// لو [ضعت|ضعتي]: الصح [توقف|توقفين] مكانك أو [تروح|تروحين] لصاحب محل أو رجّال أمن.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const DUR = 150;
const COLS = 9;
const LEN = 66;
const INK = '#3a2a20';
const WALK0 = 1.8, WALK1 = 7.2; // حدود الممشى

const svgImg = (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// محلات عادية للزينة: إيموجي، اسم، لون المظلة
const SHOPS = [['🧣', 'أقمشة', '#c2667a'], ['🌶️', 'بهارات', '#d9853b'], ['🌴', 'تمور', '#8a6a3b'], ['🪔', 'بخور وعود', '#7d5a9e'], ['🧺', 'سلال', '#b9925a'],
  ['🍯', 'عسل', '#e0a83a'], ['👡', 'نعالات', '#5d8aa8'], ['🫖', 'دلال', '#4f8a6b'], ['🧴', 'عطور', '#3fb0b0'], ['🥜', 'مكسرات', '#a0703f']];
// الإغراءات
const TEMPTS = [['🎈', 'بالونات', '#e2574c', 'بالونة'], ['🧸', 'ألعاب', '#f0a742', 'دبدوب'], ['🍦', 'آيسكريم', '#9ccbe8', 'آيسكريم'], ['🥣', 'بليلة', '#d4a83a', 'صحن بليلة'], ['🍭', 'حلاوة', '#e79bb0', 'مصاصة'], ['🪁', 'طيارات ورق', '#8cc45a', 'طيارة ورق']];
const times = (n) => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : `${ar(n)} ${n <= 10 ? 'مرات' : 'مرة'}`);
const STATIONS = ['veg', 'haggle', 'bags', 'change'];
const ST_INFO = { veg: ['🍅', 'الخضار', '#6aa84f'], haggle: ['💬', 'المفاصلة', '#c2667a'], bags: ['🛍️', 'الأكياس', '#5d8aa8'], change: ['🧮', 'الحساب', '#d9853b'] };

const MODS = [
  { key: 'aunt', icon: '👋', name: 'خالتك في السوق!', desc: 'أمك بتوقف تسولف… لا [تبعد|تبعدين].' },
  { key: 'bro', icon: '👶', name: 'أخوك الصغير معك', desc: 'ماسك يدك… لا [تسرع|تسرعين] ويفلت ويبكي.' },
  { key: 'rain', icon: '🌧️', name: 'مطر خفيف', desc: 'الأرض فيها موية… [انتبه|انتبهي] تتزحلق.' },
  { key: 'phone', icon: '📱', name: 'أمك نست جوالها!', desc: 'بترسلك ترجع له عند المحل.' },
];

const MOM_SAY = {
  come: ['[تعال|تعالي] هنا يا %n%!', 'لا [تبعد|تبعدين] عني!', 'يلا يا %n%، [امسك|امسكي] عباتي!', 'وينك؟! [تعال|تعالي] جنبي!'],
  wait: ['يلا [تعال|تعالي]، [ساعدني|ساعديني] هنا.', 'وصلنا، [تعال|تعالي] يا شاطر[|ة].'],
  look: ['لا [تطالع|تطالعين] كثير، [تعال|تعالي]!', 'بعدين بعدين، يلا!', 'كل شي [تبيه|تبينه]؟! يلا!'],
  bump: ['[انتبه|انتبهي] للناس!', 'بشويش يا %n%!'],
};
const SELLER = {
  hagglePrice: ['هذا آخر سعر يا أختي!', 'والله ما تجيني رأس مال!', 'عشانك بس، وعشان الولد الحلو.', 'يا أختي هذي بضاعة أصلية!'],
  haggleNo: ['لا والله ما تجي 😅', 'هههه، [شاطر|شاطرة] بس لا.', 'لو أنزل أكثر أخسر!'],
  haggleRich: ['أوه! ما دام عندكم فلوس كثير… السعر زاد 😏', 'خلاص، السعر الأصلي يرجع!'],
};

const END_SAY = {
  win: [
    ['qurshain', 'المفاصلة فن! وفرتوا ولا لا؟ الحمدلله.'],
    ['maqult', 'ما قلت لك؟ اللي يمسك عباية أمه ما يضيع.'],
    ['jadda', 'زمان كان السوق كله ثلاث دكاكين… وكنا نضيع برضو!'],
    ['wasfa', 'الطماطم الطازجة تعرفها من لمعتها وريحتها. [تعلمت|تعلمتي]؟'],
    ['areef', 'سر المفاصلة: [ابتسم|ابتسمي] و[اسكت|اسكتي]… البياع ينزل لحاله.'],
    ['oloom', 'شفتك في السوق تساعد أمك… أنا ما أفوّت شي.'],
    ['trend', '«يوم في السوق الشعبي» ⭐ فلوق ولا أحلى!'],
    ['law', 'لو كنت أساعد أمي كذا وأنا صغير… كان ورثت البيت.'],
  ],
  lose: [
    ['maqult', 'ما قلت لك؟ البالونات ما تمشي… أمك تمشي.'],
    ['law', 'لو [مسكت|مسكتي] يد أمك بس… يلا.'],
    ['jadda', 'السوق ما يطير، المرة الجاية [تمشي|تمشين] جنبها.'],
    ['qurshain', 'ضيّعتوا الوقت، والوقت فلوس!'],
    ['oloom', 'سمعت الميكروفون ينادي باسمك… الحارة كلها سمعت.'],
    ['trend', 'نداء الضايعين في السوق؟ هذا ترند بحد ذاته 😂'],
    ['areef', 'حيلة: [حط|حطي] عينك على لون عباية أمك. ما تضيع أبد.'],
    ['wasfa', 'تعبت أمك اليوم… [سوّ|سوّي] لها شاهي لما ترجعون.'],
  ],
};

const TRAITS = [
  ['notlost', '🧭', 'ما [يضيع|تضيع]', (s) => s.lost === 0 && s.stations >= 3],
  ['smartlost', '🦉', 'ذكي[|ة] إذا [ضاع|ضاعت]', (s) => s.lostSmart > 0],
  ['haggler', '💬', 'شاطر[|ة] مفاصلة', (s) => s.hagGood >= 2 && !s.hagRich],
  ['content', '😌', '[قنوع|قنوعة]', (s) => s.reward && s.reward !== 'toy' && s.looked < 3],
  ['demanding', '🤩', '[يطالب|تطالب]', (s) => s.looked >= 6 || s.reward === 'toy'],
  ['helper', '💪', '[يساعد|تساعد]', (s) => s.stationsOk >= 3],
  ['fresh', '🍅', '[يعرف|تعرف] الطازج', (s) => s.vegOk],
];

export function startMarket(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);

  const kidLook = { ...(opts.look || defaultLook(g, 8)), gender: g, age: 8, mood: 'happy', glasses: false, acc: null, beard: 0 };
  if (g === 'm') kidLook.head = 'none';
  const imgKid = svgImg(avatar(kidLook, 120));
  const imgKidSad = svgImg(avatar({ ...kidLook, mood: 'sad' }, 120));
  const momLook = { ...defaultLook('f', 36), skin: kidLook.skin ?? 1, scarf: 0 };
  const imgMom = svgImg(avatar(momLook, 120));
  const imgAunt = svgImg(avatar({ ...defaultLook('f', 40), skin: kidLook.skin ?? 1, scarf: 5 }, 120));
  const imgBro = svgImg(avatar({ ...defaultLook('m', 4), skin: kidLook.skin ?? 1, head: 'none', hair: 0 }, 120));
  const crowdImgs = [
    svgImg(avatar({ ...defaultLook('m', 40), skin: 2, head: 'shemagh' }, 120)),
    svgImg(avatar({ ...defaultLook('m', 60), skin: 1, head: 'ghutra', beard: 2 }, 120)),
    svgImg(avatar({ ...defaultLook('f', 35), skin: 0, scarf: 1 }, 120)),
    svgImg(avatar({ ...defaultLook('f', 50), skin: 2, scarf: 0 }, 120)),
    svgImg(avatar({ ...defaultLook('m', 25), skin: 3, head: 'taqiya', beard: 1 }, 120)),
    svgImg(avatar({ ...defaultLook('f', 28), skin: 1, scarf: 3 }, 120)),
    svgImg(avatar({ ...defaultLook('m', 12), skin: 1, head: 'none', hair: 1 }, 120)),
  ];
  const sellerSvg = avatar({ ...defaultLook('m', 50), skin: 2, head: 'shemagh', beard: 2 }, 54);
  const momSvg = avatar(momLook, 54);
  const guardSvg = avatar({ ...defaultLook('m', 35), skin: 1, head: 'none', beard: 1 }, 54);

  root.innerHTML = gx(`
  <div class="mg market">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="mg-t">${ar(DUR)}</b></span>
      <span class="mk-near">👩 <i><b id="mk-near"></b></i></span>
      <span>🛍️ <b id="mk-bags">٠</b></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <canvas id="mg-cv"></canvas>
    <div class="mg-btns"><p class="mg-help">[اسحب|اسحبي] إصبعك عشان [تمشي|تمشين]، و[خلك|خلكي] قريب[|ة] من أمك 👩</p></div>
    <div class="mg-over" id="mg-over"></div>
  </div>`, g);

  const cv = root.querySelector('#mg-cv');
  const ctx = cv.getContext('2d');
  const $t = root.querySelector('#mg-t');
  const $near = root.querySelector('#mk-near');
  const $bags = root.querySelector('#mk-bags');
  const $mod = root.querySelector('#mg-mod');
  const $over = root.querySelector('#mg-over');
  let W = 0, H = 0, ts = 40, dpr = 1;
  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ts = Math.min(W / COLS, 62);
  }
  window.addEventListener('resize', resize);
  // لما ينلف الجوال: نعيد القياس بعد ما تخلص الشاشة لفتها عشان الرسم ما ينمط
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null; ro?.observe(cv);

  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__mkt = () => S;
  let S;

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.65 ? pick(MODS) : null;
    // المحطات على طول السوق
    const order = shuffle(STATIONS);
    const stY = [LEN - 12, LEN - 26, LEN - 40, LEN - 54];
    const stations = order.map((k, i) => ({ k, y: stY[i], side: i % 2 ? 1 : -1, done: false, ok: false }));
    // المحلات على الجنبين
    const stalls = [];
    const shopPool = shuffle(SHOPS);
    const tPool = shuffle(TEMPTS);
    let si = 0, ti = 0;
    for (let y = 6; y < LEN - 3; y += 3.2) {
      for (const side of [-1, 1]) {
        if (stations.some((s) => s.side === side && Math.abs(s.y - y) < 2.9)) continue;
        if (Math.random() < 0.3 && ti < 9) { const t = tPool[ti++ % tPool.length]; stalls.push({ y, side, e: t[0], n: t[1], col: t[2], one: t[3], tempt: true, look: 0 }); }
        else { const s = shopPool[si++ % shopPool.length]; stalls.push({ y, side, e: s[0], n: s[1], col: s[2] }); }
      }
    }
    for (const st of stations) stalls.push({ y: st.y, side: st.side, st });
    const crowd = [];
    const nCrowd = mod?.key === 'rain' ? 11 : 17;
    for (let i = 0; i < nCrowd; i++) crowd.push(newWalker(LEN - 4 - Math.random() * 30));
    const puddles = [];
    if (mod?.key === 'rain') for (let i = 0; i < 12; i++) puddles.push({ x: WALK0 + 0.6 + Math.random() * (WALK1 - WALK0 - 1.2), y: 8 + Math.random() * (LEN - 16) });
    S = {
      state: 'intro', t: DUR, mod,
      p: { x: 4.5, y: LEN - 2.2, face: 1, stun: 0, slip: 0, v: 0 },
      mom: { x: 4.5, y: LEN - 4.2, face: 1, target: 0, wait: 0, say: '', sayT: 0, chat: 0, hidden: false },
      bro: mod?.key === 'bro' ? { x: 4.1, y: LEN - 1.6, held: true, cry: 0 } : null,
      aunt: null, auntDone: false,
      phone: null, phoneDone: mod?.key !== 'phone',
      stations, stalls, crowd, puddles, cart: null, cartT: 7,
      far: 0, lostN: 0, lostSmart: 0, lostT: 0, bumps: 0, looked: 0, hagGood: 0, hagRich: false, vegOk: false, saved: 0,
      bags: 0, broke: false, reward: null, parts: [], shake: 0, momCome: 0,
      sayKid: '', sayKidT: 0, lookSay: 0,
    };
    $mod.textContent = mod ? `${mod.icon} ${gx(mod.name, g)}` : '';
    showIntro();
  }
  function newWalker(y) {
    const up = Math.random() < 0.5;
    return { x: WALK0 + 0.4 + Math.random() * (WALK1 - WALK0 - 0.8), y, vy: (up ? -1 : 1) * (0.7 + Math.random() * 0.8), img: pick(crowdImgs), box: Math.random() < 0.18, wob: Math.random() * 6 };
  }
  function showIntro() {
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card">
      <h2>🛍️ السوق مع أمك</h2>
      <div class="quote"><div class="frame sm">${momSvg}</div><div><b>أمك</b><p>«اليوم الخميس والسوق زحمة… [امسك|امسكي] عباتي و[لا تبعد|لا تبعدين]! وإذا [ساعدتني|ساعدتيني] أشتري لك شي في الآخر.»</p></div></div>
      <ul class="mk-rules"><li>👩 [خلك|خلكي] قريب[|ة] منها، لا يفضى المؤشر</li><li>🛒 ٤ محطات [تساعدها|تساعدينها] فيها</li><li>🎈 الإغراءات تبطّئك… وأمك ما توقف</li></ul>
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🚶 يلا نمشي</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`);
  }

  // ---------- الإدخال ----------
  const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  const keys = {};
  const kd = (e) => { const k = e.key.toLowerCase(); if (k.startsWith('arrow') || 'wasd'.includes(k)) { keys[k] = true; e.preventDefault(); } };
  const ku = (e) => { keys[e.key.toLowerCase()] = false; };
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  cv.addEventListener('pointerdown', (e) => {
    if (joy.id !== null) return;
    joy.id = e.pointerId; joy.ox = e.offsetX; joy.oy = e.offsetY; joy.dx = 0; joy.dy = 0;
    try { cv.setPointerCapture(e.pointerId); } catch { /* */ }
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joy.id) return;
    let dx = e.offsetX - joy.ox, dy = e.offsetY - joy.oy;
    const R = 55, d = Math.hypot(dx, dy);
    if (d > R) { joy.ox += dx * (1 - R / d); joy.oy += dy * (1 - R / d); dx = e.offsetX - joy.ox; dy = e.offsetY - joy.oy; }
    joy.dx = dx / R; joy.dy = dy / R;
  });
  const endJoy = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.dx = joy.dy = 0; } };
  cv.addEventListener('pointerup', endJoy);
  cv.addEventListener('pointercancel', endJoy);

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b || b.disabled) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'go' && S.state === 'intro') { S.state = 'play'; $over.className = 'mg-over'; $over.innerHTML = ''; momSay(pick(MOM_SAY.come)); return; }
    if (a === 'lost') return lostPick(b.dataset.v);
    if (a === 'reward') return rewardPick(b.dataset.v);
    if (S.state === 'station' && S.stUI?.act) S.stUI.act(a, b);
  });

  // ---------- أدوات ----------
  function momSay(t, hold = 2.6) { S.mom.say = T(t); S.mom.sayT = hold; }
  function kidSay(t, hold = 1.8) { S.sayKid = T(t); S.sayKidT = hold; }
  function part(e, x, y, col = '#2e6b12') { S.parts.push({ e, x, y, t: 1, col }); }
  const speed = () => Math.max(1.4, 2.75 - S.bags * 0.13);
  const curStation = () => S.stations.find((s) => !s.done);
  const stallX = (side) => (side < 0 ? 0.9 : COLS - 0.9);

  // ---------- التحديث ----------
  function update(dt) {
    if (S.state === 'over' || S.state === 'intro') return;
    S.t -= dt;
    if (S.t <= 0) { S.t = 0; return finish('time'); }
    for (const q of S.parts) q.t -= dt * 1.3;
    S.parts = S.parts.filter((q) => q.t > 0);
    if (S.mom.sayT > 0) S.mom.sayT -= dt;
    if (S.sayKidT > 0) S.sayKidT -= dt;
    if (S.shake > 0) S.shake -= dt;
    updateCrowd(dt);
    if (S.state === 'station' || S.state === 'lost' || S.state === 'reward') return;

    // اللاعب
    const p = S.p;
    if (p.stun > 0) p.stun -= dt;
    if (p.slip > 0) p.slip -= dt;
    let ix = joy.dx, iy = joy.dy;
    if (keys.arrowleft || keys.a) ix = -1; if (keys.arrowright || keys.d) ix = 1;
    if (keys.arrowup || keys.w) iy = -1; if (keys.arrowdown || keys.s) iy = 1;
    const m = Math.hypot(ix, iy);
    if (m > 1) { ix /= m; iy /= m; }
    let vx = 0, vy = 0;
    if (p.stun <= 0 && m > 0.15) { vx = ix * speed(); vy = iy * speed(); if (Math.abs(ix) > 0.2) p.face = ix > 0 ? 1 : -1; }
    if (p.slip > 0) { vx = p.sx; vy = p.sy; }
    p.x = clamp(p.x + vx * dt, WALK0, WALK1);
    p.y = clamp(p.y + vy * dt, 2, LEN - 1);
    p.v = Math.hypot(vx, vy);
    // موية المطر
    for (const q of S.puddles) if (p.slip <= 0 && !q.used && Math.hypot(q.x - p.x, q.y - p.y) < 0.45 && p.v > 1.5) { q.used = true; p.slip = 0.6; p.sx = vx * 0.8; p.sy = vy * 0.8; p.stun = 0.9; kidSay('وااااي! 💦'); }
    // الزحمة
    for (const w of S.crowd) {
      const d = Math.hypot(w.x - p.x, w.y - p.y);
      if (d < 0.62 && p.stun <= 0) {
        const nx = (p.x - w.x) / (d || 1), ny = (p.y - w.y) / (d || 1);
        p.x = clamp(w.x + nx * 0.64, WALK0, WALK1); p.y = w.y + ny * 0.64;
        if (p.v > 1 && !w.hitT) { w.hitT = 1.2; p.stun = w.box ? 0.7 : 0.3; S.bumps++; if (w.box) { S.shake = 0.3; kidSay('آسف[|ة]! 📦'); } else if (Math.random() < 0.4) kidSay(pick(['عفواً!', 'آسف[|ة]!', 'السموحة!'])); }
      }
    }
    // عربية تقطع السوق
    S.cartT -= dt;
    if (!S.cart && S.cartT <= 0) { const dir = Math.random() < 0.5 ? 1 : -1; S.cart = { x: dir > 0 ? -1 : COLS + 1, y: p.y - 3 - Math.random() * 2, dir }; }
    if (S.cart) {
      S.cart.x += S.cart.dir * 2.6 * dt;
      if (Math.abs(S.cart.x - p.x) < 0.8 && Math.abs(S.cart.y - p.y) < 0.5 && p.stun <= 0) { p.stun = 0.8; S.shake = 0.3; S.bumps++; kidSay('آآآي! 🛒'); }
      if (S.cart.x < -2 || S.cart.x > COLS + 2) { S.cart = null; S.cartT = 8 + Math.random() * 6; }
    }
    // الإغراءات
    for (const st of S.stalls) {
      if (!st.tempt) continue;
      const near = Math.abs(st.y - p.y) < 1.2 && Math.abs(stallX(st.side) - p.x) < 2.6;
      if (near && p.v < 0.3) {
        st.look += dt; S.looked += dt;
        if (st.look > 0.7 && !st.said) { st.said = true; kidSay(pick(['واااو! ' + st.e, 'ماما أبغى ' + st.one + '!', 'شوفي ' + st.e + '!!'])); }
      }
    }
    // الأخ الصغير
    if (S.bro) updateBro(dt);
    // الجوال
    if (S.phone && !S.phone.got && Math.hypot(S.phone.x - p.x, S.phone.y - p.y) < 1.1) { S.phone.got = true; part('📱✔️', p.x, p.y - 1); kidSay('لقيته! 📱'); momSay('يا عيني عليك! [تعال|تعالي] بسرعة.'); }
    if (S.phone?.got && Math.hypot(S.mom.x - p.x, S.mom.y - p.y) < 1.4) { S.phone = null; S.phoneDone = true; S.phoneOk = true; part('💛', S.mom.x, S.mom.y - 1.2, '#c2667a'); momSay('الله يخليك لي! 📱💛'); }

    updateMom(dt);
    // القرب
    const d = Math.hypot(S.mom.x - p.x, S.mom.y - p.y);
    const phoneTrip = !!S.phone;
    if (!phoneTrip && d > 5.2) { S.far += dt / (S.mom.wait > 0 || S.mom.chat > 0 ? 6 : 3.2); S.momCome -= dt; if (S.momCome <= 0) { S.momCome = 3.5; momSay(pick(S.looking ? MOM_SAY.look : MOM_SAY.come)); } }
    else S.far = Math.max(0, S.far - dt / 1.6);
    S.looking = S.stalls.some((st) => st.tempt && Math.abs(st.y - p.y) < 1.2 && Math.abs(stallX(st.side) - p.x) < 2.6) && p.v < 0.3;
    if (!phoneTrip && (S.far >= 1 || d > 11)) return getLost();
    // المحطة
    const cs = curStation();
    if (cs && S.mom.wait > 0 && d < 1.9 && !S.phone) openStation(cs);
    if (!cs && S.mom.y <= 4.5 && d < 2) openReward();
    hud();
  }
  function updateCrowd(dt) {
    const camY = S.p.y;
    for (const w of S.crowd) {
      if (w.hitT > 0) w.hitT -= dt;
      const blockMom = Math.hypot(w.x - S.mom.x, w.y - S.mom.y) < 0.7;
      if (!blockMom) w.y += w.vy * dt;
      w.x += Math.sin(performance.now() / 900 + w.wob) * 0.15 * dt;
      w.x = clamp(w.x, WALK0 + 0.2, WALK1 - 0.2);
      if (w.y < camY - 14 || w.y > camY + 10 || w.y < 1 || w.y > LEN) Object.assign(w, newWalker(w.vy < 0 ? camY + 8 + Math.random() * 2 : camY - 12 - Math.random() * 2));
    }
  }
  function updateMom(dt) {
    const m = S.mom;
    if (S.phone) { m.wait = 1; return; }
    // خالتك
    if (S.mod?.key === 'aunt' && !S.auntDone && !S.aunt && S.stations.filter((s) => s.done).length >= 1 && m.wait <= 0) {
      S.aunt = { x: m.x + 0.8, y: m.y - 0.9, t: 9 }; m.chat = 9; momSay('يا هلا والله! 👋', 2.4);
    }
    if (S.aunt) {
      S.aunt.t -= dt; m.chat = S.aunt.t;
      if (!S.aunt.cheek && Math.hypot(S.p.x - S.aunt.x, S.p.y - S.aunt.y) < 1.4) { S.aunt.cheek = true; S.auntKind = true; part('😚', S.p.x, S.p.y - 1.4, '#c2667a'); S.mom.say = T('خالتك: «ما شاء الله كبر[|ت]! 😚»'); S.mom.sayT = 2.2; }
      if (S.aunt.t <= 0) { S.aunt = null; S.auntDone = true; m.chat = 0; momSay('يلا يا %n%، تأخرنا!'); }
      return;
    }
    if (m.wait > 0) { const cs = curStation(); if (cs && Math.random() < dt / 4) momSay(pick(MOM_SAY.wait)); return; }
    const cs = curStation();
    const ty = cs ? cs.y : 3.5;
    const tx = cs ? (cs.side < 0 ? WALK0 + 0.5 : WALK1 - 0.5) : 4.5;
    const dist = Math.hypot(S.p.x - m.x, S.p.y - m.y);
    // تبطئ شوي لو بعدت كثير، بس ما توقف
    const sp = dist > 7 ? 0.9 : dist > 4 ? 1.3 : 1.65;
    const dy = ty - m.y, dx = (Math.abs(dy) < 4 ? tx : 4.5 + Math.sin(m.y / 3) * 1.2) - m.x;
    const len = Math.hypot(dx, dy);
    if (len < 0.15) { m.wait = 1; if (cs) momSay(pick(MOM_SAY.wait)); return; }
    m.x += dx / len * sp * dt; m.y += dy / len * sp * dt;
    if (Math.abs(dx) > 0.05) m.face = dx > 0 ? 1 : -1;
  }
  function updateBro(dt) {
    const b = S.bro, p = S.p;
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (b.held) {
      if (d > 2.4) { b.held = false; b.cry = 1; S.broLost = (S.broLost || 0) + 1; momSay('وين أخوك؟! [ارجع|ارجعي] له!'); }
      else if (d > 0.7) { b.x += (p.x + 0.4 * -p.face - b.x) * Math.min(1, dt * 3.4); b.y += (p.y + 0.5 - b.y) * Math.min(1, dt * 3.4); }
    } else {
      b.cry += dt;
      if (d < 1) { b.held = true; part('🤝', b.x, b.y - 1.2); kidSay('خلاص لا [تبكي|تبكي]، [امسك|امسك] يدي 🤝'); }
    }
  }
  function hud() {
    $t.textContent = ar(Math.ceil(S.t));
    const v = Math.round((1 - S.far) * 100);
    $near.style.width = `${v}%`;
    $near.parentElement.parentElement.classList.toggle('neg', v < 45);
    $bags.textContent = ar(S.bags);
  }

  // ---------- الضياع ----------
  function getLost() {
    S.state = 'lost'; S.lostN++; S.far = 0; joy.id = null; joy.dx = joy.dy = 0;
    if (navigator.vibrate) navigator.vibrate(120);
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card lose">
      <h2>😨 وين أمي؟!</h2>
      <p>[التفت|التفتي] يمين ويسار… ما فيه إلا ناس! وش [بتسوي|بتسوين]؟</p>
      <div class="mg-actions">
        <button class="btn big" data-mg="lost" data-v="stay">🧍 [أوقف|أوقف] مكاني و[ما أتحرك|ما أتحرك]</button>
        <button class="btn big" data-mg="lost" data-v="ask">🏪 أروح لصاحب أقرب محل</button>
        <button class="btn big" data-mg="lost" data-v="run">🏃 أركض أدوّر عليها</button>
      </div></div>`);
  }
  function lostPick(v) {
    if (S.state !== 'lost') return;
    let html, cost;
    if (v === 'stay') { S.lostSmart++; cost = 5; html = `<div class="quote"><div class="frame sm">${momSvg}</div><div><b>أمك</b><p>«${T('الحمدلله! زين إنك [وقفت|وقفتي] مكانك… رجعت لك على طول. بس لا [تعيدها|تعيدينها]!')}»</p></div></div>`; }
    else if (v === 'ask') { S.lostSmart++; cost = 7; html = `<div class="quote"><div class="frame sm">${guardSvg}</div><div><b>رجّال الأمن 📢</b><p>«${T('نداء: [طفل|طفلة] اسمه[|ا] %n%، [لابس|لابسة] فنيلة زرقا ويبكي شوي… أمه تتفضل عند البوابة!')}»</p></div></div><p class="mk-small">${T('السوق كله سمع اسمك 😅 بس [سويت|سويتي] الصح!')}</p>`; }
    else { cost = 13; html = `<div class="quote"><div class="frame sm">${momSvg}</div><div><b>أمك</b><p>«${T('[ركضت|ركضتي] ورحت آخر السوق؟! لقيتك بالصدفة عند البليلة 😤 المرة الجاية [وقف|وقفي] مكانك!')}»</p></div></div>`; }
    S.t -= cost;
    $over.innerHTML = `<div class="mg-card">${html}<p class="mk-small">⏱️ −${ar(cost)} ثانية</p><div class="mg-actions"><button class="btn big green" data-mg="found">🤝 ${T('[أمسك|أمسك] يدها')}</button></div></div>`;
    $over.querySelector('[data-mg=found]').onclick = () => {
      const m = S.mom;
      m.x = clamp(S.p.x + 0.9, WALK0, WALK1); m.y = S.p.y - 0.7;
      if (S.bro) { S.bro.held = true; S.bro.x = S.p.x - 0.4; S.bro.y = S.p.y + 0.5; }
      $over.className = 'mg-over'; $over.innerHTML = '';
      S.state = 'play';
      momSay('[خلك|خلكي] جنبي هالمرة!');
    };
  }

  // ---------- المحطات ----------
  function openStation(st) {
    S.state = 'station'; joy.id = null; joy.dx = joy.dy = 0;
    $over.className = 'mg-over show';
    ({ veg: stVeg, haggle: stHaggle, bags: stBags, change: stChange })[st.k](st);
  }
  function closeStation(st, ok, note) {
    st.done = true; st.ok = ok;
    S.stUI = null;
    $over.innerHTML = `<div class="mg-card ${ok ? 'win' : 'lose'}"><div class="bs-ok">${ok ? '✔️' : '😅'}</div><p>${T(note)}</p></div>`;
    setTimeout(() => {
      if (S.state !== 'station') return;
      $over.className = 'mg-over'; $over.innerHTML = '';
      S.state = 'play'; S.mom.wait = 0;
      const doneN = S.stations.filter((s) => s.done).length;
      if (S.mod?.key === 'phone' && !S.phoneDone && doneN === 2) {
        S.phone = { x: stallX(st.side) + (st.side < 0 ? 1 : -1), y: S.stations.find((s) => s.done && s !== st)?.y ?? st.y + 10, got: false };
        S.mom.wait = 1;
        momSay('جوالي!! نسيته عند البياع اللي قبل… [روح|روحي] [جيبه|جيبيه] بسرعة، أنا أنتظرك هنا! 📱', 4);
      }
    }, 1100);
  }
  const stHead = (st, txt) => `<h2>${ST_INFO[st.k][0]} ${ST_INFO[st.k][1]}</h2><div class="quote"><div class="frame sm">${st.k === 'haggle' || st.k === 'veg' ? sellerSvg : momSvg}</div><div><b>${st.k === 'haggle' || st.k === 'veg' ? 'البياع' : 'أمك'}</b><p>«${T(txt)}»</p></div></div>`;

  function stVeg(st) {
    const kinds = [['🍅', 'طماطم'], ['🍊', 'برتقال'], ['🥒', 'خيار'], ['🍋', 'ليمون']];
    const [e, n] = pick(kinds);
    const items = shuffle([0, 1, 2, 3, 4, 5].map((i) => ({ fresh: i < 3, bad: ['spot', 'fly', 'soft'][i % 3] })));
    let got = 0, bad = 0;
    $over.innerHTML = `<div class="mg-card">${stHead(st, `[اختار|اختاري] لأمك ٣ ${n} طازجة… أنا ما أتدخل 😏`)}
      <div class="mk-veg">${items.map((it, i) => `<button class="mk-v ${it.fresh ? '' : 'b-' + it.bad}" data-mg="veg" data-i="${i}"><i>${e}</i>${it.fresh ? '' : it.bad === 'fly' ? '<em>🪰</em>' : it.bad === 'spot' ? '<b></b>' : '<u>〰️</u>'}</button>`).join('')}</div>
      <p class="mk-small">${T('[دوّر|دوّري] على البقع والذبان والتجاعيد!')}</p></div>`;
    S.stUI = {
      act(a, b) {
        if (a !== 'veg') return;
        const it = items[+b.dataset.i]; b.disabled = true;
        if (it.fresh) { got++; b.classList.add('on'); } else { bad++; b.classList.add('no'); }
        if (got + bad >= 3) {
          S.vegOk = bad === 0; S.bags++;
          closeStation(st, bad === 0, bad === 0 ? `أمك: «ما شاء الله! [تعرف|تعرفين] الطازج أحسن مني 🍅»` : `أمك: «${ar(bad)} خربانة؟! البياع يضحك علينا 😤»`);
        }
      },
    };
  }
  function stHaggle(st) {
    const goods = [['🍽️', 'طقم صحون'], ['🧺', 'سلة كبيرة'], ['🫖', 'دلة'], ['🧣', 'قماش']];
    const [e, n] = pick(goods);
    const start = pick([60, 70, 80, 90]);
    let price = start, tries = 0, needle = 0, dir = 1, zone = 0.35 + Math.random() * 0.3;
    const zw = 0.22;
    $over.innerHTML = `<div class="mg-card">${stHead(st, `${e} ${n} بـ${ar(start)} ريال. ${pick(SELLER.hagglePrice)}`)}
      <div class="mk-price"><b id="hp">${ar(price)}</b> ريال</div>
      <p class="mk-small">${T('[اضغط|اضغطي] «غالي!» لما يكون المؤشر في الأخضر 👇')}</p>
      <div class="mk-gauge"><span id="hz"></span><i id="hn"></i></div>
      <div class="mg-actions">
        <button class="btn big green" data-mg="cheap">😮 غالي!</button>
        <div class="mg-opts two"><button class="btn" data-mg="rich">💰 ماما عندنا فلوس كثير!</button><button class="btn" data-mg="deal">✔️ خلاص نشتري</button></div>
      </div><p class="mk-small" id="ht">${T('عندك ٣ محاولات')}</p></div>`;
    const hn = $over.querySelector('#hn'), hz = $over.querySelector('#hz'), hp = $over.querySelector('#hp'), ht = $over.querySelector('#ht');
    const place = () => { hz.style.left = `${zone * 100}%`; hz.style.width = `${zw * 100}%`; };
    place();
    let alive = true;
    const finishH = () => {
      if (!alive) return; alive = false;
      S.saved = start - price; S.bags++;
      const ok = S.saved > 0 && !S.hagRich;
      closeStation(st, ok, S.hagRich ? 'أمك: «فشلتني قدام البياع! 🙈 الحين ندفع السعر كامل.»' : S.saved > 0 ? `أمك: «وفرنا ${ar(S.saved)} ريال! [أنت|أنتي] مفاوض[|ة] من الحين 💪»` : 'أمك: «دفعنا السعر كامل… ما عليه.»');
    };
    S.stUI = {
      tick(dt) { needle += dir * dt * (0.9 + tries * 0.35); if (needle > 1) { needle = 1; dir = -1; } if (needle < 0) { needle = 0; dir = 1; } hn.style.left = `${needle * 100}%`; },
      act(a) {
        if (!alive) return;
        if (a === 'cheap') {
          tries++;
          if (needle >= zone && needle <= zone + zw) { const cut = Math.round(start * 0.12); price -= cut; S.hagGood++; hp.textContent = ar(price); part('-' + ar(cut), 4.5, S.p.y - 2); ht.textContent = T(`البياع: «${pick(SELLER.hagglePrice)}»`); }
          else ht.textContent = T(`البياع: «${pick(SELLER.haggleNo)}»`);
          zone = 0.1 + Math.random() * 0.6; place();
          if (tries >= 3) setTimeout(finishH, 700);
        }
        if (a === 'rich') { S.hagRich = true; price = start; hp.textContent = ar(price); ht.textContent = T(`البياع: «${pick(SELLER.haggleRich)}»`); setTimeout(finishH, 900); }
        if (a === 'deal') finishH();
      },
    };
  }
  function stBags(st) {
    const all = [['🍉', 'بطيخة', 5], ['🥔', 'بطاطس', 4], ['🧅', 'بصل', 3], ['🍅', 'طماطم', 2], ['🍞', 'خبز', 1], ['🥚', 'بيض', 0]];
    const items = shuffle(all.slice(0, 1).concat(shuffle(all.slice(1, 4)).slice(0, 2), all.slice(4)));
    const order = [];
    $over.innerHTML = `<div class="mg-card">${stHead(st, '[رتب|رتبي] الكيس: اللي [تحطه|تحطينه] أول يصير تحت!')}
      <div class="mk-bag" id="kb"></div>
      <div class="bs-items">${items.map(([e, n], i) => `<button class="bs-item" data-mg="bag" data-i="${i}"><i>${e}</i>${n}</button>`).join('')}</div></div>`;
    const kb = $over.querySelector('#kb');
    S.stUI = {
      act(a, b) {
        if (a !== 'bag') return;
        const it = items[+b.dataset.i]; b.disabled = true; order.push(it);
        kb.insertAdjacentHTML('beforeend', `<i>${it[0]}</i>`);
        if (order.length === items.length) {
          let inv = 0; for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) if (order[j][2] > order[i][2]) inv++;
          const eggs = order.findIndex((x) => x[2] === 0);
          S.broke = eggs !== order.length - 1;
          S.bags += 2;
          const ok = !S.broke && inv <= 1;
          closeStation(st, ok, S.broke ? 'كرررش… 🍳 البيض صار عجة قبل لا يوصل البيت!' : ok ? 'أمك: «ترتيب ولا أحلى! الثقيل تحت والبيض فوق 👌»' : 'أمك: «الخبز انهرس شوي… بس البيض سليم الحمدلله.»');
        }
      },
    };
  }
  function stChange(st) {
    const price = 7 + Math.floor(Math.random() * 37);
    const paid = price < 20 ? 20 : price < 50 ? 50 : 100;
    const right = paid - price;
    const opts = shuffle([right, right + pick([1, 2, 5, 10]), Math.max(1, right - pick([1, 2, 5]))].filter((v, i, a) => a.indexOf(v) === i));
    while (opts.length < 3) opts.push(right + 3 + opts.length);
    let t0 = performance.now();
    $over.innerHTML = `<div class="mg-card">${stHead(st, `الحساب ${ar(price)} ريال، وعطيته ${ar(paid)}… كم الباقي يا شاطر[|ة]؟ لا [يغشنا|يغشنا] البياع!`)}
      <div class="mk-price">${ar(paid)} − ${ar(price)} = ؟</div>
      <div class="mg-opts">${shuffle(opts).map((v) => `<button class="btn big" data-mg="chg" data-v="${v}">${ar(v)}</button>`).join('')}</div></div>`;
    S.stUI = {
      act(a, b) {
        if (a !== 'chg') return;
        const v = +b.dataset.v, ok = v === right, fast = performance.now() - t0 < 6000;
        closeStation(st, ok, ok ? `أمك: «${ar(right)}! صح${fast ? ' وبسرعة' : ''} 🧮»` : `أمك: «لا يا ${name}… الباقي ${ar(right)}. نراجع جدول الضرب بالبيت 😅»`);
      },
    };
  }

  // ---------- الجائزة ----------
  function openReward() {
    S.state = 'reward'; joy.id = null; joy.dx = joy.dy = 0;
    const okN = S.stations.filter((s) => s.ok).length;
    const fav = S.stalls.filter((s) => s.tempt).sort((a, b) => b.look - a.look)[0];
    const toy = fav && fav.look > 0.5 ? { e: fav.e, n: fav.one } : { e: '🎈', n: 'بالونة' };
    S.toy = toy;
    $over.className = 'mg-over show';
    if (okN < 2) {
      $over.innerHTML = T(`<div class="mg-card lose">${`<div class="quote"><div class="frame sm">${momSvg}</div><div><b>أمك</b><p>«وصلنا البوابة… بس ما [ساعدتني|ساعدتيني] كثير اليوم. المرة الجاية إن شاء الله.»</p></div></div>`}<div class="mg-actions"><button class="btn big" data-mg="reward" data-v="none">😔 طيب…</button></div></div>`);
      return;
    }
    $over.innerHTML = T(`<div class="mg-card win">
      <div class="quote"><div class="frame sm">${momSvg}</div><div><b>أمك</b><p>«لأنك [ساعدتني|ساعدتيني] اليوم… [اختار|اختاري] شي واحد بس!»</p></div></div>
      <div class="mg-actions">
        <button class="btn big" data-mg="reward" data-v="toy">${toy.e} ${toy.n}</button>
        <button class="btn big" data-mg="reward" data-v="useful">📒 دفتر رسم وألوان</button>
        <button class="btn big green" data-mg="reward" data-v="piggy">🐷 [خليها|خليها] في الحصالة</button>
      </div></div>`);
  }
  function rewardPick(v) {
    if (S.state !== 'reward') return;
    S.reward = v === 'none' ? null : v;
    finish('home');
  }

  // ---------- النهاية ----------
  function finish(kind) {
    if (S.state === 'over') return;
    S.state = 'over';
    const okN = S.stations.filter((s) => s.ok).length;
    const doneN = S.stations.filter((s) => s.done).length;
    const st = { lost: S.lostN, lostSmart: S.lostSmart, stations: doneN, stationsOk: okN, hagGood: S.hagGood, hagRich: S.hagRich, reward: S.reward, looked: S.looked, vegOk: S.vegOk };
    const home = kind === 'home';
    const score = Math.max(0, okN * 90 + (home ? Math.round(S.t) * 4 : 0) + (S.lostN ? 0 : 120) + S.lostSmart * 30 + S.saved * 3 + (S.phoneOk ? 60 : 0) - S.bumps * 5 - Math.round(S.looked) * 4);
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.mkt = sv.mkt || { plays: 0, best: 0 };
    sv.mkt.plays++;
    const best = score > sv.mkt.best; if (best) sv.mkt.best = score;
    for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    const [nk, line] = pick(END_SAY[home && okN >= 2 ? 'win' : 'lose']);
    const n = NARRATORS[nk];
    const R = [];
    for (const s of S.stations) R.push(`${ST_INFO[s.k][0]} ${ST_INFO[s.k][1]}: ${!s.done ? 'ما [وصلت|وصلتي] لها' : s.ok ? 'تمام ✔️' : 'فيها غلطة 😅'}`);
    if (S.saved > 0 && !S.hagRich) R.push(`💰 وفرتوا ${ar(S.saved)} ريال`);
    if (S.broke) R.push('🍳 البيض انكسر');
    R.push(S.lostN ? `😨 [ضعت|ضعتي] ${times(S.lostN)}` : '🧭 ما [ضعت|ضعتي] أبد');
    if (S.looked >= 3) R.push(`🤩 [وقفت|وقفتي] تطالع الإغراءات ${ar(Math.round(S.looked))} ثانية`);
    if (S.mod?.key === 'phone') R.push(S.phoneOk ? '📱 [رجعت|رجعتي] جوال أمك' : '📱 الجوال للحين عند البياع!');
    if (S.bro) R.push(S.broLost ? `👶 أخوك فلت ${times(S.broLost)} وبكى` : '👶 أخوك ما فلت من يدك أبد 🤝');
    if (S.auntKind) R.push('😚 خالتك قرصتك في خدك');
    if (S.reward === 'toy') R.push(`${S.toy.e} [أخذت|أخذتي] ${S.toy.n}!`);
    if (S.reward === 'useful') R.push('📒 [اخترت|اخترتي] دفتر الرسم');
    if (S.reward === 'piggy') R.push('🐷 الحصالة سمنت');
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card ${home ? 'win' : 'lose'}">
        <h2>${home ? '🏠 [رجعت|رجعتي] مع أمك!' : '⏰ تعبت أمك…'}</h2>
        ${home ? '' : '<p>«خلاص يا %n%، نرجع البيت. نكمل باقي الأغراض بكرة.»</p>'}
        <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي… [العب|العبي] مرة ثانية</span>'}</div>
        <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
        <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مشوار ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
      </div>`);
  }

  // ---------- الرسم ----------
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#efe2cb'; c.fillRect(0, 0, W, H);
    const ox = (W - COLS * ts) / 2;
    const camY = clamp(S.p.y * ts - H * 0.62, 0, LEN * ts - H);
    const sh = S.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    c.save(); c.translate(ox + sh, -camY);
    const y0 = Math.floor(camY / ts) - 1, y1 = Math.ceil((camY + H) / ts) + 1;
    // البلاط
    for (let y = Math.max(0, y0); y < Math.min(LEN, y1); y++) for (let x = 1; x < COLS - 1; x++) {
      c.fillStyle = (x + y) % 2 ? '#e9dcc3' : '#e2d3b6'; c.fillRect(x * ts, y * ts, ts + 0.5, ts + 0.5);
    }
    c.fillStyle = '#b48a62'; c.fillRect(0, 0, ts * 0.12, LEN * ts); c.fillRect(COLS * ts - ts * 0.12, 0, ts * 0.12, LEN * ts);
    // البوابة
    if (y0 < 5) {
      rr(c, ts * 1.2, ts * 1.2, (COLS - 2.4) * ts, ts * 1.4, 10, '#c99a6b');
      c.fillStyle = INK; c.font = `700 ${ts * 0.45}px Marhey, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('🚪 البوابة 🚗', COLS * ts / 2, ts * 1.9);
    }
    // الموية
    for (const q of S.puddles) { if (q.y < y0 || q.y > y1) continue; c.fillStyle = 'rgba(120,180,230,.55)'; c.beginPath(); c.ellipse(q.x * ts, q.y * ts, ts * 0.42, ts * 0.24, 0, 0, 7); c.fill(); }
    // المحلات
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const st of S.stalls) {
      if (st.y < y0 - 2 || st.y > y1 + 2) continue;
      const x0 = st.side < 0 ? ts * 0.12 : (COLS - 1.75) * ts, w = ts * 1.63;
      const col = st.st ? ST_INFO[st.st.k][2] : st.col;
      const by = (st.y - 1.25) * ts;
      rr(c, x0, by, w, ts * 2.5, 8, '#fbf3e6');
      // المظلة المقلمة
      for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : col; c.fillRect(x0 + (w / 4) * i, by, w / 4 + 0.5, ts * 0.45); }
      c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(x0, by, w, ts * 0.45);
      const e = st.st ? ST_INFO[st.st.k][0] : st.e;
      const wob = st.tempt ? Math.sin(now / 220 + st.y) * 2 : 0;
      c.font = `${ts * 0.75}px sans-serif`; c.fillText(e, x0 + w / 2 + wob, by + ts * 1.3);
      c.font = `700 ${Math.max(10, ts * 0.26)}px Tajawal, sans-serif`; c.fillStyle = INK;
      c.fillText(st.st ? ST_INFO[st.st.k][1] : st.n, x0 + w / 2, by + ts * 2.1);
      if (st.tempt) { c.globalAlpha = 0.5 + 0.5 * Math.sin(now / 160 + st.y); c.font = `${ts * 0.3}px sans-serif`; c.fillText('✨', x0 + w * 0.82, by + ts * 0.8); c.globalAlpha = 1; }
      if (st.st && !st.st.done && st.st === curStation()) { c.globalAlpha = 0.5 + 0.5 * Math.sin(now / 200); c.font = `${ts * 0.45}px sans-serif`; c.fillText('⭐', x0 + w / 2, by - ts * 0.3); c.globalAlpha = 1; }
      if (st.st?.done) { c.font = `${ts * 0.38}px sans-serif`; c.fillText(st.st.ok ? '✔️' : '😅', x0 + w * 0.85, by + ts * 0.85); }
    }
    if (S.phone && !S.phone.got) { c.globalAlpha = 0.6 + 0.4 * Math.sin(now / 150); c.font = `${ts * 0.6}px sans-serif`; c.fillText('📱', S.phone.x * ts, S.phone.y * ts); c.globalAlpha = 1; }
    // الناس
    const ents = [{ y: S.p.y, f: () => drawKid(c, now) }, { y: S.mom.y, f: () => drawP(c, now, S.mom, imgMom, 1.55, S.mom.wait <= 0 && S.mom.chat <= 0) }];
    for (const w of S.crowd) if (w.y > y0 - 1 && w.y < y1 + 1) ents.push({ y: w.y, f: () => { drawP(c, now, { ...w, face: w.vy > 0 ? -1 : 1 }, w.img, 1.45, true); if (w.box) { c.font = `${ts * 0.55}px sans-serif`; c.fillText('📦', w.x * ts, w.y * ts - ts * 1.45); } } });
    if (S.aunt) ents.push({ y: S.aunt.y, f: () => drawP(c, now, { ...S.aunt, face: -1 }, imgAunt, 1.5, false) });
    if (S.bro) ents.push({ y: S.bro.y, f: () => { drawP(c, now, { ...S.bro, face: S.p.face }, imgBro, 0.85, !S.bro.held ? false : S.p.v > 0.2); if (!S.bro.held) { c.font = `${ts * 0.4}px sans-serif`; c.fillText('😭', S.bro.x * ts, S.bro.y * ts - ts * 1.05 - Math.abs(Math.sin(now / 120)) * 4); } } });
    if (S.cart) ents.push({ y: S.cart.y, f: () => { c.save(); c.translate(S.cart.x * ts, S.cart.y * ts); c.scale(-S.cart.dir, 1); c.font = `${ts * 0.85}px sans-serif`; c.fillText('🛒', 0, 0); c.restore(); c.font = `${ts * 0.4}px sans-serif`; c.fillText('📦📦', S.cart.x * ts, S.cart.y * ts - ts * 0.6); } });
    ents.sort((a, b) => a.y - b.y).forEach((e) => e.f());
    if (S.mod?.key === 'rain' && S.mom) { c.font = `${ts * 0.7}px sans-serif`; c.fillText('☂️', S.mom.x * ts, S.mom.y * ts - ts * 1.8); }
    if (S.mom.sayT > 0) bubble(c, S.mom.x * ts, S.mom.y * ts - ts * 1.6, S.mom.say);
    if (S.sayKidT > 0) bubble(c, S.p.x * ts, S.p.y * ts - ts * 1.3, S.sayKid);
    for (const q of S.parts) { c.globalAlpha = Math.min(1, q.t * 2); c.font = `700 ${ts * 0.45}px Marhey, sans-serif`; c.fillStyle = q.col; c.fillText(q.e, q.x * ts, (q.y - (1 - q.t)) * ts); c.globalAlpha = 1; }
    c.restore();
    // سهم أمك لو طلعت برا الشاشة
    const my = S.mom.y * ts - camY;
    if (my < 30 || my > H - 10) {
      const ax = ox + S.mom.x * ts, ay = my < 30 ? 26 : H - 26;
      rr(c, ax - 36, ay - 17, 72, 34, 17, S.far > 0.5 ? '#f6b7b0' : '#fff');
      c.fillStyle = INK; c.font = `700 16px Marhey, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(`👩 ${my < 30 ? '⬆️' : '⬇️'}`, ax, ay + 1);
    }
    if (S.far > 0.45 && S.state === 'play') { c.fillStyle = `rgba(226,87,76,${(S.far - 0.45) * 0.45 * (0.6 + 0.4 * Math.sin(now / 120))})`; c.fillRect(0, 0, W, 8); c.fillRect(0, H - 8, W, 8); c.fillRect(0, 0, 8, H); c.fillRect(W - 8, 0, 8, H); }
    if (joy.id !== null) {
      c.globalAlpha = 0.5; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(joy.ox, joy.oy, 55, 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(joy.ox + joy.dx * 55, joy.oy + joy.dy * 55, 22, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
  }
  function drawKid(c, now) {
    const p = S.p, x = p.x * ts, y = p.y * ts;
    const bob = p.v > 0.2 && p.stun <= 0 ? Math.abs(Math.sin(now / 90)) * ts * 0.08 : 0;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + ts * 0.3, ts * 0.3, ts * 0.1, 0, 0, 7); c.fill();
    const s = ts * 1.15;
    c.save(); c.translate(x, y - bob); c.scale(p.face, 1);
    if (p.slip > 0) c.rotate(Math.sin(now / 40) * 0.35);
    c.drawImage(p.stun > 0 || S.far > 0.6 ? imgKidSad : imgKid, -s / 2, -s * 0.95, s, s * 140 / 120);
    c.restore();
    if (S.bags) { c.font = `${ts * 0.36}px sans-serif`; c.fillText(S.bags > 2 ? '🛍️🛍️' : '🛍️', x + ts * 0.42 * p.face, y + ts * 0.05); }
    if (S.looking) { c.font = `${ts * 0.4}px sans-serif`; c.fillText('🤩', x - ts * 0.4 * p.face, y - s * 0.95); }
    if (p.stun > 0 && p.slip <= 0) { c.font = `${ts * 0.36}px sans-serif`; c.fillText('💫', x, y - s * 0.95); }
  }
  function drawP(c, now, o, img, k, moving) {
    const x = o.x * ts, y = o.y * ts;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + ts * 0.3, ts * 0.32, ts * 0.1, 0, 0, 7); c.fill();
    const s = ts * k, bob = moving ? Math.abs(Math.sin(now / 110 + (o.wob || 0))) * ts * 0.06 : 0;
    c.save(); c.translate(x, y - bob); c.scale(o.face || 1, 1);
    c.drawImage(img, -s / 2, -s * 0.95, s, s * 140 / 120);
    c.restore();
  }
  function bubble(c, x, y, txt) {
    c.font = `700 ${Math.max(13, ts * 0.32)}px Marhey, Tajawal, sans-serif`;
    const w = Math.min(COLS * ts - 8, c.measureText(txt).width + 18), h = Math.max(13, ts * 0.32) + 14;
    const bx = clamp(x, w / 2 + 4, COLS * ts - w / 2 - 4);
    rr(c, bx - w / 2, y - h, w, h, 10, '#fff', true);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, bx, y - h / 2 + 1, w - 10);
  }
  function rr(c, x, y, w, h, r, fillc, stroke = true) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = fillc; c.fill(); if (stroke) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
  }

  // ---------- الحلقة ----------
  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (S.state === 'station' && S.stUI?.tick) S.stUI.tick(dt);
    update(dt);
    if (S.state !== 'intro') hud();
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
