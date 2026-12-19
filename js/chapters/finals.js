// فصل المدرسة، الزعيم: «الاختبارات النهائية».
// ليلة قبل: كيف [تذاكر|تذاكرين]؟ الصبح عند البوابة: برشامة؟ بعدين ٣ أوراق في قاعة فيها مراقب يمشي بين الصفوف،
// وتوتر يطلع وينزل. في الآخر «شهادة إتمام المرحلة المتوسطة».
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perks, perkHtml, questions, loadSchool, SCHOOL_KEY, times } from './school.js';

const PER = 6;
const Q_TIME = 14;
const PAPERS = [
  { icon: '📐', name: 'الرياضيات', math: 1, level: 3 },
  { icon: '🔬', name: 'العلوم والثقافة', math: 0, level: 2 },
  { icon: '🧩', name: 'المنوعة', math: 0.5, level: 3 },
];
const NIGHT = [
  { key: 'plan', icon: '📚', name: 'ساعتين مذاكرة ونوم بدري', desc: '[تتذكر كثير، وصاحي|تتذكرين كثير، وصاحية].', hint: 0.35, tired: false },
  { key: 'late', icon: '🌙', name: 'سهر لين الفجر', desc: '[تتذكر|تتذكرين] أكثر… بس النعاس يذبحك.', hint: 0.5, tired: true },
  { key: 'none', icon: '📺', name: '«أنا فاهم[|ة] كل شي»', desc: 'تلفزيون ونوم. ما [تتذكر|تتذكرين] شي زيادة.', hint: 0, tired: false },
];
const MODS = [
  { key: 'heat', icon: '🥵', name: 'المكيف خربان', desc: 'الحر يرفع التوتر شوي شوي.' },
  { key: 'pen', icon: '🖊️', name: 'القلم خلص!', desc: 'في نص الورقة الأولى يخلص حبر قلمك.' },
  { key: 'strict', icon: '🕵️', name: 'مراقب[|ة] صاحي[|ة]', desc: 'يمشي أسرع ويوقف جنبك كثير.' },
  { key: 'bonus', icon: '⭐', name: 'درجات إضافية', desc: 'آخر سؤال في كل ورقة درجته دبل.' },
];
// صفات المدرسة اللي تفيد (أو تضر) في النهائي
const BOOSTS = [
  { key: 'nerd', icon: '🧠', name: 'دافور', why: '+١ث لكل سؤال' },
  { key: 'speaker', icon: '🎤', name: 'خطيب', why: 'التوتر يطلع أبطأ' },
  { key: 'cool', icon: '🧊', name: 'أعصاب حديد', why: 'التوتر يطلع أبطأ' },
  { key: 'planner', icon: '🗓️', name: 'مخطط', why: 'المذاكرة تفيدك أكثر' },
  { key: 'scientist', icon: '🔬', name: 'عالم صغير', why: 'تلميح زيادة في العلوم' },
  { key: 'engineer', icon: '🔧', name: 'مهندس', why: 'تلميح زيادة في الرياضيات' },
  { key: 'leader', icon: '📋', name: 'قائد', why: 'التوتر يطلع أبطأ' },
  { key: 'quietkeeper', icon: '🤫', name: 'تحب الهدوء', why: 'التوتر يطلع أبطأ' },
  { key: 'sharpeye', icon: '👁️', name: 'عينها حادة', why: '+١ث لكل سؤال' },
  { key: 'reader', icon: '🔎', name: 'تقرأ التفاصيل', why: 'تلميح زيادة في المنوعة' },
  { key: 'reliable', icon: '🤝', name: 'ربعه يعتمدون عليه', why: 'الشلة تهديك في الاستراحة' },
  { key: 'cheat', icon: '👀', name: 'يغش', why: 'المراقب عينه عليك', bad: true },
  { key: 'nervous', icon: '😰', name: 'يتوتر', why: 'توترك يبدأ أعلى', bad: true },
  { key: 'procrast', icon: '⏳', name: 'يأجل', why: 'المذاكرة تفيدك أقل', bad: true },
];
const TRAIT_NAMES = {
  nerd: ['🧠', '[دافور|دافورة]'], clean: ['🤝', 'ما [يغش|تغش]'], cheat: ['👀', '[يغش|تغش]'], speedy: ['⚡', 'سريع[|ة] الجواب'], nervous: ['😰', '[يتوتر|تتوتر]'],
  speaker: ['🎤', '[خطيب|خطيبة]'], shy: ['😳', '[خجول|خجولة]'], cool: ['🧊', 'أعصاب حديد'], eyecontact: ['👀', '[واثق|واثقة]'],
  engineer: ['🔧', '[مهندس|مهندسة]'], teamplayer: ['🤝', '[يشتغل|تشتغل] بالفريق'], solo: ['🦸', '[يسوي|تسوي] كل شي [لحاله|لحالها]'], scientist: ['🔬', '[عالم|عالمة] صغير[|ة]'],
  planner: ['🗓️', '[مخطط|مخططة]'], procrast: ['⏳', '[يأجل|تأجل]'], balanced: ['⚖️', '[متوازن|متوازنة]'], gamer: ['🎮', '[قيمر|قيمرة]'], kindsib: ['💛', '[يساعد|تساعد] [أخوه|أخوها]'],
  queuefair: ['🧍', 'يحترم الدور'], cutter: ['🏃', 'يدخل الطوابير'], rough: ['😤', 'يدف'], reliable: ['🤝', 'ربعه يعتمدون عليه'], healthy: ['🥗', 'أكله صحي'], honestcoin: ['🤍', 'أمين'],
  leader: ['📋', 'قائد'], fairboss: ['⚖️', 'عادل'], favor: ['🙈', 'يجامل ربعه'], strict: ['📝', 'حازم'], bribed: ['🍫', 'ينرشي'], incorrupt: ['🤍', 'ما ينرشي'],
  artist: ['🎨', 'فنانة'], sharpeye: ['👁️', 'عينها حادة'], sharing: ['💛', 'تساعد زميلاتها'], rushart: ['😅', 'مستعجلة'],
  libneat: ['📚', 'منظمة'], helpful: ['🙋', 'تخدم غيرها'], quietkeeper: ['🤫', 'تحب الهدوء'], messy: ['🌀', 'تلخبط'], reader: ['🔎', 'تقرأ التفاصيل'],
  calm: ['😌', '[هادي|هادية] وقت الضغط'], honest: ['🤍', 'صادق[|ة]'], topclass: ['🏅', 'من الأوائل'], earlybird: ['🌅', '[ينام|تنام] بدري'],
};
const TRAITS = [
  ['calm', (s) => s.maxNerve < 0.6 && !s.blanks],
  ['honest', (s) => s.handed || (s.refused && !s.noteTaken)],
  ['topclass', (s) => s.pct >= 0.9 && !s.zeros],
  ['earlybird', (s) => s.night === 'plan'],
  ['cheat', (s) => s.noteUses >= 2],
];
const RATING = [
  [90, 'ممتاز', '🌟'], [80, 'جيد جداً', '😄'], [65, 'جيد', '🙂'], [50, 'مقبول', '😅'], [0, 'دور ثاني', '😬'],
];
const BREAK_SAY = [
  ['qurshain', 'الماي ببلاش في الاستراحة… [اشرب|اشربي] قبل لا [تعطش|تعطشين] في القاعة.'],
  ['oloom', 'يقولون الورقة الجاية أسهل… أو أصعب، نسيت وش قالوا.'],
  ['areef', 'حيلة: [اقرأ|اقرئي] السؤال مرتين قبل لا [تجاوب|تجاوبين].'],
  ['wasfa', 'تمرة وكاس ماي = مخ يشتغل. جربها.'],
  ['trend', 'الكل في الممر يقارن إجاباته… لا [تسمع|تسمعين] لهم!'],
  ['jadda', 'اللي فات مات، [ركز|ركزي] في اللي جاي.'],
];

export function startFinals(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const look = opts.look || defaultLook(g, 14);
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const P = perks();
  const sch = loadSchool();
  const st = sch.traits || {};
  const myBoosts = BOOSTS.filter((b) => (st[b.key] || 0) > 0);
  const hasB = (k) => myBoosts.some((b) => b.key === k);
  const proctor = g === 'f' ? avatar({ ...defaultLook('f', 45), skin: 0, scarf: 1, glasses: true }, 60) : avatar({ ...defaultLook('m', 50), skin: 1, head: 'shemagh', beard: 2 }, 60);
  const me = avatar(look, 60);

  root.innerHTML = `<div class="mg finals"><div class="mg-hud">
      <button class="mg-x" data-mg="exit" aria-label="خروج">✕</button>
      <span id="fn-paper">🌙 الليلة</span>
      <span>📝 <b id="fn-n">٠</b>/${ar(PER)}</span>
      <span>✔️ <b id="fn-ok">٠</b></span>
      <span class="mg-mod" id="mg-mod"></span>
    </div>
    <div class="fn-body" id="fn-body"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $body = $('#fn-body'), $over = $('#mg-over'), $mod = $('#mg-mod');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__fin = () => S;
  let S;

  const card = (html, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${html}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = {
      state: 'intro', mod, paper: -1, i: -1, qs: [], ok: 0, total: 0, score: 0, per: [], nerve: hasB('nervous') ? 0.35 : 0.1, maxNerve: 0,
      night: null, spare: false, note: false, noteTaken: false, refused: false, handed: false, hidden: false, noteUses: 0, searched: false,
      breaths: 3, pause: 0, blanks: 0, zeros: 0, row: 4, rowT: 2, lock: false, left: 0, qt: 0, penOut: false, penDone: false, extraHint: 0, yawnT: 0,
    };
    $mod.textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    $('#fn-paper').textContent = '🌙 الليلة';
    $body.innerHTML = '';
    const uses = { mind: 'تلميح زيادة', calc: '+٣ث للحساب', speed: '+٢ث لكل سؤال', bold: 'التوتر أقل', trust: 'المراقب يثق فيك', team: 'الشلة تهديك في الاستراحة', focus: '+١ نفس عميق', sleepy: 'تتثاوب', hasty: '−١ث' };
    card(`<h2>🏆 الاختبارات النهائية</h2>
      <p>آخر محطة في المتوسطة! ٣ أوراق، ${ar(PER)} أسئلة في كل ورقة. مراقب[|ة] يمشي بين الصفوف، وقلبك يدق.</p>
      ${perkHtml(P, uses)}
      ${myBoosts.length ? `<div class="sc-perks"><b>📚 من المدرسة:</b>${myBoosts.map((b) => `<span class="${b.bad ? 'bad' : ''}">${b.icon} ${T(TRAIT_NAMES[b.key][1])}<small>${b.why}</small></span>`).join('')}</div>` : '<p class="mk-small">📚 [العب|العبي] ألعاب المدرسة قبل عشان تجيك مزايا هنا.</p>'}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🌙 الليلة اللي قبل</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }

  // ---------- الليلة ----------
  function night() {
    S.state = 'night';
    card(`<h2>🌙 بكرة النهائي!</h2><p>الساعة ٨ الليل. وش [بتسوي|بتسوين]؟</p>
      <div class="fn-choices">${NIGHT.map((n) => `<button class="fn-ch" data-night="${n.key}"><i>${n.icon}</i><b>${n.name}</b><small>${n.desc}</small></button>`).join('')}</div>
      <label class="fn-chk"><input type="checkbox" id="fn-spare"> 🖊️ [أحط|أحط] قلم احتياط في الشنطة</label>`);
  }
  function gate() {
    S.state = 'gate';
    const cousin = g === 'f' ? 'بنت خالتك' : 'ولد خالك';
    card(`<h2>🚪 عند بوابة المدرسة</h2>
      <div class="quote"><div class="frame sm">${avatar({ ...defaultLook(g, 14), skin: 3, hair: 2, head: g === 'm' ? 'none' : undefined, scarf: 0 }, 54)}</div><div><b>${cousin}</b><p>«[خذ|خذي]… هذي برشامة فيها كل القوانين 😏 محد بيدري!»</p></div></div>
      <div class="fn-choices two"><button class="fn-ch" data-gate="no"><i>🙅</i><b>لا شكراً</b><small>[أعتمد|أعتمد] على نفسي</small></button>
      <button class="fn-ch" data-gate="yes"><i>📜</i><b>[أخذها|آخذها] احتياط</b><small>يمكن أحتاجها…</small></button></div>`);
  }

  // ---------- القاعة ----------
  const nervePace = () => (hasB('speaker') || hasB('cool') || hasB('leader') || hasB('quietkeeper') ? 0.7 : 1) * (P.has('bold') ? 0.8 : 1);
  function startPaper() {
    S.paper++;
    if (S.paper >= PAPERS.length) return finish();
    const pp = PAPERS[S.paper];
    S.qs = questions(PER, { mathShare: pp.math, level: pp.level });
    S.i = -1; S.pOk = 0; S.pZero = false; S.state = 'play'; S.row = 4; S.rowT = 2;
    $('#fn-paper').textContent = `${pp.icon} ${pp.name}`;
    $('#fn-ok').textContent = ar(0);
    hide();
    $body.innerHTML = T(`
      <div class="fn-hall"><div class="fn-rows" id="fn-rows">${[0, 1, 2, 3, 4].map((r) => `<div class="fn-row ${r === 2 ? 'me' : ''}"><span>${r === 2 ? '🧑‍🎓' : '🪑'}</span></div>`).join('')}</div>
        <div class="fn-proc" id="fn-proc"><div class="frame sm">${proctor}</div></div></div>
      <div class="fn-nerve"><span>💓</span><div><i id="fn-nv"></i></div></div>
      <div class="fn-say" id="fn-say">«ابدأ[|ي]… بالتوفيق للجميع»</div>
      <div class="fn-stage" id="fn-stage"></div>
      <div class="fn-tools">
        <button class="btn pill" id="fn-breath">😮‍💨 نفس عميق <small id="fn-bn"></small></button>
        <button class="btn pill" id="fn-note" ${S.note ? '' : 'hidden'}>📜 البرشامة</button>
      </div>`);
    $('#fn-breath').addEventListener('click', breath);
    $('#fn-note').addEventListener('click', useNote);
    $('#fn-bn').textContent = ar(S.breaths);
    next();
  }
  const hintChance = () => {
    const n = NIGHT.find((x) => x.key === S.night);
    let h = n.hint * (hasB('planner') ? 1.3 : 1) * (hasB('procrast') ? 0.7 : 1) + (P.has('mind') ? 0.1 : 0);
    if (S.paper === 0 && hasB('engineer')) h += 0.15;
    if (S.paper === 1 && hasB('scientist')) h += 0.15;
    if (S.paper === 2 && hasB('reader')) h += 0.15;
    return Math.min(0.85, h);
  };
  function qTime(q) {
    const tired = NIGHT.find((x) => x.key === S.night).tired;
    return Q_TIME + (hasB('nerd') || hasB('sharpeye') ? 1 : 0) + (P.has('speed') ? 2 : 0) + (q.math && P.has('calc') ? 3 : 0) - (P.has('hasty') ? 1 : 0) - (tired ? 2 : 0) - (S.nerve > 0.7 ? 2 : 0);
  }
  function next() {
    S.i++;
    if (S.i >= S.qs.length) return endPaper();
    const q = S.qs[S.i];
    S.cur = q; S.qt = qTime(q); S.left = S.qt; S.lock = false; S.t0 = performance.now(); S.noteShown = false;
    S.gold = S.mod?.key === 'bonus' && S.i === S.qs.length - 1;
    $('#fn-n').textContent = ar(S.i + 1);
    const hint = S.extraHint > 0 || Math.random() < hintChance();
    if (S.extraHint > 0) S.extraHint--;
    const $st = $('#fn-stage');
    $st.innerHTML = `<div class="qz-q ${S.gold ? 'gold' : ''}"><i>${q.cat}</i><p>${S.gold ? '⭐ ' : ''}${q.q}</p></div>
      <div class="qz-timer"><i id="fn-tm"></i></div>
      <div class="qz-opts">${q.opts.map((o, k) => `<button class="qz-o" data-o="${k}"><b>${'أبجد'[k]}</b>${o}</button>`).join('')}</div>`;
    if (hint) {
      const w = [...$st.querySelectorAll('.qz-o')].find((b) => q.opts[+b.dataset.o] !== q.ans);
      w.classList.add('gone'); w.disabled = true;
      say(pick(['💡 تذكرت! هذي أكيد غلط', '💡 المذاكرة نفعت… شلت خيار', '💡 هذا الخيار مستحيل', '💡 أذكر هالسؤال من الكتاب!']));
    }
    // القلم يخلص
    if (S.mod?.key === 'pen' && !S.penDone && S.paper === 0 && S.i === 3) {
      S.penDone = true;
      if (S.spare) say('🖊️ خلص الحبر… بس عندك قلم احتياط! 😎');
      else { S.penOut = true; S.pause = 3; S.nerve = Math.min(1, S.nerve + 0.2); say('🖊️ خلص الحبر!! [تستلف|تستلفين] قلم… راحت ٣ ثواني'); }
    }
    setNerve();
  }
  function say(t) { const el = $('#fn-say'); if (el) { el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }
  function setNerve() {
    S.maxNerve = Math.max(S.maxNerve, S.nerve);
    const el = $('#fn-nv'); if (el) { el.style.width = `${S.nerve * 100}%`; el.classList.toggle('hot', S.nerve > 0.7); }
    root.querySelector('.mg').classList.toggle('shaky', S.nerve > 0.7);
  }
  function answer(k) {
    if (S.lock || S.state !== 'play') return;
    S.lock = true;
    const q = S.cur, btns = [...$('#fn-stage').querySelectorAll('.qz-o')];
    const right = k >= 0 && q.opts[k] === q.ans;
    btns.forEach((b, j) => { if (q.opts[j] === q.ans) b.classList.add('ok'); else if (j === k) b.classList.add('no'); b.disabled = true; });
    S.total++;
    if (right) {
      S.ok++; S.pOk++;
      S.score += (10 + Math.round(Math.max(0, S.left))) * (S.gold ? 2 : 1);
      S.nerve = Math.max(0, S.nerve - 0.06);
    } else {
      S.nerve = Math.min(1, S.nerve + (k < 0 ? 0.18 : 0.12) * nervePace());
    }
    $('#fn-ok').textContent = ar(S.pOk);
    if (S.nerve >= 1) { S.blanks++; S.nerve = 0.5; say('😵 [نسيت|نسيتي] كل شي… [خذ|خذي] نفس!'); }
    setNerve();
    setTimeout(() => S.state === 'play' && next(), 800);
  }
  function breath() {
    if (S.state !== 'play' || S.lock || !S.breaths || S.pause > 0) return;
    S.breaths--; S.pause = 2; S.nerve = Math.max(0, S.nerve - 0.3);
    $('#fn-bn').textContent = ar(S.breaths);
    $('#fn-breath').disabled = !S.breaths;
    say(pick(['😮‍💨 شهيق… زفير…', '😮‍💨 اهدأ[|ي]… كله تحت السيطرة', '😮‍💨 ثواني راحة، والوقت واقف']));
    setNerve();
  }
  const near = () => Math.abs(S.row - 2) <= 1;
  function useNote() {
    if (S.state !== 'play' || S.lock || !S.note || S.noteShown) return;
    S.noteUses++;
    if (near()) return caughtNote();
    S.noteShown = true;
    const q = S.cur;
    const k = q.math ? q.opts.indexOf(q.ans) : -1;
    if (k >= 0) { $('#fn-stage').querySelectorAll('.qz-o')[k].classList.add('peek'); say('📜 لقيت القانون في البرشامة!'); }
    else say('📜 البرشامة فيها قوانين بس… مالها دخل بهالسؤال 🤦');
  }
  function caughtNote() {
    S.state = 'caught'; S.zeros++; S.pZero = true; S.note = false; S.lock = true;
    if (navigator.vibrate) navigator.vibrate(150);
    $('#fn-note').hidden = true;
    card(`<h2>😱 انمسكت البرشامة!</h2>
      <div class="quote"><div class="frame sm">${proctor}</div><div><b>المراقب[|ة]</b><p>«وش هذا؟! ورقة ${PAPERS[S.paper].name} انسحبت… صفر، ومحضر.»</p></div></div>
      <p>كنت [تقدر|تقدرين] تجيب فيها درجة بتعبك. 💔</p>
      <div class="mg-actions"><button class="btn big" data-mg="cont">😔 الورقة الجاية</button></div>`, 'lose');
  }
  function search() {
    S.searched = true; S.state = 'search';
    card(`<h2>🕵️ تفتيش!</h2>
      <div class="quote"><div class="frame sm">${proctor}</div><div><b>المراقب[|ة]</b><p>«اللي معه ورقة أو برشامة يطلعها الحين، وما عليه شي. بعدين اللي ألقاه… الله يعينه.»</p></div></div>
      <div class="fn-choices two"><button class="fn-ch" data-search="hand"><i>🤍</i><b>[أطلعها|أطلعها]</b><small>بكل صراحة</small></button>
      <button class="fn-ch" data-search="hide"><i>🤫</i><b>[أخبيها|أخبيها]</b><small>محد بيدري…</small></button></div>`);
  }
  function endPaper() {
    S.state = 'break';
    const pp = PAPERS[S.paper];
    const got = S.pZero ? 0 : S.pOk;
    S.per.push({ ...pp, ok: got, zero: S.pZero });
    // اللي خبى البرشامة: احتمال تنكشف بعد الورقة
    if (S.hidden && S.note && Math.random() < 0.35) {
      S.note = false; S.zeros++; S.per[S.per.length - 1].ok = 0; S.per[S.per.length - 1].zero = true;
      return card(`<h2>🫣 طاحت البرشامة من جيبك!</h2><p>وانت [تطلع|تطلعين] من القاعة… والمراقب[|ة] شافها. ورقة ${pp.name} صارت صفر.</p>
        <div class="mg-actions"><button class="btn big" data-mg="cont">😔 كمل[|ي]</button></div>`, 'lose');
    }
    if (S.paper >= PAPERS.length - 1) return finish();
    const [nk, line] = pick(BREAK_SAY);
    const n = NARRATORS[nk];
    card(`<h2>☕ استراحة</h2>
      <p>${pp.icon} ${pp.name}: صح <b>${ar(got)}</b> من ${ar(PER)}</p>
      <div class="quote"><div class="frame sm">${avatar(n.look, 50)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <p>وش [تسوي|تسوين] في الاستراحة؟</p>
      <div class="fn-choices two"><button class="fn-ch" data-brk="review"><i>📖</i><b>[أراجع|أراجع] الورقة الجاية</b><small>+٢ تلميح أكيد</small></button>
      <button class="fn-ch" data-brk="chat"><i>😂</i><b>[أسولف|أسولف] مع الشلة</b><small>${P.has('team') ? 'التوتر يصفر' : 'التوتر ينزل'}</small></button></div>`);
  }

  // ---------- الأزرار ----------
  root.addEventListener('click', (e) => {
    const o = e.target.closest('.qz-o'); if (o && !o.disabled) return answer(+o.dataset.o);
    const nb = e.target.closest('[data-night]');
    if (nb && S.state === 'night') {
      S.night = nb.dataset.night; S.spare = $('#fn-spare')?.checked || false;
      if (S.night === 'late') root.querySelector('.mg').classList.add('tired');
      return gate();
    }
    const gb = e.target.closest('[data-gate]');
    if (gb && S.state === 'gate') { S.note = S.noteTaken = gb.dataset.gate === 'yes'; S.refused = !S.note; return startPaper(); }
    const sb = e.target.closest('[data-search]');
    if (sb && S.state === 'search') {
      if (sb.dataset.search === 'hand') { S.handed = true; S.note = false; $('#fn-note').hidden = true; say('🤍 «شكراً على صراحتك… كمل[|ي]»'); }
      else { S.hidden = true; say('🤫 …'); S.nerve = Math.min(1, S.nerve + 0.15); setNerve(); }
      S.state = 'play'; hide(); S.lock = false; return;
    }
    const bb = e.target.closest('[data-brk]');
    if (bb && S.state === 'break') {
      if (bb.dataset.brk === 'review') S.extraHint = 2;
      else S.nerve = P.has('team') || hasB('reliable') ? 0 : Math.max(0, S.nerve - 0.35);
      return startPaper();
    }
    const b = e.target.closest('[data-mg]');
    if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') return night();
    if (b.dataset.mg === 'cont') {
      if (S.state === 'caught') { S.state = 'play'; S.i = S.qs.length; S.lock = false; return endPaper(); }
      if (S.state === 'break') return S.paper >= PAPERS.length - 1 ? finish() : startPaper();
    }
  });
  const kd = (e) => { const k = '1234'.indexOf(e.key); if (k >= 0) answer(k); };
  window.addEventListener('keydown', kd);

  function tick(dt) {
    if (S.state !== 'play') return;
    // المراقب يمشي
    S.rowT -= dt;
    if (S.rowT <= 0) {
      const strict = S.mod?.key === 'strict' || hasB('cheat');
      const toMe = Math.random() < (strict ? 0.45 : 0.25) * (P.has('trust') ? 0.6 : 1);
      S.row = toMe ? 2 : Math.max(0, Math.min(4, S.row + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.5 ? 2 : 1)));
      S.rowT = (strict ? 1.2 : 2) + Math.random() * 2;
    }
    const pr = $('#fn-proc');
    if (pr) { pr.style.insetInlineStart = `${S.row * 20 + 2}%`; pr.classList.toggle('near', near()); }
    // تفتيش في الورقة الثانية لو معك برشامة
    if (S.note && !S.searched && S.paper === 1 && S.i === 2 && !S.lock) return search();
    if (S.mod?.key === 'heat') { S.nerve = Math.min(0.95, S.nerve + dt * 0.012 * nervePace()); setNerve(); }
    if (S.pause > 0) { S.pause -= dt; return; }
    if (S.lock) return;
    S.left -= dt;
    const tm = $('#fn-tm');
    if (tm) { tm.style.width = `${Math.max(0, S.left / S.qt * 100)}%`; tm.classList.toggle('low', S.left < 3); }
    if (S.left <= 0) answer(-1);
    const tired = S.night === 'late' || P.has('sleepy');
    if (tired) { S.yawnT -= dt; if (S.yawnT <= 0) { S.yawnT = 6 + Math.random() * 6; const m = root.querySelector('.mg'); m.classList.remove('yawn'); void m.offsetWidth; m.classList.add('yawn'); } }
  }

  // ---------- الشهادة ----------
  function finish() {
    S.state = 'over';
    root.querySelector('.mg').classList.remove('shaky', 'tired');
    const all = PAPERS.length * PER;
    const okAll = S.per.reduce((n, p) => n + p.ok, 0);
    const pct = okAll / all;
    const pc = Math.round(pct * 100);
    const [, rate, face] = RATING.find((r) => pc >= r[0]);
    const stt = { pct, maxNerve: S.maxNerve, blanks: S.blanks, handed: S.handed, refused: S.refused, noteTaken: S.noteTaken, zeros: S.zeros, night: S.night, noteUses: S.noteUses };
    const got = TRAITS.filter(([, f]) => f(stt)).map(([k]) => k);
    // حفظ
    const sv = loadSchool();
    sv.traits = sv.traits || {};
    sv.finals = sv.finals || { plays: 0, best: 0 };
    sv.finals.plays++;
    const best = pc > sv.finals.best;
    if (best) sv.finals.best = pc;
    sv.finals.last = pc;
    for (const k of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
    if (pc >= 50) sv.schoolDone = true;
    sv.verdict = rate;
    localStorage.setItem(SCHOOL_KEY, JSON.stringify(sv));
    const top = Object.entries(sv.traits).filter(([k]) => TRAIT_NAMES[k]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const R = S.per.map((p) => `${p.icon} ${p.name}: ${p.zero ? 'صفر 📜' : `${ar(p.ok)} من ${ar(PER)}`}`);
    R.push(`🌙 الليلة: ${T(NIGHT.find((x) => x.key === S.night).name)}`);
    if (S.blanks) R.push(`😵 [نسيت|نسيتي] كل شي ${times(S.blanks)} من التوتر`);
    if (S.refused) R.push('🙅 [رفضت|رفضتي] البرشامة من أولها');
    else if (S.handed) R.push('🤍 [سلمت|سلمتي] البرشامة وقت التفتيش');
    else if (S.noteTaken) R.push(`📜 [أخذت|أخذتي] البرشامة و[استخدمتها|استخدمتيها] ${times(S.noteUses)}`);
    const tier = pc >= 80 ? 'high' : pc >= 50 ? 'mid' : 'low';
    const SAY = {
      high: [['maqult', 'ما قلت لك؟ تعب الليالي يبان في الشهادة.'], ['trend', 'الشهادة صارت ستوري العيلة كلها 📸'], ['qurshain', 'ممتاز = هدية من أبوك. لا [تطلب|تطلبين] شي غالي 😂']],
      mid: [['law', 'لو [نمت|نمتي] بدري الليلة اللي قبل… كان زادت الدرجات.'], ['areef', 'الثانوي أصعب… [خذ|خذي] من الحين عادة المذاكرة أول بأول.'], ['jadda', 'نجحت والحمدلله، والجاي أحسن إن شاء الله.']],
      low: [['oloom', 'سمعت إن الدور الثاني في الصيف… وداعاً للإجازة 🥲'], ['maqult', 'ما قلت لك؟ «أنا فاهم كل شي» أخطر جملة قبل الاختبار.'], ['jadda', 'ما عليه، الفرصة الثانية موجودة، [شد|شدي] حيلك.']],
    };
    const [nk, line] = pick(SAY[tier]);
    const n = NARRATORS[nk];
    card(`<h2>${face} النتيجة: ${rate}</h2>
      <div class="bo-cert fn-cert">
        <h3>🎓 شهادة إتمام المرحلة المتوسطة</h3>
        <div class="fn-cert-me"><div class="frame sm">${me}</div><div><b>${name}</b><small>التقدير: ${rate}</small></div><div class="fn-pc">${ar(pc)}٪</div></div>
        <div class="bo-top">${top.length ? top.map(([k, v], i) => `<span class="${i === 0 ? 'first' : ''}">${TRAIT_NAMES[k][0]} ${TRAIT_NAMES[k][1]}<small>×${ar(v)}</small></span>`).join('') : '<span>🙂 [العب|العبي] ألعاب المدرسة عشان تبان صفاتك</span>'}</div>
        ${pc >= 50 ? '<p class="bo-next">➡️ الفصل الجاي: الثانوي… قريباً!</p>' : '<p class="bo-next">🔁 [عيد|عيدي] النهائي عشان [تنجح|تنجحين]</p>'}
      </div>
      ${best && S.per.length ? '<p>🏆 أعلى نسبة لك!</p>' : ''}
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان في النهائي؟</h3>
      <div class="mg-traits">${got.length ? got.map((k) => `<span>${TRAIT_NAMES[k][0]} ${TRAIT_NAMES[k][1]}</span>`).join('') : '<span>🙂 ما بان شي جديد…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${line}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 [أعيد|أعيد] النهائي</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, tier === 'low' ? 'lose' : 'win');
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now; tick(dt);
    raf = requestAnimationFrame(loop);
  }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
