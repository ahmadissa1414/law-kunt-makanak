// فصل الطفولة، الزعيم الأخير (للاثنين): «اجتماع أولياء الأمور».
// المعلمين يقولون لأمك (أو أبوك) عن صفاتك اللي طلعت في ألعاب الفصل، وأنت [ترد|تردين] بأوراق من شخصيتك.
// في الآخر: حكم أمك، و«شهادة فصل الطفولة» فيها أقوى صفاتك… وهذي تنتقل معك لفصل المدرسة.
import { avatar, defaultLook } from '../avatar.js';
import { gx, ar, pick } from '../text.js';
import { loadChild } from './bath.js';

const SAVE_KEY = 'lkm.ch1.v1';
const TURN = 12;

const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// كتاب الصفات: [إيقونة، الاسم، زينة؟، كلام المعلم، دليلك]
// للصفات الشينة: الدليل فاضي، وفيه قائمة الصفات اللي ترد عليها.
const BOOK = {
  brave: ['🔥', '[مغامر|مغامرة]', 1, '[يرفع|ترفع] يد[ه|ها] أول واحد في كل سؤال صعب!', 'أنا ما أخاف من الأسئلة الصعبة!'],
  saver: ['🪙', '[حويش|حويشة]', 1, 'مصروف[ه|ها] دايم معه[|ا] لآخر الأسبوع… ما شاء الله.', 'أنا أحوّش مصروفي في الحصالة!'],
  hider: ['🙈', '[ملك|ملكة] التخبي', 0, '[يتخبى|تتخبى] ورا اللي قدامه[|ا] وقت التسميع 🙈', ['memory', 'brave', 'bravegirl', 'leader', 'honest']],
  rush: ['😅', '[متسرع|متسرعة]', 0, '[يحل|تحل] الاختبار في خمس دقايق… ويغلط في السهل!', ['careful', 'patient', 'memory', 'math', 'steadyhand']],
  jumper: ['🦘', '[نطاط|نطاطة]', 0, 'ما [يقعد|تقعد] على الكرسي دقيقة وحدة!', ['patient', 'steady', 'steadyhand', 'neat']],
  trap: ['🧠', '[مخطط|مخططة]', 0, '[يخطط|تخطط] مقالب للفصل كله… أمس الطباشير صار في شنطتي!', ['honest', 'polite', 'kind', 'kindgirl']],
  memory: ['🧠', 'ذاكرة حديد', 1, '[حفظ|حفظت] القصيدة من أول مرة!', 'أنا [حفظت|حفظت] قائمة أمي كلها بدون ورقة!'],
  honest: ['🤝', '[أمين|أمينة]', 1, '[لقى|لقت] محفظة في الساحة و[سلمها|سلمتها] للإدارة.', 'أنا [قلت|قلت] لأبو سعيد إن الحساب غلط!'],
  spender: ['🍫', '[مبذر|مبذرة]', 0, 'مصروف[ه|ها] كله يخلص في أول فسحة… على الشيبس!', ['saver', 'content', 'haggler']],
  math: ['🧮', 'شاطر[|ة] حساب', 1, '[يحسب|تحسب] أسرع من الآلة الحاسبة!', 'أنا أحسب الباقي في البقالة بدون ورقة!'],
  fast: ['⚡', '[سريع|سريعة]', 1, '[يخلص|تخلص] الواجب في الحصة نفسها!', 'أنا أخلص مشاويري قبل الوقت!'],
  scorer: ['⚽', 'هدّاف', 1, 'أحسن هداف في دوري الفصول!', 'أنا [جبت|جبت] هدفين في مباراة الحارة!'],
  team: ['🤝', 'لعيب جماعي', 1, 'يمرر لزملائه ويشجعهم.', 'أنا أمرر لأصحابي دايم!'],
  selfish: ['😤', 'أناني', 0, 'ما يمرر الكورة لأحد في حصة البدنية!', ['team', 'kind', 'kindbro', 'helper', 'fair']],
  leader: ['🧢', 'قائد', 1, 'الفصل كله يسمع كلامه!', 'أنا [قدت|قدت] فريقي وفزنا!'],
  kind: ['💛', 'قلبه كبير', 1, 'يساعد الطالب الجديد ويعرفه على المدرسة.', 'أنا [لعبت|لعبت] مع أخوي الصغير وما [زعلته|زعلته]!'],
  polite: ['🙏', 'صاحب أخلاق', 1, 'يستأذن قبل ما يتكلم… محترم.', 'أنا [اعتذرت|اعتذرت] للجيران لما الكورة طقت الشباك!'],
  politician: ['🎩', 'سياسي', 0, 'يفاوض على الدرجات مثل التجار! «أستاذ، خلها ٩ ونص؟»', ['honest', 'math', 'polite']],
  defender: ['🛡️', 'مدافع صلب', 1, 'يدافع عن الصغار في الساحة.', 'أنا أدافع عن مرمانا بكل قوتي!'],
  careful: ['🚦', 'حريص', 1, 'أول واحد يوقف عند الإشارة في رحلة المدرسة.', 'أنا أوقف عند كل تقاطع بالدراجة!'],
  rushy: ['😅', 'مستعجل', 0, '[يركض|تركض] في الممرات وطاح مرتين!', ['careful', 'helmet', 'neat', 'patient']],
  stunt: ['🤸', 'بطل الحركات', 0, 'ينط من الدرج ثلاث درجات ثلاث درجات! 😱', ['careful', 'helmet']],
  helmet: ['🪖', 'ملتزم', 1, 'ملتزم بالأنظمة دايم.', 'أنا ألبس الخوذة دايم!'],
  nice: ['🔔', 'لطيف', 1, 'يسلم على الحارس كل صباح.', 'أنا أدق الجرس لجدي أبو قرشين عشان ينتبه!'],
  steady: ['🍲', 'إيده ثابتة', 1, 'خطه أحلى خط في الفصل.', 'أنا [وصلت|وصلت] المرقوق لجدتي بدون ما ينكب!'],
  organized: ['📋', '[منظم|منظمة]', 1, 'دفاتر[ه|ها] مرتبة ومغلفة!', 'أنا أجهز شنطتي من الليل!'],
  heavy: ['😴', '[نومه ثقيل|نومها ثقيل]', 0, '[نام|نامت] في الحصة الأولى… [وشخر|وشخرت] 😴', ['early', 'organized', 'quick']],
  quick: ['⚡', 'سريع[|ة] البديهة', 1, '[يجاوب|تجاوب] قبل ما أكمل السؤال!', 'أنا [لحقت|لحقت] الباص وباقي ربع ساعة!'],
  neat: ['✨', '[مرتب|مرتبة]', 1, 'زي[ه|ها] دايم نظيف ومكوي.', 'أنا أفرش أسناني وألبس بالترتيب!'],
  lazy: ['🛌', '[كسلان|كسلانة] الصباح', 0, '[ينسى|تنسى] الواجب ثلاث مرات هالأسبوع!', ['organized', 'memory', 'early', 'helper']],
  early: ['🌙', '[ينام|تنام] بدري', 1, 'دايم [صاحي|صاحية] ونشيط[|ة] في الحصة الأولى.', 'أنا أنام بدري عشان أصحى نشيط[|ة]!'],
  kindbro: ['💛', '[قلبه|قلبها] طيب', 1, '[يقسم|تقسم] فطور[ه|ها] مع اللي ما معه[|ا].', 'أنا [ودعت|ودعت] أخوي الصغير وهو يبكي!'],
  notlost: ['🧭', 'ما [يضيع|تضيع]', 1, 'في الرحلة ما [ضاع|ضاعت] ولا مرة.', 'أنا ما [ضعت|ضعت] في السوق أبد!'],
  smartlost: ['🦉', 'ذكي[|ة] إذا [ضاع|ضاعت]', 1, '[يعرف|تعرف] وش [يسوي|تسوي] وقت المشكلة.', 'لما [ضعت|ضعت] في السوق [وقفت|وقفت] مكاني!'],
  haggler: ['💬', 'شاطر[|ة] مفاصلة', 1, '[يقنع|تقنع] أي أحد بكلامه[|ا]!', 'أنا [نزلت|نزلت] السعر للبياع!'],
  content: ['😌', '[قنوع|قنوعة]', 1, 'ما [يطلب|تطلب] شي زيادة… راضي[|ة] بكل شي.', 'أنا [خليت|خليت] الجايزة في الحصالة!'],
  demanding: ['🤩', '[يطالب|تطالب]', 0, 'كل يوم [يبي|تبي] لعبة جديدة مثل أصحابه[|ا]!', ['content', 'saver']],
  helper: ['💪', '[يساعد|تساعد]', 1, '[يساعد|تساعد] في ترتيب الفصل بدون ما أطلب.', 'أنا [شلت|شلت] أكياس أمي في السوق!'],
  fresh: ['🍅', '[يعرف|تعرف] الطازج', 1, 'في درس العلوم [عرف|عرفت] الفاكهة الخربانة من ريحتها!', 'أنا [اخترت|اخترت] أحلى طماطم في السوق!'],
  rhythm: ['🎵', 'إيقاعها مضبوط', 1, 'صوتها في النشيد الصباحي ولا أحلى!', 'أنا أنط الحبل وما يمسكني!'],
  bravegirl: ['🔥', 'تحب التحدي', 1, 'تتحدى نفسها دايم وما تستسلم.', 'أنا [خلصت|خلصت] الجولة السريعة!'],
  kindgirl: ['💛', 'حنونة', 1, 'تهتم بالطالبة الجديدة وتجلس معها.', 'أنا دخلت أختي الصغيرة تلعب معي!'],
  fair: ['🤝', 'عادلة', 1, 'تقسم الأدوار بالعدل في المجموعة.', 'أنا [لفيت|لفيت] الحبل لصاحبتي بشويش!'],
  prank: ['😈', 'مشاغبة', 0, 'حطت ضفدع بلاستيك في درج المعلمة! 🐸', ['kindgirl', 'fair', 'polite', 'honest']],
  showoff: ['👏', 'استعراضية', 0, 'تستعرض في الطابور الصباحي كل يوم!', ['patient', 'team', 'fair']],
  patient: ['🧘', 'صبورة', 1, 'ما تزعل لو غلطت… تحاول مرة ثانية.', 'أنا أطيح وأقوم وأكمل!'],
  host: ['☕', 'مضيافة', 1, 'في حفلة الفصل ضيفت الكل!', 'أنا [ضيفت|ضيفت] جارات جدتي!'],
  chef: ['🍯', 'طباخة', 1, 'جابت لقيمات للفصل… أحلى من المخبز!', 'أنا أسوي لقيمات ذهبية!'],
  steadyhand: ['🫗', 'يدها ثابتة', 1, 'تلوينها ما يطلع برا الخط أبد.', 'أنا أصب القهوة وما تفيض!'],
  quickhost: ['⚡', 'خفيفة', 1, 'أول وحدة تخلص النشاط.', 'أنا ما [خليت|خليت] ضيفة تنتظر!'],
  slowhost: ['🐢', 'على راحتها', 0, 'آخر وحدة تخلص النسخ… دايم!', ['quickhost', 'fast', 'quick']],
  guard: ['🛡️', 'حامية المطبخ', 1, 'تحمي أغراض الفصل من المشاغبين.', 'أنا [طردت|طردت] ولد خالتي من المطبخ!'],
};
// كلام عام لو ما عندك صفات كفاية
const GENERIC = [
  ['💬', 0, '[يسولف|تسولف] كثير في الحصة!', ['polite', 'patient', 'organized', 'neat']],
  ['✏️', 0, 'خط[ه|ها] يبي له شغل… ما أعرف أقرأ الواجب!', ['neat', 'steady', 'steadyhand', 'organized']],
  ['🥪', 0, '[ياكل|تاكل] فطور[ه|ها] في الحصة الثالثة 😅', ['organized', 'early', 'patient']],
  ['🙋', 1, '[يشارك|تشارك] في الحصة كثير، ما شاء الله.', null],
  ['🎨', 1, 'رسمته[|ا] علقناها في لوحة الفصل!', null],
];
const SUBJ = { m: [['📐', 'الأستاذ ماجد', 'الرياضيات'], ['📖', 'الأستاذ سعد', 'لغتي'], ['⚽', 'الأستاذ فيصل', 'البدنية'], ['🧑‍🏫', 'الأستاذ ناصر', 'المرشد الطلابي']],
  f: [['📐', 'الأستاذة منيرة', 'الرياضيات'], ['📖', 'الأستاذة هيفاء', 'لغتي'], ['🏃‍♀️', 'الأستاذة نوف', 'البدنية'], ['🧑‍🏫', 'الأستاذة لطيفة', 'المرشدة الطلابية']] };
const GEN_CARDS = [
  ['confess', '😇', 'أعترف وأوعد أتحسن'],
  ['excuse', '😅', 'عندي عذر!'],
  ['joke', '🤡', 'أنكّت عشان أهدّي الجو'],
  ['blame', '👉', 'أخوي هو السبب!'],
];
const MOM_REACT = {
  up: ['😊 ما شاء الله عليك!', '🥹 الله يحفظك.', '😌 [هذا ولدي|هذي بنتي]!', '😍 يا عيني!'],
  down: ['😠 نتفاهم في البيت.', '😤 صدق؟!', '🙄 ما توقعتها منك.', '😑 …'],
  laugh: ['😂 هههه الله يهديك!', '🤭 المعلم[|ة] ضحك[|ت] بعد!'],
};

export function startBoss(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const look = { ...(opts.look || defaultLook(g, 10)), gender: g, age: 10, glasses: false, acc: null, beard: 0 };
  if (g === 'm') look.head = 'none';
  const kidSvg = (mood) => avatar({ ...look, mood }, 64);
  const momSvg = avatar({ ...defaultLook('f', 37), skin: look.skin ?? 1, scarf: 0 }, 64);
  const dadSvg = avatar({ ...defaultLook('m', 40), skin: look.skin ?? 1, head: 'shemagh' }, 64);
  const teachSvg = (i) => g === 'f' ? avatar({ ...defaultLook('f', 30 + i * 5), skin: i % 4, scarf: [1, 3, 6, 8][i] }, 64) : avatar({ ...defaultLook('m', 30 + i * 6), skin: i % 4, head: ['ghutra', 'none', 'taqiya', 'ghutra'][i], beard: i % 3, glasses: i === 1 || i === 3 }, 64);

  root.innerHTML = `<div class="mg boss"><div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🏫 اجتماع أولياء الأمور</span><span class="mg-mod" id="mg-mod"></span></div><div class="bo-stage" id="bo"></div><div class="mg-over" id="mg-over"></div></div>`;
  const $bo = root.querySelector('#bo'), $over = root.querySelector('#mg-over'), $mod = root.querySelector('#mg-mod');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__boss = () => S;
  let S, timer = 0;

  function reset() {
    const sv = loadChild();
    const traits = Object.entries(sv.traits || {}).filter(([k]) => BOOK[k]).sort((a, b) => b[1] - a[1]);
    const good = traits.filter(([k]) => BOOK[k][2]);
    const bad = traits.filter(([k]) => !BOOK[k][2]);
    const dad = forced === 'dad' || (!forced && Math.random() < 0.3);
    // ٤ جولات: صفات شينة أول، وبعدين زينة، والباقي عام
    const claims = [];
    for (const [k] of bad.slice(0, 2)) claims.push({ k, icon: BOOK[k][0], good: false, txt: BOOK[k][3], counters: BOOK[k][4] });
    for (const [k] of good.slice(0, 1)) claims.push({ k, icon: BOOK[k][0], good: true, txt: BOOK[k][3] });
    for (const x of shuffle(GENERIC)) { if (claims.length >= 4) break; claims.push({ k: null, icon: x[0], good: !!x[1], txt: x[2], counters: x[3] }); }
    while (claims.length > 4) claims.pop();
    S = {
      state: 'intro', dad, pride: 50, round: 0, claims: shuffle(claims), traits, good, hand: [], picked: new Set(), log: [], drawing: forced === 'drawing' || (!forced && Math.random() < 0.5), drawDone: false, honestDraw: null, plays: playsOf(sv),
    };
    $mod.textContent = dad ? '👨 أبوك جاء بدال أمك!' : '';
    intro();
  }
  function playsOf(sv) {
    return ['plays', 'groc', 'foot', 'bike', 'bus', 'mkt', 'rope', 'kit'].reduce((n, k) => n + (k === 'plays' ? (sv.plays ? 1 : 0) : sv[k]?.plays ? 1 : 0), 0);
  }
  const parent = () => (S.dad ? 'أبوك' : 'أمك');
  const parentSvg = () => (S.dad ? dadSvg : momSvg);

  function intro() {
    const opts2 = S.good.slice(0, 8);
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card">
      <h2>🏫 اجتماع أولياء الأمور</h2>
      <div class="quote"><div class="frame sm">${parentSvg()}</div><div><b>${parent()}</b><p>«اليوم بسمع من كل المعلمين عنك… [تعال|تعالي] معي، وإذا قالوا شي [دافع|دافعي] عن نفسك بالأدلة!»</p></div></div>
      ${S.dad ? '<p class="gl-mod">👨 أبوك أشد من أمك… الغلط عنده يحسب أكثر!</p>' : ''}
      <h3>🃏 [اختار|اختاري] ٣ أوراق من شخصيتك</h3>
      ${opts2.length ? `<p class="mk-small">هذي صفاتك الزينة اللي طلعت في ألعاب الفصل. كل ورقة تنلعب مرة وحدة.</p>
        <div class="bo-pick">${opts2.map(([k, n]) => `<button class="bo-card trait" data-mg="pick" data-k="${k}"><i>${BOOK[k][0]}</i><b>${BOOK[k][1]}</b><small>×${ar(n)}</small></button>`).join('')}</div>`
        : '<p class="gl-mod">😬 ما عندك ولا صفة زينة للحين… [العب|العبي] ألعاب الفصل عشان تجمع أوراق! تقدر[|ين] تدخل بالأوراق العامة بس.</p>'}
      <p class="mk-small">[لعبت|لعبتي] ${ar(S.plays)} من ألعاب الفصل</p>
      <div class="mg-actions"><button class="btn big green" data-mg="start">🚪 ندخل الفصل</button><button class="btn pill" data-mg="exit">رجوع</button></div>
    </div>`);
    if (opts2.length <= 3) opts2.forEach(([k]) => S.picked.add(k));
    syncPick();
  }
  function syncPick() {
    for (const b of $over.querySelectorAll('[data-mg=pick]')) b.classList.toggle('on', S.picked.has(b.dataset.k));
  }

  function round() {
    const c = S.claims[S.round];
    const [ti, tn] = SUBJ[g][S.round];
    S.cur = c; S.left = TURN; S.state = 'claim';
    $bo.innerHTML = T(`
      <div class="bo-room">
        <div class="bo-board">${ti} ${tn}</div>
        <div class="bo-people">
          <div class="bo-p"><div class="frame">${teachSvg(S.round)}</div><b>المعلم[|ة]</b></div>
          <div class="bo-p"><div class="frame" id="bo-par">${parentSvg()}</div><b>${parent()}</b></div>
        </div>
        <div class="bo-claim ${c.good ? 'good' : 'bad'}"><i>${c.icon}</i><p>«${c.txt}»</p></div>
        <div class="bo-pride"><span>😠</span><div><i id="bo-pr" style="width:${S.pride}%"></i></div><span>😍</span></div>
        <div class="bo-timer"><i id="bo-tm"></i></div>
      </div>
      <div class="bo-me"><div class="frame sm">${kidSvg(c.good ? 'happy' : 'sad')}</div><p id="bo-react">${c.good ? '😊 …' : '😬 وش [أقول|أقول]؟'}</p></div>
      <div class="bo-hand">
        ${GEN_CARDS.map(([k, i, t]) => `<button class="bo-card" data-mg="play" data-k="${k}"><i>${i}</i><b>${t}</b></button>`).join('')}
        ${S.hand.map((k) => `<button class="bo-card trait" data-mg="play" data-k="t:${k}"><i>${BOOK[k][0]}</i><b>${BOOK[k][1]}</b></button>`).join('')}
      </div>`);
    S.t0 = performance.now();
  }
  function play(key) {
    if (S.state !== 'claim') return;
    S.state = 'react';
    const c = S.cur;
    const mul = S.dad ? 1.3 : 1;
    let d = 0, line = '', react = 'up', kid = '';
    if (key === 'timeout') { d = -6; line = `${parent()}: «ساكت[|ة]؟! يعني صح الكلام؟»`; react = 'down'; }
    else if (key.startsWith('t:')) {
      const k = key.slice(2);
      S.hand = S.hand.filter((x) => x !== k);
      kid = BOOK[k][4];
      if (!c.good && c.counters?.includes(k)) { d = 20; line = 'المعلم[|ة]: «أوه! ما كنت أعرف هالشي… شكلي ظلمتك.»'; }
      else if (c.good) { d = 10; line = 'المعلم[|ة]: «وكمان؟! ما شاء الله!»'; }
      else { d = 7; line = 'المعلم[|ة]: «حلو… بس مو موضوعنا 😅»'; }
      S.log.push(`${BOOK[k][0]} ${BOOK[k][1]}`);
    } else if (key === 'confess') {
      kid = c.good ? 'شكراً… بس هذا من تربية أهلي 😇' : 'صح… وأوعدكم أتحسن من بكرة!';
      d = c.good ? 4 : 8; line = c.good ? `${parent()}: «🥹 الله يحفظك.»` : `${parent()}: «الاعتراف بالغلط شجاعة.»`;
    } else if (key === 'excuse') {
      kid = pick(['كان عندي صداع!', 'الشمس كانت في عيوني!', 'القلم خلص حبره!', 'الواي فاي فصل!']);
      if (Math.random() < 0.5) { d = 4; line = 'المعلم[|ة]: «طيب… أقبل العذر هالمرة.»'; } else { d = -8; react = 'down'; line = 'المعلم[|ة]: «نفس العذر الأسبوع اللي فات!»'; }
    } else if (key === 'joke') {
      kid = pick(['أستاذ، هذا من الذكاء الزايد! 😎', 'يعني أنا مشهور[|ة] في المدرسة؟ 😂', 'هذا مو أنا، هذا توأمي!']);
      if (Math.random() < 0.5) { d = 6; react = 'laugh'; line = 'الكل ضحك! 😂'; } else { d = -8; react = 'down'; line = `${parent()} [طالعك|طالعتك] نظرة… 😶`; }
    } else if (key === 'blame') {
      kid = 'أخوي الصغير هو السبب! 👉';
      d = c.good ? -4 : -12; react = 'down'; line = `${parent()}: «أخوك عمره أربع سنين!! 😤»`;
    }
    if (d < 0) d = Math.round(d * mul);
    if (react === 'up' && d < 0) react = 'down';
    S.pride = clamp(S.pride + d, 0, 100);
    const r = pick(MOM_REACT[react]);
    const $r = $bo.querySelector('#bo-react');
    $r.textContent = T(kid ? `«${kid}»` : '…');
    $bo.querySelector('.bo-hand').innerHTML = T(`<div class="bo-result ${d >= 0 ? 'up' : 'down'}"><p>${line}</p><p class="bo-par">${parent()}: ${r}</p><b>${d >= 0 ? '+' : ''}${ar(d)}</b></div>`);
    $bo.querySelector('#bo-pr').style.width = `${S.pride}%`;
    setTimeout(next, 2200);
  }
  function next() {
    S.round++;
    if (S.drawing && !S.drawDone && S.round === 2) return drawingRound();
    if (S.round >= S.claims.length) return verdict();
    round();
  }
  function drawingRound() {
    S.drawDone = true; S.state = 'draw';
    $bo.innerHTML = T(`<div class="bo-room"><div class="bo-board">🖍️ مفاجأة!</div>
      <div class="bo-claim bad"><i>🖼️</i><p>المعلم[|ة] [طلع|طلعت] ورقة من الدرج: رسمة للمعلم[|ة] بخشم كبير وقرون 😂 «هذي رسمتك يا %n%؟»</p></div>
      <div class="bo-pride"><span>😠</span><div><i id="bo-pr" style="width:${S.pride}%"></i></div><span>😍</span></div></div>
      <div class="bo-hand"><button class="bo-card" data-mg="draw" data-v="yes"><i>😅</i><b>إيه أنا… آسف[|ة]! بس رسمتك حلو[|ة]</b></button><button class="bo-card" data-mg="draw" data-v="no"><i>🙈</i><b>لا مو أنا!</b></button></div>`);
  }
  function drawPick(v) {
    if (S.state !== 'draw') return;
    S.state = 'react';
    let d, line;
    if (v === 'yes') { S.honestDraw = true; d = 8; line = 'المعلم[|ة] ضحك[|ت]: «على الأقل [صادق|صادقة]! بس الخشم مو كبير لهالدرجة 😂»'; }
    else { S.honestDraw = false; const caught = Math.random() < 0.7; d = caught ? Math.round(-14 * (S.dad ? 1.3 : 1)) : 2; line = caught ? `المعلم[|ة]: «بس اسمك مكتوب تحتها يا %n%!» 😳` : 'المعلم[|ة]: «طيب… بدور صاحبها.» 😏'; }
    S.pride = clamp(S.pride + d, 0, 100);
    $bo.querySelector('.bo-hand').innerHTML = T(`<div class="bo-result ${d >= 0 ? 'up' : 'down'}"><p>${line}</p><b>${d >= 0 ? '+' : ''}${ar(d)}</b></div>`);
    $bo.querySelector('#bo-pr').style.width = `${S.pride}%`;
    setTimeout(() => { if (S.round >= S.claims.length) verdict(); else round(); }, 2200);
  }

  function verdict() {
    S.state = 'over';
    const p = S.pride;
    const tier = p >= 75 ? 'proud' : p >= 45 ? 'ok' : 'angry';
    const V = {
      proud: ['😍 [أمك|أبوك] فخور[ة|] فيك!', '«ما شاء الله عليك! الجمعة نطلع البر ونشوي، وأنت اللي [تختار|تختارين] الأكل!» 🏕️'],
      ok: ['😌 مو بطال!', '«زين… بس فيه أشياء نبي نتحسن فيها. نتفاهم على العشا.»'],
      angry: ['😤 نتفاهم في البيت!', '«الآيباد مسحوب أسبوع! 📵 ومن بكرة نراجع الواجبات سوا.»'],
    }[tier];
    V[0] = V[0].replace('[أمك|أبوك]', S.dad ? 'أبوك' : 'أمك').replace('[ة|]', S.dad ? '' : 'ة');
    const score = Math.round(p * 10 + S.plays * 25);
    const sv = loadChild();
    sv.boss = sv.boss || { plays: 0, best: 0 };
    sv.boss.plays++;
    const best = score > sv.boss.best; if (best) sv.boss.best = score;
    sv.childDone = true;
    sv.verdict = tier;
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
    const top = S.traits.slice(0, 6);
    $over.className = 'mg-over show';
    $over.innerHTML = T(`<div class="mg-card ${tier === 'angry' ? 'lose' : 'win'}">
      <h2>${V[0]}</h2>
      <div class="quote"><div class="frame sm">${parentSvg()}</div><div><b>${parent()}</b><p>${V[1]}</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <div class="bo-cert">
        <h3>🎓 شهادة فصل الطفولة</h3>
        <p>تشهد عيلتك إن <b>%n%</b> [خلص|خلصت] فصل الطفولة وطلعت فيه هالصفات:</p>
        <div class="bo-top">${top.length ? top.map(([k, n], i) => `<span class="${i === 0 ? 'first' : ''}">${BOOK[k][0]} ${BOOK[k][1]}<small>×${ar(n)}</small></span>`).join('') : '<span>🙂 ولا صفة للحين… [العب|العبي] ألعاب الفصل!</span>'}</div>
        ${S.honestDraw === true ? '<p class="mk-small">🖼️ و[اعترفت|اعترفتي] بالرسمة… الصراحة تنحسب لك.</p>' : S.honestDraw === false ? '<p class="mk-small">🙈 و[أنكرت|أنكرتي] الرسمة… المعلم[|ة] ما [نسى|نست].</p>' : ''}
        <p class="bo-next">📚 هالصفات بتنتقل معك لفصل المدرسة… قريباً!</p>
      </div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 اجتماع ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>
    </div>`);
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]');
    if (!b || b.disabled) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'pick' && S.state === 'intro') {
      const k = b.dataset.k;
      if (S.picked.has(k)) S.picked.delete(k); else if (S.picked.size < 3) S.picked.add(k);
      return syncPick();
    }
    if (a === 'start' && S.state === 'intro') { S.hand = [...S.picked]; $over.className = 'mg-over'; $over.innerHTML = ''; return round(); }
    if (a === 'play') return play(b.dataset.k);
    if (a === 'draw') return drawPick(b.dataset.v);
  });
  function tick() {
    if (S?.state === 'claim') {
      const left = TURN - (performance.now() - S.t0) / 1000;
      const tm = $bo.querySelector('#bo-tm');
      if (tm) tm.style.width = `${Math.max(0, left / TURN * 100)}%`;
      if (left <= 0) play('timeout');
    }
  }
  timer = setInterval(tick, 100);
  function stop(exit) { clearInterval(timer); if (exit) opts.onExit?.(); }
  reset();
  return { stop, debug: () => S };
}
