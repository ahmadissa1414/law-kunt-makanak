// فصل المدرسة، اللعبة الثانية: «الإذاعة المدرسية».
// [اضغط|اضغطي] مطوّل على المايك عشان [تقرأ|تقرأين]، و[فك|فكي] عند علامة ⏸ عشان [تتنفس|تتنفسين].
// لو [كملت|كملتي] بدون نفس [تتلعثم|تتلعثمين]، ولو [سكت|سكتي] كثير الطلاب يسولفون… والتوتر يزيد.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perks, perkHtml, saveSchool, FACTS, WISDOM, times } from './school.js';

const RATE = 1.9; // كلمة بالثانية
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);

const MODS = [
  { key: 'principal', icon: '🧑‍💼', name: 'المدير[|ة] يحضر', desc: 'بيوقف قدامك في نص الإذاعة!' },
  { key: 'mic', icon: '🔊', name: 'المايك خربان', desc: 'يصفّر كل شوي… [اضبطه|اضبطيه] بسرعة.' },
  { key: 'wind', icon: '💨', name: 'هوا قوي', desc: 'الورقة بتطير… [امسكها|امسكيها]!' },
  { key: 'friend', icon: '🤪', name: 'صاحبك يضحّكك', desc: 'واقف قدامك يسوي وجيه!' },
];
const END_SAY = [
  ['trend', 'بث مباشر من الطابور الصباحي؟ أسطورة 🎤'],
  ['maqult', 'ما قلت لك؟ الخوف من المايك يروح بعد أول جملة.'],
  ['areef', 'السر: [طالع|طالعي] آخر الطابور، كأنك [تكلم|تكلمين] واحد بس.'],
  ['jadda', 'كان جدك يخطب في العرس وركبه تطق… [وانت|وانتي] أحسن منه!'],
  ['oloom', 'المعلمين في غرفتهم يقولون صوتك واضح… أنا سمعت!'],
  ['law', 'لو كنت أتكلم قدام الناس بهالشجاعة… كان صرت مذيع.'],
  ['wasfa', 'خذ نفس عميق من البطن قبل الإذاعة، يهدّي الأعصاب.'],
  ['qurshain', 'الكلام ما يكلف شي… بس الكلام الحلو يجيب ذهب.'],
];
const TRAITS = [
  ['speaker', '🎤', '[خطيب|خطيبة]', (s) => s.done && s.stumbles <= 1 && s.maxNerve < 0.6],
  ['shy', '😳', '[خجول|خجولة]', (s) => !s.done || s.maxNerve >= 0.8],
  ['cool', '🧊', 'أعصاب حديد', (s) => s.done && s.events >= 2 && s.eventsOk === s.events],
  ['eyecontact', '👀', '[واثق|واثقة]', (s) => s.looks >= 3],
];

export function startRadio(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const P = perks();
  const kid = (mood) => avatar({ ...(opts.look || defaultLook(g, 13)), gender: g, age: 13, mood, glasses: false, acc: null, beard: 0, head: g === 'm' ? 'none' : undefined }, 70);

  root.innerHTML = T(`
  <div class="mg radio">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span class="rd-nv">😰 <i><b id="rd-nerve"></b></i></span>
      <span class="rd-br">🫁 <i><b id="rd-breath"></b></i></span>
      <span>👏 <b id="rd-clap">٠</b></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <div class="rd-yard" id="rd-yard"></div>
    <div class="rd-paper" id="rd-paper"></div>
    <div class="rd-foot">
      <div class="rd-me" id="rd-me"></div>
      <button class="rd-mic" id="rd-mic">🎤<small>[اضغط|اضغطي] مطوّل</small></button>
      <div class="rd-ev" id="rd-ev"></div>
    </div>
    <div class="mg-over" id="mg-over"></div>
  </div>`);
  const $ = (s) => root.querySelector(s);
  const $yard = $('#rd-yard'), $paper = $('#rd-paper'), $me = $('#rd-me'), $mic = $('#rd-mic'), $ev = $('#rd-ev'), $over = $('#mg-over'), $mod = $('#mg-mod');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__radio = () => S;
  let S;

  function script() {
    const [f1, f2] = shuffle(FACTS);
    const parts = [
      T('بسم الله الرحمن الرحيم، ⏸ صباح الخير يا [زملائي|زميلاتي] الأعزاء، ⏸ ومعكم إذاعة الصباح.'),
      `${f1}؟ ⏸`,
      `${f2}؟ ⏸`,
      `وحكمة اليوم تقول: ⏸ ${pick(WISDOM)}. ⏸`,
      T('وفي الختام، ⏸ نتمنى لكم يوم دراسي سعيد، ⏸ والسلام عليكم.'),
    ];
    const words = [];
    for (const p of parts) for (const w of p.split(/\s+/)) {
      if (w === '⏸') { if (words.length) words[words.length - 1].pause = true; continue; }
      words.push({ w, pause: false });
    }
    words[words.length - 1].pause = true;
    return words;
  }
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.65 ? pick(MODS) : null;
    S = { state: 'intro', mod, pos: 0, hold: false, breath: 1, nerve: P.has('bold') ? 0.05 : 0.2, maxNerve: 0, clap: 0, stumbles: 0, silences: 0, need: false, rel: 0, quiet: 0, lockT: 0,
      events: 0, eventsOk: 0, ev: null, evT: 6 + Math.random() * 3, looks: 0, lookT: 4, look: null, crowd: 0, done: false };
    S.words = script();
    $mod.textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    drawYard(); drawPaper(); $me.innerHTML = `<div class="frame sm">${kid('happy')}</div>`;
    const uses = { bold: 'توترك يبدأ قليل', trust: 'المدير يبتسم لك', focus: 'تلعثم أقل', mind: 'تشوف السطر الجاي', hasty: 'تقرأ أسرع شوي', sleepy: 'نفَسك أقصر' };
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card">
      <h2>🎤 الإذاعة المدرسية</h2>
      <p>اليوم دورك تقدّم الإذاعة قدام المدرسة كلها! 😳</p>
      <ul class="mk-rules"><li>🎤 [اضغط|اضغطي] مطوّل على المايك عشان [تقرأ|تقرأين]</li><li>⏸ عند العلامة [فك|فكي] شوي و[تنفس|تنفسي]… لو [كملت|كملتي] [تتلعثم|تتلعثمين]</li><li>🤫 لا [تسكت|تسكتين] كثير في نص الجملة</li><li>👀 إذا طلع «[طالع|طالعي] الطلاب» [اضغطه|اضغطيه] يزيد ثقتك</li></ul>
      ${perkHtml(P, uses)}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🎙️ على الهوا!</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`);
  }
  function drawYard() {
    const faces = g === 'f' ? ['👧', '👧🏻', '👧🏽', '👩'] : ['👦', '👦🏻', '👦🏽', '🧑'];
    const mood = S.crowd > 0.5 ? '💬' : S.crowd < -0.3 ? '👏' : '';
    let h = '';
    for (let r = 0; r < 3; r++) { h += '<div class="rd-row">'; for (let c = 0; c < 7; c++) h += `<span>${faces[(r * 7 + c) % faces.length]}${mood && (r + c) % 3 === 0 ? `<em>${mood}</em>` : ''}</span>`; h += '</div>'; }
    $yard.innerHTML = h + (S.principal ? '<div class="rd-boss">🧑‍💼</div>' : '') + (S.ev?.k === 'friend' ? '<div class="rd-boss">🤪</div>' : '');
  }
  function drawPaper() {
    const p = S.pos;
    const show = P.has('mind') ? 22 : 16;
    const from = Math.max(0, Math.floor(p) - 5);
    $paper.innerHTML = S.words.slice(from, from + show).map((w, i) => {
      const j = from + i;
      const cls = j < Math.floor(p) ? 'read' : j === Math.floor(p) ? 'cur' : '';
      return `<span class="${cls}">${w.w}${w.pause ? '<i>⏸</i>' : ''}</span>`;
    }).join(' ');
    $paper.classList.toggle('fly', S.ev?.k === 'wind');
  }

  // ---------- الإدخال ----------
  const down = (e) => { e.preventDefault(); if (S.state !== 'play') return; if (S.lockT > 0) return; S.hold = true; S.quiet = 0; $mic.classList.add('on'); };
  const up = () => { if (!S.hold) return; S.hold = false; S.rel = 0; $mic.classList.remove('on'); };
  $mic.addEventListener('pointerdown', down);
  $mic.addEventListener('pointerup', up); $mic.addEventListener('pointerleave', up); $mic.addEventListener('pointercancel', up);
  const kd = (e) => { if (e.key === ' ' && !e.repeat) down(e); };
  const ku = (e) => { if (e.key === ' ') up(); };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  $ev.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-ev]'); if (b) { e.preventDefault(); solveEv(b.dataset.ev); } });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; $over.className = 'mg-over'; $over.innerHTML = ''; }
  });

  function nerve(d, why) {
    S.nerve = Math.max(0, Math.min(1, S.nerve + d));
    S.maxNerve = Math.max(S.maxNerve, S.nerve);
    if (why) flash(why);
    if (S.nerve >= 1) finish(false);
  }
  function flash(t) { const f = document.createElement('div'); f.className = 'rd-flash'; f.textContent = T(t); $yard.appendChild(f); setTimeout(() => f.remove(), 1200); }
  function stumble() {
    S.stumbles++; S.hold = false; S.lockT = 0.7; $mic.classList.remove('on');
    nerve(P.has('focus') ? 0.1 : 0.15, pick(['أأأ… أأ… 😳', 'تد… تـ… تدرون 😵', '*كحة* 😅', 'هههه الطلاب ضحكوا!']));
    S.crowd = 0.7; drawYard();
  }

  // ---------- الأحداث ----------
  function startEv() {
    const key = S.mod?.key;
    const k = key === 'mic' ? 'mic' : key === 'wind' ? 'wind' : key === 'friend' ? 'friend' : key === 'principal' && !S.principal ? 'principal' : null;
    if (!k) return;
    S.events++;
    if (k === 'principal') {
      S.principal = true; S.eventsOk++;
      nerve(P.has('bold') || P.has('trust') ? 0.03 : 0.15, P.has('trust') ? 'المدير[|ة] [يبتسم|تبتسم] لك 😊' : 'المدير[|ة] واقف[|ة] قدامك! 😰');
      drawYard(); return;
    }
    const lab = { mic: ['🔧', 'اضبط المايك!'], wind: ['✋', 'امسك الورقة!'], friend: ['😐', 'لا تضحك!'] }[k];
    S.ev = { k, t: k === 'friend' ? 2.2 : 2 };
    $ev.innerHTML = T(`<button class="rd-evb" data-ev="${k}"><i>${lab[0]}</i>${lab[1].replace('اضبط', '[اضبط|اضبطي]').replace('امسك', '[امسك|امسكي]').replace('لا تضحك', '[لا تضحك|لا تضحكين]')}</button>`);
    if (k === 'mic') flash('🔊 إيييييييي!');
    drawYard(); drawPaper();
  }
  function solveEv(k) {
    if (!S.ev || S.ev.k !== k) return;
    S.eventsOk++; S.ev = null; $ev.innerHTML = '';
    flash(k === 'mic' ? '🔊 تمام!' : k === 'wind' ? '📄 مسكتها!' : '😐 صامد[|ة]!');
    drawYard(); drawPaper();
  }
  function failEv() {
    const k = S.ev.k; S.ev = null; $ev.innerHTML = '';
    if (k === 'mic') nerve(0.15, '🔊 الكل سكّر أذانه!');
    if (k === 'wind') { nerve(0.12, '📄 طارت الورقة! رجعت سطر'); S.pos = Math.max(0, S.pos - 4); }
    if (k === 'friend') { nerve(0.14, '😂 [ضحكت|ضحكتي] على المايك!'); S.crowd = 0.8; }
    drawYard(); drawPaper();
  }

  // ---------- الوقت ----------
  function tick(dt) {
    if (S.state !== 'play') return;
    if (S.lockT > 0) S.lockT -= dt;
    const rate = RATE * (P.has('hasty') ? 1.15 : 1);
    if (S.hold) {
      S.breath -= dt * (P.has('sleepy') ? 0.17 : 0.13);
      if (S.breath <= 0) { S.breath = 0.3; stumble(); }
      const j = Math.floor(S.pos);
      if (S.need) { S.needT += dt; if (S.needT > 0.25) { S.need = false; stumble(); } }
      else {
        const before = S.pos;
        S.pos += dt * rate;
        const w = S.words[j];
        if (Math.floor(S.pos) > Math.floor(before) && w?.pause) { S.need = true; S.needT = 0; S.pos = j + 1; }
        if (Math.floor(S.pos) !== Math.floor(before)) { drawPaper(); if (Math.random() < 0.12) { S.clap++; } }
      }
      S.crowd = Math.max(-0.5, S.crowd - dt * 0.3);
    } else {
      S.rel += dt;
      S.breath = Math.min(1, S.breath + dt * 0.55);
      if (S.need && S.rel >= 0.3) { S.need = false; S.clap++; S.crowd = Math.max(-0.5, S.crowd - 0.2); }
      const midSentence = S.pos > 0 && !S.words[Math.floor(S.pos) - 1]?.pause;
      if (!S.need && S.pos > 0) { S.quiet += dt; if (S.quiet > (midSentence ? 1.1 : 2.6)) { S.quiet = 0.3; S.silences++; S.crowd = 0.7; nerve(0.08, pick(['🤫 الطلاب بدوا يسولفون…', '😶 سكتة محرجة…'])); drawYard(); } }
    }
    if (S.pos >= S.words.length) return finish(true);
    // الأحداث
    S.evT -= dt;
    if (!S.ev && S.evT <= 0 && S.pos > 4) { startEv(); S.evT = 7 + Math.random() * 4; }
    if (S.ev) { S.ev.t -= dt; if (S.ev.t <= 0) failEv(); }
    // طالع الطلاب
    S.lookT -= dt;
    if (!S.look && !S.ev && S.lookT <= 0) { S.look = { t: 1.8 }; $ev.innerHTML = T('<button class="rd-evb look" data-ev="look"><i>👀</i>[طالع|طالعي] الطلاب</button>'); }
    if (S.look) { S.look.t -= dt; if (S.look.t <= 0) { S.look = null; if (!S.ev) $ev.innerHTML = ''; S.lookT = 4 + Math.random() * 3; } }
    // الهدوء ينزل التوتر شوي
    if (S.hold && !S.need) S.nerve = Math.max(0, S.nerve - dt * 0.012);
    hud();
  }
  $ev.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-ev=look]'); if (!b || !S.look) return;
    S.look = null; S.looks++; $ev.innerHTML = ''; S.lookT = 5 + Math.random() * 3;
    nerve(-0.1); S.clap += 2; S.crowd = -0.5; drawYard(); flash('👏 الطلاب [يسمعونك|يسمعونك]!');
  });
  function hud() {
    $('#rd-nerve').style.width = `${S.nerve * 100}%`;
    $('#rd-breath').style.width = `${S.breath * 100}%`;
    $('#rd-breath').classList.toggle('low', S.breath < 0.3);
    $('#rd-clap').textContent = ar(S.clap);
    $me.innerHTML = `<div class="frame sm">${kid(S.nerve > 0.6 ? 'sad' : 'happy')}</div>${S.need ? '<span class="rd-tip">⏸ تنفّس!</span>' : ''}`;
  }

  // ---------- النهاية ----------
  function finish(done) {
    if (S.state === 'over') return;
    S.state = 'over'; S.done = done;
    const score = Math.max(0, (done ? 300 : Math.round(S.pos * 4)) + S.clap * 10 - S.stumbles * 25 - S.silences * 15 + S.looks * 20 - Math.round(S.maxNerve * 100));
    const st = { done, stumbles: S.stumbles, maxNerve: S.maxNerve, events: S.events, eventsOk: S.eventsOk, looks: S.looks };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveSchool('radio', score, got.map((x) => x[0]));
    const [nk, line] = pick(END_SAY);
    const n = NARRATORS[nk];
    const R = [done ? '🎤 [قريت|قريتي] الإذاعة كاملة' : `🎤 [وقفت|وقفتي] عند كلمة ${ar(Math.floor(S.pos))} من ${ar(S.words.length)}`, S.stumbles ? `😵 [تلعثمت|تلعثمتي] ${times(S.stumbles)}` : '✨ ولا تلعثمة!', `👏 تصفيق: ${ar(S.clap)}`];
    if (S.silences) R.push(`🤫 سكتات محرجة: ${ar(S.silences)}`);
    if (S.looks) R.push(`👀 [طالعت|طالعتي] الطلاب ${times(S.looks)}`);
    if (S.events) R.push(`⚡ المفاجآت: [تعاملت|تعاملتي] مع ${ar(S.eventsOk)} من ${ar(S.events)}`);
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card ${done ? 'win' : 'lose'}">
      <h2>${done ? '👏 [صفقوا|صفقوا] لك!' : '😳 [انحرجت|انحرجتي]…'}</h2>
      ${done ? '' : '<p>التوتر غلبك و[نزلت|نزلتي] من المسرح… المعلم[|ة] [كمل|كملت] عنك.</p>'}
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 إذاعة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
    </div>`);
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now; tick(dt);
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
