// فصل الطفولة، مهمة البنات الثانية: «مطبخ جدتي».
// جارات جدتك جايات: [صبّي|صبّي] القهوة، [سوّي|سوّي] الشاي، [اقلي|اقلي] اللقيمات لين تصير ذهبية، و[قدّمي|قدّمي] قبل ما يزهقون.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const DUR = 100;
const FRY_OK = 4, FRY_BURN = 7.5;

const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const times = (n) => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : `${ar(n)} ${n <= 10 ? 'مرات' : 'مرة'}`);

const MENU = {
  coffee: ['☕', 'قهوة'], tea: ['🍵', 'شاي'], mint: ['🌿', 'شاي بنعناع'], luq: ['🍯', 'لقيمات'], dates: ['🌴', 'تمر'],
};
const GUESTS = [
  ['أم سعد', { skin: 1, scarf: 1 }], ['أم فهد', { skin: 2, scarf: 3 }], ['أم خالد', { skin: 0, scarf: 6 }], ['أم ناصر', { skin: 2, scarf: 7 }],
  ['أم عبدالله', { skin: 1, scarf: 8 }], ['أم سلطان', { skin: 3, scarf: 2 }], ['أم نواف', { skin: 1, scarf: 9 }], ['أم تركي', { skin: 0, scarf: 4 }],
];
const HAPPY = ['تسلم يدينك يا بنتي! 😍', 'ما شاء الله، طباخة مثل جدتها!', 'الله يوفقك ويسعدك!', 'هذي القهوة ولا بلاش!', 'يا حلوك وأنتي تضيفين!', 'الله يخليك لجدتك!', 'بنت أصول ما شاء الله!'];
const ANGRY = ['الله يهديكم… أنا ماشية 😤', 'نجي مرة ثانية إن شاء الله… 😒', 'طوّلتوا! عندي عشا!'];
const GRANNY = ['صبّي القهوة باليمين يا بنتي.', 'اللقيمات لا تحترق! طلّعيها وهي ذهبية.', 'الضيف أول، وبعدين أنتي.', 'شوي شوي على الدلة، لا تفيض.', 'لا تنسين الدبس على اللقيمات!', 'الشاي بنعناع لأم فهد، تحبه.'];

const MODS = [
  { key: 'cousin', icon: '👦', name: 'ولد خالتك جوعان', desc: 'يدخل يسرق اللقيمات! اضغطي عليه يطلع.' },
  { key: 'vip', icon: '👑', name: 'جارة مستعجلة', desc: 'وحدة من الضيفات صبرها قصير مرة.' },
  { key: 'crowd', icon: '👥', name: 'الضيوف زادوا', desc: 'جاء ضيوف أكثر من المتوقع!' },
  { key: 'fire', icon: '🔥', name: 'النار قوية', desc: 'اللقيمات تستوي أسرع… وتحترق أسرع.' },
];

const END_SAY = [
  ['jadda', 'كذا كنت أضيّف أنا وأنا بعمرك… بس كانت عندنا دلة وحدة وصبر كبير.'],
  ['wasfa', 'اللقيمات الذهبية سرها: الزيت حار والعجين مرتاح.'],
  ['qurshain', 'كم كيلو دقيق راح؟ الضيافة حلوة بس الحساب حلو بعد!'],
  ['oloom', 'أم سعد قالت لأم خالد إن قهوتك أحلى من قهوة بنتها. سمعت بنفسي.'],
  ['trend', 'فيديو «لقيمات جدتي» بيجيب مليون مشاهدة! 🍯'],
  ['maqult', 'ما قلت لك؟ الضيف ما ينتظر.'],
  ['areef', 'حيلة: حطّي العجين أول، وانتي تنتظرين صبّي القهوة.'],
  ['law', 'لو أنا اللي أضيّف… كان الضيوف طلعوا قبل ما يجلسون.'],
];

const TRAITS = [
  ['host', '☕', 'مضيافة', (s) => s.served >= 6],
  ['chef', '🍯', 'طباخة', (s) => s.golden >= 6 && s.burnt <= 1],
  ['steadyhand', '🫗', 'يدها ثابتة', (s) => s.cups >= 3 && s.spills === 0],
  ['quickhost', '⚡', 'خفيفة', (s) => s.served >= 4 && s.left === 0],
  ['slowhost', '🐢', 'على راحتها', (s) => s.left >= 3],
  ['guard', '🛡️', 'حامية المطبخ', (s) => s.shoo >= 2],
];

export function startKitchen(root, opts) {
  const name = opts.name || 'نورة';
  const look = { ...(opts.look || defaultLook('f', 9)), gender: 'f', age: 9, glasses: false, acc: null };
  const grannySvg = avatar({ ...defaultLook('f', 75), skin: look.skin ?? 1, scarf: 0, glasses: true }, 54);
  const meSvg = avatar(look, 54);
  const cousinSvg = avatar({ ...defaultLook('m', 7), skin: look.skin ?? 1, head: 'none', hair: 2 }, 60);

  root.innerHTML = `
  <div class="mg kitchen">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="kt-t">${ar(DUR)}</b></span>
      <span>😊 <b id="kt-served">٠</b></span>
      <span>💰 <b id="kt-tips">٠</b></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <div class="kt-majlis" id="kt-majlis"></div>
    <div class="kt-mid">
      <div class="kt-granny"><div class="frame sm">${grannySvg}</div><p id="kt-gsay"></p></div>
      <div class="kt-tray" id="kt-tray"></div>
    </div>
    <div class="kt-kitchen">
      <div class="kt-st coffee"><b>☕ الدلة</b><div class="kt-cup"><i id="kt-fill"></i><span class="line"></span></div><button class="kt-btn" id="kt-pour">🫗 اضغطي مطوّل</button></div>
      <div class="kt-st tea"><b>🍵 الشاي</b><div class="kt-glass" id="kt-glass">🫙</div><div class="kt-row"><button class="kt-btn" id="kt-teab">🍵 صبّي</button><button class="kt-btn" id="kt-mint" disabled>🌿</button><button class="kt-btn" id="kt-tgo" disabled>✔️</button></div></div>
      <div class="kt-st fry"><b>🍳 اللقيمات</b><div class="kt-pan" id="kt-pan">${'<button class="kt-ball" disabled></button>'.repeat(3)}</div><div class="kt-row"><button class="kt-btn" id="kt-dough">🥣 عجين</button><span class="kt-plate" id="kt-plate">🍽️ ٠</span><button class="kt-btn" id="kt-honey" disabled>🍯 دبس</button></div></div>
      <div class="kt-st dates"><b>🌴 التمر</b><button class="kt-big" id="kt-dates">🌴</button><small>جاهز على طول</small></div>
    </div>
    <div class="kt-cousin" id="kt-cousin" hidden>${cousinSvg}<span>😋</span></div>
    <div class="mg-over" id="mg-over"></div>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const $t = $('#kt-t'), $served = $('#kt-served'), $tips = $('#kt-tips'), $mod = $('#mg-mod'), $over = $('#mg-over');
  const $majlis = $('#kt-majlis'), $tray = $('#kt-tray'), $gsay = $('#kt-gsay');
  const $fill = $('#kt-fill'), $pour = $('#kt-pour'), $glass = $('#kt-glass'), $teab = $('#kt-teab'), $mint = $('#kt-mint'), $tgo = $('#kt-tgo');
  const $balls = [...root.querySelectorAll('.kt-ball')], $dough = $('#kt-dough'), $plate = $('#kt-plate'), $honey = $('#kt-honey'), $dates = $('#kt-dates');
  const $cousin = $('#kt-cousin');

  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__kit = () => S;
  let S;
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = {
      state: 'intro', t: DUR, mod, seats: [null, null, null], queue: shuffle(GUESTS), nextT: 1.5, vipDone: mod?.key !== 'vip',
      tray: [], pouring: false, fill: 0, tea: 0, teaMint: false, teaT: 0, pan: [null, null, null], plate: 0, burntOn: 0,
      served: 0, left: 0, tips: 0, golden: 0, burnt: 0, spills: 0, cups: 0, shoo: 0, stolen: 0, cousin: null, cousinT: 18,
      gT: 4, log: [],
    };
    $mod.textContent = mod ? `${mod.icon} ${mod.name}` : '';
    render(); renderTray();
    $over.className = 'mg-over show';
    $over.innerHTML = `<div class="mg-card">
      <h2>🍯 مطبخ جدتي</h2>
      <div class="quote"><div class="frame sm">${grannySvg}</div><div><b>جدتك</b><p>«يا ${name}، جاراتي جايات بعد شوي… ساعديني نضيّفهم! كل وحدة لها طلب، لا تخلينها تنتظر.»</p></div></div>
      <ul class="mk-rules"><li>☕ اضغطي مطوّل على الدلة ووقفي عند الخط</li><li>🍳 طلّعي اللقيمات لما تصير ذهبية 🟡 قبل ما تحترق</li><li>🍯 ٣ لقيمات + دبس = صحن لقيمات</li><li>👆 الجاهز يروح للصينية، وبعدين اضغطي على الضيفة</li></ul>
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🍯 يلا نضيّف</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`;
  }
  function newGuest() {
    const [gn, gl] = S.queue.shift() || pick(GUESTS);
    const vip = !S.vipDone && S.served >= 1;
    if (vip) S.vipDone = true;
    const n = Math.random() < 0.45 ? 2 : 1;
    const pool = ['coffee', 'coffee', 'tea', 'mint', 'luq', 'dates'];
    const order = [];
    while (order.length < n) { const k = pick(pool); if (!order.includes(k)) order.push(k); }
    const pat = vip ? 22 : 45 - Math.min(10, S.served * 1.2);
    return { name: gn, svg: avatar({ ...defaultLook('f', 45), ...gl }, 50), order, got: [], pat, max: pat, vip, mood: '' };
  }
  function gSay(t, hold = 3) { $gsay.textContent = t; $gsay.classList.remove('pop'); void $gsay.offsetWidth; $gsay.classList.add('pop'); S.gHold = hold; }

  // ---------- الإدخال ----------
  const onDown = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.state === 'play' && !el.disabled) fn(e); });
  onDown($pour, () => { if (S.tray.length >= 3) return trayFull(); S.pouring = true; S.fill = Math.max(0, S.fill); });
  const endPour = () => {
    if (!S.pouring) return; S.pouring = false;
    if (S.fill >= 0.62 && S.fill <= 0.88) { S.cups++; addTray('coffee'); }
    else if (S.fill > 0.88) { S.spills++; gSay('فاضت! 🫗 شوي شوي يا بنتي.'); }
    else if (S.fill > 0.1) gSay('الفنجال ناقص… صبّي لين الخط.');
    S.fill = 0;
  };
  $pour.addEventListener('pointerup', endPour); $pour.addEventListener('pointerleave', endPour); $pour.addEventListener('pointercancel', endPour);
  onDown($teab, () => { if (S.tea) return; S.tea = 1; S.teaT = 1.2; S.teaMint = false; $teab.disabled = true; });
  onDown($mint, () => { S.teaMint = !S.teaMint; $mint.classList.toggle('on', S.teaMint); });
  onDown($tgo, () => { if (S.tray.length >= 3) return trayFull(); addTray(S.teaMint ? 'mint' : 'tea'); S.tea = 0; S.teaMint = false; $mint.classList.remove('on'); $teab.disabled = false; $mint.disabled = true; $tgo.disabled = true; $glass.textContent = '🫙'; });
  onDown($dough, () => { const i = S.pan.findIndex((x) => x === null); if (i < 0) return; S.pan[i] = 0; });
  $balls.forEach((b, i) => onDown(b, () => {
    const c = S.pan[i]; if (c === null) return;
    const k = S.mod?.key === 'fire' ? 1.5 : 1;
    if (c * k < FRY_OK) { gSay('لسا نية! 😬 خليها شوي.'); return; }
    S.pan[i] = null;
    if (c * k > FRY_BURN) { S.burnt++; S.burntOn++; gSay(pick(['احترقت! 🖤 للزبالة.', 'هذي فحمة مو لقيمة 😅'])); }
    else { S.golden++; S.plate++; }
  }));
  onDown($honey, () => { if (S.plate < 3) return; if (S.tray.length >= 3) return trayFull(); S.plate -= 3; addTray('luq'); });
  onDown($dates, () => { if (S.tray.length >= 3) return trayFull(); addTray('dates'); });
  $majlis.addEventListener('pointerdown', (e) => { const s = e.target.closest('[data-seat]'); if (s && S.state === 'play') serve(+s.dataset.seat); });
  $tray.addEventListener('pointerdown', (e) => { const s = e.target.closest('[data-tray]'); if (s && S.state === 'play') { S.tray.splice(+s.dataset.tray, 1); renderTray(); } });
  onDown($cousin, () => { if (!S.cousin) return; S.cousin = null; S.shoo++; $cousin.hidden = true; gSay('اطلع برا يا ولد! 😂 وخذ وحدة بس.'); });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; $over.className = 'mg-over'; $over.innerHTML = ''; gSay('بسم الله… أول ضيفة على وصول!'); }
  });

  function trayFull() { gSay('الصينية مليانة! قدّمي اللي فيها أول.'); }
  function addTray(k) { S.tray.push(k); renderTray(); }
  function serve(i) {
    const g = S.seats[i]; if (!g || g.leaving) return;
    let any = false;
    for (const k of g.order) {
      if (g.got.includes(k)) continue;
      const j = S.tray.indexOf(k);
      if (j >= 0) { S.tray.splice(j, 1); g.got.push(k); any = true; }
    }
    if (!any) { g.mood = 'هذا مو طلبي يا بنتي 🙂'; g.moodT = 1.6; renderTray(); return; }
    if (g.got.length === g.order.length) {
      const tip = g.pat / g.max > 0.6 ? 3 : g.pat / g.max > 0.3 ? 2 : 1;
      S.served++; S.tips += tip + (g.vip ? 3 : 0);
      g.mood = pick(HAPPY); g.moodT = 1.8; g.leaving = 1.8; g.happy = true;
      S.log.push(`${g.name}: ${g.order.map((k) => MENU[k][0]).join('')} 😍`);
    }
    renderTray(); render();
  }

  // ---------- التحديث ----------
  function update(dt) {
    if (S.state !== 'play') return;
    S.t -= dt;
    if (S.t <= 0) { S.t = 0; return finish(); }
    if (S.gHold > 0) S.gHold -= dt; else { S.gT -= dt; if (S.gT <= 0) { S.gT = 9 + Math.random() * 5; gSay(pick(GRANNY)); } }
    // الضيوف
    S.nextT -= dt;
    const maxSeats = S.mod?.key === 'crowd' ? 3 : S.t > DUR - 25 ? 2 : 3;
    const free = S.seats.findIndex((x, i) => x === null && i < maxSeats);
    if (free >= 0 && S.nextT <= 0 && S.t > 8) { S.seats[free] = newGuest(); S.nextT = S.mod?.key === 'crowd' ? 4 : 7 + Math.random() * 4; }
    for (let i = 0; i < 3; i++) {
      const g = S.seats[i]; if (!g) continue;
      if (g.moodT > 0) g.moodT -= dt;
      if (g.leaving) { g.leaving -= dt; if (g.leaving <= 0) S.seats[i] = null; continue; }
      g.pat -= dt;
      if (g.pat <= 0) { g.leaving = 1.8; g.mood = pick(ANGRY); g.moodT = 1.8; S.left++; S.log.push(`${g.name}: طلعت زعلانة 😤`); }
    }
    // القهوة
    if (S.pouring) { S.fill += dt * 0.55; if (S.fill > 1.05) { S.pouring = false; S.spills++; S.fill = 0; gSay('فاضت! 🫗 انتبهي!'); } }
    // الشاي
    if (S.tea === 1) { S.teaT -= dt; if (S.teaT <= 0) { S.tea = 2; $glass.textContent = '🍵'; $mint.disabled = false; $tgo.disabled = false; } }
    // المقلاة
    const k = S.mod?.key === 'fire' ? 1.5 : 1;
    for (let i = 0; i < 3; i++) if (S.pan[i] !== null) S.pan[i] += dt;
    // ولد خالتك
    if (S.mod?.key === 'cousin') {
      S.cousinT -= dt;
      if (!S.cousin && S.cousinT <= 0) { S.cousin = { t: 3 }; S.cousinT = 14 + Math.random() * 6; $cousin.hidden = false; }
      if (S.cousin) { S.cousin.t -= dt; if (S.cousin.t <= 0) { S.cousin = null; $cousin.hidden = true; if (S.plate > 0) { S.stolen += Math.min(2, S.plate); S.plate -= Math.min(2, S.plate); gSay('أكل اللقيمات! 😱'); } else gSay('ما لقى شي وطلع 😂'); } }
    }
    render(k);
  }
  function render(k = S.mod?.key === 'fire' ? 1.5 : 1) {
    $t.textContent = ar(Math.ceil(S.t));
    $served.textContent = ar(S.served);
    $tips.textContent = ar(S.tips);
    $majlis.innerHTML = S.seats.map((g, i) => !g ? '<div class="kt-seat empty"><i>🪑</i></div>' : `
      <button class="kt-seat ${g.vip ? 'vip' : ''} ${g.happy ? 'happy' : ''} ${g.leaving && !g.happy ? 'angry' : ''}" data-seat="${i}">
        <div class="kt-av">${g.svg}</div><b>${g.vip ? '👑 ' : ''}${g.name}</b>
        <div class="kt-order">${g.order.map((o) => `<span class="${g.got.includes(o) ? 'got' : ''}" title="${MENU[o][1]}">${MENU[o][0]}${o === 'mint' ? '<small>🍵</small>' : ''}</span>`).join('')}</div>
        <div class="kt-pat"><i style="width:${Math.max(0, g.pat / g.max * 100)}%" class="${g.pat / g.max < 0.33 ? 'low' : ''}"></i></div>
        ${g.moodT > 0 ? `<p class="kt-say">${g.mood}</p>` : ''}
      </button>`).join('');
    $fill.style.height = `${Math.min(100, S.fill * 100)}%`;
    $fill.classList.toggle('over', S.fill > 0.88);
    $balls.forEach((b, i) => {
      const c = S.pan[i];
      b.disabled = c === null;
      b.className = 'kt-ball' + (c === null ? '' : c * k < FRY_OK ? ' raw' : c * k > FRY_BURN ? ' burnt' : ' gold');
      b.style.setProperty('--p', c === null ? 0 : Math.min(1, c * k / FRY_BURN));
    });
    $plate.textContent = `🍽️ ${ar(S.plate)}`;
    $honey.disabled = S.plate < 3;
  }
  function renderTray() {
    $tray.innerHTML = `<b>الصينية</b>${[0, 1, 2].map((i) => S.tray[i] ? `<button class="kt-ti" data-tray="${i}">${MENU[S.tray[i]][0]}${S.tray[i] === 'mint' ? '<small>🌿</small>' : ''}</button>` : '<span class="kt-ti empty"></span>').join('')}`;
  }

  // ---------- النهاية ----------
  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const score = Math.max(0, S.served * 60 + S.tips * 10 + S.golden * 5 - S.left * 30 - S.spills * 10 - S.burnt * 5);
    const st = { served: S.served, golden: S.golden, burnt: S.burnt, cups: S.cups, spills: S.spills, left: S.left, shoo: S.shoo };
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.kit = sv.kit || { plays: 0, best: 0 };
    sv.kit.plays++;
    const best = score > sv.kit.best; if (best) sv.kit.best = score;
    for (const [key] of got) sv.traits[key] = (sv.traits[key] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    const [nk, line] = pick(END_SAY);
    const n = NARRATORS[nk];
    const guests = (n) => (n === 0 ? 'ولا ضيفة' : n === 1 ? 'ضيفة وحدة' : n === 2 ? 'ضيفتين' : n <= 10 ? `${ar(n)} ضيفات` : `${ar(n)} ضيفة`);
    const R = [`😊 ضيّفتي ${guests(S.served)}`, S.left ? `😤 ${S.left === 1 ? 'ضيفة وحدة طلعت زعلانة' : `${ar(S.left)} ضيفات طلعوا زعلانين`}` : '💛 ولا ضيفة زعلت', `🍯 لقيمات ذهبية: ${ar(S.golden)}`];
    if (S.burnt) R.push(`🖤 احترقت ${times(S.burnt)}`);
    if (S.spills) R.push(`🫗 فاضت الدلة ${times(S.spills)}`);
    if (S.mod?.key === 'cousin') R.push(S.stolen ? `👦 ولد خالتك أكل ${ar(S.stolen)} لقيمات` : '👦 ولد خالتك طلع بدون غنيمة 😂');
    const win = S.served >= 4 && S.left <= 1;
    $over.className = 'mg-over show';
    $over.innerHTML = `
      <div class="mg-card ${win ? 'win' : 'lose'}">
        <h2>${win ? '🍯 جدتك فخورة فيك!' : '😅 المطبخ غلبك اليوم'}</h2>
        <div class="quote"><div class="frame sm">${grannySvg}</div><div><b>جدتك</b><p>«${win ? `ما شاء الله يا ${name}! بكرة أعلمك الكليجا.` : 'ما عليه يا بنتي، المطبخ يبي تعوّد. المرة الجاية أحسن.'}»</p></div></div>
        <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي… العبي مرة ثانية</span>'}</div>
        <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
        <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 ضيافة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
      </div>`;
  }

  let raf = 0, last = 0, alive = true, acc = 0;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    acc += dt;
    if (acc >= 0.05) { update(acc); acc = 0; }
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) {
    alive = false; cancelAnimationFrame(raf);
    if (exit) opts.onExit?.();
  }
  reset();
  raf = requestAnimationFrame(loop);
  void meSvg;
  return { stop, debug: () => S };
}
