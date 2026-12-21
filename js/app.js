// صانع الشخصية: الشاشات من البداية لين ما تجهز الشخصية بماضيها.
import { STAGES, stageOf, TRAITS, HABITS, BACKGROUNDS, REGIONS, NARRATORS, unlockCities } from './data.js';
import { avatar, defaultLook, SKINS, HAIRS, SCARVES, DRESSES, SCARF_NAMES, HEADS, BASE, PREMIUM, ACCS } from './avatar.js';
import { owns, ownedScenarios, item as storeItem, buy, gemsNow } from './store.js';
import { storeScreen } from './storeui.js';
import { startBath, loadChild } from './chapters/bath.js';
import { startGrocery } from './chapters/grocery.js';
import { startFootball } from './chapters/football.js';
import { startBike } from './chapters/bike.js';
import { startBus } from './chapters/bus.js';
import { startMarket } from './chapters/market.js';
import { startRope } from './chapters/rope.js';
import { startKitchen } from './chapters/kitchen.js';
import { startBoss } from './chapters/boss.js';
import { startQuiz } from './chapters/quiz.js';
import { startRadio } from './chapters/radio.js';
import { startScience } from './chapters/science.js';
import { startPlanner } from './chapters/planner.js';
import { startFinals } from './chapters/finals.js';
import { startCanteen } from './chapters/canteen.js';
import { startMonitor } from './chapters/monitor.js';
import { startSadu } from './chapters/sadu.js';
import { startLibrary } from './chapters/library.js';
import { loadSchool } from './chapters/school.js';
import { loadHS, TRACKS } from './chapters/hs.js';
import { startWeek } from './chapters/week.js';
import { startTracks } from './chapters/tracks.js';
import { startDrive } from './chapters/drive.js';
import { startCamp } from './chapters/camp.js';
import { startShop } from './chapters/shop.js';
import { startAdmit } from './chapters/admit.js';
import { loadUni, myMajor } from './chapters/uni.js';
import { startReg } from './chapters/reg.js';
import { startGroup } from './chapters/group.js';
import { startOnline } from './chapters/online.js';
import { startCook } from './chapters/cook.js';
import { startEvent } from './chapters/event.js';
import { startDefense } from './chapters/defense.js';
import { loadJob, myJob } from './chapters/job.js';
import { startInterview } from './chapters/interview.js';
import { startInbox } from './chapters/inbox.js';
import { startSheet } from './chapters/sheet.js';
import { startCommute } from './chapters/commute.js';
import { startParty } from './chapters/party.js';
import { startReview } from './chapters/review.js';
import { loadHome } from './chapters/home.js';
import { startShopping } from './chapters/shopping.js';
import { startFurnish } from './chapters/furnish.js';
import { startGathering } from './chapters/gathering.js';
import { startFix } from './chapters/fix.js';
import { startGarden } from './chapters/garden.js';
import { startEid } from './chapters/eid.js';
import { loadOld } from './chapters/old.js';
import { startMemories } from './chapters/memories.js';
import { startStories } from './chapters/stories.js';
import { startMeds } from './chapters/meds.js';
import { startDomino } from './chapters/domino.js';
import { startAlbum } from './chapters/album.js';
import { startLegacy } from './chapters/legacy.js';
import { ITEMS } from './store.js';
const ITEMS_N = ITEMS.length;
if (owns('pk_cities')) unlockCities();
import { analyse } from './analysis.js';
import { writePast, pastLimits } from './past.js';
import { gx, ar, SAR, pick, esc, gname } from './text.js';
import { verdictHTML } from './verdict.js';
import { HELP } from './help.js';
import { createLifeUI, loadLife, album, gems } from './life/ui.js';
import { GEN_TAG, genOf } from './life/roasts.js';
import { albumScreen } from './album.js';
import { tasksScreen } from './tasksui.js';
import { today, swapTask, track, setTaskCtx, GAMES, taskById } from './tasks.js';
import { applyScenario } from './life/scenarios.js';
import { archive } from './life/ui.js';
import { DREAMS } from './life/dreams.js';
import { ENDINGS } from './life/endings.js';
import { initSfx, sfxOn, setSfx } from './sfx.js';
import { ensureL, journeyL, loadL, saveL, newJourneyLife, statTraits, meters, ageTo } from './lifelink.js';
import { newYear, heirOf, netWorth as netW, tpFor } from './life/engine.js';
import { ORDER, CH, unlocked, current, isDone, doneCount, hasProgress, played, bossOpen, BOSS_NEED, winsOf, markWin, wonN, BOSS_ACTS, skipsOf, markSkip, YEARS, needsYears, yearsPick, pickYears, seeYears, resetJourney } from './journey.js';

const KEY = 'lkm.v1';
const STEPS = ['name', 'look', 'traits', 'analysis', 'place', 'ready'];
const STEP_TITLES = {
  name: 'مين انت؟', age: 'كم عمرك؟', look: 'شكلك', traits: 'طبعك',
  analysis: 'تحليل شخصيتك', place: 'من وين؟', past: 'ماضيك', ready: 'حياتك جاهزة',
};
const NAMES = {
  m: ['فهد', 'سلطان', 'نايف', 'عبدالرحمن', 'مشعل', 'راكان', 'يزيد', 'حمد', 'سعد', 'ريان'],
  f: ['نورة', 'سارة', 'هيا', 'الجوهرة', 'لمى', 'دانة', 'ريما', 'منيرة', 'جود', 'وعد'],
};
const PAST_QUOTES = [
  ['maqult', 'هالماضي فيه أشياء بترجع لك يوم… ما قلت لك؟'],
  ['law', 'لو [كنت|كنتي] سمعت كلامي من زمان… بس يلا، الجاي أحسن.'],
  ['oloom', 'أنا أعرف عن ماضيك أشياء ما [تعرفها|تعرفينها] [انت|انتي]!'],
  ['jadda', 'كان زمان الماضي يتكتب بالقلم، والحين بضغطة زر!'],
  ['areef', 'ماضيك؟ لو [استشرتني|استشرتيني] كان الحين عندك عمارة.'],
];

const app = document.getElementById('app');
let S = fresh();
let saved = load();
const lifeUI = createLifeUI({
  app, goHome: () => go('home'),
  onNewLife: () => { resetJourney(); S = fresh(); go('name'); },
  onPhaseGo: (c) => { if (c) { seeYears(c); localStorage.setItem(CHAP_KEY, c); const w = track('phase', journeyL(), { to: c }); if (w.length) S.pops = w; } go('home'); window.scrollTo(0, 0); },
  phaseEndLines: (L) => statTraits(L, L.phase.to).map((x) => gx(x, L.p.gender)),
  onHeir: (L) => heirJourney(L),
  // قبل الزعيم: تكبر لين قبل عمر الفصل الجاي بسنة. بعد الزعيم: «مرّت السنين» من الرئيسية
  ageCap: () => {
    const c = current();
    if (needsYears(c)) return { age: CH[c].age - 1, next: CH[c].age, done: true };
    const nx = ORDER[ORDER.indexOf(c) + 1];
    return nx ? { age: CH[nx].age - 1, next: CH[nx].age, done: false } : null;
  },
});

// تكمل الرحلة بأحد عيالك: يبدأ من طفولته، وياخذ نصيب من الورث
function heirJourney(L) {
  const h = heirOf(L); if (!h) return go('home');
  const share = Math.max(0, Math.round(netW(L) * 0.4 / 100) * 100);
  const pool = TRAITS.map((x) => x.key).filter((k) => !L.p.traits.includes(k)).sort(() => Math.random() - 0.5);
  const traits = [L.p.traits[Math.floor(Math.random() * L.p.traits.length)], ...pool.slice(0, 2)];
  const habits = HABITS.filter((x) => !x.minAge || 8 >= x.minAge);
  const net = netW(L);
  const profile = { name: h.name, gender: h.gender, age: 8, look: { ...h.look, gender: h.gender, age: 8 }, traits, habit: pick(habits).key,
    background: net > 800000 ? 'rich' : net > 150000 ? 'mid' : 'poor', region: L.p.region, city: L.p.city, fam: L.fam || L.lid };
  const gen = (L.gen || 1) + 1; const parent = { name: L.p.name, gender: L.p.gender };
  resetJourney();
  saved = { v: 1, profile, past: { cash: 0 }, savedAt: Date.now() };
  localStorage.setItem(KEY, JSON.stringify(saved));
  const nl = newJourneyLife(profile, 8, { gen, parent, fam: profile.fam });
  nl.inheritPending = share;
  nl.lastLine = `${parent.gender === 'f' ? 'أمك' : 'أبوك'} ${parent.name} ${parent.gender === 'f' ? 'تركت' : 'ترك'} لك ${SAR(share)} تنتظرك لين تكبر.`;
  saveL(nl);
  localStorage.setItem(CHAP_KEY, 'child');
  S = fresh(); go('home'); window.scrollTo(0, 0);
}

function fresh() {
  return { screen: 'home', p: { name: '', gender: '', age: 8, look: null, traits: [], habit: '', background: '', region: '', city: '' }, past: null, quote: null, analysing: false, opts: {} };
}
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
function save() {
  const { p, past } = S;
  saved = { v: 1, profile: { ...p, look: look(), stage: stageOf(p.age).key, cash: past.cash }, past, savedAt: Date.now() };
  localStorage.setItem(KEY, JSON.stringify(saved));
}

const t = (s) => gx(s, S.p.gender || 'm');
const look = () => ({ ...(S.p.look || defaultLook(S.p.gender || 'm', S.p.age)), gender: S.p.gender || 'm', age: S.p.age });
const place = () => REGIONS.find((r) => r.key === S.p.region)?.places.find((c) => c.name === S.p.city);

// جنس وعمر الشخصية الحالية (للمهام)
function who() {
  if (saved?.profile?.gender) return [saved.profile.gender, null];
  const life = loadLife();
  if (life) return [life.p.gender, life.ending ? null : life.age];
  const a = archive();
  return [a[a.length - 1]?.gender || saved?.profile?.gender || S.p.gender || 'm', null];
}

// بعد كل لعبة: نشوف وش تغير في حفظ الفصول، ونرسله للمهام اليومية
const CH_KEYS = { child: 'lkm.ch1.v1', school: 'lkm.ch2.v1', hs: 'lkm.ch3.v1', uni: 'lkm.ch4.v1', job: 'lkm.ch5.v1', home: 'lkm.ch6.v1', old: 'lkm.ch7.v1' };
const DONE_F = { child: 'childDone', school: 'schoolDone', hs: 'hsDone', uni: 'uniDone', job: 'jobDone', home: 'homeDone', old: 'oldDone' };
const snapCh = () => Object.fromEntries(Object.entries(CH_KEYS).map(([c, k]) => { try { return [c, JSON.parse(localStorage.getItem(k)) || {}]; } catch { return [c, {}]; } }));
function trackGames(before) {
  const after = snapCh(); const won = [];
  for (const c of Object.keys(CH_KEYS)) {
    const a = after[c]; const b = before[c];
    const done = !!a[DONE_F[c]] && !b[DONE_F[c]];
    const items = Object.entries(a).filter(([k, v]) => v && typeof v === 'object' && (v.plays || 0) > (b[k]?.plays || 0)).map(([k, v]) => [k, v.best || 0, b[k]?.best || 0]);
    if (c === 'child' && (a.plays || 0) > (b.plays || 0)) items.push(['_bath', a.best || 0, b.best || 0]);
    for (const [key, nb, ob] of items) won.push(...track('game', journeyL(), { key, id: key, chap: c, record: ob > 0 && nb > ob, done: done && ['boss', 'finals', 'admit', 'defense', 'review', 'eid', 'legacy'].includes(key) }));
  }
  if (won.length) S.pops = won;
}

function school(screen, fn) {
  const life = loadLife();
  const before = snapCh();
  const pr = saved?.profile || life?.p || {};
  const g = pr.gender || who()[0] || 'm';
  S.screen = screen;
  app.innerHTML = '<div class="mg-root"></div>';
  const age = CH[chap()]?.age ?? pr.look?.age;
  const lk = pr.look ? { ...pr.look, gender: g, age, beard: g === 'm' && age >= 20 ? (pr.look.beard || 1) : g === 'm' && age < 18 ? 0 : pr.look.beard } : pr.look;
  LEFT_LINE = {}; S.hpG = g;
  const root = app.firstChild;
  const mo = new MutationObserver(() => { addNext(root, screen); addHelp(root, screen, g); });
  const onExit = () => {
    mo.disconnect(); trackGames(before);
    const nx = S.goNext; S.goNext = null;
    if (nx && actions[nx]) { actions[nx](); window.scrollTo(0, 0); } else go('home');
  };
  const run = () => { mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); fn(root, { gender: g, name: pr.name, look: lk, onExit }); };
  // ألعاب تبدأ على طول بدون شاشة بداية: نسوي لها شاشة فيها «ابدأ» و«شرح اللعبة»
  if (NO_INTRO[screen]) {
    root.innerHTML = `<div class="mg"><div class="mg-over show"><div class="mg-card">
      <h2>${NO_INTRO[screen]}</h2><p>${gx(HELP[screen].goal, g)}</p>
      <div class="mg-actions"><button class="btn big green" data-pre="go">▶️ ${gx('[ابدأ|ابدئي] اللعبة', g)}</button><button class="btn big blue mg-help" data-hp="open">📘 شرح اللعبة</button><button class="btn pill" data-pre="exit">رجوع</button></div>
    </div></div></div>`;
    root.addEventListener('click', function pre(e) {
      const b = e.target.closest('[data-pre]'); if (!b) return;
      root.removeEventListener('click', pre);
      if (b.dataset.pre === 'exit') return go('home');
      root.innerHTML = ''; run();
    });
    return;
  }
  run();
}
const NO_INTRO = { bath: '🛁 موعد الحمام' };

// ---------- «📘 شرح اللعبة»: زر جنب زر البداية في شاشة بداية كل لعبة ----------
function addHelp(root, cur, g) {
  if (!HELP[cur]) return;
  const card = root.querySelector('.mg-over.show .mg-card');
  if (!card || card.querySelector('[data-hp]') || card.querySelector('[data-mg=again]')) return;
  const btn = `<button class="btn big blue mg-help" data-hp="open">📘 شرح اللعبة</button>`;
  const back = [...card.querySelectorAll('.mg-actions [data-mg=exit]')].find((b) => b.textContent.trim() === 'رجوع');
  // مشوار البقالة: شاشة القائمة ما فيها «رجوع»، فنحط الزر بعد «حفظتها»
  if (!back) { const go = cur === 'groc' && card.querySelector('.mg-actions [data-mg=go]'); if (go) go.insertAdjacentHTML('afterend', btn); return; }
  back.insertAdjacentHTML('beforebegin', btn);
}
function helpHTML(cur, g) {
  const H = HELP[cur]; const t = (x) => gx(x, g);
  // ⏱️ علامة جنب السطر اللي فيه وقت، تضغطها وتطلع التفاصيل
  const tm = (at) => (H.time && H.time.at === at ? ` <button class="hp-tm" data-hp="time">${H.time.chip === 'بدون وقت' ? '⏳' : '⏱️'} ${t(H.time.chip || H.time.rows[0][1])}</button>` : '');
  const tbox = (at) => (H.time && H.time.at === at ? `<div class="hp-tbox" hidden><b>${t(H.time.title)}</b><table>${H.time.rows.map(([a, b]) => `<tr><td>${t(a)}</td><td>${t(b)}</td></tr>`).join('')}</table>${H.time.note ? `<small>${t(H.time.note)}</small>` : ''}</div>` : '');
  return `<div class="hp-over"><div class="hp-card">
    <h2>📘 شرح اللعبة</h2>
    <section><h3>🎯 وش المطلوب؟</h3><p>${t(H.goal)}${tm('goal')}</p>${tbox('goal')}</section>
    <section><h3>🎮 كيف [تلعب|تلعبين]؟</h3><ul>${H.how.map((x, i) => `<li>${t(x)}${tm(i)}${tbox(i)}</li>`).join('')}</ul></section>
    <section><h3>⚠️ العقبات وكيف [تتجاوزها|تتجاوزينها]</h3><ul class="hp-traps">${H.traps.map(([a, b]) => `<li><b>${t(a)}</b><span>✅ ${t(b)}</span></li>`).join('')}</ul></section>
    <section class="hp-win"><h3>🏆 كيف [تفوز|تفوزين]؟</h3><p>${t(H.win)}</p></section>
    <button class="btn big green" data-hp="close">👍 فهمت</button>
  </div></div>`.replace(/<h3>([^<]*)<\/h3>/g, (m, x) => `<h3>${t(x)}</h3>`);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-hp]');
  if (!b) return;
  e.stopPropagation(); e.preventDefault();
  const root = b.closest('.mg-root') || document.querySelector('.mg-root');
  if (b.dataset.hp === 'close') { root?.querySelector('.hp-over')?.remove(); return; }
  if (b.dataset.hp === 'time') { const x = root?.querySelector('.hp-tbox'); if (x) x.hidden = !x.hidden; return; }
  if (!root || root.querySelector('.hp-over')) return;
  root.insertAdjacentHTML('beforeend', helpHTML(S.screen, S.hpG || who()[0] || 'm'));
}, true);

// ---------- «التالي»: بعد نتيجة اللعبة، زر ينقلك دايركت للعبة اللي بعدها في الفصل ----------
function chapOf(act) { return ORDER.find((c) => chapBtns(c).includes(`data-act="${act}"`)) || chap(); }
function nextGame(cur) {
  const c = chapOf(cur);
  const box = document.createElement('div'); box.innerHTML = chapBtns(c);
  const list = [...box.querySelectorAll('[data-act]')].filter((b) => actions[b.dataset.act] && b.dataset.act !== 'bosslock');
  const i = list.findIndex((b) => b.dataset.act === cur);
  if (i < 0) return null;
  for (const b of list.slice(i + 1)) {
    if (b.classList.contains('boss') && !bossOpen(c)) continue;
    const t = (b.querySelector('span')?.textContent || '').trim();
    const ic = t.split(/\s/)[0]; const name = t.includes(':') ? t.split(':').pop().trim() : t;
    return { act: b.dataset.act, label: `${ic} ${name}`, boss: b.classList.contains('boss') };
  }
  return null;
}
// لازم تعدي المرحلة عشان تروح للي بعدها. خسرت مرتين ورا بعض؟ يطلع لك خيار تسحب عليها
const FAIL_KEY = 'lkm.fails.v1';
// زر التخطي بعد خسارتين: جملة تتغير وما تتكرر
const SKIP_LINES = [
  '🙈 هذا مو يومك… [روح|روحي] للي بعدها',
  '🍩 نأجلها مثل الريجيم… من بكرة',
  '🤫 نعديها بالمرّة ونرجع لها بعدين',
  '😌 [طنّشها|طنّشيها] الحين… وكرامتك محفوظة',
  '😏 خلها تزعل شوي… الجاي أحلى',
  '🏳️ مو كل معركة نخوضها… يلا الجاي',
  '⏭️ [فكّنا|فكّينا] منها، نشوف اللي بعدها',
  '🧳 [شيل|شيلي] شنطتك ونكمل المشوار',
  '😮‍💨 خلاص، نعطيها استراحة ونكمل',
  '🤝 بيني وبينك… محد بيدري، [كمّل|كمّلي]',
];
const loadFails = () => { try { return JSON.parse(localStorage.getItem(FAIL_KEY)) || {}; } catch { return {}; } };
function addNext(root, cur) {
  const over = root.querySelector('.mg-over.show');
  const card = over?.querySelector('.mg-card');
  if (!card || card.dataset.nx) return;
  const again = over.querySelector('[data-mg=again]');
  if (!again) return;
  card.dataset.nx = '1';
  const g = who()[0] || 'm';
  const F = loadFails();
  const lost = card.classList.contains('lose');
  if (lost) F[cur] = (F[cur] || 0) + 1; else { delete F[cur]; markWin(chapOf(cur), cur); }
  localStorage.setItem(FAIL_KEY, JSON.stringify(F));
  card.insertAdjacentHTML('afterbegin', verdictHTML(cur, lost, g, card.textContent));
  const n = nextGame(cur);
  if (!n) return;
  if (!lost) {
    again.insertAdjacentHTML('beforebegin', `<button class="btn big green mg-next" data-mg="nextg" data-v="${n.act}">${n.boss ? '👑 الزعيم' : '⏭️ التالي'}: ${n.label}</button>`);
    again.classList.remove('big', 'green'); again.classList.add('pill');
    return;
  }
  if (F[cur] < 2) {
    again.closest('.mg-actions')?.insertAdjacentHTML('beforebegin', `<p class="mg-need">${gx('🔒 لازم [تعدي|تعدين] هالمرحلة عشان [تروح|تروحين] للي بعدها… [جرّب|جرّبي] مرة ثانية 💪', g)}</p>`);
    return;
  }
  again.insertAdjacentHTML('afterend', `<button class="btn pill mg-skip" data-mg="nextg" data-v="${n.act}">${gx(pick(SKIP_LINES), g)}<small>${n.label}</small></button>`);
}
// نضغط زر الخروج حق اللعبة نفسها عشان توقف كل شي عندها، وبعدين onExit يفتح اللي بعدها
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-mg=nextg]');
  if (!b) return;
  e.stopPropagation(); e.preventDefault();
  S.goNext = b.dataset.v;
  if (b.classList.contains('mg-skip') && S.screen) markSkip(chapOf(S.screen), S.screen);
  const root = b.closest('.mg-root');
  const ex = root?.querySelector('.mg-over.show [data-mg=exit]') || root?.querySelector('.mg-x[data-mg=exit], [data-mg=exit]');
  if (ex) ex.click(); else { S.goNext = null; actions[b.dataset.v]?.(); }
}, true);

function go(screen) {
  S.screen = screen;
  render();
  window.scrollTo(0, 0);
}

// ---------- الشاشات ----------

const CHAP_KEY = 'lkm.chap';
const chap = () => {
  const c = localStorage.getItem(CHAP_KEY);
  // خلّصت زعيم الفصل؟ ننقلك للفصل الجاي و«مرّت السنين»
  if (!c || (isDone(c) && current() !== c && needsYears(current()))) return current();
  return c;
};
function schoolBtns() {
  const sc = loadSchool();
  const g = who()[0];
  const best = (k, def) => (sc[k]?.best ? `أحسن نتيجة ${ar(sc[k].best)}` : gx(def, g));
  return `
    <p class="mk-small">${gx(loadChild().childDone ? '🧸 صفات طفولتك تعطيك مزايا في المدرسة!' : '🧸 [خلّص|خلّصي] ألعاب الطفولة عشان تجيك مزايا في المدرسة.', g)}</p>
    <button class="btn big try-ch quiz" data-act="quiz"><span>📝 فصل المدرسة: الاختبار المفاجئ</span><small>جديدة · ${best('quiz', 'عيونك على ورقتك… والمعلم يشوف!')}</small></button>
    <button class="btn big try-ch radio" data-act="radio"><span>🎤 فصل المدرسة: الإذاعة المدرسية</span><small>جديدة · ${best('radio', '[اقرأ|اقرئي] قدام المدرسة كلها بدون تلعثم!')}</small></button>
    <button class="btn big try-ch sci" data-act="sci"><span>🔬 فصل المدرسة: مشروع العلوم</span><small>جديدة · ${best('sci', '[وصّل|وصّلي] الدائرة قبل يوصل الحكّام!')}</small></button>
    <button class="btn big try-ch plan" data-act="plan"><span>🌙 فصل المدرسة: ليلة الواجبات</span><small>جديدة · ${best('plan', '[رتب|رتبي] وقتك بين الواجب واللعب!')}</small></button>
    ${g === 'f' ? `<button class="btn big try-ch sadu" data-act="sadu"><span>🧶 فصل المدرسة: نقشة السدو</span><small>للبنات · ${best('sadu', 'احفظي النقشة وارسميها من ذاكرتك!')}</small></button>
    <button class="btn big try-ch lib" data-act="lib"><span>📚 فصل المدرسة: أمينة المكتبة</span><small>للبنات · ${best('lib', 'رتبي الكتب وهدّي الطاولات!')}</small></button>` : `<button class="btn big try-ch cant" data-act="cant"><span>🥪 فصل المدرسة: طابور المقصف</span><small>للأولاد · ${best('cant', 'الفسحة قصيرة والطابور طويل!')}</small></button>
    <button class="btn big try-ch mon" data-act="mon"><span>📋 فصل المدرسة: عريف الفصل</span><small>للأولاد · ${best('mon', 'هدّ الفصل قبل يجي المدير!')}</small></button>`}
    <button class="btn big try-ch boss" data-act="finals"><span>🏆 زعيم الفصل: الاختبارات النهائية</span><small>${sc.schoolDone ? `خلّصت المتوسطة · أعلى نسبة ${ar(sc.finals?.best || 0)}٪` : gx('٣ أوراق، مراقب، وبرشامة تغريك…', g)}</small></button>`;
}

const MAJOR_NAMES = { med: '🩺 الطب', pharm: '💊 الصيدلة', eng: '🏗️ الهندسة', cs: '💻 علوم الحاسب', acc: '📊 المحاسبة', biz: '💼 إدارة الأعمال', lang: '🌐 اللغات', media: '🎙️ الإعلام', tech: '🔧 الكلية التقنية' };
function hsBtns() {
  const hs = loadHS();
  const g = who()[0];
  const best = (k, def) => (hs[k]?.best ? `أحسن نتيجة ${ar(hs[k].best)}` : gx(def, g));
  return `
    <p class="mk-small">${gx(loadSchool().schoolDone ? '📚 صفات المتوسطة تعطيك مزايا (وعيوب 😅) في الثانوي!' : '📚 [خلّص|خلّصي] ألعاب المتوسطة عشان تجيك مزايا في الثانوي.', g)}</p>
    <button class="btn big try-ch hs1" data-act="week"><span>📅 فصل الثانوي: أسبوع في الثانوي</span><small>جديدة · ${best('week', '[وازن|وازني] الدراسة والشلة والبيت والطاقة!')}</small></button>
    <button class="btn big try-ch hs2" data-act="trk"><span>🧭 فصل الثانوي: يوم المسارات</span><small>جديدة · ${hs.track ? `مسارك: ${TRACKS[hs.track].icon} ${TRACKS[hs.track].name}` : gx('ألعاب سريعة تكشف وش يناسبك!', g)}</small></button>
    <button class="btn big try-ch hs3" data-act="drv"><span>🚗 فصل الثانوي: تعليم السواقة</span><small>جديدة · ${best('drive', 'أبوك جنبك… وصبره له حدود!')}</small></button>
    ${g === 'f' ? `<button class="btn big try-ch hs4" data-act="shop"><span>🕯️ فصل الثانوي: مشروعي الصغير</span><small>للبنات · ${best('shop', 'ردّي على الرسايل وسلّمي الطلبات بوقتها!')}</small></button>` : `<button class="btn big try-ch hs4" data-act="camp"><span>🏕️ فصل الثانوي: طلعة البر</span><small>للأولاد · ${best('camp', 'خيمة، نار، وشاهي للكبار أول!')}</small></button>`}
    <button class="btn big try-ch boss" data-act="admit"><span>🎓 زعيم الفصل: القدرات وليلة القبول</span><small>${hs.hsDone ? `انقبلت في ${MAJOR_NAMES[hs.major] || ''} · أعلى موزونة ${ar(hs.admit?.best || 0)}٪` : gx('اختبار القدرات… وبعدين رسالة القبول!', g)}</small></button>`;
}

function oldBtns() {
  const o = loadOld();
  const h = loadHome();
  const g = who()[0];
  const best = (k, def) => (o[k]?.best ? `أحسن نتيجة ${ar(o[k].best)}` : gx(def, g));
  return `
    <p class="mk-small">${gx(h.homeDone ? '👴 صفات البيت تعطيك مزايا في الشيخوخة!' : '👴 [خلّص|خلّصي] العيد في بيتك عشان تجمع مزايا من البيت', g)}${o.title ? ` · لقبك: ${o.title}` : ''}</p>
    <button class="btn big try-ch u1" data-act="memo"><span>🧠 فصل الشيخوخة: صندوق الذكريات</span><small>جديدة · ${best('memories', '[لاقِ|لاقي] الأزواج… وكل زوج ذكرى 🥹')}</small></button>
    <button class="btn big try-ch u2" data-act="stor"><span>📖 فصل الشيخوخة: قصص زمان</span><small>جديدة · ${best('stories', '[احكِ|احكي] للأحفاد… بدون ما ينامون 😴')}</small></button>
    <button class="btn big try-ch u3" data-act="meds"><span>💊 فصل الشيخوخة: علبة الدواء</span><small>جديدة · ${best('meds', '[اقرأ|اقرئي] الوصفة و[رتّب|رتّبي] المواعيد')}</small></button>
    ${g === 'f' ? `<button class="btn big try-ch u4" data-act="albm"><span>📷 فصل الشيخوخة: ألبوم العيلة</span><small>للبنات · ${best('album', 'رتبي الصور من الأقدم للأحدث 🔍')}</small></button>` : `<button class="btn big try-ch u4" data-act="domi"><span>🁫 فصل الشيخوخة: دومينو المجلس</span><small>للأولاد · ${best('domino', 'أبو سعد يتحداك… ٣ أشواط!')}</small></button>`}
    <button class="btn big try-ch boss" data-act="lgcy"><span>👨‍👩‍👧‍👦 زعيم الفصل: لمّة الأجيال</span><small>${o.oldDone ? `لقبك: ${o.title || ''}` : gx('أسئلة الأحفاد، الوصية، وشهادة العمر 📜', g)}</small></button>`.replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, f) => (g === 'f' ? f : m));
}

function homeBtns() {
  const h = loadHome();
  const j = loadJob();
  const g = who()[0];
  const best = (k, def) => (h[k]?.best ? `أحسن نتيجة ${ar(h[k].best)}` : gx(def, g));
  return `
    <p class="mk-small">${gx(j.jobDone ? '🏠 صفات الوظيفة تعطيك مزايا في البيت!' : '🏠 [خلّص|خلّصي] التقييم السنوي عشان تجمع مزايا من الوظيفة', g)}${h.title ? ` · لقبك: ${h.title}` : ''}</p>
    <button class="btn big try-ch u1" data-act="shpg"><span>🛒 فصل البيت: مقاضي الشهر</span><small>جديدة · ${best('shopping', '[قارن|قارني] الأحجام… ولا [تشتري|تشترين] اللي يخرب!')}</small></button>
    <button class="btn big try-ch u2" data-act="furn"><span>🛋️ فصل البيت: تأثيث البيت</span><small>جديدة · ${best('furnish', '[رتّب|رتّبي] العفش… والممر من الباب!')}</small></button>
    <button class="btn big try-ch u3" data-act="gath"><span>👨‍👩‍👧‍👦 فصل البيت: جمعة العيلة</span><small>جديدة · ${best('gathering', 'الكراسي، القهوة بالترتيب، والأسئلة المحرجة 🙊')}</small></button>
    ${g === 'f' ? `<button class="btn big try-ch u4" data-act="gard"><span>🌱 فصل البيت: حديقة البيت</span><small>للبنات · ${best('garden', 'كل نبتة تحب مكان… والصبار ما يحب الموية!')}</small></button>` : `<button class="btn big try-ch u4" data-act="fixh"><span>🔧 فصل البيت: صيانة البيت</span><small>للأولاد · ${best('fix', 'الحنفية، الكهرباء، المكيف… والسلامة أول!')}</small></button>`}
    <button class="btn big try-ch boss" data-act="eid"><span>🌙 زعيم الفصل: العيد في بيتك</span><small>${h.homeDone ? `لقبك: ${h.title || ''}` : gx('العيديات، الضيافة، وصورة العيلة 📸', g)}</small></button>`.replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, f) => (g === 'f' ? f : m));
}

function jobBtns() {
  const j = loadJob();
  const u = loadUni();
  const g = who()[0];
  const best = (k, def) => (j[k]?.best ? `أحسن نتيجة ${ar(j[k].best)}` : gx(def, g));
  const J = myJob();
  return `
    <p class="mk-small">${gx(u.uniDone ? `💼 وظيفتك: ${J.icon} ${J.title} في ${J.place}. صفات الجامعة تعطيك مزايا!` : '💼 [خلّص|خلّصي] مناقشة التخرج عشان تعرف وظيفتك (الحين حسب تخصصك 😉)', g)}${j.interview?.salary ? ` · 💸 ${ar(j.interview.salary)} ريال` : ''}</p>
    <button class="btn big try-ch u1" data-act="intv"><span>🤝 فصل الوظيفة: المقابلة الشخصية</span><small>جديدة · ${best('interview', '[اقرأ|اقرئي] شخصية اللي قدامك… و[فاوض|فاوضي] على الراتب!')}</small></button>
    <button class="btn big try-ch u2" data-act="ibx"><span>📧 فصل الوظيفة: صندوق الإيميل</span><small>جديدة · ${best('inbox', 'رد، أجّل، أرشف… وانتبه للاحتيال 🎣')}</small></button>
    <button class="btn big try-ch u3" data-act="sht"><span>📊 فصل الوظيفة: تقرير المدير</span><small>جديدة · ${best('sheet', '[لاقِ|لاقي] الأرقام الغلط قبل يعرضه المدير!')}</small></button>
    ${g === 'f' ? `<button class="btn big try-ch u4" data-act="pty"><span>🎂 فصل الوظيفة: حفلة توديع زميلة</span><small>للبنات · ${best('party', 'اجمعي المساهمات بدون إحراج… وانتبهي للحساسية!')}</small></button>` : `<button class="btn big try-ch u4" data-act="cmt"><span>🚗 فصل الوظيفة: زحمة الدوام</span><small>للأولاد · ${best('commute', 'الدوام ٨:٠٠… [اختر|اختاري] طريقك صح!')}</small></button>`}
    <button class="btn big try-ch boss" data-act="rvw"><span>🏆 زعيم الفصل: التقييم السنوي وأول راتب</span><small>${j.jobDone ? `[خلّصت|خلّصتي] السنة الأولى · ${'⭐'.repeat(j.review?.rating || 0)}` : gx('[قدّم|قدّمي] إنجازاتك… و[وزّع|وزّعي] أول راتب!', g)}</small></button>`.replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, f) => (g === 'f' ? f : m));
}

function uniBtns() {
  const u = loadUni();
  const g = who()[0];
  const best = (k, def) => (u[k]?.best ? `أحسن نتيجة ${ar(u[k].best)}` : gx(def, g));
  const hs = loadHS();
  const mj = myMajor();
  const gpaTxt = (v) => v.toFixed(2).replace('.', '٫').replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  return `
    <p class="mk-small">${gx(hs.hsDone ? `🎓 تخصصك: ${mj.icon} ${mj.name}. صفات الثانوي تعطيك مزايا في الجامعة!` : '🎓 [خلّص|خلّصي] ليلة القبول عشان تعرف تخصصك (الحين بتدرس إدارة أعمال 😅)', g)}</p>
    <button class="btn big try-ch u1" data-act="reg"><span>🗓️ فصل الجامعة: التسجيل الساعة ١٢</span><small>جديدة · ${best('reg', 'المقاعد تخلص بالثواني… [سجّل|سجّلي]!')}</small></button>
    <button class="btn big try-ch u2" data-act="grp"><span>👥 فصل الجامعة: المشروع الجماعي</span><small>جديدة · ${best('group', 'واحد يختفي، وواحد يقول «بكرة»…')}</small></button>
    <button class="btn big try-ch u3" data-act="onl"><span>💻 فصل الجامعة: محاضرة أونلاين</span><small>جديدة · ${best('online', '[سكّر|سكّري] المايك قبل تتكلم أمك!')}</small></button>
    ${g === 'f' ? `<button class="btn big try-ch u4" data-act="evt"><span>🎪 فصل الجامعة: فعالية النادي</span><small>للبنات · ${best('event', 'خططي القاعة وحلّي المشاكل!')}</small></button>` : `<button class="btn big try-ch u4" data-act="cook"><span>🍳 فصل الجامعة: طبخة السكن</span><small>للأولاد · ${best('cook', 'أمك تملي الطبخة مرة وحدة… ركّز!')}</small></button>`}
    <button class="btn big try-ch boss" data-act="def"><span>🎓 زعيم الفصل: مناقشة التخرج</span><small>${u.uniDone ? `[تخرجت|تخرجتي] · أعلى معدل ${gpaTxt(u.gpa || 0)} من ٥` : gx('اللجنة تسألك… وبعدها حفل التخرج!', g)}</small></button>`.replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, f) => (g === 'f' ? f : m));
}

function chapBtns(c) {
  return c === 'school' ? schoolBtns() : c === 'hs' ? hsBtns() : c === 'uni' ? uniBtns() : c === 'job' ? jobBtns() : c === 'home' ? homeBtns() : c === 'old' ? oldBtns() : `
    <button class="btn big try-ch" data-act="bath"><span>🛁 فصل الطفولة: موعد الحمام</span><small>تجربة جديدة · ${loadChild().best ? `أحسن نتيجة ${ar(loadChild().best)}` : gx('[اهرب|اهربي] من أمك!', who()[0])}</small></button>
    <button class="btn big try-ch groc" data-act="groc"><span>🛒 فصل الطفولة: مشوار البقالة</span><small>جديدة · ${loadChild().groc?.best ? `أحسن نتيجة ${ar(loadChild().groc.best)}` : gx('[احفظ|احفظي] القائمة و[لا تتلخبط|لا تتلخبطين]!', who()[0])}</small></button>
    <button class="btn big try-ch bus" data-act="bus"><span>🚌 فصل الطفولة: الباص جاء!</span><small>جديدة · ${loadChild().bus?.best ? `أحسن نتيجة ${ar(loadChild().bus.best)}` : gx('[جهّز|جهّزي] نفسك قبل ما يمشي أبو صالح!', who()[0])}</small></button>
    <button class="btn big try-ch mkt" data-act="mkt"><span>🛍️ فصل الطفولة: السوق مع أمك</span><small>جديدة · ${loadChild().mkt?.best ? `أحسن نتيجة ${ar(loadChild().mkt.best)}` : gx('لا [تضيع|تضيعين] في الزحمة!', who()[0])}</small></button>
    ${who()[0] === 'f' ? `<button class="btn big try-ch rope" data-act="rope"><span>🪢 فصل الطفولة: نطّة الحبل</span><small>للبنات · ${loadChild().rope?.best ? `أحسن نتيجة ${ar(loadChild().rope.best)}` : 'نطّي على الإيقاع مع بنات الجيران!'}</small></button>
    <button class="btn big try-ch kit" data-act="kit"><span>🍯 فصل الطفولة: مطبخ جدتي</span><small>للبنات · ${loadChild().kit?.best ? `أحسن نتيجة ${ar(loadChild().kit.best)}` : 'ضيّفي جارات جدتك قبل ما يزهقون!'}</small></button>` : `<button class="btn big try-ch foot" data-act="foot"><span>⚽ فصل الطفولة: مباراة الحارة</span><small>جديدة · ${loadChild().foot?.best ? `أحسن نتيجة ${ar(loadChild().foot.best)}` : 'اختار فريقك ولا تزعّل سعود!'}</small></button>
    <button class="btn big try-ch bike" data-act="bike"><span>🚲 فصل الطفولة: مشوار الدراجة</span><small>جديدة · ${loadChild().bike?.best ? `أحسن نتيجة ${ar(loadChild().bike.best)}` : 'وصّل المرقوق لجدتك قبل المغرب!'}</small></button>`}
    <button class="btn big try-ch boss" data-act="boss"><span>🏫 زعيم الفصل: اجتماع أولياء الأمور</span><small>${loadChild().childDone ? `خلّصت الفصل · أحسن نتيجة ${ar(loadChild().boss?.best || 0)}` : gx('المعلمين بيتكلمون عنك… [دافع|دافعي] عن نفسك!', who()[0])}</small></button>
    `;
}

// شريط رحلة الحياة: ٧ محطات، كل وحدة تنفتح لما تخلص زعيم اللي قبلها
function journeyBar() {
  const c = chap(); const g = who()[0]; const n = doneCount();
  const pr = saved?.profile;
  return `<div class="jr">
    <div class="jr-top">${pr ? `<div class="frame sm">${avatar({ ...pr.look, gender: pr.gender, age: CH[current()].age }, 44)}</div>` : ''}<div><b>🧭 رحلة حياتك${pr ? ` · ${esc(pr.name)}` : ''}</b><small>${gx(n >= 7 ? '🏁 [خلصت|خلصتي] الرحلة كلها! [تقدر|تقدرين] تعيد أي فصل' : `[وصلت|وصلتي] الفصل ${ar(ORDER.indexOf(current()) + 1)} من ٧`, g)}</small></div>${pr ? `<button class="jr-gear" data-act="settings" aria-label="الإعدادات">⚙️</button>` : ''}</div>
    ${lifeMeters(g)}
    <div class="jr-path"><i class="jr-line"><i style="width:${Math.round((n / 6) * 100)}%"></i></i>${ORDER.map((k) => {
      const st = isDone(k) ? 'done' : unlocked(k) ? 'open' : 'lock';
      return `<button class="jr-st ${st} ${k === c ? 'on' : ''} ${k === current() && st === 'open' ? 'now' : ''}" data-act="chap" data-v="${k}"><span>${st === 'lock' ? '🔒' : CH[k].ic}</span><small>${CH[k].name}</small></button>`;
    }).join('')}</div>
  </div>`;
}

// شرح العداد لما تضغطه: وش يعني، ووش حالته، ووش بيأثر عليه
function meterInfo(k, g) {
  const L = journeyL(); if (!L) return '';
  const m = meters(L); const v = m[k];
  const tone = (v2, hi, lo) => (v2 >= hi ? 'hi' : v2 < lo ? 'lo' : '');
  const I = {
    cash: { ic: '💰', name: 'فلوسك', val: SAR(v), t: '',
      what: 'اللي في جيبك الحين. تجيك من مصروفك، وبعدين من راتبك لما [تتوظف|تتوظفين].',
      now: m.net !== v ? `وكل اللي [تملكه|تملكينه] (بيت وأغراض وفلوس): ${SAR(m.net)}` : '',
      eff: ['🏠 تحتاجها لمواقف الحياة: بيت، مشروع، أزمة طايحة فجأة', '🏁 تأثر على نهاية حياتك في الألبوم'] },
    health: { ic: '❤️', name: 'صحتك', val: ar(v), t: tone(v, 70, 35),
      what: 'كيف جسمك. تنزل مع السهر والأكل الغلط والضغط، وتطلع مع الرياضة والنوم الزين.',
      now: v >= 70 ? '👍 صحتك عالية… [كمّل|كمّلي] كذا' : v < 35 ? '😟 صحتك منخفضة! [انتبه|انتبهي] لها' : '🙂 صحتك وسط',
      eff: ['😵 إذا نزلت تحت ٣٥ يصير عندك عيب في الفصل الجاي', '🏁 تأثر على نهاية حياتك… وعلى كم [تعيش|تعيشين]'] },
    happy: { ic: '😊', name: 'سعادتك', val: ar(v), t: tone(v, 70, 35),
      what: 'مزاجك ورضاك عن حياتك. تطلع مع العيلة والأصحاب والأشياء اللي [تحبها|تحبينها].',
      now: v >= 68 ? '😄 مزاجك حلو… هذا يعطيك ميزة' : v < 35 ? '😔 مزاجك تعبان… [سوّ|سوّي] شي [تحبه|تحبينه]' : '🙂 مزاجك عادي',
      eff: ['✨ إذا وصلت ٦٨ أو أكثر تاخذ ميزة اجتماعية في الفصل الجاي', '🏁 تأثر على نهاية حياتك'] },
    rep: { ic: '⭐', name: 'سمعتك', val: ar(v), t: tone(v, 70, 35),
      what: 'كيف الناس يشوفونك. تطلع لما [تكون|تكونين] صادق[|ة] و[تساعد|تساعدين]، وتنزل مع الغش والمشاكل.',
      now: v >= 65 ? '🌟 سمعتك طيبة… هذا يعطيك ميزة' : v < 35 ? '😬 سمعتك مو زينة… [صلّحها|صلّحيها]' : '🙂 سمعتك عادية',
      eff: ['✨ إذا وصلت ٦٥ أو أكثر تاخذ ميزة السمعة في الفصل الجاي', '🏁 تأثر على نهاية حياتك'] },
  }[k];
  if (!I) return '';
  return `<div class="set-over"><div class="set-bg" data-act="setclose"></div><div class="set-card mt-card">
    <div class="mt-ic">${I.ic}</div><h3>${I.name}: <span class="mt-v ${I.t}">${I.val}</span></h3>
    <p>${gx(I.what, g)}</p>${I.now ? `<p class="mt-now">${gx(I.now, g)}</p>` : ''}
    <h4>وش يأثر عليه؟</h4><ul>${I.eff.map((e) => `<li>${gx(e, g)}</li>`).join('')}</ul>
    <p class="mk-small">${gx('📈 يتغير مع نتايج الفصول، واختياراتك في «مرّت السنين»', g)}</p>
    ${k === 'cash' ? `<button class="btn big blue" data-act="jlife">📖 تفاصيل حياتك</button>` : ''}
    <button class="btn big" data-act="setclose">فهمت 👍</button></div></div>`;
}

// عدادات حياتك (من محرك السنين)
function lifeMeters(g) {
  const L = journeyL(); if (!L) return '';
  const m = meters(L);
  const lvl = (v) => (v >= 70 ? 'hi' : v < 35 ? 'lo' : '');
  const b = (k, ic, v, cls = '') => `<button data-act="meter" data-v="${k}" class="jr-m ${cls}"><i>${ic}</i>${v}</button>`;
  return `<div class="jr-meters">${b('cash', '💰', SAR(m.cash))}${b('health', '❤️', ar(m.health), lvl(m.health))}${b('happy', '😊', ar(m.happy), lvl(m.happy))}${b('rep', '⭐', ar(m.rep), lvl(m.rep))}${(L.gen || 1) > 1 ? `<span class="jr-m">📖 الجيل ${ar(L.gen)}</span>` : ''}</div>`;
}

function journeyEndCard(g) {
  const L0 = loadL();
  if (L0?.journey && L0.ending) {
    const e = ENDINGS.find((x) => x.key === L0.ending.key);
    return `<div class="card jr-card end"><span class="jr-tag">🏁 الرحلة خلصت</span><h3>${e?.icon || '📜'} ${gx(e?.name || '', L0.p.gender)}</h3><p>${gx('[شوف|شوفي] نهايتك، و[كمّل|كمّلي] القصة بأحد عيالك… أو [اختم|اختمي] قصة العيلة.', g)}</p>
      <button class="btn big green" data-act="continue-life">📖 النهاية وقصة العيلة</button></div>`;
  }
  if (isDone('old') && journeyL()) {
    return `<div class="card jr-card end"><span class="jr-tag">🏁 خلّصت الفصول السبعة!</span><h3>📜 ${gx('وش كانت نهايتك؟', g)}</h3><p>${gx('حياتك كلها، من الطفولة للشيخوخة، تنحسب الحين… ولك وحدة من ٦٣ نهاية.', g)}</p>
      <button class="btn big green" data-act="jend">🎬 ${gx('[شوف|شوفي] نهايتك', g)}</button></div>`;
  }
  return '';
}

function chapterArea() {
  const body = chapterBody();
  if (S.askNew || !saved?.profile) return body;
  const endC = journeyEndCard(who()[0]);
  return endC && (chap() === 'old' || loadL()?.ending) ? endC + body : body;
}

// ---------- الألعاب اللي تخطيتها: جملة مضحكة تتغير وما تتكرر ----------
const SKIP_HEADS = [
  'هذي اللي [هربت|هربتي] منها… رجعت لك 👻',
  'هالألعاب تناظرك وتقول: «نسيتنا؟» 🥲',
  'باقي لك شغلات معلّقة… مثل غسيل أمس 🧺',
  'هذولي زعلانين منك لأنك [طنشتهم|طنشتيهم] 😤',
  'جدتك تقول: اللي يبدا شي يكمّله 👵',
  'قائمة «بسويها بكرة» حقتك 📝',
  'هالألعاب كاتبة فيك قصيدة عتاب 📜',
  'مثل الواجب اللي تحت السرير… للحين موجود 📚',
  'شكلها صعبة؟ ولا بس كسل؟ 🤔',
  'أبو عرّيف يراهن إنك ما [بتخلصها|بتخلصينها] 🤨',
  'ما فيه مستحيل… فيه بس «للحين» ⏳',
  'حتى جوالك يقول: عندك تحديثات معلّقة 🔄',
  'ورّنا شطارتك في هالمراحل 😏',
  'ترى الحظ يحب اللي يحاولون مرة ثانية 🍀',
  'خلّنا نقفل هالملف… [ورنا|ورينا] وش عندك 📂',
  'هذي اللي باقي ما [خلصتها|خلصتيها] 👀',
];
let LEFT_LINE = {};

// نقرا أزرار الفصل (العنوان والوصف) عشان نبني المربعات منها
function chapGames(c) {
  const box = document.createElement('div'); box.innerHTML = chapBtns(c);
  return [...box.querySelectorAll('button.try-ch[data-act]')].filter((b) => actions[b.dataset.act]).map((b) => {
    const t = (b.querySelector('span')?.textContent || '').trim(); const sm = (b.querySelector('small')?.textContent || '').trim();
    const ic = t.split(/\s/)[0]; const name = t.includes(':') ? t.split(':').pop().trim() : t.replace(ic, '').trim();
    const parts = sm.split('·').map((x) => x.trim());
    return { act: b.dataset.act, ic, name, desc: parts[parts.length - 1], best: parts.find((x) => x.includes('أحسن') || x.includes('أعلى')) || '', boss: b.classList.contains('boss') };
  });
}

function gamesHome(c) {
  const g = who()[0]; const W = winsOf(c); const K = skipsOf(c); const F = loadFails();
  const all = chapGames(c); const games = all.filter((x) => !x.boss); const boss = all.find((x) => x.boss);
  const open = bossOpen(c); const done = isDone(c);
  let next = games.find((x) => !W.includes(x.act) && !K.includes(x.act));
  if (!next && boss && open && !done) next = boss;
  if (!next) next = games.find((x) => K.includes(x.act) && !W.includes(x.act));
  let h = '';
  if (next) {
    h += `<div class="nx-card ${next.boss ? 'boss' : ''}"><span class="jr-tag">${next.boss ? '👑 وقت الزعيم!' : K.includes(next.act) ? '🔁 نرجع لها؟' : '🎯 اللعبة الجاية'}</span><div class="nx-ic">${next.ic}</div><h3>${next.name}</h3><p>${next.desc}</p>
      <button class="btn big green" data-act="${next.act}">▶️ ${gx('يلا نلعب', g)}</button></div>`;
  } else if (done) {
    h += `<div class="nx-card won"><span class="jr-tag">🏆 ${gx('[خلّصت|خلّصتي] الفصل', g)}</span><div class="nx-ic">${CH[c].ic}</div><h3>${gx('كل ألعاب فصل ' + CH[c].name + ' [فزت|فزتي] فيها!', g)}</h3><p>${gx('[العب|العبي] أي وحدة مرة ثانية متى ما [بغيت|بغيتي] 😎', g)}</p></div>`;
  }
  const left = games.filter((x) => K.includes(x.act) && !W.includes(x.act));
  if (left.length) {
    if (!LEFT_LINE[c]) LEFT_LINE[c] = gx(pick(SKIP_HEADS), g);
    h += `<div class="card left-card"><b>${LEFT_LINE[c]}</b><small>${gx('ألعاب [تخطيتها|تخطيتيها]… اختيارية، [العبها|العبيها] متى ما [بغيت|بغيتي]', g)}</small><div class="left-chips">${left.map((x) => `<button class="left-chip" data-act="${x.act}">${x.ic} ${x.name}</button>`).join('')}</div></div>`;
  }
  const wn = games.filter((x) => W.includes(x.act)).length;
  h += `<div class="gm-head"><b>${CH[c].ic} ${gx('ألعاب فصل', g)} ${CH[c].name}</b><small>${ar(wn)} من ${ar(games.length)} ✅</small></div><div class="gm-grid">`;
  h += games.map((x) => {
    const won = W.includes(x.act); const sk = K.includes(x.act) && !won;
    const sub = won ? (x.best || gx('[فزت|فزتي] فيها', g)) : sk ? gx('⏭️ [تخطيتها|تخطيتيها]', g) : F[x.act] ? gx('💪 [حاول|حاولي] مرة ثانية', g) : 'جديدة';
    return `<button class="gm-t ${won ? 'won' : ''} ${sk ? 'skip' : ''} ${next && next.act === x.act ? 'now' : ''}" data-act="${x.act}"><i>${x.ic}</i><b>${x.name}</b><small>${sub}</small></button>`;
  }).join('');
  if (boss) {
    const n = Math.min(wonN(c), BOSS_NEED);
    const stars = '⭐'.repeat(n) + '☆'.repeat(BOSS_NEED - n);
    h += done
      ? `<button class="gm-t gm-boss won" data-act="${boss.act}"><i>${boss.ic}</i><div><b>${gx('الزعيم:', g)} ${boss.name}</b><small>${boss.best || gx('[فزت|فزتي] عليه 🏆', g)}</small></div><span class="st">✅</span></button>`
      : open
        ? `<button class="gm-t gm-boss open ${next === boss ? 'now' : ''}" data-act="${boss.act}"><i>${boss.ic}</i><div><b>${gx('الزعيم:', g)} ${boss.name}</b><small>${gx('انفتح! [واجهه|واجهيه] 💪', g)}</small></div><span class="st">${stars}</span></button>`
        : `<button class="gm-t gm-boss locked" data-act="bosslock"><i>🔒</i><div><b>${gx('الزعيم:', g)} ${boss.name}</b><small>${gx(`[اكسب|اكسبي] ${ar(BOSS_NEED)} ألعاب عشان ينفتح`, g)}</small></div><span class="st">${stars}</span></button>`;
  }
  return h + '</div>';
}

function chapterBody() {
  const c = chap(); const g = who()[0];
  if (S.askNew) {
    return `<div class="card jr-card"><h3>🌱 حياة جديدة؟</h3><p>${gx('رحلتك الحالية بتبدأ من الصفر: الفصول، والنتائج، والصفات. [متأكد|متأكدة]؟', g)}</p>
      <div class="row2"><button class="btn pill green" data-act="newok">إيه، حياة جديدة</button><button class="btn pill" data-act="newno">لا، خلني</button></div></div>`;
  }
  if (!saved?.profile) {
    return `<div class="card jr-card"><h3>👶 الرحلة تبدأ من الطفولة</h3><p>سوّ شخصيتك أول، وبعدها تعيش حياتها فصل فصل: من الطفولة لين الشيخوخة.</p>
      <button class="btn big green" data-act="new">🧒 سوّ شخصيتك</button></div>`;
  }
  if (!unlocked(c)) {
    const prev = ORDER[ORDER.indexOf(c) - 1];
    return `<div class="card jr-card lock"><h3>🔒 ${CH[c].ic} فصل ${CH[c].name}</h3><p>${gx(`هالفصل ينفتح لما [تخلص|تخلصين] زعيم فصل ${CH[prev].name}: «${CH[prev].boss}».`, g)}</p>
      <button class="btn pill blue" data-act="chap" data-v="${current()}">${CH[current()].ic} ${gx('[روح|روحي] لفصل', g)} ${CH[current()].name}</button></div>`;
  }
  if (needsYears(c)) return yearsCard(c);
  return gamesHome(c);
}

// «مرّت السنين»: قرار واحد بين الفصلين، وأثره يطلع في الفصل الجاي
function yearsCard(c) {
  const Y = YEARS[c]; const g = who()[0]; const nar = NARRATORS[Y.nar]; const pk = yearsPick(c);
  const head = `<div class="card jr-card years"><span class="jr-tag">⏳ مرّت السنين · ${Y.title}</span>
    <h3>🎂 ${gx(`صار عمرك ${ar(CH[c].age)} سنة!`, g)}</h3>
    <div class="quote"><div class="frame sm">${avatar(nar.look, 54)}</div><div><b>${nar.name}</b><p>«${gx(Y.line, g)}»</p></div></div>`;
  if (pk == null) {
    return `${head}<h4>${gx(Y.q, g)}</h4><div class="jr-opts">${Y.opts.map((o, i) => `<button class="btn big" data-act="ypick" data-v="${i}"><span>${o.ic} ${gx(o.txt, g)}</span></button>`).join('')}</div>
      <p class="mk-small">${gx('🤫 اختيارك له أثر في الفصل الجاي…', g)}</p></div>`;
  }
  const o = Y.opts[pk];
  return `${head}<div class="jr-res ${o.bad ? 'bad' : ''}"><b>${o.ic} ${gx(o.txt, g)}</b><p>${gx(o.res, g)}</p><small>${o.bad ? '😬 عيب جديد في فصل' : '✨ ميزة جديدة في فصل'} ${CH[c].name}: ${gx(o.gain, g)}</small></div>
    <button class="btn big green" data-act="ylive">⏳ ${gx(journeyL()?.phase?.to === c ? '[كمّل|كمّلي] السنين' : `[عش|عيشي] السنين لين عمر ${ar(CH[c].age)}`, g)}</button>
    <p class="mk-small">${gx('٣ أدوار: [وزّع|وزّعي] وقتك، و[واجه|واجهي] مواقف الحياة… وحالتك تأثر على الفصل الجاي.', g)}</p></div>`;
}

function home() {
  const n = NARRATORS;
  const faces = ['maqult', 'oloom', 'qurshain', 'trend'].map((k) => `<div class="frame sm">${avatar(n[k].look, 58)}</div>`).join('');
  const sv = saved?.profile;
  const life = loadLife();
  const alb = album();
  const found = ENDINGS.filter((e) => alb[e.key]).length;
  const tk = today(who()[1]);
  const pops = S.pops?.length ? `<div class="task-pop">${S.pops.map((w) => `<div>🎯 ${gx(w.bonus ? w.text : `[خلصت|خلصتي] مهمة: ${w.text}`, who()[0])} <b>+${ar(w.gems)} 💎</b></div>`).join('')}</div>` : '';
  S.pops = null;
  return `${pops}
  <section class="home">
    ${sv ? `<div class="home-top"><button class="gem-pill" data-act="store">💎 ${ar(gems())}</button></div>` : `<div class="wall">${faces}</div>
    <h1 class="logo">لو كنت مكانك</h1>
    <p class="tag">عِش حياة كاملة… بقراراتك انت، وعواقبها بعد.</p>`}
    ${journeyBar()}
    ${chapterArea()}
    ${life && !life.journey && !life.ending ? `
    <div class="card saved old-life">
      <div class="frame">${avatar({ ...life.p.look, gender: life.p.gender, age: life.age }, 64)}</div>
      <div><b>⏳ ${esc(life.p.name)}</b><small>حياتك القديمة (سنة بسنة) · ${ar(life.age)} سنة</small></div>
      <button class="btn pill blue" data-act="continue-life">كمّل</button>
    </div>` : ''}
    <nav class="bar-bottom">
      <button data-act="album"><i>📖</i><b>الألبوم</b><small>${ar(found)}/${ar(ENDINGS.length)}</small></button>
      <button data-act="tasks"><i>🎯</i><b>المهام</b><small>${ar(tk.list.filter((x) => x.done).length)}/${ar(tk.list.length)}</small></button>
      <button data-act="store"><i>🛍️</i><b>المتجر</b><small>${ar(ITEMS_N)} غرض</small></button>
    </nav>
  </section>
  ${S.settings ? `<div class="set-over"><div class="set-bg" data-act="setclose"></div><div class="set-card">
    <h3>⚙️ الإعدادات</h3>
    <button class="set-row" data-act="sfx"><b>${sfxOn() ? '🔊' : '🔇'} المؤثرات الصوتية</b><span class="${sfxOn() ? 'on' : ''}">${sfxOn() ? 'شغّالة' : 'مطفية'}</span></button>
    ${sv ? `<button class="set-row" data-act="new"><b>🌱 حياة جديدة</b><span>${gx('[ابدأ|ابدئي] من الصفر', who()[0] || 'm')}</span></button>` : ''}
    <button class="btn big" data-act="setclose">رجوع</button></div></div>` : ''}
  ${S.meter ? meterInfo(S.meter, who()[0]) : ''}`;
}

function nameStep() {
  const { name, gender } = S.p;
  return `
  <div class="stage">${gender ? avatar(look(), 120) : '<div class="silhouette">؟</div>'}</div>
  <label class="field"><span>الاسم</span>
    <div class="row"><input id="name" maxlength="16" value="${esc(name)}" placeholder="اكتب اسمك" autocomplete="off">
    <button class="btn icon" data-act="rand-name" title="اسم عشوائي">🎲</button></div>
  </label>
  <div class="field"><span>الجنس</span>
    <div class="seg">
      <button class="${gender === 'm' ? 'on' : ''}" data-act="gender" data-v="m">ولد</button>
      <button class="${gender === 'f' ? 'on' : ''}" data-act="gender" data-v="f">بنت</button>
    </div>
  </div>
  ${footer(name.trim() && gender)}`;
}

function genChip(age) {
  const born = new Date().getFullYear() - age;
  const g = GEN_TAG[genOf(born)];
  return g ? `<div class="card flavor gen">${g[0]} <b>مواليد ${ar(born).replace(/٬/g, "")}، ${g[1]}:</b> ${g[2]}</div>` : '';
}

function ageStep() {
  const st = stageOf(S.p.age);
  return `
  <div class="stage">${avatar(look(), 120)}</div>
  <div class="age-big">${ar(S.p.age)}<small>سنة</small></div>
  <div class="chip-stage">${gname(st, S.p.gender)}</div>
  <p class="hint">${t(st.line)}</p>
  <div id="gen">${genChip(S.p.age)}</div>
  <input type="range" id="age" min="6" max="75" value="${S.p.age}">
  <div class="stages">
    ${STAGES.map((s) => `<button class="${s.key === st.key ? 'on' : ''}" data-act="stage" data-v="${s.key}">${gname(s, S.p.gender)}<small>${ar(s.from)}–${ar(s.to)}</small></button>`).join('')}
  </div>
  ${footer(true)}`;
}

function swatches(key, colors, cur) {
  const has = !BASE[key] || owns(PREMIUM[key]);
  return `<div class="sw">${colors.map((c, i) => (BASE[key] && i >= BASE[key] && !has ? `<button style="--c:${c}" class="lock" data-act="store" title="من المتجر">🔒</button>` : `<button style="--c:${c}" class="${cur === i ? 'on' : ''}" data-act="look" data-k="${key}" data-v="${i}"></button>`)).join('')}</div>`;
}

function lookStep() {
  const L = look();
  const m = L.gender === 'm';
  const kid = L.age < 13;
  const rows = [`<div class="opt"><span>البشرة</span>${swatches('skin', SKINS, L.skin)}</div>`];
  if (m) {
    rows.push(`<div class="opt"><span>غطاء الراس</span><div class="pills">${HEADS.map(([k, n]) => `<button class="${L.head === k ? 'on' : ''}" data-act="look" data-k="head" data-v="${k}">${n}</button>`).join('')}</div></div>`);
    if (L.head === 'none' && L.age < 55) rows.push(`<div class="opt"><span>الشعر</span>${swatches('hair', HAIRS, L.hair)}</div>`);
    if (L.age >= 18) rows.push(`<div class="opt"><span>اللحية</span><div class="pills">${['بدون', 'خفيفة', 'كثيفة'].map((n, i) => `<button class="${(L.beard || 0) === i ? 'on' : ''}" data-act="look" data-k="beard" data-v="${i}">${n}</button>`).join('')}</div></div>`);
  } else if (kid) {
    rows.push(`<div class="opt"><span>الشعر</span>${swatches('hair', HAIRS, L.hair)}</div>`);
    rows.push(`<div class="opt"><span>الفستان</span>${swatches('dress', DRESSES, L.dress)}</div>`);
  } else {
    rows.push(`<div class="opt"><span>الطرحة</span>${swatches('scarf', SCARVES, L.scarf)}<small class="sub">${SCARF_NAMES[L.scarf ?? 0]}</small></div>`);
  }
  const accs = ACCS.filter(([k]) => owns(k) && (!storeItem(k).only || storeItem(k).only === L.gender));
  rows.push(`<div class="opt"><span>إكسسوار</span><div class="pills wrap"><button class="${!L.acc ? 'on' : ''}" data-act="look" data-k="acc" data-v="">بدون</button>${accs.map(([k, n]) => `<button class="${L.acc === k ? 'on' : ''}" data-act="look" data-k="acc" data-v="${k}">${n}</button>`).join('')}<button class="more" data-act="store">🛍️ المزيد</button></div></div>`);
  rows.push(`<div class="opt"><span>نظارة</span><div class="pills"><button class="${!L.glasses ? 'on' : ''}" data-act="look" data-k="glasses" data-v="0">لا</button><button class="${L.glasses ? 'on' : ''}" data-act="look" data-k="glasses" data-v="1">إيه</button></div></div>`);
  return `
  <div class="stage tall">${avatar(L, 150)}<button class="btn icon float" data-act="rand-look" title="شكل عشوائي">🎲</button></div>
  <div class="card opts">${rows.join('')}</div>
  ${footer(true)}`;
}

function traitsStep() {
  const { traits, habit, age, gender } = S.p;
  const habits = HABITS.filter((h) => !h.minAge || age >= h.minAge);
  return `
  <h3 class="sec">[اختر|اختاري] ٣ صفات <small>${ar(traits.length)} من ٣</small></h3>
  <div class="grid3">
    ${TRAITS.map((x) => `<button class="tchip ${traits.includes(x.key) ? 'on' : ''}" data-act="trait" data-v="${x.key}"><i>${x.icon}</i>${gname(x, gender)}</button>`).join('')}
  </div>
  <h3 class="sec">وعادة سيئة وحدة <small>كلنا عندنا وحدة</small></h3>
  <div class="grid2">
    ${habits.map((h) => `<button class="tchip ${habit === h.key ? 'on' : ''}" data-act="habit" data-v="${h.key}"><i>${h.icon}</i>${h.name}</button>`).join('')}
  </div>
  ${footer(traits.length === 3 && habit, 'حلّل شخصيتي')}`;
}

function analysisStep() {
  if (S.analysing) {
    return `<div class="loading"><div class="stage">${avatar({ ...look(), mood: 'neutral' }, 120)}</div><p>جاري تحليل شخصيتك<span class="dots"></span></p><small>${pick(['نراجع سجلك في قروب العايلة…', 'نسأل خالتك أم العلوم…', 'نحسب كم مرة [أجلت|أجلتي] المنبه…'])}</small></div>`;
  }
  const A = analyse(S.p);
  const nar = NARRATORS[A.narrator.key];
  return `
  <div class="card analysis">
    <div class="a-head">
      <div class="frame">${avatar(look(), 72)}</div>
      <div><small>تحليل شخصية</small><b>${esc(S.p.name)}</b><span class="badge">${A.title}</span></div>
    </div>
    <ul class="lines">${A.lines.map((l) => `<li>${l}</li>`).join('')}<li class="habit">${A.habitLine}</li></ul>
    <div class="meters">${A.meters.map((m) => `<div class="meter"><span>${m.label}</span><div class="bar"><i style="width:${m.value}%"></i></div><b>${ar(m.value)}٪</b></div>`).join('')}</div>
    <div class="predict"><b>توقعاتنا:</b> ${A.prediction}</div>
  </div>
  ${quote(nar, A.narrator.text)}
  <div class="row2"><button class="btn pill" data-act="back">[غيّر|غيّري] الصفات</button></div>
  ${footer(true)}`;
}

function quote(nar, text) {
  return `<div class="quote"><div class="frame sm">${avatar(nar.look, 54)}</div><div><b>${nar.name}</b><p>«${text}»</p></div></div>`;
}

// المدن والمحافظات أول، وبعدها القرى مجمّعة تحت عنوان
function placeGroups(places, city) {
  const pill = (c) => `<button class="${city === c.name ? 'on' : ''}" data-act="city" data-v="${c.name}">${c.extra ? '✨ ' : ''}${c.name}</button>`;
  const groups = [...new Set(places.map((c) => c.grp || ''))];
  return groups.map((gname) => `${gname ? `<h4 class="sec-sub">${gname === 'وادي جازان' ? '🌾 قرى وادي جازان' : '🏡 قرى'}</h4>` : ''}<div class="pills wrap">${places.filter((c) => (c.grp || '') === gname).map(pill).join('')}</div>`).join('');
}

function placeStep() {
  const { background, region, city } = S.p;
  const R = REGIONS.find((r) => r.key === region);
  const P = place();
  return `
  <h3 class="sec">وضع أسرتك</h3>
  <div class="bgs">
    ${BACKGROUNDS.map((b) => `<button class="bgc ${background === b.key ? 'on' : ''}" data-act="bg" data-v="${b.key}"><i>${b.icon}</i><b>${b.name}</b><small>${b.line}</small></button>`).join('')}
  </div>
  <h3 class="sec">المنطقة</h3>
  <div class="pills wrap">${REGIONS.map((r) => `<button class="${region === r.key ? 'on' : ''}" data-act="region" data-v="${r.key}">${r.name}</button>`).join('')}</div>
  ${R ? `<h3 class="sec">المدينة أو المحافظة</h3>
  ${placeGroups(R.places, city)}` : ''}
  ${P ? `<div class="card flavor">📍 <b>${P.name}:</b> ${P.flavor}</div>` : ''}
  ${footer(background && P)}`;
}

function pastStep() {
  if (!S.past) newPast();
  const P = S.past;
  const kid = S.p.age < 13;
  const [qk, qt] = S.quote;
  return `
  <div class="card past">
    <h3>${kid ? 'ذكرياتك لين الحين' : 'قصتك لين الحين'}</h3>
    ${P.story.map((s) => `<p>${s}</p>`).join('')}
  </div>
  <div class="facts">
    ${P.facts.map(([i, k, v]) => `<div class="fact"><i>${i}</i><small>${k}</small><b>${v}</b></div>`).join('')}
    <div class="fact money"><i>💰</i><small>فلوسك الحين</small><b>${SAR(P.cash)}</b></div>
  </div>
  ${quote(NARRATORS[qk], t(qt))}
  <div class="row2"><button class="btn pill orange" data-act="reroll">🎲 اكتب لي ماضي ثاني</button></div>
  ${editor()}
  ${footer(true, 'اعتمد هالماضي')}`;
}

// اللاعب يحدد ماضيه بنفسه: الإخوان، والزواج، والعيال، والشغل، والسكن
function editor() {
  const P = S.past;
  const o = S.opts;
  const lim = pastLimits(S.p.age);
  const info = P.info || {};
  const step = (k, label, v, max) => `<div class="step"><span>${label}</span><div class="stepper">
      <button data-act="opt" data-k="${k}" data-d="-1" ${v <= 0 ? 'disabled' : ''}>−</button><b>${ar(v)}</b>
      <button data-act="opt" data-k="${k}" data-d="1" ${v >= max ? 'disabled' : ''}>+</button></div></div>`;
  const pills = (k, list, cur) => `<div class="pills wrap">${list.map(([v, n]) => `<button class="${cur === v ? 'on' : ''}" data-act="optv" data-k="${k}" data-v="${v}">${t(n)}</button>`).join('')}</div>`;
  let h = `<div class="card editor"><h3>✏️ ${t('[حدد|حددي] ماضيك بنفسك')}</h3><p class="sub">${t('اللي ما [تحدده|تحددينه] نكتبه لك عشوائي.')}</p>`;
  h += step('bros', 'الإخوان', info.bros || 0, 6) + step('sis', 'الأخوات', info.sis || 0, 6);
  if (lim.grown) {
    const married = P.married ? 'yes' : 'no';
    h += `<h4>الحالة</h4>${pills('married', [['no', '[عزوبي|عزباء]'], ['yes', '[متزوج|متزوجة]']], married)}`;
    if (P.married && lim.maxKids > 0) {
      h += step('sons', 'الأولاد', P.sons || 0, lim.maxKids - (P.daughters || 0)) + step('daughters', 'البنات', P.daughters || 0, lim.maxKids - (P.sons || 0));
    }
    h += `<h4>الشغل</h4>${pills('work', lim.works, o.work || info.kind)}`;
    h += `<h4>السكن</h4>${pills('house', lim.houses, info.house === 'mortgage' ? 'own' : info.house)}`;
  }
  return h + '</div>';
}

function scenRow(p) {
  const sc = ownedScenarios().filter((x) => !x.minAge || p.age >= x.minAge);
  if (!sc.length) return `<p class="hint-store">🎬 فيه بدايات خاصة في <button class="link" data-act="store" data-v="start">المتجر</button></p>`;
  return `<h3 class="sec">بداية خاصة؟</h3>
    <div class="pills wrap scen"><button class="${!p.scenario ? 'on' : ''}" data-act="scen" data-v="">عادية</button>${sc.map((x) => `<button class="${p.scenario === x.id ? 'on' : ''}" data-act="scen" data-v="${x.id}">${x.icon} ${x.name}</button>`).join('')}</div>`;
}

const PACES = [[3, '⚡ قصيرة', 'كل دور ٣ سنين'], [2, '⏱️ عادية', 'كل دور سنتين'], [1, '🐢 كاملة', 'سنة بسنة']];

function readyStep() {
  const p = saved?.profile || S.p;
  const A = analyse(p);
  const g = p.gender;
  return `
  <div class="ready">
    <div class="frame big">${avatar({ ...p.look, gender: g, age: 8 }, 150)}</div>
    <h2>${esc(p.name)}</h2>
    <span class="badge">${A.title}</span>
    <div class="facts mini">
      <div class="fact"><i>🎂</i><small>البداية</small><b>${gx('[طفل|طفلة]، ٨ سنين', g)}</b></div>
      <div class="fact"><i>📍</i><small>المكان</small><b>${esc(p.city)}</b></div>
      <div class="fact"><i>🏠</i><small>الأسرة</small><b>${BACKGROUNDS.find((b) => b.key === p.background).name}</b></div>
    </div>
    <div class="card jr-card"><h3>🧭 رحلة الحياة</h3><p>${gx('[بتعيش|بتعيشين] حياتك ٧ فصول: 🧸 الطفولة ← 📚 المدرسة ← 🎒 الثانوي ← 🎓 الجامعة ← 💼 الوظيفة ← 🏠 البيت ← 👴 الشيخوخة.', g)}</p><p>${gx('كل فصل له ألعابه وزعيمه، وصفاتك فيه تعطيك مزايا (أو عيوب 😅) في الفصل اللي بعده. وبين كل فصلين «مرّت السنين»… وقرارك له أثر.', g)}</p></div>
    ${scenRow({ ...p, age: 99 })}
    ${p.scenario ? `<p class="mk-small">${gx('🎬 البداية الخاصة بتصير لك في وقتها من الرحلة… [انتظرها|انتظريها] 😉', g)}</p>` : ''}
    <button class="btn big green" data-act="start-journey">🧸 ابدأ من الطفولة</button>
    <button class="btn big" data-act="restart">[سوّ|سوّي] شخصية ثانية</button>
    <button class="btn pill" data-act="home">الرئيسية</button>
  </div>`;
}

function footer(enabled, label = 'التالي') {
  return `<div class="footer"><button class="btn big green" data-act="next" ${enabled ? '' : 'disabled'}>${label}</button></div>`;
}

function shell(body) {
  const i = STEPS.indexOf(S.screen);
  return `
  <header class="top">
    <button class="btn icon" data-act="back" aria-label="رجوع">→</button>
    <div class="dots-bar">${STEPS.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
    <b>${STEP_TITLES[S.screen]}</b>
  </header>
  <main class="body">${body}</main>`;
}

function render() {
  setTaskCtx({ g: who()[0], open: saved?.profile ? unlocked : null });
  const views = { name: nameStep, age: ageStep, look: lookStep, traits: traitsStep, analysis: analysisStep, place: placeStep, past: pastStep, ready: readyStep };
  app.innerHTML = S.screen === 'home' ? home() : S.screen === 'album' ? albumScreen(S) : S.screen === 'tasks' ? tasksScreen(...who()) : S.screen === 'store' ? storeScreen(S, who()[0]) : t(shell(views[S.screen]()));
  if (S.toast) { app.insertAdjacentHTML('beforeend', `<div class="toast2" onclick="this.remove()">${S.toast}</div>`); S.toast = null; }
  const nm = document.getElementById('name');
  if (nm) nm.addEventListener('input', () => {
    S.p.name = nm.value;
    document.querySelector('[data-act="next"]').disabled = !(S.p.name.trim() && S.p.gender);
  });
  const ag = document.getElementById('age');
  if (ag) ag.addEventListener('input', () => setAge(+ag.value));
}

// ---------- المنطق ----------

function setAge(a) {
  S.p.age = a;
  if (!S.p.look) S.p.look = defaultLook(S.p.gender, a);
  const L = S.p.look;
  if (a < 18) L.beard = 0;
  if (S.p.habit === 'roadrage' && a < 16) S.p.habit = '';
  S.past = null;
  S.opts = {};
  // تحديث خفيف بدون إعادة رسم السلايدر
  const st = stageOf(a);
  document.querySelector('.stage').innerHTML = avatar(look(), 120);
  document.querySelector('.age-big').innerHTML = `${ar(a)}<small>سنة</small>`;
  document.querySelector('.chip-stage').textContent = gname(st, S.p.gender);
  document.querySelector('.hint').textContent = t(st.line);
  document.getElementById('gen').innerHTML = t(genChip(a));
  document.querySelectorAll('.stages button').forEach((b) => b.classList.toggle('on', b.dataset.v === st.key));
}

function keepScroll(fn) {
  const y = window.scrollY;
  fn();
  render();
  window.scrollTo(0, y);
}

function newPast() {
  S.past = writePast(S.p, place(), S.opts);
  const q = pick(PAST_QUOTES.filter(([k]) => !S.quote || k !== S.quote[0]));
  S.quote = q;
}

function randomLook() {
  const L = look();
  L.skin = Math.floor(Math.random() * SKINS.length);
  L.hair = Math.floor(Math.random() * BASE.hair);
  L.scarf = Math.floor(Math.random() * BASE.scarf);
  L.dress = Math.floor(Math.random() * BASE.dress);
  L.glasses = Math.random() < 0.25;
  if (L.gender === 'm') {
    L.head = pick(HEADS)[0];
    L.beard = L.age >= 18 ? Math.floor(Math.random() * 3) : 0;
  }
  S.p.look = L;
}

const actions = {
  new() { S.settings = false; if (saved?.profile && hasProgress() && S.screen === 'home') { S.askNew = true; return go('home'); } S = fresh(); go('name'); },
  newok() { resetJourney(); S = fresh(); go('name'); },
  newno() { S.askNew = false; go('home'); },
  bosslock() {},
  sfx() { setSfx(!sfxOn()); keepScroll(() => {}); },
  settings() { S.settings = true; keepScroll(() => {}); },
  setclose() { S.settings = false; S.meter = null; keepScroll(() => {}); },
  meter(el) { S.meter = el.dataset.v; keepScroll(() => {}); },
  ypick(el) { pickYears(chap(), +el.dataset.v); render(); },
  ygo() { seeYears(chap()); go('home'); },
  ylive() {
    const c = chap();
    const L = ensureL(saved?.profile, newYear); if (!L) return go('home');
    if (L.age < CH[ORDER[ORDER.indexOf(c) - 1]].age) ageTo(L, CH[ORDER[ORDER.indexOf(c) - 1]].age, newYear);
    if (!L.phase || L.phase.to !== c) {
      L.phase = { to: c, target: CH[c].age, turns: 3, done: 0, name: CH[c].name, icon: CH[c].ic };
      // البداية الخاصة من المتجر تصير في وقتها من الرحلة
      const SC_AT = { sc_farm: 'school', sc_viral: 'hs', sc_newcity: 'uni', sc_broke: 'job', sc_scholar: 'home', sc_twins: 'home' };
      if (L.scPending && SC_AT[L.scPending] === c) { applyScenario(L, L.scPending); L.scPending = null; }
    }
    L.tp = Math.max(L.tp || 0, 0) || tpFor(L);
    saveL(L);
    lifeUI.open(L); window.scrollTo(0, 0);
  },
  jend() {
    const L = ensureL(saved?.profile, newYear); if (!L) return;
    ageTo(L, Math.max(L.age, 70 + Math.floor(Math.random() * 18)), newYear);
    saveL(L); lifeUI.endJourney(L); window.scrollTo(0, 0);
  },
  jlife() { S.meter = null; const L = journeyL(); if (L) { lifeUI.open(L); window.scrollTo(0, 0); } },
  'start-journey'() { resetJourney(); newJourneyLife(saved.profile, 8, { scPending: saved.profile.scenario || null }); localStorage.setItem(CHAP_KEY, 'child'); S = fresh(); go('home'); },
  'open-saved'() { S = fresh(); S.fromSaved = true; go('ready'); },
  home() { go('home'); },
  album() { S.atab = 'end'; S.asel = null; go('album'); },
  tasks() { go('tasks'); },
  bath() { school('bath', startBath); },
  foot() { school('foot', startFootball); },
  bus() { school('bus', startBus); },
  mkt() { school('mkt', startMarket); },
  rope() { school('rope', startRope); },
  kit() { school('kit', startKitchen); },
  boss() { school('boss', startBoss); },
  chap(b) { localStorage.setItem(CHAP_KEY, b.dataset.v); go('home'); },
  quiz() { school('quiz', startQuiz); },
  radio() { school('radio', startRadio); },
  sci() { school('sci', startScience); },
  plan() { school('plan', startPlanner); },
  finals() { school('finals', startFinals); },
  cant() { school('cant', startCanteen); },
  mon() { school('mon', startMonitor); },
  sadu() { school('sadu', startSadu); },
  lib() { school('lib', startLibrary); },
  week() { school('week', startWeek); },
  trk() { school('trk', startTracks); },
  drv() { school('drv', startDrive); },
  camp() { school('camp', startCamp); },
  shop() { school('shop', startShop); },
  admit() { school('admit', startAdmit); },
  reg() { school('reg', startReg); },
  grp() { school('grp', startGroup); },
  onl() { school('onl', startOnline); },
  cook() { school('cook', startCook); },
  evt() { school('evt', startEvent); },
  def() { school('def', startDefense); },
  intv() { school('intv', startInterview); },
  ibx() { school('ibx', startInbox); },
  sht() { school('sht', startSheet); },
  cmt() { school('cmt', startCommute); },
  pty() { school('pty', startParty); },
  rvw() { school('rvw', startReview); },
  shpg() { school('shpg', startShopping); },
  furn() { school('furn', startFurnish); },
  gath() { school('gath', startGathering); },
  fixh() { school('fixh', startFix); },
  gard() { school('gard', startGarden); },
  eid() { school('eid', startEid); },
  memo() { school('memo', startMemories); },
  stor() { school('stor', startStories); },
  meds() { school('meds', startMeds); },
  domi() { school('domi', startDomino); },
  albm() { school('albm', startAlbum); },
  lgcy() { school('lgcy', startLegacy); },
  bike() { school('bike', startBike); },
  groc() { school('groc', startGrocery); },
  store(el) {
    if (S.screen !== 'store') S.storeFrom = S.screen;
    S.scat = el.dataset.v || (S.screen === 'look' ? 'look' : S.scat || 'look');
    S.smsg = null; go('store'); window.scrollTo(0, 0);
  },
  scat(el) { S.scat = el.dataset.v; S.smsg = null; render(); },
  sbuy(el) {
    const r = buy(el.dataset.v);
    if (r.ok && el.dataset.v === 'pk_cities') unlockCities();
    S.smsg = r.ok ? { ok: true, id: el.dataset.v } : { ok: false, why: r.why, id: el.dataset.v };
    keepScroll(() => {});
  },
  sback() { go(S.storeFrom && S.storeFrom !== 'store' ? S.storeFrom : 'home'); },
  scen(el) { saved.profile.scenario = el.dataset.v || null; localStorage.setItem(KEY, JSON.stringify(saved)); keepScroll(() => {}); },
  pace(el) { saved.profile.pace = +el.dataset.v; localStorage.setItem(KEY, JSON.stringify(saved)); keepScroll(() => {}); },
  dream(el) { saved.profile.dream = saved.profile.dream === el.dataset.v ? null : el.dataset.v; localStorage.setItem(KEY, JSON.stringify(saved)); keepScroll(() => {}); },
  tswap(el) { swapTask(+el.dataset.i, who()[1]); render(); },
  // «روح للمهمة»: مهمة لعبة تفتح اللعبة، والباقي يفتح شاشة الحياة
  tgo(el) {
    const x = today(who()[1]).list[+el.dataset.i]; const t = x && taskById(x.id); if (!t) return;
    if (t.kind === 'game') {
      const act = [...chapBtns(t.chap).matchAll(/data-act="([a-z]+)"><span>([^<]*)<\/span>/g)].find(([, , n]) => n.includes(t.text.match(/«([^»]*)»/)?.[1] || '§'))?.[1];
      if (!unlocked(t.chap)) { S.toast = gx(`🔒 فصل ${CH[t.chap].name} للحين مقفل… [كمّل|كمّلي] رحلتك لين توصله`, who()[0]); return go('home'); }
      localStorage.setItem(CHAP_KEY, t.chap);
      if (act && actions[act] && (!BOSS_ACTS.includes(act) || bossOpen(t.chap))) return actions[act]();
      if (act && BOSS_ACTS.includes(act)) S.toast = gx(`👑 الزعيم للحين مقفل… [اكسب|اكسبي] ${ar(BOSS_NEED)} ألعاب من الفصل أول`, who()[0]);
      return go('home');
    }
    if (journeyL()) return actions.jlife();
    if (loadLife()) return actions['continue-life']();
    go('home');
  },
  atab(el) { S.atab = el.dataset.v; S.asel = null; render(); },
  acard(el) { S.asel = S.asel === el.dataset.v ? null : el.dataset.v; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  restart() { S = fresh(); go('name'); },
  'start-life'() { lifeUI.begin(saved.profile, saved.past); window.scrollTo(0, 0); },
  'continue-life'() { lifeUI.open(loadLife()); window.scrollTo(0, 0); },
  back() {
    const i = STEPS.indexOf(S.screen);
    if (S.screen === 'ready' && S.fromSaved) return go('home');
    go(i <= 0 ? 'home' : STEPS[i - 1]);
  },
  next() {
    const i = STEPS.indexOf(S.screen);
    if (S.screen === 'traits') {
      S.analysing = true;
      go('analysis');
      setTimeout(() => { S.analysing = false; render(); }, 1600);
      return;
    }
    if (S.screen === 'place') { S.past = { cash: 0 }; save(); }
    go(STEPS[i + 1]);
  },
  'rand-name'() {
    if (!S.p.gender) S.p.gender = pick(['m', 'f']);
    S.p.name = pick(NAMES[S.p.gender].filter((n) => n !== S.p.name));
    render();
  },
  gender(el) {
    if (S.p.gender !== el.dataset.v) {
      S.p.gender = el.dataset.v;
      S.p.look = defaultLook(S.p.gender, S.p.age);
      S.past = null;
      S.opts = {};
    }
    render();
  },
  stage(el) {
    const s = STAGES.find((x) => x.key === el.dataset.v);
    const mid = { child: 9, teen: 15, youth: 24, adult: 38, elder: 62 }[s.key];
    setAge(mid);
    document.getElementById('age').value = mid;
  },
  look(el) {
    const L = look();
    const { k, v } = el.dataset;
    L[k] = k === 'head' || k === 'acc' ? v || null : k === 'glasses' ? v === '1' : +v;
    S.p.look = L;
    render();
  },
  'rand-look'() { randomLook(); render(); },
  trait(el) {
    const k = el.dataset.v;
    const tr = S.p.traits;
    if (tr.includes(k)) tr.splice(tr.indexOf(k), 1);
    else if (tr.length < 3) tr.push(k);
    else { tr.shift(); tr.push(k); }
    S.past = null;
    render();
  },
  habit(el) { S.p.habit = el.dataset.v; S.past = null; render(); },
  bg(el) { S.p.background = el.dataset.v; S.past = null; render(); },
  region(el) {
    S.p.region = el.dataset.v;
    const R = REGIONS.find((r) => r.key === S.p.region);
    S.p.city = R.places.length === 1 ? R.places[0].name : '';
    S.past = null;
    render();
  },
  city(el) { S.p.city = el.dataset.v; S.past = null; render(); },
  reroll() { newPast(); render(); window.scrollTo(0, 0); },
  opt(el) {
    const k = el.dataset.k;
    const P = S.past;
    const base = { sons: P.sons || 0, daughters: P.daughters || 0, bros: P.info.bros || 0, sis: P.info.sis || 0 };
    const cur = S.opts[k] != null ? S.opts[k] : base[k];
    S.opts[k] = Math.max(0, cur + +el.dataset.d);
    if (k === 'bros' && S.opts.sis == null) S.opts.sis = base.sis;
    if (k === 'sis' && S.opts.bros == null) S.opts.bros = base.bros;
    if (k === 'sons' && S.opts.daughters == null) S.opts.daughters = P.daughters || 0;
    if (k === 'daughters' && S.opts.sons == null) S.opts.sons = P.sons || 0;
    if (k === 'sons' || k === 'daughters') S.opts.married = 'yes';
    keepScroll(newPast);
  },
  optv(el) {
    const k = el.dataset.k;
    S.opts[k] = el.dataset.v;
    if (k === 'married' && el.dataset.v === 'no') { S.opts.sons = 0; S.opts.daughters = 0; }
    if (k === 'married' && el.dataset.v === 'yes') { delete S.opts.sons; delete S.opts.daughters; }
    keepScroll(newPast);
  },
};

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  actions[el.dataset.act]?.(el);
});

// مرة وحدة: اللي لعبوا قبل نظام «لازم تفوز» ما يتأثرون. كل لعبة لعبوها قبل تنحسب فوز
(function migrateWins() {
  const MIG = 'lkm.winsmig.v1';
  if (localStorage.getItem(MIG)) return;
  localStorage.setItem(MIG, '1');
  if (!saved?.profile) return;
  const sv = snapCh();
  for (const [c, key, name, , boss] of GAMES) {
    if (boss) continue;
    const plays = key === '_bath' ? sv.child.plays : sv[c]?.[key]?.plays;
    if (!(plays > 0)) continue;
    const m = [...chapBtns(c).matchAll(/data-act="([a-z]+)"><span>([^<]*)<\/span>/g)].find(([, , t]) => t.includes(name));
    if (m) markWin(c, m[1]);
  }
})();

initSfx();
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {}));
  // إذا نزلت نسخة جديدة، نحدث الصفحة مرة وحدة عشان تطلع على طول
  const hadCtrl = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } });
}
