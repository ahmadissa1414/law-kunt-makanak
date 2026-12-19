// فصل الجامعة (للأولاد): «طبخة السكن».
// أول مرة تطبخ في سكن الجامعة! أمك تملي عليك الطبخة بمكالمة فيديو (مرة وحدة!)،
// وانت تختار المقادير بالترتيب، وتقلّب في الوقت الصح… قبل ما يحترق ويصيح جهاز الحريق 🚨
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksUni, perkHtmlUni, saveUni } from './uni.js';

const ING = {
  oil: ['🫒', 'زيت'], onion: ['🧅', 'بصل'], tomato: ['🍅', 'طماطم'], egg: ['🥚', 'بيض'], salt: ['🧂', 'ملح'], pepper: ['🌶️', 'فلفل'],
  pasta: ['🍝', 'مكرونة'], sauce: ['🥫', 'صلصة'], garlic: ['🧄', 'ثوم'], cheese: ['🧀', 'جبن'], chicken: ['🍗', 'دجاج'], rice: ['🍚', 'رز'],
  spice: ['🫙', 'بهارات'], water: ['💧', 'موية'], choc: ['🍫', 'شوكولاتة'], milk: ['🥛', 'حليب'],
};
const DISHES = [
  { icon: '🍳', name: 'شكشوكة', steps: ['oil', 'onion', 'tomato', 'egg', 'salt'], t: 32 },
  { icon: '🍝', name: 'مكرونة بالصلصة', steps: ['water', 'pasta', 'oil', 'garlic', 'sauce', 'cheese'], t: 38 },
  { icon: '🍛', name: 'كبسة دجاج', steps: ['oil', 'onion', 'chicken', 'spice', 'tomato', 'water', 'rice'], t: 46 },
];
const WRONG = {
  choc: '«شوكولاتة؟! 🍫 وش ذا يا شيف؟»', milk: '«حليب بالطبخة؟! 🥛 بطني يعورني من الحين»', cheese: '«جبن؟ مو وقته! 🧀»', egg: '«بيض؟! هذي مو شكشوكة 🥚»',
  rice: '«رز؟ ترى مو كبسة! 🍚»', pasta: '«مكرونة؟ وش صار؟ 🍝»', salt: '«ملح زيادة… بحر! 🧂»', water: '«موية؟ صارت شوربة 💧»',
};
const MODS = [
  { key: 'lowgas', icon: '🔥', name: 'الغاز ضعيف', desc: 'الطبخ أبطأ… والشباب جوعانين' },
  { key: 'call', icon: '📶', name: 'النت يقطع', desc: 'مكالمة أمك بتقطع… تشوف الطبخة ثانيتين بس!' },
  { key: 'guest', icon: '🧑‍🏫', name: 'المشرف بيذوق', desc: 'مشرف السكن جاي… الذوق لازم يكون ممتاز' },
];
const TRAITS = [
  ['chefU', '👨‍🍳', 'شيف السكن', (s) => s.avg >= 85],
  ['memorycook', '🧠', 'يحفظ الطبخة', (s) => s.wrong === 0],
  ['smokeboy', '🚨', 'شغّل جهاز الحريق', (s) => s.alarms >= 1],
  ['hungryroom', '😩', 'جوّع الشباب', (s) => s.late >= 1],
  ['carefulcook', '🥄', 'يقلّب بوقته', (s) => s.burns === 0 && s.raw <= 1],
];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

export function startCook(root, opts) {
  const g = 'm';
  const T = (s) => gx(s, g);
  const P = perksUni();
  const mom = avatar({ ...defaultLook('f', 45), skin: opts.look?.skin ?? 1, scarf: 0 }, 54);
  const mates = [['سلطان', 0], ['ماجد', 2], ['بندر', 3]].map(([n, s]) => ({ n, svg: avatar({ ...defaultLook('m', 20), skin: s, hair: s + 1 }, 40) }));
  root.innerHTML = `<div class="mg cook">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="ck-d">🍳</span><span>⏱️ <b id="ck-t">٠</b></span><span>🚨 <b id="ck-a">٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="ck-top"><div class="ck-mates" id="ck-mates"></div><div class="ck-steps" id="ck-steps"></div></div>
    <div class="ck-stove"><div class="ck-pan" id="ck-pan">🍳</div><div class="ck-heat"><i id="ck-h"></i><em></em></div><button class="mg-b ck-stir" id="ck-stir" disabled>🥄<small>قلّب</small></button></div>
    <p class="sd-say" id="ck-say"></p>
    <div class="ck-shelf" id="ck-shelf"></div>
    <div class="ck-memo" id="ck-memo"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__cook = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const say = (t) => { const el = $('#ck-say'); el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = { state: 'intro', mod, di: -1, dish: null, step: 0, phase: 'none', heat: 0, t: 0, taste: [], cur: 100, wrong: 0, burns: 0, raw: 0, alarms: 0, smoke: 0, late: 0, hunger: 100, pan: [] };
    $('#mg-mod').textContent = mod ? `${mod.icon} ${mod.name}` : '';
    $('#ck-shelf').innerHTML = ''; $('#ck-steps').innerHTML = ''; $('#ck-memo').className = 'ck-memo';
    const uses = { brain: 'تشوف الطبخة وقت أطول', organized: 'تشوف الطبخة وقت أطول', calm: 'الأخضر أوسع', social: 'الشباب يصبرون', honest: '', creative: 'تعرف تصلّح الغلط مرة', procrast: '', nervy: 'يدك تستعجل', shady: '' };
    card(`<h2>🍳 طبخة السكن</h2>
      <div class="quote"><div class="frame sm">${mom}</div><div><b>أمك (مكالمة فيديو 📱)</b><p>«يا ولدي لا تاكل بطاطس كل يوم! بقولك الطبخة مرة وحدة… ركّز!»</p></div></div>
      <ul class="mk-rules"><li>📱 احفظ المقادير بالترتيب</li><li>🧺 اختار المقدار الصح من الرف</li><li>🥄 قلّب لما المؤشر يكون في الأخضر… لا بدري ولا متأخر 🔥</li><li>🚨 لو احترق مرتين… جهاز الحريق يصيح والسكن كله ينزل!</li></ul>
      ${perkHtmlUni(P, uses)}
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">📱 رد على أمك</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const memoT = () => (S.mod?.key === 'call' ? 2.5 : 5) + (P.has('brain') || P.has('organized') ? 2 : 0) + S.di * 0.8;
  function nextDish() {
    if (S.dish) S.taste.push(Math.max(0, Math.round(S.cur)));
    S.di++;
    if (S.di >= DISHES.length) return finish();
    S.dish = DISHES[S.di]; S.step = 0; S.cur = 100; S.pan = []; S.smoke = 0; S.fixed = false;
    S.t = S.dish.t + (S.mod?.key === 'lowgas' ? 8 : 0) + (P.has('social') ? 5 : 0);
    S.phase = 'memo'; S.memo = memoT();
    $('#ck-d').textContent = `${S.dish.icon} ${S.dish.name}`;
    $('#ck-memo').innerHTML = `<div class="frame sm">${mom}</div><div><b>أمك: «${S.dish.name}؟ سهلة! اسمع…»</b><p>${S.dish.steps.map((k, i) => `<span>${ar(i + 1)}. ${ING[k][0]} ${ING[k][1]}</span>`).join('')}</p><div class="qz-timer"><i id="ck-mt"></i></div></div>`;
    $('#ck-memo').className = 'ck-memo show';
    const pool = new Set(S.dish.steps);
    for (const k of shuffle(Object.keys(ING))) { if (pool.size >= 10) break; pool.add(k); }
    S.shelf = shuffle([...pool]);
    drawAll();
  }
  function drawAll() {
    $('#ck-mates').innerHTML = mates.map((m) => `<div><div class="frame sm">${m.svg}</div><small>${S.hunger < 35 ? '😩' : S.hunger < 65 ? '🤤' : '🙂'}</small></div>`).join('');
    $('#ck-steps').innerHTML = S.dish ? S.dish.steps.map((k, i) => `<span class="${i < S.step ? 'ok' : i === S.step ? 'cur' : ''}">${i < S.step ? ING[k][0] : '❓'}</span>`).join('') : '';
    $('#ck-shelf').innerHTML = (S.shelf || []).map((k) => `<button class="ck-i" data-i="${k}"${S.phase !== 'pick' ? ' disabled' : ''}><i>${ING[k][0]}</i><small>${ING[k][1]}</small></button>`).join('');
    $('#ck-pan').textContent = S.pan.length ? S.pan.slice(-3).join('') : '🍳';
    $('#ck-pan').className = `ck-pan ${S.smoke > 0 ? 'smoke' : ''} ${S.phase === 'heat' ? 'sizzle' : ''}`;
    $('#ck-stir').disabled = S.phase !== 'heat';
    $('#ck-a').textContent = ar(S.alarms);
  }
  const zone = () => [P.has('calm') ? 0.55 : 0.6, P.has('calm') ? 0.9 : 0.85];
  function pickIng(k) {
    if (S.state !== 'play' || S.phase !== 'pick') return;
    const want = S.dish.steps[S.step];
    if (k !== want) {
      S.wrong++;
      if (P.has('creative') && !S.fixed) { S.fixed = true; return say(`🎨 حطيت ${ING[k][1]}… وانتبهت وشلته بسرعة! 😅`); }
      S.cur -= 15; S.pan.push(ING[k][0]);
      say(`${pick(mates).n}: ${WRONG[k] || `«${ING[k][1]}؟ متأكد؟ 🤨»`}`); shake();
      drawAll(); return;
    }
    S.pan.push(ING[k][0]);
    S.phase = 'heat'; S.heat = 0;
    say(pick(['🔥 تشششش… انتبه للمؤشر!', '🔥 حطيته! الحين قلّب بوقته', '🔥 الريحة بدت تطلع 😋']));
    drawAll();
  }
  function stir() {
    if (S.state !== 'play' || S.phase !== 'heat') return;
    const [lo, hi] = zone();
    if (S.heat < lo) { S.raw++; S.cur -= 8; say(pick(['🥄 بدري! لسا نيّ 😬', '🥄 «ترى لسا ما استوى!»'])); }
    else if (S.heat <= hi) { say(pick(['👌 مضبوط!', '😋 ريحة تفتح النفس!', '👨‍🍳 شيف!'])); }
    else { S.cur -= 4; say('🥄 لحقت عليه… شوي محروق'); }
    advance();
  }
  function advance() {
    S.step++;
    S.phase = S.step >= S.dish.steps.length ? 'done' : 'pick';
    if (S.phase === 'done') serve(); else drawAll();
  }
  function shake() { const el = root.querySelector('.mg'); el.classList.add('shaky'); setTimeout(() => el.classList.remove('shaky'), 400); }
  function burn() {
    S.burns++; S.smoke++; S.cur -= 15;
    if (S.smoke >= 2) { S.alarms++; S.cur -= 10; say('🚨🚨 جهاز الحريق صاح! السكن كله نزل تحت 😂'); if (navigator.vibrate) navigator.vibrate([80, 60, 80]); S.smoke = 0; }
    else say('💨 احترق!! الدخان طلع… افتح الشباك!');
    advance();
  }
  function serve() {
    S.phase = 'serve';
    const v = Math.max(0, Math.round(S.cur));
    const strict = S.mod?.key === 'guest';
    const r = v >= (strict ? 90 : 80) ? pick(['«والله إنها أحسن من المطعم! 😍»', '«افتح مطعم يا شيف! 😂»', '«تسلم يدك يا شيف!»']) : v >= 55 ? pick(['«تنوكل… 🙂»', '«مو بطالة، بس أمك أحسن 😅»']) : pick(['«… نطلب توصيل؟ 🛵»', '«وش هذا؟ 😶»']);
    say(`🍽️ ${pick(mates).n}: ${r}`);
    if (strict && v < 70) S.cur -= 10;
    drawAll();
    setTimeout(() => { if (S.state === 'play') nextDish(); }, 1600);
  }
  $('#ck-stir').addEventListener('pointerdown', (e) => { e.preventDefault(); stir(); });
  root.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-i]'); if (b) { e.preventDefault(); pickIng(b.dataset.i); } });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); nextDish(); }
  });

  function tick(dt) {
    if (S.state !== 'play' || !S.dish) return;
    if (S.phase === 'memo') {
      S.memo -= dt;
      const mt = $('#ck-mt'); if (mt) mt.style.width = `${Math.max(0, S.memo / memoT() * 100)}%`;
      if (S.memo <= 0) { S.phase = 'pick'; $('#ck-memo').className = 'ck-memo'; say(S.mod?.key === 'call' ? '📶 «يا ولدي تسمعني؟…» انقطع النت! 😱' : '📱 «يلا بالعافية!» — أمك سكّرت'); drawAll(); }
      return;
    }
    if (S.phase === 'serve') return;
    S.t -= dt;
    $('#ck-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#ck-t').parentElement.classList.toggle('neg', S.t < 8);
    S.hunger = Math.max(0, S.t / (S.dish.t + 8) * 100);
    if (S.t <= 0) { S.late++; S.cur -= 25; say('😩 الشباب طلبوا بيتزا… وطبختك بردت'); S.step = S.dish.steps.length; S.phase = 'done'; return serve(); }
    if (S.phase === 'heat') {
      S.heat += dt * (S.mod?.key === 'lowgas' ? 0.28 : 0.4) * (P.has('nervy') ? 1.15 : 1);
      const h = $('#ck-h'); const [lo, hi] = zone();
      h.style.width = `${Math.min(100, S.heat / 1.15 * 100)}%`;
      h.className = S.heat < lo ? '' : S.heat <= hi ? 'ok' : 'hot';
      root.querySelector('.ck-heat em').style.cssText = `inset-inline-start:${lo / 1.15 * 100}%;width:${(hi - lo) / 1.15 * 100}%`;
      if (S.heat >= 1.15) burn();
    } else { const h = $('#ck-h'); h.style.width = '0%'; }
  }

  function finish() {
    S.state = 'over';
    const avg = S.taste.length ? Math.round(S.taste.reduce((a, b) => a + b, 0) / S.taste.length) : 0;
    const score = S.taste.reduce((a, b) => a + b, 0) * 3 - S.alarms * 40;
    const st = { avg, wrong: S.wrong, alarms: S.alarms, late: S.late, burns: S.burns, raw: S.raw };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveUni('cook', Math.max(0, score), got.map((x) => x[0]));
    const sayN = avg >= 85 ? pick([['maqult', 'ما قلت لك؟ اللي يسمع كلام أمه ما يجوع.'], ['jadda', 'ما شاء الله! طبخك يذكرني بطبخ جدك… لا لا، أحسن 😄']])
      : S.alarms ? pick([['trend', '«إنذار الحريق الساعة ٢ الفجر» 🚨 ترند السكن!'], ['qurshain', 'جهاز الحريق مو منبّه للغدا يا ولد 😂']])
        : pick([['law', 'لو حفظت الطبخة زين… كان ما حطيت الشوكولاتة 😂'], ['areef', 'حيلة: الزيت أول دايم، والملح آخر شي.']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${avg >= 85 ? '👨‍🍳 شيف السكن!' : avg >= 60 ? '🍽️ تنوكل!' : '🛵 نطلب توصيل؟'}</h2>
      <div class="ck-plates">${DISHES.map((d, i) => `<span>${d.icon}<b>${ar(S.taste[i] ?? 0)}</b></span>`).join('')}</div>
      <div class="mg-score"><b>${ar(Math.max(0, score))}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report"><li>😋 متوسط الطعم: ${ar(avg)}٪</li>${S.wrong ? `<li>🍫 حطيت مقادير غلط ${ar(S.wrong)} مرة</li>` : '<li>🧠 ولا مقدار غلط!</li>'}${S.burns ? `<li>💨 احترق ${ar(S.burns)} مرة</li>` : ''}${S.alarms ? `<li>🚨 جهاز الحريق صاح ${ar(S.alarms)} مرة</li>` : ''}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith("«") ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 طبخة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, avg >= 60 ? 'win' : 'lose');
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
