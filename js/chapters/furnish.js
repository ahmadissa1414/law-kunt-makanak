// فصل البيت والعيلة: «تأثيث البيت» 🛋️
// [رتّب|رتّبي] العفش في غرفتين: كل قطعة لها شرط (الكنب لاصق بالجدار، التلفزيون قدامه، النبتة عند الشباك…)
// وأهم شرط: لازم [تقدر|تقدرين] تمشي في الغرفة من الباب لكل مكان فاضي! 🚶 بدون وقت.
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHome, perkHtmlHome, saveHome } from './home.js';

const W = 6; const H = 5;
const ROOMS = [
  {
    name: '🛋️ المجلس', door: [2, 4], win: [[2, 0], [3, 0]],
    pieces: [['sofa', '🛋️', 'الكنب', 3, 1, '#f2a7b8'], ['tv', '📺', 'التلفزيون', 2, 1, '#9ccbe8'], ['table', '☕', 'الطاولة', 2, 2, '#f8c58d'], ['plant', '🪴', 'النبتة', 1, 1, '#bfe0a2'], ['shelf', '📚', 'المكتبة', 1, 2, '#b79be0']],
    rules: [
      ['🛋️ الكنب لاصق بالجدار', (L) => wallsOf(L.sofa).size > 0],
      ['📺 التلفزيون على الجدار اللي قدام الكنب', (L) => facing(L.sofa, L.tv)],
      ['☕ الطاولة بالنص (ما تلمس الجدار)', (L) => wallsOf(L.table).size === 0],
      ['🪴 النبتة عند الشباك', (L, R) => onWin(L.plant, R)],
      ['📚 المكتبة لاصقة بالجدار وما تسد الشباك', (L, R) => wallsOf(L.shelf).size > 0 && !onWin(L.shelf, R)],
    ],
  },
  {
    name: '🛏️ غرفة النوم', door: [5, 3], win: [[0, 1], [0, 2]],
    pieces: [['bed', '🛏️', 'السرير', 2, 3, '#9ccbe8'], ['ward', '🚪', 'الدولاب', 2, 1, '#e6d3bd'], ['desk', '💻', 'المكتب', 2, 1, '#f8c58d'], ['lamp', '💡', 'الأباجورة', 1, 1, '#f3e36b'], ['rug', '🟫', 'الزولية', 2, 2, '#e79bb0']],
    rules: [
      ['🛏️ السرير لاصق بالجدار، ومو تحت الشباك (الشمس الصبح 🌞)', (L, R) => wallsOf(L.bed).size > 0 && !onWin(L.bed, R)],
      ['🚪 الدولاب لاصق بالجدار وما يسد الشباك', (L, R) => wallsOf(L.ward).size > 0 && !onWin(L.ward, R)],
      ['💻 المكتب عند الشباك (عشان الإضاءة)', (L, R) => onWin(L.desk, R)],
      ['💡 الأباجورة جنب السرير', (L) => touching(L.lamp, L.bed)],
      ['🟫 الزولية لاصقة بالسرير', (L) => touching(L.rug, L.bed)],
    ],
  },
];
const PATH_RULE = '🚶 تقدر[|ين] تمشي من الباب لكل مكان فاضي';
const cellsOf = (p) => { if (!p) return []; const out = []; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) out.push([p.x + x, p.y + y]); return out; };
function wallsOf(p) { const s = new Set(); for (const [x, y] of cellsOf(p)) { if (y === 0) s.add('T'); if (y === H - 1) s.add('B'); if (x === 0) s.add('L'); if (x === W - 1) s.add('R'); } return s; }
const onWin = (p, R) => cellsOf(p).some(([x, y]) => R.win.some(([a, b]) => a === x && b === y));
function facing(a, b) {
  if (!a || !b) return false;
  const wa = wallsOf(a); const wb = wallsOf(b);
  const opp = { T: 'B', B: 'T', L: 'R', R: 'L' };
  for (const w of wa) if (wb.has(opp[w])) {
    if (w === 'T' || w === 'B') { if (a.x < b.x + b.w && b.x < a.x + a.w) return true; } else if (a.y < b.y + b.h && b.y < a.y + a.h) return true;
  }
  return false;
}
const touching = (a, b) => !!a && !!b && cellsOf(a).some(([x, y]) => cellsOf(b).some(([u, v]) => Math.abs(u - x) + Math.abs(v - y) === 1));
function pathOk(L, R) {
  const occ = new Set(); for (const p of Object.values(L)) for (const [x, y] of cellsOf(p)) occ.add(`${x},${y}`);
  const [dx, dy] = R.door; if (occ.has(`${dx},${dy}`)) return false;
  const seen = new Set([`${dx},${dy}`]); const q = [[dx, dy]];
  while (q.length) { const [x, y] = q.shift(); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = `${a},${b}`; if (a < 0 || b < 0 || a >= W || b >= H || occ.has(k) || seen.has(k)) continue; seen.add(k); q.push([a, b]); } }
  return seen.size === W * H - occ.size;
}
function fits(L, id, p) {
  if (p.x < 0 || p.y < 0 || p.x + p.w > W || p.y + p.h > H) return false;
  const mine = new Set(cellsOf(p).map(([x, y]) => `${x},${y}`));
  for (const [k, q] of Object.entries(L)) if (k !== id) for (const [x, y] of cellsOf(q)) if (mine.has(`${x},${y}`)) return false;
  return true;
}
// حل للبوت (ويتأكد إن الغرفة لها حل)
function solve(R) {
  const L = {}; const ids = R.pieces.map((p) => p[0]);
  const ok = () => R.rules.every(([, f]) => f(L, R)) && pathOk(L, R);
  const rec = (i) => {
    if (i === ids.length) return ok();
    const [id, , , w, h] = R.pieces[i];
    for (const [ww, hh] of w === h ? [[w, h]] : [[w, h], [h, w]]) for (let y = 0; y <= H - hh; y++) for (let x = 0; x <= W - ww; x++) {
      const p = { x, y, w: ww, h: hh };
      if (!fits(L, id, p)) continue;
      L[id] = p; if (rec(i + 1)) return true; delete L[id];
    }
    return false;
  };
  return rec(0) ? JSON.parse(JSON.stringify(L)) : null;
}
const TRAITS = [
  ['interior', '🛋️', '[مصمم|مصممة] ديكور', (s) => s.perfect === 2],
  ['firsttry', '🎯', 'من أول مرة', (s) => s.perfect === 2 && s.moves <= 14],
  ['cozyhome', '🏡', 'بيت[ه|ها] يونّس', (s) => s.rulesOk >= 9],
  ['clutter', '📦', 'العفش مكوّم', (s) => s.rulesOk <= 6],
];

export function startFurnish(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksHome();
  root.innerHTML = T(`<div class="mg furnish">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="fu-r">🛋️ المجلس</span><span>🔁 <b id="fu-m">٠</b></span><span>⭐ <b id="fu-s">٠</b></span></div>
    <div class="fu-room" id="fu-room"></div>
    <div class="fu-tray" id="fu-tray"></div>
    <div class="fu-rules" id="fu-rules"></div>
    <div class="fu-foot"><button class="btn" data-rot="1">🔄 [لف|لفي] القطعة</button><button class="btn green" data-done="1">📸 [صوّر|صوّري] الغرفة</button></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__fur = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', ri: 0, L: {}, sel: null, rot: {}, moves: 0, score: 0, perfect: 0, rulesOk: 0, log: [] };
    const uses = { organized: 'الشروط تتلوّن وانت [تحط|تحطين]', brain: 'تلميح: وين تبدأ', calm: '' };
    card(`<h2>🛋️ تأثيث البيت</h2>
      <p>استلمت مفتاح بيتك 🔑… والعفش واصل! [رتّبه|رتّبيه] قبل تجي العيلة تشوف.</p>
      <ul class="mk-rules"><li>👆 [اختر|اختاري] قطعة، وبعدين [اضغط|اضغطي] مكانها بالغرفة</li><li>🔄 [لف|لفي] القطعة لو تبي[|ن]</li><li>✋ [اضغط|اضغطي] قطعة بالغرفة عشان [تشيلها|تشيلينها]</li><li>📋 كل غرفة لها شروط… والأهم: الممر من الباب!</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlHome(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🔑 [افتح|افتحي] الباب</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const R = () => ROOMS[S.ri];
  const shape = (id) => { const pc = R().pieces.find((p) => p[0] === id); return S.rot[id] ? [pc[4], pc[3]] : [pc[3], pc[4]]; };
  function draw() {
    const room = R();
    $('#fu-r').textContent = room.name; $('#fu-m').textContent = ar(S.moves); $('#fu-s').textContent = ar(S.score);
    const owner = {}; for (const [id, p] of Object.entries(S.L)) for (const [x, y] of cellsOf(p)) owner[`${x},${y}`] = id;
    let h = '<div class="fu-grid">';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const id = owner[`${x},${y}`]; const pc = id && room.pieces.find((p) => p[0] === id);
      const isWin = room.win.some(([a, b]) => a === x && b === y); const isDoor = room.door[0] === x && room.door[1] === y;
      const first = id && S.L[id].x === x && S.L[id].y === y;
      h += `<button class="fu-c ${isWin ? 'win' : ''} ${isDoor ? 'door' : ''} ${id ? 'occ' : ''}" data-c="${x},${y}" style="${pc ? `--pc:${pc[5]}` : ''}">${first ? pc[1] : isDoor && !id ? '🚪' : isWin && !id ? '🪟' : ''}</button>`;
    }
    h += '</div>';
    $('#fu-room').innerHTML = h;
    $('#fu-tray').innerHTML = T(room.pieces.filter((p) => !S.L[p[0]]).map(([id, ic, nm]) => { const [w, hh] = shape(id); return `<button class="fu-p ${S.sel === id ? 'on' : ''}" data-p="${id}"><i>${ic}</i><span>${nm}</span><small>${ar(w)}×${ar(hh)}</small></button>`; }).join('') || '<p class="mk-small">✅ كل العفش بالغرفة</p>');
    const live = P.has('organized');
    const res = room.rules.map(([t, f]) => [t, f(S.L, room)]);
    const all = Object.keys(S.L).length === room.pieces.length;
    res.push([PATH_RULE, pathOk(S.L, room)]);
    $('#fu-rules').innerHTML = T(res.map(([t, ok]) => `<span class="${live || all ? (ok ? 'ok' : 'no') : ''}">${live || all ? (ok ? '✅' : '❌') : '▫️'} ${t}</span>`).join(''));
  }
  function tapCell(x, y) {
    const hit = Object.entries(S.L).find(([, p]) => cellsOf(p).some(([a, b]) => a === x && b === y));
    if (hit && !S.sel) { delete S.L[hit[0]]; S.sel = hit[0]; S.moves++; return draw(); }
    if (!S.sel) return;
    const [w, h] = shape(S.sel);
    const p = { x: Math.min(x, W - w), y: Math.min(y, H - h), w, h };
    if (!fits(S.L, S.sel, p)) { const el = root.querySelector(`[data-c="${x},${y}"]`); el?.classList.add('bad'); setTimeout(() => el?.classList.remove('bad'), 300); return; }
    S.L[S.sel] = p; S.sel = null; S.moves++;
    draw();
  }
  function done() {
    const room = R();
    if (Object.keys(S.L).length < room.pieces.length) { $('#fu-rules').insertAdjacentHTML('afterbegin', T('<span class="no">📦 باقي عفش برا الغرفة!</span>')); return; }
    const ok = room.rules.filter(([, f]) => f(S.L, room)).length + (pathOk(S.L, room) ? 1 : 0);
    const n = room.rules.length + 1;
    S.rulesOk += ok;
    if (ok === n) S.perfect++;
    const pts = ok * 30 + (ok === n ? 60 : 0);
    S.score += pts;
    S.log.push([room.name, ok, n]);
    const momLine = ok === n ? pick(['أمك: «ما شاء الله! كأنه من مجلة 😍»', 'أمك: «رتيبة… مين علّمك؟ 😏»']) : !pathOk(S.L, room) ? 'أمك: «وين أمشي؟! طحت على الطاولة 😂»' : pick(['أمك: «حلو… بس فيه شي مو مضبوط 🤔»', 'أمك: «خلني أرتبه لك… 😅»']);
    S.ri++;
    if (S.ri >= ROOMS.length) return finish(momLine);
    S.state = 'between';
    card(`<h2>📸 ${room.name}</h2><p>${momLine}</p><div class="mg-score"><b>${ar(ok)}/${ar(n)}</b><small>شروط</small></div>
      <div class="mg-actions"><button class="btn big green" data-mg="next">➡️ الغرفة الجاية</button></div>`, ok === n ? 'win' : '');
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const c = e.target.closest('[data-c]'); if (c) { const [x, y] = c.dataset.c.split(',').map(Number); return tapCell(x, y); }
      const p = e.target.closest('[data-p]'); if (p) { S.sel = S.sel === p.dataset.p ? null : p.dataset.p; return draw(); }
      if (e.target.closest('[data-rot]') && S.sel) { S.rot[S.sel] = !S.rot[S.sel]; return draw(); }
      if (e.target.closest('[data-done]')) return done();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); start(); }
    if (b.dataset.mg === 'next' && S.state === 'between') { S.state = 'play'; hide(); start(); }
  });
  function start() {
    S.L = {}; S.sel = null; S.rot = {};
    if (location.hash.includes('dbg')) S.sol = solve(R());
    draw();
    if (P.has('brain')) $('#fu-rules').insertAdjacentHTML('afterbegin', T(`<span>🧠 [ابدأ|ابدئي] بأكبر قطعة: ${R().pieces.slice().sort((a, b) => b[3] * b[4] - a[3] * a[4])[0][2]}</span>`));
  }

  function finish(lastLine) {
    S.state = 'over';
    const st = { perfect: S.perfect, moves: S.moves, rulesOk: S.rulesOk };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveHome('furnish', S.score, got.map((x) => x[0]));
    const sayN = S.perfect === 2 ? pick([['wasfa', 'ما شاء الله! بس الكنب لو كان أحمر أحلى 😌'], ['trend', 'صورت بيتك وحطيته ستوري: «ديكور الأسبوع» 📸✨']])
      : pick([['law', 'لو [حطيت|حطيتي] الطاولة بالنص… كان صار الممر يكفي.'], ['qurshain', 'أيامنا كان العفش: دوشق ومركى… وبس 😏']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.perfect === 2 ? '🏡 بيت يجنن!' : '🏠 البيت جاهز… تقريباً'}</h2><p>${lastLine}</p>
      <ul class="bs-report">${S.log.map(([n, ok, all]) => `<li>${n}: ${ok === all ? '✅' : '🤏'} ${ar(ok)}/${ar(all)} شروط</li>`).join('')}<li>🔁 حركات: ${ar(S.moves)}</li></ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 [رتّب|رتّبي] من جديد</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.perfect === 2 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
export const __solveRooms = () => ROOMS.map(solve);
