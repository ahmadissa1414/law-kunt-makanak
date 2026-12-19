// فصل الطفولة، اللعبة الأولى: «موعد الحمام».
// [تهرب|تهربين] من أمك في البيت ٤٥ ثانية: [تركض|تركضين]، و[تنط|تنطين] فوق الألعاب، و[تتخبى|تتخبين].
// الصفات تتكون من طريقة لعبك وتنحفظ للفصول الجاية.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';

const SAVE_KEY = 'lkm.ch1.v1';
const DUR = 45;
const INK = '#3a2a20';

// البيت: # جدار، . أرضية
const MAP = [
  '#############',
  '#.....#.....#',
  '#.....#.....#',
  '#.....#.....#',
  '###.#####.###',
  '#...........#',
  '#...........#',
  '#.###...###.#',
  '#.#.......#.#',
  '#.#.......#.#',
  '#...........#',
  '#####.#.#####',
  '#.....#.....#',
  '#.....#.....#',
  '#...........#',
  '#.....#.....#',
  '###.#####.###',
  '#...........#',
  '#...........#',
  '#...........#',
  '#############',
];
const COLS = MAP[0].length;
const ROWS = MAP.length;

// ألوان الغرف
const ZONES = [
  [1, 1, 5, 3, '#cfe6f2', '🛁 الحمام'],
  [7, 1, 5, 3, '#f7e7b5', '🍳 المطبخ'],
  [1, 5, 11, 6, '#f3e7d6', ''],
  [1, 12, 5, 4, '#f6d6de', '🛏️ غرفتك'],
  [7, 12, 5, 4, '#dcefd2', '🛏️ غرفة أخوك'],
  [1, 17, 11, 3, '#efe0c8', '📺 الصالة'],
];

// أثاث ما ينمشى فوقه: x, y, w, h, لون, إيموجي
const DECOR = [
  [1, 1, 2, 1, '#ffffff', '🛁'], [5, 1, 1, 1, '#ffffff', '🚰'],
  [7, 1, 1, 1, '#f1b26b', '🍳'], [11, 1, 1, 1, '#e8f1f8', '🧊'], [9, 2, 2, 1, '#c99a6b', '🍽️'],
  [5, 8, 3, 2, '#c99a6b', '🪴'],
  [3, 12, 2, 1, '#e79bb0', '🧸'], [9, 15, 2, 1, '#8fc0e8', '🎮'],
  [5, 19, 3, 1, '#4a4a5a', '📺'],
];

// أماكن التخبي (تنمشى): x, y, إيموجي, اسم
const HIDES = [
  [1, 3, '🚿', 'ورا ستارة الحمام'],
  [11, 3, '🧺', 'في سلة الغسيل'],
  [1, 9, '🪴', 'ورا الزرعة'],
  [11, 6, '🧥', 'ورا البالطوات'],
  [1, 12, '🛏️', 'تحت سريرك'],
  [5, 13, '🚪', 'في الدولاب'],
  [11, 12, '🛏️', 'تحت سرير أخوك'],
  [7, 15, '📦', 'في كرتون'],
  [1, 18, '🛋️', 'ورا الكنبة'],
  [11, 17, '🪟', 'ورا الستارة'],
];
const TOYS = ['🧸', '🚗', '🧱', '🦆', '⚽', '🪀'];

const MODS = [
  { key: 'dark', icon: '🌙', name: 'الكهرب طفى!', desc: 'ما [تشوف|تشوفين] إلا اللي حولك… وأمك بعد.' },
  { key: 'bro', icon: '👦', name: 'أخوك الفتّان', desc: 'كل شوي يصارخ «ماما! هنا!» ويفضحك.' },
  { key: 'toys', icon: '🧸', name: 'فوضى ألعاب', desc: 'الألعاب في كل مكان. [انتبه|انتبهي] لرجولك… ولرجول أمك.' },
  { key: 'fast', icon: '👟', name: 'أمك لابسة رياضي', desc: 'أسرع من العادة بشوي. الله يعينك.' },
];

const SNEEZE = 8; // ثواني قبل العطسة
const MOM_SAY = {
  search: ['وينك يا %n%؟', 'الموية بتبرد!', 'لا تخليني أعد لثلاثة!', 'شامبو الفراولة ينتظرك!', 'أدري إنك هنا…', 'واحد… اثنين…', 'ريحتك ريحة كورة!', 'بعد الحمام فيه آيسكريم!', 'وش هالصمت المريب؟'],
  chase: ['شفتك!', '[تعال|تعالي] هنا!', 'ما [تقدر تهرب|تقدرين تهربين]!', 'لا [تركض|تركضين] بالبيت!', '[وقف|وقفي]!', 'يا %n%!!'],
  lost: ['وين [راح|راحت]؟', '[اختفى|اختفت]!', 'هممم…', '[كان هنا|كانت هنا] قبل شوي!'],
  trip: ['آه! مين حط هذا هنا؟!', 'رجلي!', 'هذي لعبة مين؟!', 'كل يوم أقول رتبوا ألعابكم!'],
  miss: ['مو هنا…', 'غريبة! حلفت إنه هنا', 'لا، هنا بس غبار', 'طيب طيب… بلقاك', 'مو في الدولاب… وين [راح|راحت]؟'],
  sneeze: ['سمعت عطسة!', 'يرحمك الله… وجيتك!', 'العطسة فضحتك!', 'أها! هنا أنت[|ي]!'],
  bro: ['ماما! هنا!', '[هو|هي] هناك!', 'ماما شوفي!'],
};

const END_SAY = {
  win: [
    ['jadda', 'زمان كان الحمام بالسطل… و[انت|انتي] [تهرب|تهربين] من حمام فيه موية حارة؟'],
    ['maqult', '[نجحت|نجحتي] اليوم… بس الحمام ما يروح، الحمام ينتظر. ما قلت لك؟'],
    ['law', 'لو كنت أهرب كذا أيام زمان، كان صرت بطل أولمبي.'],
    ['oloom', 'سمعت أمك تقول «بكرة ما بيفلت». أقول لك عشان [تستعد|تستعدين].'],
    ['areef', 'خطة ممتازة! الخطوة الجاية: [اهرب|اهربي] من المدرسة… لا لا، أمزح.'],
    ['trend', 'صورتك وانت [تركض|تركضين]؟ ترند العايلة!'],
    ['qurshain', '[وفرت|وفرتي] موية وصابون… [أعجبتني|أعجبتيني].'],
    ['wasfa', 'الهروب رياضة، بس النظافة صحة. [تسبح|تسبحين] بكرة، [فاهم|فاهمة]؟'],
  ],
  lose: [
    ['jadda', 'الحمام ما يعض يا [ولدي|بنتي]. [اطلع|اطلعي] نظيف[|ة] و[تعال|تعالي] أعطيك تمرة.'],
    ['maqult', '[تقول بتهرب|تقولين بتهربين]؟ ما قلت لك إن الأمهات يشوفون من ورا الجدران؟'],
    ['law', 'لو [تخبيت|تخبيتي] في الدولاب بدل الركض… بس يلا.'],
    ['oloom', 'أمك عرفت مكانك من صوت ضحكتك. أنا شفت.'],
    ['areef', 'المرة الجاية [حط|حطي] صابون في الممر وأمك تتزحلق! … لا، لا [تسويها|تسوينها].'],
    ['trend', 'صورة «قبل وبعد الحمام» بتكسر النت.'],
    ['wasfa', 'الحمام الدافي يريح العضلات بعد الركض. شكراً لأمك.'],
    ['qurshain', '[ركضت|ركضتي] كثير و[صرفت|صرفتي] طاقة. الطاقة فلوس!'],
  ],
};

const TRAITS = [
  ['brave', '🔥', '[مغامر|مغامرة]', (s) => s.close >= 3],
  ['saver', '🪙', '[حويش|حويشة]', (s) => s.coins >= 6],
  ['hider', '🙈', '[ملك|ملكة] التخبي', (s) => s.goodHides >= 2],
  ['rush', '😅', '[متسرع|متسرعة]', (s) => s.trips >= 3],
  ['jumper', '🦘', '[نطاط|نطاطة]', (s) => s.jumps >= 8],
  ['trap', '🧠', '[مخطط|مخططة]', (s) => s.momTrips >= 2],
];

const svgImg = (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
const solidMap = () => {
  const s = MAP.map((r) => [...r].map((c) => c === '#'));
  for (const [x, y, w, h] of DECOR) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s[y + j][x + i] = true;
  return s;
};

export function loadChild() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || { plays: 0, best: 0, traits: {} }; } catch { return { plays: 0, best: 0, traits: {} }; } }

export function startBath(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const SOLID = solidMap();
  const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS || SOLID[ty][tx];
  const free = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!solid(x, y) && !HIDES.some((h) => h[0] === x && h[1] === y)) free.push([x, y]);

  const kidLook = { ...(opts.look || defaultLook(g, 6)), gender: g, age: 6, mood: 'happy', glasses: false, acc: null };
  kidLook.beard = 0;
  if (g === 'm') kidLook.head = 'none';
  const imgKid = svgImg(avatar(kidLook, 120));
  const imgKidSad = svgImg(avatar({ ...kidLook, mood: 'sad' }, 120));
  const momLook = { ...defaultLook('f', 36), skin: kidLook.skin ?? 1, scarf: 4 };
  const imgMom = svgImg(avatar(momLook, 120));
  const imgMomAngry = svgImg(avatar({ ...momLook, mood: 'sad' }, 120));

  root.innerHTML = gx(`
  <div class="mg">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span class="mg-time">⏱️ <b id="mg-t">${ar(DUR)}</b></span>
      <span class="mg-coins">🪙 <b id="mg-c">٠</b></span>
      <span class="mg-mom" id="mg-m">🔍</span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <canvas id="mg-cv"></canvas>
    <div class="mg-btns">
      <button class="mg-b jump" data-mg="jump">🦘<small>[نط|نطي]</small></button>
      <p class="mg-help">[اسحب|اسحبي] إصبعك على البيت عشان [تتحرك|تتحركين]</p>
      <button class="mg-b hide" data-mg="hide" disabled>🙈<small>[تخبّى|تخبّي]</small></button>
    </div>
    <div class="mg-over" id="mg-over"></div>
  </div>`, g);

  const cv = root.querySelector('#mg-cv');
  const ctx = cv.getContext('2d');
  const $t = root.querySelector('#mg-t');
  const $c = root.querySelector('#mg-c');
  const $m = root.querySelector('#mg-m');
  const $over = root.querySelector('#mg-over');
  const $hideBtn = root.querySelector('[data-mg=hide]');
  let W = 0, H = 0, ts = 30, dpr = 1;
  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ts = Math.min(W / COLS, 56);
  }
  window.addEventListener('resize', resize);
  // لما ينلف الجوال: نعيد القياس بعد ما تخلص الشاشة لفتها عشان الرسم ما ينمط
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null; ro?.observe(cv);

  // ---------- الحالة ----------
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes("dbg")) window.__bath = () => S; // للاختبار فقط
  const mod = forced ? MODS.find((x) => x.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
  let S;
  function reset() {
    const toyN = mod?.key === 'toys' ? 14 : 7;
    const spots = free.filter(([x, y]) => !(y <= 3 && x <= 5) && !(y >= 17 && x >= 4 && x <= 8));
    const shuffled = spots.sort(() => Math.random() - 0.5);
    S = {
      t: 0, state: 'count', count: 3.2, over: false,
      p: { x: 6.5, y: 18.5, vx: 0, vy: 0, z: 0, jumpT: 0, stun: 0, hidden: null, face: 1, hideT: 0 },
      m: { x: 3.5, y: 2.5, state: 'search', target: null, path: [], pathT: 0, stun: 0, say: T('يا %n%! الحمام جاهز!'), sayT: 2.5, lastSeen: null, checks: [], sawHide: false },
      toys: shuffled.slice(0, toyN).map(([x, y]) => ({ x: x + 0.5, y: y + 0.5, e: pick(TOYS) })),
      coins: [], stats: { coins: 0, close: 0, trips: 0, momTrips: 0, jumps: 0, hides: 0, goodHides: 0 },
      nearFlag: false, broT: 8 + Math.random() * 6, shake: 0, parts: [],
    };
    for (let i = 0; i < 3; i++) spawnCoin();
  }
  function spawnCoin() {
    for (let k = 0; k < 40; k++) {
      const [x, y] = pick(free);
      if (S.toys.some((t) => Math.floor(t.x) === x && Math.floor(t.y) === y) || S.coins.some((c) => Math.floor(c.x) === x && Math.floor(c.y) === y)) continue;
      if (Math.hypot(x + 0.5 - S.p.x, y + 0.5 - S.p.y) < 3) continue;
      S.coins.push({ x: x + 0.5, y: y + 0.5, b: Math.random() * 6 });
      return;
    }
  }

  // ---------- الإدخال ----------
  const keys = {};
  const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  const onKey = (e, v) => {
    keys[e.key.toLowerCase()] = v;
    if (v && e.key === ' ') act('jump');
    if (v && e.key.toLowerCase() === 'e') act('hide');
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
  };
  const kd = (e) => onKey(e, true);
  const ku = (e) => onKey(e, false);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  cv.addEventListener('pointerdown', (e) => {
    if (joy.id !== null) return;
    joy.id = e.pointerId; joy.ox = e.offsetX; joy.oy = e.offsetY; joy.dx = 0; joy.dy = 0;
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joy.id) return;
    let dx = e.offsetX - joy.ox, dy = e.offsetY - joy.oy;
    const d = Math.hypot(dx, dy), R = 55;
    if (d > R) { joy.ox += dx * (1 - R / d); joy.oy += dy * (1 - R / d); dx = e.offsetX - joy.ox; dy = e.offsetY - joy.oy; }
    joy.dx = dx / R; joy.dy = dy / R;
  });
  const endJoy = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.dx = joy.dy = 0; } };
  cv.addEventListener('pointerup', endJoy);
  cv.addEventListener('pointercancel', endJoy);
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-mg]'); if (b && !b.disabled) act(b.dataset.mg); });
  root.addEventListener('pointerdown', (e) => { const b = e.target.closest('.mg-b'); if (b) { e.preventDefault(); if (!b.disabled) act(b.dataset.mg); b.dataset.pd = '1'; } }, { passive: false });

  function act(a) {
    if (a === 'exit') return stop(true);
    if (a === 'again') { $over.innerHTML = ''; $over.className = 'mg-over'; reset(); return; }
    if (S.state !== 'play') return;
    const p = S.p;
    if (a === 'jump' && !p.hidden && p.z === 0 && p.stun <= 0) { p.jumpT = 0.55; S.stats.jumps++; }
    if (a === 'hide') {
      if (p.hidden) { unhide(); return; }
      const h = nearHide();
      if (h) {
        p.hidden = h; p.x = h[0] + 0.5; p.y = h[1] + 0.5; S.stats.hides++;
        // إذا أمك شافتك وانت [تتخبى|تتخبين] من قريب تعرف مكانك
        S.m.sawHide = seesPlayer(true) && Math.hypot(p.x - S.m.x, p.y - S.m.y) < 4.5;
        p.hideT = 0;
        puff(p.x, p.y, '💨');
      }
    }
  }
  // ضغطة الزر تشتغل من pointerdown، فنلغي الـclick اللي بعدها
  root.addEventListener('click', (e) => { const b = e.target.closest('.mg-b'); if (b && b.dataset.pd) { e.stopImmediatePropagation(); delete b.dataset.pd; } }, true);

  const nearHide = () => HIDES.find(([x, y]) => Math.hypot(x + 0.5 - S.p.x, y + 0.5 - S.p.y) < 0.8);
  function unhide() { S.p.hidden = null; S.p.hideT = 0; }

  // ---------- الحركة والتصادم ----------
  const R = 0.3;
  function blocked(x, y) {
    return solid(Math.floor(x - R), Math.floor(y - R)) || solid(Math.floor(x + R), Math.floor(y - R)) || solid(Math.floor(x - R), Math.floor(y + R)) || solid(Math.floor(x + R), Math.floor(y + R));
  }
  function moveCircle(o, dx, dy) {
    if (!blocked(o.x + dx, o.y)) o.x += dx;
    if (!blocked(o.x, o.y + dy)) o.y += dy;
  }
  function los(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 4);
    for (let i = 1; i < n; i++) { const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n; if (solid(Math.floor(x), Math.floor(y))) return false; }
    return true;
  }
  function seesPlayer(ignoreHidden = false) {
    const p = S.p, m = S.m;
    if (p.hidden && !ignoreHidden) return false;
    const range = mod?.key === 'dark' ? 3.2 : 7.5;
    const d = Math.hypot(p.x - m.x, p.y - m.y);
    return d < range && los(m.x, m.y, p.x, p.y);
  }
  function path(fx, fy, tx, ty) {
    const sx = Math.floor(fx), sy = Math.floor(fy), gxx = Math.floor(tx), gyy = Math.floor(ty);
    if (solid(gxx, gyy)) return [];
    const prev = new Map(), q = [[sx, sy]], key = (x, y) => y * COLS + x;
    prev.set(key(sx, sy), null);
    while (q.length) {
      const [x, y] = q.shift();
      if (x === gxx && y === gyy) break;
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + ax, ny = y + ay, k = key(nx, ny);
        if (solid(nx, ny) || prev.has(k)) continue;
        prev.set(k, [x, y]); q.push([nx, ny]);
      }
    }
    const out = []; let c = [gxx, gyy];
    if (!prev.has(key(gxx, gyy))) return [];
    while (c) { out.unshift(c); c = prev.get(key(c[0], c[1])); }
    return out.slice(1);
  }
  const say = (kind) => { S.m.say = T(pick(MOM_SAY[kind])); S.m.sayT = 2.2; };
  const puff = (x, y, e) => S.parts.push({ x, y, e, t: 0.9 });

  // ---------- التحديث ----------
  function update(dt) {
    if (S.state === 'count') { S.count -= dt; if (S.count <= 0) S.state = 'play'; return; }
    if (S.state !== 'play') return;
    S.t += dt;
    const p = S.p, m = S.m;
    const left = DUR - S.t;
    if (left <= 0) return finish(true);

    // اللاعب
    let ix = joy.dx, iy = joy.dy;
    if (keys.arrowleft || keys.a) ix = -1; if (keys.arrowright || keys.d) ix = 1;
    if (keys.arrowup || keys.w) iy = -1; if (keys.arrowdown || keys.s) iy = 1;
    const il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    if (p.hidden && il > 0.5) unhide();
    if (p.jumpT > 0) { p.jumpT -= dt; p.z = Math.sin(Math.max(0, p.jumpT) / 0.55 * Math.PI); if (p.jumpT <= 0) p.z = 0; }
    if (p.stun > 0) p.stun -= dt;
    else if (!p.hidden && il > 0.15) {
      const sp = 4.3 * (p.z > 0 ? 1.1 : 1);
      moveCircle(p, ix * sp * dt, iy * sp * dt);
      if (Math.abs(ix) > 0.2) p.face = ix > 0 ? 1 : -1;
    }
    // ألعاب على الأرض
    if (!p.hidden && p.z === 0 && p.stun <= 0) for (const t of S.toys) if (Math.hypot(t.x - p.x, t.y - p.y) < 0.45) { p.stun = 0.75; S.stats.trips++; puff(p.x, p.y - 0.6, '💫'); t.x += (Math.random() - 0.5) * 0.6; break; }
    // الريالات
    for (const c of S.coins) if (!p.hidden && Math.hypot(c.x - p.x, c.y - p.y) < 0.6) { c.got = true; S.stats.coins++; puff(c.x, c.y, '+١'); }
    if (S.coins.some((c) => c.got)) { S.coins = S.coins.filter((c) => !c.got); spawnCoin(); $c.textContent = ar(S.stats.coins); }

    // عداد العطسة: الغبار يدغدغ خشمك إذا طولت في المخبأ
    if (p.hidden) {
      p.hideT += dt;
      if (p.hideT >= SNEEZE) {
        p.hideT = 0; puff(p.x, p.y - 0.9, '🤧'); S.shake = 0.2;
        m.lastSeen = { x: p.x, y: p.y }; m.sawHide = true; m.state = 'hunt'; m.path = []; m.pathT = 0; m.wait = 0;
        S.m.say = T(pick(MOM_SAY.sneeze)); S.m.sayT = 2;
      }
    }

    // أخوك الفتّان
    if (mod?.key === 'bro') { S.broT -= dt; if (S.broT <= 0) { S.broT = 9 + Math.random() * 6; m.lastSeen = { x: p.x, y: p.y }; m.state = 'hunt'; m.sawHide = !!p.hidden; m.path = []; S.m.say = T(pick(MOM_SAY.bro)); S.m.sayT = 1.8; puff(p.x, p.y - 1, '📣'); } }

    // الأم
    if (m.sayT > 0) m.sayT -= dt;
    if (m.stun > 0) { m.stun -= dt; return after(); }
    if (m.wait > 0) { m.wait -= dt; return after(); }
    const sees = seesPlayer();
    if (sees) {
      if (m.state !== 'chase') { say('chase'); m.wait = 0.45; puff(m.x, m.y - 1.1, '❗'); }
      m.state = 'chase'; m.lastSeen = { x: p.x, y: p.y };
    } else if (m.state === 'chase') {
      m.state = 'hunt'; m.path = []; m.pathT = 0;
      if (p.hidden && !m.sawHide) { S.stats.goodHides++; say('lost'); }
    }
    m.pathT -= dt;
    let tx, ty;
    if (m.state === 'chase') { tx = p.x; ty = p.y; }
    else if (m.state === 'hunt') {
      tx = m.lastSeen.x; ty = m.lastSeen.y;
      if (Math.hypot(tx - m.x, ty - m.y) < 0.4) {
        // ما لقته، تفتش أقرب مكانين تخبي
        if (p.hidden && m.sawHide) { tx = p.x; ty = p.y; }
        else {
          m.state = 'search';
          m.checks = HIDES.slice().sort((a, b) => Math.hypot(a[0] - m.x, a[1] - m.y) - Math.hypot(b[0] - m.x, b[1] - m.y)).slice(0, 2);
          m.target = null;
        }
      }
    }
    if (m.state === 'search') {
      if (!m.target || Math.hypot(m.target[0] + 0.5 - m.x, m.target[1] + 0.5 - m.y) < 0.4) {
        if (m.target && p.hidden && p.hidden[0] === m.target[0] && p.hidden[1] === m.target[1] && !m.sawHide) { S.stats.goodHides++; say('miss'); m.wait = 0.6; puff(m.x, m.y - 1.1, '❓'); }
        else if (m.target && Math.random() < 0.35) say('search');
        m.target = m.checks.length ? m.checks.shift() : Math.random() < 0.55 ? pick(HIDES) : pick(free);
        m.path = []; m.pathT = 0;
      }
      tx = m.target[0] + 0.5; ty = m.target[1] + 0.5;
      if (m.sayT <= 0 && Math.random() < dt * 0.25) say('search');
    }
    if (m.pathT <= 0 || !m.path.length) { m.path = path(m.x, m.y, tx, ty); m.pathT = 0.25; }
    const base = m.state === 'chase' ? 2.6 : m.state === 'hunt' ? 2.5 : 1.9;
    const sp = (base + S.t * 0.018) * (mod?.key === 'fast' ? 1.1 : 1);
    let nx = tx, ny = ty;
    if (m.path.length) { const [cx, cy] = m.path[0]; nx = cx + 0.5; ny = cy + 0.5; if (Math.hypot(nx - m.x, ny - m.y) < 0.15) m.path.shift(); }
    const d = Math.hypot(nx - m.x, ny - m.y);
    if (d > 0.01) { const st = Math.min(d, sp * dt); m.x += ((nx - m.x) / d) * st; m.y += ((ny - m.y) / d) * st; if (Math.abs(nx - m.x) > 0.05) m.face = nx > m.x ? 1 : -1; }
    // الأم تتعثر بالألعاب
    S.toys = S.toys.filter((t) => { if (Math.hypot(t.x - m.x, t.y - m.y) < 0.4) { m.stun = 1.3; if (m.state === 'chase') S.stats.momTrips++; say('trip'); puff(m.x, m.y - 0.8, '💥'); S.shake = 0.3; return false; } return true; });
    return after();
  }
  function after() {
    const p = S.p, m = S.m;
    const dist = Math.hypot(p.x - m.x, p.y - m.y);
    // لقتك
    if (dist < 0.55 && (!p.hidden || (m.sawHide && Math.floor(m.x) === Math.floor(p.x) && Math.floor(m.y) === Math.floor(p.y)))) return finish(false);
    // نجاة على الحافة
    if (m.state === 'chase' && dist < 1.4 && !p.hidden) S.nearFlag = true;
    if (S.nearFlag && (dist > 3 || m.state !== 'chase')) { S.nearFlag = false; if (m.stun <= 0 || dist > 3) { S.stats.close++; puff(p.x, p.y - 1, '😮‍💨'); } }
    if (S.shake > 0) S.shake -= 1 / 60;
    for (const q of S.parts) q.t -= 1 / 60;
    S.parts = S.parts.filter((q) => q.t > 0);
    $hideBtn.disabled = !(p.hidden || nearHide());
    $hideBtn.classList.toggle('on', !!p.hidden);
    $t.textContent = ar(Math.max(0, Math.ceil(DUR - S.t)));
    $m.textContent = m.stun > 0 ? '😵' : m.state === 'chase' ? '😠' : m.state === 'hunt' ? '👀' : '🔍';
  }

  // ---------- الرسم ----------
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#fbf3e6'; c.fillRect(0, 0, W, H);
    const worldW = COLS * ts, worldH = ROWS * ts;
    const ox = (W - worldW) / 2;
    let camY = worldH <= H ? -(H - worldH) / 2 : Math.max(0, Math.min(worldH - H, S.p.y * ts - H * 0.55));
    const sh = S.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    c.save(); c.translate(ox + sh, -camY);
    // الغرف
    for (const [x, y, w, h, col, label] of ZONES) {
      c.fillStyle = col; c.fillRect(x * ts, y * ts, w * ts, h * ts);
      c.strokeStyle = 'rgba(58,42,32,.07)'; c.lineWidth = 1;
      for (let i = 0; i <= w; i++) { c.beginPath(); c.moveTo((x + i) * ts, y * ts); c.lineTo((x + i) * ts, (y + h) * ts); c.stroke(); }
      for (let j = 0; j <= h; j++) { c.beginPath(); c.moveTo(x * ts, (y + j) * ts); c.lineTo((x + w) * ts, (y + j) * ts); c.stroke(); }
      if (label) { c.font = `700 ${ts * 0.34}px Marhey, Tajawal, sans-serif`; c.fillStyle = 'rgba(58,42,32,.35)'; c.textAlign = 'center'; c.fillText(label, (x + w / 2) * ts, (y + h) * ts - ts * 0.18); }
    }
    // الأبواب والممرات اللي برا الغرف
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (MAP[y][x] === '.' && !ZONES.some(([zx, zy, zw, zh]) => x >= zx && x < zx + zw && y >= zy && y < zy + zh)) { c.fillStyle = '#ead9bf'; c.fillRect(x * ts, y * ts, ts, ts); }
    // الجدران
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (MAP[y][x] === '#') {
      c.fillStyle = '#8a6a55'; c.fillRect(x * ts, y * ts, ts + 0.5, ts + 0.5);
      c.fillStyle = '#a7846b'; c.fillRect(x * ts, y * ts, ts + 0.5, ts * 0.35);
    }
    // الأثاث
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x, y, w, h, col, e] of DECOR) {
      rr(c, x * ts + 3, y * ts + 3, w * ts - 6, h * ts - 6, 8, col);
      c.font = `${Math.min(w, h) * ts * 0.62}px sans-serif`; c.fillText(e, (x + w / 2) * ts, (y + h / 2) * ts + 1);
    }
    // أماكن التخبي
    const nh = S.state === 'play' && !S.p.hidden ? nearHide() : null;
    for (const h of HIDES) {
      const [x, y, e] = h;
      const cx = (x + 0.5) * ts, cy = (y + 0.5) * ts;
      c.save();
      if (nh === h) { c.fillStyle = 'rgba(140,196,90,.45)'; c.beginPath(); c.arc(cx, cy, ts * 0.55, 0, 7); c.fill(); }
      c.setLineDash([4, 4]); c.strokeStyle = 'rgba(58,42,32,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, ts * 0.45, 0, 7); c.stroke();
      c.restore();
      const wob = S.p.hidden === h ? Math.sin(now / 90) * 2 : 0;
      c.font = `${ts * 0.7}px sans-serif`; c.fillText(e, cx + wob, cy);
      if (S.p.hidden === h) {
        c.font = `${ts * 0.34}px sans-serif`; c.fillText('👀', cx, cy - ts * 0.62);
        const k = Math.min(1, S.p.hideT / SNEEZE), bw = ts * 0.8;
        rr(c, cx - bw / 2, cy - ts * 0.42, bw, ts * 0.1, 3, 'rgba(58,42,32,.25)', false);
        if (k > 0.02) rr(c, cx - bw / 2, cy - ts * 0.42, bw * k, ts * 0.1, 3, k > 0.75 ? '#e2574c' : k > 0.45 ? '#f0a742' : '#8cc45a', false);
      }
    }
    // الألعاب والريالات
    for (const t of S.toys) { c.font = `${ts * 0.5}px sans-serif`; c.fillText(t.e, t.x * ts, t.y * ts); }
    for (const k of S.coins) {
      const b = Math.sin(now / 250 + k.b) * ts * 0.06;
      c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(k.x * ts, k.y * ts + ts * 0.22, ts * 0.18, ts * 0.06, 0, 0, 7); c.fill();
      c.fillStyle = '#f3d14b'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(k.x * ts, k.y * ts + b, ts * 0.2, 0, 7); c.fill(); c.stroke();
      c.fillStyle = INK; c.font = `700 ${ts * 0.22}px Tajawal, sans-serif`; c.fillText('ر', k.x * ts, k.y * ts + b + 1);
    }
    // الشخصيات بالترتيب حسب y
    const ents = [{ k: 'm', y: S.m.y }, { k: 'p', y: S.p.y }].sort((a, b) => a.y - b.y);
    for (const e of ents) e.k === 'p' ? drawKid(c, now) : drawMom(c, now);
    for (const q of S.parts) { c.globalAlpha = Math.min(1, q.t * 2); c.font = `700 ${ts * 0.45}px Marhey, sans-serif`; c.fillStyle = '#2e6b12'; c.fillText(q.e, q.x * ts, (q.y - (0.9 - q.t)) * ts); c.globalAlpha = 1; }
    // ظلام
    if (mod?.key === 'dark' && S.state !== 'count') {
      const px = S.p.x * ts, py = S.p.y * ts;
      const gr = c.createRadialGradient(px, py, ts * 1.2, px, py, ts * 3.6);
      gr.addColorStop(0, 'rgba(20,16,30,0)'); gr.addColorStop(1, 'rgba(20,16,30,.88)');
      c.fillStyle = gr; c.fillRect(-ox, camY, W, H);
    }
    c.restore();
    // عصا التحكم
    if (joy.id !== null) {
      c.globalAlpha = 0.5; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(joy.ox, joy.oy, 55, 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(joy.ox + joy.dx * 55, joy.oy + joy.dy * 55, 22, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
    // العد التنازلي
    if (S.state === 'count') {
      c.fillStyle = 'rgba(251,243,230,.6)'; c.fillRect(0, 0, W, H);
      c.fillStyle = INK; c.textAlign = 'center';
      c.font = `700 ${Math.min(W, H) * 0.28}px Marhey, sans-serif`; c.fillText(S.count > 0.2 ? ar(Math.ceil(S.count - 0.2)) : '!', W / 2, H * 0.42);
      c.font = `700 20px Marhey, sans-serif`; c.fillText(T('[اهرب|اهربي] من أمك ٤٥ ثانية!'), W / 2, H * 0.6);
      c.font = `16px Tajawal, sans-serif`; c.fillText(T('[اختف|اختفي] عن عيونها أول، وبعدها [تخبّى|تخبّي]'), W / 2, H * 0.6 + 30);
      if (mod) { c.font = `700 17px Marhey, sans-serif`; c.fillText(`${mod.icon} ${T(mod.name)}`, W / 2, H * 0.6 + 70); c.font = `15px Tajawal, sans-serif`; c.fillText(T(mod.desc), W / 2, H * 0.6 + 96); }
    }
  }
  function drawKid(c, now) {
    const p = S.p;
    if (p.hidden) return;
    const x = p.x * ts, y = p.y * ts;
    const moving = joy.id !== null || keys.arrowleft || keys.arrowright || keys.arrowup || keys.arrowdown;
    const bob = moving && p.stun <= 0 ? Math.abs(Math.sin(now / 90)) * ts * 0.08 : 0;
    const z = p.z * ts * 0.7;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + ts * 0.3, ts * 0.32 * (1 - p.z * 0.3), ts * 0.1, 0, 0, 7); c.fill();
    const s = ts * 1.25;
    c.save(); c.translate(x, y - bob - z); c.scale(p.face, 1);
    c.drawImage(p.stun > 0 ? imgKidSad : imgKid, -s / 2, -s * 0.95, s, s * 140 / 120);
    c.restore();
    if (p.stun > 0) { c.font = `${ts * 0.4}px sans-serif`; c.fillText('💫', x, y - s * 0.95 - z); }
  }
  function drawMom(c, now) {
    const m = S.m;
    const x = m.x * ts, y = m.y * ts;
    const bob = m.stun > 0 ? 0 : Math.abs(Math.sin(now / 110)) * ts * 0.07;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, y + ts * 0.32, ts * 0.38, ts * 0.12, 0, 0, 7); c.fill();
    const s = ts * 1.6;
    c.save(); c.translate(x, y - bob); c.scale(m.face || 1, 1);
    if (m.stun > 0) c.rotate(Math.sin(now / 60) * 0.15);
    c.drawImage(m.state === 'chase' ? imgMomAngry : imgMom, -s / 2, -s * 0.95, s, s * 140 / 120);
    c.restore();
    c.font = `${ts * 0.45}px sans-serif`; c.fillText(m.stun > 0 ? '😵' : '🧽', x + ts * 0.55, y - ts * 0.1 - bob);
    if (m.sayT > 0 && m.say) bubble(c, x, y - s * 0.98, m.say);
  }
  function bubble(c, x, y, txt) {
    c.font = `700 ${Math.max(13, ts * 0.38)}px Marhey, Tajawal, sans-serif`;
    const w = c.measureText(txt).width + 18, h = Math.max(13, ts * 0.38) + 14;
    const bx = Math.max(w / 2 + 4 - (W - COLS * ts) / 2, Math.min(COLS * ts - w / 2 - 4 + (W - COLS * ts) / 2, x));
    rr(c, bx - w / 2, y - h, w, h, 10, '#fff', true);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, bx, y - h / 2 + 1);
  }
  function rr(c, x, y, w, h, r, fill, stroke = true) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
  }

  // ---------- النهاية ----------
  function finish(win) {
    if (S.state === 'done') return;
    S.state = 'done';
    const st = S.stats;
    const secs = Math.min(DUR, Math.floor(S.t));
    const score = secs * 10 + st.coins * 25 + st.close * 15 + st.momTrips * 20 + (win ? 150 : 0);
    if (!win && navigator.vibrate) navigator.vibrate(200);
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.plays++; const best = score > sv.best; if (best) sv.best = score;
    for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    const [nk, line] = pick(END_SAY[win ? 'win' : 'lose']);
    const n = NARRATORS[nk];
    const title = win ? '🎉 [نجيت|نجيتي]!' : '🛁 [انمسكت|انمسكتي]!';
    const sub = win ? 'أمك استسلمت… لين بكرة.' : `أمك لقتك بعد ${ar(secs)} ثانية، والشامبو بعيونك.`;
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card ${win ? 'win' : 'lose'}">
        <h2>${title}</h2>
        <p>${sub}</p>
        <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <div class="mg-stats">
          <span>⏱️ ${ar(secs)} ث</span><span>🪙 ${ar(st.coins)}</span><span>😮‍💨 ${ar(st.close)} نجاة على الحافة</span><span>🙈 ${ar(st.goodHides)} تخبية ناجحة</span><span>💥 أمك تعثرت ${ar(st.momTrips)}</span>
        </div>
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, nm]) => `<span>${i} ${nm}</span>`).join('') : '<span>🙂 للحين ما بان شي… [العب|العبي] مرة ثانية</span>'}</div>
        <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
        <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مرة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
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
  if (mod) root.querySelector('#mg-mod').textContent = `${mod.icon} ${gx(mod.name, g)}`;
  requestAnimationFrame(() => { resize(); raf = requestAnimationFrame(loop); });
  return { stop, debug: () => S };
}
