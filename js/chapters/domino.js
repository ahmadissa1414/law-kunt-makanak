// فصل الشيخوخة (للأولاد): «دومينو المجلس» 🁫
// بعد العصر بالمجلس مع جارك أبو سعد… ٣ أشواط دومينو. [حط|حطي] حجر يطابق أحد الطرفين، وإذا ما معك [اسحب|اسحبي].
// اللي يخلص أحجاره أول ياخذ مجموع نقاط أحجار الثاني. بدون وقت.
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksOld, perkHtmlOld, saveOld } from './old.js';

const HANDS = 3;
const ABU = { gender: 'm', age: 72, skin: 2, head: 'ghutra', beard: 2, hair: 0 };
const TRAITS = [
  ['dominoking', '🁫', 'ملك الدومينو', (s) => s.won === 3],
  ['goodsport', '🤝', 'روح رياضية', (s) => s.won <= 1],
  ['blocker', '🧱', '[يسكّر|تسكّر] اللعب', (s) => s.blocks >= 1],
];
const sum = (h) => h.reduce((n, [a, b]) => n + a + b, 0);
const tile = ([a, b], cls = '', attr = '') => `<button class="dm-t ${cls}" ${attr}><span>${ar(a)}</span><span>${ar(b)}</span></button>`;

export function startDomino(root, opts) {
  const g = 'm';
  const T = (s) => gx(s, g);
  const P = perksOld();
  root.innerHTML = T(`<div class="mg domino">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🁫 شوط <b id="dm-h">١</b>/${ar(HANDS)}</span><span>🧑 <b id="dm-me">٠</b> · 👴 <b id="dm-ab">٠</b></span></div>
    <div class="dm-opp" id="dm-opp"></div>
    <div class="dm-line" id="dm-line"></div>
    <div class="dm-msg" id="dm-msg"></div>
    <div class="dm-hand" id="dm-hand"></div>
    <div class="dm-act" id="dm-act"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__dom = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', hand: 0, me: 0, ab: 0, won: 0, blocks: 0, log: [] };
    const uses = { brain: 'تعرف كم حجر باقي مع أبو سعد من كل رقم', calm: '', grumpy: 'تتنرفز إذا خسرت 😤' };
    card(`<h2>🁫 دومينو المجلس</h2>
      <p>بعد العصر بالمجلس… جارك أبو سعد جاب الدومينو: «تحدّي؟» 😏</p>
      <ul class="mk-rules"><li>🁫 [حط|حطي] حجر رقمه يطابق أحد طرفين الخط</li><li>🂠 ما معك؟ [اسحب|اسحبي] من الكومة… وإذا خلصت: باص</li><li>🏆 اللي يخلص أحجاره أول ياخذ نقاط أحجار الثاني</li><li>📅 ٣ أشواط · ⏳ ما فيه وقت</li></ul>
      ${perkHtmlOld(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">☕ [صب|صبي] القهوة ويلا</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function deal() {
    const set = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) set.push([a, b]);
    set.sort(() => Math.random() - 0.5);
    S.my = set.slice(0, 7); S.op = set.slice(7, 14); S.pile = set.slice(14);
    S.line = []; S.turn = S.hand % 2 === 0 ? 'me' : 'op'; S.passes = 0; S.pickEnd = null;
    $('#dm-h').textContent = ar(S.hand + 1);
    say(S.turn === 'me' ? '🧑 دورك… [ابدأ|ابدئي]!' : '👴 أبو سعد: «أنا أبدأ هالمرة» 😏');
    draw();
    if (S.turn === 'op') setTimeout(aiTurn, 1000);
  }
  const ends = () => (S.line.length ? [S.line[0][0], S.line[S.line.length - 1][1]] : null);
  function fitsEnds(t) {
    const e = ends(); if (!e) return ['L'];
    const out = []; if (t[0] === e[0] || t[1] === e[0]) out.push('L'); if (t[0] === e[1] || t[1] === e[1]) out.push('R');
    return out;
  }
  function place(t, side) {
    const e = ends();
    if (!e) { S.line.push([t[0], t[1]]); return; }
    if (side === 'L') S.line.unshift(t[1] === e[0] ? [t[0], t[1]] : [t[1], t[0]]);
    else S.line.push(t[0] === e[1] ? [t[0], t[1]] : [t[1], t[0]]);
  }
  function say(t) { $('#dm-msg').innerHTML = T(t); }
  function draw() {
    $('#dm-me').textContent = ar(S.me); $('#dm-ab').textContent = ar(S.ab);
    const count = P.has('brain') && S.line.length ? ` <small>(🧠 ${[...new Set(ends())].map((n) => `${ar(n)}: ${ar([...S.op].filter((t) => t.includes(n)).length)}`).join(' · ')})</small>` : '';
    $('#dm-opp').innerHTML = T(`<div class="frame sm">${avatar(ABU, 44)}</div><b>أبو سعد</b><span>${'🁢'.repeat(S.op.length)}</span><small>الكومة: ${ar(S.pile.length)}</small>${count}`);
    $('#dm-line').innerHTML = S.line.map((t) => tile(t, t[0] === t[1] ? 'dbl' : '')).join('') || '<p class="mk-small">… الطاولة فاضية</p>';
    const mine = S.turn === 'me' && S.state === 'play';
    $('#dm-hand').innerHTML = S.my.map((t, i) => tile(t, `${mine && fitsEnds(t).length ? 'can' : ''} ${S.pickEnd === i ? 'sel' : ''}`, `data-t="${i}"`)).join('');
    const can = S.my.some((t) => fitsEnds(t).length);
    $('#dm-act').innerHTML = T(!mine ? '' : S.pickEnd != null ? '<button class="btn" data-side="L">⬅️ على اليسار</button><button class="btn" data-side="R">على اليمين ➡️</button>' : can ? '' : S.pile.length ? '<button class="btn big" data-draw="1">🂠 [اسحب|اسحبي] حجر</button>' : '<button class="btn big" data-pass="1">⏭️ باص</button>');
    S.canPlay = can;
  }
  function myPlay(i, side) {
    const t = S.my[i]; const f = fitsEnds(t); if (!f.length) return;
    if (!side) { if (f.length === 2 && ends()[0] !== ends()[1]) { S.pickEnd = i; return draw(); } side = f[0]; }
    S.my.splice(i, 1); place(t, side); S.pickEnd = null; S.passes = 0;
    say(pick(['🧑 طق! 🁫', '🧑 [حطيتها|حطيتها] 😎', '🧑 خذ هذي يا أبو سعد!']));
    endTurn('me');
  }
  function endTurn(who) {
    if (who === 'me' && !S.my.length) return handEnd('me');
    if (who === 'op' && !S.op.length) return handEnd('op');
    if (S.passes >= 2) return handEnd('block');
    S.turn = who === 'me' ? 'op' : 'me';
    draw();
    if (S.turn === 'op') setTimeout(aiTurn, 1000);
  }
  function aiTurn() {
    if (S.state !== 'play' || S.turn !== 'op') return;
    let opts2 = S.op.map((t, i) => [t, i, fitsEnds(t)]).filter((x) => x[2].length);
    let drew = 0;
    while (!opts2.length && S.pile.length) { S.op.push(S.pile.pop()); drew++; opts2 = S.op.map((t, i) => [t, i, fitsEnds(t)]).filter((x) => x[2].length); }
    if (!opts2.length) { S.passes++; say('👴 أبو سعد: «ما معي… باص» 😤'); if (S.passes >= 2) S.blocks++; return endTurn('op'); }
    opts2.sort((a, b) => b[0][0] + b[0][1] - (a[0][0] + a[0][1]));
    const [t, i, f] = opts2[0];
    S.op.splice(i, 1); place(t, f[0]); S.passes = 0;
    say(`👴 أبو سعد${drew ? ` (سحب ${ar(drew)})` : ''}: ${pick(['«طق!» 🁫', '«هاه؟ وش بتسوي الحين؟» 😏', '«أيامنا كنا نلعب للفجر»', '«دورك يا شاطر[|ة]»'])}`);
    endTurn('op');
  }
  function handEnd(r) {
    S.state = 'between';
    let pts; let msg;
    if (r === 'me') { pts = sum(S.op); S.me += pts; S.won++; msg = `🎉 [خلصت|خلصتي] أحجارك! +${ar(pts)}`; }
    else if (r === 'op') { pts = sum(S.my); S.ab += pts; msg = `👴 أبو سعد خلّص: «هههه… طاح المجلس!» +${ar(pts)} له`; }
    else {
      const a = sum(S.my); const b = sum(S.op);
      if (a <= b) { pts = b; S.me += pts; S.won++; msg = `🧱 اللعب تسكّر… أحجارك أقل (${ar(a)} مقابل ${ar(b)}) +${ar(pts)}`; } else { pts = a; S.ab += pts; msg = `🧱 اللعب تسكّر… أحجار أبو سعد أقل (${ar(b)}) +${ar(pts)} له`; }
    }
    S.log.push(msg);
    S.hand++;
    draw();
    if (S.hand >= HANDS) return setTimeout(finish, 900);
    setTimeout(() => card(`<h2>🁫 شوط ${ar(S.hand)}</h2><p>${msg}</p><div class="mg-score"><b>${ar(S.me)} – ${ar(S.ab)}</b><small>[أنت|أنتِ] – أبو سعد</small></div>
      <div class="mg-actions"><button class="btn big green" data-mg="next">🁫 الشوط الجاي</button></div>`, r === 'me' ? 'win' : ''), 700);
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play' && S.turn === 'me') {
      const sd = e.target.closest('[data-side]'); if (sd && S.pickEnd != null) return myPlay(S.pickEnd, sd.dataset.side);
      const t = e.target.closest('[data-t]'); if (t) return myPlay(+t.dataset.t);
      if (e.target.closest('[data-draw]') && S.pile.length && !S.canPlay) { S.my.push(S.pile.pop()); say('🂠 [سحبت|سحبتي] حجر'); return draw(); }
      if (e.target.closest('[data-pass]') && !S.pile.length && !S.canPlay) { S.passes++; say('⏭️ باص'); return endTurn('me'); }
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); deal(); }
    if (b.dataset.mg === 'next' && S.state === 'between') { S.state = 'play'; hide(); deal(); }
  });

  function finish() {
    S.state = 'over';
    const win = S.me > S.ab;
    const score = S.me * 3 + S.won * 60 + (win ? 100 : 30);
    S.score = score;
    const st = { won: S.won, blocks: S.blocks };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveOld('domino', score, got.map((x) => x[0]));
    const sayN = win ? pick([['maqult', 'ما قلت لك؟ أبو سعد ما يغلب إلا الضعفاء 😂'], ['qurshain', 'هذا اللعب اللي علمتك إياه… ما راح هدر! 😏']])
      : P.has('grumpy') ? ['jadda', 'لا تزعل… اللعب للونسة مو للزعل 🥹'] : pick([['areef', 'حيلة: [العب|العبي] الأحجار الكبيرة بدري… عشان لو تسكّر اللعب تكون نقاطك أقل'], ['law', 'لو [حفظت|حفظتي] الأرقام اللي نزلت… كان عرفت وش معه.']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${win ? '🏆 غلبت أبو سعد!' : S.me === S.ab ? '🤝 تعادل!' : '👴 أبو سعد غلب… هالمرة'}</h2>
      <ul class="bs-report">${S.log.map((l) => `<li>${l}</li>`).join('')}</ul>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة · ${ar(S.me)} – ${ar(S.ab)}${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مباراة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, win ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
