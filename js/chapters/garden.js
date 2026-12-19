// فصل البيت والعيلة (للبنات): «حديقة البيت» 🌱
// ١) ازرعي ٥ نباتات: كل نبتة تحب مكان (شمس، نص شمس، ظل) 🌞⛅🌥
// ٢) ٥ أيام عناية: كل يوم عندك ٣ حركات (سقي 💧، رش 🧴، قص ✂️). الصبار ما يحب الموية الكثيرة، والنعناع عطشان دايم! بدون وقت.
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHome, perkHtmlHome, saveHome } from './home.js';

const COLS = 4; const ROWS = 3;
const SUN = ['sun', 'half', 'shade']; // حسب الصف
const SUN_IC = { sun: '🌞', half: '⛅', shade: '🌥' };
const SUN_NM = { sun: 'شمس', half: 'نص شمس', shade: 'ظل' };
const DRY = { sun: 1, half: 1, shade: 0 }; // الظل يحفظ الموية
const PLANTS = [
  { k: 'basil', ic: '🌿', name: 'ريحان', likes: ['sun', 'half'], w: [2, 4], harvest: 'ريحان للسلطة 🥗' },
  { k: 'cactus', ic: '🌵', name: 'صبار', likes: ['sun'], w: [0, 2], tip: 'موية قليلة!' },
  { k: 'mint', ic: '🌱', name: 'نعناع', likes: ['half', 'shade'], w: [3, 5], harvest: 'شاي بالنعناع لأمك 🍵', tip: 'عطشان دايم' },
  { k: 'rose', ic: '🌹', name: 'ورد جوري', likes: ['sun', 'half'], w: [2, 4], bugs: 1 },
  { k: 'jasmine', ic: '🤍', name: 'فل', likes: ['half'], w: [2, 4], tip: 'يحب نص الشمس' },
];
const DAYS = [
  { ic: '☀️', name: 'يوم عادي', hot: 0, rain: 0 },
  { ic: '🔥', name: 'حر شديد!', hot: 1, rain: 0, bug: 'rose' },
  { ic: '☀️', name: 'يوم عادي', hot: 0, rain: 0 },
  { ic: '🌧️', name: 'مطر! (كل النباتات انسقت)', hot: 0, rain: 2 },
  { ic: '🔥', name: 'حر… وآخر يوم', hot: 1, rain: 0, bug: 'basil' },
];
const TRAITS = [
  ['greenthumb', '🌿', 'إيدها خضرا', (s) => s.alive === 5 && s.happy >= 4],
  ['gardenplanner', '🗺️', 'تعرف وين تزرع', (s) => s.placedOk === 5],
  ['harvester', '🧺', 'حصدت من حديقتها', (s) => s.harvest >= 2],
  ['overwater', '💦', 'غرّقت الصبار', (s) => s.drowned >= 1],
  ['plantkiller', '🥀', 'النباتات تخاف منها', (s) => s.alive <= 2],
];

export function startGarden(root, opts) {
  const g = 'f';
  const T = (s) => gx(s, g);
  const P = perksHome();
  root.innerHTML = T(`<div class="mg garden">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="gd-d">🌱 الزراعة</span><span>✋ <b id="gd-a">٣</b></span><span>⭐ <b id="gd-s">٠</b></span></div>
    <div class="gd-bed" id="gd-bed"></div>
    <div class="gd-panel" id="gd-panel"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__gdn = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', phase: 'plant', day: -1, acts: 3, sel: null, pos: {}, pl: {}, score: 0, harvest: 0, drowned: 0, log: [] };
    const uses = { brain: 'تشوفين كم موية تحتاج كل نبتة', organized: 'حركة زيادة كل يوم', heart: 'النباتات تتحمل أكثر 🥹', calm: '' };
    card(`<h2>🌱 حديقة البيت</h2>
      <p>عندك حوش صغير ورا البيت… خليه أخضر! 🌿</p>
      <ul class="mk-rules"><li>🌞⛅🌥 كل نبتة تحب مكان: اقري بطاقتها</li><li>💧 كل نبتة تحتاج موية بقدر: لا قليل ولا كثير</li><li>✋ كل يوم ٣ حركات: سقي، رش للحشرات، أو قص للحصاد</li><li>📅 ٥ أيام، والجو يتغير</li><li>⏳ ما فيه وقت… خذي راحتك</li></ul>
      ${perkHtmlHome(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🪴 يلا نزرع</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const plantAt = (i) => PLANTS.find((p) => S.pos[p.k] === i);
  const sunOf = (i) => SUN[Math.floor(i / COLS)];
  const ACTS = () => 3 + (P.has('organized') ? 1 : 0);
  function drawBed() {
    $('#gd-s').textContent = ar(S.score); $('#gd-a').textContent = S.phase === 'care' ? ar(S.acts) : '–';
    let h = '';
    for (let i = 0; i < COLS * ROWS; i++) {
      const p = plantAt(i); const st = p && S.pl[p.k];
      const face = !p ? '' : st && st.dead ? '🥀' : p.ic;
      h += `<button class="gd-c ${sunOf(i)} ${p && S.sel === p.k ? 'sel' : ''}" data-cell="${i}"><small>${SUN_IC[sunOf(i)]}</small>${p ? `<i>${face}</i>${st && !st.dead ? `<span class="gd-w"><b style="width:${st.w * 20}%"></b></span><em>${'💚'.repeat(st.hp)}${st.bug ? '🐛' : ''}</em>` : ''}` : ''}</button>`;
    }
    $('#gd-bed').innerHTML = h;
  }
  const info = (p) => `<b>${p.ic} ${p.name}</b> <small>${p.likes.map((l) => `${SUN_IC[l]} ${SUN_NM[l]}`).join(' / ')}${p.tip ? ` · ${p.tip}` : ''}${P.has('brain') ? ` · 💧 ${ar(p.w[0])}–${ar(p.w[1])}` : ''}</small>`;
  function drawPlant() {
    drawBed();
    const left = PLANTS.filter((p) => S.pos[p.k] == null);
    $('#gd-panel').innerHTML = T(`<p>👆 اختاري نبتة، وبعدين اضغطي مكانها بالحوش</p><div class="gd-seeds">${PLANTS.map((p) => `<button class="gd-seed ${S.sel === p.k ? 'on' : ''} ${S.pos[p.k] != null ? 'used' : ''}" data-pl="${p.k}">${info(p)}</button>`).join('')}</div>
      <div class="mg-actions"><button class="btn big green" data-start="1" ${left.length ? 'disabled' : ''}>🌅 ابدئي أول يوم</button></div>`);
  }
  function tapCell(i) {
    if (S.phase === 'plant') {
      const p = plantAt(i);
      if (p && !S.sel) { delete S.pos[p.k]; S.sel = p.k; return drawPlant(); }
      if (!S.sel) return;
      if (p) delete S.pos[p.k];
      S.pos[S.sel] = i; S.sel = p ? p.k : null;
      return drawPlant();
    }
    if (S.phase === 'care') { const p = plantAt(i); if (p && !S.pl[p.k].dead) { S.sel = p.k; drawCare(); } }
  }
  function startCare() {
    S.phase = 'care';
    S.placedOk = PLANTS.filter((p) => p.likes.includes(sunOf(S.pos[p.k]))).length;
    S.score += S.placedOk * 20;
    for (const p of PLANTS) S.pl[p.k] = { w: 3, hp: 3, dead: false, bug: false };
    nextDay();
  }
  function nextDay() {
    S.day++;
    if (S.day >= DAYS.length) return finish();
    const D = DAYS[S.day];
    S.acts = ACTS(); S.sel = null;
    const notes = [];
    for (const p of PLANTS) {
      const st = S.pl[p.k]; if (st.dead) continue;
      const sun = sunOf(S.pos[p.k]);
      st.w = Math.max(0, Math.min(5, st.w - DRY[sun] - (sun === 'shade' ? 0 : D.hot) + D.rain));
      if (D.bug === p.k) { st.bug = true; notes.push(`🐛 حشرات على ال${p.name}!`); }
    }
    $('#gd-d').textContent = `${D.ic} يوم ${ar(S.day + 1)}/${ar(DAYS.length)}`;
    S.dayNote = `${D.ic} ${D.name}${notes.length ? `<br>${notes.join(' · ')}` : ''}`;
    drawCare();
  }
  function drawCare() {
    drawBed();
    const p = S.sel && PLANTS.find((x) => x.k === S.sel); const st = p && S.pl[p.k];
    $('#gd-panel').innerHTML = T(`<p class="gd-note">${S.dayNote}</p>
      ${p ? `<div class="gd-sel">${info(p)}<div>💧 الموية: ${ar(st.w)}/٥ ${st.w < p.w[0] ? '🥵 عطشانة' : st.w > p.w[1] ? '💦 زايدة!' : '😊 تمام'}</div></div>
        <div class="gd-acts"><button class="btn" data-act2="water" ${S.acts ? '' : 'disabled'}>💧 سقي</button><button class="btn" data-act2="spray" ${S.acts && st.bug ? '' : 'disabled'}>🧴 رش</button><button class="btn" data-act2="cut" ${S.acts && p.harvest && st.hp >= 3 && !st.cut ? '' : 'disabled'}>✂️ قص وحصاد</button></div>` : '<p class="mk-small">👆 اضغطي على نبتة</p>'}
      <div class="mg-actions"><button class="btn big green" data-night="1">🌙 خلص اليوم</button></div>`);
  }
  function act(a) {
    const p = PLANTS.find((x) => x.k === S.sel); if (!p || !S.acts) return; const st = S.pl[p.k];
    if (a === 'water') st.w = Math.min(5, st.w + 2);
    if (a === 'spray') { if (!st.bug) return; st.bug = false; }
    if (a === 'cut') { if (!p.harvest || st.hp < 3 || st.cut) return; st.cut = true; S.harvest++; S.score += 30; S.log.push(p.harvest); }
    S.acts--; drawCare();
  }
  function night() {
    // آخر اليوم: النباتات تتأثر
    const tol = P.has('heart') ? 1 : 0;
    for (const p of PLANTS) {
      const st = S.pl[p.k]; if (st.dead) continue;
      let d = 0;
      if (st.w < p.w[0] - tol || st.w > p.w[1] + tol) d--;
      else d++;
      if (!p.likes.includes(sunOf(S.pos[p.k]))) d--;
      if (st.bug) d--;
      st.hp = Math.max(0, Math.min(3, st.hp + d));
      if (st.hp === 0) { st.dead = true; if (st.w > p.w[1]) S.drowned++; }
    }
    nextDay();
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const c = e.target.closest('[data-cell]'); if (c) return tapCell(+c.dataset.cell);
      const pl = e.target.closest('[data-pl]'); if (pl && S.phase === 'plant') { S.sel = S.sel === pl.dataset.pl ? null : pl.dataset.pl; if (S.pos[S.sel] != null) delete S.pos[S.sel]; return drawPlant(); }
      const st = e.target.closest('[data-start]'); if (st && !st.disabled && S.phase === 'plant') return startCare();
      const a = e.target.closest('[data-act2]'); if (a && !a.disabled && S.phase === 'care') return act(a.dataset.act2);
      if (e.target.closest('[data-night]') && S.phase === 'care') return night();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawPlant(); }
  });

  function finish() {
    S.state = 'over';
    const alive = PLANTS.filter((p) => !S.pl[p.k].dead).length;
    const happy = PLANTS.filter((p) => S.pl[p.k].hp >= 2).length;
    S.score += alive * 50 + PLANTS.reduce((n, p) => n + S.pl[p.k].hp * 15, 0);
    const st = { alive, happy, placedOk: S.placedOk, harvest: S.harvest, drowned: S.drowned };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveHome('garden', S.score, got.map((x) => x[0]));
    const sayN = alive === 5 ? pick([['jadda', 'الله الله… ريحة الفل ذكرتني ببيت أمي 🥹'], ['trend', 'حديقتك صارت خلفية كل صوري 📸🌿']])
      : S.drowned ? ['oloom', 'معلومة: الصبار يعيش أسابيع بدون موية… الموية الزايدة تقتله 🌵'] : pick([['wasfa', 'النعناع يا بنتي اسقيه كل يوم، وحطيه بالظل!'], ['law', 'لو زرعتي الفل بنص الشمس… كان فاح لين الشارع.']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${alive === 5 ? '🌸 حديقة تجنن!' : alive >= 3 ? '🌿 الحديقة حلوة' : '🥀 الحديقة تعبانة…'}</h2>
      <div class="gd-final">${PLANTS.map((p) => `<span>${S.pl[p.k].dead ? '🥀' : p.ic} ${p.name}</span>`).join('')}</div>
      <ul class="bs-report"><li>🪴 بمكانها الصح: ${ar(S.placedOk)}/٥</li><li>🌿 عايشة: ${ar(alive)}/٥</li>${S.log.map((h) => `<li>🧺 ${h}</li>`).join('')}</ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 موسم ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, alive >= 4 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
