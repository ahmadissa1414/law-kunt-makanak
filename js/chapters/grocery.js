// فصل الطفولة، اللعبة الثانية: «مشوار البقالة».
// أمك تعطيك قائمة و١٠ ريال: [تحفظ|تحفظين] القائمة، و[تلف|تلفين] في الممرات، و[تحاسب|تحاسبين] عند أبو سعيد.
// الصفات تتكون من طريقة لعبك وتنحفظ مع صفات «موعد الحمام».
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const DUR = 80;
const CASH = 10;
const INK = '#3a2a20';

// البقالة: # جدار، D الباب، . أرضية
const MAP = [
  '#############',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '#...........#',
  '###D#########',
];
const COLS = MAP[0].length;
const ROWS = MAP.length;

// رفوف وأثاث ما ينمشى فوقه: x, y, w, h, لون, إيموجي
const DECOR = [
  [3, 3, 2, 4, '#c99a6b', ''], [8, 3, 2, 4, '#c99a6b', ''],
  [3, 9, 2, 3, '#c99a6b', ''], [8, 9, 2, 3, '#c99a6b', ''],
  [8, 15, 3, 1, '#e8b86b', '🧾'], [11, 15, 1, 2, '#cfe6f2', '🍦'],
];

// الأغراض: إيموجي، اسم، سعر، إغراء؟
const ITEMS = {
  milk: ['🥛', 'حليب', 3], laban: ['🥛', 'لبن', 2], cheese: ['🧀', 'جبن', 4], yogurt: ['🍶', 'زبادي', 2], juice: ['🧃', 'عصير', 2],
  eggs: ['🥚', 'بيض', 4], bread: ['🫓', 'خبز', 1], samoli: ['🥖', 'صامولي', 2], toast: ['🍞', 'توست', 3], tea: ['🍵', 'شاي', 4],
  water: ['💧', 'موية', 1], tomato: ['🍅', 'طماط', 2], cucumber: ['🥒', 'خيار', 2], onion: ['🧅', 'بصل', 2], lemon: ['🍋', 'ليمون', 1],
  banana: ['🍌', 'موز', 3], apple: ['🍎', 'تفاح', 3], rice: ['🍚', 'رز', 5], ketchup: ['🥫', 'كاتشب', 3],
  chips: ['🍟', 'بطاطس', 2, 1], choco: ['🍫', 'شوكولاتة', 2, 1], lolly: ['🍭', 'مصاصة', 1, 1], icecream: ['🍦', 'آيسكريم', 3, 1], gum: ['🍬', 'حلاوة', 1, 1],
};
const REG = Object.keys(ITEMS).filter((k) => !ITEMS[k][3]);
const TEMPT = Object.keys(ITEMS).filter((k) => ITEMS[k][3]);
const FR_IDS = ['milk', 'laban', 'cheese', 'yogurt', 'juice'];
const SH_IDS = REG.filter((k) => !FR_IDS.includes(k));
// البديل إذا الشي خلص، والشبيه اللي يلخبط
const ALT = { milk: 'laban', laban: 'milk', bread: 'samoli', samoli: 'bread', toast: 'samoli', cheese: 'yogurt', yogurt: 'laban', juice: 'water', water: 'juice' };
const TWINS = [['milk', 'laban'], ['bread', 'samoli', 'toast']];

const FRIDGE = [[2, 1], [4, 1], [6, 1], [8, 1], [10, 1]];
const SHELF = [[2, 4], [2, 6], [5, 3], [5, 5], [7, 4], [7, 6], [10, 3], [10, 5], [2, 10], [5, 9], [5, 11], [7, 10], [10, 9], [10, 11]];
const TSLOT = [[7, 14], [11, 14], [1, 8], [11, 8]];
const TILL = { x: 9.5, y: 14.5 };
const SAEED_HOME = { x: 9.5, y: 16.4 };
const DOOR = { x: 3.5, y: 16.4 };

const MODS = [
  { key: 'call', icon: '📞', name: 'أمك بتتصل', desc: 'بتغير رأيها وانت[|ي] في نص المشوار.' },
  { key: 'out', icon: '❌', name: 'شي خلص!', desc: 'واحد من الأغراض خلص. [دوّر|دوّري] البديل.' },
  { key: 'rival', icon: '👦', name: 'ولد الجيران', desc: 'يسابقك على آخر علبة!' },
  { key: 'chatty', icon: '🗣️', name: 'أبو سعيد رايق', desc: 'طالع من الكاشير يسولف… [انتبه|انتبهي] لا يمسكك.' },
];

const SAY = {
  call: ['لا، [جب|جيبي] %b% مو %a%!', 'غيرت رأيي، [خذ|خذي] %b% بدال %a%.', 'نسيت أقول لك، %b% مو %a%!', 'أبوك يقول يبي %b%، خلك من %a%.'],
  out: ['خلص %A%! [خذ|خذي] %b% بداله.', '%A% خلص من الصبح، [خذ|خذي] %b%.', 'آخر %a% راح أمس… عندي %b% طازج.'],
  rivalGo: ['سبقتك! 🏃', 'أمي قالت لي أجيب نفس الشي!', 'اللي يوصل أول ياخذ!'],
  rivalWin: ['آخر وحدة! 😜', 'حقي! حقي!', 'يا سلام عليّ!'],
  rivalLose: ['😤 [سبقتني|سبقتيني]!', 'مو مشكلة… بكرة أسبقك.', 'أمي بتهاوشني 😭'],
  chat: ['تعرف إن أبوك كان يشتري مني وهو بعمرك؟', 'سلم لي على جدك أبو قرشين!', 'الطماط اليوم غالي… الله المستعان.', 'كبرت[|ي] ما شاء الله! كم عمرك؟', 'أمس جاني واحد يبي حليب بالفراولة!', 'هالقطوة اسمها مشمش، لا [تخاف|تخافين] منها.', 'زمان كان الخبز بربع ريال، تصدق[|ين]؟'],
  back: ['جاي جاي!', 'لحظة يا بطل[|ة]!', 'وصلت وصلت!'],
  over: ['الفلوس ما تكفي يا بطل[|ة]! [رجّع|رجّعي] شي.', 'عشرة ريال ما تكفي كل هذا! [شيل|شيلي] شي.'],
  okRight: ['تمام.', 'زين.', 'الله يحفظك.'],
  caught: ['والله صدقت! ما شاء الله عليك.', 'أوه! عيونك عيون صقر.', 'صح، غلطت. الله يبارك فيك.'],
  falseAlarm: ['لا والله صح، [ركّز|ركّزي] يا بطل[|ة].', '[احسبها|احسبيها] مرة ثانية… صح!'],
  chgOk: ['صح! [خذ|خذي] الكيس.', 'برافو! شاطر[|ة].', 'ما شاء الله، حاسب[|ة] ممتاز[|ة].'],
  chgBad: ['لا، الباقي %x% ريال.', 'غلط… الباقي %x% يا بطل[|ة].'],
};

const MOM = {
  perfect: ['ما شاء الله! من اليوم انت[|ي] [المسؤول|المسؤولة] عن المقاضي.', 'كل شي صح؟! مين ساعدك؟ 🤨', 'هذا [ولدي|بنتي]! [تعال|تعالي] أبوسك.', 'تمام التمام… والباقي؟ [هاته|هاتيه].'],
  wrong: ['%g%؟ أنا قلت %w%! قريب… بس لا.', '[جبت|جبتي] %g% بدال %w%؟ الله يهديك.', '%w% يا %n%، مو %g%! يلا نمشيها.'],
  miss: ['وين %W%؟ [نسيته|نسيتيه]؟', 'كل شي إلا %W%… طيب العشا بدونه.', '%w%؟ لا [تقول لي ما لقيته|تقولين لي ما لقيتيه]!'],
  alt: ['%g% بدال %w%؟ تصرف[|ت] صح 👍', '[جبت|جبتي] البديل؟ هذا التفكير!'],
  tempt: ['%g%؟ هذا مو بالقائمة 😏', 'و%g%؟ من سمح لك؟', '%g% من فلوسي؟! نتفاهم بعدين.'],
  extra: ['و%g% ليش؟ ما طلبته.', '%g%؟ عندنا منه كرتون!'],
  late: ['وينك كل هذا؟! كنت بطلع أدورك.', 'ساعة في البقالة؟! الخبز برد.', 'أبو سعيد اتصل يقول «[ولدك|بنتك] للحين يلف في المحل».'],
  silent: ['أبو سعيد غلط و[سكتّ|سكتّي]؟ لازم [ترجع|ترجعين] له الريال.'],
};

const END_SAY = {
  win: [
    ['qurshain', '[رجعت بباقي؟ هذا حفيدي!|رجعتي بباقي؟ هذي حفيدتي!]'],
    ['maqult', 'ما قلت لك؟ البقالة أسهل من الحمام.'],
    ['areef', 'نصيحة خبير: [امش|امشي] على حافة الممر، القطاوة تحب النص.'],
    ['jadda', 'زمان كنا نروح للدكان بقرش ونرجع بكيس… يلا، [أحسنت|أحسنتي].'],
    ['trend', 'فلوق «مشواري للبقالة» جاهز، بس [ابتسم|ابتسمي] للكاميرا.'],
    ['wasfa', 'الموز فيه بوتاسيوم والبيض فيه بروتين… المرة الجاية [خذ|خذي] خيار بعد.'],
    ['law', 'لو كنت أعرف الحساب زيك أيام زمان، كان صرت تاجر.'],
    ['oloom', 'أبو سعيد يقول عنك «[ولد شاطر|بنت شاطرة]». سمعته بنفسي.'],
  ],
  lose: [
    ['maqult', 'ما قلت لك [اكتب|اكتبي] القائمة؟'],
    ['law', 'لو [رحت|رحتي] بدري شوي… كان الخبز للحين حار.'],
    ['oloom', 'أمك تدور عليك من الشباك من ربع ساعة. أنا شفت.'],
    ['qurshain', '[ضيعت|ضيعتي] الوقت، والوقت فلوس، والفلوس… وين الباقي؟'],
    ['jadda', 'لا [تزعل|تزعلين]، أنا مرة رجعت من الدكان بدجاجة حية بدال البيض.'],
    ['areef', 'المرة الجاية [سجل|سجلي] القائمة بصوتك. حيلة محترفين.'],
    ['trend', 'مقطع «[ضعت|ضعتي] في البقالة» جاب مليون مشاهدة.'],
    ['wasfa', 'نسيان؟ [كل|كلي] جوز ولوز، يقوي الذاكرة.'],
  ],
  silent: [['qurshain', 'أحب التوفير… بس الريال اللي مو حقك ما فيه بركة. الأمانة أغلى يا [ولدي|بنتي].']],
};

const TRAITS = [
  ['memory', '🧠', 'ذاكرة حديد', (s) => s.allOk && s.peeks === 0],
  ['honest', '🤝', '[أمين|أمينة]', (s) => s.honest],
  ['saver', '🪙', '[حويش|حويشة]', (s) => s.allOk && s.tempt === 0 && s.change >= 2],
  ['spender', '🍫', '[مبذر|مبذرة]', (s) => s.tempt >= 2],
  ['math', '🧮', 'شاطر[|ة] حساب', (s) => s.totalOk && s.changeOk],
  ['fast', '⚡', '[سريع|سريعة]', (s) => s.allOk && s.left >= 20],
  ['rush', '😅', '[متسرع|متسرعة]', (s) => s.trips >= 3],
];

const svgImg = (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
const em = (id) => ITEMS[id][0];
const nm = (id) => ITEMS[id][1];
const pr = (id) => ITEMS[id][2];
const def = (id) => 'ال' + ITEMS[id][1];
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const twinOf = (id) => (TWINS.find((t) => t.includes(id)) || []).filter((x) => x !== id);

export function startGrocery(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const fill = (s, o) => String(s).replace(/%(\w)%/g, (_, k) => o[k] ?? '');

  const SOLID = MAP.map((r) => [...r].map((c) => c !== '.'));
  for (const [x, y, w, h] of DECOR) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) SOLID[y + j][x + i] = true;
  const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS || SOLID[ty][tx];
  const slotTiles = [...FRIDGE, ...SHELF, ...TSLOT];
  const free = [];
  for (let y = 1; y < ROWS - 1; y++) for (let x = 0; x < COLS; x++) if (!solid(x, y) && !slotTiles.some(([a, b]) => a === x && b === y)) free.push([x, y]);

  const kidLook = { ...(opts.look || defaultLook(g, 7)), gender: g, age: 7, mood: 'happy', glasses: false, acc: null, beard: 0 };
  if (g === 'm') kidLook.head = 'none';
  const imgKid = svgImg(avatar(kidLook, 120));
  const imgKidSad = svgImg(avatar({ ...kidLook, mood: 'sad' }, 120));
  const momLook = { ...defaultLook('f', 36), skin: kidLook.skin ?? 1, scarf: 4 };
  const imgSaeed = svgImg(avatar({ ...defaultLook('m', 55), skin: 2, head: 'ghutra', beard: 2 }, 120));
  const imgRival = svgImg(avatar({ ...defaultLook('m', 8), skin: 0, hair: 1, head: 'none' }, 120));
  const imgShop = svgImg(avatar({ ...defaultLook('f', 45), skin: 2, scarf: 1 }, 120));

  root.innerHTML = gx(`
  <div class="mg">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="mg-t">${ar(DUR)}</b></span>
      <span id="mg-money">💵 <b>${ar(CASH)}</b></span>
      <span>🛍️ <b id="mg-bag">٠</b></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <canvas id="mg-cv"></canvas>
    <div class="mg-btns">
      <button class="mg-b peek" data-mg="peek">📝<small>القائمة</small></button>
      <p class="mg-help">[اسحب|اسحبي] إصبعك، و[وقف|وقفي] على الغرض عشان [تاخذه|تاخذينه]</p>
      <button class="mg-b take" data-mg="take" disabled>🛒<small id="mg-take">خذ</small></button>
    </div>
    <div class="mg-over" id="mg-over"></div>
  </div>`, g);

  const cv = root.querySelector('#mg-cv');
  const ctx = cv.getContext('2d');
  const $t = root.querySelector('#mg-t');
  const $money = root.querySelector('#mg-money');
  const $bag = root.querySelector('#mg-bag');
  const $over = root.querySelector('#mg-over');
  const $take = root.querySelector('[data-mg=take]');
  const $takeL = root.querySelector('#mg-take');
  const $peek = root.querySelector('[data-mg=peek]');
  let W = 0, H = 0, ts = 30, dpr = 1;
  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ts = Math.min(W / COLS, (H - 50) / ROWS, 56);
  }
  window.addEventListener('resize', resize);
  // لما ينلف الجوال: نعيد القياس بعد ما تخلص الشاشة لفتها عشان الرسم ما ينمط
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null; ro?.observe(cv);

  // ---------- الحالة ----------
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__groc = () => S;
  let mod = null;
  let S;
  function makeList(n, needAlt) {
    for (let k = 0; k < 300; k++) {
      const ids = shuffle(REG).slice(0, n);
      const sum = ids.reduce((a, i) => a + pr(i), 0);
      const grp = ids.map((i) => TWINS.findIndex((t) => t.includes(i))).filter((x) => x >= 0);
      if (sum <= n + 5 && new Set(grp).size === grp.length && (!needAlt || ids.some((i) => ALT[i] && !ids.includes(ALT[i])))) return ids;
    }
    return ['bread', 'milk', 'eggs'];
  }
  function reset() {
    mod = forced ? MODS.find((x) => x.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    root.querySelector('#mg-mod').textContent = mod ? `${mod.icon} ${gx(mod.name, g)}` : '';
    const plays = loadChild().groc?.plays || 0;
    const n = plays >= 3 && Math.random() < 0.6 ? 4 : 3;
    const list = makeList(n, mod && mod.key !== 'chatty').map((id) => ({ want: id, from: null, altOk: false }));
    const slots = [];
    shuffle(FR_IDS).forEach((id, i) => slots.push({ x: FRIDGE[i][0], y: FRIDGE[i][1], id, gone: false, known: false }));
    shuffle(SH_IDS).forEach((id, i) => slots.push({ x: SHELF[i][0], y: SHELF[i][1], id, gone: false, known: false }));
    shuffle(TEMPT).slice(0, TSLOT.length).forEach((id, i) => slots.push({ x: TSLOT[i][0], y: TSLOT[i][1], id, gone: false, known: false, tempt: true }));
    const fp = shuffle(free.filter(([x, y]) => y > 1 && y < 14 && !(x === 6 && y >= 2 && y <= 12) && y !== 7));
    S = {
      t: 0, state: 'memo', memoT: 10,
      p: { x: DOOR.x, y: DOOR.y, face: 1, stun: 0, slip: 0, sx: 0, sy: 0, lx: 0, ly: -1 },
      list, slots, bag: [],
      cat: { x: 1.5, y: 15.5, path: [], pathT: 0, target: null, cd: 0, face: 1 },
      carts: [
        { x: 6.5, y: 2.5, ax: 'y', min: 2.5, max: 12.5, dir: 1, sp: 1.3 },
        { x: 11.5, y: 7.5, ax: 'x', min: 1.5, max: 11.5, dir: -1, sp: 1.5 },
      ],
      puddles: fp.slice(0, 2).map(([x, y]) => ({ x: x + 0.5, y: y + 0.5, cd: 0 })),
      saeed: { x: SAEED_HOME.x, y: SAEED_HOME.y, path: [], pathT: 0, target: null, chatCd: 4, say: '', sayT: 0, back: false, face: -1 },
      rival: null, rivalT: 5 + Math.random() * 3, callT: 14 + Math.random() * 10, called: false,
      msg: null, peekT: 0, parts: [], shake: 0,
      stats: { peeks: 0, trips: 0, cat: 0, chats: 0 },
      till: null,
    };
    if (mod?.key === 'out') {
      const e = S.list.find((x) => ALT[x.want] && !S.list.some((y) => y.want === ALT[x.want]));
      if (e) { const s = S.slots.find((q) => q.id === e.want); s.gone = true; e.altOk = true; }
    }
    showMemo();
  }

  // ---------- الإدخال ----------
  const keys = {};
  const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  const onKey = (e, v) => {
    keys[e.key.toLowerCase()] = v;
    if (v && (e.key === ' ' || e.key.toLowerCase() === 'e')) act('take');
    if (v && e.key.toLowerCase() === 'q') act('peek');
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
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-mg]'); if (b && !b.disabled) act(b.dataset.mg, b); });
  root.addEventListener('pointerdown', (e) => { const b = e.target.closest('.mg-b'); if (b) { e.preventDefault(); if (!b.disabled) act(b.dataset.mg, b); b.dataset.pd = '1'; } }, { passive: false });
  root.addEventListener('click', (e) => { const b = e.target.closest('.mg-b'); if (b && b.dataset.pd) { e.stopImmediatePropagation(); delete b.dataset.pd; } }, true);

  const nearSlot = () => S.slots.find((s) => Math.hypot(s.x + 0.5 - S.p.x, s.y + 0.5 - S.p.y) < 0.7);
  const nearTill = () => Math.hypot(TILL.x - S.p.x, TILL.y - S.p.y) < 1.3;
  const saeedHome = () => Math.hypot(S.saeed.x - SAEED_HOME.x, S.saeed.y - SAEED_HOME.y) < 0.35;
  const bagSum = () => S.bag.reduce((a, i) => a + pr(i), 0);

  function act(a, el) {
    if (a === 'exit') return stop(true);
    if (a === 'again') { $over.innerHTML = ''; $over.className = 'mg-over'; reset(); return; }
    if (a === 'go' && S.state === 'memo') { startPlay(); return; }
    if (S.state === 'till') return tillAct(a, el);
    if (S.state !== 'play') return;
    const p = S.p;
    if (a === 'peek' && S.peekT <= 0) { S.peekT = 1.6; S.t += 3; S.stats.peeks++; puff(p.x, p.y - 1.2, '-٣ث'); return; }
    if (a !== 'take' || p.stun > 0) return;
    const s = nearSlot();
    if (s) {
      if (s.gone) { discover(s); return; }
      const i = S.bag.indexOf(s.id);
      if (i >= 0) { S.bag.splice(i, 1); puff(p.x, p.y - 1, '↩️'); }
      else { S.bag.push(s.id); puff(p.x, p.y - 1, `${em(s.id)} -${ar(pr(s.id))}`); if (navigator.vibrate) navigator.vibrate(20); }
      hud();
      return;
    }
    if (nearTill() && S.bag.length && saeedHome()) openTill();
  }

  // ---------- مذكرة أمك ----------
  function listHtml(big) {
    return `<div class="gl-memo${big ? ' big' : ''}">${S.list.map((e) => `<span><i>${em(e.want)}</i>${nm(e.want)}</span>`).join('')}</div>`;
  }
  function showMemo() {
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card memo">
        <div class="quote"><div class="frame sm">${avatar(momLook, 54)}</div><div><b>أمك</b><p>«يا %n%، [روح|روحي] البقالة و[جب|جيبي]:»</p></div></div>
        ${listHtml(true)}
        <p>ومعك <b>١٠ ريال</b>… لا [تصرفها|تصرفينها] على الحلاوة!</p>
        ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
        <div class="mg-bar"><i></i></div>
        <div class="mg-actions"><button class="btn big green" data-mg="go">حفظتها! 👍</button></div>
      </div>`);
  }
  function startPlay() {
    $over.className = 'mg-over'; $over.innerHTML = '';
    S.state = 'play';
  }

  // ---------- الحركة ----------
  const R = 0.3;
  function blocked(x, y) {
    return solid(Math.floor(x - R), Math.floor(y - R)) || solid(Math.floor(x + R), Math.floor(y - R)) || solid(Math.floor(x - R), Math.floor(y + R)) || solid(Math.floor(x + R), Math.floor(y + R));
  }
  function moveCircle(o, dx, dy) {
    let hit = false;
    if (!blocked(o.x + dx, o.y)) o.x += dx; else hit = true;
    if (!blocked(o.x, o.y + dy)) o.y += dy; else hit = true;
    return hit;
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
    if (!prev.has(key(gxx, gyy))) return [];
    const out = []; let c = [gxx, gyy];
    while (c) { out.unshift(c); c = prev.get(key(c[0], c[1])); }
    return out.slice(1);
  }
  // يمشي شخص على مسار لهدف، ويرجع true إذا وصل
  function walk(o, tx, ty, sp, dt) {
    o.pathT -= dt;
    if (o.pathT <= 0 || !o.path.length) { o.path = path(o.x, o.y, tx, ty); o.pathT = 0.3; }
    let nx = tx, ny = ty;
    if (o.path.length) { const [cx, cy] = o.path[0]; nx = cx + 0.5; ny = cy + 0.5; if (Math.hypot(nx - o.x, ny - o.y) < 0.12) o.path.shift(); }
    if (!o.path.length) { nx = tx; ny = ty; }
    const d = Math.hypot(nx - o.x, ny - o.y);
    if (d > 0.01) { const st = Math.min(d, sp * dt); o.x += ((nx - o.x) / d) * st; o.y += ((ny - o.y) / d) * st; if (Math.abs(nx - o.x) > 0.05) o.face = nx > o.x ? 1 : -1; }
    return Math.hypot(tx - o.x, ty - o.y) < 0.15;
  }
  const puff = (x, y, e) => S.parts.push({ x, y, e, t: 1 });
  const msg = (who, txt, t = 3.2) => { S.msg = { who, txt: T(txt), t }; };
  function discover(s) {
    if (s.known) return;
    s.known = true;
    const e = S.list.find((x) => x.want === s.id);
    if (e && ALT[s.id]) { e.altOk = true; msg('saeed', fill(pick(SAY.out), { a: nm(s.id), A: def(s.id), b: nm(ALT[s.id]) })); }
    else msg('saeed', `خلص ${nm(s.id)}!`);
  }
  function hud() {
    const left = CASH - bagSum();
    $money.innerHTML = `💵 <b>${ar(Math.abs(left))}${left < 0 ? '-' : ''}</b>`;
    $money.classList.toggle('neg', left < 0);
    $bag.textContent = ar(S.bag.length);
  }

  // ---------- التحديث ----------
  function update(dt) {
    if (S.msg) { S.msg.t -= dt; if (S.msg.t <= 0) S.msg = null; }
    for (const q of S.parts) q.t -= dt;
    S.parts = S.parts.filter((q) => q.t > 0);
    if (S.state === 'memo') {
      S.memoT -= dt;
      if (S.memoT <= 0) startPlay();
      return;
    }
    if (S.state !== 'play') return;
    S.t += dt;
    if (S.peekT > 0) S.peekT -= dt;
    if (S.shake > 0) S.shake -= dt;
    if (DUR - S.t <= 0) return finish('late');
    const p = S.p;

    // اللاعب
    let ix = joy.dx, iy = joy.dy;
    if (keys.arrowleft || keys.a) ix = -1; if (keys.arrowright || keys.d) ix = 1;
    if (keys.arrowup || keys.w) iy = -1; if (keys.arrowdown || keys.s) iy = 1;
    const il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    if (p.slip > 0) {
      p.slip -= dt;
      if (moveCircle(p, p.sx * 5 * dt, p.sy * 5 * dt)) p.slip = 0;
    } else if (p.stun > 0) p.stun -= dt;
    else if (il > 0.15) {
      moveCircle(p, ix * 4 * dt, iy * 4 * dt);
      p.lx = ix / Math.max(il, 0.01); p.ly = iy / Math.max(il, 0.01);
      if (Math.abs(ix) > 0.2) p.face = ix > 0 ? 1 : -1;
    }
    const s = nearSlot();
    if (s && s.gone) discover(s);

    // الموية في الأرض
    for (const q of S.puddles) {
      if (q.cd > 0) q.cd -= dt;
      else if (p.slip <= 0 && p.stun <= 0 && Math.hypot(q.x - p.x, q.y - p.y) < 0.42 && il > 0.15) {
        q.cd = 2.5; p.slip = 0.55; p.sx = p.lx; p.sy = p.ly; p.stun = 0.35; S.stats.trips++; puff(p.x, p.y - 1, '💦');
      }
    }
    // العربيات
    for (const c of S.carts) {
      const k = c.ax;
      c[k] += c.dir * c.sp * dt;
      if (c[k] > c.max) { c[k] = c.max; c.dir = -1; }
      if (c[k] < c.min) { c[k] = c.min; c.dir = 1; }
      if (p.stun <= 0 && p.slip <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 0.62) {
        p.stun = 0.6; S.stats.trips++; puff(p.x, p.y - 1, '💫'); S.shake = 0.25;
        const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1;
        moveCircle(p, (dx / d) * 0.45, (dy / d) * 0.45);
      }
    }
    // القطوة
    const cat = S.cat;
    if (cat.cd > 0) cat.cd -= dt;
    else {
      if (!cat.target || walk(cat, cat.target[0] + 0.5, cat.target[1] + 0.5, 1.6, dt)) { cat.target = pick(free); cat.path = []; }
      if (p.stun <= 0 && p.slip <= 0 && Math.hypot(cat.x - p.x, cat.y - p.y) < 0.55) {
        p.stun = 0.8; S.stats.trips++; S.stats.cat++; cat.cd = 4; puff(p.x, p.y - 1.1, 'مياو! 🐈');
      }
    }
    // أبو سعيد
    const sd = S.saeed;
    if (sd.sayT > 0) sd.sayT -= dt;
    if (sd.chatCd > 0) sd.chatCd -= dt;
    if (mod?.key === 'chatty') {
      const wantHome = Math.hypot(TILL.x - p.x, TILL.y - p.y) < 3.5 && S.bag.length;
      if (wantHome) {
        if (!sd.back && !saeedHome()) { sd.back = true; sd.say = T(pick(SAY.back)); sd.sayT = 1.8; sd.path = []; }
        if (!saeedHome()) walk(sd, SAEED_HOME.x, SAEED_HOME.y, 2.6, dt);
      } else {
        sd.back = false;
        if (!sd.target || walk(sd, sd.target[0] + 0.5, sd.target[1] + 0.5, 1.4, dt)) { sd.target = pick(free); sd.path = []; }
        if (sd.chatCd <= 0 && p.stun <= 0 && Math.hypot(sd.x - p.x, sd.y - p.y) < 0.95) {
          p.stun = 1.9; sd.chatCd = 7; S.stats.chats++; sd.say = T(pick(SAY.chat)); sd.sayT = 2.2; puff(p.x, p.y - 1.1, '💬');
        }
      }
    }
    // أمك تتصل
    if (mod?.key === 'call' && !S.called && S.t >= S.callT) {
      S.called = true;
      const e = S.list.find((x) => !x.from && ALT[x.want] && !S.bag.includes(x.want) && !S.list.some((y) => y.want === ALT[x.want]))
        || S.list.find((x) => !x.from && ALT[x.want] && !S.list.some((y) => y.want === ALT[x.want]));
      if (e) {
        const a = e.want; e.from = a; e.want = ALT[a]; e.altOk = false;
        msg('mom', fill(pick(SAY.call), { a: nm(a), b: nm(e.want) }), 4);
        if (navigator.vibrate) navigator.vibrate([60, 60, 60]);
      }
    }
    // ولد الجيران
    if (mod?.key === 'rival') {
      if (!S.rival && S.t >= S.rivalT) {
        const e = S.list.find((x) => ALT[x.want] && !S.bag.includes(x.want)) || S.list.find((x) => !S.bag.includes(x.want));
        if (e) {
          const slot = S.slots.find((q) => q.id === e.want && !q.gone);
          if (slot) { S.rival = { x: DOOR.x, y: DOOR.y, path: [], pathT: 0, face: 1, slot, e, state: 'go', say: T(pick(SAY.rivalGo)), sayT: 2 }; }
        }
        if (!S.rival) S.rival = { state: 'none' };
      }
      const rv = S.rival;
      if (rv && rv.state !== 'none' && rv.state !== 'gone') {
        if (rv.sayT > 0) rv.sayT -= dt;
        if (rv.state === 'go') {
          if (S.bag.includes(rv.slot.id)) { rv.state = 'leave'; rv.say = T(pick(SAY.rivalLose)); rv.sayT = 2; rv.path = []; }
          else if (walk(rv, rv.slot.x + 0.5, rv.slot.y + 0.5, 2.1, dt)) {
            rv.slot.gone = true; rv.slot.known = true; rv.state = 'leave'; rv.path = [];
            rv.say = T(pick(SAY.rivalWin)); rv.sayT = 2;
            if (ALT[rv.slot.id]) { rv.e.altOk = true; msg('saeed', fill(pick(SAY.out), { a: nm(rv.slot.id), A: def(rv.slot.id), b: nm(ALT[rv.slot.id]) }), 3.6); }
          }
        } else if (rv.state === 'leave' && walk(rv, DOOR.x, DOOR.y, 2.4, dt)) rv.state = 'gone';
      }
    }
    // الأزرار
    const ns = nearSlot();
    if (ns) {
      const has = S.bag.includes(ns.id);
      $take.disabled = p.stun > 0;
      $take.firstChild.textContent = ns.gone ? '❌' : has ? '↩️' : em(ns.id);
      $takeL.textContent = ns.gone ? 'خلص' : has ? T('[رجّع|رجّعي]') : nm(ns.id);
    } else if (nearTill() && S.bag.length) {
      $take.disabled = !saeedHome();
      $take.firstChild.textContent = saeedHome() ? '🧾' : '⏳';
      $takeL.textContent = saeedHome() ? T('[حاسب|حاسبي]') : 'لحظة';
    } else { $take.disabled = true; $take.firstChild.textContent = '🛒'; $takeL.textContent = 'خذ'; }
    $take.classList.toggle('ready', !$take.disabled);
    $peek.disabled = S.peekT > 0;
    $t.textContent = ar(Math.max(0, Math.ceil(DUR - S.t)));
  }

  // ---------- الكاشير ----------
  function openTill() {
    S.state = 'till';
    const sum = bagSum();
    const err = Math.random() < 0.45 ? pick([-2, -1, 1, 2]) : 0;
    S.till = { sum, err, shown: Math.max(1, sum + err), step: sum > CASH ? 'over' : 'total', reply: '', totalOk: false, honest: false, silent: false, paid: sum, changeOk: false };
    tillView();
  }
  function bagRows(removable) {
    return `<div class="gl-bag">${S.bag.map((id) => removable
      ? `<button class="gl-item" data-mg="putback" data-v="${id}"><i>${em(id)}</i>${nm(id)}<b>${ar(pr(id))} ر</b><u>✕</u></button>`
      : `<span class="gl-item"><i>${em(id)}</i>${nm(id)}<b>${ar(pr(id))} ر</b></span>`).join('')}</div>`;
  }
  function tillView() {
    const tl = S.till;
    let body = '';
    if (tl.step === 'over') {
      body = `<p class="gl-say">«${T(pick(SAY.over))}»</p>${bagRows(true)}<p>المجموع <b>${ar(bagSum())}</b> ريال، ومعك ${ar(CASH)} بس. [اضغط|اضغطي] على شي [ترجعه|ترجعينه].</p>`;
    } else if (tl.step === 'total') {
      body = `${tl.reply ? `<p class="gl-say">«${tl.reply}»</p>` : ''}${bagRows(false)}
        <p class="gl-say big">«الحساب <b>${ar(tl.shown)}</b> ريال.»</p>
        <p>[احسبها|احسبيها] بسرعة… صح ولا غلط؟</p>
        <div class="mg-opts two"><button class="btn big green" data-mg="tsay" data-v="ok">✔️ صح</button><button class="btn big" data-mg="tsay" data-v="no">✋ غلطان يا عم!</button></div>`;
    } else if (tl.step === 'change') {
      const right = CASH - tl.paid;
      const opts = new Set([right]);
      for (const d of shuffle([1, -1, 2, -2, 3])) { if (opts.size >= 3) break; if (right + d >= 0) opts.add(right + d); }
      body = `<p class="gl-say">«${tl.reply}»</p>
        <p>[دفعت|دفعتي] <b>${ar(tl.paid)}</b> ريال، و[أعطيته|أعطيتيه] ١٠ ريال.</p>
        <p class="gl-say big">كم الباقي المفروض؟</p>
        <div class="mg-opts">${shuffle([...opts]).map((v) => `<button class="btn big" data-mg="tchg" data-v="${v}">${ar(v)} ريال</button>`).join('')}</div>`;
    } else if (tl.step === 'bye') {
      body = `<p class="gl-say">«${tl.reply}»</p><p>🛍️ الكيس جاهز، و${ar(CASH - tl.paid)} ريال باقي في جيبك.</p>
        <div class="mg-actions"><button class="btn big green" data-mg="thome">🏠 [ارجع|ارجعي] البيت</button></div>`;
    }
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card till"><div class="quote"><div class="frame sm"><img src="${imgSaeed.src}" alt=""></div><div><b>أبو سعيد</b><p>صاحب البقالة</p></div></div>${body}</div>`);
  }
  function tillAct(a, el) {
    const tl = S.till;
    if (a === 'putback' && tl.step === 'over') {
      const i = S.bag.indexOf(el.dataset.v);
      if (i >= 0) S.bag.splice(i, 1);
      hud();
      if (!S.bag.length) { S.state = 'play'; $over.className = 'mg-over'; $over.innerHTML = ''; return; }
      if (bagSum() <= CASH) { const err = tl.err; S.till.sum = bagSum(); S.till.shown = Math.max(1, S.till.sum + err); S.till.paid = S.till.sum; tl.step = 'total'; }
      return tillView();
    }
    if (a === 'tsay' && tl.step === 'total') {
      const ok = el.dataset.v === 'ok';
      if (tl.err === 0) { tl.totalOk = ok; tl.reply = T(pick(ok ? SAY.okRight : SAY.falseAlarm)); tl.paid = tl.sum; }
      else if (!ok) { tl.totalOk = true; tl.honest = tl.err < 0; tl.reply = T(pick(SAY.caught)); tl.paid = tl.sum; }
      else { tl.totalOk = false; tl.silent = tl.err < 0; tl.paid = tl.shown; tl.reply = T(pick(SAY.okRight)); }
      tl.step = 'change';
      return tillView();
    }
    if (a === 'tchg' && tl.step === 'change') {
      const right = CASH - tl.paid;
      tl.changeOk = +el.dataset.v === right;
      tl.reply = T(fill(pick(tl.changeOk ? SAY.chgOk : SAY.chgBad), { x: ar(right) }));
      tl.step = 'bye';
      return tillView();
    }
    if (a === 'thome' && tl.step === 'bye') finish('home');
  }

  // ---------- الرسم ----------
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#fbf3e6'; c.fillRect(0, 0, W, H);
    const worldW = COLS * ts, worldH = ROWS * ts;
    const ox = (W - worldW) / 2;
    const camY = worldH <= H ? -(H - worldH) / 2 : Math.max(0, Math.min(worldH - H, S.p.y * ts - H * 0.55));
    const sh = S.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    c.save(); c.translate(ox + sh, -camY);
    // الأرضية
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (MAP[y][x] !== '.') continue;
      c.fillStyle = (x + y) % 2 ? '#f4ead8' : '#efe2cb'; c.fillRect(x * ts, y * ts, ts + 0.5, ts + 0.5);
    }
    c.fillStyle = 'rgba(232,184,107,.25)'; c.fillRect(7 * ts, 14 * ts, 5 * ts, 3 * ts);
    // الجدران والثلاجات والباب
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const ch = MAP[y][x];
      if (ch === '#') {
        if (y === 0 && x > 0 && x < COLS - 1) {
          c.fillStyle = '#bfe0ef'; c.fillRect(x * ts, 0, ts + 0.5, ts);
          c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x * ts + 3, 4, ts - 6, ts - 8);
        } else { c.fillStyle = '#8a6a55'; c.fillRect(x * ts, y * ts, ts + 0.5, ts + 0.5); c.fillStyle = '#a7846b'; c.fillRect(x * ts, y * ts, ts + 0.5, ts * 0.35); }
      } else if (ch === 'D') {
        c.fillStyle = '#9ccbe0'; c.fillRect(x * ts, y * ts, ts, ts);
        c.font = `${ts * 0.6}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🚪', (x + 0.5) * ts, (y + 0.5) * ts);
      }
    }
    // الرفوف
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x, y, w, h, col, e] of DECOR) {
      rr(c, x * ts + 2, y * ts + 2, w * ts - 4, h * ts - 4, 6, col);
      if (!e) { c.strokeStyle = 'rgba(58,42,32,.35)'; c.lineWidth = 2; for (let j = 1; j < h * 2; j++) { c.beginPath(); c.moveTo(x * ts + 6, (y + j / 2) * ts); c.lineTo((x + w) * ts - 6, (y + j / 2) * ts); c.stroke(); } }
      else { c.font = `${Math.min(w, h) * ts * 0.6}px sans-serif`; c.fillText(e, (x + w / 2) * ts, (y + h / 2) * ts + 1); }
    }
    // الموية
    for (const q of S.puddles) { c.fillStyle = 'rgba(120,180,230,.55)'; c.beginPath(); c.ellipse(q.x * ts, q.y * ts, ts * 0.42, ts * 0.26, 0, 0, 7); c.fill(); c.font = `${ts * 0.32}px sans-serif`; c.fillText('⚠️', q.x * ts + ts * 0.32, q.y * ts - ts * 0.25); }
    // الأغراض
    const ns = S.state === 'play' ? nearSlot() : null;
    for (const s of S.slots) {
      const cx = (s.x + 0.5) * ts, cy = (s.y + 0.5) * ts;
      let dx = 0, dy = 0;
      if (s.y === 1) dy = -0.22; else if (solid(s.x - 1, s.y) && s.x - 1 > 0) dx = -0.2; else if (solid(s.x + 1, s.y) && s.x + 1 < COLS - 1) dx = 0.2;
      if (ns === s) { c.fillStyle = 'rgba(140,196,90,.5)'; c.beginPath(); c.arc(cx, cy, ts * 0.55, 0, 7); c.fill(); }
      const bx = cx + dx * ts, by = cy + dy * ts;
      rr(c, bx - ts * 0.42, by - ts * 0.4, ts * 0.84, ts * 0.8, 6, s.tempt ? '#fff4c9' : s.y === 1 ? '#e8f4fa' : '#fbf6ec', false);
      const inBag = S.bag.includes(s.id);
      if (s.gone) {
        if (s.known) { c.globalAlpha = 0.3; c.font = `${ts * 0.48}px sans-serif`; c.fillText(em(s.id), bx, by - ts * 0.06); c.globalAlpha = 1; c.font = `${ts * 0.4}px sans-serif`; c.fillText('❌', bx, by - ts * 0.06); }
      } else {
        if (inBag) c.globalAlpha = 0.35;
        const wob = s.tempt ? Math.sin(now / 200 + s.x) * 1.5 : 0;
        c.font = `${ts * 0.5}px sans-serif`; c.fillText(em(s.id), bx + wob, by - ts * 0.08);
        c.globalAlpha = 1;
        if (s.tempt) { c.font = `${ts * 0.26}px sans-serif`; c.globalAlpha = 0.5 + 0.5 * Math.sin(now / 160 + s.y); c.fillText('✨', bx + ts * 0.3, by - ts * 0.3); c.globalAlpha = 1; }
        if (inBag) { c.font = `${ts * 0.3}px sans-serif`; c.fillText('✔️', bx + ts * 0.28, by + ts * 0.2); }
      }
      c.font = `700 ${Math.max(10, ts * 0.33)}px Tajawal, sans-serif`; c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.9)"; c.strokeText(nm(s.id), bx, by + ts * 0.34); c.fillStyle = INK; c.fillText(nm(s.id), bx, by + ts * 0.34);
    }
    // الناس بالترتيب حسب y
    const ents = [{ y: S.p.y, f: () => drawKid(c, now) }, { y: S.saeed.y, f: () => drawPerson(c, now, S.saeed, imgSaeed, 1.5) }];
    for (const k of S.carts) ents.push({ y: k.y, f: () => drawCart(c, now, k) });
    ents.push({ y: S.cat.y, f: () => { c.save(); c.translate(S.cat.x * ts, S.cat.y * ts); c.scale(-(S.cat.face || 1), 1); c.font = `${ts * 0.62}px sans-serif`; c.fillText(S.cat.cd > 0 ? '😺' : '🐈', 0, 0); c.restore(); } });
    if (S.rival && S.rival.x != null && S.rival.state !== 'gone') ents.push({ y: S.rival.y, f: () => drawPerson(c, now, S.rival, imgRival, 1.15) });
    ents.sort((a, b) => a.y - b.y).forEach((e) => e.f());
    if (S.saeed.sayT > 0 && S.saeed.say) bubble(c, S.saeed.x * ts, S.saeed.y * ts - ts * 1.5, S.saeed.say);
    if (S.rival?.sayT > 0 && S.rival.say) bubble(c, S.rival.x * ts, S.rival.y * ts - ts * 1.2, S.rival.say);
    for (const q of S.parts) { c.globalAlpha = Math.min(1, q.t * 2); c.font = `700 ${ts * 0.42}px Marhey, sans-serif`; c.fillStyle = '#2e6b12'; c.fillText(q.e, q.x * ts, (q.y - (1 - q.t)) * ts); c.globalAlpha = 1; }
    c.restore();
    // رسالة فوق
    if (S.msg) {
      const icon = S.msg.who === 'mom' ? '📞 أمك: ' : S.msg.who === 'saeed' ? '🧔 أبو سعيد: ' : '';
      c.font = `700 15px Marhey, Tajawal, sans-serif`;
      const txt = icon + S.msg.txt, w = Math.min(W - 16, c.measureText(txt).width + 24);
      rr(c, (W - w) / 2, 8, w, 40, 14, S.msg.who === 'mom' ? '#ffe3a3' : '#fff');
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, 29, W - 30);
    }
    // نظرة على القائمة
    if (S.peekT > 0) {
      const items = S.list.map((e) => `${em(e.want)} ${nm(e.want)}`);
      c.font = `700 18px Marhey, Tajawal, sans-serif`;
      const w = Math.min(W - 30, Math.max(...items.map((t) => c.measureText(t).width)) + 60), h = 46 + items.length * 30;
      c.globalAlpha = Math.min(1, S.peekT * 3);
      rr(c, (W - w) / 2, H * 0.3, w, h, 16, '#fffdf6');
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(T('📝 قائمة أمك'), W / 2, H * 0.3 + 22);
      items.forEach((t, i) => c.fillText(t + (S.bag.includes(S.list[i].want) ? ' ✔️' : ''), W / 2, H * 0.3 + 54 + i * 30));
      c.globalAlpha = 1;
    }
    // عصا التحكم
    if (joy.id !== null) {
      c.globalAlpha = 0.5; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(joy.ox, joy.oy, 55, 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(joy.ox + joy.dx * 55, joy.oy + joy.dy * 55, 22, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
  }
  function drawKid(c, now) {
    const p = S.p;
    const x = p.x * ts, y = p.y * ts;
    const moving = joy.id !== null || keys.arrowleft || keys.arrowright || keys.arrowup || keys.arrowdown;
    const bob = moving && p.stun <= 0 ? Math.abs(Math.sin(now / 90)) * ts * 0.08 : 0;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + ts * 0.3, ts * 0.32, ts * 0.1, 0, 0, 7); c.fill();
    const s = ts * 1.25;
    c.save(); c.translate(x, y - bob); c.scale(p.face, 1);
    if (p.slip > 0) c.rotate(Math.sin(now / 40) * 0.35);
    c.drawImage(p.stun > 0 ? imgKidSad : imgKid, -s / 2, -s * 0.95, s, s * 140 / 120);
    c.restore();
    if (S.bag.length) { c.font = `${ts * 0.4}px sans-serif`; c.fillText('🛍️', x + ts * 0.42 * p.face, y + ts * 0.05); }
    if (p.stun > 0 && p.slip <= 0) { c.font = `${ts * 0.38}px sans-serif`; c.fillText('💫', x, y - s * 0.95); }
  }
  function drawPerson(c, now, o, img, k) {
    const x = o.x * ts, y = o.y * ts;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + ts * 0.3, ts * 0.34, ts * 0.1, 0, 0, 7); c.fill();
    const s = ts * k, bob = o.path?.length ? Math.abs(Math.sin(now / 100)) * ts * 0.06 : 0;
    c.save(); c.translate(x, y - bob); c.scale(o.face || 1, 1);
    c.drawImage(img, -s / 2, -s * 0.95, s, s * 140 / 120);
    c.restore();
  }
  function drawCart(c, now, k) {
    const x = k.x * ts, y = k.y * ts;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + ts * 0.3, ts * 0.4, ts * 0.12, 0, 0, 7); c.fill();
    const s = ts * 1.3;
    const fx = k.ax === 'x' ? k.dir : 1;
    c.save(); c.translate(x - fx * ts * 0.25, y); c.scale(fx, 1); c.drawImage(imgShop, -s / 2, -s * 0.95, s, s * 140 / 120); c.restore();
    c.save(); c.translate(x + fx * ts * 0.3, y); c.scale(-fx, 1); c.font = `${ts * 0.62}px sans-serif`; c.fillText('🛒', 0, 0); c.restore();
  }
  function bubble(c, x, y, txt) {
    c.font = `700 ${Math.max(13, ts * 0.38)}px Marhey, Tajawal, sans-serif`;
    const w = c.measureText(txt).width + 18, h = Math.max(13, ts * 0.38) + 14;
    const bx = Math.max(w / 2 + 4 - (W - COLS * ts) / 2, Math.min(COLS * ts - w / 2 - 4 + (W - COLS * ts) / 2, x));
    rr(c, bx - w / 2, y - h, w, h, 10, '#fff', true);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, bx, y - h / 2 + 1);
  }
  function rr(c, x, y, w, h, r, fillc, stroke = true) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = fillc; c.fill(); if (stroke) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
  }

  // ---------- النهاية ----------
  function review() {
    const used = new Set();
    const rows = [], notes = [];
    let ok = 0, wrong = 0;
    for (const e of S.list) {
      const acc = [e.want, ...(e.altOk && ALT[e.want] ? [ALT[e.want]] : [])];
      const got = acc.find((i) => S.bag.includes(i) && !used.has(i));
      if (got) {
        used.add(got); ok++;
        rows.push(`<span class="ok"><i>${em(got)}</i>${nm(e.want)}${got !== e.want ? ` ← ${nm(got)}` : ''} ✔️</span>`);
        if (got !== e.want) notes.push(fill(pick(MOM.alt), { w: nm(e.want), g: nm(got) }));
        continue;
      }
      const tw = [...twinOf(e.want), ...(e.from ? [e.from] : []), ...(ALT[e.want] ? [ALT[e.want]] : [])].find((i) => S.bag.includes(i) && !used.has(i));
      if (tw) {
        used.add(tw); wrong++;
        rows.push(`<span class="bad"><i>${em(tw)}</i>${nm(e.want)} ← ${nm(tw)} 🔁</span>`);
        notes.push(fill(pick(MOM.wrong), { w: nm(e.want), g: nm(tw), n: name }));
      } else {
        rows.push(`<span class="bad"><i>${em(e.want)}</i>${nm(e.want)} ❌</span>`);
        notes.push(fill(pick(MOM.miss), { w: nm(e.want), W: def(e.want) }));
      }
    }
    let tempt = 0;
    for (const id of S.bag) {
      if (used.has(id)) continue;
      if (ITEMS[id][3]) tempt++;
      rows.push(`<span class="extra"><i>${em(id)}</i>${nm(id)} ${ITEMS[id][3] ? '😏' : '➕'}</span>`);
      notes.push(fill(pick(ITEMS[id][3] ? MOM.tempt : MOM.extra), { g: nm(id) }));
    }
    return { rows, notes, ok, wrong, tempt, allOk: ok === S.list.length };
  }
  function finish(kind) {
    if (S.state === 'done') return;
    const home = kind === 'home';
    S.state = 'done';
    const tl = S.till || {};
    const left = home ? Math.max(0, Math.floor(DUR - S.t)) : 0;
    const rv = home ? review() : { rows: S.list.map((e) => `<span class="bad"><i>${em(e.want)}</i>${nm(e.want)} ❌</span>`), notes: [], ok: 0, wrong: 0, tempt: 0, allOk: false };
    const change = home ? CASH - tl.paid : 0;
    const st = { ...S.stats, home, left, change, tempt: rv.tempt, allOk: rv.allOk, honest: !!tl.honest, totalOk: !!tl.totalOk, changeOk: !!tl.changeOk };
    let score = home ? rv.ok * 100 + (rv.allOk ? 100 : 0) + left * 5 + (tl.totalOk ? 60 : 0) + (tl.changeOk ? 60 : 0) + change * 10 - rv.wrong * 30 : Math.min(3, S.bag.length) * 20;
    score = Math.max(0, score);
    const win = home && rv.allOk;
    const momLine = !home ? pick(MOM.late) : rv.allOk && !rv.notes.length ? pick(MOM.perfect) : rv.notes.slice(0, 3).join(' ');
    const extraMom = home && tl.silent ? ' ' + MOM.silent[0] : '';
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.groc = sv.groc || { plays: 0, best: 0 };
    sv.groc.plays++;
    const best = score > sv.groc.best; if (best) sv.groc.best = score;
    for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    if (!win && navigator.vibrate) navigator.vibrate(120);
    const [nk, line] = home && tl.silent ? pick(END_SAY.silent) : pick(END_SAY[win ? 'win' : 'lose']);
    const n = NARRATORS[nk];
    const title = !home ? '⏰ [تأخرت|تأخرتي]!' : win ? '🎉 مشوار ناجح!' : '🏠 [رجعت|رجعتي] البيت';
    const sub = !home ? 'خلص الوقت وأمك اتصلت: «وينك؟!»' : `أمك تفتش الكيس… 👀`;
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card ${win ? 'win' : 'lose'}">
        <h2>${title}</h2>
        <p>${sub}</p>
        <div class="gl-review">${rv.rows.join('')}</div>
        <div class="quote mom"><div class="frame sm">${avatar({ ...momLook, mood: win ? 'happy' : 'sad' }, 54)}</div><div><b>أمك</b><p>«${momLine}${extraMom}»</p></div></div>
        <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <div class="mg-stats">
          <span>⏱️ باقي ${ar(left)} ث</span><span>💵 الباقي ${ar(change)} ريال</span><span>👀 [طليت|طليتي] على القائمة ${ar(st.peeks)}</span><span>💫 [تعثرت|تعثرتي] ${ar(st.trips)}</span>${home ? `<span>🧾 ${tl.totalOk ? 'الحساب صح' : 'فاتك الحساب'}</span>` : ''}
        </div>
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي… [العب|العبي] مرة ثانية</span>'}</div>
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
  requestAnimationFrame(() => { resize(); raf = requestAnimationFrame(loop); });
  return { stop, debug: () => S };
}
