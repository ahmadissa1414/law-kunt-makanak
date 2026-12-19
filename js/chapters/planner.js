// فصل المدرسة، اللعبة الرابعة: «ليلة الواجبات».
// من العصر للساعة ١٠: [وزع|وزعي] وقتك بين الواجبات والمذاكرة واللعب والعيلة… وبعدين [عش|عيشي] الليلة وشوف وش يصير.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perks, perkHtml, saveSchool } from './school.js';

const SLOTS = 12; // نص ساعة من ٤ العصر
const DINNER = 8; // ٨:٠٠
const slotTime = (i) => { const m = 16 * 60 + i * 30; const h = Math.floor(m / 60) - 12, mm = m % 60; return `${ar(h)}:${mm ? '٣٠' : '٠٠'}`; };

const CARDS = [
  { k: 'math', icon: '📐', name: 'واجب الرياضيات', len: 1, need: true, kind: 'hw' },
  { k: 'eng', icon: '🔤', name: 'واجب الإنجليزي', len: 1, need: true, kind: 'hw' },
  { k: 'study', icon: '📖', name: 'مذاكرة اختبار العلوم', len: 2, need: true, kind: 'study' },
  { k: 'game', icon: '🎮', name: 'بلايستيشن', len: 1, kind: 'fun', many: 3 },
  { k: 'phone', icon: '📱', name: 'جوال', len: 1, kind: 'fun', many: 2 },
  { k: 'sport', icon: '⚽', name: 'تمرين', len: 1, kind: 'sport' },
  { k: 'home', icon: '🧹', name: 'أساعد في البيت', len: 1, kind: 'family' },
  { k: 'tv', icon: '📺', name: 'مسلسل مع العيلة', len: 1, kind: 'family' },
  { k: 'nap', icon: '😴', name: 'قيلولة', len: 1, kind: 'rest' },
];
const EVENTS = [
  { k: 'friend', icon: '📞', who: 'صاحب[ك|تك]', say: '«[تعال|تعالي] نلعب أونلاين! الكل موجود!»', yes: '🎮 يلا!', no: '🙅 عندي واجب' },
  { k: 'bro', icon: '👦', who: 'أخوك الصغير', say: '«ساعدني في واجب الرسم الله يخليك 🥺»', yes: '💛 أبشر', no: '✋ مشغول[|ة]' },
  { k: 'dad', icon: '🛒', who: 'أبوك', say: '«[تعال|تعالي] معي مشوار البقالة، أبي أحد يساعدني.»', yes: '🚗 أجي معك', no: '📚 عندي اختبار' },
  { k: 'power', icon: '💡', who: 'البيت', say: 'الكهرب طفت! 😱', yes: '🔦 أذاكر على كشاف الجوال', no: '⏳ أنتظر ترجع' },
];
const END_SAY = [
  ['maqult', 'ما قلت لك؟ الواجب أول، واللعب بعدين، وتنام مرتاح.'],
  ['areef', 'حيلة: الصعب أول [وانت نشيط|وانتي نشيطة]، والسهل بعدين.'],
  ['qurshain', 'الوقت فلوس! [وانت صرفت|وانتي صرفتي] وقتك صح ولا لا؟'],
  ['jadda', 'زمان ما عندنا بلايستيشن… كنا نذاكر على الفانوس!'],
  ['wasfa', 'النوم ثمان ساعات يقوي الذاكرة، هذا علم مو كلام.'],
  ['law', 'لو كنت أرتب وقتي كذا… كان خلصت الجامعة بدري.'],
  ['trend', '«روتيني بعد المدرسة» 📚🎮 بيكسر الترند!'],
  ['oloom', 'أمك تقول لجاراتها إنك تذاكر لحالك… أنا سمعت.'],
];
const TRAITS = [
  ['planner', '🗓️', '[مخطط|مخططة]', (s) => s.hwDone && s.test >= 80],
  ['procrast', '⏳', '[يأجل|تأجل]', (s) => s.lateStudy],
  ['balanced', '⚖️', '[متوازن|متوازنة]', (s) => s.hwDone && s.fun >= 1 && s.family >= 1 && !s.late],
  ['gamer', '🎮', '[قيمر|قيمرة]', (s) => s.fun >= 4],
  ['kindsib', '💛', '[يساعد|تساعد] [أخوه|أخوها]', (s) => s.helpedBro],
];

export function startPlanner(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const P = perks();
  const momSvg = avatar({ ...defaultLook('f', 40), skin: (opts.look?.skin ?? 1), scarf: 0 }, 54);
  const kidSvg = (mood) => avatar({ ...(opts.look || defaultLook(g, 13)), gender: g, age: 13, mood, glasses: false, acc: null, beard: 0, head: g === 'm' ? 'none' : undefined }, 54);

  root.innerHTML = T(`
  <div class="mg planner">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🌙 ليلة الواجبات</span><span id="pl-clock">🕓 ٤:٠٠</span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="pl-body" id="pl-body"></div>
    <div class="mg-over" id="mg-over"></div>
  </div>`);
  const $ = (s) => root.querySelector(s);
  const $body = $('#pl-body'), $over = $('#mg-over'), $clock = $('#pl-clock');
  if (location.hash.includes('dbg')) window.__plan = () => S;
  let S, timer = 0;

  function reset() {
    clearInterval(timer);
    S = { state: 'plan', slots: Array(SLOTS).fill(null), sel: null, late: false, ev: shuffle2(EVENTS).slice(0, 2), evAt: [3 + Math.floor(Math.random() * 3), pick([7, 9, 10])], cur: -1, log: [], helpedBro: false, dad: false, studyQ: [], done: {} };
    S.slots[DINNER] = { k: 'dinner', icon: '🍽️', name: 'العشا مع العيلة', fixed: true, kind: 'family' };
    const uses = { focus: 'مذاكرتك أقوى', mind: 'تحفظ أسرع', speed: 'تخلص الواجب أسرع', sleepy: 'تنعس بدري 😴', hasty: 'تستعجل في الواجب' };
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card">
      <h2>🌙 ليلة الواجبات</h2>
      <div class="quote"><div class="frame sm">${momSvg}</div><div><b>أمك</b><p>«بكرة عندك اختبار علوم، وواجب رياضيات وإنجليزي! [رتب|رتبي] وقتك من الحين لين الساعة ١٠ وبعدين نوم.»</p></div></div>
      <ul class="mk-rules"><li>👆 [اختار|اختاري] نشاط، وبعدين [اضغط|اضغطي] على الوقت اللي [تبيه|تبينه]</li><li>📖 المذاكرة تاخذ ساعة كاملة (خانتين ورا بعض)</li><li>🧠 المذاكرة بعد اللعب أو متأخر بالليل أضعف</li><li>⚡ بالليل بيصير أشياء ما [تتوقعها|تتوقعينها]!</li></ul>
      ${perkHtml(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="start">🗓️ [أرتب|أرتب] وقتي</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`);
  }
  function shuffle2(a) { return a.slice().sort(() => Math.random() - 0.5); }
  const used = (k) => S.slots.filter((x) => x?.k === k).length / (CARDS.find((c) => c.k === k)?.len || 1);
  function drawPlan() {
    const avail = CARDS.filter((c) => used(c.k) < (c.many || 1));
    $body.innerHTML = T(`
      <div class="pl-cards">${avail.map((c) => `<button class="pl-card ${S.sel === c.k ? 'on' : ''} ${c.need ? 'need' : ''}" data-card="${c.k}"><i>${c.icon}</i><b>${c.name}</b>${c.len > 1 ? '<small>ساعة</small>' : '<small>نص ساعة</small>'}</button>`).join('')}</div>
      <div class="pl-line">${S.slots.map((s, i) => `<button class="pl-slot ${s ? 'full' : ''} ${s?.fixed ? 'fixed' : ''} ${s ? 'k-' + s.kind : ''}" data-slot="${i}"><small>${slotTime(i)}</small>${s ? `<i>${s.icon}</i><b>${s.name}</b>` : '<em>+</em>'}</button>`).join('')}
        <div class="pl-slot bed ${S.late ? 'late' : ''}"><small>${S.late ? '١٢:٠٠' : '١٠:٠٠'}</small><i>😴</i><b>نوم</b></div></div>
      <label class="pl-late"><input type="checkbox" id="pl-late" ${S.late ? 'checked' : ''}> 🦉 [أسهر|أسهر] لين ١٢ (ساعتين زيادة لعب 🎮)</label>
      <div class="mg-actions"><button class="btn big green" data-mg="night" ${CARDS.filter((c) => c.need).every((c) => used(c.k) >= 1) ? '' : 'disabled'}>🌙 يلا نبدأ الليلة</button><small class="mk-small">لازم [تحط|تحطين] الواجبات والمذاكرة أول</small></div>`);
  }
  function place(i) {
    const s = S.slots[i];
    if (s) { if (s.fixed) return; const k = s.k; const c = CARDS.find((x) => x.k === k); // نشيله كله
      if (c.len > 1) { const j = S.slots.findIndex((x) => x === s); for (let q = 0; q < c.len; q++) if (S.slots[j + q] === s) S.slots[j + q] = null; } else S.slots[i] = null;
      return drawPlan(); }
    if (!S.sel) return;
    const c = CARDS.find((x) => x.k === S.sel);
    for (let q = 0; q < c.len; q++) if (i + q >= SLOTS || S.slots[i + q]) return flash('ما فيه وقت كافي هنا!');
    const item = { ...c };
    for (let q = 0; q < c.len; q++) S.slots[i + q] = item;
    if (used(c.k) >= (c.many || 1)) S.sel = null;
    drawPlan();
  }
  function flash(t) { const f = document.createElement('div'); f.className = 'rd-flash'; f.textContent = T(t); $body.appendChild(f); setTimeout(() => f.remove(), 1300); }

  // ---------- الليلة ----------
  function startNight() {
    S.state = 'night';
    if (S.late) { S.slots.push({ k: 'game', icon: '🎮', name: 'سهر 🦉', kind: 'fun', lateNight: true }, { k: 'phone', icon: '📱', name: 'سهر 🦉', kind: 'fun', lateNight: true }); }
    S.cur = -1;
    drawNight();
    timer = setInterval(stepNight, 1100);
  }
  function drawNight(note = '') {
    $body.innerHTML = T(`
      <div class="pl-now">${S.cur >= 0 && S.slots[S.cur] ? `<i>${S.slots[S.cur].icon}</i><b>${S.slots[S.cur].name}</b>` : '<i>🏠</i><b>[رجعت|رجعتي] من المدرسة…</b>'}<div class="frame sm">${kidSvg(note.includes('😴') ? 'sad' : 'happy')}</div></div>
      <p class="pl-note">${note}</p>
      <div class="pl-line small">${S.slots.map((s, i) => `<span class="pl-slot ${s ? 'full k-' + s.kind : ''} ${i === S.cur ? 'now' : ''} ${i < S.cur ? 'past' : ''}"><small>${i < SLOTS ? slotTime(i) : i === SLOTS ? '١٠:٠٠' : '١٠:٣٠'}</small><i>${s ? s.icon : '·'}</i></span>`).join('')}</div>`);
  }
  // قوة المذاكرة في هالخانة
  function focusAt(i) {
    let f = 1;
    const prev = S.slots[i - 1];
    if (prev?.kind === 'fun') f -= 0.3;
    if (prev?.kind === 'sport' || prev?.kind === 'rest') f += 0.15;
    if (i >= 10) f -= 0.25;
    if (i >= 9 && P.has('sleepy')) f -= 0.2;
    if (P.has('focus')) f += 0.1;
    if (P.has('mind')) f += 0.05;
    return Math.max(0.3, Math.min(1.25, f));
  }
  function stepNight() {
    if (S.state !== 'night') return;
    S.cur++;
    $clock.textContent = `🕓 ${S.cur < SLOTS ? slotTime(S.cur) : S.cur === SLOTS ? '١٠:٠٠' : '١٠:٣٠'}`;
    if (S.cur >= S.slots.length) { clearInterval(timer); return setTimeout(finish, 600); }
    // حدث؟
    const ei = S.evAt.indexOf(S.cur);
    if (ei >= 0 && S.ev[ei]) { clearInterval(timer); return showEvent(S.ev[ei]); }
    doSlot();
  }
  function doSlot(note) {
    const s = S.slots[S.cur];
    let msg = note || '';
    if (s) {
      if (s.kind === 'study') { const f = focusAt(S.cur) * (s.weak ? 0.6 : 1); S.studyQ.push(f); if (!msg) msg = f >= 1 ? '🧠 تركيز عالي! المعلومات داخلة' : f >= 0.7 ? '📖 تمام… بس مو مية بالمية' : '😵 المخ تعبان، ما دخل شي كثير'; }
      if (s.kind === 'hw') { S.done[s.k] = true; if (!msg) msg = P.has('hasty') && Math.random() < 0.4 ? '✏️ [خلصته|خلصتيه] بسرعة… فيه أخطاء شوي' : '✏️ [خلصت|خلصتي] الواجب ✔️'; if (msg.includes('أخطاء')) S.sloppy = true; }
      if (s.kind === 'fun' && !msg) msg = pick(['🎮 هههه فزت!', '📱 الوقت طار [وانت|وانتي] على الجوال!', '🎮 جولة وحدة بس… صارت خمس']);
      if (s.kind === 'family' && !msg) msg = s.k === 'dinner' ? '🍽️ العشا مع العيلة، أبوك يسولف عن شغله 😄' : s.k === 'tv' ? '📺 ضحكتوا كلكم على المسلسل' : '🧹 أمك: «الله يرضى عليك!» 💛';
      if (s.kind === 'sport' && !msg) msg = '⚽ نشاط! المخ صحصح';
      if (s.kind === 'rest' && !msg) msg = '😴 قيلولة… صحيت منتعش[|ة]';
    } else if (!msg) msg = pick(['🤷 فاضي[|ة]… [قعدت|قعدتي] تطالع السقف', '🛋️ وقت ضايع على الكنبة']);
    S.log.push(msg);
    drawNight(msg);
  }
  function showEvent(ev) {
    S.state = 'event';
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card"><h2>${ev.icon} ${ev.who}</h2><p>${ev.say}</p>
      <div class="mg-opts two"><button class="btn big" data-mg="ev" data-v="1">${ev.yes}</button><button class="btn big" data-mg="ev" data-v="0">${ev.no}</button></div></div>`);
    S.curEv = ev;
  }
  function evPick(yes) {
    const ev = S.curEv; S.curEv = null;
    $over.className = 'mg-over'; $over.innerHTML = '';
    S.state = 'night';
    let note = '';
    const replace = (item) => { const old = S.slots[S.cur]; if (old?.fixed) return false; if (old?.len > 1) { for (let q = 0; q < S.slots.length; q++) if (S.slots[q] === old) S.slots[q] = q === S.cur ? item : { ...old, len: 1, weak: true, name: old.name + ' (نص)' }; } else S.slots[S.cur] = item; return true; };
    if (ev.k === 'friend') { if (yes) { replace({ k: 'game', icon: '🎮', name: 'أونلاين مع صاحبك', kind: 'fun' }); note = '🎮 الشباب فرحوا فيك… بس الوقت راح'; } else note = '💪 [قلت|قلتي] لا… صاحبك زعل شوي بس احترمك'; }
    if (ev.k === 'bro') { if (yes) { S.helpedBro = true; replace({ k: 'bro', icon: '👦', name: 'ساعدت أخوي', kind: 'family' }); note = '💛 أخوك رسم أحلى بيت في الدنيا!'; } else note = '😢 أخوك راح يبكي لأمه'; }
    if (ev.k === 'dad') { if (yes) { S.dad = true; replace({ k: 'dad', icon: '🛒', name: 'مشوار مع أبوي', kind: 'family' }); note = '🚗 أبوك عزمك على آيسكريم 🍦'; } else note = '🙂 أبوك: «زين، [ذاكر|ذاكري] زين.»'; }
    if (ev.k === 'power') { const s = S.slots[S.cur]; if (yes) { if (s) s.weak = true; note = '🔦 [ذاكرت|ذاكرتي] على الكشاف… عيونك تعبت'; } else { replace({ k: 'dark', icon: '🕯️', name: 'الكهرب طافية', kind: 'rest' }); note = '🕯️ [قعدت|قعدتي] مع العيلة على الشموع'; } }
    doSlot(note);
    timer = setInterval(stepNight, 1100);
  }

  // ---------- النتيجة ----------
  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const studyN = S.studyQ.length;
    const test = Math.round(Math.min(100, (S.studyQ.reduce((a, b) => a + b, 0) / 2) * 100 * (studyN ? 1 : 0) + (P.has('mind') ? 5 : 0)));
    const hwDone = !!(S.done.math && S.done.eng);
    const fun = S.slots.filter((s) => s?.kind === 'fun').length;
    const family = S.slots.filter((s) => s?.kind === 'family').length;
    const lateStudy = S.slots.findIndex((s) => s?.kind === 'study') >= DINNER;
    const sleepH = S.late ? 6 : 8;
    const grade = Math.round(test / 5);
    const st = { hwDone, test, lateStudy, fun, family, late: S.late, helpedBro: S.helpedBro };
    const got = TRAITS.filter((x) => x[3](st));
    const score = Math.max(0, test * 3 + (hwDone ? 150 : 0) + family * 30 + Math.min(fun, 2) * 25 - (S.late ? 80 : 0) - (S.sloppy ? 30 : 0));
    const best = saveSchool('plan', score, got.map((x) => x[0]), { lastTest: test });
    const [nk, line] = pick(END_SAY);
    const n = NARRATORS[nk];
    const R = [
      hwDone ? `✏️ الواجبات كاملة${S.sloppy ? ' (فيها أخطاء من الاستعجال)' : ''} ✔️` : `✏️ ناقص: ${[!S.done.math && 'الرياضيات', !S.done.eng && 'الإنجليزي'].filter(Boolean).join(' و')} ❌`,
      `📖 اختبار العلوم: ${ar(grade)} من ٢٠`,
      `😴 [نمت|نمتي] ${ar(sleepH)} ساعات${S.late ? ' بس… عيونك حمرا 🦉' : ' 👌'}`,
      `🎮 وقت اللعب: ${ar(fun * 30)} دقيقة`,
      `👪 وقت العيلة: ${ar(family * 30)} دقيقة`,
    ];
    if (S.helpedBro) R.push('💛 [ساعدت|ساعدتي] أخوك');
    if (S.dad) R.push('🍦 [رحت|رحتي] مشوار مع أبوك');
    const tier = hwDone && test >= 75 ? 'win' : 'lose';
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card ${tier}">
      <h2>☀️ الصبح…</h2>
      <div class="quote"><div class="frame sm">${momSvg}</div><div><b>أمك</b><p>«${tier === 'win' ? 'ما شاء الله! واجباتك كاملة ونمت بوقتك، الله يوفقك اليوم.' : !hwDone ? 'الواجب ناقص؟! وش كنت [تسوي|تسوين] أمس؟' : 'مذاكرتك أمس ما كانت كافية… المرة الجاية [رتب|رتبي] أحسن.'}»</p></div></div>
      <div class="qz-grade"><b>${ar(grade)}</b><small>من ٢٠ في العلوم</small></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 ليلة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
    </div>`);
  }

  root.addEventListener('click', (e) => {
    const card = e.target.closest('[data-card]');
    if (card && S.state === 'plan') { S.sel = S.sel === card.dataset.card ? null : card.dataset.card; return drawPlan(); }
    const slot = e.target.closest('[data-slot]');
    if (slot && S.state === 'plan') return place(+slot.dataset.slot);
    if (e.target.id === 'pl-late') { S.late = e.target.checked; return drawPlan(); }
    const b = e.target.closest('[data-mg]');
    if (!b || b.disabled) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'start') { $over.className = 'mg-over'; $over.innerHTML = ''; drawPlan(); }
    if (a === 'night' && S.state === 'plan') startNight();
    if (a === 'ev' && S.state === 'event') evPick(b.dataset.v === '1');
  });
  function stop(exit) { clearInterval(timer); if (exit) opts.onExit?.(); }
  reset();
  return { stop, debug: () => S };
}
