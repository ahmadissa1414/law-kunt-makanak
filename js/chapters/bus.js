// فصل الطفولة، اللعبة الخامسة (للاثنين): «الباص جاء!».
// ألعاب صغيرة ورا بعض قبل ما يوصل أبو صالح: الصحيان، والفرشاة، واللبس، والشنطة، والفطور، والجزمة، والحمام، والركضة.
// اختيارات الليلة اللي قبل لها نتيجة: السهر يخلي كل شي أبطأ، وتجهيز الشنطة يشيل مهمتها.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const BUS = 75;

const SUBJECTS = [['📐', 'رياضيات'], ['🔬', 'علوم'], ['📖', 'لغتي'], ['🔤', 'إنجليزي'], ['📗', 'قرآن'], ['🎨', 'فنية'], ['🌍', 'اجتماعيات']];
const TOYS = [['🧸', 'دبدوب'], ['🎮', 'بلايستيشن'], ['🪀', 'يويو'], ['🚗', 'سيارة لعبة']];
const SHOE_COLORS = [['#4aa3df', 'الأزرق'], ['#e2574c', 'الأحمر'], ['#8cc45a', 'الأخضر'], ['#f0a742', 'البرتقالي']];

const MOM = ['يا %n%! الباص!', 'أبو صالح على وصول!', 'لا [تنسى|تنسين] الفطور!', 'الساعة كم يا %n%؟!', 'يلا يلا يلا!', '[أسرع|أسرعي] شوي!'];
const ABU_SALEH = ['صباح الخير يا بطل[|ة]! 🚌', 'يلا يلا، [اركب|اركبي]!', 'ما شاء الله، أول واحد اليوم!', 'كادني أمشي… الحمدلله [لحقت|لحقتي]!'];
const MODS = [
  { key: 'early', icon: '⏩', name: 'أبو صالح بدري!', desc: 'الباص بيوصل قبل وقته بعشر ثواني!' },
  { key: 'pe', icon: '🏃', name: 'اليوم رياضة!', desc: 'لا [تنسى|تنسين] لبس الرياضة.' },
  { key: 'pencil', icon: '✏️', name: 'وين المقلمة؟', desc: 'أخوك أخذ مقلمتك… [دوّرها|دوّريها] وحطها بالشنطة.' },
  { key: 'rain', icon: '🌧️', name: 'مطر!', desc: 'السما تمطر اليوم. [تذكر|تذكري] المظلة.' },
];

const END_SAY = {
  win: [
    ['maqult', 'ما قلت لك؟ اللي يجهز شنطته من الليل يرتاح الصبح.'],
    ['qurshain', '[لحقت|لحقتي] الباص و[وفرت|وفرتي] على أبوك البنزين. أحسنت!'],
    ['jadda', 'زمان كنا نمشي للمدرسة ساعة… والحين الباص يجيكم لين الباب؟'],
    ['wasfa', 'النوم بدري سر الصباح الحلو. [صدقني|صدقيني].'],
    ['areef', 'حيلة محترفين: [حط|حطي] ملابسك جنب السرير من الليل.'],
    ['trend', '«روتيني الصباحي في ٧٥ ثانية»… ترند!'],
    ['law', 'لو كنت أصحى زيك أيام المدرسة، كان صرت مدير.'],
    ['oloom', 'أبو صالح يقول إنك أول واحد طلع للباص. سمعته بنفسي.'],
  ],
  lose: [
    ['maqult', 'ما قلت لك؟ «خمس دقايق بس» عمرها ما كانت خمس دقايق.'],
    ['law', 'لو [نمت|نمتي] بدري أمس… بس يلا.'],
    ['qurshain', 'أبوك بيوديك بالسيارة؟ البنزين على حسابك!'],
    ['jadda', 'لا [تزعل|تزعلين]، أبوك مرة فاته الباص وراح المدرسة على حمار. صدق.'],
    ['trend', 'أبوك بثوب النوم عند بوابة المدرسة؟ هذا ترند الحارة!'],
    ['wasfa', 'أهم شي الفطور، المخ ما يشتغل بدونه يا [حبيبي|حبيبتي].'],
    ['areef', 'المرة الجاية [جهز|جهزي] كل شي من الليل. نصيحة خبير.'],
    ['oloom', 'المديرة شافت أبوك بالبيجامة… أنا ما قلت شي.'],
  ],
};

const TRAITS = [
  ['organized', '📋', '[منظم|منظمة]', (s) => s.bagReady || s.bagPerfect],
  ['heavy', '😴', '[نومه ثقيل|نومها ثقيل]', (s) => s.snooze > 0 || s.late],
  ['quick', '⚡', 'سريع[|ة] البديهة', (s) => s.caught && s.left >= 15 && !s.skips],
  ['neat', '✨', '[مرتب|مرتبة]', (s) => s.dressPerfect && s.brushOk],
  ['lazy', '🛌', '[كسلان|كسلانة] الصباح', (s) => s.skips >= 2 || !s.caught],
  ['early', '🌙', '[ينام|تنام] بدري', (s) => !s.late && s.caught],
  ['kindbro', '💛', '[قلبه|قلبها] طيب', (s) => s.byeBro],
];

const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function startBus(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const look0 = { ...(opts.look || defaultLook(g, 9)), gender: g, age: 9, glasses: false, acc: null, beard: 0 };
  if (g === 'm') look0.head = 'none';
  const kid = (mood = 'happy', size = 110) => avatar({ ...look0, mood }, size);
  const momAv = avatar({ ...defaultLook('f', 36), skin: look0.skin ?? 1, scarf: 4 }, 54);
  const dadAv = avatar({ ...defaultLook('m', 40), skin: look0.skin ?? 1, head: 'none' }, 54);
  const abuSaleh = avatar({ ...defaultLook('m', 50), skin: 2, head: 'shemagh', beard: 2 }, 54);

  root.innerHTML = gx(`
  <div class="mg bus">
    <div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span>⏰ <b id="bs-clock">٦:٣٠</b></span>
      <span class="bs-road"><em>🏠</em><i id="bs-bus">🚌</i></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <div class="bs-top" id="bs-top"></div>
    <div class="bs-stage" id="bs-stage"></div>
    <div class="bs-foot"><p class="bs-mom" id="bs-mom"></p><button class="btn pill bs-skip" id="bs-skip" data-mg="skip" hidden>⏭️ [تخطى|تخطي]</button></div>
    <div class="mg-over" id="mg-over"></div>
  </div>`, g);

  const $top = root.querySelector('#bs-top');
  const $stage = root.querySelector('#bs-stage');
  const $mom = root.querySelector('#bs-mom');
  const $skip = root.querySelector('#bs-skip');
  const $clock = root.querySelector('#bs-clock');
  const $bus = root.querySelector('#bs-bus');
  const $mod = root.querySelector('#mg-mod');
  const $over = root.querySelector('#mg-over');
  const $mg = root.querySelector('.mg');

  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  const forcedTasks = (location.hash.match(/tasks=([\w,]+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__bus = () => S;
  let S;
  function reset() {
    S = { state: 'night', t: 0, busAt: BUS, late: false, bagReady: false, mod: null, tasks: [], ti: -1, cur: null, R: {}, snooze: 0, skips: 0, byeBro: false, momT: 6, taskT: 0, yawnT: 9 };
    $mod.textContent = '';
    $top.innerHTML = ''; $stage.innerHTML = ''; $mom.textContent = '';
    $mg.classList.remove('sleepy');
    showNight();
  }
  function showNight() {
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card bs-night">
        <h2>🌙 الليلة اللي قبل</h2>
        <p>بكرة مدرسة، وأبو صالح يمر الساعة ٦:٤٥ بالضبط.</p>
        <h3>وش [بتسوي|بتسوين] الحين؟</h3>
        <div class="mg-opts two"><button class="btn big ${S.late === false ? 'green' : ''}" data-mg="sleep" data-v="0">😴 أنام بدري</button><button class="btn big ${S.late ? 'green' : ''}" data-mg="sleep" data-v="1">🎮 أسهر شوي…</button></div>
        <h3>والشنطة؟</h3>
        <div class="mg-opts two"><button class="btn big ${S.bagReady ? 'green' : ''}" data-mg="bagnow" data-v="1">🎒 أجهزها الحين</button><button class="btn big ${!S.bagReady ? 'green' : ''}" data-mg="bagnow" data-v="0">🥱 الصبح أجهزها</button></div>
        <div class="mg-actions"><button class="btn big green" data-mg="morning">☀️ تصبح[|ين] على خير</button><button class="btn pill" data-mg="exit">رجوع</button></div>
      </div>`);
  }
  function startMorning() {
    S.mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    if (S.mod?.key === 'early') S.busAt = BUS - 10;
    let pool = ['brush', 'dress', 'bag', 'food', 'shoes', 'wc'];
    if (S.bagReady) pool = pool.filter((x) => x !== 'bag');
    let mid = shuffle(pool).slice(0, 3);
    if (S.mod?.key === 'pe' && !mid.includes('dress')) mid[0] = 'dress';
    if (S.mod?.key === 'pencil' && !S.bagReady && !mid.includes('bag')) mid[0] = mid[0] === 'dress' && S.mod?.key === 'pe' ? mid[1] : 'bag';
    if (S.mod?.key === 'pencil' && S.bagReady) S.mod = MODS[0], S.busAt = BUS - 10;
    S.tasks = forcedTasks ? forcedTasks.split(',').filter((x) => TASKS[x]) : ['wake', ...mid, 'run'];
    if (S.mod) $mod.textContent = `${S.mod.icon} ${gx(S.mod.name, g)}`;
    $mg.classList.toggle('sleepy', S.late);
    $over.className = 'mg-over'; $over.innerHTML = '';
    S.state = 'play';
    nextTask();
    if (S.mod) momSay(`${S.mod.icon} ${S.mod.name}: ${S.mod.desc}`, 4);
  }

  // ---------- أدوات ----------
  const SL = () => (S.late ? 1.35 : 1);
  function momSay(txt, hold = 2.8) { $mom.textContent = T(txt); $mom.classList.remove('pop'); void $mom.offsetWidth; $mom.classList.add('pop'); S.momHold = hold; }
  function done(id, res) {
    if (S.state !== 'play' || S.cur?.id !== id) return;
    S.R[id] = res;
    S.cur = null;
    $skip.hidden = true;
    $stage.innerHTML = `<div class="bs-ok">${res.skip ? '⏭️' : res.ok ? '✔️' : '😅'}</div>`;
    setTimeout(() => { if (S.state === 'play') nextTask(); }, 550);
  }
  function nextTask() {
    S.ti++;
    if (S.ti >= S.tasks.length) return finish(true);
    const id = S.tasks[S.ti];
    const tk = TASKS[id];
    S.cur = { id, tick: null };
    S.taskT = 0;
    $top.innerHTML = T(`<div class="bs-dots">${S.tasks.map((x, i) => `<i class="${i < S.ti ? 'd' : i === S.ti ? 'c' : ''}"></i>`).join('')}</div><h2>${tk.title}</h2><p>${tk.hint}</p>`);
    $stage.innerHTML = '';
    tk.mount($stage, S.cur);
  }
  const H = (s) => T(s);
  const on = (el, ev, fn) => el.addEventListener(ev, fn);

  // ---------- المهام ----------
  const TASKS = {
    wake: {
      title: '⏰ [اصحى|اصحي]!', hint: '[اضغط|اضغطي] على المنبه بسرعة، وبعدين [اسحب|اسحبي] البطانية لفوق',
      mount(st, cur) {
        let taps = 0; const need = Math.round(7 * SL()); let phase = 'alarm'; let snoozed = false;
        st.innerHTML = H(`<div class="bs-bed">
          <button class="bs-alarm shake" id="al">⏰</button>
          <div class="bs-sleeper">${kid('sad', 96)}<span class="zz">💤</span></div>
          <div class="bs-blanket" id="bl"><span>[اسحب|اسحبي] البطانية ⬆️</span></div>
          <button class="btn pill bs-snooze" id="sn">😴 خمس دقايق بس…</button></div>`);
        const al = st.querySelector('#al'), bl = st.querySelector('#bl'), sn = st.querySelector('#sn');
        on(al, 'pointerdown', (e) => {
          e.preventDefault();
          if (phase !== 'alarm') return;
          taps++; al.style.transform = `scale(${1 - taps / need * 0.4}) rotate(${(taps % 2 ? 1 : -1) * 12}deg)`;
          if (taps >= need) { phase = 'blanket'; al.textContent = '🔕'; al.classList.remove('shake'); bl.classList.add('go'); sn.hidden = true; }
        });
        let y0 = null;
        on(bl, 'pointerdown', (e) => { if (phase !== 'blanket') return; y0 = e.clientY; try { bl.setPointerCapture(e.pointerId); } catch { /* */ } });
        on(bl, 'pointermove', (e) => {
          if (y0 === null) return;
          const dy = Math.min(0, e.clientY - y0);
          bl.style.transform = `translateY(${dy}px)`;
          if (dy < -70) { y0 = null; st.querySelector('.bs-sleeper').innerHTML = kid('happy', 96); done('wake', { ok: !snoozed, snooze: snoozed }); }
        });
        on(bl, 'pointerup', () => { y0 = null; bl.style.transform = ''; });
        on(sn, 'click', () => { snoozed = true; S.snooze++; S.t += 8; sn.hidden = true; momSay('يا %n%!! «خمس دقايق» صارت عشر!'); });
      },
    },
    brush: {
      title: '🪥 الفرشاة', hint: '[حرك|حركي] إصبعك يمين ويسار على الأسنان',
      mount(st) {
        const need = Math.round(14 * SL()); let n = 0, lastX = null, dir = 0, acc = 0;
        st.innerHTML = `<div class="bs-mouth" id="mo"><div class="teeth">${'<i></i>'.repeat(8)}</div>${Array.from({ length: 6 }, (_, i) => `<b class="spot" style="left:${10 + i * 14}%;top:${i % 2 ? 58 : 18}%"></b>`).join('')}<span class="brush" id="br">🪥</span></div><div class="bs-meter"><i id="me"></i></div>`;
        const mo = st.querySelector('#mo'), br = st.querySelector('#br'), me = st.querySelector('#me');
        const spots = [...st.querySelectorAll('.spot')];
        on(mo, 'pointerdown', (e) => { e.preventDefault(); lastX = e.clientX; try { mo.setPointerCapture(e.pointerId); } catch { /* */ } });
        on(mo, 'pointermove', (e) => {
          if (lastX === null) return;
          const r = mo.getBoundingClientRect();
          br.style.left = `${clamp((e.clientX - r.left) / r.width * 100, 5, 90)}%`;
          const dx = e.clientX - lastX; lastX = e.clientX;
          const d = Math.sign(dx);
          if (d && d !== dir) { if (acc > 22) { n++; const k = Math.floor(n / need * spots.length); spots.slice(0, k).forEach((s) => s.classList.add('gone')); me.style.width = `${Math.min(100, n / need * 100)}%`; if (Math.random() < 0.5) bubble(mo); } dir = d; acc = 0; }
          acc += Math.abs(dx);
          if (n >= need) { lastX = null; mo.classList.add('shine'); done('brush', { ok: true }); }
        });
        on(mo, 'pointerup', () => { lastX = null; });
        function bubble(el) { const b = document.createElement('em'); b.textContent = '🫧'; b.style.left = `${20 + Math.random() * 60}%`; el.appendChild(b); setTimeout(() => b.remove(), 700); }
      },
    },
    dress: {
      title: '👕 اللبس', hint: '[البس|البسي] بالترتيب الصح',
      mount(st) {
        const pe = S.mod?.key === 'pe';
        const uni = g === 'f' ? ['👗', 'المريول'] : ['🥼', 'الثوب'];
        const seq = [['🎽', 'الفنيلة'], g === 'f' ? ['👖', 'البنطلون'] : ['🩳', 'السروال'], pe ? ['👕', 'لبس الرياضة'] : uni, ['🧦', 'الشراب']];
        const decoys = [['🛌', 'البيجامة'], ...(pe ? [uni] : [])];
        let k = 0, miss = 0;
        st.innerHTML = H(`${pe ? '<p class="bs-note">🏃 اليوم رياضة!</p>' : ''}<div class="bs-dress"><div class="bs-kid">${kid('happy', 110)}<div class="worn" id="wn"></div></div>
          <div class="bs-items">${shuffle([...seq, ...decoys]).map(([e, n]) => `<button class="bs-item" data-n="${n}"><i>${e}</i>${n}</button>`).join('')}</div></div>`);
        const wn = st.querySelector('#wn');
        for (const b of st.querySelectorAll('.bs-item')) on(b, 'click', () => {
          const n = b.dataset.n;
          if (n === seq[k][1]) { b.disabled = true; b.classList.add('on'); wn.insertAdjacentHTML('beforeend', `<i>${seq[k][0]}</i>`); k++; if (k >= seq.length) done('dress', { ok: miss === 0, miss }); return; }
          miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
          if (n === 'البيجامة') momSay('[بتروح|بتروحين] المدرسة بالبيجامة؟! 😂');
          else if (pe && n === uni[1]) momSay('اليوم رياضة! [نسيت|نسيتي]؟');
          else momSay(`${n} قبل ${seq[k][1]}؟! 🤦`);
        });
      },
    },
    bag: {
      title: '🎒 الشنطة', hint: '[احفظ|احفظي] جدول اليوم، و[حط|حطي] كتبه بس',
      mount(st) {
        const today = shuffle(SUBJECTS).slice(0, 3);
        const other = shuffle(SUBJECTS.filter((x) => !today.includes(x))).slice(0, 2);
        const toys = shuffle(TOYS).slice(0, 2);
        const pencil = S.mod?.key === 'pencil';
        const need = [...today, ...(pencil ? [['✏️', 'المقلمة']] : [])];
        const items = shuffle([...need, ...other, ...toys]);
        const inBag = new Set();
        const schedule = () => `<div class="bs-sched"><b>📅 جدول اليوم</b>${today.map(([e, n]) => `<span>${e} ${n}</span>`).join('')}${pencil ? '<span>✏️ المقلمة!</span>' : ''}</div>`;
        st.innerHTML = H(schedule() + '<div class="bs-count" id="cd"></div>');
        let left = 2.6 / SL();
        const cd = st.querySelector('#cd');
        S.cur.tick = (dt) => {
          if (left <= 0) return;
          left -= dt; cd.textContent = ar(Math.ceil(left));
          if (left <= 0) shelf();
        };
        function shelf() {
          st.innerHTML = H(`<div class="bs-shelf">${items.map(([e, n]) => `<button class="bs-item" data-n="${n}"><i>${e}</i>${n}</button>`).join('')}</div>
            <div class="bs-bag" id="bg">🎒 <span id="bi"></span></div>
            <div class="bs-row"><button class="btn pill" id="pk">👀 الجدول (-٣ث)</button><button class="btn big green" id="cl">✔️ [قفّلت|قفّلتي] الشنطة</button></div>`);
          const bi = st.querySelector('#bi');
          const redraw = () => { bi.textContent = [...inBag].map((n) => items.find((x) => x[1] === n)[0]).join(' '); };
          for (const b of st.querySelectorAll('.bs-item')) on(b, 'click', () => { const n = b.dataset.n; if (inBag.has(n)) inBag.delete(n); else inBag.add(n); b.classList.toggle('on', inBag.has(n)); redraw(); });
          on(st.querySelector('#pk'), 'click', (e) => { S.t += 3; const el = e.currentTarget; el.disabled = true; momSay(today.map(([, n]) => n).join('، ') + (pencil ? '، والمقلمة' : ''), 2.5); });
          on(st.querySelector('#cl'), 'click', () => {
            const missing = need.filter(([, n]) => !inBag.has(n)).map(([, n]) => n);
            const wrong = [...inBag].filter((n) => !need.some(([, m]) => m === n));
            done('bag', { ok: !missing.length && !wrong.length, missing, wrong });
          });
        }
      },
    },
    food: {
      title: '🥪 الفطور', hint: '[اضغط|اضغطي] على الساندويتش، ولا [تخلي|تخلين] الحليب ينكب!',
      mount(st) {
        const need = Math.round(7 * SL()); let bites = 0, cup = 10, spilled = false;
        st.innerHTML = `<div class="bs-table"><button class="bs-sand" id="sw">🥪</button><button class="bs-cup" id="cp">🥛</button><div class="bs-edge"></div></div><div class="bs-meter"><i id="me"></i></div>`;
        const sw = st.querySelector('#sw'), cp = st.querySelector('#cp'), me = st.querySelector('#me');
        on(sw, 'pointerdown', (e) => {
          e.preventDefault(); bites++;
          sw.style.clipPath = `inset(0 ${bites / need * 85}% 0 0)`; me.style.width = `${bites / need * 100}%`;
          sw.classList.remove('bite'); void sw.offsetWidth; sw.classList.add('bite');
          if (bites >= need) done('food', { ok: !spilled, spilled });
        });
        on(cp, 'pointerdown', (e) => { e.preventDefault(); if (!spilled) cup = 8; });
        S.cur.tick = (dt) => {
          if (spilled) return;
          cup += dt * 13 * SL();
          cp.style.left = `${cup}%`;
          if (cup > 84) { spilled = true; cp.textContent = '💦'; cp.classList.add('fall'); momSay('الحليب انكب! 😱 كمل الساندويتش بسرعة'); }
        };
      },
    },
    shoes: {
      title: '👟 الجزمة', hint: '[لقّ|لقّي] فردتين جزمتك',
      mount(st) {
        const [mine, mineName] = pick(SHOE_COLORS);
        const other = pick(SHOE_COLORS.filter((x) => x[0] !== mine))[0];
        const cards = shuffle([
          { e: '👟', c: mine, me: true }, { e: '👟', c: mine, me: true },
          { e: '👟', c: other, who: 'هذي جزمة أخوك!' }, { e: '👟', c: other, who: 'هذي جزمة أخوك!' },
          { e: '👞', c: '#7a5a43', who: 'هذي جزمة أبوك! 😂 [رجلك|رجلك] تسبح فيها' }, { e: '👞', c: '#7a5a43', who: 'جزمة أبوك مرة ثانية؟!' },
          { e: '👠', c: '#d35d8a', who: 'جزمة أمك؟! 👠' }, { e: '🩴', c: mine, who: 'زنوبة؟! للمدرسة؟ 😅' },
        ]);
        let got = 0, miss = 0;
        st.innerHTML = H(`<p class="bs-note">جزمتك: 👟 <b style="color:${mine}">${mineName}</b></p><div class="bs-shoes">${cards.map((c, i) => `<button class="bs-shoe" data-i="${i}"><i>${c.e}</i><b style="background:${c.c}"></b></button>`).join('')}</div>`);
        for (const b of st.querySelectorAll('.bs-shoe')) on(b, 'click', () => {
          const c = cards[+b.dataset.i];
          if (c.me) { b.disabled = true; b.classList.add('on'); got++; if (got === 2) done('shoes', { ok: miss === 0, miss }); }
          else { miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); momSay(c.who); }
        });
      },
    },
    wc: {
      title: '🚪 الحمام', hint: 'الحمام مشغول! وش [بتسوي|بتسوين]؟',
      mount(st) {
        st.innerHTML = H(`<div class="bs-door">🚪<span>مشغول… 🎵 أبوك يغني</span></div>
          <div class="bs-row"><button class="btn big" id="wt">⏳ [أنتظر|أنتظر] (٦ث)</button><button class="btn big green" id="go">🏃 الحمام الثاني</button></div>`);
        on(st.querySelector('#wt'), 'click', () => {
          S.t += 6;
          st.innerHTML = `<div class="quote"><div class="frame sm">${dadAv}</div><div><b>أبوك</b><p>${H('«صباح الخير! 😄 تأخرت عليك؟ كنت أخلص الكوبليه.»')}</p></div></div>`;
          setTimeout(() => done('wc', { ok: true, waited: true }), 900);
        });
        on(st.querySelector('#go'), 'click', () => {
          let steps = 0, wakes = 0, asleep = true, sw = 1;
          st.innerHTML = H(`<p class="bs-note">القطوة نايمة في الممر… [امش|امشي] بس وهي نايمة 🤫</p><div class="bs-cat" id="ct">😴🐈</div><div class="bs-meter"><i id="me"></i></div><div class="bs-row"><button class="btn big green" id="st">🤫 خطوة</button></div>`);
          const ct = st.querySelector('#ct'), me = st.querySelector('#me');
          S.cur.tick = (dt) => { sw -= dt; if (sw <= 0) { asleep = !asleep; sw = asleep ? 0.9 + Math.random() * 0.9 : 0.6 + Math.random() * 0.6; ct.textContent = asleep ? '😴🐈' : '😼🐈'; ct.classList.toggle('awake', !asleep); } };
          on(st.querySelector('#st'), 'click', () => {
            if (asleep) { steps++; me.style.width = `${steps / 4 * 100}%`; if (steps >= 4) done('wc', { ok: wakes === 0, wakes }); }
            else { wakes++; S.t += 1.5; momSay('مياااو! 🐈 صحّت البيت كله!'); }
          });
        });
      },
    },
    run: {
      title: '🏃 الباص برا!', hint: '[اضغط|اضغطي] يسار ويمين بالتناوب عشان [تنزل|تنزلين] الدرج',
      mount(st) {
        const need = Math.round(16 * SL()); let n = 0, last = null, lock = 0, held = false, broDone = false, umb = null;
        const rain = S.mod?.key === 'rain';
        st.innerHTML = H(`<div class="bs-stairs"><div class="bs-track"><i id="me"></i><span id="kd">${kid('happy', 54)}</span><em>🚪</em></div><div class="bs-hold" id="hd" hidden><b>👦 «خذني معك!»</b><button class="btn big green" id="by">👋 باي حبيبي، أرجع لك بعدين</button></div></div>
          <div class="bs-row feet"><button class="bs-foot-b" id="fl">👣<small>يسار</small></button><button class="bs-foot-b" id="fr">👣<small>يمين</small></button></div>`);
        const me = st.querySelector('#me'), kd = st.querySelector('#kd'), hd = st.querySelector('#hd');
        const step = (side) => {
          if (lock > 0 || held) return;
          if (side === last) { lock = 0.5; momSay('[تعثرت|تعثرتي]! 😵 بالتناوب!', 1.2); last = null; return; }
          last = side; n++;
          const p = Math.min(1, n / need);
          me.style.width = `${p * 100}%`; kd.style.left = `${p * 88}%`;
          if (n === Math.floor(need / 2) && !broDone) { held = true; hd.hidden = false; }
          if (n >= need) {
            if (rain && umb === null) {
              st.querySelector('.bs-row').innerHTML = H('<button class="btn big green" id="u1">☂️ آخذ المظلة</button><button class="btn big" id="u0">🏃 بدونها</button>');
              on(st.querySelector('#u1'), 'click', () => { umb = true; S.t += 1; done('run', { ok: true, umb: true }); });
              on(st.querySelector('#u0'), 'click', () => { umb = false; done('run', { ok: true, umb: false }); });
              return;
            }
            done('run', { ok: true });
          }
        };
        const bind = (el, s) => on(el, 'pointerdown', (e) => { e.preventDefault(); step(s); });
        bind(st.querySelector('#fl'), 'L'); bind(st.querySelector('#fr'), 'R');
        on(st.querySelector('#by'), 'click', () => { held = false; broDone = true; S.byeBro = true; hd.hidden = true; momSay('أخوك: «باي! 👋 جيب لي حلاوة»', 1.6); });
        let holdT = 0;
        S.cur.tick = (dt) => { if (lock > 0) lock -= dt; if (held) { holdT += dt; if (holdT > 2.5) { held = false; broDone = true; hd.hidden = true; momSay('أخوك فكّك أخيراً… وهو يبكي 😭', 1.6); } } };
        S.cur.key = (k) => { if (k === 'arrowleft' || k === 'a') step('L'); if (k === 'arrowright' || k === 'd') step('R'); };
      },
    },
  };

  // ---------- الإدخال ----------
  const kd = (e) => { const k = e.key.toLowerCase(); S?.cur?.key?.(k); };
  window.addEventListener('keydown', kd);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b || b.disabled) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (S.state === 'night') {
      if (a === 'sleep' || a === 'bagnow') {
        if (a === 'sleep') S.late = b.dataset.v === '1'; else S.bagReady = b.dataset.v === '1';
        for (const x of $over.querySelectorAll(`[data-mg=${a}]`)) x.classList.toggle('green', x === b);
      }
      if (a === 'morning') startMorning();
      return;
    }
    if (a === 'skip' && S.state === 'play' && S.cur && S.cur.id !== 'run') { S.skips++; done(S.cur.id, { ok: false, skip: true }); }
  });

  // ---------- الوقت ----------
  function tick(dt) {
    if (S.state !== 'play') return;
    S.t += dt; S.taskT += dt;
    const left = S.busAt - S.t;
    const mins = Math.min(15, Math.floor(S.t / BUS * 15));
    $clock.textContent = `٦:${ar(30 + mins)}`;
    $bus.style.right = `${clamp(S.t / S.busAt, 0, 1) * 80}%`;
    $bus.classList.toggle('near', left < 15);
    if (S.cur?.tick) S.cur.tick(dt);
    if (S.cur && S.cur.id !== 'run' && S.cur.id !== 'wake' && S.taskT > 8) $skip.hidden = false;
    if (S.momHold > 0) S.momHold -= dt;
    else { S.momT -= dt; if (S.momT <= 0) { S.momT = 9 + Math.random() * 5; momSay(left < 15 ? '📯 بيب بيب! أبو صالح وصل!' : pick(MOM)); } }
    if (S.late) { S.yawnT -= dt; if (S.yawnT <= 0) { S.yawnT = 8 + Math.random() * 4; $mg.classList.remove('yawn'); void $mg.offsetWidth; $mg.classList.add('yawn'); } }
    if (left <= 0) finish(false);
  }

  // ---------- النهاية ----------
  function report() {
    const R = S.R, out = [];
    const L = (s) => out.push(T(s));
    if (S.bagReady) L('🎒 [جهزت|جهزتي] الشنطة من الليل 👍');
    if (S.late) L('🎮 [سهرت|سهرتي] أمس… وعيونك نص مفتوحة 😴');
    if (R.wake) L(R.wake.snooze ? '⏰ [صحيت|صحيتي] بعد «خمس دقايق» صارت عشر 😴' : '⏰ [صحيت|صحيتي] من أول رنة');
    if (R.brush) L(R.brush.skip ? '🪥 ما [فرشت|فرشتي]… الكل بيبعد عنك اليوم 😷' : '🪥 أسنان تلمع ✨');
    if (R.dress) L(R.dress.skip ? '👕 [رحت|رحتي] بالبيجامة؟! 😂' : R.dress.ok ? '👕 لابس[|ة] صح ومرتب[|ة]' : `👕 [لبست|لبستي] بعد ${ar(R.dress.miss)} غلطات 😅`);
    if (R.bag) {
      if (R.bag.skip) L('🎒 الشنطة فاضية! المعلم[|ة] بيسأل 😬');
      else if (R.bag.ok) L('🎒 الشنطة كاملة ✔️');
      else { if (R.bag.missing.length) L(`🎒 [نسيت|نسيتي] ${R.bag.missing.join(' و')}`); if (R.bag.wrong.length) L(`🎒 [حطيت|حطيتي] ${R.bag.wrong.join(' و')} بالشنطة 🙃`); }
    }
    if (R.food) L(R.food.skip ? '🥪 بدون فطور… بطنك يصفّر في الحصة الأولى 🎵' : R.food.spilled ? '🥪 [فطرت|فطرتي]… بس الحليب انكب 💦' : '🥪 [فطرت|فطرتي] زين');
    if (R.shoes) L(R.shoes.skip ? '👟 [رحت|رحتي] بالزنوبة 🩴' : R.shoes.ok ? '👟 جزمتك صح من أول مرة' : '👟 [جربت|جربتي] جزم العايلة كلها قبل جزمتك 😂');
    if (R.wc) L(R.wc.skip ? '🚪 الحمام… بعدين 😬' : R.wc.waited ? '🚪 [انتظرت|انتظرتي] أبوك يخلص الأغنية 🎵' : R.wc.wakes ? '🚪 القطوة صحت البيت كله 🐈' : '🚪 [مشيت|مشيتي] على أطراف أصابعك 🤫');
    const NM = { wake: 'الصحيان', brush: 'الفرشاة', dress: 'اللبس', bag: 'الشنطة', food: 'الفطور', shoes: 'الجزمة', wc: 'الحمام', run: 'الطلعة' };
    const undone = S.tasks.filter((x) => !R[x]).map((x) => NM[x]);
    if (undone.length) L(`⏳ ما [لحقت|لحقتي]: ${undone.join('، ')}`);
    if (R.run?.umb === true) L('☂️ [أخذت|أخذتي] المظلة… ذكي[|ة]!');
    if (R.run?.umb === false) L('🌧️ [وصلت|وصلتي] الباص مبلول[|ة] 💦');
    return out;
  }
  function finish(caught) {
    if (S.state !== 'play') return;
    S.state = 'done';
    S.cur = null;
    const left = Math.max(0, Math.floor(S.busAt - S.t));
    const R = S.R;
    const okN = Object.values(R).filter((r) => r.ok).length;
    const st = {
      caught, left, late: S.late, bagReady: S.bagReady, snooze: S.snooze, skips: S.skips, byeBro: S.byeBro,
      bagPerfect: !!R.bag?.ok, dressPerfect: !!R.dress?.ok, brushOk: !!R.brush && !R.brush.skip,
    };
    const score = Math.max(0, (caught ? 300 + left * 10 : 0) + okN * 60 + (S.bagReady ? 40 : 0) - S.snooze * 20 - S.skips * 30);
    const got = TRAITS.filter((x) => x[3](st));
    const sv = loadChild();
    sv.bus = sv.bus || { plays: 0, best: 0 };
    sv.bus.plays++;
    const best = score > sv.bus.best; if (best) sv.bus.best = score;
    for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    if (!caught && navigator.vibrate) navigator.vibrate(150);
    const [nk, line] = pick(END_SAY[caught ? 'win' : 'lose']);
    const n = NARRATORS[nk];
    $mg.classList.remove('sleepy', 'yawn');
    $over.className = 'mg-over show';
    $over.innerHTML = T(`
      <div class="mg-card ${caught ? 'win' : 'lose'}">
        <h2>${caught ? '🚌 [لحقت|لحقتي] الباص!' : '😱 فاتك الباص!'}</h2>
        ${caught ? `<div class="quote"><div class="frame sm">${abuSaleh}</div><div><b>أبو صالح</b><p>«${pick(ABU_SALEH)}»</p></div></div>`
          : `<div class="quote"><div class="frame sm">${dadAv}</div><div><b>أبوك</b><p>«يلا [اركب|اركبي] السيارة… بوديك وأنا بثوب النوم 😤»</p></div></div>`}
        <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
        <h3>📝 تقرير الصباح</h3>
        <ul class="bs-report">${report().map((x) => `<li>${x}</li>`).join('')}</ul>
        <h3>وش بان من شخصيتك؟</h3>
        <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي… [العب|العبي] مرة ثانية</span>'}</div>
        <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
        <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 صباح ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
      </div>`);
  }

  // ---------- الحلقة ----------
  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    tick(dt);
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) {
    alive = false; cancelAnimationFrame(raf);
    window.removeEventListener('keydown', kd);
    if (exit) opts.onExit?.();
  }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
