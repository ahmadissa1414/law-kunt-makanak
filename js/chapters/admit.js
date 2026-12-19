// فصل الثانوي، الزعيم: «القدرات وليلة القبول».
// اختبار قدرات بوقت واحد للكل (تقدر [تعلّم|تعلّمين] السؤال وترجع له)، وبعدين ليلة النتائج: ٣ رغبات… ورسالة القبول.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHS, perkHtmlHS, loadHS, patchHS, TRACKS } from './hs.js';

const NQ = 16;
const TOTAL_T = 180;
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const CMP = ['القيمة (أ) أكبر', 'القيمة (ب) أكبر', 'القيمتان متساويتان', 'المعطيات غير كافية'];
function quant() {
  const kind = pick(['mul', 'frac', 'pow', 'pct', 'var']);
  let a, b, A, B;
  if (kind === 'mul') { const x = rint(3, 9), y = rint(3, 9), z = rint(2, 9); A = `${ar(x)} × ${ar(y)}`; a = x * y; const w = rint(2, 12); B = `${ar(z)} × ${ar(w)}`; b = z * w; }
  if (kind === 'frac') { const d = pick([2, 4, 5, 10]); const n = rint(1, d - 1); A = `${ar(n)} ÷ ${ar(d)}`; a = n / d; const [p, t] = pick([[0.25, '٠٫٢٥'], [0.5, '٠٫٥'], [0.2, '٠٫٢'], [0.75, '٠٫٧٥'], [0.4, '٠٫٤']]); B = t; b = p; }
  if (kind === 'pow') { const x = rint(2, 5); A = `${ar(x)}²`; a = x * x; const y = rint(2, 4); B = `${ar(y)}³`; b = y ** 3; }
  if (kind === 'pct') { const p = pick([10, 20, 25, 50]); const n = pick([40, 60, 80, 120, 200]); A = `${ar(p)}٪ من ${ar(n)}`; a = p * n / 100; const m = pick([8, 10, 12, 20, 30, 40]); B = ar(m); b = m; }
  if (kind === 'var') {
    const t = pick([['س', 'س²', 'س > ٠', -1], ['س + ٢', 'س + ٥', 'س عدد', 1], ['٢س', 'س + س', 'س عدد', 2], ['س', '−س', 'س عدد', -1]]);
    return { cat: '🔢', q: `إذا كان ${t[2]}:`, A: t[0], B: t[1], opts: CMP, ans: t[3] === 1 ? 1 : t[3] === 2 ? 2 : 3 };
  }
  const ans = Math.abs(a - b) < 1e-9 ? 2 : a > b ? 0 : 1;
  return { cat: '🔢', q: 'قارن بين القيمتين:', A, B, opts: CMP, ans };
}
const ANALOGY = [
  ['قلم : كتابة', 'مقص : قص', 'كتاب : ورق', 'باب : خشب', 'شجرة : ظل'],
  ['طبيب : مستشفى', 'معلم : مدرسة', 'سيارة : طريق', 'قلم : حبر', 'نجم : سماء'],
  ['عطش : ماء', 'جوع : طعام', 'نوم : سرير', 'برد : شتاء', 'ضحك : نكتة'],
  ['صغير : كبير', 'قصير : طويل', 'سريع : سيارة', 'بارد : ثلج', 'ورقة : شجرة'],
  ['نحلة : عسل', 'بقرة : حليب', 'قطة : فأر', 'طير : عش', 'سمك : بحر'],
  ['عين : رؤية', 'أذن : سمع', 'يد : إصبع', 'رجل : حذاء', 'رأس : شعر'],
  ['أسد : عرين', 'طائر : عش', 'حصان : سرج', 'ذئب : غنم', 'جمل : صحراء'],
  ['ثانية : دقيقة', 'يوم : أسبوع', 'شمس : قمر', 'ساعة : منبه', 'سنة : عمر'],
  ['خباز : خبز', 'نجار : أثاث', 'سائق : سيارة', 'طالب : مدرسة', 'رسام : فرشاة'],
  ['مفتاح : قفل', 'كلمة سر : حساب', 'باب : غرفة', 'شباك : ستارة', 'سيارة : بنزين'],
  ['كثير : قليل', 'غني : فقير', 'ذكي : مجتهد', 'جميل : حلو', 'قوي : شديد'],
  ['مطر : غيوم', 'دخان : نار', 'ثلج : جبل', 'رمل : صحراء', 'موج : شاطئ'],
];
const ODD = [
  ['أحمر', 'أزرق', 'أخضر', 'كرسي'], ['تفاحة', 'موزة', 'برتقالة', 'جزرة'], ['الرياض', 'جدة', 'الدمام', 'القاهرة'],
  ['مربع', 'مثلث', 'دائرة', 'مسطرة'], ['ذئب', 'أسد', 'نمر', 'خروف'], ['كتب', 'قرأ', 'رسم', 'قلم'],
];
function verbal() {
  if (Math.random() < 0.7) { const [q, a, ...w] = pick(ANALOGY); return { cat: '🔤', q: `${q} = ؟`, opts: shuffle([a, ...w]), ansText: a }; }
  const [a, b, c, odd] = pick(ODD); return { cat: '🔤', q: 'الكلمة الشاذة؟', opts: shuffle([a, b, c, odd]), ansText: odd };
}
const MAJORS = [
  { k: 'med', icon: '🩺', name: 'الطب', min: 92, tr: 'health' },
  { k: 'pharm', icon: '💊', name: 'الصيدلة', min: 87, tr: 'health' },
  { k: 'eng', icon: '🏗️', name: 'الهندسة', min: 85, tr: 'cs' },
  { k: 'cs', icon: '💻', name: 'علوم الحاسب', min: 84, tr: 'cs' },
  { k: 'acc', icon: '📊', name: 'المحاسبة', min: 79, tr: 'biz' },
  { k: 'biz', icon: '💼', name: 'إدارة الأعمال', min: 76, tr: 'biz' },
  { k: 'lang', icon: '🌐', name: 'اللغات والترجمة', min: 74, tr: 'gen' },
  { k: 'media', icon: '🎙️', name: 'الإعلام', min: 70, tr: 'gen' },
  { k: 'tech', icon: '🔧', name: 'الكلية التقنية', min: 60, tr: null },
];
const GOOD_HS = ['weekbalance', 'weekstudy', 'weekfamily', 'medic', 'coder', 'trader', 'scholar', 'quickfinger', 'safedriver', 'carefuldriver', 'camper', 'fireguard', 'respectful', 'tentpro', 'bizgirl', 'politeseller', 'haggler2', 'workaholic', 'parkpro'];
const BAD_HS = ['burnout', 'dadfired', 'panicky', 'overpromise', 'leadfoot'];

export function startAdmit(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(s, g);
  const P = perksHS();
  const look = opts.look || defaultLook(g, 18);
  const dad = avatar({ ...defaultLook('m', 50), skin: look.skin ?? 1, head: 'shemagh', beard: 1 }, 54);
  const mom = avatar({ ...defaultLook('f', 45), skin: look.skin ?? 1, scarf: 0 }, 54);
  root.innerHTML = `<div class="mg admit">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="ad-ph">📝 القدرات</span><span>⏱️ <b id="ad-t">٠</b></span><span>✏️ <b id="ad-n">٠</b>/${ar(NQ)}</span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="ad-nav" id="ad-nav"></div>
    <div class="ad-stage" id="ad-stage"></div>
    <div class="ad-foot" id="ad-foot"><button class="btn pill" id="ad-prev">→ السابق</button><button class="btn pill" id="ad-flag">🚩 علّم</button><button class="btn pill" id="ad-next">التالي ←</button></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__adm = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };

  function gpa() {
    const t = loadHS().traits || {};
    let v = 78;
    for (const k of GOOD_HS) if (t[k]) v += Math.min(3, t[k]) * 1.2;
    for (const k of BAD_HS) if (t[k]) v -= Math.min(2, t[k]) * 1.5;
    if (P.has('brain')) v += 3; if (P.has('organized')) v += 2; if (P.has('procrast')) v -= 3;
    return Math.max(60, Math.min(99, Math.round(v)));
  }
  function reset() {
    const mods = [{ key: 'late', icon: '🏃', name: 'وصلت متأخر[|ة]', desc: 'خسرت ٢٠ ثانية من الوقت!' }, { key: 'noise', icon: '🔨', name: 'تكسير برا القاعة', desc: 'صوت دريل كل شوي… يشتت!' }];
    const mod = forced ? mods.find((m) => m.key === forced) || null : Math.random() < 0.45 ? pick(mods) : null;
    const qs = shuffle([...Array.from({ length: 8 }, quant), ...Array.from({ length: 8 }, verbal)]);
    qs.forEach((q) => { if (q.ansText) q.ans = q.opts.indexOf(q.ansText); });
    S = { state: 'intro', mod, qs, ans: Array(NQ).fill(-1), flag: Array(NQ).fill(false), i: 0, t: TOTAL_T + (P.has('brain') ? 15 : 0) - (P.has('nervy') ? 10 : 0) - (mod?.key === 'late' ? 20 : 0), noiseT: 6, shake: 0, flagFix: 0, wasFlag: new Set(), picks: [], track: loadHS().track || null };
    $('#mg-mod').textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    $('#ad-stage').innerHTML = ''; $('#ad-nav').innerHTML = '';
    const uses = { brain: '+١٥ ثانية', calm: 'الإزعاج ما يأثر فيك', organized: 'معدلك أعلى', honest: '', social: 'أهلك يشجعونك', creative: '', nervy: '−١٠ ثواني', procrast: 'معدلك أقل', shady: '' };
    card(`<h2>🎓 القدرات وليلة القبول</h2>
      <p>آخر محطة في الثانوي! اختبار القدرات: ${ar(NQ)} سؤال (كمي ولفظي) و<b>وقت واحد للكل</b>.</p>
      <ul class="mk-rules"><li>⏭️ تقدر[|ين] [تتنقل|تتنقلين] بين الأسئلة</li><li>🚩 [علّم|علّمي] الصعب وارجع[|ي] له في الآخر</li><li>🌙 بعدها ليلة النتائج: ٣ رغبات… ونشوف وين [تنقبل|تنقبلين]</li></ul>
      <p class="mk-small">${S.track ? `🧭 مسارك: ${TRACKS[S.track].icon} ${TRACKS[S.track].name}` : '🧭 ما [اخترت|اخترتي] مسار (العب يوم المسارات)'}</p>
      ${perkHtmlHS(P, uses)}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">✏️ [ابدأ|ابدئي] الاختبار</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function drawNav() {
    $('#ad-nav').innerHTML = S.qs.map((_, i) => `<button class="${i === S.i ? 'cur' : ''} ${S.ans[i] >= 0 ? 'done' : ''} ${S.flag[i] ? 'flag' : ''}" data-go="${i}">${ar(i + 1)}</button>`).join('');
    $('#ad-n').textContent = ar(S.ans.filter((a) => a >= 0).length);
  }
  function drawQ() {
    const q = S.qs[S.i];
    $('#ad-stage').innerHTML = `<div class="qz-q"><i>${q.cat}</i><p>${q.q}</p></div>
      ${q.A ? `<div class="ad-cmp"><div><small>(أ)</small><b>${q.A}</b></div><div><small>(ب)</small><b>${q.B}</b></div></div>` : ''}
      <div class="qz-opts ${q.A ? 'one' : ''}">${q.opts.map((o, k) => `<button class="qz-o ${S.ans[S.i] === k ? 'pick' : ''}" data-o="${k}"><b>${'أبجد'[k]}</b>${o}</button>`).join('')}</div>`;
    $('#ad-flag').classList.toggle('on', S.flag[S.i]);
    $('#ad-next').textContent = S.i === NQ - 1 ? '✅ سلّم' : 'التالي ←';
    drawNav();
  }
  function pickAns(k) {
    if (S.state !== 'test') return;
    if (S.flag[S.i] || S.wasFlag.has(S.i)) S.wasFlag.add(S.i);
    S.ans[S.i] = k; drawQ();
    setTimeout(() => { if (S.state === 'test' && S.i < NQ - 1) { S.i++; drawQ(); } }, 250);
  }
  function submitAsk() {
    const left = S.ans.filter((a) => a < 0).length;
    if (left) {
      card(`<h2>✅ [تسلّم|تسلّمين]؟</h2><p>باقي ${ar(left)} سؤال بدون إجابة${S.flag.some(Boolean) ? '، وعندك أسئلة معلّمة 🚩' : ''}.</p>
        <div class="mg-opts two"><button class="btn big" data-mg="back">↩️ أرجع</button><button class="btn big green" data-mg="submit">✅ سلّم</button></div>`);
    } else endTest();
  }
  function endTest() {
    hide();
    S.state = 'night';
    S.ok = S.qs.reduce((n, q, i) => n + (S.ans[i] === q.ans ? 1 : 0), 0);
    S.flagFix = [...S.wasFlag].filter((i) => S.ans[i] === S.qs[i].ans).length;
    S.qudrat = Math.round(55 + 45 * S.ok / NQ);
    S.gpa = gpa();
    S.w = Math.round(S.gpa * 0.4 + S.qudrat * 0.6);
    $('#ad-ph').textContent = '🌙 ليلة القبول';
    $('#ad-nav').innerHTML = ''; $('#ad-foot').hidden = true;
    drawPicks();
  }
  const need = (m) => m.min + (m.tr && S.track && m.tr !== S.track ? 5 : 0) - (m.tr && m.tr === S.track ? 2 : 0) + (m.tr && !S.track ? 2 : 0);
  function drawPicks() {
    $('#ad-stage').innerHTML = T(`<div class="ad-scores"><div><small>📄 الثانوي</small><b>${ar(S.gpa)}٪</b></div><div><small>📝 القدرات</small><b>${ar(S.qudrat)}</b></div><div class="w"><small>⚖️ الموزونة</small><b>${ar(S.w)}٪</b></div></div>
      <p class="ad-hint">[رتّب|رتّبي] ٣ رغبات (الأولى أهم شي). النسبة المطلوبة مكتوبة تحت كل تخصص.</p>
      <div class="ad-majors">${MAJORS.map((m) => { const p = S.picks.indexOf(m.k); return `<button class="ad-mj ${p >= 0 ? 'on' : ''}" data-mj="${m.k}"><i>${m.icon}</i><b>${m.name}</b><small>${ar(need(m))}٪${m.tr && S.track && m.tr === S.track ? ' 🧭' : ''}</small>${p >= 0 ? `<em>${ar(p + 1)}</em>` : ''}</button>`; }).join('')}</div>
      <div class="mg-actions"><button class="btn big green" data-mg="send" ${S.picks.length === 3 ? '' : 'disabled'}>📨 [أرسل|أرسلي] الرغبات</button></div>`);
  }
  function toggleMajor(k) {
    const i = S.picks.indexOf(k);
    if (i >= 0) S.picks.splice(i, 1); else if (S.picks.length < 3) S.picks.push(k);
    drawPicks();
  }
  function reveal() {
    S.state = 'over';
    const accIdx = S.picks.findIndex((k) => S.w >= need(MAJORS.find((m) => m.k === k)));
    const acc = accIdx >= 0 ? MAJORS.find((m) => m.k === S.picks[accIdx]) : null;
    const got = [];
    if (S.ok >= 14) got.push(['qudratpro', '🧠', 'قدرات عالية']);
    if (S.flagFix >= 2) got.push(['strategist', '🚩', '[يعرف|تعرف] [يدير|تدير] وقته']);
    if (accIdx === 0) got.push(['dreamer', '🌟', 'حقق[|ت] حلم[ه|ها]']);
    if (accIdx === 2) got.push(['planb', '🔀', 'عند[ه|ها] خطة بديلة']);
    if (!acc) got.push(['unlucky', '🥲', 'الحظ ما ساعد']);
    patchHS((sv) => {
      sv.traits = sv.traits || {}; for (const [k] of got) sv.traits[k] = (sv.traits[k] || 0) + 1;
      sv.admit = sv.admit || { plays: 0, best: 0 }; sv.admit.plays++;
      if (S.w > sv.admit.best) sv.admit.best = S.w;
      if (acc) { sv.hsDone = true; sv.major = acc.k; }
    });
    const tr = loadHS().traits || {};
    const NAMES = { weekbalance: '⚖️ متوازن[|ة]', weekstudy: '📚 مجتهد[|ة]', weeksocial: '👥 [حبوب|حبوبة] الشلة', weekfamily: '🏠 [بار|بارة] بأهله[|ا]', burnout: '🥵 مضغوط[|ة]', medic: '🩺 روح طبيب[|ة]', coder: '💻 [مبرمج|مبرمجة] بالفطرة', trader: '💼 عقل تاجر[|ة]', scholar: '📚 مثقف[|ة]', quickfinger: '⚡ أصابع سريعة', followheart: '❤️ [يمشي|تمشي] ورا قلب[ه|ها]', safedriver: '🚗 سواق[|ة] آمن[|ة]', parkpro: '🅿️ [يصف|تصف] صح', leadfoot: '🏎️ رجل[ه|ها] ثقيلة', carefuldriver: '🐢 حذر[|ة]', dadfired: '😤 أبوك نزّلك', camper: '🏕️ ولد بر', fireguard: '🧯 حريص على النار', respectful: '🫖 يقدّر الكبير', tentpro: '⛺ يد ثابتة', panicky: '😵 يرتبك', bizgirl: '💼 سيدة أعمال', politeseller: '🌸 أسلوبها حلو', overpromise: '🫢 توعد وما توفي', haggler2: '🤝 تعرف تفاوض', workaholic: '⚙️ ما توقف', qudratpro: '🧠 قدرات عالية', strategist: '🚩 [يدير|تدير] وقته[|ا]', dreamer: '🌟 حقق[|ت] حلم[ه|ها]', planb: '🔀 خطة بديلة', unlucky: '🥲 الحظ ما ساعد' };
    const top = Object.entries(tr).filter(([k]) => NAMES[k]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const reaction = !acc ? ['jadda', 'ما عليه يا [ولدي|بنتي]… السنة الجاية تعيد القدرات وتدخل اللي تبيه.']
      : acc.k === 'med' ? ['trend', '«دكتور[|ة] المستقبل» 🩺 العيلة كلها نزلت ستوري!']
        : accIdx === 0 ? pick([['maqult', 'ما قلت لك؟ اللي يتعب يحصد.'], ['qurshain', 'مبروك! بس لا [تنسى|تنسين] مكافأة الجامعة… لجدك نصيب 😂']])
          : pick([['areef', 'حيلة: التخصص الثاني مو نهاية الحلم، تقدر[|ين] [تحول|تحولين] بعدين.'], ['law', 'لو جبت ٣ درجات زيادة في القدرات… كان دخلت الأولى.']]);
    const n = NARRATORS[reaction[0]];
    card(`<h2>${acc ? (accIdx === 0 ? '🎉 [انقبلت|انقبلتي] في رغبتك الأولى!' : '📨 [انقبلت|انقبلتي]!') : '😢 ما فيه قبول هالمرة'}</h2>
      ${acc ? `<div class="bo-cert ad-letter"><h3>📜 رسالة القبول</h3><p>عزيز[|تي] الطالب[|ة] <b>${name}</b>، يسعدنا قبولك في تخصص:</p><div class="ad-major">${acc.icon} ${acc.name}</div><small>الرغبة ${ar(accIdx + 1)} · النسبة الموزونة ${ar(S.w)}٪</small></div>` : `<p>نسبتك الموزونة ${ar(S.w)}٪ ما وصلت لأي رغبة من رغباتك. 🥲 [جرب|جربي] رغبات أقرب لنسبتك.</p>`}
      <div class="quote"><div class="frame sm">${acc ? mom : dad}</div><div><b>${acc ? 'أمك' : 'أبوك'}</b><p>«${acc ? pick(['زغرووطة! 🎉 الله يوفقك يا قلبي', 'بنسوي عشا للعيلة كلها الليلة!', 'الحمدلله، تعبك ما راح']) : 'ولا يهمك، الشهادة مو كل شي… بس [جرب|جربي] مرة ثانية 💪'}»</p></div></div>
      <ul class="bs-report"><li>📝 القدرات: ${ar(S.ok)} صح من ${ar(NQ)} (${ar(S.qudrat)})</li><li>📄 معدل الثانوي: ${ar(S.gpa)}٪</li><li>📨 رغباتك: ${S.picks.map((k) => MAJORS.find((m) => m.k === k).icon).join(' ← ')}</li>${S.flagFix ? `<li>🚩 رجعت لأسئلة معلّمة وحليت ${ar(S.flagFix)} صح</li>` : ''}</ul>
      <div class="bo-cert"><h3>🎓 شهادة إتمام الثانوي</h3><div class="bo-top">${top.length ? top.map(([k, v], i) => `<span class="${i === 0 ? 'first' : ''}">${NAMES[k]}<small>×${ar(v)}</small></span>`).join('') : '<span>🙂 [العب|العبي] ألعاب الثانوي عشان تبان صفاتك</span>'}</div>
        ${acc ? '<p class="bo-next">➡️ الفصل الجاي: الجامعة والشباب… قريباً!</p>' : ''}</div>
      <div class="mg-traits">${got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('')}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>${reaction[1].startsWith("«") ? reaction[1] : `«${reaction[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 [أعيد|أعيد] القدرات</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, acc ? 'win' : 'lose');
  }

  root.addEventListener('click', (e) => {
    const o = e.target.closest('.qz-o'); if (o && S.state === 'test') return pickAns(+o.dataset.o);
    const go = e.target.closest('[data-go]'); if (go && S.state === 'test') { S.i = +go.dataset.go; return drawQ(); }
    const mj = e.target.closest('[data-mj]'); if (mj && S.state === 'night') return toggleMajor(mj.dataset.mj);
    const b = e.target.closest('[data-mg]'); if (!b) return;
    const a = b.dataset.mg;
    if (a === 'exit') return stop(true);
    if (a === 'again') { $('#ad-foot').hidden = false; $('#ad-ph').textContent = '📝 القدرات'; return reset(); }
    if (a === 'go' && S.state === 'intro') { S.state = 'test'; hide(); drawQ(); }
    if (a === 'back') { hide(); const k = S.ans.findIndex((x) => x < 0); if (k >= 0) { S.i = k; drawQ(); } }
    if (a === 'submit') endTest();
    if (a === 'send' && S.state === 'night' && S.picks.length === 3) reveal();
  });
  $('#ad-prev').addEventListener('click', () => { if (S.state === 'test' && S.i > 0) { S.i--; drawQ(); } });
  $('#ad-next').addEventListener('click', () => { if (S.state !== 'test') return; if (S.i < NQ - 1) { S.i++; drawQ(); } else submitAsk(); });
  $('#ad-flag').addEventListener('click', () => { if (S.state !== 'test') return; S.flag[S.i] = !S.flag[S.i]; if (S.flag[S.i]) S.wasFlag.add(S.i); drawQ(); });

  function tick(dt) {
    if (S.state !== 'test') return;
    S.t -= dt;
    $('#ad-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#ad-t').parentElement.classList.toggle('neg', S.t < 20);
    if (S.t <= 0) { $over.className = 'mg-over'; return endTest(); }
    if (S.mod?.key === 'noise' && !P.has('calm')) {
      S.noiseT -= dt;
      if (S.noiseT <= 0) { S.noiseT = 7 + Math.random() * 6; S.shake = 1.2; }
      if (S.shake > 0) { S.shake -= dt; root.querySelector('.mg').classList.toggle('shaky', S.shake > 0); }
    }
  }
  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; tick(dt); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
