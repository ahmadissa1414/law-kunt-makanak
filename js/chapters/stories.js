// فصل الشيخوخة: «قصص زمان» 📖
// الأحفاد حولك: «[جدو|جدتي]، [احكِ|احكي] لنا قصة!» … [اختر|اختاري] قصة من حياتك و[احكها|احكيها] مقطع مقطع.
// كل حفيد يحب نوع: فهودي يحب الأكشن، سلمى تحب الضحك، وتركي الصغير ينام لو [طوّلت|طوّلتي] بالتفاصيل 😴. وفي الآخر: وش الحكمة؟
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksOld, perkHtmlOld, saveOld, lifeFacts } from './old.js';

// كل مقطع: [سؤال الأحفاد، [[نص، نوع]…]]. الأنواع: action / funny / lesson / detail
const STORIES = (F) => [
  {
    ic: '🛒', name: 'يوم [ضعت|ضعت] في السوق وأنا صغير[|ة]',
    beats: [
      ['«وين كنتوا؟»', [['كنا بسوق الخضار يوم الخميس، والزحمة زحمة!', 'action'], ['كان السوق فيه ٣٢ دكان… و[عديتها|عديتها] كلها 🧮', 'detail'], ['وأمي ماسكة إيدي… لين شفت بالونة 🎈', 'funny']]],
      ['«وبعدين؟!»', [['[لحقت|لحقت] البالونة… والتفت ما لقيت أحد! 😱', 'action'], ['البالونة كانت حمرا، لا… برتقالية… لا حمرا 🤔', 'detail'], ['[صرت|صرت] أصيح وأنا ماسك[|ة] البالونة 😂', 'funny']]],
      ['«خفت؟»', [['إيه! بس [تذكرت|تذكرت] كلام أمي: «لو ضعت، [روح|روحي] للبياع وقول اسمك»', 'lesson'], ['[ركضت|ركضت] بين الناس أدور وجه أعرفه 🏃', 'action'], ['البياع عطاني موزة عشان [أسكت|أسكت] 🍌😂', 'funny']]],
      ['«لقيتوك؟»', [['البياع نادى بالمكرفون: «مين فاقد طفل؟»… وأمي جت تركض!', 'action'], ['أخذ الموضوع ٤٥ دقيقة بالضبط ⏱️', 'detail'], ['أمي ضمتني وقالت: «من اليوم ما تفك إيدي!» 😂', 'funny']]],
    ],
    moral: [['لو ضعت: [روح|روحي] لشخص أمين وقول اسمك', 1], ['البالونات خطيرة 🎈', 0], ['لا [تروح|تروحين] السوق أبد', 0]],
  },
  {
    ic: '🚗', name: 'يوم [تعلمت|تعلمت] السواقة',
    beats: [
      ['«مين علمك؟»', [['أبوي… ومن أول دقيقة قال: «لا تسرع!» 😤', 'funny'], ['كانت سيارة موديل قديم، لونها بيج، فيها ٤ أبواب…', 'detail'], ['طلعنا للطريق البري، والشمس تغرب 🌅', 'action']]],
      ['«صعبة؟»', [['[ضغطت|ضغطت] البنزين بدال البريك! 😱', 'action'], ['المرايات لازم تضبطها ٣ مرات قبل تتحرك', 'detail'], ['أبوي مسك قلبه وقال «يا ساتر» ١٠٠ مرة 😂', 'funny']]],
      ['«صدمتوا؟»', [['لا! [وقفت|وقفت] قبل الجمل بمتر 🐪', 'action'], ['الجمل طالعني وكأنه يقول «وش تسوي؟» 😂', 'funny'], ['[تعلمت|تعلمت] إن الهدوء أهم من السرعة', 'lesson']]],
      ['«وبعدين؟»', [['بعد شهر [نجحت|نجحت] بالاختبار من أول مرة 🎉', 'action'], ['وأبوي للحين يحكيها بكل مجلس 😂', 'funny'], ['رخصة السواقة كان لونها أخضر فاتح…', 'detail']]],
    ],
    moral: [['الهدوء والانتباه أهم من السرعة', 1], ['لا [تسوق|تسوقين] قدام جمل 🐪', 0], ['خل أبوك يسوق دايم', 0]],
  },
  {
    ic: '💼', name: 'أول يوم دوام',
    beats: [
      ['«وين [اشتغلت|اشتغلتي]؟»', [[`[صرت|صرت] ${F.job} في ${F.place}… أول وظيفة!`, 'action'], ['[لبست|لبست] أحسن لبس عندي و[وصلت|وصلت] قبل الكل بساعة 😂', 'funny'], ['المبنى كان ١٢ دور، و[أنا|أنا] بالدور السابع…', 'detail']]],
      ['«كان صعب؟»', [['المدير عطاني تقرير فيه أغلاط… لازم [ألاقيها|ألاقيها] قبل الاجتماع! 📊', 'action'], ['[ضغطت|ضغطت] «رد على الكل» بالغلط… ٢٠٠ موظف قروا ردي 🙈', 'funny'], ['الإيميلات كانت ٤٧ إيميل', 'detail']]],
      ['«وش [سويت|سويتي]؟»', [['[سألت|سألت] زميل قديم… وعلمني بكل صبر', 'lesson'], ['[قعدت|قعدت] للعصر أراجع الأرقام وحدة وحدة 🔍', 'action'], ['[شربت|شربت] ٥ فناجيل قهوة ☕☕☕', 'funny']]],
      ['«ونجحت؟»', [['المدير قال: «ممتاز!» … وأول راتب [عطيت|عطيت] منه أمي 🥹', 'lesson'], [`أول راتب كان ${ar(F.salary)} ريال… [حسيت|حسيت] إني مليونير 💸😂`, 'funny'], ['التقرير كان ٣ صفحات و١٢ جدول', 'detail']]],
    ],
    moral: [['اسأل اللي يعرف، ولا تستحي تتعلم', 1], ['لا تشرب قهوة كثير', 0], ['الوظيفة تعب، لا [تشتغل|تشتغلين] 😴', 0]],
  },
];
const KIDS = [
  { name: 'فهودي', likes: 'action', f: 0, age: 9 },
  { name: 'سلمى', likes: 'funny', f: 1, age: 8 },
  { name: 'تركي', likes: 'short', f: 0, age: 5 },
];
const TRAITS = [
  ['storyteller', '📖', 'حكواتي[|ة] العيلة', (s) => s.att >= 85],
  ['wiseelder', '🦉', 'حكيم[|ة]', (s) => s.moral && s.lessons >= 1],
  ['funnyelder', '😂', 'خفيف[|ة] دم', (s) => s.funny >= 3],
  ['boringelder', '😴', 'الأحفاد ناموا 😴', (s) => s.att < 40],
];

export function startStories(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksOld();
  const F = lifeFacts();
  const kidAv = (k, mood) => avatar({ ...defaultLook(k.f ? 'f' : 'm', k.age), skin: 1, hair: k.f ? 2 : 0, mood }, 54);
  root.innerHTML = T(`<div class="mg stories">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="st-ph">📖 القصة</span><span>👀 <b id="st-a">٧٠</b>٪</span><span>⭐ <b id="st-s">٠</b></span></div>
    <div class="sy-kids" id="sy-kids"></div>
    <div class="sy-att"><i id="sy-bar"></i></div>
    <div class="sy-stage" id="sy-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__sty = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', phase: 'pick', att: 70, story: null, bi: 0, score: 0, funny: 0, lessons: 0, details: 0, kids: KIDS.map(() => ({ mood: 'happy', line: '' })), told: [] };
    const uses = { social: 'الأحفاد ينتبهون أكثر', calm: 'التفاصيل ما تنوّمهم بسرعة', forgetful: 'تنسى وين وقفت 😅' };
    card(`<h2>📖 قصص زمان</h2>
      <p>الأحفاد متجمعين حولك: «[جدو|جدتي]، [احكِ|احكي] لنا قصة!» 🥹</p>
      <ul class="mk-rules"><li>📖 [اختر|اختاري] قصة من حياتك، و[احكها|احكيها] مقطع مقطع</li><li>🏃 فهودي يحب الأكشن · 😂 سلمى تحب الضحك · 😴 تركي ينام لو [طوّلت|طوّلتي] بالتفاصيل</li><li>👀 [خل|خلي] الانتباه عالي… وفي الآخر [اختر|اختاري] الحكمة</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlOld(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🛋️ [اجلس|اجلسي] بينهم</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function hud() {
    $('#st-a').textContent = ar(Math.round(S.att)); $('#st-s').textContent = ar(S.score);
    $('#sy-bar').style.width = `${S.att}%`;
    $('#sy-bar').className = S.att >= 70 ? 'hi' : S.att >= 40 ? 'mid' : 'lo';
    $('#sy-kids').innerHTML = T(KIDS.map((k, i) => `<div class="sy-kid ${S.kids[i].mood === 'sleep' ? 'zz' : ''}"><div class="frame">${kidAv(k, S.kids[i].mood === 'sleep' ? 'sad' : S.kids[i].mood)}</div><b>${k.name}</b><small>${S.kids[i].line || ({ action: '🏃 يحب الأكشن', funny: '😂 تحب الضحك', short: '😴 ينام بسرعة' })[k.likes]}</small></div>`).join(''));
  }
  function drawPick() {
    hud();
    $('#sy-stage').innerHTML = T(`<h3>📖 وش [تحكي|تحكين] لهم؟</h3><div class="iv-ans">${STORIES(F).map((s, i) => `<button class="qz-o" data-story="${i}">${s.ic} ${s.name}</button>`).join('')}</div>`);
  }
  function drawBeat() {
    hud();
    const st = S.story; const [q, opts2] = st.beats[S.bi];
    $('#st-ph').textContent = `📖 ${ar(S.bi + 1)}/${ar(st.beats.length)}`;
    $('#sy-stage').innerHTML = T(`<div class="sy-told">${S.told.map((t) => `<p>${t}</p>`).join('')}</div><div class="iv-bub pop">${q}</div>
      <div class="iv-ans">${opts2.map((o, i) => [o, i]).sort(() => Math.random() - 0.5).map(([[t], i]) => `<button class="qz-o" data-beat="${i}">${t}</button>`).join('')}</div>`);
  }
  function beat(i) {
    const [t, kind] = S.story.beats[S.bi][1][i];
    S.told.push(t);
    let d = { action: 10, funny: 10, lesson: 6, detail: -16 }[kind];
    if (kind === 'detail' && P.has('calm')) d = -10;
    if (P.has('social') && d > 0) d += 3;
    S.att = Math.max(0, Math.min(100, S.att + d));
    if (kind === 'funny') S.funny++; if (kind === 'lesson') S.lessons++; if (kind === 'detail') S.details++;
    KIDS.forEach((k, j) => {
      const m = S.kids[j];
      if (k.likes === kind) { m.mood = 'happy'; m.line = pick(kind === 'action' ? ['«واااو! وبعدين؟!» 🤩', '«كمّل كمّل!»'] : ['«هههههه» 😂', '«عيدها!» 🤣']); }
      else if (kind === 'detail') { if (k.likes === 'short') { m.mood = 'sleep'; m.line = '😴 Zzz…'; } else m.line = pick(['«طيب… وبعدين؟» 🥱', '(يلعب بأصابعه) 🥱']); }
      else if (m.mood !== 'sleep') m.line = kind === 'lesson' ? '«آهاا…» 🤔' : '🙂';
    });
    S.score += Math.max(0, d) * 3;
    S.bi++;
    if (S.bi >= S.story.beats.length) return drawMoral();
    drawBeat();
  }
  function drawMoral() {
    S.phase = 'moral'; hud();
    $('#st-ph').textContent = '🦉 الحكمة';
    $('#sy-stage').innerHTML = T(`<div class="sy-told">${S.told.map((t) => `<p>${t}</p>`).join('')}</div><div class="iv-bub pop">«طيب [جدو|جدتي]… وش نتعلم من القصة؟» 🤔</div>
      <div class="iv-ans">${S.story.moral.map((o, i) => [o, i]).sort(() => Math.random() - 0.5).map(([[t], i]) => `<button class="qz-o" data-moral="${i}">${t}</button>`).join('')}</div>`);
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const s = e.target.closest('[data-story]'); if (s && S.phase === 'pick') { S.story = STORIES(F)[+s.dataset.story]; S.phase = 'tell'; return drawBeat(); }
      const b2 = e.target.closest('[data-beat]'); if (b2 && S.phase === 'tell') return beat(+b2.dataset.beat);
      const m = e.target.closest('[data-moral]'); if (m && S.phase === 'moral') { S.moral = !!S.story.moral[+m.dataset.moral][1]; return finish(); }
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawPick(); }
  });

  function finish() {
    S.state = 'over';
    S.score += Math.round(S.att * 2) + (S.moral ? 80 : 0);
    const st = { att: S.att, moral: S.moral, lessons: S.lessons, funny: S.funny };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveOld('stories', S.score, got.map((x) => x[0]));
    const asleep = S.kids.filter((k) => k.mood === 'sleep').length;
    const sayN = S.att >= 85 ? pick([['qurshain', 'هذي القصة أنا علمتك إياها… بس أنت [حكيتها|حكيتيها] أحلى 😏'], ['trend', 'صورت الأحفاد وهم يسمعون… ١٠٠ ألف مشاهدة 📸🥹']])
      : asleep ? ['jadda', 'التفاصيل يا [ولدي|بنتي] خلها لك… الأطفال يبون الزبدة 😄'] : pick([['law', 'لو [ضحّكتهم|ضحّكتيهم] أكثر… كان طلبوا قصة ثانية.'], ['maqult', 'ما قلت لك؟ القصة الحلوة تبدأ بأكشن!']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.att >= 85 ? '🥹 «قصة ثانية! قصة ثانية!»' : asleep ? '😴 تركي نام…' : '📖 خلصت القصة'}</h2>
      <ul class="bs-report"><li>👀 انتباه الأحفاد: ${ar(Math.round(S.att))}٪</li><li>🦉 الحكمة: ${S.moral ? 'صح 👏' : 'ممم… مو هذي 😅'}</li>${asleep ? '<li>😴 تركي نام من التفاصيل</li>' : ''}</ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 قصة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.att >= 70 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
