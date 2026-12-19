// فصل المدرسة (للبنات): «نقشة السدو» في حصة الفنية.
// المعلمة تعرض نقشة سدو ثواني… وبعدين تختفي! ارسميها من ذاكرتك. ٣ لوحات، والأحسن تروح المعرض.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick } from '../text.js';
import { perks, perkHtml, saveSchool, times } from './school.js';

const COLORS = [
  { k: 0, c: '#b8312f', n: 'أحمر' },
  { k: 1, c: '#2b2420', n: 'أسود' },
  { k: 2, c: '#f4ecdc', n: 'أبيض' },
  { k: 3, c: '#d9a441', n: 'ذهبي' },
];
const ROUNDS = [5, 6, 7];
const ROUND_T = 30;
const MODS = [
  { key: 'borrow', icon: '🖍️', name: 'الألوان مستلفة', desc: 'زميلتك بتستلف لون منك شوي في اللوحة الثانية.' },
  { key: 'spill', icon: '💧', name: 'كاسة الماي', desc: 'في اللوحة الثانية بينكب ماي على سطر من رسمتك!' },
  { key: 'quick', icon: '⚡', name: 'المعلمة مستعجلة', desc: 'النقشة تبان ٣ ثواني بس!' },
  { key: 'exhibit', icon: '🖼️', name: 'يوم المعرض', desc: 'اللوحة الأخيرة درجتها دبل.' },
];
const END_SAY = {
  high: [['jadda', 'السدو هذا شغل جداتك! يدك فيها بركة يا بنتي.'], ['trend', '«رسمت السدو من ذاكرتي» 🧶 ترند الفن السعودي!'], ['maqult', 'ما قلت لك؟ العين الحادة تسوى ذهب.']],
  mid: [['areef', 'حيلة: احفظي النقشة سطر سطر، مو كلها مرة وحدة.'], ['wasfa', 'الجزر يقوي النظر… تبين أسوي لك عصير؟'], ['law', 'لو طالعتي الوسط أول… كان الأطراف سهلة.']],
  low: [['oloom', 'سمعت المعلمة تقول اللوحة «تجريدية»… يعني ما فهمتها 😅'], ['qurshain', 'الألوان غالية! لا تخربينها 😂'], ['maqult', 'ما قلت لك؟ الفن يبي صبر، مو عجلة.']],
};
const TRAITS = [
  ['artist', '🎨', 'فنانة', (s) => s.avg >= 0.85],
  ['sharpeye', '👁️', 'عينها حادة', (s) => s.avg >= 0.9 && s.peeks === 0],
  ['sharing', '💛', 'تساعد زميلاتها', (s) => s.shared],
  ['rushart', '😅', 'مستعجلة', (s) => s.fast >= 2 && s.avg < 0.6],
];

function pattern(n) {
  const cr = (n - 1) / 2;
  const cols = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 3);
  const t = pick(['diamond', 'zigzag', 'bands', 'teeth']);
  const g = [];
  for (let r = 0; r < n; r++) {
    const row = [];
    for (let c = 0; c < n; c++) {
      const dr = Math.abs(r - cr), dc = Math.abs(c - cr);
      let v;
      if (t === 'diamond') v = Math.floor(dr + dc) % 3;
      else if (t === 'zigzag') v = Math.floor(r + dc) % 3;
      else if (t === 'bands') v = r === 0 || r === n - 1 ? 0 : Math.floor(dc) % 2 === Math.floor(dr) % 2 ? 1 : 2;
      else v = Math.floor(dc) <= Math.floor(dr) ? (r % 2 ? 1 : 2) : 0;
      row.push(cols[v]);
    }
    g.push(row);
  }
  return g;
}

export function startSadu(root, opts) {
  const P = perks();
  const teacher = avatar({ ...defaultLook('f', 38), skin: 2, scarf: 3, glasses: true }, 54);
  const mateSvg = avatar({ ...defaultLook('f', 13), skin: 0, scarf: 5 }, 50);
  root.innerHTML = `<div class="mg sadu">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="sd-t">٠</b></span><span>🖼️ <b id="sd-r">١</b>/٣</span><span>👀 <b id="sd-pk">٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <p class="sd-say" id="sd-say"></p>
    <div class="sd-wrap"><div class="sd-grid" id="sd-grid"></div></div>
    <div class="sd-foot"><div class="sd-pal" id="sd-pal"></div>
      <div class="sd-btns"><button class="btn pill" id="sd-peek">👀 طلّة</button><button class="btn pill green" id="sd-done">✅ سلّمت</button></div></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $grid = $('#sd-grid'), $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__sadu = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = `<div class="mg-card ${cls}">${h}</div>`; };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = { state: 'intro', mod, r: -1, col: 0, peeks: 0, peekLeft: 2 + (P.has('focus') ? 1 : 0), res: [], shared: false, fast: 0, t: 0, show: 0, borrowed: -1, borrowT: 0, spilled: false };
    $('#mg-mod').textContent = mod ? `${mod.icon} ${mod.name}` : '';
    $grid.innerHTML = '';
    const uses = { mind: 'النقشة تبان أطول', focus: '+١ طلّة', speed: '+٥ث لكل لوحة', calc: 'تعرفين كم مربع صح', bold: 'ما تخافين من المعلمة', team: 'زميلتك ترد لك اللون بسرعة', trust: 'المعلمة تعطيك طلّة زيادة', sleepy: 'النقشة تبان أقل', hasty: 'يدك تطلع برا الخط' };
    if (P.has('trust')) S.peekLeft++;
    card(`<h2>🧶 نقشة السدو</h2>
      <div class="quote"><div class="frame sm">${teacher}</div><div><b>معلمة الفنية</b><p>«اليوم نرسم السدو! بعرض لكم النقشة ثواني… وبعدين أشيلها، وكل وحدة ترسمها من ذاكرتها.»</p></div></div>
      <ul class="mk-rules"><li>👁️ احفظي النقشة قبل تختفي</li><li>🖍️ اختاري اللون والمسي المربعات (تقدرين تسحبين)</li><li>👀 الطلّة ترجع النقشة ثانية وحدة</li></ul>
      ${perkHtml(P, uses).replace(/\[([^\]|]*)\|([^\]]*)\]/g, '$2')}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🎨 يلا نرسم</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
    drawPal();
  }
  function drawPal() {
    $('#sd-pal').innerHTML = COLORS.map((c) => `<button class="sd-c ${S.col === c.k ? 'on' : ''} ${S.borrowed === c.k ? 'gone' : ''}" data-col="${c.k}" style="--c:${c.c}" title="${c.n}"></button>`).join('');
    $('#sd-pk').textContent = ar(S.peekLeft);
    $('#sd-peek').disabled = !S.peekLeft;
  }
  function draw(showTarget) {
    const n = S.n;
    $grid.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    const src = showTarget ? S.target : S.mine;
    $grid.innerHTML = src.map((row, r) => row.map((v, c) => `<i data-r="${r}" data-c="${c}" style="${v >= 0 ? `background:${COLORS[v].c}` : ''}" class="${v < 0 ? 'blank' : ''}"></i>`).join('')).join('');
    $grid.classList.toggle('show', !!showTarget);
  }
  function say(t) { const e = $('#sd-say'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  function nextRound() {
    S.r++;
    if (S.r >= ROUNDS.length) return finish();
    S.n = ROUNDS[S.r];
    S.target = pattern(S.n);
    S.mine = S.target.map((row) => row.map(() => -1));
    S.t = ROUND_T + (P.has('speed') ? 5 : 0);
    S.show = (S.mod?.key === 'quick' ? 3 : 5) + (P.has('mind') ? 3 : 0) - (P.has('sleepy') ? 1 : 0) + S.r;
    S.state = 'show'; S.borrowed = -1; S.spilled = false;
    $('#sd-r').textContent = ar(S.r + 1);
    draw(true); drawPal();
    say(`👁️ احفظي النقشة! (${ar(Math.round(S.show))} ثواني)`);
  }
  function paint(el) {
    if (S.state !== 'play' || !el?.dataset?.r) return;
    if (S.borrowed === S.col) return say('🖍️ هذا اللون عند زميلتك!');
    const r = +el.dataset.r, c = +el.dataset.c;
    S.mine[r][c] = S.col;
    el.style.background = COLORS[S.col].c; el.classList.remove('blank');
    if (P.has('hasty') && Math.random() < 0.05) { const c2 = Math.min(S.n - 1, c + 1); S.mine[r][c2] = S.col; draw(false); }
  }
  let down = false;
  $grid.addEventListener('pointerdown', (e) => { e.preventDefault(); down = true; paint(e.target.closest('i')); });
  $grid.addEventListener('pointermove', (e) => { if (!down) return; paint(document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.sd-grid i')); });
  const up = () => { down = false; };
  window.addEventListener('pointerup', up);
  function peek() {
    if (S.state !== 'play' || !S.peekLeft) return;
    S.peekLeft--; S.peeks++; S.state = 'peek'; S.peekT = 1; draw(true); drawPal();
  }
  function submit() {
    if (S.state !== 'play') return;
    const n = S.n; let ok = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (S.mine[r][c] === S.target[r][c]) ok++;
    const acc = ok / (n * n);
    const left = Math.max(0, S.t);
    if (left > S.t0 * 0.6) S.fast++;
    S.res.push({ n, acc, left });
    S.state = 'judge';
    const gold = S.mod?.key === 'exhibit' && S.r === ROUNDS.length - 1;
    card(`<h2>${acc >= 0.9 ? '🤩 تحفة!' : acc >= 0.7 ? '😊 حلوة!' : acc >= 0.45 ? '🙂 قريبة' : '😅 مو هي…'}</h2>
      <div class="sd-cmp"><div><small>النقشة</small><div class="sd-mini" style="grid-template-columns:repeat(${n},1fr)">${S.target.flat().map((v) => `<i style="background:${COLORS[v].c}"></i>`).join('')}</div></div>
      <div><small>رسمتك</small><div class="sd-mini" style="grid-template-columns:repeat(${n},1fr)">${S.mine.flat().map((v, i) => `<i style="${v >= 0 ? `background:${COLORS[v].c}` : ''}" class="${v !== S.target.flat()[i] ? 'x' : ''}"></i>`).join('')}</div></div></div>
      <p>${P.has('calc') ? `✔️ ${ar(ok)} من ${ar(n * n)} مربع · ` : ''}الدقة <b>${ar(Math.round(acc * 100))}٪</b>${gold ? ' · ⭐ دبل!' : ''}</p>
      <div class="mg-actions"><button class="btn big green" data-mg="next">${S.r < ROUNDS.length - 1 ? '➡️ اللوحة الجاية' : '🖼️ النتيجة'}</button></div>`, acc >= 0.7 ? 'win' : '');
  }
  function copyAsk() {
    S.state = 'copy';
    card(`<h2>🙋 نوف تبي تنقل</h2>
      <div class="quote"><div class="frame sm">${mateSvg}</div><div><b>نوف</b><p>«ما حفظت شي 🥺 خليني أنقل من لوحتك؟»</p></div></div>
      <div class="mg-opts two"><button class="btn big" data-cp="1">💛 تفضلي</button><button class="btn big" data-cp="0">✋ ارسمي بنفسك</button></div>`);
  }

  $('#sd-pal').addEventListener('click', (e) => { const b = e.target.closest('[data-col]'); if (b) { S.col = +b.dataset.col; drawPal(); } });
  $('#sd-peek').addEventListener('click', peek);
  $('#sd-done').addEventListener('click', submit);
  root.addEventListener('click', (e) => {
    const cp = e.target.closest('[data-cp]');
    if (cp && S.state === 'copy') {
      S.shared = cp.dataset.cp === '1'; hide(); S.state = 'play';
      say(S.shared ? '💛 نوف تنقل منك… والمعلمة تطالع 👀' : '✋ نوف زعلت شوي… بس رسمت بنفسها');
      return;
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'go' && S.state === 'intro') { hide(); return nextRound(); }
    if (a === 'next' && S.state === 'judge') { hide(); return nextRound(); }
  });

  function tick(dt) {
    if (S.state === 'show') {
      S.show -= dt;
      if (S.show <= 0) {
        S.state = 'play'; S.t0 = S.t; draw(false); say('🖍️ ارسميها!');
        if (S.r === 1 && !S.copyDone) { S.copyDone = true; copyAsk(); }
      }
      return;
    }
    if (S.state === 'peek') { S.peekT -= dt; if (S.peekT <= 0) { S.state = 'play'; draw(false); } return; }
    if (S.state !== 'play') return;
    S.t -= dt;
    $('#sd-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    if (S.t <= 0) { say('⏰ خلص الوقت!'); return submit(); }
    if (S.r === 1 && S.mod?.key === 'borrow' && S.borrowed < 0 && S.t < S.t0 - 6 && !S.borrowDone) {
      S.borrowDone = true;
      const used = S.target.flat(); S.borrowed = pick([...new Set(used)]); S.borrowT = P.has('team') ? 4 : 8; drawPal();
      say(`🖍️ زميلتك استلفت اللون ${COLORS[S.borrowed].n}!`);
    }
    if (S.borrowed >= 0) { S.borrowT -= dt; if (S.borrowT <= 0) { S.borrowed = -1; drawPal(); say('🖍️ رجعت لك اللون 👍'); } }
    if (S.r === 1 && S.mod?.key === 'spill' && !S.spilled && S.t < S.t0 - 10) {
      S.spilled = true; const row = Math.floor(Math.random() * S.n); S.mine[row] = S.mine[row].map(() => -1); draw(false);
      say('💧 انكب الماي! راح سطر من رسمتك 😱');
    }
  }
  function finish() {
    S.state = 'over';
    const gold = S.mod?.key === 'exhibit';
    const accs = S.res.map((x) => x.acc);
    const avg = accs.reduce((a, b) => a + b, 0) / accs.length;
    let score = S.res.reduce((n, x, i) => n + Math.round((x.acc * 100 + (x.acc > 0.5 ? x.left * 2 : 0)) * (gold && i === S.res.length - 1 ? 2 : 1)), 0);
    let caughtCopy = false;
    if (S.shared && Math.random() < 0.4) { caughtCopy = true; score = Math.max(0, score - 30); }
    const got = TRAITS.filter((x) => x[3]({ avg, peeks: S.peeks, shared: S.shared, fast: S.fast }));
    const best = saveSchool('sadu', score, got.map((x) => x[0]));
    const tier = avg >= 0.85 ? 'high' : avg >= 0.6 ? 'mid' : 'low';
    const [nk, line] = pick(END_SAY[tier]);
    const n = NARRATORS[nk];
    const R = S.res.map((x, i) => `🖼️ اللوحة ${ar(i + 1)} (${ar(x.n)}×${ar(x.n)}): ${ar(Math.round(x.acc * 100))}٪`);
    if (S.peeks) R.push(`👀 طلّيتي ${times(S.peeks)}`);
    if (S.shared) R.push(caughtCopy ? '😬 المعلمة لاحظت إن لوحتك ولوحة نوف نفس الشي! −٣٠' : '💛 خليتي نوف تنقل منك… ومحد درى');
    const exhibit = avg >= 0.85;
    card(`<h2>${tier === 'high' ? '🖼️ لوحتك في المعرض!' : tier === 'mid' ? '🎨 شغل حلو' : '😅 نحاول مرة ثانية'}</h2>
      <div class="quote"><div class="frame sm">${teacher}</div><div><b>معلمة الفنية</b><p>«${exhibit ? 'ما شاء الله! بعلق لوحتك في ممر المدرسة.' : tier === 'mid' ? 'ألوانك حلوة، ركزي على التفاصيل.' : 'السدو يبي صبر يا حلوة… جربي مرة ثانية.'}»</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 حصة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, tier === 'low' ? 'lose' : 'win');
  }
  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointerup', up); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
