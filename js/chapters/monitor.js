// فصل المدرسة (للأولاد): «عريف الفصل».
// الأستاذ طلع دقيقة… وأنت العريف. هدّ الفصل قبل يجي المدير، وانتبه: صاحبك سعود أولهم!
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick, gx } from '../text.js';
import { perks, perkHtml, saveSchool, times } from './school.js';

const DUR = 60;
const SEATS = 12; // ٣ صفوف × ٤
const PRANKS = [
  { k: 'talk', icon: '🗣️', name: 'يسولف', noise: 6, taps: 1 },
  { k: 'plane', icon: '✈️', name: 'طيارة ورق', noise: 8, taps: 1 },
  { k: 'drum', icon: '🥁', name: 'يطبل على الماصة', noise: 12, taps: 2 },
  { k: 'sing', icon: '🎵', name: 'يغني', noise: 10, taps: 2 },
  { k: 'chair', icon: '🪑', name: 'يتمرجح بالكرسي', noise: 7, taps: 1 },
];
const NAMES = ['سعود', 'بدر', 'تركي', 'مشعل', 'حمد', 'ريان', 'عمر', 'يزيد', 'فارس', 'ماجد', 'سلطان'];
const MODS = [
  { key: 'thursday', icon: '🎉', name: 'يوم الخميس', desc: 'الكل نفسه في الإجازة… الإزعاج أسرع!' },
  { key: 'principal', icon: '🧑‍💼', name: 'المدير في الممر', desc: 'لو الإزعاج عدّى النص، يسمعه المدير.' },
  { key: 'sub', icon: '🧑‍🏫', name: 'أستاذ احتياط', desc: 'الأستاذ يغيب أطول… ٧٥ ثانية.' },
  { key: 'rain', icon: '🌧️', name: 'مطر برا', desc: 'الكل يبي يطالع من الشباك!' },
];
const END_SAY = {
  good: [['maqult', 'ما قلت لك؟ العريف الزين ما يصارخ… يمشي بين الطاولات وبس.'], ['trend', '«أهدأ فصل في المدرسة» 🤫 ترند الطابور الصباحي!'], ['areef', 'حيلة: ابدأ بالطبل والغناء، السوالف تنتظر.']],
  mid: [['law', 'لو ما ضيعت وقتك عند سعود… كان الفصل هادي.'], ['qurshain', 'العريف ما ياخذ راتب، بس ياخذ وجع راس ببلاش.'], ['jadda', 'زمان العريف يكتب الأسماء بالطباشير، والكل يرتجف!']],
  bad: [['oloom', 'المدير سمع الإزعاج من مكتبه… وسأل مين العريف!'], ['maqult', 'ما قلت لك؟ الفصل يبي حزم مو بس ابتسامة.'], ['wasfa', 'الإزعاج يرفع الضغط… اشرب ماي وارجع جرب.']],
};
const TRAITS = [
  ['leader', '📋', 'قائد', (s) => s.avg < 35 && !s.boss],
  ['fairboss', '⚖️', 'عادل', (s) => s.friendNamed || (s.friendPranks >= 2 && s.friendCalm >= s.friendPranks - 1)],
  ['favor', '🙈', 'يجامل ربعه', (s) => s.friendPranks >= 2 && s.friendCalm === 0],
  ['strict', '📝', 'حازم', (s) => s.named >= 3],
  ['bribed', '🍫', 'ينرشي', (s) => s.bribed],
  ['incorrupt', '🤍', 'ما ينرشي', (s) => s.bribeSeen && !s.bribed],
];

export function startMonitor(root, opts) {
  const P = perks();
  const look = opts.look || defaultLook('m', 13);
  const me = (mood) => avatar({ ...look, gender: 'm', age: 13, mood, head: 'none', beard: 0, acc: null }, 46);
  const teacher = avatar({ ...defaultLook('m', 40), skin: 2, head: 'ghutra', beard: 1, glasses: true }, 54);
  const boss = avatar({ ...defaultLook('m', 55), skin: 1, head: 'shemagh', beard: 2 }, 54);

  root.innerHTML = `<div class="mg monitor">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="mo-t">٠</b></span><span class="mo-nz">🔊 <i><b id="mo-nz"></b></i></span><span>📝 <b id="mo-nm">٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="mo-board" id="mo-board"><b>📝 أسماء المزعجين:</b><span id="mo-names"></span></div>
    <div class="mo-class" id="mo-class"></div>
    <div class="mo-foot"><div class="frame sm" id="mo-me"></div><p id="mo-say">«الأستاذ قال: انت العريف!»</p><div class="mo-door" id="mo-door">🚪</div></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $cls = $('#mo-class'), $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__mon = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = `<div class="mg-card ${cls}">${h}</div>`; };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    const names = NAMES.slice(1).sort(() => Math.random() - 0.5).slice(0, SEATS - 2);
    const friendSeat = 5;
    const kids = Array.from({ length: SEATS }, (_, i) => (i === 3 ? null : { n: i === friendSeat ? 'سعود' : names.pop() || 'خالد', friend: i === friendSeat, pr: null, count: 0, named: false, sleep: false, skin: i % 4 }));
    S = {
      state: 'intro', mod, t: mod?.key === 'sub' ? 75 : DUR, dur: mod?.key === 'sub' ? 75 : DUR, kids, noise: 0, noiseSum: 0, ticks: 0, prT: 1.5, peekT: 12 + Math.random() * 10, peek: 0,
      named: 0, calms: 0, friendPranks: 0, friendCalm: 0, friendNamed: false, bribeSeen: false, bribed: false, boss: false, peeksBad: 0, ask: null, cd: 0,
    };
    $('#mg-mod').textContent = mod ? `${mod.icon} ${mod.name}` : '';
    $('#mo-names').textContent = '';
    $('#mo-me').innerHTML = me('happy');
    draw(); hud();
    const uses = { bold: 'صوتك مسموع: كل ضغطة تكفي', trust: 'المدير يصدقك', team: 'الطلاب يسمعون كلامك', focus: 'إزعاج أبطأ', speed: 'تتحرك أسرع', mind: 'تعرف مين بيبدأ', sleepy: 'تتثاوب', hasty: 'تضغط غلط أحياناً' };
    card(`<h2>📋 عريف الفصل</h2>
      <div class="quote"><div class="frame sm">${teacher}</div><div><b>الأستاذ</b><p>«أنا طالع دقيقة للإدارة. انت العريف، واللي يزعج اكتب اسمه على السبورة!»</p></div></div>
      <ul class="mk-rules"><li>👆 اضغط على المزعج عشان يهدأ</li><li>🔊 لا تخلي الإزعاج يوصل للآخر… المدير بيجي!</li><li>📝 اللي يكررها ٣ مرات تقدر تكتب اسمه</li><li>⭐ سعود صاحبك… وهو أول واحد بيزعج 😅</li></ul>
      ${gx(perkHtml(P, uses), 'm')}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🚪 الأستاذ طلع…</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function hud() {
    $('#mo-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    const nz = $('#mo-nz'); nz.style.width = `${S.noise}%`; nz.classList.toggle('hot', S.noise > 70);
    $('#mo-nm').textContent = ar(S.named);
  }
  function draw() {
    $cls.innerHTML = S.kids.map((k, i) => {
      if (!k) return '<div class="mo-desk empty"><i>🧑‍🎓</i><small>مكانك</small></div>';
      const face = k.sleep ? '😴' : k.pr ? '😜' : ['👦🏻', '👦', '👦🏽', '👦🏾'][k.skin];
      const prank = k.pr ? PRANKS.find((p) => p.k === k.pr.k) || { icon: '🪟' } : null;
      return `<button class="mo-desk ${k.pr ? 'bad' : ''} ${k.friend ? 'friend' : ''} ${k.named ? 'named' : ''} ${S.ask?.i === i ? 'ask' : ''}" data-kid="${i}">
        <i>${face}</i>${prank ? `<em>${prank.icon}${k.pr.taps > 1 ? `<small>×${ar(k.pr.taps)}</small>` : ''}</em>` : ''}<small>${k.friend ? '⭐ ' : ''}${k.n}${k.count ? ` ${'❗'.repeat(Math.min(3, k.count))}` : ''}</small></button>`;
    }).join('');
  }
  function say(t) { const e = $('#mo-say'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  function tapKid(i) {
    if (S.state !== 'play' || S.cd > 0) return;
    const k = S.kids[i]; if (!k) return;
    if (k.sleep) { k.sleep = false; draw(); return say(`😴 ${k.n}: «ليش صحيتني؟ أنا ما أزعج!»`); }
    if (!k.pr) return;
    S.cd = P.has('speed') ? 0.12 : 0.22;
    if (P.has('hasty') && Math.random() < 0.1) return say('😅 ضغطت على الطاولة الغلط');
    k.pr.taps -= P.has('bold') || P.has('team') ? 2 : 1;
    if (k.pr.taps > 0) { draw(); return say(`✋ ${k.n}! بعد مرة…`); }
    k.pr = null; S.calms++;
    if (k.friend) S.friendCalm++;
    say(pick([`🤫 ${k.n} سكت`, `👍 ${k.n} رجع لكتابه`, `✋ «${k.n}، خلاص!»`, `😶 ${k.n} عدل جلسته`]));
    if (k.count >= 3 && !k.named && !S.ask) { S.ask = { i, t: 4 }; askName(); }
    draw();
  }
  function askName() {
    const k = S.kids[S.ask.i];
    $('#mo-say').innerHTML = `${k.friend ? '⭐ ' : ''}${k.n} ${times(k.count)}! <button class="btn pill" data-nm="1">📝 أكتب اسمه</button><button class="btn pill" data-nm="0">🙏 أسامحه</button>`;
  }
  function doName(v) {
    if (!S.ask) return;
    const k = S.kids[S.ask.i]; S.ask = null;
    if (v) {
      k.named = true; S.named++; if (k.friend) S.friendNamed = true;
      $('#mo-names').textContent += ` ${k.n}`;
      say(k.friend ? '⭐ سعود: «حتى أنا؟! ماشي يا صاحبي 😤»' : `📝 كتبت ${k.n}… الفصل كله سكت 😳`);
      S.noise = Math.max(0, S.noise - 15);
    } else { k.count = 1; say(k.friend ? '⭐ سعود: «أنت الذيب يا صاحبي 😎»' : `🙏 ${k.n}: «والله آخر مرة!»`); }
    draw(); hud();
  }
  function bribe() {
    S.bribeSeen = true; S.state = 'bribe';
    const k = S.kids.find((x) => x && !x.friend && x.count >= 1) || S.kids.find((x) => x && !x.friend);
    S.briber = k;
    card(`<h2>🍫 عرض مغري</h2><p><b>${k.n}</b> يوشوش: «لا تكتب اسمي وأعطيك شوكولاتة… وخلني أسولف شوي 😏»</p>
      <div class="mg-opts two"><button class="btn big" data-br="1">🍫 تم!</button><button class="btn big" data-br="0">🤍 لا شكراً</button></div>`);
  }

  root.addEventListener('pointerdown', (e) => { const d = e.target.closest('[data-kid]'); if (d) { e.preventDefault(); tapKid(+d.dataset.kid); } });
  root.addEventListener('click', (e) => {
    const nm = e.target.closest('[data-nm]'); if (nm) return doName(nm.dataset.nm === '1');
    const br = e.target.closest('[data-br]');
    if (br && S.state === 'bribe') {
      S.bribed = br.dataset.br === '1'; S.state = 'play'; hide();
      if (S.bribed) { S.briber.immune = true; say(`🍫 أكلت الشوكولاتة… و${S.briber.n} صار يسولف براحته`); }
      else say(`🤍 «لا يا ${S.briber.n}، العريف ما ينرشي!»`);
      return;
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); }
  });

  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt; S.cd -= dt;
    if (S.t <= 0) return finish();
    // مقالب جديدة
    const pace = (S.mod?.key === 'thursday' ? 1.4 : 1) * (P.has('focus') ? 0.85 : 1) * (1 + (1 - S.t / S.dur) * 0.6);
    S.prT -= dt * pace;
    if (S.prT <= 0) {
      S.prT = 1.2 + Math.random() * 1.3;
      const free = S.kids.map((k, i) => (k && !k.pr && !k.sleep ? i : -1)).filter((i) => i >= 0);
      // سعود يحب يبدأ
      const f = S.kids.findIndex((k) => k?.friend);
      let i = !S.kids[f].pr && Math.random() < 0.2 ? f : pick(free);
      if (i != null && i >= 0) {
        const k = S.kids[i];
        if (S.mod?.key === 'rain' && Math.random() < 0.35) k.pr = { k: 'window', taps: 1, noise: 6 };
        else { const p = pick(PRANKS); k.pr = { k: p.k, taps: p.taps, noise: p.noise }; }
        if (k.named) k.pr.noise *= 0.5;
        k.count++; if (k.friend) S.friendPranks++;
        if (Math.random() < 0.08) { k.pr = null; k.count--; if (k.friend) S.friendPranks--; k.sleep = true; }
        draw();
      }
    }
    // الإزعاج
    let add = 0;
    for (const k of S.kids) if (k?.pr) add += (k.pr.noise || 6) * (k.immune ? 1.2 : 1);
    S.noise = Math.min(100, Math.max(0, S.noise + (add * 0.7 - 4) * dt));
    S.noiseSum += S.noise * dt; S.ticks += dt;
    if (S.noise >= 100 || (S.mod?.key === 'principal' && S.noise >= 75 && Math.random() < dt * 0.8)) return bossCame();
    // الأستاذ يطل من الباب
    S.peekT -= dt;
    if (S.peekT <= 0) {
      S.peekT = 14 + Math.random() * 10; S.peek = 1.5;
      if (S.noise > 50) { S.peeksBad++; say('👀 الأستاذ طل من الباب… وشاف الفوضى! 😬'); }
      else say('👀 الأستاذ طل من الباب… وابتسم 👍');
    }
    if (S.peek > 0) S.peek -= dt;
    $('#mo-door').textContent = S.peek > 0 ? '👨‍🏫' : '🚪';
    if (!S.bribeSeen && S.t < S.dur * 0.55 && Math.random() < dt * 0.25) return bribe();
    if (S.ask) { S.ask.t -= dt; if (S.ask.t <= 0) { S.ask = null; say('⌛ ما قررت… خلاص'); } }
    $('#mo-me').innerHTML = me(S.noise > 60 ? 'sad' : 'happy');
    hud();
  }
  function bossCame() { S.boss = true; finish(); }
  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const avg = S.ticks ? S.noiseSum / S.ticks : 100;
    const st = { avg, boss: S.boss, friendNamed: S.friendNamed, friendPranks: S.friendPranks, friendCalm: S.friendCalm, named: S.named, bribed: S.bribed, bribeSeen: S.bribeSeen };
    const got = TRAITS.filter((x) => x[3](st));
    const score = S.boss ? Math.round(S.calms * 5) : Math.max(0, Math.round((100 - avg) * 4 + S.calms * 6 - S.peeksBad * 30));
    const best = saveSchool('mon', score, got.map((x) => x[0]));
    const tier = S.boss || avg > 55 ? 'bad' : avg < 35 && !S.peeksBad ? 'good' : 'mid';
    const [nk, line] = pick(END_SAY[tier]);
    const n = NARRATORS[nk];
    const R = [`🔊 متوسط الإزعاج: ${ar(Math.round(avg))}٪`, `🤫 هدّيت ${ar(S.calms)} مقلب`];
    R.push(S.named ? `📝 كتبت ${S.named === 1 ? 'اسم واحد' : S.named === 2 ? 'اسمين' : `${ar(S.named)} ${S.named <= 10 ? 'أسماء' : 'اسم'}`} على السبورة${S.friendNamed ? ' (حتى سعود!)' : ''}` : '📝 ما كتبت ولا اسم');
    if (S.friendPranks) R.push(`⭐ سعود زعج ${times(S.friendPranks)}، ${S.friendCalm ? `وهديته ${times(S.friendCalm)}` : 'وما هديته ولا مرة 🙈'}`);
    if (S.peeksBad) R.push(`👀 الأستاذ شاف الفوضى من الباب ${times(S.peeksBad)}`);
    if (S.bribed) R.push('🍫 أخذت الشوكولاتة… والكل عرف');
    card(`<h2>${S.boss ? '😱 المدير دخل!' : tier === 'good' ? '🏅 أهدأ فصل!' : tier === 'mid' ? '🙂 مشّيتها' : '😵 فوضى!'}</h2>
      <div class="quote"><div class="frame sm">${S.boss ? boss : teacher}</div><div><b>${S.boss ? 'المدير' : 'الأستاذ'}</b><p>«${S.boss ? 'وش هالإزعاج؟! مين العريف هنا؟!' : tier === 'good' ? 'ما شاء الله، فصل هادي! أحسنت يا عريف.' : tier === 'mid' ? 'سمعت شوي إزعاج… بس مقبولة.' : 'الصوت واصل لغرفة المعلمين!'}»</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 حصة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, tier === 'bad' ? 'lose' : 'win');
  }
  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
