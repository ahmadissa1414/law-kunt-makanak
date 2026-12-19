// فصل المدرسة، اللعبة الثالثة: «مشروع العلوم».
// [لف|لفي] قطع الأسلاك عشان [توصل|توصلين] البطارية 🔋 باللمبة 💡 قبل ما يوصلون الحكّام. ٣ مستويات في ١٢٠ ثانية.
// [تشتغل|تشتغلين] لحالك ولا مع [زميلك|زميلتك]؟ [زميلك|زميلتك] يساعد… بس مرات يلخبط.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perks, perkHtml, saveSchool, times } from './school.js';

const DUR = 120;
const LEVELS = [[4, 5], [5, 5], [5, 6]];
const N = 1, E = 2, S_ = 4, W = 8;
const rot = (m) => ((m << 1) | (m >> 3)) & 15;
const DIRS = [[N, -1, 0, S_], [E, 0, 1, W], [S_, 1, 0, N], [W, 0, -1, E]];
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const PIECES = [5, 10, 3, 6, 12, 9, 7, 14, 13, 11];

const JUDGE_Q = [
  ['ليش نورت اللمبة؟', 'لأن الدائرة الكهربائية صارت مقفلة', 'لأن البطارية حارة', 'لأن الأسلاك طويلة'],
  ['وش يصير لو قطعنا سلك واحد؟', 'اللمبة تطفي', 'اللمبة تنور أكثر', 'ما يصير شي'],
  ['أيهم موصل للكهرباء؟', 'النحاس', 'البلاستيك', 'الخشب'],
  ['وش وظيفة البطارية؟', 'تعطي طاقة كهربائية', 'تبرد الأسلاك', 'تخلي اللمبة ثقيلة'],
  ['ليش نغلف الأسلاك بالبلاستيك؟', 'عشان نحمي نفسنا من الكهرباء', 'عشان تصير ملونة بس', 'عشان تصير أسرع'],
  ['وش يسوي المفتاح في الدائرة؟', 'يفتح ويقفل الدائرة', 'يشحن البطارية', 'يغير لون اللمبة'],
];
const END_SAY = [
  ['areef', 'المهندس الشاطر يبدأ من البطارية ويمشي مع السلك… مو عشوائي.'],
  ['qurshain', 'الكهرب غالية! طفّوا اللمبة بعد المشروع.'],
  ['trend', '«سويت دائرة كهربائية» 💡 ترند المهندسين الصغار!', 'win'],
  ['trend', '«المشروع اللي ما نوّر» 😅 حتى هذا يصير ترند.', 'lose'],
  ['maqult', 'ما قلت لك؟ الشغل الجماعي يخلص أسرع… إذا الكل اشتغل.'],
  ['law', 'لو كنت أفهم بالكهرب… كان ما تكهربت وأنا أصلّح الفيش.'],
  ['oloom', 'سمعت الحكّام يقولون مشروعك أحسن مشروع في المعرض.', 'win'],
  ['oloom', 'سمعت إن نص المشاريع ما نورت… مو بس مشروعك.', 'lose'],
  ['jadda', 'زمان كنا نسهر على السراج… الحين لمبة بضغطة!'],
  ['wasfa', 'لا [تلمس|تلمسين] الكهرب ويدك مبلولة. أبداً!'],
];
const TRAITS = [
  ['engineer', '🔧', '[مهندس|مهندسة]', (s) => s.solved >= 3],
  ['teamplayer', '🤝', '[يشتغل|تشتغل] بالفريق', (s) => s.team && s.solved >= 2],
  ['solo', '🦸', '[يسوي|تسوي] كل شي [لحاله|لحالها]', (s) => !s.team && s.solved >= 2],
  ['scientist', '🔬', '[عالم|عالمة] صغير[|ة]', (s) => s.qOk >= 2 && s.qOk === s.qN],
];

export function startScience(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const P = perks();
  const mate = g === 'f' ? 'سارة' : 'فيصل';
  const mateSvg = avatar({ ...defaultLook(g, 13), skin: 1, hair: 2, head: g === 'm' ? 'none' : undefined, scarf: 5, glasses: true }, 54);
  const judgeSvg = g === 'f' ? avatar({ ...defaultLook('f', 45), skin: 2, scarf: 1, glasses: true }, 54) : avatar({ ...defaultLook('m', 50), skin: 1, head: 'shemagh', beard: 2, glasses: true }, 54);

  root.innerHTML = T(`
  <div class="mg science">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏱️ <b id="sc-t">${ar(DUR)}</b></span>
      <span>🧩 <b id="sc-lv">١</b>/٣</span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <p class="sc-help">[اضغط|اضغطي] على القطعة عشان [تلفها|تلفينها] ↻ … [وصّل|وصّلي] 🔋 بـ 💡</p>
    <div class="sc-board"><div class="sc-side" id="sc-bat"></div><div class="sc-grid" id="sc-grid"></div><div class="sc-side" id="sc-bulb"></div></div>
    <div class="sc-foot"><div class="sc-mate" id="sc-mate" hidden><div class="frame sm">${mateSvg}</div><p id="sc-msay"></p></div><button class="btn pill" id="sc-hint" hidden>🎯 تلميح</button></div>
    <div class="mg-over" id="mg-over"></div>
  </div>`);
  const $ = (s) => root.querySelector(s);
  const $grid = $('#sc-grid'), $bat = $('#sc-bat'), $bulb = $('#sc-bulb'), $over = $('#mg-over'), $mateBox = $('#sc-mate'), $msay = $('#sc-msay'), $hint = $('#sc-hint');
  if (location.hash.includes('dbg')) window.__sci = () => S;
  let S;

  function makeLevel(rows, cols) {
    // طريق عشوائي من اليسار لليمين بدون ما يرجع
    for (let tries = 0; tries < 50; tries++) {
      const r0 = Math.floor(Math.random() * rows);
      const path = [[r0, 0]], seen = new Set([`${r0},0`]);
      let [r, c] = [r0, 0], ok = true;
      while (c < cols - 1) {
        const opts2 = [[0, 1], [0, 1], [-1, 0], [1, 0]].map(([dr, dc]) => [r + dr, c + dc]).filter(([a, b]) => a >= 0 && a < rows && b < cols && !seen.has(`${a},${b}`));
        if (!opts2.length) { ok = false; break; }
        [r, c] = pick(opts2); path.push([r, c]); seen.add(`${r},${c}`);
        if (path.length > rows * cols) { ok = false; break; }
      }
      if (!ok || path.length < cols + 1) continue;
      const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ m: pick(PIECES), sol: null })));
      path.forEach(([pr, pc], i) => {
        let m = 0;
        const link = (q) => { if (!q) return; const [qr, qc] = q; for (const [bit, dr, dc] of DIRS) if (pr + dr === qr && pc + dc === qc) m |= bit; };
        link(path[i - 1]); link(path[i + 1]);
        if (i === 0) m |= W;
        if (i === path.length - 1) m |= E;
        grid[pr][pc] = { m, sol: m, path: true };
      });
      // نلخبط الاتجاهات
      for (const row of grid) for (const t of row) { const n = 1 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) t.m = rot(t.m); }
      return { rows, cols, grid, r0, r1: r, path };
    }
    return makeLevel(rows, cols);
  }
  function reset() {
    S = { state: 'intro', t: DUR, lv: 0, solved: 0, team: false, qOk: 0, qN: 0, mateT: 4, mateWrong: 0, mateHelp: 0, hints: P.has('focus') ? 1 : 0, rotations: 0 };
    $('#mg-mod').textContent = '';
    const uses = { team: `${mate} ما [يغلط|تغلط] أبد`, mind: 'تشوف الحل ثانية ونص', focus: '🎯 تلميح', speed: '+١٠ ثواني', hasty: 'تلف قطعتين مرات 😅' };
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card">
      <h2>🔬 مشروع العلوم</h2>
      <p>معرض العلوم بعد شوي! لازم [توصل|توصلين] الدائرة الكهربائية في ٣ نماذج قبل ما يوصلون الحكّام.</p>
      <div class="quote"><div class="frame sm">${mateSvg}</div><div><b>${mate}</b><p>«نشتغل سوا؟ أنا أساعدك… بس ترى مرات ألخبط 😅»</p></div></div>
      ${perkHtml(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="team" data-v="1">🤝 نشتغل سوا</button><button class="btn big" data-mg="team" data-v="0">🦸 [أسويه|أسويه] لحالي</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`);
  }
  function startLevel() {
    const [r, c] = LEVELS[S.lv];
    S.L = makeLevel(r, c);
    S.state = 'play';
    $('#sc-lv').textContent = ar(S.lv + 1);
    $hint.hidden = !S.hints;
    draw();
    if (P.has('mind')) { S.peek = 1.5; draw(); }
  }
  function powered() {
    const { grid, rows, cols, r0 } = S.L;
    const on = new Set();
    if (!(grid[r0][0].m & W)) return { on, lit: false };
    const q = [[r0, 0]]; on.add(`${r0},0`);
    let lit = false;
    while (q.length) {
      const [r, c] = q.shift();
      const m = grid[r][c].m;
      if (c === cols - 1 && r === S.L.r1 && (m & E)) lit = true;
      for (const [bit, dr, dc, back] of DIRS) {
        if (!(m & bit)) continue;
        const a = r + dr, b = c + dc;
        if (a < 0 || b < 0 || a >= rows || b >= cols) continue;
        if (!(grid[a][b].m & back) || on.has(`${a},${b}`)) continue;
        on.add(`${a},${b}`); q.push([a, b]);
      }
    }
    return { on, lit };
  }
  const pipe = (m) => {
    const seg = [];
    if (m & N) seg.push('M50 50 L50 0'); if (m & E) seg.push('M50 50 L100 50'); if (m & S_) seg.push('M50 50 L50 100'); if (m & W) seg.push('M50 50 L0 50');
    return `<svg viewBox="0 0 100 100"><path d="${seg.join(' ')}" /><circle cx="50" cy="50" r="9" /></svg>`;
  };
  function draw() {
    const { grid, rows, cols, r0, r1 } = S.L;
    const { on, lit } = powered();
    $grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    $grid.innerHTML = grid.map((row, r) => row.map((t, c) => `<button class="sc-t ${on.has(`${r},${c}`) ? 'on' : ''} ${S.peek > 0 && t.path ? 'peek' : ''} ${S.hintCell === `${r},${c}` ? 'hint' : ''}" data-r="${r}" data-c="${c}">${pipe(S.peek > 0 && t.path ? t.sol : t.m)}</button>`).join('')).join('');
    $bat.innerHTML = Array.from({ length: rows }, (_, r) => `<span>${r === r0 ? '🔋' : ''}</span>`).join('');
    $bulb.innerHTML = Array.from({ length: rows }, (_, r) => `<span class="${r === r1 && lit ? 'lit' : ''}">${r === r1 ? '💡' : ''}</span>`).join('');
    return lit;
  }
  function turn(r, c, who = 'me') {
    if (S.state !== 'play') return;
    const t = S.L.grid[r][c];
    t.m = rot(t.m);
    if (who === 'me') { S.rotations++; if (P.has('hasty') && Math.random() < 0.12) t.m = rot(t.m); }
    if (S.hintCell === `${r},${c}`) S.hintCell = null;
    if (draw()) solvedLevel();
  }
  function solvedLevel() {
    S.state = 'judge'; S.solved++;
    const [q, a, ...w] = pick(JUDGE_Q.filter((x) => !S.usedQ?.includes(x[0])));
    S.usedQ = [...(S.usedQ || []), q];
    const opts2 = shuffle([a, ...w]);
    S.qN++;
    setTimeout(() => {
      $over.className = 'mg-over show';
      $over.innerHTML = T(`<div class="mg-card win"><h2>💡 نورت!</h2>
        <div class="quote"><div class="frame sm">${judgeSvg}</div><div><b>الحَكَم</b><p>«حلو! سؤال: ${q}»</p></div></div>
        <div class="mg-actions">${opts2.map((o) => `<button class="btn big" data-mg="ans" data-ok="${o === a ? 1 : 0}">${o}</button>`).join('')}</div></div>`);
    }, 500);
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'team' && S.state === 'intro') { S.team = b.dataset.v === '1'; $mateBox.hidden = !S.team; if (P.has('speed')) S.t += 10; $over.className = 'mg-over'; $over.innerHTML = ''; startLevel(); }
    if (a === 'ans' && S.state === 'judge') {
      const ok = b.dataset.ok === '1'; if (ok) S.qOk++;
      S.t += ok ? 5 : 0;
      $over.innerHTML = T(`<div class="mg-card ${ok ? 'win' : 'lose'}"><div class="bs-ok">${ok ? '✔️' : '😅'}</div><p>${ok ? 'الحَكَم: «ممتاز! ⏱️ +٥ ثواني»' : 'الحَكَم: «لا… راجع الدرس.»'}</p></div>`);
      setTimeout(() => { $over.className = 'mg-over'; $over.innerHTML = ''; S.lv++; if (S.lv >= LEVELS.length) finish(); else startLevel(); }, 1000);
    }
  });
  $grid.addEventListener('pointerdown', (e) => { const b = e.target.closest('.sc-t'); if (b) { e.preventDefault(); turn(+b.dataset.r, +b.dataset.c); } });
  $hint.addEventListener('click', () => {
    if (!S.hints || S.state !== 'play') return;
    S.hints--; $hint.hidden = true;
    const wrong = S.L.path.find(([r, c]) => S.L.grid[r][c].m !== S.L.grid[r][c].sol);
    if (wrong) { S.hintCell = `${wrong[0]},${wrong[1]}`; draw(); }
  });

  function tick(dt) {
    if (S.state !== 'play' && S.state !== 'judge') return;
    if (S.state === 'play') {
      S.t -= dt;
      if (S.peek > 0) { S.peek -= dt; if (S.peek <= 0) draw(); }
      if (S.t <= 0) { S.t = 0; return finish(); }
      if (S.team) {
        S.mateT -= dt;
        if (S.mateT <= 0) {
          S.mateT = 3.5 + Math.random() * 2;
          const wrongs = S.L.path.filter(([r, c]) => S.L.grid[r][c].m !== S.L.grid[r][c].sol);
          const goodMate = P.has('team') || Math.random() < 0.75;
          if (goodMate && wrongs.length) {
            const [r, c] = pick(wrongs); const t = S.L.grid[r][c];
            let k = 0; while (t.m !== t.sol && k < 4) { t.m = rot(t.m); k++; }
            S.mateHelp++; $msay.textContent = pick(['هذي عليّ! ✔️', 'لقيت وحدة!', 'شف هذي 😎']);
            if (draw()) solvedLevel();
          } else if (wrongs.length || S.L.path.length) {
            const [r, c] = pick(S.L.path); const t = S.L.grid[r][c]; t.m = rot(t.m);
            S.mateWrong++; $msay.textContent = pick(['أوبس… لفيت وحدة غلط 😅', 'اسمح لي لخبطت!', 'أظن كذا صح؟ 🤔']);
            if (draw()) solvedLevel();
          }
        }
      }
    }
    $('#sc-t').textContent = ar(Math.ceil(S.t));
  }

  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const score = S.solved * 120 + S.qOk * 40 + Math.round(S.t) * 3;
    const st = { solved: S.solved, team: S.team, qOk: S.qOk, qN: S.qN };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveSchool('sci', score, got.map((x) => x[0]));
    const [nk, line] = pick(END_SAY.filter((x) => !x[2] || x[2] === (S.solved >= 2 ? 'win' : 'lose')));
    const n = NARRATORS[nk];
    const R = [`💡 [وصلت|وصلتي] ${ar(S.solved)} من ٣ دوائر`, `🔬 أسئلة الحكّام: ${ar(S.qOk)} من ${ar(S.qN)}`, ...(S.rotations ? [`↻ [لفيت|لفيتي] القطع ${times(S.rotations)}`] : [])];
    if (S.team) R.push(`🤝 ${mate} [ساعدك|ساعدتك] ${times(S.mateHelp)}${S.mateWrong ? `، ولخبط[|ت] ${times(S.mateWrong)}` : ''}`);
    const medal = S.solved >= 3 && S.qOk >= 2 ? '🥇' : S.solved >= 2 ? '🥈' : S.solved >= 1 ? '🥉' : '';
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card ${S.solved >= 2 ? 'win' : 'lose'}">
      <h2>${medal ? `${medal} ${S.solved >= 3 ? 'المركز الأول!' : S.solved >= 2 ? 'المركز الثاني!' : 'المركز الثالث'}` : '⏰ وصلوا الحكّام…'}</h2>
      <div class="quote"><div class="frame sm">${judgeSvg}</div><div><b>الحَكَم</b><p>«${S.solved >= 3 ? 'مشروع ممتاز! بنرشحك لمعرض المنطقة.' : S.solved >= 1 ? 'شغل حلو، بس يبي له تشطيب.' : 'المشروع ما اشتغل… المرة الجاية إن شاء الله.'}»</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مشروع ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
    </div>`);
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now; tick(dt);
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
