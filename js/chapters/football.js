// فصل الطفولة، اللعبة الثالثة (للأولاد): «مباراة الحارة».
// ٣ ضد ٣ في الحارة. قبلها «القطة»: الكابتن يختار لاعبين من أربعة، وكل واحد له شخصية.
// مفاجآت الحارة: سيارة، وأمك من الشباك، وكورة مفشوشة، وشوتة تطيح في حوش الجيران. وسعود صاحب الكورة يزعل إذا خسر بثلاثة.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const DUR = 90;
const INK = '#3a2a20';
const COLS = 13, ROWS = 21;
// الملعب: من x=١ لين ١٢، ومن y=١ لين ٢٠. مرمانا تحت (y=٢٠) ونهجم فوق (y=١).
const FX0 = 1.2, FX1 = 11.8, FY0 = 1.2, FY1 = 19.8;
const GX0 = 4.6, GX1 = 8.4, CX = 6.5, CY = 10.5;
const LANE = 10.5; // الشارع اللي تمر منه السيارة
const WINDOWS = [[1, 5.5], [12, 5.5], [1, 15.5], [12, 15.5]];

const PICKS = [
  { id: 'dari', name: 'ضاري', desc: 'ضخم وبطيء، بس ما أحد يعدّيه.', look: { skin: 2, hair: 1 }, sp: 2.7, tackle: 1.9, passP: 0.6, shot: 0.85, gk: 0.62, hi: 'ما أحد يعدّي من هنا 💪' },
  { id: 'rayan', name: 'ريان', desc: 'أسرع واحد… بس ما يمرر أبداً.', look: { skin: 1, hair: 2 }, sp: 4.1, tackle: 0.8, passP: 0, shot: 1, gk: 0.4, hi: 'أعطوني الكورة وارتاحوا 😎' },
  { id: 'bro', name: 'أخوك حمودي', short: 'حمودي', desc: 'صغير، ويبكي إذا ما لعّبته.', look: { skin: -1, hair: 0 }, age: 6, sp: 2.9, tackle: 0.5, passP: 0.85, shot: 0.55, gk: 0.33, hi: 'يس! بقول لأمي إنك أحلى أخو!' },
  { id: 'majed', name: 'ماجد', desc: 'حارس… بس يخاف من الكورة.', look: { skin: 0, hair: 3, glasses: true }, sp: 3.0, tackle: 0.9, passP: 0.7, shot: 0.8, gk: 'fear', hi: 'أنا حارس… بس لا تشوتون قوي 😬' },
];
const OPP = [
  { id: 'saud', name: 'سعود', look: { skin: 1, hair: 0 }, sp: 3.05, tackle: 0.75, passP: 0.55, shot: 0.9 },
  { id: 'faisal', name: 'فيصل', look: { skin: 2, hair: 2 }, sp: 2.95, tackle: 0.65, passP: 0.65, shot: 0.85 },
  { id: 'badr', name: 'بدر', look: { skin: 0, hair: 1 }, sp: 2.9, tackle: 0.8, passP: 0.7, shot: 0.8, gk: 0.48 },
];

const SAY = {
  goalUs: ['قووووول! ⚽', 'يا سلاااام!', 'في الزاوية!', 'هدف ولا أحلى!'],
  saudSad: ['كان فاول!', 'هدف غير شرعي!', 'الحجر تحرك!', 'ما كنت جاهز!'],
  goalThem: ['هدددف! 😎', 'خذ هذي!', 'أنا ميسي الحارة!'],
  saudWarn: ['إذا جبتوا ثالث آخذ كورتي!', 'انتبهوا… الكورة كورتي ترى!'],
  saudLeave: ['خلاص! الكورة كورتي، رايح البيت! 😤'],
  rayanNo: ['لحظة لحظة! 🏃', 'أنا أخلصها!', 'خلني أوريكم!'],
  broYes: ['أنا أنا! 😄', 'شوفوني يا عيال!'],
  majedFear: ['🙈 لا لا لا!', 'يمه!', 'قوية مرة!'],
  save: ['صدّة! 🧤', 'ولا شي يعدّي!'],
  steal: ['هاتها! ⚡', 'خذيتها!'],
  car: ['يا ولد! الشارع مو ملعب!', 'وخر وخر! الله يهديكم.', 'كل يوم نفس السالفة!'],
  call: ['مرر! مرر!', 'هنا! هنا!'],
};
const MOM_CALL = ['يا %n%! الغدا! عشر ثواني وتدخل!', 'يا %n%! أبوك جا، [تعال|تعال] البيت!', 'يا %n%! الشمس حارة، خلصوا!'];
const MOM_BRO = 'يا %n%! ليش ما لعّبت أخوك؟! عشر ثواني وتدخل!';
const PICK_SAD = { bro: '😭 بقول لأمي!', dari: 'عادي… أنا أصلاً تعبان.', rayan: 'بتندمون! 😒', majed: 'الحمدلله… ما أحب الكورة القوية.' };

const END_SAY = {
  win: [
    ['jadda', 'زمان كنا نلعب بكورة من جوارب… وانت تفوز بكورة جلد؟ ما شاء الله.'],
    ['maqult', 'ما قلت لك؟ التمرير يجيب أهداف.'],
    ['law', 'لو كنت ألعب زيك، كان صرت لاعب منتخب.'],
    ['qurshain', 'الكورة ببلاش والفوز ببلاش… أحب هالرياضة.'],
    ['areef', 'تكتيك ممتاز! الحين نسوي لك قناة تحليل.'],
    ['trend', 'هدفك الأخير صورته… وصار ترند الحارة.'],
    ['wasfa', 'ساعة ركض = صحة سنة. اشرب موية الحين.'],
    ['oloom', 'أم سعود تقول ولدها زعلان… بس أنا فرحت لك.'],
  ],
  lose: [
    ['maqult', 'ما قلت لك؟ اختيار الفريق نص المباراة.'],
    ['law', 'لو مررت مرة وحدة زيادة بس…'],
    ['jadda', 'الخسارة مو عيب، العيب إنك ما ترجع تلعب بكرة.'],
    ['qurshain', 'خسرت؟ أهم شي الكورة مو كورتك، ما خسرت فلوس.'],
    ['areef', 'المرة الجاية خل ضاري يدافع وانت تهجم. نصيحة خبير.'],
    ['trend', 'مقطع «أغرب صدّة في الحارة» جاب مليون مشاهدة.'],
    ['wasfa', 'على الأقل حركت جسمك. هذا الفوز الحقيقي.'],
    ['oloom', 'سمعت سعود يتفاخر عليكم قدام الكل…'],
  ],
  draw: [
    ['jadda', 'تعادل؟ كذا الكل ينام مرتاح.'],
    ['law', 'لو كان فيه وقت زيادة دقيقة بس…'],
    ['maqult', 'ما قلت لك؟ الحارة ما فيها خسران.'],
  ],
  angry: [
    ['maqult', 'ما قلت لك؟ لا تفوز على صاحب الكورة بثلاثة!'],
    ['law', 'لو خليته يجيب هدف واحد بس، كان كملتوا اللعب.'],
    ['areef', 'درس اليوم: [اشتر|اشتر] لك كورة.'],
    ['qurshain', 'كورة بخمسين ريال… والزعل ببلاش.'],
  ],
};

const TRAITS = [
  ['scorer', '⚽', 'هدّاف', (s) => s.goals >= 2],
  ['team', '🤝', 'لعيب جماعي', (s) => s.passes >= 4],
  ['selfish', '😤', 'أناني', (s) => s.shots >= 4 && s.passes <= 1],
  ['leader', '🧢', 'قائد', (s) => s.won],
  ['kind', '💛', 'قلبه كبير', (s) => s.bro],
  ['polite', '🙏', 'صاحب أخلاق', (s) => s.polite],
  ['politician', '🎩', 'سياسي', (s) => s.politician],
  ['defender', '🛡️', 'مدافع صلب', (s) => s.tackles >= 3],
];

const svgImg = (svg) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);

export function startFootball(root, opts) {
  const name = opts.name || 'فهد';
  const T = (s) => String(s).replace(/%n%/g, name).replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m) => m);
  const look0 = opts.look || defaultLook('m', 10);
  const kidLook = (l, age = 10) => ({ ...defaultLook('m', age), ...l, skin: l.skin === -1 ? look0.skin ?? 1 : l.skin, gender: 'm', age, head: 'none', beard: 0, mood: 'happy', acc: null });
  const meLook = { ...look0, gender: 'm', age: 10, head: 'none', beard: 0, glasses: false, acc: null, mood: 'happy' };
  const IMG = {
    me: svgImg(avatar(meLook, 120)),
    mom: avatar({ ...defaultLook('f', 36), skin: look0.skin ?? 1, scarf: 4 }, 54),
    umm: avatar({ ...defaultLook('f', 50), skin: 2, scarf: 1, glasses: true }, 54),
  };
  for (const k of [...PICKS, ...OPP]) IMG[k.id] = svgImg(avatar(kidLook(k.look, k.age || 10), 120));

  root.innerHTML = `
  <div class="mg fb">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="mg-t">${ar(DUR)}</b></span>
      <span class="fb-score"><i class="us"></i><b id="mg-s">٠ - ٠</b><i class="them"></i></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <canvas id="mg-cv"></canvas>
    <div class="fb-joy" id="fb-joy"><i></i></div>
    <div class="fb-pad">
      <button class="mg-b fb-tk" data-k="tackle">🦵<small>قطع</small></button>
      <button class="mg-b fb-run" data-k="run">💨<small>جري</small></button>
      <button class="mg-b fb-ps" data-k="pass">🤝<small id="mg-pl">مرر</small></button>
      <button class="mg-b fb-sh" data-k="shoot">🦶<small>سدد</small></button>
    </div>
    <div class="mg-over" id="mg-over"></div>
  </div>`;

  const cv = root.querySelector('#mg-cv');
  const ctx = cv.getContext('2d');
  const $t = root.querySelector('#mg-t');
  const $s = root.querySelector('#mg-s');
  const $mod = root.querySelector('#mg-mod');
  const $over = root.querySelector('#mg-over');
  const $pass = root.querySelector('[data-k=pass]');
  const $shoot = root.querySelector('[data-k=shoot]');
  const $tackle = root.querySelector('[data-k=tackle]');
  const $run = root.querySelector('[data-k=run]');
  const $joy = root.querySelector('#fb-joy');
  const $knob = $joy.firstChild;
  const $pl = root.querySelector('#mg-pl');
  // الملعب ينرسم بالعرض: طول الملعب (y) يصير أفقي، ونهاجم يمين
  let W = 0, H = 0, ts = 30, dpr = 1, ox = 0, oy = 0, portrait = false;
  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    portrait = H > W;
    if (portrait) { ts = Math.min(W / ROWS, (H - 190) / COLS); ox = (W - ROWS * ts) / 2; oy = Math.max(6, (H - 190 - COLS * ts) / 2); }
    else { const side = Math.min(150, W * 0.18); ts = Math.min((W - side * 2) / ROWS, H / COLS); ox = (W - ROWS * ts) / 2; oy = (H - COLS * ts) / 2; }
    root.querySelector('.mg').classList.toggle('port', portrait);
  }
  const px = (x, y) => [(ROWS - y) * ts, x * ts];
  window.addEventListener('resize', resize);
  // لما ينلف الجوال: نعيد القياس بعد ما تخلص الشاشة لفتها عشان الرسم ما ينمط
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null; ro?.observe(cv);

  // ---------- الحالة ----------
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__foot = () => S;
  let S;
  function reset() {
    S = { state: 'pick', picked: [], t: 0, inp: { x: 0, y: 0 }, run: false, sta: 1, endAt: DUR, score: [0, 0], players: [], ball: null, events: [], car: null, msg: null, parts: [], shake: 0, flat: false, yardDone: false, warned: false, maxDiff: 0, freeze: 0, charge: 0, callCd: 0,
      stats: { goals: 0, shots: 0, passes: 0, tackles: 0, scold: 0, polite: false, ran: false } };
    $mod.textContent = '';
    showPick();
  }
  function showPick() {
    $over.className = 'mg-over show';
    $over.innerHTML = `
      <div class="mg-card fb-pick">
        <h2>🧢 القطة!</h2>
        <p>انت الكابتن. اختار <b>لاعبين اثنين</b> لفريقك:</p>
        <div class="fb-cards">${PICKS.map((k) => `<button class="fb-kid${S.picked.includes(k.id) ? ' on' : ''}" data-mg="pick" data-v="${k.id}"><img src="${IMG[k.id].src}" alt=""><b>${k.name}</b><small>${k.desc}</small></button>`).join('')}</div>
        <p class="fb-vs">ضدكم: <b>سعود</b> (صاحب الكورة) و<b>فيصل</b> و<b>بدر</b> الحارس</p>
        ${innerHeight > innerWidth ? '<button class="btn pill fb-rot" data-mg="land">📱↻ لف جوالك بالعرض… أحسن للعب</button>' : ''}
        <div class="mg-actions"><button class="btn big green" data-mg="play" ${S.picked.length === 2 ? '' : 'disabled'}>⚽ يلا نلعب!</button><button class="btn pill" data-mg="exit">رجوع</button></div>
      </div>`;
  }

  function mkPlayer(k, team, role, human = false) {
    return { id: human ? 'me' : k.id, name: human ? name : k.short || k.name, team, role, human, x: CX, y: CY, dx: 0, dy: team === 0 ? -1 : 1, face: 1,
      sp: human ? 3.8 : k.sp, tackle: human ? 0 : k.tackle, passP: k?.passP ?? 0.6, shot: k?.shot ?? 1, gk: k?.gk ?? 0.5,
      img: IMG[human ? 'me' : k.id], grabCd: 0, stun: 0, say: '', sayT: 0, holdT: 0, decT: 0, moving: false };
  }
  function startMatch() {
    const mine = S.picked.map((id) => PICKS.find((k) => k.id === id));
    const gkPref = ['majed', 'dari', 'bro', 'rayan'];
    const gk = gkPref.map((id) => mine.find((k) => k.id === id)).find(Boolean);
    const mate = mine.find((k) => k !== gk);
    const me = mkPlayer(null, 0, 'field', true);
    S.players = [me, mkPlayer(mate, 0, 'field'), mkPlayer(gk, 0, 'gk'), mkPlayer(OPP[0], 1, 'field'), mkPlayer(OPP[1], 1, 'field'), mkPlayer(OPP[2], 1, 'gk')];
    S.me = me;
    S.bench = PICKS.filter((k) => !S.picked.includes(k.id));
    S.bro = S.picked.includes('bro');
    S.ball = { x: CX, y: CY, vx: 0, vy: 0, owner: null, last: null, saveTried: false };
    // المفاجآت
    const pool = ['car', 'mom', 'flat', 'yard'];
    let evs = forced ? [forced] : shuffle(pool).slice(0, Math.random() < 0.5 ? 2 : 1);
    if (!S.bro && !evs.includes('mom')) evs.push('mom');
    S.events = evs.map((k) => ({ k, t: k === 'flat' ? 0 : k === 'mom' ? (S.bro ? rnd(55, 75) : rnd(40, 60)) : forced ? 6 : rnd(15, 70), done: false }));
    if (evs.includes('flat')) { S.flat = true; $mod.textContent = '⚽ كورة مفشوشة'; }
    $over.className = 'mg-over'; $over.innerHTML = '';
    S.state = 'count'; S.count = 2.4;
    kickoff(Math.random() < 0.5 ? 0 : 1);
    const mt = S.players[1];
    mt.say = PICKS.find((k) => k.id === mt.id)?.hi || ''; mt.sayT = 2.4;
  }
  function kickoff(team) {
    const pos = { 0: [[CX, 13.5], [3.5, 15], [CX, 19.3]], 1: [[CX, 7.5], [9.5, 6], [CX, 1.7]] };
    for (const t of [0, 1]) S.players.filter((p) => p.team === t).forEach((p, i) => { p.x = pos[t][i][0]; p.y = pos[t][i][1]; p.stun = 0; p.grabCd = 0.5; p.holdT = 0; });
    const b = S.ball;
    b.vx = b.vy = 0; b.saveTried = false;
    const taker = S.players.find((p) => p.team === team && p.role === 'field' && !p.human) || S.players.find((p) => p.team === team && p.role === 'field');
    taker.x = CX; taker.y = team === 0 ? CY + 0.6 : CY - 0.6; taker.grabCd = 0;
    b.owner = taker; b.x = taker.x; b.y = taker.y;
    S.freeze = 0.8;
  }

  // ---------- الإدخال ----------
  const keys = {};
  const joy = { id: null, dx: 0, dy: 0 };
  const onKey = (e, v) => {
    const k = e.key.toLowerCase();
    if (keys[k] === v) { if (k === ' ') e.preventDefault(); return; }
    keys[k] = v;
    if (k === ' ') v ? shootDown() : shootUp();
    if (v && k === 'e') act('pass');
    if (v && k === 'q') tackle();
    if (k === 'shift') S.run = v;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  };
  const kd = (e) => onKey(e, true);
  const ku = (e) => onKey(e, false);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  // عصا الحركة الثابتة على اليسار
  function joyMove(e) {
    const r = $joy.getBoundingClientRect(), R = r.width / 2 - 10;
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    joy.dx = dx / R; joy.dy = dy / R;
    $knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  $joy.addEventListener('pointerdown', (e) => { e.preventDefault(); joy.id = e.pointerId; $joy.setPointerCapture(e.pointerId); joyMove(e); });
  $joy.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) joyMove(e); });
  const endJoy = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.dx = joy.dy = 0; $knob.style.transform = ''; } };
  $joy.addEventListener('pointerup', endJoy);
  $joy.addEventListener('pointercancel', endJoy);
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-mg]'); if (b && !b.disabled) act(b.dataset.mg, b); });
  const hold = (el, down, up) => {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* */ } el.classList.add('press'); down(); });
    const u = () => { el.classList.remove('press'); up?.(); };
    el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
  };
  hold($pass, () => act('pass'));
  hold($shoot, () => shootDown(), () => shootUp());
  hold($tackle, () => tackle());
  hold($run, () => { S.run = true; }, () => { S.run = false; });
  root.addEventListener('contextmenu', (e) => e.preventDefault());

  async function land() {
    try { await document.documentElement.requestFullscreen?.(); await screen.orientation?.lock?.('landscape'); } catch { /* الجوال ما يدعمها */ }
    setTimeout(resize, 300);
  }

  function act(a, el) {
    if (a === 'exit') { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); return stop(true); }
    if (a === 'again') { reset(); return; }
    if (a === 'land') { land(); return; }
    if (S.state === 'pick') {
      if (a === 'pick') { const v = el.dataset.v; const i = S.picked.indexOf(v); if (i >= 0) S.picked.splice(i, 1); else if (S.picked.length < 2) S.picked.push(v); else { S.picked.shift(); S.picked.push(v); } showPick(); }
      if (a === 'play' && S.picked.length === 2) startMatch();
      return;
    }
    if (S.state === 'yard') return yardAct(a);
    if (S.state !== 'play' || S.freeze > 0 || S.car) return;
    const me = S.me, b = S.ball;
    if (a === 'pass') {
      if (b.owner === me) { const mate = bestMate(me); if (mate) { passTo(me, mate); S.stats.passes++; } }
      else if (b.owner && b.owner.team === 0 && S.callCd <= 0) {
        S.callCd = 1.2; me.say = pick(SAY.call); me.sayT = 1;
        const o = b.owner;
        if (o.id === 'rayan') { o.say = pick(SAY.rayanNo); o.sayT = 1.5; }
        else setTimeout(() => { if (S.state === 'play' && b.owner === o) passTo(o, me); }, 250);
      }
    }
  }
  // قطع الكورة: يندفع لقدام شوي ويحاول ياخذها
  function tackle() {
    if (S.state !== 'play' || S.freeze > 0 || S.car) return;
    const me = S.me, b = S.ball;
    if (me.grabCd > 0 || b.owner === me || me.stun > 0) return;
    me.grabCd = 0.8;
    const o = b.owner;
    const tx = o ? o.x : b.x, ty = o ? o.y : b.y;
    const d = Math.hypot(tx - me.x, ty - me.y) || 1;
    const lunge = Math.min(0.5, d * 0.5);
    me.x = clamp(me.x + ((tx - me.x) / d) * lunge, FX0, FX1); me.y = clamp(me.y + ((ty - me.y) / d) * lunge, FY0, FY1);
    if (o && o.team === 1 && Math.hypot(o.x - me.x, o.y - me.y) < 1.2) {
      if (Math.random() < (o.role === 'gk' ? 0.35 : 0.72)) { steal(me, o); S.stats.tackles++; }
      else puff(me.x, me.y, '💨');
    } else if (!o && d < 1.4) { b.owner = me; b.vx = b.vy = 0; }
    else puff(me.x, me.y, '💨');
  }
  function shootDown() {
    if (S.state !== 'play' || S.freeze > 0 || S.car) return;
    if (S.ball.owner === S.me) S.charge = 0.001;
  }
  function shootUp() {
    if (!S.charge) return;
    const me = S.me, b = S.ball;
    const k = clamp(S.charge / 0.8, 0, 1);
    S.charge = 0;
    if (b.owner !== me || S.state !== 'play') return;
    // كل ما بعدت عن المرمى تقل الدقة، والعصا تختار الزاوية
    const far = Math.hypot(CX - me.x, me.y - 1);
    const tx = clamp(CX + S.inp.x * 2.3 + rnd(-1, 1) * far * 0.05, 2, 11);
    kick(me, tx, 0.6, 8 + k * 6);
    S.stats.shots++;
  }

  // ---------- الكورة ----------
  const puff = (x, y, e) => S.parts.push({ x, y, e, t: 1 });
  const msg = (who, txt, t = 3) => { S.msg = { who, txt: T(txt), t }; };
  function kick(p, tx, ty, power) {
    const b = S.ball;
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
    b.owner = null; b.last = p; b.saveTried = false;
    b.x = p.x + (dx / d) * 0.45; b.y = p.y + (dy / d) * 0.45;
    b.vx = (dx / d) * power; b.vy = (dy / d) * power;
    p.grabCd = 0.35;
    if (power > 10) S.shake = 0.12;
  }
  function passTo(p, q) {
    const tx = q.x + (q.human ? S.inp.x : q.dx) * 0.6, ty = q.y + (q.human ? S.inp.y : q.dy) * 0.6;
    const d = Math.hypot(tx - p.x, ty - p.y);
    kick(p, tx, ty, clamp(3.5 + d * 1.25, 5, 11));
    if (q.id === 'bro') { q.say = pick(SAY.broYes); q.sayT = 1.3; }
  }
  function bestMate(p) {
    const mates = S.players.filter((q) => q.team === p.team && q !== p);
    const field = mates.find((q) => q.role === 'field');
    return field || mates[0];
  }
  function steal(p, o) {
    S.ball.owner = p; S.ball.vx = S.ball.vy = 0;
    o.grabCd = 0.8; o.stun = 0.25;
    if (!p.human) { p.say = pick(SAY.steal); p.sayT = 1; }
    puff(p.x, p.y, '⚡');
  }
  function goal(team) {
    S.score[team]++;
    const sc = S.players.find((p) => p === S.ball.last);
    if (team === 0 && sc?.human) S.stats.goals++;
    $s.textContent = `${ar(S.score[0])} - ${ar(S.score[1])}`;
    const saud = S.players.find((p) => p.id === 'saud');
    const diff = S.score[0] - S.score[1];
    S.maxDiff = Math.max(S.maxDiff, diff);
    if (team === 0) {
      msg('', pick(SAY.goalUs), 1.6); saud.say = pick(SAY.saudSad); saud.sayT = 2;
      if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
      if (diff >= 3) { saud.say = SAY.saudLeave[0]; saud.sayT = 3; S.state = 'leave'; S.leaveT = 2.2; return; }
      if (diff === 2 && !S.warned) { S.warned = true; setTimeout(() => { if (S.state === 'play') { saud.say = pick(SAY.saudWarn); saud.sayT = 2.6; } }, 1700); }
    } else { msg('them', pick(SAY.goalThem), 1.6); saud.say = pick(SAY.goalThem); saud.sayT = 1.6; }
    S.goalT = 1.5; S.goalNext = team === 0 ? 1 : 0;
  }
  function updateBall(dt) {
    const b = S.ball;
    if (b.owner) {
      const o = b.owner;
      b.x = clamp(o.x + o.dx * 0.38, FX0, FX1); b.y = clamp(o.y + o.dy * 0.38, FY0 + 0.05, FY1 - 0.05);
      return;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    const f = Math.exp(-(S.flat ? 2.5 : 1.25) * dt);
    b.vx *= f; b.vy *= f;
    const spd = Math.hypot(b.vx, b.vy);
    if (b.x < FX0 || b.x > FX1) {
      const wx = b.x < FX0 ? 1 : 12;
      const win = WINDOWS.find(([x, y]) => x === wx && Math.abs(y - b.y) < 0.75);
      if (win && spd > 6 && !S.yardDone) return yard(b.last);
      b.x = clamp(b.x, FX0, FX1); b.vx *= -0.55; puff(b.x, b.y, '💥');
    }
    if (b.y < FY0) {
      if (b.x > GX0 && b.x < GX1) return goal(0);
      b.y = FY0; b.vy *= -0.55;
    }
    if (b.y > FY1) {
      if (b.x > GX0 && b.x < GX1) return goal(1);
      b.y = FY1; b.vy *= -0.55;
    }
    // الحارس يصد
    for (const p of S.players) {
      if (p.role !== 'gk' || b.saveTried || p.grabCd > 0) continue;
      const toward = p.team === 0 ? b.vy > 0 : b.vy < 0;
      if (!toward || Math.hypot(p.x - b.x, p.y - b.y) > 0.7) continue;
      b.saveTried = true;
      let ch;
      if (p.gk === 'fear') ch = spd > 8 ? 0.2 : 0.75;
      else ch = clamp(p.gk + 0.25 - (spd - 6) * 0.07, 0.15, 0.95);
      if (Math.random() < ch) { b.owner = p; b.vx = b.vy = 0; p.holdT = 0.9; p.say = pick(SAY.save); p.sayT = 1.2; puff(p.x, p.y, '🧤'); return; }
      if (p.gk === 'fear') { p.say = pick(SAY.majedFear); p.sayT = 1.4; p.stun = 0.6; }
    }
    // أحد ياخذها
    for (const p of S.players) {
      if (p.grabCd > 0 || p.stun > 0) continue;
      const lim = p.role === 'gk' ? 3 : 7.5;
      if (spd < lim && Math.hypot(p.x - b.x, p.y - b.y) < 0.48) { b.owner = p; b.vx = b.vy = 0; if (p.role === 'gk') p.holdT = 0.7; break; }
    }
  }

  // ---------- الذكاء ----------
  function moveTo(p, tx, ty, sp, dt) {
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
    p.moving = d > 0.12;
    if (!p.moving) return;
    const st = Math.min(d, sp * dt);
    p.x = clamp(p.x + (dx / d) * st, FX0, FX1); p.y = clamp(p.y + (dy / d) * st, FY0, FY1);
    p.dx = dx / d; p.dy = dy / d;
    if (Math.abs(dx) > 0.05) p.face = dx > 0 ? 1 : -1;
  }
  const goalY = (team) => (team === 0 ? 1 : 20);
  const ownY = (team) => (team === 0 ? 20 : 1);
  function aiGK(p, dt) {
    const b = S.ball, gy = ownY(p.team) + (p.team === 0 ? -0.9 : 0.9);
    if (b.owner === p) {
      p.holdT -= dt;
      moveTo(p, CX, gy, 1.5, dt);
      if (p.holdT <= 0) {
        const mates = S.players.filter((q) => q.team === p.team && q !== p);
        const to = p.team === 0 && Math.random() < 0.6 ? S.me : pick(mates);
        passTo(p, to);
      }
      return;
    }
    const tx = clamp(b.x, GX0 + 0.3, GX1 - 0.3);
    const near = Math.hypot(b.x - p.x, b.y - p.y) < 2.6 && !b.owner;
    moveTo(p, near ? b.x : tx, near ? clamp(b.y, Math.min(gy, ownY(p.team)), Math.max(gy, ownY(p.team))) : gy, p.sp, dt);
  }
  function aiField(p, dt) {
    const b = S.ball, dir = p.team === 0 ? -1 : 1;
    const foes = S.players.filter((q) => q.team !== p.team);
    const mate = S.players.find((q) => q.team === p.team && q.role === 'field' && q !== p);
    if (S.car) { // سيارة! الكل على الجنب
      const safe = p.y < LANE ? LANE - 1.9 : LANE + 1.9;
      moveTo(p, p.x, Math.abs(p.y - LANE) < 1.7 ? safe : p.y, p.sp + 0.5, dt);
      return;
    }
    if (b.owner === p) {
      const gy = goalY(p.team);
      moveTo(p, CX + Math.sin(S.t * 1.7 + p.x) * 1.6, gy, p.sp * 0.88, dt);
      p.decT -= dt;
      if (p.decT <= 0) {
        p.decT = 0.35;
        const close = foes.some((q) => q.role === 'field' && Math.hypot(q.x - p.x, q.y - p.y) < 1.4);
        const dg = Math.abs(p.y - gy);
        if (dg < (p.id === 'rayan' ? 7.5 : p.team === 1 ? 4.8 : 6) && Math.random() < 0.55) {
          kick(p, CX + rnd(p.team === 1 ? -2.4 : -1.9, p.team === 1 ? 2.4 : 1.9), gy + (p.team === 0 ? -0.4 : 0.4), rnd(8, 11.5) * p.shot);
        } else if (close && mate && Math.random() < p.passP) passTo(p, mate);
      }
      return;
    }
    // تنتشر عشان ما يتكدسون
    const owner = b.owner;
    if (owner && owner.team === p.team) {
      moveTo(p, clamp(owner.x + (owner.x < CX ? 3.2 : -3.2), 2, 11), clamp(owner.y + dir * 2.6, 2.5, 18.5), p.sp * 0.9, dt);
      return;
    }
    // نحدد مين يضغط على الكورة
    const chasers = S.players.filter((q) => q.team === p.team && q.role === 'field');
    const dist = (q) => Math.hypot(q.x - b.x, q.y - b.y);
    const first = chasers.slice().sort((a, c) => dist(a) - dist(c))[0];
    const iChase = p.team === 1 ? first === p : first === p || (first?.human && !owner && dist(p) < 1.2);
    if (iChase) {
      moveTo(p, b.x, b.y, p.sp, dt);
      if (owner && owner.team !== p.team && Math.hypot(owner.x - p.x, owner.y - p.y) < 0.65 && Math.random() < p.tackle * (owner.human ? 0.55 : 1) * dt) steal(p, owner);
    } else {
      const oy = ownY(p.team);
      moveTo(p, clamp((b.x + CX) / 2 + (p.team === 0 ? -1 : 1), 2, 11), clamp((b.y + oy) / 2, 3, 18), p.sp * 0.85, dt);
    }
  }

  // ---------- المفاجآت ----------
  function runEvents() {
    for (const e of S.events) {
      if (e.done || S.t < e.t) continue;
      e.done = true;
      if (e.k === 'car') { S.car = { x: -2, warn: 1.6, hit: false }; msg('car', '🚗 سيارة! سيارة!', 1.6); }
      if (e.k === 'mom') { S.endAt = Math.min(S.endAt, S.t + 10); msg('mom', S.bro ? pick(MOM_CALL) : MOM_BRO, 4); if (navigator.vibrate) navigator.vibrate([60, 60, 60]); }
      if (e.k === 'yard' && !S.yardDone) {
        const p = S.players.find((q) => q.team === 1 && q.role === 'field');
        const [wx, wy] = WINDOWS.slice().sort((a, c) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(c[0] - p.x, c[1] - p.y))[0];
        msg('them', `شوتة طايشة من ${p.name}! 😬`, 1.5);
        kick(p, wx === 1 ? 0 : 13, wy, 15);
      }
    }
  }
  function yard(kicker) {
    S.yardDone = true; S.state = 'yard';
    const b = S.ball; b.vx = b.vy = 0; b.owner = null; b.x = -5;
    const who = kicker?.human ? 'شوتتك' : `شوتة ${kicker?.name || ''}`;
    $over.className = 'mg-over show';
    $over.innerHTML = `
      <div class="mg-card">
        <h2>😬 الكورة طاحت في حوش أم سعود!</h2>
        <p>${who} راحت فوق الجدار… والعيال كلهم يطالعون فيك. انت الكابتن، وش بتسوي؟</p>
        <div class="mg-opts two"><button class="btn big green" data-mg="sorry">🚪 أطق الباب وأعتذر</button><button class="btn big" data-mg="run">🏃 أهرب</button></div>
      </div>`;
  }
  function yardAct(a) {
    if (a !== 'sorry' && a !== 'run') return;
    if (a === 'sorry') {
      S.stats.polite = true; S.t += 4;
      $over.innerHTML = `<div class="mg-card"><div class="quote"><div class="frame sm">${IMG.umm}</div><div><b>أم سعود</b><p>«الله يسعدك يا وليدي على أدبك، خذوها… وانتبهوا للشبابيك!» 🍬</p></div></div><div class="mg-actions"><button class="btn big green" data-mg="resume">⚽ نكمل</button></div></div>`;
    } else {
      S.stats.ran = true; S.flat = true; $mod.textContent = '⚽ كورة مفشوشة';
      $over.innerHTML = `<div class="mg-card"><h2>🏃 هربتوا!</h2><p>بدر جاب كورة قديمة من بيتهم… بس مفشوشة شوي 😅</p><div class="mg-actions"><button class="btn big" data-mg="resume">⚽ نكمل</button></div></div>`;
    }
    S.state = 'yardWait';
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg=resume]');
    if (b && S.state === 'yardWait') { $over.className = 'mg-over'; $over.innerHTML = ''; S.state = 'play'; kickoff(1); }
  });

  // ---------- التحديث ----------
  function update(dt) {
    if (S.msg) { S.msg.t -= dt; if (S.msg.t <= 0) S.msg = null; }
    for (const q of S.parts) q.t -= dt;
    S.parts = S.parts.filter((q) => q.t > 0);
    for (const p of S.players) if (p.sayT > 0) p.sayT -= dt;
    if (S.shake > 0) S.shake -= dt;
    if (S.state === 'count') { S.count -= dt; if (S.count <= 0) S.state = 'play'; return; }
    if (S.state === 'leave') { // سعود ياخذ الكورة ويمشي
      S.leaveT -= dt;
      const saud = S.players.find((p) => p.id === 'saud');
      S.ball.owner = saud;
      moveTo(saud, 13, saud.y, 4, dt); updateBall(dt);
      if (S.leaveT <= 0) finish('angry');
      return;
    }
    if (S.state !== 'play') return;
    if (S.goalT > 0) { S.goalT -= dt; if (S.goalT <= 0) kickoff(S.goalNext); return; }
    S.t += dt;
    if (S.callCd > 0) S.callCd -= dt;
    if (S.t >= S.endAt) return finish('time');
    runEvents();
    if (S.charge) S.charge += dt;
    for (const p of S.players) { if (p.grabCd > 0) p.grabCd -= dt; if (p.stun > 0) p.stun -= dt; }
    if (S.freeze > 0) { S.freeze -= dt; return; }

    // اللاعب
    const me = S.me;
    // اتجاه الشاشة ← اتجاه الملعب: يمين الشاشة = نهجم
    let jx = joy.dx, jy = joy.dy;
    if (keys.arrowleft || keys.a) jx = -1; if (keys.arrowright || keys.d) jx = 1;
    if (keys.arrowup || keys.w) jy = -1; if (keys.arrowdown || keys.s) jy = 1;
    let ix = jy, iy = -jx;
    const il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    S.inp = { x: ix, y: iy };
    me.moving = il > 0.15 && me.stun <= 0;
    const sprint = S.run && S.sta > 0.05 && me.moving;
    S.sta = clamp(S.sta + (sprint ? -0.42 : 0.28) * dt, 0, 1);
    if (me.moving) {
      const sp = (S.ball.owner === me ? 3.6 : 4) * (sprint ? 1.45 : 1);
      me.x = clamp(me.x + ix * sp * dt, FX0, FX1); me.y = clamp(me.y + iy * sp * dt, FY0, FY1);
      const l = Math.hypot(ix, iy); me.dx = ix / l; me.dy = iy / l;
      if (Math.abs(ix) > 0.2) me.face = ix > 0 ? 1 : -1;
    }
    // السيارة
    if (S.car) {
      const c = S.car;
      if (c.warn > 0) c.warn -= dt;
      else {
        c.x += 7 * dt;
        if (!c.hit && Math.abs(me.y - LANE) < 0.85 && Math.abs(me.x - c.x) < 1.1) {
          c.hit = true; S.stats.scold++; me.stun = 1.3; me.y = me.y < LANE ? LANE - 1.6 : LANE + 1.6;
          msg('car', '🚗 ' + pick(SAY.car), 2.2); S.shake = 0.3;
        }
        if (c.x > 15) S.car = null;
      }
      if (!S.ball.owner && Math.abs(S.ball.y - LANE) < 0.9) { S.ball.vx = 0; S.ball.vy = 0; }
    }
    for (const p of S.players) {
      if (p.human || p.stun > 0) continue;
      if (p.role === 'gk') aiGK(p, dt); else aiField(p, dt);
    }
    // ما يدخلون في بعض
    for (let i = 0; i < S.players.length; i++) for (let j = i + 1; j < S.players.length; j++) {
      const a = S.players[i], c = S.players[j];
      const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < 0.55) { const k = (0.55 - d) / 2; a.x -= (dx / d) * k; a.y -= (dy / d) * k; c.x += (dx / d) * k; c.y += (dy / d) * k; }
    }
    updateBall(dt);
    // الأزرار
    const has = S.ball.owner === me;
    $shoot.classList.toggle('ready', has);
    $pl.textContent = has ? 'مرر' : 'نادِ';
    $pass.firstChild.textContent = has ? '🤝' : '📣';
    const foe = S.ball.owner && S.ball.owner.team === 1 && Math.hypot(S.ball.owner.x - me.x, S.ball.owner.y - me.y) < 1.4;
    $tackle.classList.toggle('ready', !!foe);
    $run.classList.toggle('on', sprint);
    $run.style.setProperty('--sta', S.sta.toFixed(2));
    $t.textContent = ar(Math.max(0, Math.ceil(S.endAt - S.t)));
  }

  // ---------- الرسم ----------
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#efe4cf'; c.fillRect(0, 0, W, H);
    const FWp = ROWS * ts, FHp = COLS * ts;
    const sh = S.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    c.save(); c.translate(ox + sh, oy);
    // البيوت فوق وتحت
    for (let u = 0; u < ROWS; u++) for (const v of [0, 12]) { c.fillStyle = (Math.floor(u / 4) % 2) ? '#e9cfa6' : '#dcc09a'; c.fillRect(u * ts, v * ts, ts + 0.5, ts + 0.5); }
    const lu = ROWS - LANE;
    c.fillStyle = '#a9a39a'; c.fillRect((lu - 0.9) * ts, 0, 1.8 * ts, ts); c.fillRect((lu - 0.9) * ts, 12 * ts, 1.8 * ts, ts);
    // الأسفلت
    c.fillStyle = '#c9c3b8'; c.fillRect(0, ts, FWp, 11 * ts);
    c.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i < 40; i++) { const v = ((i * 73) % 11) + 1, u = (i * 37) % ROWS; c.fillRect(u * ts + (i % 5) * 4, v * ts + (i % 7) * 3, 3, 3); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.setLineDash([8, 6]);
    c.beginPath(); c.moveTo(lu * ts, 1.2 * ts); c.lineTo(lu * ts, 11.8 * ts); c.stroke();
    c.beginPath(); c.arc(lu * ts, CX * ts, ts * 1.6, 0, 7); c.stroke();
    c.setLineDash([]);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x, y] of WINDOWS) { c.font = `${ts * 0.65}px sans-serif`; c.fillText('🪟', (ROWS - y) * ts, (x === 1 ? 0.5 : 12.5) * ts); }
    for (const [v, y] of [[0.5, 2.5], [12.5, 2.5], [0.5, 18], [12.5, 18], [0.5, 8], [12.5, 13]]) { c.font = `${ts * 0.62}px sans-serif`; c.fillText('🚪', (ROWS - y) * ts, v * ts); }
    // المرمى: حجرين
    for (const gy of [1, 20]) {
      const u = (ROWS - gy) * ts;
      c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(u - 2, GX0 * ts, 4, (GX1 - GX0) * ts);
      c.font = `${ts * 0.7}px sans-serif`; c.fillText('🪨', u, GX0 * ts); c.fillText('🪨', u, GX1 * ts);
    }
    // اللي ما انختاروا قاعدين على الرصيف تحت
    if (S.bench) S.bench.forEach((k, i) => {
      const x = (2.6 + i * 1.5) * ts, y = 12.75 * ts, s = ts * 0.95;
      c.drawImage(IMG[k.id], x - s / 2, y - s * 0.8, s, s * 140 / 120);
      if (k.id === 'bro' && S.state !== 'pick') { c.font = `${ts * 0.4}px sans-serif`; c.fillText(Math.sin(now / 200) > 0 ? '😭' : '💧', x + ts * 0.4, y - s * 0.7); }
    });
    // السيارة تنزل من فوق لتحت في الشارع الجانبي
    if (S.car) {
      const car = S.car;
      if (car.warn > 0) { c.fillStyle = `rgba(230,80,60,${0.25 + 0.2 * Math.sin(now / 80)})`; c.fillRect((lu - 0.9) * ts, ts, 1.8 * ts, 11 * ts); }
      else { c.save(); c.translate(lu * ts, car.x * ts); c.rotate(-Math.PI / 2); c.font = `${ts * 1.5}px sans-serif`; c.fillText('🚗', 0, 0); c.restore(); }
    }
    // اللاعبين والكورة بالترتيب من فوق لتحت
    const ents = S.players.map((p) => ({ v: p.x, f: () => drawKid(c, now, p) }));
    if (S.ball && S.ball.x > -2) ents.push({ v: S.ball.x + 0.01, f: () => drawBall(c) });
    ents.sort((a, b) => a.v - b.v).forEach((e) => e.f());
    for (const p of S.players) if (p.sayT > 0 && p.say) { const [u, v] = px(p.x, p.y); bubble(c, u, v - ts * 1.15, p.say); }
    for (const q of S.parts) { const [u, v] = px(q.x, q.y); c.globalAlpha = Math.min(1, q.t * 2); c.font = `700 ${ts * 0.42}px Marhey, sans-serif`; c.fillStyle = '#2e6b12'; c.fillText(q.e, u, v - ts * 0.9 - (1 - q.t) * ts); c.globalAlpha = 1; }
    c.restore();
    // رسالة فوق
    if (S.msg) {
      const bg = S.msg.who === 'mom' ? '#ffe3a3' : S.msg.who === 'car' ? '#f9c3b8' : S.msg.who === 'them' ? '#f6d0cb' : '#d6efc4';
      const pre = S.msg.who === 'mom' ? '📢 أمك: ' : '';
      c.font = `700 16px Marhey, Tajawal, sans-serif`;
      const txt = pre + S.msg.txt, w = Math.min(W - 16, c.measureText(txt).width + 24);
      rr(c, (W - w) / 2, oy + 6, w, 40, 14, bg);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, oy + 27, W - 30);
    }
    // شحن الشوتة
    if (S.charge && S.me) {
      const k = clamp(S.charge / 0.8, 0, 1), bw = 120, by = oy + FHp - 24;
      rr(c, W / 2 - bw / 2, by, bw, 14, 7, '#fff');
      rr(c, W / 2 - bw / 2, by, Math.max(10, bw * k), 14, 7, k > 0.8 ? '#e2574c' : k > 0.45 ? '#f0a742' : '#8cc45a');
    }
    if (S.state === 'count') {
      c.fillStyle = 'rgba(251,243,230,.55)'; c.fillRect(0, 0, W, H);
      c.fillStyle = INK; c.textAlign = 'center';
      const cy = oy + FHp / 2;
      c.font = `700 ${Math.min(FHp * 0.4, 120)}px Marhey, sans-serif`; c.fillText(S.count > 0.3 ? ar(Math.ceil(S.count - 0.3)) : '⚽', W / 2, cy - 10);
      c.font = `700 18px Marhey, sans-serif`; c.fillText('تهاجمون يمين ➡️ ومرماكم يسار', W / 2, cy + FHp * 0.28);
    }
  }
  function drawKid(c, now, p) {
    const [x, y] = px(p.x, p.y);
    const bob = p.moving && p.stun <= 0 ? Math.abs(Math.sin(now / 85 + p.x)) * ts * 0.08 : 0;
    c.fillStyle = p.team === 0 ? 'rgba(70,130,220,.55)' : 'rgba(220,80,70,.55)';
    c.beginPath(); c.ellipse(x, y + ts * 0.28, ts * 0.38, ts * 0.13, 0, 0, 7); c.fill();
    if (p.human) { c.strokeStyle = '#f3c623'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + ts * 0.28, ts * 0.44, ts * 0.17, 0, 0, 7); c.stroke(); }
    // يطالع جهة اللعب
    if (Math.abs(p.dy) > 0.25) p.face = p.dy < 0 ? 1 : -1;
    const s = ts * (p.id === 'bro' ? 1.0 : 1.2);
    c.save(); c.translate(x, y - bob); c.scale(p.face || 1, 1);
    if (p.stun > 0) c.rotate(Math.sin(now / 50) * 0.2);
    c.drawImage(p.img, -s / 2, -s * 0.95, s, s * 140 / 120);
    c.restore();
    const lb = p.human ? 'انت' : p.name;
    c.font = `700 ${Math.max(10, ts * 0.3)}px Tajawal, sans-serif`;
    const lw = c.measureText(lb).width + 10, lh = Math.max(10, ts * 0.3) + 4;
    rr(c, x - lw / 2, y + ts * 0.42, lw, lh, lh / 2, p.human ? '#f3c623' : p.team === 0 ? '#7fa9e8' : '#ec8c82', false);
    c.fillStyle = INK; c.fillText(lb, x, y + ts * 0.42 + lh / 2 + 1);
    if (p.role === 'gk') { c.font = `${ts * 0.32}px sans-serif`; c.fillText('🧤', x + ts * 0.36, y - ts * 0.1); }
    if (p.human) {
      if (S.ball?.owner !== p) { c.font = `${ts * 0.36}px sans-serif`; c.fillText('🔻', x, y - s * 1.0 - bob); }
      if (S.sta < 0.99) { rr(c, x - ts * 0.4, y + ts * 0.42 + lh + 3, ts * 0.8, 5, 2, 'rgba(58,42,32,.25)', false); rr(c, x - ts * 0.4, y + ts * 0.42 + lh + 3, ts * 0.8 * S.sta, 5, 2, '#4aa3df', false); }
    }
  }
  function drawBall(c) {
    const b = S.ball;
    const [x, y] = px(b.x, b.y);
    const spd = Math.hypot(b.vx, b.vy);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, y + ts * 0.16, ts * 0.2, ts * 0.07, 0, 0, 7); c.fill();
    c.save(); c.translate(x, y); c.rotate((b.x + b.y) * 2);
    c.font = `${ts * (S.flat ? 0.48 : 0.58)}px sans-serif`; c.fillText('⚽', 0, 0);
    c.restore();
    // الكورة تتحرك على الشاشة: أفقي = -vy، عمودي = vx
    if (spd > 9) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + b.vy * ts * 0.05, y - b.vx * ts * 0.05); c.stroke(); }
  }
  function bubble(c, x, y, txt) {
    c.font = `700 ${Math.max(13, ts * 0.38)}px Marhey, Tajawal, sans-serif`;
    const w = c.measureText(txt).width + 18, h = Math.max(13, ts * 0.38) + 14;
    const bx = clamp(x, w / 2 + 4 - ox, W - ox - w / 2 - 4);
    const by = Math.max(h + 2 - oy, y);
    rr(c, bx - w / 2, by - h, w, h, 10, '#fff', true);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, bx, by - h / 2 + 1);
  }
  function rr(c, x, y, w, h, r, fillc, stroke = true) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = fillc; c.fill(); if (stroke) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
  }

  // ---------- النهاية ----------
  function finish(kind) {
    if (S.state === 'done') return;
    S.state = 'done';
    const [us, them] = S.score;
    const diff = us - them;
    const angry = kind === 'angry';
    const won = diff > 0;
    const res = angry ? 'angry' : won ? 'win' : diff === 0 ? 'draw' : 'lose';
    const st = { ...S.stats, won, bro: S.bro, politician: kind === 'time' && S.maxDiff >= 2 && diff >= 1 && diff <= 2 };
    const score = Math.max(0, us * 120 + S.stats.goals * 80 + (won ? 200 : diff === 0 ? 80 : 0) + S.stats.passes * 20 + S.stats.tackles * 25 + (S.stats.polite ? 60 : 0) - them * 30);
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.foot = sv.foot || { plays: 0, best: 0 };
    sv.foot.plays++;
    const best = score > sv.foot.best; if (best) sv.foot.best = score;
    for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    const [nk, line] = pick(END_SAY[res]);
    const n = NARRATORS[nk];
    const title = angry ? '😤 سعود أخذ كورته وراح!' : won ? '🏆 فزتوا!' : diff === 0 ? '🤝 تعادل' : '😅 خسرتوا';
    const sub = angry ? 'فزتوا بثلاثة… بس المباراة خلصت قبل وقتها.' : kind === 'time' && S.endAt < DUR ? 'أمك نادت… والمباراة خلصت.' : 'خلص الوقت!';
    const momNote = S.stats.ran ? `<div class="quote"><div class="frame sm">${IMG.mom}</div><div><b>أمك</b><p>«أم سعود اتصلت علي… تعال نتفاهم 😠»</p></div></div>` : '';
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card ${won || angry ? 'win' : 'lose'}">
        <h2>${title}</h2>
        <p>${sub}</p>
        <div class="fb-final"><span class="us">فريقك</span><b>${ar(us)} - ${ar(them)}</b><span class="them">فريق سعود</span></div>
        <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <div class="mg-stats">
          <span>⚽ أهدافك ${ar(S.stats.goals)}</span><span>🤝 تمريرات ${ar(S.stats.passes)}</span><span>🦶 شوتات ${ar(S.stats.shots)}</span><span>🦵 قطعت ${ar(S.stats.tackles)}</span>${S.stats.scold ? `<span>🚗 تهاوشت مع صاحب السيارة</span>` : ''}
        </div>
        ${momNote}
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي… العب مرة ثانية</span>'}</div>
        <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
        <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مباراة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
      </div>`);
  }

  // ---------- الحلقة ----------
  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (S.state !== 'pick') update(dt);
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
