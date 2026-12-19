// فصل أول وظيفة: «صندوق الإيميل».
// يومك من ٨ الصبح لـ٤ العصر، وكل تصرف ياخذ من وقتك (مو وقت حقيقي… [خذ|خذي] راحتك).
// [رد|ردي] بالأسلوب الصح، [أجّل|أجّلي]، [أرشف|أرشفي]… و[انتبه|انتبهي] لـ«الرد على الكل» والإيميلات المزيفة! 🎣
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksJob, perkHtmlJob, saveJob, myJob } from './job.js';

// kind: reply (لازم رد) / later (ينفع يتأجل) / archive (للعلم) / phish (احتيال)
// tones: الأسلوب الصح أولاً
const MAILS = [
  { from: 'المدير', ic: '👔', sub: 'اجتماع بكرة ٩ الصبح', body: 'نحتاج نراجع خطة الربع الجاي. تقدر[|ين] تحضر[|ين]؟', kind: 'reply', urgent: 1, tones: [['أكيد، بكون موجود[|ة] ✅', 'good'], ['أوكي 👍', 'meh'], ['ليش بدري كذا؟ 😴', 'bad']] },
  { from: 'الموارد البشرية', ic: '🏢', sub: 'مرحباً بك في الشركة! 🎉', body: 'نرحب بانضمامك… هذا دليل الموظف الجديد.', kind: 'archive' },
  { from: 'قسم تقنية المعلومات', ic: '🔐', sub: '⚠️ حسابك بيتقفل خلال ساعة!!', body: 'اضغط الرابط وادخل كلمة المرور فوراً: www.n4khla-it-support.co', kind: 'phish', tell: 'الرابط مو رابط الشركة، والاستعجال المبالغ فيه' },
  { from: 'زميل[|ة] بالفريق', ic: '🙋', sub: 'ملف العرض؟', body: 'ممكن ترسل[|ين] لي ملف العرض قبل الظهر؟', kind: 'reply', urgent: 1, tones: [['تفضل[|ي]، أرسلته لك 📎', 'good'], ['مدري وينه 🤷', 'bad'], ['دوره بنفسك', 'bad']] },
  { from: 'الكل (٢٠٠ موظف)', ic: '📢', sub: 'تهنئة بمناسبة اليوم الوطني 🇸🇦', body: 'كل عام ووطننا بخير 💚', kind: 'archive', replyAll: 1 },
  { from: 'عميل', ic: '😤', sub: 'تأخرتوا عليّ!!!', body: 'طلبي متأخر ٣ أيام وما أحد يرد!', kind: 'reply', urgent: 1, tones: [['نعتذر جداً، تابعت طلبك وبيوصلك بكرة 🙏', 'good'], ['مو ذنبي 🙄', 'bad'], ['حياك 😊', 'meh']] },
  { from: 'جائزة!!', ic: '🎁', sub: 'مبروك! ربحت آيفون 🎉🎉', body: 'ادفع ٥٠ ريال رسوم شحن فقط وارسل بيانات البطاقة', kind: 'phish', tell: 'ما شاركت بمسابقة… وطلب بيانات البطاقة!' },
  { from: 'المحاسبة', ic: '🧾', sub: 'فاتورة الشهر الماضي', body: 'للاطلاع فقط، لا يلزم الرد.', kind: 'archive' },
  { from: 'مدير[|ة] قسم ثاني', ic: '🤝', sub: 'تعاون على مشروع جديد', body: 'عندنا فكرة نحتاجك فيها… مو مستعجل، الأسبوع الجاي.', kind: 'later', tones: [['يسعدني! نتكلم الأسبوع الجاي 🙂', 'good'], ['ما عندي وقت', 'bad'], ['تم', 'meh']] },
  { from: 'المدير', ic: '👔', sub: 'تقرير الأسبوع', body: 'محتاج التقرير اليوم قبل ٣ العصر.', kind: 'reply', urgent: 1, tones: [['أبشر[|ي]، بيوصلك قبل ٢ ✅', 'good'], ['إن شاء الله 🙂', 'meh'], ['بكرة أحسن؟', 'bad']] },
  { from: 'قروب الغداء 🍔', ic: '🍔', sub: 'وش نطلب اليوم؟', body: 'بيتزا ولا مندي؟ 😋', kind: 'later', tones: [['مندي!! 🍗', 'good'], ['أي شي', 'meh'], ['ما أبي', 'meh']] },
  { from: 'البنك (؟)', ic: '🏦', sub: 'حدّث بياناتك', body: 'أرسل رقم الهوية والرقم السري للتحديث', kind: 'phish', tell: 'البنك عمره ما يطلب الرقم السري!' },
  { from: 'النشرة الأسبوعية', ic: '📰', sub: 'أخبار الشركة', body: 'افتتاح فرع جديد + موظف الشهر 🏆', kind: 'archive' },
  { from: 'زميل[|ة] جديد[|ة]', ic: '🐣', sub: 'سؤال صغير 😅', body: 'وين ألقى الطابعة؟ 🖨️', kind: 'later', tones: [['الدور الثاني، جنب المطبخ 😊', 'good'], ['اسأل غيري', 'bad'], ['مدري', 'meh']] },
  { from: 'الكل (٢٠٠ موظف)', ic: '📢', sub: 'مين نسى شاحنه بالاجتماع؟ 🔌', body: 'شاحن أبيض بقاعة ٣', kind: 'archive', replyAll: 1 },
];
const COST = { reply: 30, later: 5, archive: 5, phish: 10, replyAll: 20 };
const TRAITS = [
  ['inboxzero', '📭', 'صندوق[ه|ها] فاضي', (s) => s.left === 0 && s.urgentMiss === 0],
  ['phishhunter', '🎣', 'صياد[|ة] الاحتيال', (s) => s.phishCaught >= 3 && s.phished === 0],
  ['politeM', '💌', 'إيميلات[ه|ها] راقية', (s) => s.good >= 6 && s.bad === 0],
  ['replyallguy', '📢', '«رد على الكل» 🙈', (s) => s.replyAll >= 1],
  ['phished', '🪝', 'انصاد[|ت]!', (s) => s.phished >= 1],
];
const fmt = (m) => { const h = Math.floor(m / 60); const mm = m % 60; return `${ar(h > 12 ? h - 12 : h)}:${mm < 10 ? '٠' : ''}${ar(mm)}`; };

export function startInbox(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksJob();
  const J = myJob();
  root.innerHTML = `<div class="mg inbox">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🕗 <b id="ib-t">٨:٠٠</b></span><span>📥 <b id="ib-n">٠</b></span><span>⭐ <b id="ib-s">٠</b></span></div>
    <div class="ib-wrap"><div class="ib-list" id="ib-list"></div><div class="ib-view" id="ib-view"></div></div>
    <div class="ib-toast" id="ib-toast"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__ibx = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const toast = (t, ok) => { const el = $('#ib-toast'); el.className = `ib-toast show ${ok ? 'ok' : 'no'}`; el.textContent = T(t); clearTimeout(toast.t); toast.t = setTimeout(() => { el.className = 'ib-toast'; }, 2200); };

  function reset() {
    const box = MAILS.map((m, i) => ({ ...m, id: i, at: 0, done: false, read: false }));
    // يوصل بعضها بعدين خلال اليوم
    box.forEach((m, i) => { m.at = i < 6 ? 0 : 60 + (i - 6) * 40; });
    S = { state: 'intro', min: 8 * 60, end: 16 * 60, box, sel: null, score: 0, good: 0, bad: 0, phished: 0, phishCaught: 0, replyAll: 0, urgentMiss: 0, later: [] };
    if (P.has('organized')) S.end += 20;
    if (P.has('procrast')) S.min += 20;
    draw();
    const uses = { brain: 'تكشف[|ين] الاحتيال بسهولة', social: 'ردودك ألطف', calm: '', organized: 'وقت زيادة ٢٠ دقيقة', honest: '', creative: '', procrast: 'بديت متأخر[|ة] ٢٠ دقيقة', nervy: 'زر «الرد على الكل» قريب 😬', shady: '' };
    card(`<h2>📧 صندوق الإيميل</h2>
      <p>أول يوم دوام في ${J.place}… والإيميل فيه <b>${ar(6)}</b> رسايل وبيجي غيرها!</p>
      <ul class="mk-rules"><li>⏳ الوقت يمشي بس لما [تتصرف|تتصرفين]… [خذ|خذي] راحتك</li><li>✉️ [رد|ردي] على المهم بالأسلوب الصح</li><li>📌 [أجّل|أجّلي] اللي مو مستعجل، و[أرشف|أرشفي] اللي للعلم</li><li>🎣 [بلّغ|بلّغي] عن الإيميلات المزيفة… ولا [تضغط|تضغطين] روابطها!</li><li>📢 إيميل للكل؟ لا [ترد|تردين] على الكل 🙈</li></ul>
      ${perkHtmlJob(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">💻 [افتح|افتحي] الإيميل</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const visible = () => S.box.filter((m) => !m.done && m.at <= S.min - 8 * 60);
  function draw() {
    $('#ib-t').textContent = fmt(S.min);
    const v = visible();
    $('#ib-n').textContent = ar(v.length);
    $('#ib-s').textContent = ar(S.score);
    $('#ib-list').innerHTML = T(v.length ? v.map((m) => `<button class="ib-row ${m.read ? '' : 'new'} ${S.sel === m.id ? 'sel' : ''} ${m.later ? 'later' : ''}" data-open="${m.id}"><i>${m.ic}</i><span><b>${m.from}</b><small>${m.urgent ? '❗ ' : ''}${m.later ? '📌 ' : ''}${m.sub}</small></span></button>`).join('') : '<p class="ib-empty">📭 الصندوق فاضي! 🎉</p>') + T(foot());
    const m = S.box.find((x) => x.id === S.sel && !x.done);
    if (!m) { $('#ib-view').innerHTML = T('<p class="ib-hint">👈 [اختر|اختاري] إيميل</p>'); return; }
    const tones = m.tones ? m.tones.map((t, i) => [t, i]).sort((a, b) => (a[0][0].length * 7 + m.id * 3 + a[1]) % 5 - (b[0][0].length * 7 + m.id * 3 + b[1]) % 5) : [];
    $('#ib-view').innerHTML = T(`<div class="ib-mail"><div class="ib-h"><i>${m.ic}</i><div><b>${m.from}</b><small>${m.sub}</small></div></div><p>${m.body}</p>
      ${P.has('brain') && m.kind === 'phish' ? '<p class="mk-small">🧠 حاس[|ة] إن فيه شي غلط…</p>' : ''}
      <div class="ib-act">${m.tones && !S.replying ? '<button class="btn" data-a="reply">✉️ رد</button>' : ''}${!S.replying && m.replyAll ? '<button class="btn" data-a="replyAll">📢 رد على الكل</button>' : ''}${!S.replying ? `<button class="btn" data-a="later">📌 أجّل</button><button class="btn" data-a="archive">🗂️ أرشف</button><button class="btn red" data-a="phish">🎣 بلّغ احتيال</button>${m.kind === 'phish' ? '<button class="btn" data-a="click">🔗 افتح الرابط</button>' : ''}` : ''}</div>
      ${S.replying ? `<div class="ib-tones"><b>[اختر|اختاري] ردك:</b>${tones.map(([[t], i]) => `<button class="qz-o" data-tone="${i}">${t}</button>`).join('')}<button class="btn pill" data-a="cancel">↩️ رجوع</button></div>` : ''}</div>`);
  }
  const pending = () => S.box.filter((m) => !m.done && m.at > S.min - 8 * 60);
  function foot() {
    const fut = pending();
    if (fut.length) return '<button class="btn pill ib-wait" data-w="1">☕ [اشتغل|اشتغلي] على شي ثاني لين يجي إيميل</button>';
    return '<button class="btn green ib-wait" data-mg="home">🏠 خلصت… [روّح|روّحي]!</button>';
  }
  function wait() {
    const fut = pending(); if (!fut.length) return;
    const nx = Math.min(...fut.map((m) => m.at)) + 8 * 60;
    if (spend(Math.max(5, nx - S.min))) return;
    toast('☕ شغلت على ملفات… ووصل إيميل جديد!', true); draw();
  }
  function spend(n) {
    S.min += n;
    if (S.min >= S.end) { S.min = S.end; finish(); return true; }
    return false;
  }
  function act(a) {
    const m = S.box.find((x) => x.id === S.sel && !x.done); if (!m) return;
    if (a === 'cancel') { S.replying = false; return draw(); }
    if (a === 'reply') { S.replying = true; return draw(); }
    let pts = 0; let msg = ''; let ok = true;
    if (a === 'click') { S.phished++; pts = -40; ok = false; msg = '🪝 انصدت! تقنية المعلومات اتصلت فيك… 😬 لا تضغط روابط غريبة'; m.done = true; }
    else if (a === 'phish') {
      if (m.kind === 'phish') { S.phishCaught++; pts = 25; msg = `🎣 صح! ${m.tell}`; m.done = true; }
      else { pts = -10; ok = false; msg = 'هذا إيميل حقيقي! 😅 بلّغت عن زميلك…'; }
    } else if (a === 'replyAll') { S.replyAll++; pts = -20; ok = false; msg = '📢 ردّيت على ٢٠٠ موظف بـ«شكراً» … وبدأ الكل يرد «لا تردون على الكل!!» 🙈'; m.done = true; }
    else if (a === 'archive') {
      if (m.kind === 'archive') { pts = 10; msg = '🗂️ تمام، للعلم بس'; }
      else if (m.kind === 'phish') { pts = 3; msg = 'أرشفته… بس كان الأحسن تبلّغ عنه 🎣'; }
      else { pts = m.urgent ? -15 : -5; ok = false; msg = m.urgent ? '😬 هذا كان يبيله رد!' : 'كان يستاهل رد 🙂'; if (m.urgent) S.urgentMiss++; }
      m.done = true;
    } else if (a === 'later') {
      if (m.later) { msg = 'سبق أجلته 📌'; }
      else if (m.kind === 'later' || m.kind === 'archive') { pts = 3; m.later = true; msg = '📌 تمام، بعدين'; }
      else if (m.kind === 'phish') { m.later = true; msg = '📌 أجّلته… بس هذا شكله مزيف 🤨'; }
      else { m.later = true; pts = -4; ok = false; msg = '📌 أجّلته… بس كان مستعجل ⏰'; }
    }
    S.score += pts; toast(msg, ok);
    S.sel = null; S.replying = false;
    if (spend(COST[a === 'click' ? 'phish' : a] || 5)) return;
    draw();
  }
  function tone(i) {
    const m = S.box.find((x) => x.id === S.sel && !x.done); if (!m) return;
    const q = m.tones[i][1];
    let pts = q === 'good' ? 20 : q === 'meh' ? 6 : -12;
    if (q === 'good' && P.has('social')) pts += 4;
    if (m.kind === 'later' && q !== 'bad') pts += 0;
    if (q === 'good') S.good++; if (q === 'bad') S.bad++;
    S.score += pts;
    toast(q === 'good' ? pick(['💌 رد مرتب!', '👏 كذا الشغل', '✅ رد احترافي']) : q === 'meh' ? '🙂 مقبول… بس ممكن أحسن' : pick(['😬 أسلوب مو حلو…', '🙈 المدير بيشوف هذا؟']), q !== 'bad');
    m.done = true; S.sel = null; S.replying = false;
    if (spend(COST.reply)) return;
    draw();
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const o = e.target.closest('[data-open]');
      if (o) { const m = S.box[+o.dataset.open]; m.read = true; S.sel = m.id; S.replying = false; return draw(); }
      if (e.target.closest('[data-w]')) return wait();
      const a = e.target.closest('[data-a]'); if (a) return act(a.dataset.a);
      const t = e.target.closest('[data-tone]'); if (t) return tone(+t.dataset.tone);
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); draw(); }
    if (b.dataset.mg === 'home' && S.state === 'play') finish();
  });

  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const left = S.box.filter((m) => !m.done && m.kind !== 'archive' && !(m.later && m.kind === 'later'));
    const missUrg = left.filter((m) => m.urgent).length;
    S.urgentMiss += missUrg; S.score -= missUrg * 15;
    S.score = Math.max(0, S.score);
    const st = { left: left.length, urgentMiss: S.urgentMiss, phishCaught: S.phishCaught, phished: S.phished, good: S.good, bad: S.bad, replyAll: S.replyAll };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveJob('inbox', S.score, got.map((x) => x[0]));
    const sayN = S.phished ? pick([['qurshain', 'آيفون ببلاش؟ 😂 حتى أنا ما أصدقها'], ['areef', 'القاعدة: أي أحد يطلب كلمة السر = محتال.']])
      : S.replyAll ? ['trend', '«لا تردون على الكل» صارت ترند بالشركة 🙈📢']
        : S.score >= 200 ? pick([['maqult', 'ما قلت لك؟ الإيميل المرتب نص الشغل.'], ['jadda', 'ما شاء الله، كأنك صار لك سنين بالدوام!']])
          : ['law', 'لو [رتبت|رتبتي] المستعجل أول… كان خلص يومك أريح.'];
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.min >= S.end ? '🕓 خلص الدوام!' : '🏠 [روّحت|روّحتي]'}</h2>
      <ul class="bs-report"><li>💌 ردود حلوة: ${ar(S.good)}${S.bad ? ` · ردود مو حلوة: ${ar(S.bad)}` : ''}</li><li>🎣 احتيال انكشف: ${ar(S.phishCaught)}/${ar(3)}${S.phished ? ' · 🪝 انصدت!' : ''}</li>
      ${S.urgentMiss ? `<li>⏰ مستعجل ما انرد عليه: ${ar(S.urgentMiss)}</li>` : ''}${S.replyAll ? '<li>📢 رديت على الكل 🙈</li>' : ''}<li>📥 باقي بالصندوق: ${ar(left.length)}</li></ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 يوم ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.score >= 150 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => clearTimeout(toast.t), debug: () => S };
}
