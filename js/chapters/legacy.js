// فصل الشيخوخة، الزعيم: «لمّة الأجيال» 👨‍👩‍👧‍👦
// ١) الأحفاد يسألونك عن الحياة… والأجوبة من دروس كل الفصول (المقاضي، الإيميل المزيف، الغاز، أول راتب…)
// ٢) الوصية الطيبة: [اختر|اختاري] ٣ أشياء [تورّثها|تورّثينها] لهم. ٣) شهادة العمر: ملخص حياتك من الطفولة لين اليوم 📜. بدون وقت.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksOld, perkHtmlOld, saveOld, patchOld, lifeSummary } from './old.js';
import { sfx } from '../sfx.js';

// [الحفيد، السؤال، [[جواب، قيمة]…]] القيمة: 2 حكيم، 1 يضحّك، -1 غلط
const QS = [
  ['«[جدو|جدتي]، كيس رز ٥ كيلو بـ٤٥، وكيس ١٠ كيلو بـ٧٩… أيهم أوفر؟» 🍚', [['الكبير: الكيلو فيه أرخص، والرز ما يخرب', 2], ['اللي لونه أحلى 😄', 1], ['الصغير دايم أوفر', -1]]],
  ['«جاني إيميل: ربحت آيفون! أرسل بيانات البطاقة…» 📧', [['احتيال! لا ترسل شي، وبلّغ عنه', 2], ['أرسل… يمكن صدق 🤷', -1], ['قول لهم يرسلونه لجدك 😂', 1]]],
  ['«شميت ريحة غاز بالمطبخ… أشغّل النور عشان أشوف؟» 🔥', [['لا! لا مفاتيح ولا نار: افتح الشبابيك واطلع وكلّم الكبار', 2], ['إيه شغّله', -1], ['صوّرها سناب 📸', 1]]],
  ['«أول راتب لي… وش أسوي فيه؟» 💸', [['ادّخر جزء، وساعد أهلك، واصرف بعقل', 2], ['جوال جديد بكل الراتب! 📱', -1], ['عطني نصه 😏', 1]]],
  ['«زميلي بالمشروع ما يشتغل… أسوي شغله وأسكت؟» 👥', [['كلّمه بهدوء، وإذا ما تغيّر قول للدكتور بصراحة', 2], ['احذف اسمه من المشروع بدون ما تقوله', -1], ['خله يطبخ لكم بداله 🍳😂', 1]]],
  ['«بقدّم القهوة… أبدأ بمين؟» ☕', [['بالكبير، وبعدين اللي على يمينه', 2], ['بنفسي أول 😎', -1], ['باللي يعطيني عيدية أكثر 😂', 1]]],
  ['«عندي مقابلة وظيفة… وش أقول لو سألوني عن عيوبي؟» 🤝', [['اذكر عيب حقيقي وكيف تشتغل عليه', 2], ['قول: ما عندي عيوب 😎', -1], ['قول: أنام كثير 😴', 1]]],
  ['«ضعت بالسوق… وش أسوي؟» 🛒', [['روح لشخص أمين مثل البياع وقول اسمك واسم أهلك', 2], ['اطلع من السوق وروح البيت لحالك', -1], ['اشتر بالونة وانتظر 🎈😂', 1]]],
  ['«ليش نرتب البيت؟ كذا عادي!» 🛋️', [['البيت المرتب مريح وآمن… والممر لازم يكون فاضي', 2], ['لأن أمك قالت 😂', 1], ['ما يحتاج، خله مكوّم', -1]]],
];
const WILL = [
  ['🤍', 'الصدق… حتى لو صعب', 1], ['🤲', 'بر الوالدين', 1], ['🏦', 'ادّخر ولو ريال', 1], ['👨‍👩‍👧', 'صلة الرحم: زوروا بعض', 1],
  ['📚', 'العلم ما ينتهي', 1], ['🧊', 'الصبر والهدوء', 1],
  ['🔌', 'لا تعطون أحد شاحنكم 😂', 0], ['📺', 'الريموت ما يطلع من الصالة!', 0], ['🍲', 'المندي يوم الجمعة… فرض 😋', 0],
];
const KIDS = [{ n: 'فهودي', f: 0, age: 10 }, { n: 'سلمى', f: 1, age: 9 }, { n: 'تركي', f: 0, age: 6 }, { n: 'لولو', f: 1, age: 12 }];
const TITLES = [
  [(s) => s.chapters >= 6 && s.score >= 700, '👑 [عميد|عميدة] العيلة'],
  [(s) => s.wise >= 5, '🦉 [حكيم|حكيمة] الأجيال'],
  [(s) => s.laughs >= 3, '😂 [ضحكة|ضحكة] العيلة'],
  [(s) => s.chapters >= 4, '🌳 جذر العيلة'],
  [() => true, '🥹 [الجد|الجدة] الحنون[|ة]'],
];
const TRAITS = [
  ['wisdomkeeper', '🦉', '[يورّث|تورّث] الحكمة', (s) => s.wise >= 5],
  ['jokester', '😂', 'خفيف[|ة] دم للآخر', (s) => s.laughs >= 2],
  ['fullife', '🌳', 'عاش[|ت] كل الفصول', (s) => s.chapters >= 6],
];

export function startLegacy(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksOld();
  const look = opts.look || defaultLook(g, 72);
  const meAv = avatar({ ...look, gender: g, age: 72, head: g === 'm' ? 'ghutra' : undefined, beard: g === 'm' ? 2 : 0, glasses: true, mood: 'happy' }, 70);
  const kidAv = (k) => avatar({ ...defaultLook(k.f ? 'f' : 'm', k.age), skin: 1, hair: k.f ? 2 : 0 }, 46);
  root.innerHTML = T(`<div class="mg legacy">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="lg-ph">❓ أسئلة الأحفاد</span><span>⭐ <b id="lg-s">٠</b></span></div>
    <div class="lg-scene"><div class="frame">${meAv}</div><div class="lg-kids">${KIDS.map((k) => `<div class="frame sm">${kidAv(k)}</div>`).join('')}</div></div>
    <div class="lg-stage" id="lg-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__leg = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function reset() {
    S = { state: 'intro', phase: 'qs', qs: QS.slice().sort(() => Math.random() - 0.5).slice(0, 6), qi: 0, wise: 0, laughs: 0, wrong: 0, will: [], score: 0 };
    const uses = { brain: 'تتذكر[|ين] الدروس أسهل', social: 'الأحفاد يضحكون أكثر', heart: 'الوصية تلمس قلوبهم 🥹' };
    card(`<h2>👨‍👩‍👧‍👦 لمّة الأجيال</h2>
      <p>العيلة كلها متجمعة عندك… والأحفاد حولك بالأسئلة! 🥹</p>
      <ul class="mk-rules"><li>❓ ٦ أسئلة عن الحياة… من دروس كل الفصول اللي [عشتها|عشتيها]</li><li>🤍 الوصية: [اختر|اختاري] ٣ أشياء [تورّثها|تورّثينها] لهم</li><li>📜 وفي الآخر: شهادة العمر</li><li>⏳ ما فيه وقت… [خذ|خذي] راحتك</li></ul>
      ${perkHtmlOld(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🛋️ تعالوا يا حبايبي</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function drawQ() {
    $('#lg-s').textContent = ar(S.score);
    const [q, ans] = S.qs[S.qi]; const k = KIDS[S.qi % KIDS.length];
    $('#lg-stage').innerHTML = T(`<p class="mk-small">❓ ${ar(S.qi + 1)} من ${ar(S.qs.length)} · ${k.n} ${k.f ? 'تسأل' : 'يسأل'}:</p><div class="iv-bub pop">${q}</div>
      <div class="iv-ans">${ans.map((a, i) => [a, i]).sort(() => Math.random() - 0.5).map(([[t, v], i]) => `<button class="qz-o ${P.has('brain') && v === 2 ? 'hint' : ''}" data-a="${i}">${t}</button>`).join('')}</div>`);
  }
  function answer(i) {
    const v = S.qs[S.qi][1][i][1];
    if (v === 2) { S.wise++; S.score += 60; } else if (v === 1) { S.laughs++; S.score += P.has('social') ? 30 : 20; } else { S.wrong++; sfx('buzz'); }
    const k = KIDS[S.qi % KIDS.length];
    const line = v === 2 ? pick(['«آهاا! ما كنت أدري» 🤔', '«حفظتها!» 👍', '«[جدو يعرف|جدتي تعرف] كل شي!» 🤩']) : v === 1 ? pick(['«ههههههه» 😂', '«[جدو يمزح|جدتي تمزح]!» 🤣']) : pick(['«متأكد[|ة]؟» 🤨', '«أمي تقول غير كذا…» 😅']);
    $('#lg-stage').innerHTML = T(`<div class="pt-res"><b>${k.n}</b><p>${line}</p></div>`);
    S.lock = true;
    setTimeout(() => { if (S.state !== 'play') return; S.lock = false; S.qi++; if (S.qi >= S.qs.length) { S.phase = 'will'; $('#lg-ph').textContent = '🤍 الوصية'; return drawWill(); } drawQ(); }, 1100);
  }
  function drawWill() {
    $('#lg-s').textContent = ar(S.score);
    $('#lg-stage').innerHTML = T(`<div class="iv-bub pop">«[جدو|جدتي]… وش [تبينا|تبينا] نتذكر منك دايم؟» 🥹</div><p class="mk-small">[اختر|اختاري] ٣ (${ar(S.will.length)}/٣)</p>
      <div class="lg-will">${WILL.map(([ic, t], i) => `<button class="lg-w ${S.will.includes(i) ? 'on' : ''}" data-w="${i}"><i>${ic}</i>${t}</button>`).join('')}</div>
      <div class="mg-actions"><button class="btn big green" data-give="1" ${S.will.length === 3 ? '' : 'disabled'}>🤍 [وصّيهم|وصّيهم]</button></div>`);
  }
  function give() {
    const serious = S.will.filter((i) => WILL[i][2]).length; const fun = 3 - serious;
    S.score += serious * 40 + fun * 15 + (P.has('heart') ? 30 : 0);
    S.laughs += fun;
    S.phase = 'cert';
    finish();
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play' && !S.lock) {
      const a = e.target.closest('[data-a]'); if (a && S.phase === 'qs') return answer(+a.dataset.a);
      const w = e.target.closest('[data-w]');
      if (w && S.phase === 'will') { const i = +w.dataset.w; const j = S.will.indexOf(i); if (j >= 0) S.will.splice(j, 1); else if (S.will.length < 3) S.will.push(i); return drawWill(); }
      const gv = e.target.closest('[data-give]'); if (gv && !gv.disabled && S.phase === 'will') return give();
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawQ(); }
  });

  function finish() {
    S.state = 'over';
    const life = lifeSummary();
    const chapters = life.filter((x) => x.done).length + 1;
    S.score += chapters * 30;
    const st = { wise: S.wise, laughs: S.laughs, chapters, score: S.score };
    const title = T(TITLES.find(([f]) => f(st))[1]);
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveOld('legacy', S.score, got.map((x) => x[0]), { title });
    patchOld((sv) => { sv.oldDone = true; sv.title = title; });
    const will = S.will.map((i) => `${WILL[i][0]} ${WILL[i][1]}`);
    const bye = [['qurshain', 'ربيتك صح… والحين [ربيت|ربيتي] جيل 😏🥹'], ['jadda', 'كان زمان… وصار زمانك. الله يحفظكم كلكم 🤲'], ['maqult', 'ما قلت لك من البداية؟ [بتصير|بتصيرين] أحسن واحد بالعيلة!'], ['law', 'لو رجعت الأيام… كنت بسوي مثلك بالضبط 🥹']];
    const sayN = pick(bye);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>📜 شهادة العمر</h2>
      <div class="bo-cert lg-cert"><h3>${title}</h3>
        <div class="lg-life">${[...life, { ic: '👴', name: 'الشيخوخة', done: true, txt: `${ar(S.wise)} أجوبة حكيمة · ${ar(S.laughs)} ضحكة` }].map((x) => `<div class="${x.done ? 'ok' : ''}"><i>${x.ic}</i><b>${x.name}</b><small>${T(x.txt)}</small></div>`).join('')}</div>
        <p><b>🤍 وصيتك:</b><br>${will.join('<br>')}</p></div>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <p class="mk-small">🎉 خلصت كل فصول العمر! ${chapters < 7 ? `(باقي ${ar(7 - chapters)} فصول ما [خلصتها|خلصتيها] 👀)` : '🏆'}</p>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 لمّة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, 'win');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
