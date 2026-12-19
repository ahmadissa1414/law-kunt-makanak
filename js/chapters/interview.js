// فصل أول وظيفة: «المقابلة الشخصية».
// بدون وقت! [اقرأ|اقرئي] شخصية اللي [يقابلك|يقابلك] من تصرفاته: الرسمي يحب الجواب المختصر، والودود يحب القصص، والتقني يحب الأرقام.
// وفي الآخر: «كم الراتب اللي [تتوقعه|تتوقعينه]؟» 💸
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksJob, perkHtmlJob, saveJob, myJob } from './job.js';
import { sfx } from '../sfx.js';

const TYPES = {
  formal: { name: 'رسمي[|ة]', clues: ['يطالع[|ت] الساعة كل شوي ⌚', 'يكتب[|تكتب] ملاحظات قصيرة جداً ✍️', 'ما [يبتسم|تبتسم] كثير 😐'], like: { short: 3, numbers: 2, story: 0 } },
  friendly: { name: 'ودود[|ة]', clues: ['[يضحك|تضحك] ويسولف[|ين] عن الطقس ☀️', '[سألك|سألتك] عن هواياتك قبل تبدأ المقابلة 🎮', 'مكتب[ه|ها] فيه صور عياله[|ا] 🖼️'], like: { story: 3, short: 1, numbers: 1 } },
  tech: { name: 'تقني[|ة]', clues: ['معه[|ا] لابتوب فيه جداول 📊', '[يسأل|تسأل] «كم؟» و«كيف قسته؟» 📏', 'فاتح[|ة] سيرتك ومسوي[|ة] عليها خطوط 🖍️'], like: { numbers: 3, short: 2, story: 0 } },
};
const BASE = { med: 13000, pharm: 11000, eng: 11000, cs: 10500, acc: 9000, biz: 8500, lang: 8000, media: 7500, tech: 6500 };
const TRAITS = [
  ['hiredpro', '🤝', 'انطباع[ه|ها] يجنن', (s) => s.imp >= 85],
  ['honestint', '🤍', 'صريح[|ة] بالمقابلة', (s) => s.bluffs === 0 && s.cred >= 100],
  ['negotiator', '💸', '[يعرف|تعرف] [يفاوض|تفاوض]', (s) => s.hired && s.salRatio >= 0.95],
  ['bluffer', '🎭', '[يهايط|تهايط]', (s) => s.bluffs >= 2],
  ['dresssmart', '👔', 'لبس[ه|ها] مرتب', (s) => s.outfitOk],
];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

export function startInterview(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksJob();
  const J = myJob();
  const look = opts.look || defaultLook(g, 23);
  const QS = () => [
    ['حدّثنا عن نفسك 🙂', [['short', `خريج[|ة] ${J.major.name}، أحب أتعلم، وأدور مكان أبدأ فيه صح`], ['story', 'من وأنا صغير[|ة] أفك الألعاب وأركبها… ومن هناك بدأ الشغف 😄'], ['numbers', 'تخرجت بمعدل ممتاز، وسويت ٣ مشاريع وتدريب صيفي شهرين'], ['bad', 'وش تبي[|ن] تعرف بالضبط؟ 😅']]],
    ['ليش [تبي|تبين] تشتغل عندنا؟', [['short', 'لأنكم رواد بالمجال، وأبي أضيف لكم'], ['story', 'أول مرة سمعت عنكم لما ساعدتوا جارنا… من يومها وأنا أتابعكم'], ['numbers', 'نموّكم السنة اللي فاتت ٢٠٪… وأبي أكون جزء من الـ٢٠٪ الجاية'], ['bad', 'عشان الراتب 💸 بصراحة']]],
    ['وش أكبر عيب فيك؟', [['short', 'أدقق زيادة أحياناً… وصرت أحدد وقت لكل مهمة'], ['story', 'في مشروع الجامعة تأخرت مرة لأني أبي كل شي مثالي… وتعلمت'], ['bluff', 'ما عندي عيوب الصراحة 😎'], ['bad', 'أنام كثير 😴']]],
    ['كلّمنا عن موقف صعب وكيف [حليته|حليتيه]', [['story', 'زميل[|ة] بالمشروع اختفى[|ت]… قسمت شغله[|ا] بيننا وسلّمنا بوقتنا'], ['numbers', 'تأخرنا أسبوع، رتبت جدول جديد وخلصنا قبل الموعد بيومين'], ['short', 'رتبت الأولويات، وتكلمت مع الفريق بوضوح'], ['bluff', 'عمري ما واجهت مشكلة 🤷']]],
    ['وين [تشوف|تشوفين] نفسك بعد ٥ سنين؟', [['short', 'بمنصب أكبر، وبخبرة أعمق في المجال'], ['numbers', '[قائد|قائدة] فريق من ٥ أشخاص، ومشاريع بأرقام واضحة'], ['story', 'أتخيل نفسي أدرّب الموظفين الجدد… زي ما أحد بيدربني الحين'], ['bad', 'بمكانك 😏']]],
    ['عندك أسئلة لنا؟', [['short', 'وش أهم شي [تتوقعه|تتوقعينه] مني أول ٣ شهور؟'], ['numbers', 'كم عدد الفريق، وكيف تقيسون النجاح؟'], ['story', 'وش أكثر شي [حبيته|حبيتيه] بشغلك هنا؟'], ['bad', 'متى الإجازة؟ 🏖️']]],
  ];
  const OUTFITS = g === 'f'
    ? [['formal', '👜', 'عباية رسمية وشنطة مرتبة'], ['smart', '👟', 'عباية ملونة وسنيكرز'], ['casual', '🦸', 'تيشيرت الأنمي تحت العباية 😂']]
    : [['formal', '👔', 'ثوب وشماغ مكوي'], ['smart', '👕', 'قميص وبنطلون'], ['casual', '🦸', 'تيشيرت الأنمي 😂']];
  root.innerHTML = `<div class="mg interview">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="iv-ph">🤝 المقابلة</span><span>✏️ <b id="iv-n">٠</b>/٦</span></div>
    <div class="iv-room"><div class="iv-hr" id="iv-hr"></div><div class="iv-bub" id="iv-bub">…</div></div>
    <div class="iv-clues" id="iv-clues"></div>
    <div class="iv-stage" id="iv-stage"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__ivw = () => S;
  let S, hrLook;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const bub = (t) => { const el = $('#iv-bub'); el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  const face = (mood) => { $('#iv-hr').innerHTML = `<div class="frame">${avatar({ ...hrLook, mood }, 70)}</div><b>${T(S.hrName)}</b>`; };

  function reset() {
    const type = TYPES[forced] ? forced : pick(Object.keys(TYPES));
    hrLook = { ...defaultLook(g, 40), skin: Math.floor(Math.random() * 4), glasses: type !== 'friendly', beard: g === 'm' ? 1 : 0, head: g === 'm' ? 'shemagh' : undefined, scarf: type === 'friendly' ? 5 : 1 };
    S = { state: 'intro', type, phase: 'outfit', qi: 0, qs: QS(), imp: 50, cred: 100, bluffs: 0, outfit: null, early: false, salary: 0, hired: false, log: [] };
    if (P.has('nervy')) S.imp -= 5; if (P.has('shady')) S.cred -= 10;
    S.hrName = g === 'f' ? pick(['أ. هيا', 'أ. منيرة', 'أ. نوف']) : pick(['أ. خالد', 'أ. فيصل', 'أ. ناصر']);
    $('#iv-clues').innerHTML = ''; $('#iv-stage').innerHTML = ''; face('happy'); bub('…');
    $('#iv-ph').textContent = '🤝 المقابلة';
    const uses = { brain: 'تلاحظ[|ين] شخصيته أسرع + تعرف[|ين] سوق الرواتب', social: 'الانطباع الأول أحلى', calm: 'الغلطة ما تخرّب كثير', organized: 'الوصول بدري يفرق أكثر', honest: 'الهياط ما يضرك كثير', creative: '', procrast: '', nervy: 'تبدأ[|ين] متوتر[|ة]', shady: 'سمعتك وصلتهم 😬' };
    card(`<h2>🤝 المقابلة الشخصية</h2>
      <p>أول مقابلة وظيفة! <b>${J.icon} ${J.title}</b> في <b>${J.place}</b>.</p>
      <ul class="mk-rules"><li>⏳ ما فيه وقت… [خذ|خذي] راحتك 😌</li><li>👀 [لاحظ|لاحظي] تصرفات اللي [يقابلك|تقابلك]: كل شخصية تحب نوع جواب</li><li>🎭 الهياط ممكن [ينكشف|ينكشف]!</li><li>💸 وفي الآخر [فاوض|فاوضي] على الراتب</li></ul>
      ${perkHtmlJob(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">👔 [جهّز|جهّزي] نفسك</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function drawOutfit() {
    bub('(في البيت) وش [ألبس|ألبس] للمقابلة؟ 🤔');
    $('#iv-stage').innerHTML = T(`<h3>👔 وش [تلبس|تلبسين]؟</h3><div class="iv-opts">${OUTFITS.map(([k, i, t]) => `<button class="fn-ch" data-out="${k}"><i>${i}</i><b>${t}</b></button>`).join('')}</div>`);
  }
  function drawArrive() {
    bub('الموعد الساعة ١٠… متى [تطلع|تطلعين] من البيت؟');
    $('#iv-stage').innerHTML = T(`<h3>🚗 متى [توصل|توصلين]؟</h3><div class="iv-opts"><button class="fn-ch" data-arr="early"><i>⏰</i><b>قبل بربع ساعة</b></button><button class="fn-ch" data-arr="ontime"><i>🕙</i><b>على الموعد بالضبط</b></button><button class="fn-ch" data-arr="late"><i>🐢</i><b>متأخر[|ة] ١٠ دقايق… «الزحمة!»</b></button></div>`);
  }
  function drawQ() {
    const [q, ans] = S.qs[S.qi];
    $('#iv-n').textContent = ar(S.qi);
    bub(`«${q}»`);
    $('#iv-stage').innerHTML = T(`<div class="iv-ans">${shuffle(ans.map((a, i) => [a, i])).map(([[, t], i]) => `<button class="qz-o" data-q="${i}">${t}</button>`).join('')}</div>`);
  }
  function choose(i) {
    const [, ans] = S.qs[S.qi]; const [st] = ans[i];
    const like = TYPES[S.type].like;
    let d = 0; let mood = 'happy'; let line = '';
    if (st === 'bad') {
      d = S.type === 'friendly' && S.qi === 4 ? 1 : (P.has('calm') ? -6 : -9); mood = d > 0 ? 'happy' : 'sad';
      line = d > 0 ? '«ههههه… حلوة 😄»' : pick(['«…» 😐', '«طيب…» 🤨', '«ممم… نكمل»']);
    } else if (st === 'bluff') {
      S.bluffs++; S.cred -= P.has('honest') ? 15 : 25; d = 4;
      const caught = S.type === 'tech' || Math.random() < 0.4;
      if (caught) { d = -8; mood = 'sad'; line = S.qi === 2 ? '«ما فيه أحد ما عنده عيوب 🙂… جاوب[|ي] بصراحة»' : '«طيب، [عطني|عطيني] مثال واحد؟» … 😶 (سكتّ[|ي])'; }
      else line = '«أوه… واثق[|ة] من نفسك 👀»';
    } else {
      d = [-2, 4, 9, 13][like[st] ?? 0]; if (P.has('social') && S.qi === 0) d += 3;
      mood = d >= 8 ? 'happy' : 'happy';
      line = d >= 12 ? pick(['«ممتاز! 👏»', '«هذا اللي أبي أسمعه»', '«حلو جداً ✍️»']) : d >= 8 ? pick(['«حلو 🙂»', '«تمام»', '«أوكي، واضح»']) : pick(['«طيب…»', '«ممم، أوكي»']);
      if (S.type === 'formal' && st === 'story') line = '«…يعني باختصار؟» ⌚';
      if (S.type === 'tech' && st === 'story') line = '«طيب بالأرقام؟» 📏';
      if (S.type === 'friendly' && st === 'numbers' && d < 9) line = '«ممم… أرقام كثير 😅»';
    }
    S.imp = Math.max(0, Math.min(100, S.imp + d));
    sfx(d >= 8 ? 'ding' : d < 0 ? 'buzz' : 'tick');
    S.log.push(st);
    face(mood); bub(line);
    $('#iv-stage').innerHTML = '';
    S.qi++;
    // تلميح إضافي بعد سؤالين
    if (S.qi === 2 || (P.has('brain') && S.qi === 1)) { const c = TYPES[S.type].clues.find((x) => !S.shown.includes(x)); if (c) { S.shown.push(c); $('#iv-clues').innerHTML += T(`<span>👀 ${c}</span>`); } }
    setTimeout(() => { if (S.state !== 'play') return; if (S.qi >= S.qs.length) salary(); else drawQ(); }, 1300);
  }
  const maxSal = () => Math.round((BASE[J.major.k] || 8500) * (0.8 + S.imp / 100 * 0.45) / 500) * 500;
  function salary() {
    S.phase = 'salary';
    $('#iv-n').textContent = ar(6);
    if (S.imp < 50) { S.hired = false; bub('«شكراً لوقتك… بنتواصل معك 🙂»'); face('sad'); return setTimeout(finish, 1400); }
    bub('«آخر سؤال: كم الراتب اللي [تتوقعه|تتوقعينه]؟» 💸');
    const b = BASE[J.major.k] || 8500;
    const asks = [Math.round(b * 0.75 / 500) * 500, Math.round(b * 0.95 / 500) * 500, Math.round(b * 1.1 / 500) * 500, Math.round(b * 1.4 / 500) * 500];
    $('#iv-stage').innerHTML = T(`<h3>💸 [اطلب|اطلبي] راتب:</h3><div class="iv-opts four">${asks.map((a) => `<button class="fn-ch" data-sal="${a}"><b>${ar(a)} ريال</b></button>`).join('')}<button class="fn-ch" data-sal="0"><b>🤷 اللي [تشوفونه|تشوفونه] مناسب</b></button></div>
      ${P.has('organized') || P.has('brain') ? `<p class="mk-small">🧮 الرواتب لهالوظيفة عادة بين ${ar(Math.round(b * 0.8 / 500) * 500)} و${ar(Math.round(b * 1.2 / 500) * 500)}</p>` : ''}`);
  }
  function askSal(a) {
    const mx = maxSal();
    S.hired = true; S.mx = mx;
    if (a === 0) { S.salary = Math.round(mx * 0.85 / 500) * 500; bub(`«نقدر نعطيك ${ar(S.salary)}» 🙂`); }
    else if (a <= mx) { S.salary = a; bub(a < mx * 0.8 ? '«تم! 😄» (وطالع[|ت] زميل[ه|ته] بنظرة… «رخيص[|ة]!»)' : '«تمام، موافقين 👍»'); }
    else if (a <= mx * 1.2) { S.salary = mx; bub(`«هذا كثير شوي… نقدر نعطيك ${ar(mx)}» 🤝`); }
    else { S.salary = Math.round(mx * 0.9 / 500) * 500; S.imp -= 5; bub(`«😅 هذا راتب مدير! … نقدر ${ar(S.salary)} بس»`); }
    $('#iv-stage').innerHTML = '';
    setTimeout(finish, 1500);
  }
  root.addEventListener('click', (e) => {
    const o = e.target.closest('[data-out]');
    if (o && S.phase === 'outfit') {
      S.outfit = o.dataset.out;
      const ok = S.outfit === 'formal' ? S.type !== 'friendly' : S.outfit === 'smart' ? S.type === 'friendly' : false;
      S.outfitOk = ok || (S.outfit === 'formal');
      S.imp += S.outfit === 'casual' ? (S.type === 'friendly' ? -3 : -10) : ok ? 6 : 2;
      S.phase = 'arrive'; return drawArrive();
    }
    const a = e.target.closest('[data-arr]');
    if (a && S.phase === 'arrive') {
      const v = a.dataset.arr;
      S.imp += v === 'early' ? (P.has('organized') ? 9 : 6) : v === 'ontime' ? 2 : (S.type === 'formal' ? -12 : -6);
      S.phase = 'q';
      const clues = shuffle(TYPES[S.type].clues).slice(0, P.has('brain') ? 2 : 1);
      S.shown = [...clues];
      $('#iv-clues').innerHTML = T(clues.map((c) => `<span>👀 ${c}</span>`).join(''));
      bub(v === 'late' ? '«… تفضّل[|ي]، [اجلس|اجلسي]» ⌚😐' : '«حياك الله! تفضّل[|ي]» 🙂');
      face(v === 'late' ? 'sad' : 'happy');
      return setTimeout(drawQ, 1300);
    }
    const q = e.target.closest('[data-q]'); if (q && S.phase === 'q' && S.state === 'play') return choose(+q.dataset.q);
    const s = e.target.closest('[data-sal]'); if (s && S.phase === 'salary' && S.state === 'play') { S.phase = 'done'; return askSal(+s.dataset.sal); }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawOutfit(); }
  });

  function finish() {
    S.state = 'over';
    const st = { imp: S.imp, cred: S.cred, bluffs: S.bluffs, hired: S.hired, salRatio: S.hired ? S.salary / S.mx : 0, outfitOk: !!S.outfitOk };
    const got = TRAITS.filter((x) => x[3](st));
    const score = Math.round(S.imp * 6 + S.cred * 2 + (S.hired ? S.salary / 50 : 0));
    const best = saveJob('interview', score, got.map((x) => x[0]), S.hired ? { salary: S.salary, hired: true } : {});
    const tp = TYPES[S.type];
    const sayN = S.hired && S.imp >= 80 ? pick([['maqult', 'ما قلت لك؟ الواحد يقرأ اللي قدامه قبل يتكلم.'], ['trend', '«أول وظيفة!» 🎉 نزلت[|ت] ستوري بالمكتب الجديد']])
      : !S.hired ? pick([['jadda', 'ولا يهمك، الرزق بيد الله… المقابلة الجاية أحسن.'], ['law', 'لو [جاوبت|جاوبتي] على قد السؤال… كان [انقبلت|انقبلتي].']])
        : pick([['areef', 'حيلة: [اسأل|اسألي] سؤال ذكي في آخر المقابلة، يفرق كثير.'], ['qurshain', `${ar(S.salary)}؟ زين! بس أول راتب… لجدك 😂`]]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.hired ? '📩 [انقبلت|انقبلتي]!' : '😕 «بنتواصل معك»'}</h2>
      ${S.hired ? `<div class="bo-cert ad-letter"><h3>📩 عرض وظيفي</h3><p>${J.place} [يسعده|يسعدها] انضمامك كـ<b>${J.title}</b></p><div class="ad-major">💸 ${ar(S.salary)} ريال</div><small>راتب شهري</small></div>` : '<p>المقابلة ما مشت زي ما تبي… [جرب|جربي] مرة ثانية!</p>'}
      <ul class="bs-report"><li>👀 اللي [قابلك|قابلتك] كان[|ت] <b>${tp.name}</b></li><li>⭐ الانطباع: ${ar(Math.round(S.imp))}٪</li><li>🤍 المصداقية: ${ar(Math.max(0, S.cred))}٪${S.bluffs ? ` (هايطت ${ar(S.bluffs)} مرة 🎭)` : ''}</li></ul>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مقابلة ثانية</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.hired ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
