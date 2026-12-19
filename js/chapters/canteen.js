// فصل المدرسة (للأولاد): «طابور المقصف».
// الفسحة قصيرة، والطابور طويل، وربعك موصينك… واللي يدخل قدامك كثير.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick, gx } from '../text.js';
import { perks, perkHtml, saveSchool, times } from './school.js';

const ITEMS = [
  { k: 'cheese', icon: '🥪', name: 'سندويشة جبن', p: 2, food: true, good: true },
  { k: 'falafel', icon: '🧆', name: 'فلافل', p: 2, food: true, good: true },
  { k: 'juice', icon: '🧃', name: 'عصير', p: 1, good: true },
  { k: 'water', icon: '💧', name: 'ماء', p: 1, good: true },
  { k: 'chips', icon: '🍟', name: 'شيبس', p: 1, food: true },
  { k: 'cake', icon: '🧁', name: 'كيك', p: 2, food: true },
];
const IT = Object.fromEntries(ITEMS.map((x) => [x.k, x]));
const FRIENDS = ['سعود', 'ناصر'];
const START_POS = 8;
const MODS = [
  { key: 'rush', icon: '🏃', name: 'زحمة', desc: 'الكل جوعان اليوم… اللي يدخل قدامك أكثر.' },
  { key: 'short', icon: '⏱️', name: 'فسحة قصيرة', desc: 'الفسحة اليوم أقصر بربع دقيقة!' },
  { key: 'duty', icon: '👮', name: 'الأستاذ المناوب', desc: 'واقف عند الطابور… أي دفة أو دخلة يشوفها.' },
  { key: 'broke', icon: '🪙', name: 'نسيت المصروف', desc: 'معك ريالين بس اليوم!' },
];
const EVENTS = {
  cut: { icon: '🏃', say: 'واحد من الصف الثاني بيدخل قدامك!', a: ['✋ ترى فيه دور', 'polite'], b: ['😤 أدفّه', 'push'] },
  friend: { icon: '🙋', say: 'خالد قدام في الطابور: «تعال قدامي! محد بيدري»', a: ['🙅 لا، أنتظر دوري', 'refuse'], b: ['🏃 أجي', 'jump'] },
  coin: { icon: '🪙', say: 'طاح ريال من الولد اللي قدامك وما انتبه!', a: ['🤍 أرجعه له', 'give'], b: ['🤫 آخذه', 'keep'] },
};
const END_SAY = {
  good: [['maqult', 'ما قلت لك؟ اللي يصبر على دوره يوصل، واللي يدف يرجع ورا.'], ['qurshain', 'جبت لربعك بالضبط وما ضاع ولا هللة! هذا ولدنا.'], ['wasfa', 'سندويشة وماي؟ هذا فطور بطل 💪']],
  bad: [['law', 'لو حفظت طلبات ربعك… كان ما زعلوا عليك.'], ['oloom', 'سمعت إن سعود يقول إنك نسيت طلبه… مرة ثانية!'], ['jadda', 'زمان كنا نجيب فطورنا من البيت وفكينا من الطابور.']],
  broke: [['qurshain', 'تطلب أكثر من فلوسك؟! الحساب قبل الطلب يا ولدي 😂'], ['areef', 'حيلة: اجمع الأسعار في راسك قبل توصل الشباك.'], ['maqult', 'ما قلت لك؟ مد رجولك على قد لحافك.']],
  hungry: [['trend', '«ضربني الجرس وأنا في الطابور» 🔔 أكبر ترند في المدرسة'], ['areef', 'حيلة: اطلع من الفصل أول ما يضرب الجرس… مو بعد ما تلعب.'], ['maqult', 'ما قلت لك؟ جيب ساندويشتك من البيت.']],
};
const TRAITS = [
  ['queuefair', '🧍', 'يحترم الدور', (s) => !s.cuts && s.polite >= 1],
  ['cutter', '🏃', 'يدخل الطوابير', (s) => s.cuts >= 1],
  ['rough', '😤', 'يدف', (s) => s.pushes >= 1],
  ['reliable', '🤝', 'ربعه يعتمدون عليه', (s) => s.friendsOk === 2],
  ['healthy', '🥗', 'أكله صحي', (s) => s.healthy],
  ['honestcoin', '🤍', 'أمين', (s) => s.gave],
];

export function startCanteen(root, opts) {
  const name = opts.name || 'فهد';
  const P = perks();
  const look = opts.look || defaultLook('m', 13);
  const me = (mood = 'happy') => avatar({ ...look, gender: 'm', age: 13, mood, head: 'none', beard: 0, acc: null }, 46);
  const cashier = avatar({ ...defaultLook('m', 45), skin: 3, head: 'taqiya', beard: 1 }, 54);
  const teacher = avatar({ ...defaultLook('m', 40), skin: 1, head: 'shemagh', beard: 1, glasses: true }, 54);

  root.innerHTML = `<div class="mg canteen">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>🔔 <b id="ct-t">٠</b></span><span>💰 <b id="ct-m">٠</b></span><span>📍 <b id="ct-pos">٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="ct-body" id="ct-body"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $body = $('#ct-body'), $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__cant = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = `<div class="mg-card ${cls}">${h}</div>`; };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function order() {
    const big = pick(ITEMS.filter((x) => x.p === 2)); const small = pick(ITEMS.filter((x) => x.p === 1));
    return [big.k, small.k];
  }
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = {
      state: 'intro', mod, t: mod?.key === 'short' ? 60 : 75, money: mod?.key === 'broke' ? 2 : 5, pos: START_POS, qT: 2.2, evT: 3, ev: null,
      friends: FRIENDS.map((n) => ({ n, order: order() })), trays: [[], [], []], tab: 0, win: 0,
      cuts: 0, pushes: 0, polite: 0, caught: 0, lost: 0, gave: false, kept: false, events: 0,
    };
    $('#mg-mod').textContent = mod ? `${mod.icon} ${mod.name}` : '';
    hud(); $body.innerHTML = '';
    const uses = { mind: 'تحفظ الطلبات أطول', calc: 'تشوف المجموع', speed: 'الطابور يمشي أسرع', bold: '«ترى فيه دور» دايم تنفع', trust: 'المناوب يصدقك', team: 'ربعك يحجزون لك', focus: 'وقت أطول عند الشباك', sleepy: 'تطلع من الفصل متأخر', hasty: 'وقت الشباك أقل' };
    card(`<h2>🥪 طابور المقصف</h2>
      <div class="quote"><div class="frame sm">${cashier}</div><div><b>أبو سليمان (المقصف)</b><p>«واحد واحد يا شباب! اللي يدف ما أبيع له!»</p></div></div>
      <ul class="mk-rules"><li>🧠 احفظ طلبات ربعك</li><li>🧍 الطابور يمشي… وفيه ناس بتدخل قدامك</li><li>🪟 عند الشباك اختار بسرعة قبل الجرس 🔔</li></ul>
      ${gx(perkHtml(P, uses), 'm')}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🔔 ضرب جرس الفسحة!</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function hud() {
    $('#ct-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#ct-m').textContent = ar(S.money);
    $('#ct-pos').textContent = S.state === 'window' ? '🪟' : ar(S.pos);
  }
  function memo() {
    S.state = 'memo';
    card(`<h2>🗣️ ربعك يوصونك</h2>
      ${S.friends.map((f) => `<div class="ct-memo"><b>${f.n}</b> يعطيك ٣ ريال: «جيب لي ${f.order.map((k) => `${IT[k].icon} ${IT[k].name}`).join(' و ')}»</div>`).join('')}
      <p class="mk-small">احفظها زين… عند الشباك ما بتشوفها!</p>
      <div class="mg-bar"><i style="animation-duration:${P.has('mind') ? 12 : 8}s"></i></div>
      <div class="mg-actions"><button class="btn big green" data-mg="queue">🧍 حفظتها، يلا الطابور</button></div>`);
    S.memoT = P.has('mind') ? 12 : 8;
    if (P.has('sleepy')) S.pos += 2;
    if (P.has('team')) S.pos = Math.max(3, S.pos - 2);
  }
  function drawQueue() {
    const kids = ['👦🏻', '👦', '👦🏽', '🧒', '👦🏾', '🧒🏻'];
    let h = '<div class="ct-line"><div class="ct-win"><div class="frame sm">' + cashier + '</div><span>🪟</span></div>';
    for (let i = 0; i < Math.max(S.pos, 0); i++) h += `<span class="ct-kid">${kids[i % kids.length]}</span>`;
    h += `<span class="ct-me"><div class="frame sm">${me(S.ev ? 'sad' : 'happy')}</div></span>`;
    for (let i = 0; i < 3; i++) h += `<span class="ct-kid back">${kids[(i + 3) % kids.length]}</span>`;
    h += '</div>';
    h += S.mod?.key === 'duty' ? `<div class="ct-duty"><div class="frame sm">${teacher}</div><small>المناوب</small></div>` : '';
    h += '<div class="ct-ev" id="ct-ev"></div><p class="ct-say" id="ct-say"></p>';
    $body.innerHTML = h;
    if (S.ev) drawEv();
  }
  function say(t) { const e = $('#ct-say'); if (e) { e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }
  function drawEv() {
    const E = EVENTS[S.ev.k];
    const el = $('#ct-ev'); if (!el) return;
    el.innerHTML = `<div class="ct-evc"><p>${E.icon} ${E.say}</p><div class="ct-evb"><button class="btn" data-ev="${E.a[1]}">${E.a[0]}</button><button class="btn" data-ev="${E.b[1]}">${E.b[0]}</button></div><div class="qz-timer"><i id="ct-evt"></i></div></div>`;
  }
  function seen() {
    const p = (S.mod?.key === 'duty' ? 0.75 : 0.3) * (P.has('trust') ? 0.6 : 1);
    return Math.random() < p;
  }
  function choose(v) {
    if (!S.ev) return;
    S.ev = null; S.events++;
    if (v === 'polite') {
      S.polite++;
      if (P.has('bold') || Math.random() < 0.7) say('✋ «آسف، ما انتبهت» ورجع ورا 👍');
      else { S.pos++; S.lost++; say('😒 ما سمع كلامك ودخل… راحت عليك خانة'); }
    } else if (v === 'push') {
      S.pushes++;
      if (seen()) { S.caught++; S.pos = START_POS; say('👮 «أنت! ارجع آخر الطابور!» 😱'); }
      else say('😤 دفّيته ورجع ورا… بس الكل طالعك');
    } else if (v === 'refuse') { S.polite++; say('🧍 «لا يا خالد، بانتظر دوري»'); }
    else if (v === 'jump') {
      S.cuts++;
      if (seen()) { S.caught++; S.pos = START_POS; say('👮 «شفتك! آخر الطابور»'); }
      else { S.pos = Math.max(1, S.pos - 3); say('🏃 صرت قدام… بس اللي وراك يتحلطمون 😬'); }
    } else if (v === 'give') { S.gave = true; say('🤍 «تفضل، طاح منك» — «جزاك الله خير!»'); }
    else if (v === 'keep') { S.kept = true; S.money++; say('🤫 أخذته… وصار معك ريال زيادة'); }
    else if (v === 'none') {
      if (S.evK === 'cut') { S.pos++; S.lost++; say('😑 دخل قدامك وأنت ساكت'); }
      else say('⌛ راحت الفرصة');
    }
    $('#ct-ev') && ($('#ct-ev').innerHTML = '');
    hud();
  }
  function toWindow() {
    S.state = 'window'; S.win = (P.has('focus') ? 26 : 20) - (P.has('hasty') ? 3 : 0);
    S.winMax = S.win;
    drawWindow(); hud();
  }
  const sum = (tr) => tr.reduce((n, k) => n + IT[k].p, 0);
  function drawWindow() {
    const who = ['أنا', ...FRIENDS];
    const tr = S.trays[S.tab];
    const budget = S.tab === 0 ? S.money : 3;
    $body.innerHTML = `
      <div class="quote ct-cash"><div class="frame sm">${cashier}</div><div><b>أبو سليمان</b><p>«آمر؟ بسرعة وراك طابور!»</p></div></div>
      <div class="qz-timer"><i id="ct-wt"></i></div>
      <div class="ct-tabs">${who.map((w, i) => `<button class="${S.tab === i ? 'on' : ''}" data-tab="${i}">${i ? '🧑 ' : '🙋 '}${w}<small>${S.trays[i].map((k) => IT[k].icon).join('') || '—'}</small></button>`).join('')}</div>
      <div class="ct-menu">${ITEMS.map((x) => `<button class="ct-item" data-it="${x.k}"><i>${x.icon}</i><b>${x.name}</b><small>${ar(x.p)} ريال</small></button>`).join('')}</div>
      <div class="ct-tray">${tr.length ? tr.map((k, i) => `<button data-rm="${i}">${IT[k].icon}✕</button>`).join('') : '<small>الصينية فاضية</small>'}
        ${P.has('calc') ? `<b class="${sum(tr) > budget ? 'over' : ''}">${ar(sum(tr))}/${ar(budget)} ريال</b>` : ''}</div>
      <div class="mg-actions"><button class="btn big green" data-mg="pay">💵 حاسب</button></div>`;
  }
  function finish(hungry = false) {
    if (S.state === 'over') return;
    S.state = 'over';
    const [mine, ...fr] = S.trays;
    const eq = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
    const friendsOk = hungry ? 0 : fr.filter((t, i) => eq(t, S.friends[i].order)).length;
    const myCost = sum(mine);
    const over = myCost > S.money || fr.some((t) => sum(t) > 3);
    const fed = !hungry && !over && mine.some((k) => IT[k].food);
    const healthy = fed && mine.every((k) => IT[k].good);
    const st = { cuts: S.cuts, pushes: S.pushes, polite: S.polite, friendsOk, healthy, gave: S.gave };
    const got = TRAITS.filter((x) => x[3](st));
    let score = 0;
    if (!hungry) score = friendsOk * 30 + (fed ? 25 : 0) + (healthy ? 15 : 0) + Math.round(Math.max(0, S.win)) + Math.round(Math.max(0, S.t) / 2) + S.polite * 10 - S.pushes * 10 - S.cuts * 10;
    score = Math.max(0, score);
    const best = saveSchool('cant', score, got.map((x) => x[0]));
    const tier = hungry ? 'hungry' : friendsOk === 2 && fed ? 'good' : over ? 'broke' : 'bad';
    const [nk, line] = pick(END_SAY[tier]);
    const n = NARRATORS[nk];
    const R = [];
    if (hungry) R.push('🔔 ضرب الجرس وأنت في الطابور… رجعت للفصل جوعان');
    else {
      R.push(fed ? `🙋 أكلت: ${mine.map((k) => IT[k].icon).join(' ')}` : over ? '💸 طلبت أكثر من فلوسك! أبو سليمان رجع الأغراض' : '😶 ما أخذت لنفسك أكل');
      S.friends.forEach((f, i) => R.push(`${eq(fr[i], f.order) ? '✅' : '❌'} ${f.n}: طلب ${f.order.map((k) => IT[k].icon).join('')} ${eq(fr[i], f.order) ? '' : `وجبت له ${fr[i].map((k) => IT[k].icon).join('') || 'ولا شي'}`}`));
    }
    if (S.lost) R.push(`😑 دخلوا قدامك ${times(S.lost)}`);
    if (S.caught) R.push(`👮 المناوب رجعك آخر الطابور ${times(S.caught)}`);
    if (S.kept) R.push('🤫 أخذت الريال اللي طاح… صاحبه رجع يدوّره');
    card(`<h2>${tier === 'good' ? '😋 فطور ولا أروع!' : tier === 'hungry' ? '🔔 ضرب الجرس!' : tier === 'broke' ? '💸 الفلوس ما كفت!' : '😬 لخبطت'}</h2>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 فسحة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, tier === 'good' ? 'win' : 'lose');
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t && S.state === 'window') { S.tab = +t.dataset.tab; return drawWindow(); }
    const it = e.target.closest('[data-it]'); if (it && S.state === 'window') { if (S.trays[S.tab].length < 4) S.trays[S.tab].push(it.dataset.it); return drawWindow(); }
    const rm = e.target.closest('[data-rm]'); if (rm && S.state === 'window') { S.trays[S.tab].splice(+rm.dataset.rm, 1); return drawWindow(); }
    const ev = e.target.closest('[data-ev]'); if (ev && S.state === 'queue') return choose(ev.dataset.ev);
    const b = e.target.closest('[data-mg]'); if (!b) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'go' && S.state === 'intro') return memo();
    if (a === 'queue' && S.state === 'memo') { S.state = 'queue'; hide(); drawQueue(); return; }
    if (a === 'pay' && S.state === 'window') return finish();
  });

  function tick(dt) {
    if (S.state === 'memo') { S.memoT -= dt; if (S.memoT <= 0) { S.state = 'queue'; hide(); drawQueue(); } return; }
    if (S.state !== 'queue' && S.state !== 'window') return;
    S.t -= dt;
    if (S.t <= 0) { S.t = 0; hud(); return S.state === 'window' ? finish() : finish(true); }
    if (S.state === 'window') {
      S.win -= dt;
      const w = $('#ct-wt'); if (w) w.style.width = `${Math.max(0, S.win / S.winMax * 100)}%`;
      if (S.win <= 0) finish();
      hud(); return;
    }
    if (S.ev) {
      S.ev.t -= dt;
      const w = $('#ct-evt'); if (w) w.style.width = `${Math.max(0, S.ev.t / 5 * 100)}%`;
      if (S.ev.t <= 0) { S.evK = S.ev.k; S.ev.k === 'cut' ? (S.evK = 'cut') : 0; choose('none'); drawQueue(); }
      return;
    }
    S.qT -= dt * (P.has('speed') ? 1.2 : 1);
    if (S.qT <= 0) { S.qT = 2.2; S.pos--; hud(); if (S.pos <= 0) return toWindow(); drawQueue(); }
    S.evT -= dt;
    if (S.evT <= 0 && S.pos > 1) {
      const pool = ['cut', 'cut', 'friend', 'coin'];
      if (S.mod?.key === 'rush') pool.push('cut', 'cut');
      const k = pick(pool.filter((x) => x !== 'coin' || !S.gave && !S.kept));
      S.ev = { k, t: 5 }; S.evK = k;
      S.evT = (S.mod?.key === 'rush' ? 3.5 : 5) + Math.random() * 2.5;
      drawQueue();
    }
    hud();
  }
  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
