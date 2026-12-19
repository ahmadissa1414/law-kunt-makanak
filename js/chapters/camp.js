// فصل الثانوي (للأولاد): «طلعة البر».
// ثلاث مراحل: تنصب الخيمة والريح تلعب فيك، تشب النار بدون شرار، وتصب الشاهي للكبير قبل الصغير. وانتبه للعجاج!
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick, gx } from '../text.js';
import { perksHS, perkHtmlHS, saveHS } from './hs.js';

const STAGE_T = 22;
const PEOPLE = [
  { n: 'عمك سعد', age: 52, look: { gender: 'm', age: 52, skin: 1, head: 'shemagh', beard: 2 } },
  { n: 'أبو ناصر (جار)', age: 45, look: { gender: 'm', age: 45, skin: 2, head: 'ghutra', beard: 1 } },
  { n: 'ولد عمك فيصل', age: 24, look: { gender: 'm', age: 24, skin: 1, head: 'shemagh', beard: 1 } },
  { n: 'صاحبك تركي', age: 17, look: { gender: 'm', age: 17, skin: 3, head: 'none', beard: 0 } },
  { n: 'أخوك الصغير', age: 10, look: { gender: 'm', age: 10, skin: 1, head: 'none', beard: 0 } },
];
const GUEST = { n: 'جدك أبو قرشين', age: 75, look: NARRATORS.qurshain.look };
const MODS = [
  { key: 'wind', icon: '🌬️', name: 'ريح قوية', desc: 'الهدوء بين الهبات أقصر!' },
  { key: 'cold', icon: '🥶', name: 'ليلة باردة', desc: 'النار تطفي أسرع.' },
  { key: 'guest', icon: '👴', name: 'جدك جاي', desc: 'جدك أبو قرشين انضم… وهو أكبر واحد!' },
  { key: 'dust', icon: '🌪️', name: 'عجاج', desc: 'أكيد بيجي عجاج… جهز لثامك!' },
];
const TRAITS = [
  ['camper', '🏕️', 'ولد بر', (s) => s.total >= 240],
  ['fireguard', '🧯', 'حريص على النار', (s) => s.sparks === 0 && s.fireIn >= 12],
  ['respectful', '🫖', 'يقدّر الكبير', (s) => s.teaOk],
  ['tentpro', '⛺', 'يد ثابتة', (s) => s.flew === 0],
  ['panicky', '😵', 'يرتبك', (s) => s.dustMiss || s.flew >= 4],
];

export function startCamp(root, opts) {
  const T = (s) => gx(s, 'm');
  const P = perksHS();
  root.innerHTML = `<div class="mg camp">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="cp-st">🏕️</span><span>⏱️ <b id="cp-t">٠</b></span><span>⭐ <b id="cp-s">٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="cp-stage" id="cp-stage"></div>
    <p class="sd-say" id="cp-say"></p>
    <div class="cp-dust" id="cp-dust"><button class="btn big" id="cp-mask">🧣 تلثّم!</button></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $st = $('#cp-stage'), $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__camp = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const say = (t) => { const e = $('#cp-say'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    const ppl = [...PEOPLE, ...(mod?.key === 'guest' ? [GUEST] : [])].sort(() => Math.random() - 0.5);
    S = { state: 'intro', mod, stage: -1, t: 0, pts: [0, 0, 0], pegs: [0, 0, 0, 0], wind: 0, wt: 0, flew: 0, fire: 0.3, fireIn: 0, sparks: 0, outs: 0, blow: false, ppl, served: [], boiled: false, boilT: 0, teaErr: 0, cold: 0,
      dustAt: mod?.key === 'dust' || Math.random() < 0.5 ? { stage: Math.floor(Math.random() * 3), t: 6 + Math.random() * 8 } : null, dust: 0, dustMiss: false, dustOk: false };
    $('#mg-mod').textContent = mod ? `${mod.icon} ${mod.name}` : '';
    $st.innerHTML = ''; $('#cp-dust').className = 'cp-dust';
    const uses = { calm: 'الريح ما تخوفك', organized: 'تعرف الأعمار', brain: 'النار تحت السيطرة', social: 'الشباب يساعدونك', honest: 'الكبار يحبونك', creative: '', nervy: 'يدك ترجف مع الريح', procrast: '', shady: '' };
    card(`<h2>🏕️ طلعة البر</h2>
      <div class="quote"><div class="frame sm">${avatar(PEOPLE[0].look, 54)}</div><div><b>عمك سعد</b><p>«يا ولد، اليوم المخيم عليك: الخيمة، والنار، والشاهي. خلنا نشوف رجولتك 😄»</p></div></div>
      <ul class="mk-rules"><li>⛺ دق الأوتاد لما الريح تهدأ (الأخضر)</li><li>🔥 خل النار في النص: لا تطفي ولا تشرر</li><li>🫖 صب الشاهي للأكبر فالأكبر</li><li>🌪️ لو جا عجاج… تلثّم بسرعة!</li></ul>
      ${perkHtmlHS(P, uses)}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🚙 وصلنا البر!</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function nextStage() {
    S.stage++;
    if (S.stage >= 3) return finish();
    S.t = STAGE_T; S.state = 'play';
    $('#cp-st').textContent = ['⛺ الخيمة', '🔥 النار', '🫖 الشاهي'][S.stage];
    if (S.stage === 0) drawTent();
    if (S.stage === 1) drawFire();
    if (S.stage === 2) { S.boilT = 3 + Math.random() * 3; drawTea(); }
    say(['⛺ الريح تلعب… دق الوتد وقت الهدوء!', '🔥 [اضغط|اضغط] مطوّل على المنفاخ… بس لا تبالغ!', '🫖 استنى الشاهي يغلي، وبعدين صب للأكبر أول'][S.stage].replace('[اضغط|اضغط]', 'اضغط'));
  }
  // ---------- الخيمة ----------
  function drawTent() {
    $st.innerHTML = `<div class="cp-wind"><span>🌬️</span><div><i id="cp-w"></i><em></em></div></div>
      <div class="cp-tent" id="cp-tent"><div class="cp-tarp ${S.pegs.every(Boolean) ? 'up' : ''}">⛺</div>
      ${S.pegs.map((p, i) => `<button class="cp-peg p${i} ${p ? 'in' : ''}" data-peg="${i}">${p ? '📌' : '🪵'}</button>`).join('')}</div>`;
  }
  const calmZone = () => (S.mod?.key === 'wind' ? 0.27 : 0.36) + (P.has('calm') ? 0.06 : 0);
  function peg(i) {
    if (S.state !== 'play' || S.stage !== 0 || S.pegs[i]) return;
    if (S.wind < calmZone()) { S.pegs[i] = 1; S.pts[0] += 15; say(pick(['🔨 دق دق… ثابت!', '📌 زين!', '🔨 تمام!'])); }
    else { S.flew++; S.pts[0] = Math.max(0, S.pts[0] - 8); const k = S.pegs.findIndex((p) => p); if (k >= 0) S.pegs[k] = 0; say(k >= 0 ? '🌬️ الريح شالت الخيمة… وطار وتد!' : '🌬️ الهبة قوية… ما ثبت!'); }
    drawTent();
    if (S.pegs.every(Boolean)) { S.pts[0] += Math.round(S.t * 4); say('⛺ الخيمة واقفة! 👏'); S.state = 'between'; setTimeout(nextStage, 1100); }
  }
  // ---------- النار ----------
  function drawFire() {
    $st.innerHTML = `<div class="cp-firebox"><div class="cp-meter"><i id="cp-f"></i><em></em></div><div class="cp-fire" id="cp-fire">🔥</div><small>🧯 الطفاية جنبك دايم</small></div>
      <button class="mg-b cp-blow" id="cp-blow">🪭<small>نفخ</small></button>`;
    const b = $('#cp-blow');
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); S.blow = true; b.classList.add('on'); });
    const up = () => { S.blow = false; b.classList.remove('on'); };
    b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  }
  // ---------- الشاهي ----------
  function drawTea() {
    $st.innerHTML = `<div class="cp-pot ${S.boiled ? 'hot' : ''}" id="cp-pot">🫖${S.boiled ? '<i>♨️</i>' : '<small>…يسخن</small>'}</div>
      <div class="cp-ppl">${S.ppl.map((p, i) => `<button class="cp-p ${S.served.includes(i) ? 'done' : ''}" data-p="${i}"><div class="frame sm">${avatar(p.look, 46)}</div><b>${p.n}</b>${P.has('organized') ? `<small>${ar(p.age)} سنة</small>` : ''}${S.served.includes(i) ? '<em>🍵</em>' : ''}</button>`).join('')}</div>`;
  }
  function serve(i) {
    if (S.state !== 'play' || S.stage !== 2 || S.served.includes(i)) return;
    if (!S.boiled) { S.teaErr++; return say('🥶 «الشاهي بارد يا ولد!»'); }
    const left = S.ppl.map((p, k) => [p, k]).filter(([, k]) => !S.served.includes(k));
    const oldest = left.reduce((a, b) => (b[0].age > a[0].age ? b : a));
    if (oldest[1] !== i) { S.teaErr++; S.pts[2] = Math.max(0, S.pts[2] - 6); say(`😅 «ابدأ بـ${oldest[0].n} قبل!»`); }
    else { S.pts[2] += 18; say(pick(['🍵 «تسلم يدك!»', '🍵 «الله يحييك!»', '🍵 «ما شاء الله، ولد مربّى»', '🍵 «شاهي جمر… ما أحلاه»'])); }
    S.served.push(i);
    drawTea();
    if (S.served.length === S.ppl.length) { S.pts[2] += Math.max(0, 40 - S.teaErr * 15) + Math.round(S.t * 2); S.state = 'between'; setTimeout(nextStage, 1100); }
  }

  root.addEventListener('pointerdown', (e) => {
    const pg = e.target.closest('[data-peg]'); if (pg) { e.preventDefault(); return peg(+pg.dataset.peg); }
    const pp = e.target.closest('[data-p]'); if (pp) { e.preventDefault(); return serve(+pp.dataset.p); }
  });
  $('#cp-mask').addEventListener('click', () => { if (S.dust > 0) { S.dust = 0; S.dustOk = true; $('#cp-dust').className = 'cp-dust'; say('🧣 تلثّمت… العجاج عدّى بسلام'); S.pts[S.stage] += 20; } });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { hide(); nextStage(); }
  });

  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt;
    $('#cp-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#cp-s').textContent = ar(S.pts.reduce((a, b) => a + b, 0));
    // العجاج
    if (S.dustAt && S.dustAt.stage === S.stage) { S.dustAt.t -= dt; if (S.dustAt.t <= 0) { S.dustAt = null; S.dust = P.has('social') ? 3 : 2.2; $('#cp-dust').className = 'cp-dust show'; } }
    if (S.dust > 0) { S.dust -= dt; if (S.dust <= 0) { S.dustMiss = true; $('#cp-dust').className = 'cp-dust'; say('😷 كح كح! العجاج دخل خشمك'); S.pts[S.stage] = Math.max(0, S.pts[S.stage] - 15); } }
    if (S.stage === 0) {
      S.wt += dt * (S.mod?.key === 'wind' ? 1.5 : 1.15);
      S.wind = Math.max(0, Math.min(1, 0.5 + 0.38 * Math.sin(S.wt * 1.7) + 0.16 * Math.sin(S.wt * 4.3) + (P.has('nervy') ? 0.05 : 0)));
      const w = $('#cp-w'); if (w) { w.style.width = `${S.wind * 100}%`; w.classList.toggle('ok', S.wind < calmZone()); }
      const em = root.querySelector('.cp-wind em'); if (em) em.style.width = `${calmZone() * 100}%`;
      const tent = $('#cp-tent'); if (tent) tent.style.transform = `skewX(${(S.wind - 0.5) * 10 * (S.pegs.every(Boolean) ? 0.2 : 1)}deg)`;
    }
    if (S.stage === 1) {
      const decay = (S.mod?.key === 'cold' ? 0.17 : 0.12);
      S.fire += (S.blow ? 0.32 : -decay) * dt;
      if (S.fire > 0.92) { S.fire = 0.7; S.sparks++; S.pts[1] = Math.max(0, S.pts[1] - 6); say(pick(['🎇 شرار!! «هدّ يا ولد، الخيمة قريبة!»', '🎇 «بشويش! الشرار طار!»'])); if (navigator.vibrate) navigator.vibrate(80); }
      if (S.fire < 0.08) { S.fire = 0.25; S.outs++; S.pts[1] = Math.max(0, S.pts[1] - 10); say('💨 طفت النار! ولّعتها من جديد…'); }
      const lo = 0.42, hi = 0.76 + (P.has('brain') ? 0.04 : 0);
      if (S.fire >= lo && S.fire <= hi) { S.fireIn += dt; S.pts[1] += dt * 6; }
      const f = $('#cp-f'); if (f) { f.style.height = `${S.fire * 100}%`; f.classList.toggle('ok', S.fire >= lo && S.fire <= hi); f.classList.toggle('hot', S.fire > hi); }
      const fi = $('#cp-fire'); if (fi) fi.style.transform = `scale(${0.5 + S.fire * 1.3})`;
      if (S.t <= 0) { S.pts[1] = Math.round(S.pts[1]); S.state = 'between'; say(`🔥 النار جاهزة! (${ar(Math.round(S.fireIn))} ثانية في النص)`); return setTimeout(nextStage, 1100); }
      return;
    }
    if (S.stage === 2 && !S.boiled) { S.boilT -= dt; if (S.boilT <= 0) { S.boiled = true; drawTea(); say('♨️ غلى الشاهي! صب للكبير أول'); } }
    if (S.t <= 0) {
      if (S.stage === 0) say('⏰ الخيمة نص مركبة… الشباب كملوها عنك');
      if (S.stage === 2) say('⏰ تأخر الشاهي… كل واحد صب لنفسه 😅');
      S.state = 'between'; setTimeout(nextStage, 1200);
    }
  }
  function finish() {
    S.state = 'over';
    const total = S.pts.reduce((a, b) => a + b, 0);
    const teaOk = S.served.length === S.ppl.length && S.teaErr === 0;
    const st = { total, sparks: S.sparks, fireIn: S.fireIn, teaOk, flew: S.flew, dustMiss: S.dustMiss };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveHS('camp', total, got.map((x) => x[0]));
    const say = total >= 240 ? pick([['jadda', 'هذا ولد البر! جدك كان يسوي كذا وهو بعمرك.'], ['maqult', 'ما قلت لك؟ الرجولة تبان في الطلعات قبل البيت.'], ['trend', '«مخيمي من الصفر» 🏕️ ترند الشتاء!']])
      : pick([['law', 'لو استنيت الريح تهدأ… كان الخيمة ما طارت.'], ['qurshain', 'الحطب غالي! لا تحرقه كله في دقيقة 😂'], ['areef', 'حيلة: الشاهي للكبير، والقهوة للضيف، والصغير آخر واحد.']]);
    const n = NARRATORS[say[0]];
    const R = [`⛺ الخيمة: ${ar(Math.round(S.pts[0]))} نقطة${S.flew ? ` (طار ${ar(S.flew)} ${S.flew === 1 ? 'وتد' : 'أوتاد'})` : ''}`, `🔥 النار: ${ar(Math.round(S.pts[1]))} نقطة${S.sparks ? ` · شرار ${S.sparks === 1 ? 'مرة' : S.sparks === 2 ? 'مرتين' : `${ar(S.sparks)} مرات`}` : ''}`, `🫖 الشاهي: ${ar(Math.round(S.pts[2]))} نقطة${teaOk ? ' · بالترتيب الصح 👌' : S.teaErr ? ` · لخبطت الترتيب ${S.teaErr === 1 ? 'مرة' : `${ar(S.teaErr)} مرات`}` : ''}`];
    if (S.dustOk) R.push('🧣 تلثّمت وقت العجاج'); if (S.dustMiss) R.push('😷 العجاج دخل خشمك');
    card(`<h2>${total >= 240 ? '🏕️ ولد بر أصيل!' : total >= 140 ? '🙂 طلعة حلوة' : '😅 الطلعة الجاية أحسن'}</h2>
      <div class="quote"><div class="frame sm">${avatar(PEOPLE[0].look, 54)}</div><div><b>عمك سعد</b><p>«${total >= 240 ? 'ما شاء الله! الطلعة الجاية انت المسؤول عنها.' : total >= 140 ? 'زين يا ولد، بس تحتاج خبرة.' : 'هههه… الحمدلله إن الشباب معك.'}»</p></div></div>
      <div class="mg-score"><b>${ar(Math.round(total))}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>${say[1].startsWith("«") ? say[1] : `«${say[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 طلعة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, total >= 140 ? 'win' : 'lose');
  }
  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
