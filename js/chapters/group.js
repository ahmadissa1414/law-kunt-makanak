// فصل الجامعة: «المشروع الجماعي».
// ٥ أيام، ٦ مهام، و٣ زملاء… واحد يختفي، وواحد يقول «بكرة»، وواحد يسويها بسرعة ويخربها 😅
// [وزّع|وزّعي] المهام، [انغز|انغزي] الكسلان، وفي الآخر الدكتور يسأل: «مين سوّى أكثر شي؟»
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksUni, perkHtmlUni, saveUni, myMajor } from './uni.js';

const DAY = 16;
const NDAYS = 5;
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const KINDS = {
  shatir: { icon: '🌟', name: 'الشاطر[|ة]', sp: 1.0, q: 0.9 },
  ghost: { icon: '👻', name: '[المختفي|المختفية]', sp: 0.9, q: 0.8 },
  lazy: { icon: '😴', name: '[الكسول|الكسولة]', sp: 0.7, q: 0.7 },
  perfect: { icon: '🧐', name: '[الكمالي|الكمالية]', sp: 0.45, q: 1.0 },
  hasty: { icon: '⚡', name: '[المستعجل|المستعجلة]', sp: 1.5, q: 0.5 },
};
const NAMES_M = ['سلطان', 'ماجد', 'تركي', 'بندر', 'عزام', 'نواف'];
const NAMES_F = ['جود', 'لمى', 'رهف', 'شهد', 'غدير', 'دانة'];
const MODS = [
  { key: 'early', icon: '📢', name: 'الدكتور قدّم التسليم', desc: 'في نص الأسبوع بيقول: «التسليم الأربعاء بدل الخميس!»' },
  { key: 'sick', icon: '🤒', name: 'زكام', desc: 'يوم الثلاثاء بتمرض شوي وما تقدر تشتغل' },
  { key: 'drama', icon: '😤', name: 'زعل بالقروب', desc: 'اثنين من القروب بيزعلون من بعض… [صلّح|صلّحي] بينهم!' },
];
const TRAITS = [
  ['teamlead', '🧭', 'قائد[|ة] قروب', (s) => s.grade >= 85],
  ['honestleader', '🤍', '[ينسب|تنسب] الفضل لأهله', (s) => s.ans === 'truth'],
  ['creditthief', '😏', '[ياخذ|تاخذ] الفضل', (s) => s.ans === 'me' && !s.meTop],
  ['soloworker', '🦸', 'شايل[|ة] القروب', (s) => s.myShare >= 0.5],
  ['teamglue', '🤝', 'روح الفريق', (s) => s.ans === 'all' && s.grade >= 70],
  ['burnoutU', '🥱', 'نام على اللابتوب', (s) => s.slept >= 2],
];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

export function startGroup(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksUni();
  const M = myMajor();
  const look = opts.look || defaultLook(g, 20);
  const doc = avatar({ ...defaultLook(g, 50), skin: 1, glasses: true, beard: g === 'm' ? 2 : 0, scarf: 1 }, 54);
  root.innerHTML = `<div class="mg group">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="gp-day">📅</span><span>⏱️ <b id="gp-t">٠</b></span><span>👉 <b id="gp-p">٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="gp-team" id="gp-team"></div>
    <p class="sd-say" id="gp-say"></p>
    <div class="gp-pool"><b>📋 المهام</b><div id="gp-tasks"></div><div class="gp-total"><i id="gp-tot"></i></div></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__grp = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const say = (t) => { const el = $('#gp-say'); el.textContent = T(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    const kinds = shuffle(['ghost', 'lazy', 'perfect', 'hasty', 'shatir']).slice(0, 3);
    if (!kinds.some((k) => k === 'ghost' || k === 'lazy')) kinds[0] = pick(['ghost', 'lazy']);
    const names = shuffle(g === 'f' ? NAMES_F : NAMES_M);
    const team = [{ me: true, name: g === 'f' ? 'انتي' : 'انت', kind: null, sp: 1.0, q: 0.85 + (P.has('brain') ? 0.1 : 0), task: null, st: 'free', energy: 100, work: 0, known: true, look }];
    kinds.forEach((k, i) => team.push({ name: names[i], kind: k, sp: KINDS[k].sp, q: KINDS[k].q, task: null, st: 'free', work: 0, known: P.has('brain') || P.has('organized'), lazyT: 4 + Math.random() * 3, ghostT: 7 + Math.random() * 8, look: { ...defaultLook(g, 20), skin: i % 4, hair: i + 1, glasses: k === 'perfect' } }));
    const tasks = [
      { icon: '🔎', name: 'البحث', w: 20 },
      { icon: '📝', name: 'التقرير', w: 24 },
      { icon: '📊', name: 'السلايدات', w: 18 },
      { icon: M.grp === 'health' ? '🧪' : M.grp === 'cs' ? '💻' : M.grp === 'biz' ? '📈' : '🎙️', name: M.grp === 'health' ? 'التجربة بالمختبر' : M.grp === 'cs' ? 'البرمجة' : M.grp === 'biz' ? 'دراسة السوق' : 'المقابلات', w: 24 },
      { icon: '🧮', name: 'تحليل النتائج', w: 20 },
      { icon: '🎤', name: 'تدريب العرض', w: 16 },
    ].map((t, i) => ({ ...t, id: i, done: 0, q: 0, by: null }));
    S = { state: 'intro', mod, t: DAY * NDAYS, elapsed: 0, team, tasks, sel: null, pokes: 5 + (P.has('social') ? 2 : 0), slept: 0, sickT: 0, sickDone: false, earlyDone: false, drama: null, dramaDone: false, chatT: 5 };
    $('#mg-mod').textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    $('#gp-team').innerHTML = ''; $('#gp-tasks').innerHTML = '';
    const uses = { brain: 'تعرف[|ين] شخصياتهم من أول يوم', organized: 'تعرف[|ين] شخصياتهم من أول يوم', social: '+٢ نغزات، والمختفي يرد عليك', calm: 'تعبك أبطأ', honest: 'الدكتور يصدقك', creative: 'سلايداتك أحلى', procrast: 'تبدأ[|ين] يوم الاثنين 😅', nervy: '', shady: 'الدكتور يشك فيك' };
    card(`<h2>👥 المشروع الجماعي</h2>
      <div class="quote"><div class="frame sm">${doc}</div><div><b>[الدكتور|الدكتورة]</b><p>«المشروع على مجموعات، والتسليم الخميس. وأبي أعرف مين سوّى إيش 🧐»</p></div></div>
      <ul class="mk-rules"><li>📋 [اضغط|اضغطي] مهمة، وبعدين [اضغط|اضغطي] على واحد من القروب</li><li>😴👻 لو أحد وقف… [اضغط|اضغطي] عليه [تنغزه|تنغزينه] (النغزات محدودة)</li><li>🦸 تقدر[|ين] [تسوي|تسوين] بنفسك… بس تتعب وتنام!</li><li>⭐ كل واحد جودة شغله تختلف</li></ul>
      ${perkHtmlUni(P, uses)}
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">💬 [افتح|افتحي] قروب الواتساب</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const W = () => S.tasks.reduce((a, t) => a + t.w, 0);
  const doneW = () => S.tasks.reduce((a, t) => a + Math.min(t.w, t.done), 0);
  function status(m) {
    if (m.me && S.sickT > 0) return ['🤒 مريض[|ة]…', 'bad'];
    if (m.st === 'sleep') return ['💤 [نمت|نمتي] على اللابتوب', 'bad'];
    if (m.st === 'idle') return ['😴 «بكرة أسويه…»', 'bad'];
    if (m.st === 'ghost') return ['👻 آخر ظهور: أمس', 'bad'];
    if (m.st === 'drama') return ['😤 زعلان[|ة]', 'bad'];
    if (m.task !== null) { const t = S.tasks[m.task]; return [`${t.icon} ${t.name}`, 'ok']; }
    return ['☕ فاضي[|ة]', ''];
  }
  function draw() {
    $('#gp-team').innerHTML = T(S.team.map((m, i) => { const [s, c] = status(m); const t = m.task !== null ? S.tasks[m.task] : null; return `<button class="gp-m ${c} ${S.sel !== null ? 'pick' : ''}" data-m="${i}">
      <div class="frame sm">${avatar({ ...m.look, gender: g, age: 20, mood: c === 'bad' ? 'sad' : 'happy' }, 40)}</div>
      <div class="gp-mi"><b>${m.name}${m.me ? '' : ` <small>${m.known ? KINDS[m.kind].icon + ' ' + KINDS[m.kind].name : '❓'}</small>`}</b><span>${s}</span>
      ${t ? `<div class="qz-timer"><i style="width:${Math.min(100, t.done / t.w * 100)}%"></i></div>` : ''}
      ${m.me ? `<div class="gp-en"><i style="width:${m.energy}%"></i></div>` : ''}</div>
      ${t ? `<em data-back="${i}">↩️</em>` : ''}</button>`; }).join(''));
    const free = S.tasks.filter((t) => t.done < t.w && !S.team.some((m) => m.task === t.id));
    const fin = S.tasks.filter((t) => t.done >= t.w);
    $('#gp-tasks').innerHTML = free.map((t) => `<button class="gp-t ${S.sel === t.id ? 'on' : ''}" data-t="${t.id}">${t.icon} ${t.name}<small>${ar(Math.round(t.done / t.w * 100))}٪</small></button>`).join('') + fin.map((t) => `<span class="gp-t done">✅ ${t.name}</span>`).join('');
    $('#gp-tot').style.width = `${doneW() / W() * 100}%`;
    $('#gp-p').textContent = ar(S.pokes);
  }
  function tapMember(i) {
    if (S.state !== 'play') return;
    const m = S.team[i];
    if (S.sel !== null) {
      const t = S.tasks[S.sel];
      if (m.me && S.sickT > 0) return say('🤒 انت مريض[|ة]… [خلّ|خلّي] غيرك');
      if (m.task !== null) say(`🔁 ${m.name} ترك[|ت] ${S.tasks[m.task].name} و[مسك|مسكت] ${t.name}`);
      else say(m.me ? pick(['🦸 خلاص، أنا بسويها!', '☕ قهوة وبنبدأ…']) : `📋 ${m.name}: «${pick(['تم 👍', 'أبشر[|ي]', 'أوكي بس لا [تستعجلني|تستعجليني]', '👍🏻'])}»`);
      m.task = S.sel; S.sel = null;
      return draw();
    }
    // نغزة
    if (['idle', 'ghost', 'drama', 'sleep'].includes(m.st)) {
      if (m.st === 'sleep') return say('💤 خله[|ا] [ينام|تنام] شوي…');
      if (m.st === 'drama') { m.st = 'free'; const o = S.team.find((x) => x !== m && x.st === 'drama'); if (o) o.st = 'free'; S.dramaDone = true; say('🤝 [صلّحت|صلّحتي] بينهم! «خلاص سامحتك»'); return draw(); }
      if (S.pokes <= 0) return say('😩 خلصت النغزات!');
      S.pokes--;
      m.known = true;
      if (m.st === 'idle') { m.st = 'work'; m.lazyT = 4 + Math.random() * 3; say(`👉 ${m.name}: «${pick(['طيب طيب، بديت 🙄', 'لا [تزن|تزنين]! بسويه', 'أوكي والله الحين'])}»`); }
      else if (Math.random() < (P.has('social') ? 0.85 : 0.5)) { m.st = 'work'; m.ghostT = 99; say(`📞 ${m.name} رد[|ت]: «سوري كنت مشغول[|ة]!» 😅`); }
      else say(`📞 ${m.name} ما رد[|ت]… 📵`);
      return draw();
    }
  }
  function back(i) {
    const m = S.team[i]; if (m.task === null || S.state !== 'play') return;
    m.task = null; if (m.st !== 'ghost') m.st = 'free'; draw();
  }
  root.addEventListener('pointerdown', (e) => {
    const bk = e.target.closest('[data-back]'); if (bk) { e.preventDefault(); return back(+bk.dataset.back); }
    const t = e.target.closest('[data-t]'); if (t && S.state === 'play') { e.preventDefault(); S.sel = S.sel === +t.dataset.t ? null : +t.dataset.t; return draw(); }
    const m = e.target.closest('[data-m]'); if (m) { e.preventDefault(); return tapMember(+m.dataset.m); }
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') return reset();
    if (a === 'go' && S.state === 'intro') { S.state = 'play'; hide(); if (P.has('procrast')) { S.t -= DAY; S.elapsed += DAY; say('😅 [تذكرت|تذكرتي] المشروع يوم الاثنين…'); } else say('💬 «يا جماعة نقسم الشغل؟» 👀'); draw(); }
    if (a === 'ans' && S.state === 'ask') result(b.dataset.v);
  });

  const CHAT = ['📱 «مين بيسوي السلايدات؟ 👀»', '📱 «أحد عنده ملف الدكتور؟»', '📱 «يا جماعة متى نجتمع؟»', '📱 «أنا مشغول[|ة] اليوم 🙏»', '📱 «حطيت لكم مصادر بالدرايف»', '📱 «ترى التقرير لازم ٢٠ صفحة؟!» 😱', '📱 «أحد فاهم المطلوب؟» 🤔'];
  let acc = 0;
  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt; S.elapsed += dt;
    const day = Math.min(NDAYS - 1, Math.floor(S.elapsed / DAY));
    $('#gp-day').textContent = `📅 ${DAYS[day]}`;
    $('#gp-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#gp-t').parentElement.classList.toggle('neg', S.t < 10);
    if (S.t <= 0 || doneW() >= W()) return ask();
    // تعديلات
    if (S.mod?.key === 'early' && !S.earlyDone && S.elapsed > DAY * 2.2) { S.earlyDone = true; S.t = Math.max(4, S.t - DAY); say('📢 [الدكتور|الدكتورة]: «التسليم الأربعاء!» 😱😱'); }
    if (S.mod?.key === 'sick' && !S.sickDone && S.elapsed > DAY * 2) { S.sickDone = true; S.sickT = 8; say('🤒 أتشوو! [انت|انتي] مريض[|ة] اليوم…'); }
    if (S.sickT > 0) S.sickT -= dt;
    if (S.mod?.key === 'drama' && !S.drama && S.elapsed > DAY * 1.5) {
      const two = S.team.filter((m) => !m.me && m.st !== 'ghost').slice(0, 2);
      if (two.length === 2) { S.drama = true; two.forEach((m) => { m.st = 'drama'; }); say(`😤 ${two[0].name} و${two[1].name} زعلوا من بعض! [اضغط|اضغطي] عليهم [تصلّح|تصلّحين]`); }
    }
    for (const m of S.team) {
      if (m.me) {
        if (m.st === 'sleep') { m.sleepT -= dt; if (m.sleepT <= 0) { m.st = 'free'; m.energy = 45; say('☕ [صحيت|صحيتي]! نكمل'); } continue; }
        const working = m.task !== null && S.sickT <= 0;
        m.energy = Math.max(0, Math.min(100, m.energy + (working ? -(P.has('calm') ? 4 : 5.5) : 3) * dt));
        if (m.energy <= 0) { m.st = 'sleep'; m.sleepT = 4; S.slept++; say('💤 [نمت|نمتي] على الكيبورد… ززززز'); continue; }
        if (!working) continue;
      } else {
        if (m.task === null || ['idle', 'ghost', 'drama'].includes(m.st)) continue;
        m.st = 'work';
        if (m.kind === 'lazy') { m.lazyT -= dt; if (m.lazyT <= 0) { m.st = 'idle'; m.known = true; say(`😴 ${m.name}: «بكرة أكمله إن شاء الله»`); continue; } }
        if (m.kind === 'ghost') { m.ghostT -= dt; if (m.ghostT <= 0) { m.st = 'ghost'; m.known = true; say(`👻 ${m.name} اختفى[|ت] من القروب!`); continue; } }
      }
      const t = S.tasks[m.task];
      const add = m.sp * dt * (m.me && P.has('creative') && t.name === 'السلايدات' ? 1.3 : 1);
      t.q = (t.q * t.done + m.q * add) / (t.done + add);
      t.done += add; m.work += add;
      if (!m.me && !m.known && m.work > 10) m.known = true;
      if (t.done >= t.w) { t.done = t.w; m.task = null; m.st = 'free'; say(`✅ ${m.me ? 'خلصت' : m.name + ' خلص[|ت]'} ${t.name}!${m.kind === 'hasty' ? ' (بسرعة… بس فيه أخطاء 😬)' : ''}`); }
    }
    S.chatT -= dt; if (S.chatT <= 0) { S.chatT = 7 + Math.random() * 5; if (Math.random() < 0.5) say(pick(CHAT)); }
    acc += dt; if (acc > 0.2) { acc = 0; draw(); }
  }

  function ask() {
    S.state = 'ask';
    const total = W();
    S.comp = doneW() / total;
    S.qual = S.tasks.reduce((a, t) => a + t.q * Math.min(t.w, t.done), 0) / Math.max(1, doneW());
    S.grade = Math.round(S.comp * 70 + S.qual * 30);
    const top = S.team.reduce((a, b) => (b.work > a.work ? b : a));
    S.top = top;
    card(`<h2>🎤 يوم العرض</h2>
      <div class="quote"><div class="frame sm">${doc}</div><div><b>[الدكتور|الدكتورة]</b><p>«المشروع خلص ${ar(Math.round(S.comp * 100))}٪… طيب، سؤال: <b>مين سوّى أكثر شي في المشروع؟</b> 🧐»</p></div></div>
      <div class="gp-share">${S.team.map((m) => `<span>${m.name}<i><b style="width:${m.work / total * 100}%"></b></i></span>`).join('')}</div>
      <div class="mg-actions"><button class="btn big" data-mg="ans" data-v="truth">🤍 «${top.me ? 'أنا، والقروب ساعدوني' : top.name}»</button>${top.me ? '' : '<button class="btn big" data-mg="ans" data-v="me">😏 «أنا طبعاً!»</button>'}<button class="btn big" data-mg="ans" data-v="all">🤝 «كلنا سوا، يا دكتور[|ة]»</button></div>`);
  }
  function result(ans) {
    S.state = 'over';
    const me = S.team[0];
    const myShare = me.work / W();
    let g2 = S.grade;
    if (ans === 'me' && !S.top.me) g2 -= P.has('shady') ? 15 : 8;
    if (ans === 'truth') g2 += P.has('honest') ? 6 : 3;
    g2 = Math.max(0, Math.min(100, g2));
    const letter = g2 >= 95 ? 'A+' : g2 >= 90 ? 'A' : g2 >= 85 ? 'B+' : g2 >= 80 ? 'B' : g2 >= 75 ? 'C+' : g2 >= 70 ? 'C' : g2 >= 60 ? 'D' : 'F';
    const st = { grade: g2, ans, meTop: S.top.me, myShare, slept: S.slept };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveUni('group', g2 * 10, got.map((x) => x[0]), { letter });
    const react = ans === 'me' && !S.top.me ? `${S.top.name} طالع[|ة] فيك بنظرة… 😐 «أنا اللي [سهرت|سهرت] عليه!»` : ans === 'truth' ? `${S.top.me ? 'القروب' : S.top.name}: «تسلم[|ين]! 🥹»` : 'القروب كله: «🤝❤️»';
    const sayN = g2 >= 85 ? pick([['maqult', 'ما قلت لك؟ القائد اللي يوزع الشغل صح ما يتعب.'], ['trend', '«قروب المشروع اللي ما فيه دراما» 🤯 ترند الجامعة!']])
      : pick([['law', 'لو [نغزت|نغزتي] الكسلان بدري… كان خلص المشروع.'], ['areef', 'حيلة: المهمة الكبيرة للشاطر، والصغيرة للمستعجل، والكسلان… جنبك.'], ['qurshain', 'مشروع جماعي؟ يعني واحد يشتغل وخمسة يكتبون أسماءهم 😂']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${g2 >= 85 ? '🏆 مشروع يرفع الراس!' : g2 >= 70 ? '🙂 عدّت على خير' : '😬 المشروع طاح'}</h2>
      <div class="qz-grade"><b>${letter}</b><small>${ar(g2)}/١٠٠</small></div>
      <p class="mk-small">${react}</p>
      <ul class="bs-report"><li>📋 خلّصتوا ${ar(Math.round(S.comp * 100))}٪ من المشروع</li><li>⭐ الجودة: ${ar(Math.round(S.qual * 100))}٪</li><li>🦸 نصيبك من الشغل: ${ar(Math.round(myShare * 100))}٪</li>${S.slept ? `<li>💤 [نمت|نمتي] على اللابتوب ${ar(S.slept)} مرة</li>` : ''}</ul>
      <div class="mg-score"><b>${ar(g2 * 10)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith("«") ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 مشروع ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, g2 >= 70 ? 'win' : 'lose');
  }

  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
