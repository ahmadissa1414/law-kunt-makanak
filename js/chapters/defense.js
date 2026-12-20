// فصل الجامعة، الزعيم: «مناقشة التخرج… وحفل التخرج».
// ١) [رتّب|رتّبي] شرايح العرض. ٢) اللجنة تسألك: المشرف الطيب، والممتحن الخارجي الصعب، وعضو اللجنة اللي يحب التفاصيل.
// والتوتر يطلع… [تنفّس|تنفّسي]! ٣) حفل التخرج: المعدل من ٥، ومرتبة الشرف لو تستاهل، و[ارمِ|ارمي] الكاب 🎓
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksUni, perkHtmlUni, loadUni, patchUni, myMajor } from './uni.js';

const SLIDES = ['المقدمة', 'المشكلة', 'الأهداف', 'المنهجية', 'النتائج', 'التوصيات'];
const GEN_Q = [
  ['ليش [اخترت|اخترتي] هالموضوع بالذات؟', 'لأنه يحل مشكلة حقيقية، وعندي أرقام تثبت', 'المشرف قال لي 😅'],
  ['وش أكبر عيب في بحثك؟', 'العينة صغيرة، وذكرتها في حدود البحث', 'ما فيه عيوب، كامل 💯'],
  ['لو عندك وقت زيادة، وش [بتضيف|بتضيفين]؟', 'أوسّع العينة وأجرب على بيانات أكثر', 'أنام 😴'],
  ['وش الجديد اللي قدمته؟', 'طبّقت الفكرة على حالة محلية ما انبحثت قبل', 'غيرت الخط والألوان 🎨'],
  ['كيف [تأكدت|تأكدتي] من النتائج؟', 'كررت التجربة وقارنتها بدراسات سابقة', 'حسيت إنها صح 🤷'],
];
const GRP_Q = {
  health: [['ليش العينة ٣٠ مريض بس؟', 'لأنها المتاحة خلال مدة البحث، وذكرتها كحد', 'لأن ٣٠ رقم حلو'], ['[أخذت|أخذتي] موافقة المرضى؟', 'إيه، موافقة مكتوبة ولجنة الأخلاقيات وافقت', 'هم ما اعترضوا 😬']],
  cs: [['ليش اخترت هذي الخوارزمية؟', 'قارنتها بثلاث خوارزميات وكانت الأسرع', 'لقيتها في يوتيوب'], ['وش يصير لو زاد عدد المستخدمين؟', 'جربت ضغط ١٠ آلاف مستخدم والنظام صمد', 'إن شاء الله ما يزيدون 😅']],
  biz: [['كيف تأكدت إن الاستبيان يمثل السوق؟', 'وزعته على أعمار ومدن مختلفة', 'أرسلته لقروب العيلة'], ['مشروعك كم يكلف وكم يربح؟', 'حسبت التكاليف ونقطة التعادل بعد ١٨ شهر', 'يربح كثير إن شاء الله 💸']],
  gen: [['وش مصادرك؟', 'كتب ومقالات محكّمة، كلها موثقة', 'ويكيبيديا وتيك توك'], ['كيف [اخترت|اخترتي] المقابلات؟', 'عينة متنوعة بمعايير واضحة', 'اللي ردوا عليّ بالواتساب']],
};
const DODGE = 'سؤال ممتاز! بنضيفه في التوصيات 😌';
const PANEL = [
  { n: '[المشرف|المشرفة]', role: 'طيب[|ة]، يبيك تنجح', t: 15, look: { skin: 1, beard: 2, glasses: true, scarf: 4 } },
  { n: '[الممتحن|الممتحنة] الخارجي[|ة]', role: 'صعب[|ة]… ما يرحم', t: 12, look: { skin: 3, beard: 1, glasses: false, scarf: 0 } },
  { n: 'عضو اللجنة', role: 'يحب التفاصيل 🔍', t: 13, look: { skin: 2, beard: 3, glasses: true, scarf: 7 } },
];
const GOOD_U = ['regpro', 'compact', 'goodprofs', 'teamlead', 'honestleader', 'soloworker', 'teamglue', 'zoompro', 'sharpanswer', 'present', 'chefU', 'memorycook', 'carefulcook', 'plannerG', 'eventqueen', 'delegator', 'hostess'];
const BAD_U = ['regfail', 'creditthief', 'burnoutU', 'memeU', 'zoomsleep', 'smokeboy', 'hungryroom', 'chaosG'];
const MODS = [
  { key: 'tough', icon: '😤', name: 'الممتحن معصّب', desc: 'وقت أسئلته أقل… والتوتر يطلع أسرع' },
  { key: 'tech', icon: '🖥️', name: 'البروجكتر خربان', desc: 'العرض بيعلّق في النص… كمّل من راسك!' },
  { key: 'family', icon: '👨‍👩‍👧', name: 'أهلك حاضرين', desc: 'أمك بالصف الأول تصوّر… لا [تتوتر|تتوترين]!' },
];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

export function startDefense(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(s, g);
  const P = perksUni();
  const Mj = myMajor();
  const look = opts.look || defaultLook(g, 22);
  const panel = PANEL.map((p) => ({ ...p, svg: avatar({ ...defaultLook(g, 50), ...p.look, beard: g === 'm' ? p.look.beard : 0 }, 50) }));
  const mom = avatar({ ...defaultLook('f', 50), skin: look.skin ?? 1, scarf: 0 }, 54);
  root.innerHTML = `<div class="mg defense">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="df-ph">📑 العرض</span><span>⏱️ <b id="df-t">٠</b></span><span class="on-emb">😰 <i><b id="df-n"></b></i></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="df-panel" id="df-panel">${panel.map((p, i) => `<div class="df-p" data-pi="${i}"><div class="frame sm">${p.svg}</div><b>${T(p.n)}</b></div>`).join('')}</div>
    <div class="df-stage" id="df-stage"></div>
    <p class="sd-say" id="df-say"></p>
    <div class="df-foot" id="df-foot"><button class="mg-b" id="df-br">🫁<small>[تنفّس|تنفّسي]</small></button></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  $('#df-br').innerHTML = T($('#df-br').innerHTML);
  function $(s) { return root.querySelector(s); }
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__def = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const say = (t) => { const el = $('#df-say'); el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.55 ? pick(MODS) : null;
    const gq = shuffle(GEN_Q).slice(0, 4), mq = shuffle(GRP_Q[Mj.grp] || GRP_Q.gen);
    // كل عضو سؤالين
    const qs = [[0, gq[0]], [1, mq[0]], [2, gq[1]], [1, gq[2]], [2, mq[1]], [0, gq[3]]].map(([who, q]) => ({ who, q, opts: shuffle([['good', q[1]], ['dodge', DODGE], ['bad', q[2]]]) }));
    S = { state: 'intro', mod, phase: 'slides', t: 32, order: shuffle(SLIDES.map((s, i) => i)), next: 0, slideErr: 0, nerve: P.has('nervy') ? 25 : 10, qs, qi: 0, qt: 0, good: 0, dodge: 0, bad: 0, late: 0, breaths: 0, cap: 0, capDir: 1 };
    $('#mg-mod').textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    $('#df-stage').innerHTML = ''; $('#df-ph').textContent = '📑 العرض'; $('#df-foot').hidden = false;
    const uses = { brain: 'الجواب القوي يبان', calm: 'التوتر يطلع أبطأ', social: 'المشرف يساعدك مرة', organized: 'وقت أكثر لترتيب الشرايح', honest: 'اللجنة تصدقك', creative: 'عرضك يلفت النظر', procrast: 'جهزت متأخر… وقت أقل', nervy: 'تبدأ[|ين] متوتر[|ة]', shady: 'اللجنة تشك فيك' };
    if (P.has('organized')) S.t += 6; if (P.has('procrast')) S.t -= 5;
    const tr = loadUni().traits || {};
    const n = Object.values(tr).reduce((a, b) => a + b, 0);
    card(`<h2>🎓 مناقشة التخرج</h2>
      <p>آخر يوم في الجامعة! مشروع تخرجك في <b>${Mj.icon} ${Mj.name}</b> قدام اللجنة.</p>
      <ul class="mk-rules"><li>📑 [رتّب|رتّبي] شرايح العرض بالترتيب الصح</li><li>🎤 ٦ أسئلة من اللجنة… الجواب القوي أحسن شي</li><li>😌 «بنضيفه في التوصيات» تنفع مرة… مو كل مرة 😂</li><li>🫁 لو التوتر طلع [تنفّس|تنفّسي]… بس الوقت يمشي</li><li>🎓 بعدها حفل التخرج والمعدل!</li></ul>
      <p class="mk-small">${n ? `🎓 ألعاب الجامعة اللي لعبتها بتأثر في معدلك (${ar(n)} صفة)` : '🎓 [العب|العبي] ألعاب الجامعة قبل… عشان معدلك يرتفع'}</p>
      ${perkHtmlUni(P, uses)}
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🎤 [ادخل|ادخلي] القاعة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function drawSlides() {
    $('#df-stage').innerHTML = `<p class="df-hint">[رتّب|رتّبي] الشرايح: اضغط[|ي] الأولى، بعدين الثانية…</p>
      <div class="df-done">${SLIDES.slice(0, S.next).map((s, i) => `<span>${ar(i + 1)}. ${s}</span>`).join('')}</div>
      <div class="df-slides">${S.order.map((i) => `<button class="df-s ${i < S.next ? 'used' : ''}" data-s="${i}" ${i < S.next ? 'disabled' : ''}>📄 ${SLIDES[i]}</button>`).join('')}</div>`;
    $('#df-stage').innerHTML = T($('#df-stage').innerHTML);
  }
  function tapSlide(i) {
    if (S.phase !== 'slides' || S.state !== 'play') return;
    if (i === S.next) { S.next++; say(pick(['📄 تمام', '📄 صح', '📄 ✔️'])); if (S.next === SLIDES.length) { say('📑 العرض جاهز! اللجنة دخلت…'); setTimeout(startQs, 900); S.phase = 'wait'; } drawSlides(); }
    else { S.slideErr++; S.t -= 1.5; S.nerve = Math.min(100, S.nerve + 4); shake(); say(`🤔 لا… قبلها فيه ${SLIDES[S.next]}؟`); drawNerve(); }
  }
  function startQs() { S.phase = 'qs'; $('#df-ph').textContent = '🎤 المناقشة'; nextQ(); }
  function nextQ() {
    if (S.qi >= S.qs.length) return ceremony();
    const q = S.qs[S.qi];
    const p = panel[q.who];
    S.qt = p.t * (q.who === 1 && S.mod?.key === 'tough' ? 0.75 : 1); S.qmax = S.qt; S.lock = false;
    root.querySelectorAll('.df-p').forEach((el, i) => el.classList.toggle('ask', i === q.who));
    if (S.mod?.key === 'tech' && S.qi === 2) say('🖥️ البروجكتر طفى! «كمّل بدون عرض…» 😱');
    drawQ();
  }
  function drawQ() {
    const q = S.qs[S.qi]; const p = panel[q.who];
    const blur = S.nerve >= 80;
    $('#df-stage').innerHTML = T(`<div class="qz-q"><i>${S.qi + 1 <= 9 ? ['١', '٢', '٣', '٤', '٥', '٦'][S.qi] : ''}</i><p><small>${p.n} (${p.role}):</small><br>«${q.q[0]}»</p></div>
      <div class="qz-timer"><i id="df-qt"></i></div>
      <div class="df-ans">${q.opts.map(([k, t], i) => `<button class="qz-o ${P.has('brain') && k === 'good' ? 'hint' : ''} ${blur && k === 'good' && S.qi % 2 ? 'blur' : ''}" data-a="${i}"><b>${'أبج'[i]}</b>${t}</button>`).join('')}</div>`);
  }
  function answer(i) {
    if (S.phase !== 'qs' || S.lock || S.state !== 'play') return;
    S.lock = true;
    const q = S.qs[S.qi]; const k = q.opts[i][0];
    const tough = q.who === 1;
    if (k === 'good') { S.good++; S.nerve = Math.max(0, S.nerve - 8); say(pick(['«ممتاز… واضح إنك [تعبت|تعبتي]» 👏', '«جواب مقنع» ✍️', '«هذا اللي أبيه!»'])); }
    if (k === 'dodge') { S.dodge++; if (S.dodge >= 2) { S.nerve = Math.min(100, S.nerve + 12); say(S.dodge >= 3 ? '«كل شي بتضيفه بالتوصيات؟! 😂 التوصيات صارت أطول من البحث»' : '«ثاني مرة توصيات؟ 🤨»'); } else say('«طيب… سجّلناها 📝»'); }
    if (k === 'bad') { S.bad++; S.nerve = Math.min(100, S.nerve + (tough ? 20 : 14)); say(tough ? '«…» 😐 الممتحن كتب شي بالورقة' : '«هممم… متأكد[|ة]؟» 🤨'); if (P.has('social') && !S.helped && q.who !== 0) { S.helped = true; say('🙋 المشرف: «قصد[ه|ها] إن…» وغطّى عليك! 😅'); S.bad--; S.good++; } }
    drawNerve();
    root.querySelectorAll('.df-ans .qz-o').forEach((b, j) => b.classList.add(q.opts[j][0] === 'good' ? 'ok' : j === i ? 'no' : 'gone'));
    setTimeout(() => { S.qi++; nextQ(); }, 1100);
  }
  function breathe() {
    if (S.state !== 'play' || S.phase === 'cap' || S.phase === 'done') return;
    S.breaths++; S.nerve = Math.max(0, S.nerve - (P.has('calm') ? 20 : 14));
    if (S.phase === 'qs') S.qt -= 1.5; else S.t -= 1;
    say(pick(['🫁 شهيق… زفير… 😮‍💨', '🫁 هدّي… انت[|ي] [جاهز|جاهزة]', '🫁 تمام، ركّز[|ي]']));
    drawNerve();
  }
  const drawNerve = () => { $('#df-n').style.width = `${S.nerve}%`; $('#df-n').parentElement.parentElement.classList.toggle('neg', S.nerve >= 70); };
  function shake() { const el = root.querySelector('.mg'); el.classList.add('shaky'); setTimeout(() => el.classList.remove('shaky'), 400); }

  function gpa() {
    const t = loadUni().traits || {};
    let v = 3.3;
    for (const k of GOOD_U) if (t[k]) v += Math.min(2, t[k]) * 0.07;
    for (const k of BAD_U) if (t[k]) v -= Math.min(2, t[k]) * 0.1;
    v += (S.good * 0.12 - S.bad * 0.12 - Math.max(0, S.dodge - 1) * 0.06) - S.slideErr * 0.02;
    if (P.has('brain')) v += 0.1; if (P.has('shady')) v -= 0.1;
    return Math.max(2, Math.min(5, Math.round(v * 100) / 100));
  }
  function ceremony() {
    S.phase = 'cap'; S.gpa = gpa();
    $('#df-ph').textContent = '🎓 حفل التخرج';
    root.querySelectorAll('.df-p').forEach((el) => el.classList.remove('ask'));
    $('#df-foot').hidden = true;
    say(S.mod?.key === 'family' ? '👩 أمك بالصف الأول: «زغروووطة!» 🎉📸' : '🎓 نادوا اسمك… «' + name + '!» 👏');
    $('#df-stage').innerHTML = T(`<div class="df-cap"><div class="frame">${avatar({ ...look, gender: g, age: 22, head: g === 'm' ? 'shemagh' : undefined, mood: 'happy' }, 90)}</div>
      <p>[ارمِ|ارمي] الكاب 🎓 لما المؤشر يوصل فوق!</p>
      <div class="df-capbar"><i id="df-cb"></i><em></em></div>
      <button class="btn big green" id="df-throw">🎓 [ارمِ|ارمي]!</button></div>`);
    $('#df-throw').addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.phase !== 'cap') return; S.capHit = S.cap; S.phase = 'done'; const good = S.cap >= 0.82; say(good ? '🎓✨ طار الكاب للسماء! صورة الموسم 📸' : '🎓 طاح الكاب على راس اللي جنبك 😂'); setTimeout(finish, 1300); });
  }

  root.addEventListener('pointerdown', (e) => {
    const s = e.target.closest('[data-s]'); if (s) { e.preventDefault(); return tapSlide(+s.dataset.s); }
    const a = e.target.closest('[data-a]'); if (a) { e.preventDefault(); return answer(+a.dataset.a); }
  });
  $('#df-br').addEventListener('pointerdown', (e) => { e.preventDefault(); breathe(); });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawSlides(); drawNerve(); say('📑 العرض لخبط ترتيبه… [رتّبه|رتّبيه] بسرعة!'); }
  });

  function tick(dt) {
    if (S.state !== 'play') return;
    const nr = (P.has('calm') ? 0.6 : 1) * (S.mod?.key === 'family' ? 1.25 : 1) * (S.mod?.key === 'tough' ? 1.15 : 1);
    if (S.phase === 'slides') {
      S.t -= dt; $('#df-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
      S.nerve = Math.min(100, S.nerve + dt * 1.2 * nr); drawNerve();
      if (S.t <= 0) { S.slideErr += SLIDES.length - S.next; S.next = SLIDES.length; say('⏰ خلص الوقت… [دخلت|دخلتي] والعرض ملخبط 😬'); S.phase = 'wait'; drawSlides(); setTimeout(startQs, 900); }
    }
    if (S.phase === 'qs' && !S.lock) {
      S.qt -= dt;
      S.nerve = Math.min(100, S.nerve + dt * 2.2 * nr); drawNerve();
      $('#df-t').textContent = ar(Math.max(0, Math.ceil(S.qt)));
      const b = $('#df-qt'); if (b) { b.style.width = `${Math.max(0, S.qt / S.qmax * 100)}%`; b.classList.toggle('low', S.qt < 3); }
      if (S.qt <= 0) { S.lock = true; S.late++; S.bad++; S.nerve = Math.min(100, S.nerve + 10); drawNerve(); say('😶 [سكتت|سكتتي]… «طيب، السؤال اللي بعده» 😬'); setTimeout(() => { S.qi++; nextQ(); }, 1000); }
    }
    if (S.phase === 'cap') {
      S.cap += dt * 1.3 * S.capDir;
      if (S.cap >= 1) { S.cap = 1; S.capDir = -1; } if (S.cap <= 0) { S.cap = 0; S.capDir = 1; }
      const cb = $('#df-cb'); if (cb) { cb.style.height = `${S.cap * 100}%`; cb.classList.toggle('ok', S.cap >= 0.82); }
    }
  }

  function finish() {
    S.state = 'over';
    const G = S.gpa;
    const honor = G >= 4.75 ? 'الأولى' : G >= 4.25 ? 'الثانية' : null;
    const capOk = (S.capHit || 0) >= 0.82;
    const got = [];
    if (S.good >= 5) got.push(['defensepro', '🎤', 'ناقش[|ت] زي الأستاذ']);
    if (honor) got.push(['honorsU', '🏅', `مرتبة الشرف ${honor}`]);
    if (S.dodge >= 3) got.push(['dodger', '😌', '[ملك|ملكة] التوصيات']);
    if (S.nerve < 40) got.push(['calmdefense', '🧊', 'أعصاب حديد']);
    if (capOk) got.push(['capthrow', '🎓', 'صورة التخرج الأسطورية']);
    patchUni((sv) => {
      sv.traits = sv.traits || {}; for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
      sv.defense = sv.defense || { plays: 0, best: 0 }; sv.defense.plays++;
      if (G > (sv.defense.best || 0)) sv.defense.best = G;
      sv.uniDone = true; sv.gpa = Math.max(sv.gpa || 0, G);
    });
    const tr = loadUni().traits || {};
    const NAMES = { regpro: '🗓️ [ملك|ملكة] التسجيل', compact: '🧳 جدول مضغوط', earlybird8: '🌅 صاحب[|ة] الثامنة', goodprofs: '⭐ [يعرف|تعرف] الدكاترة', regfail: '😵 التسجيل غلبك', teamlead: '🧭 قائد[|ة] قروب', honestleader: '🤍 [ينسب|تنسب] الفضل لأهله', creditthief: '😏 [ياخذ|تاخذ] الفضل', soloworker: '🦸 شايل[|ة] القروب', teamglue: '🤝 روح الفريق', burnoutU: '🥱 نام على اللابتوب', zoompro: '💻 [محترف|محترفة] أونلاين', memeU: '😂 ميم الدفعة', sharpanswer: '🎯 جواب[ه|ها] حاضر', present: '✍️ دايم حاضر[|ة]', zoomsleep: '😴 [نام|نامت] بالمحاضرة', chefU: '👨‍🍳 شيف السكن', memorycook: '🧠 يحفظ الطبخة', smokeboy: '🚨 شغّل جهاز الحريق', hungryroom: '😩 جوّع الشباب', carefulcook: '🥄 يقلّب بوقته', plannerG: '🗺️ مخططة فعاليات', eventqueen: '👑 ملكة الفعاليات', delegator: '🙋‍♀️ توزع المهام', hostess: '🌸 تعرف تستقبل', chaosG: '🌀 الفوضى غلبتها', defensepro: '🎤 ناقش[|ت] زي الأستاذ', honorsU: '🏅 مرتبة الشرف', dodger: '😌 [ملك|ملكة] التوصيات', calmdefense: '🧊 أعصاب حديد', capthrow: '🎓 صورة أسطورية' };
    const top = Object.entries(tr).filter(([k]) => NAMES[k]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const sayN = honor ? pick([['maqult', 'ما قلت لك؟ التعب ما يروح.'], ['trend', `«مرتبة الشرف ${honor}» 🏅 العيلة كلها نزلت ستوري!`]])
      : G >= 3.5 ? pick([['jadda', 'الحمدلله اللي عشت وشفتك [متخرج|متخرجة] 🥹'], ['qurshain', 'مبروك! متى أول راتب؟ ترى لجدك نصيب 😂']])
        : pick([['law', 'لو [ذاكرت|ذاكرتي] شوي أكثر… كان المعدل غير.'], ['areef', 'حيلة: المعدل مهم، بس الخبرة والتدريب أهم بالشغل.']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${honor ? '🏅 [متخرج|متخرجة] بمرتبة الشرف!' : '🎓 [تخرجت|تخرجتي]!'}</h2>
      <div class="bo-cert ad-letter"><h3>📜 شهادة البكالوريوس</h3><p>تشهد الجامعة بأن الطالب[|ة] <b>${name}</b> أتم[|ت] متطلبات التخرج في:</p><div class="ad-major">${Mj.icon} ${Mj.name}</div><div class="df-gpa"><b>${G.toFixed(2).replace('.', '٫').replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])}</b><small>من ٥</small></div>${honor ? `<p class="bo-next">🏅 مع مرتبة الشرف ${honor}</p>` : ''}</div>
      <div class="quote"><div class="frame sm">${mom}</div><div><b>أمك</b><p>«${honor ? 'يا [ولدي|بنتي] رفعت راسنا! 😭🎉' : pick(['الحمدلله! بنسوي عزيمة للعيلة كلها 🎉', 'وأخيراً [تخرجت|تخرجتي]! متى [تتوظف|تتوظفين]؟ 😂'])}»</p></div></div>
      <ul class="bs-report"><li>🎤 أجوبة قوية: ${ar(S.good)} من ٦${S.dodge ? ` · توصيات: ${ar(S.dodge)}` : ''}${S.late ? ` · سكوت: ${ar(S.late)}` : ''}</li><li>📑 أخطاء ترتيب العرض: ${ar(S.slideErr)}</li><li>😰 التوتر في الآخر: ${ar(Math.round(S.nerve))}٪${S.breaths ? ` (تنفّست ${ar(S.breaths)} مرة)` : ''}</li><li>🎓 رمية الكاب: ${capOk ? 'أسطورية ✨' : 'طاح على اللي جنبك 😂'}</li></ul>
      <div class="bo-cert"><h3>🎓 شخصيتك في الجامعة</h3><div class="bo-top">${top.length ? top.map(([k, v], i) => `<span class="${i === 0 ? 'first' : ''}">${NAMES[k]}<small>×${ar(v)}</small></span>`).join('') : '<span>🙂 [العب|العبي] ألعاب الجامعة عشان تبان صفاتك</span>'}</div>
        <p class="bo-next">➡️ الفصل الجاي: أول وظيفة… قريباً!</p></div>
      <div class="mg-traits">${got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('')}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith("«") ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 [أعيد|أعيد] المناقشة</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, 'win');
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
