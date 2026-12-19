// فصل الثانوي، اللعبة الأولى: «أسبوع في الثانوي».
// بطاقات: [اسحب|اسحبي] يمين أو يسار. ٤ عدادات: الدراسة، الربع، الأهل، الطاقة.
// لو عداد صفّر أو امتلى… تنتهي اللعبة بنهاية مضحكة. [عدّ|عدّي] الأسبوع كامل.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHS, perkHtmlHS, saveHS } from './hs.js';

const METERS = [
  { k: 's', icon: '📚', name: 'الدراسة' },
  { k: 'f', icon: '👥', name: 'الربع' },
  { k: 'h', icon: '🏠', name: 'الأهل' },
  { k: 'e', icon: '⚡', name: 'الطاقة' },
];
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const PER_DAY = 4;
// [مين، أيقونة، الكلام، يسار، أثر اليسار، يمين، أثر اليمين، نوع اليوم d=دوام w=إجازة، جنس]
const CARDS = [
  ['المنبه', '⏰', 'الساعة ٦ الصبح… المنبه يصيح.', '😴 خمس دقايق بس', 'e+8 s-8 h-5', '🏃 [أقوم|أقوم] على طول', 'e-6 s+5', 'd'],
  ['أمك', '👩', '«[فطرت|فطرتي]؟ ما تطلع من البيت بدون فطور!»', '🏃 متأخر[|ة]!', 'e-8 h-5', '🍳 [أفطر|أفطر] بسرعة', 'e+8 s-3', 'd'],
  ['أستاذ الكيمياء', '🧪', '«مين يطلع يحل المعادلة على السبورة؟»', '🙈 [أتخبى|أتخبى] ورا اللي قدامي', 's-5', '🙋 أنا!', 's+10 e-5 f+3', 'd'],
  ['الشلة', '👥', '«بنطلع نتعشى بعد العصر، [تجي|تجين]؟ ترى عندنا اختبار بكرة 😅»', '📚 لا، [بذاكر|بذاكر]', 's+10 f-10', '🍔 أكيد!', 'f+12 s-10 e-5', 'd'],
  ['أبوك', '👨', '«[ساعدني|ساعديني] أغسل السيارة، ما تاخذ وقت.»', '✋ عندي واجب', 'h-10 s+5', '🧽 أبشر', 'h+12 e-8', 'any'],
  ['جوالك', '📱', '٣ الفجر… فيديوهات مضحكة ما تخلص.', '🛌 [أطفي|أطفي] وأنام', 'e+10 f-3', '😂 فيديو أخير…', 'e-15 f+5', 'any'],
  ['المعلم[|ة]', '📝', '«واجب كبير، تسليمه بكرة… ٣ صفحات!»', '📋 [أنقل|أنقل] من أحد', 's-8 f+5 h-3', '✍️ [أسويه|أسويه] بنفسي', 's+12 e-10', 'd'],
  ['أخوك الصغير', '👦', '«[تلعب|تلعبين] معي؟ ما أحد يبي يلعب معي 🥺»', '🙅 مشغول[|ة]', 'h-8', '🎮 تعال', 'h+10 s-5 e-3', 'any'],
  ['صاحب[ك|تك] المقرب[|ة]', '😢', '«زعلان[|ة] من أهلي… أبي أحد يسمعني»', '📵 ما عندي وقت', 'f-12', '📞 [أسمعه|أسمعها] ساعة', 'f+12 e-8 s-5', 'any'],
  ['الحصة السابعة', '🥱', 'آخر حصة، والكل نعسان.', '😴 [أغفى|أغفى] شوي', 'e+8 s-10', '☕ [أصحصح|أصحصح]', 'e-8 s+6', 'd'],
  ['المقصف', '🍩', 'فيه دونات بالشوكولاتة… وفيه سلطة فواكه.', '🍩 دونات!', 'e+10 h-3', '🍓 الفواكه', 'e+5 h+3', 'd'],
  ['حصة الرياضة', '🏃', '«سباق ٤٠٠ متر! مين أول؟»', '🪑 [أجلس|أجلس] على الدكة', 'e+5 f-3', '🏁 [أركض|أركض]!', 'e-10 f+8', 'd'],
  ['جدتك', '👵', '«ليش ما [تزورني|تزوريني]؟ صار لي أسبوع ما شفتك!»', '📲 [أتصل|أتصل] بس', 'h+3', '🚗 [أروح|أروح] لها', 'h+15 e-5 s-5', 'w'],
  ['قروب الفصل', '💬', 'الكل يتكلم عن حلقة البارح، و[انت|انتي] ما [شفتها|شفتيها].', '🤷 عادي', 'f-5', '📺 [أطالعها|أطالعها] الحين', 'f+8 s-8 e-5', 'any'],
  ['أمك', '🛒', '«[روح|روحي] مع أبوك السوبرماركت.»', '😩 ليش أنا؟', 'h-10', '🛒 تمام', 'h+10 e-5', 'w'],
  ['اختبار قصير', '📄', 'بكرة اختبار قصير في الإنجليزي.', '🎲 على الله', 's-12 e+5', '📖 [أراجع|أراجع] ساعة', 's+12 e-6', 'd'],
  ['الشلة', '🎮', '«بطولة أونلاين الليلة! ناقصنا واحد!»', '🙅 لا', 'f-10 e+3', '🎮 أنا معكم', 'f+12 e-12 s-5', 'any'],
  ['أبوك', '💰', '«هذي ٥٠ ريال مصروف الأسبوع… [دبّر|دبّري] نفسك.»', '🛍️ [أصرفها|أصرفها] اليوم', 'f+8 h-8', '🐷 [أحوش|أحوش] نصها', 'h+8 f-3', 'any'],
  ['المرشد الطلابي', '🧑‍💼', '«عندنا محاضرة عن التخصصات الجامعية، اختيارية.»', '🙄 لا شكراً', 'e+5', '🎓 [أحضر|أحضر]', 's+8 e-5', 'd'],
  ['زميل[|ة] جديد[|ة]', '🙋', 'في الفصل زميل[|ة] جديد[|ة] قاعد[|ة] لحال[ه|ها].', '😶 مو شغلي', 'f-3', '👋 [أسلّم|أسلّم] عليه[|ا]', 'f+8', 'd'],
  ['خالك أبو لو', '🧔', '«لو كنت مكانك كان [ذاكرت|ذاكرتي] الحين بدل الجوال…»', '🙄 طيب طيب', 'h-5', '📚 معك حق', 's+8 h+5 f-3', 'any'],
  ['الواي فاي', '📶', 'النت فصل في البيت كله!', '😱 [أطلع|أطلع] للكوفي', 'f+5 h-5 e-5', '📖 فرصة [أذاكر|أذاكر]', 's+10 f-5', 'any'],
  ['المعلم[|ة]', '😤', '«مين اللي يضحك ورا؟!» (كان صاحب[ك|تك])', '🤐 [أسكت|أسكت]', 'f+5 s-3', '🙋 «هو[|ي]، مو أنا»', 'f-15 s+3', 'd'],
  ['السهرة العائلية', '🍵', 'العيلة مجتمعة على القهوة… وعندك مذاكرة.', '📚 [أعتذر|أعتذر] [وأذاكر|وأذاكر]', 's+8 h-8', '☕ [أجلس|أجلس] معهم', 'h+12 s-5', 'w'],
  ['النادي', '🏋️', 'عرض اشتراك نادي رياضي شهر ببلاش!', '🛋️ الكنبة أحسن', 'e-3', '💪 [أسجل|أسجل]', 'e+10 s-3 f+3', 'any'],
  ['الشلة', '📸', '«[صور|صوري] لنا الواجب، [أنت|أنتي] الوحيد[|ة] اللي [حليته|حليتيه]»', '🙅 [حلوه|حلوه] بنفسكم', 'f-8 s+3', '📸 خذوا', 'f+10 s-3', 'd'],
  ['أمك', '🧹', '«غرفتك صارت مخزن! [رتبها|رتبيها] اليوم.»', '⏳ بعدين', 'h-10', '🧹 حاضر', 'h+10 e-8', 'any'],
  ['صاحب[ك|تك]', '🎂', '«عيد ميلادي اليوم وما أحد تذكر 😔»', '📱 «كل عام وانت بخير» بس', 'f+3', '🎁 [أسوي|أسوي] له[|ا] مفاجأة', 'f+15 e-8 h-3', 'any'],
  ['الأستاذ', '🏆', '«تبي[|ن] [تشارك|تشاركين] في مسابقة الروبوت؟ تدريب كل يوم بعد الدوام.»', '🙅 كثير علي', 'e+3', '🤖 أكيد!', 's+12 e-12 f+5', 'd'],
  ['بنت عمك أم ترند', '🤳', '«[سو|سوي] لك حساب وانشر يومياتك! بتصير مشهور[|ة]!»', '🙅 لا شكراً', 'h+3', '🤳 يلا!', 'f+10 s-8 h-5', 'any'],
  ['أبوك', '🚗', '«بكرة الجمعة نروح البر، الكل!»', '📚 عندي مراجعة', 's+8 h-10', '🏕️ يلا!', 'h+12 e+5 s-5', 'w'],
  ['المعلم[|ة]', '💯', '«جبت الدرجة الكاملة! [قل|قولي] للفصل كيف [ذاكرت|ذاكرتي]»', '😳 لا لا', 'f-3', '🎤 [أشرح|أشرح] لهم', 'f+10 s+5 e-5', 'd'],
  ['الأرق', '🌙', 'الساعة ١ ولا جاك نوم.', '📱 [أمسك|أمسك] الجوال', 'e-12 f+3', '📖 [أقرأ|أقرأ] كتاب ممل', 'e+5 s+5', 'any'],
  ['أختك', '👧', '«[ساعدني|ساعديني] في الرياضيات، ما فهمت شي!»', '✋ [اسأل|اسألي] أمي', 'h-8', '✏️ تعال[|ي]', 'h+10 s+5 e-5', 'any'],
  ['الشلة', '🛹', '«[تعال|تعالي] نروح المول، فيه افتتاح محل جديد!»', '🏠 ما لي خلق', 'f-8 e+5', '🛍️ يلا', 'f+10 e-8 h-5', 'w'],
  ['الطابور', '☀️', 'الشمس حارة، والمدير يتكلم من ربع ساعة.', '🥵 [أتحلطم|أتحلطم] مع اللي جنبي', 'f+5 s-3 e-5', '🧍 [أوقف|أوقف] ساكت[|ة]', 'e-5 s+3', 'd'],
  ['عمتك أم وصفة', '🥗', '«[جرب|جربي] عصير الكرفس، يقوي المخ!»', '🤢 لا تكفين', 'h-3', '🥤 طيب…', 'e+8 h+5', 'any'],
  ['صاحب[ك|تك]', '😠', '«ليش ما [رديت|رديتي] على رسايلي أمس؟»', '🙄 كنت مشغول[|ة]', 'f-10', '🙏 «آسف[|ة]، كنت [أذاكر|أذاكر]»', 'f+5', 'any'],
  ['أمك', '🍲', '«[تعال|تعالي] [ساعدني|ساعديني] في الطبخ، جايين ضيوف.»', '📚 عندي اختبار', 'h-12 s+5', '🍳 [جاي|جاية]', 'h+12 e-8', 'w'],
  ['الحصة الفاضية', '🆓', 'المعلم غايب! حصة فاضية.', '📚 [أذاكر|أذاكر]', 's+10 f-5', '🗣️ سوالف مع الشلة', 'f+10 s-3', 'd'],
  ['جدك أبو قرشين', '👴', '«تبي[|ن] ١٠٠ ريال؟ [غسل|غسلي] سيارتي وهي لك 😏»', '😴 تعبان[|ة]', 'e+3 h-3', '🧽 تم!', 'h+8 e-10 f+3', 'w'],
  ['النوم', '😴', 'الساعة ٩ الليل وانت هلكان[|ة].', '📺 [أكمل|أكمل] المسلسل', 'e-10 f+3', '🛌 [أنام|أنام] بدري', 'e+15 f-3', 'any'],
  ['المعلم[|ة]', '🗂️', '«مشروع جماعي: [اختار|اختاري] فريقك.»', '👥 مع الشلة (سوالف!)', 'f+8 s-5', '🧠 مع الشاطرين', 's+10 f-5', 'd'],
  ['أبوك', '📊', '«وريني درجاتك الأخيرة.»', '😅 بعدين…', 'h-12', '📄 تفضل', 'h+8 s+3', 'any'],
  ['الإجازة', '🌴', 'يوم كامل فاضي!', '📚 مراجعة الأسبوع كله', 's+15 e-10 f-5', '🎉 راحة وطلعات', 'e+12 f+8 s-8', 'w'],
  ['خالتك أم العلوم', '🗣️', '«سمعت إن صاحب[ك|تك] يقول عنك كلام…»', '🙉 ما يهمني', 'e+3', '😤 [أواجهه|أواجهها]', 'f-12 e-5', 'any'],
];
const ENDS = {
  s0: ['📉 الدراسة صفر', 'المرشد استدعى أبوك… وأبوك سحب الجوال لين نهاية السنة.'],
  s100: ['🤓 دافور زيادة', 'ذاكرت لين نسيت شكل الشمس… الشلة حسبوك سافرت.'],
  f0: ['🧍 لحالك', 'في الفسحة تاكل لحالك… حتى القطة اللي عند المقصف تجاهلتك.'],
  f100: ['👥 الشلة تقرر عنك', 'صار الربع يختارون لك أكلك ولبسك ونومك… وين أنت؟'],
  h0: ['🏠 البيت زعلان', 'أبوك غيّر باسورد الواي فاي… وما قال لك.'],
  h100: ['👨‍👩‍👧 عيال أمهم', 'أمك صارت توصلك للفصل وتسلم على الأستاذ 😂'],
  e0: ['😵 خلصت البطارية', 'نمت في الحصة والأستاذ صوّرك للقروب.'],
  e100: ['⚡ طاقة زايدة', 'من الحماس كسرت كرسي الفصل… وحسبوك بطل كاراتيه.'],
};
const TRAITS = [
  ['weekbalance', '⚖️', '[متوازن|متوازنة]', (s) => s.won && s.min >= 25 && s.max <= 75],
  ['weekstudy', '📚', '[مجتهد|مجتهدة]', (s) => s.won && s.m.s >= 70],
  ['weeksocial', '👥', '[حبوب|حبوبة] الشلة', (s) => s.won && s.m.f >= 70],
  ['weekfamily', '🏠', '[بار|بارة] بأهله[|ا]', (s) => s.won && s.m.h >= 70],
  ['burnout', '🥵', '[مضغوط|مضغوطة]', (s) => s.m.e <= 20],
];
const SEEN = 'lkm.wseen.v1';

export function startWeek(root, opts) {
  const g = opts.gender || 'm';
  const name = opts.name || (g === 'f' ? 'نورة' : 'فهد');
  const T = (s) => gx(String(s).replace(/%n%/g, name), g);
  const P = perksHS();
  const look = opts.look || defaultLook(g, 16);
  const me = (mood) => avatar({ ...look, gender: g, age: 16, mood, beard: 0, head: g === 'm' ? 'none' : undefined }, 54);
  root.innerHTML = `<div class="mg week">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="wk-day">📅</span><span class="mg-mod" id="wk-n"></span></div>
    <div class="wk-meters" id="wk-m">${METERS.map((m) => `<div class="wk-m" data-m="${m.k}"><i>${m.icon}</i><div><b></b></div><em></em></div>`).join('')}</div>
    <div class="wk-stage" id="wk-stage"></div>
    <div class="wk-btns"><button class="btn big" id="wk-l">⬅️</button><button class="btn pill" id="wk-undo" hidden>🔄 تراجع</button><button class="btn big" id="wk-r">➡️</button></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $stage = $('#wk-stage'), $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__week = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const eff = (str) => Object.fromEntries(str.split(' ').map((x) => [x[0], +x.slice(1)]));

  function deck() {
    let seen; try { seen = JSON.parse(localStorage.getItem(SEEN)) || []; } catch { seen = []; }
    let pool = CARDS.map((_, i) => i).filter((i) => !seen.includes(i));
    if (pool.length < 7 * PER_DAY) { seen = seen.slice(-(CARDS.length - 7 * PER_DAY - 2)); pool = CARDS.map((_, i) => i).filter((i) => !seen.includes(i)); }
    pool.sort(() => Math.random() - 0.5);
    const plan = [];
    for (let d = 0; d < 7; d++) {
      const wk = d >= 5;
      for (let k = 0; k < PER_DAY; k++) {
        let j = pool.findIndex((i) => CARDS[i][7] === 'any' || CARDS[i][7] === (wk ? 'w' : 'd'));
        if (j < 0) j = 0;
        plan.push(pool.splice(j, 1)[0]);
      }
    }
    localStorage.setItem(SEEN, JSON.stringify([...seen, ...plan]));
    return plan;
  }
  function reset() {
    const m = { s: 50, f: 50, h: 50, e: 50 };
    if (P.has('brain')) m.s = 60; if (P.has('social')) m.f = 60; if (P.has('honest')) m.h = 60;
    if (P.has('nervy')) m.e = 40; if (P.has('shady')) m.h = 40;
    S = { state: 'intro', m, plan: deck(), i: 0, undo: P.has('creative') ? 1 : 0, prev: null, log: [], dead: null };
    drawMeters();
    const uses = { brain: 'الدراسة تبدأ أعلى', social: 'الربع يبدأ أعلى', honest: 'الأهل يثقون فيك', calm: 'التغييرات أخف', organized: 'الطاقة تنزل أبطأ', creative: '🔄 تراجع مرة', procrast: 'المذاكرة تفيد أقل', nervy: 'طاقتك تبدأ أقل', shady: 'الأهل يشكّون' };
    card(`<h2>📅 أسبوع في الثانوي</h2>
      <p>أسبوع كامل، كل يوم ٤ مواقف. [اسحب|اسحبي] البطاقة يمين أو يسار.</p>
      <ul class="mk-rules"><li>📚👥🏠⚡ وازن العدادات الأربعة</li><li>⚠️ لو عداد صفّر أو امتلى للآخر… خلصت اللعبة!</li><li>• النقطة فوق العداد تقول لك إنه بيتغير (بس ما تقول كم)</li></ul>
      ${perkHtmlHS(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">⏰ صباح الأحد…</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function drawMeters(prev) {
    for (const m of METERS) {
      const el = root.querySelector(`.wk-m[data-m="${m.k}"]`);
      const v = S.m[m.k];
      el.querySelector('b').style.height = `${v}%`;
      el.classList.toggle('danger', v <= 20 || v >= 80);
      const d = prev?.[m.k];
      el.querySelector('em').className = d ? (Math.abs(d) >= 12 ? 'big' : 'small') : '';
    }
  }
  function drawCard() {
    const c = CARDS[S.plan[S.i]];
    const day = Math.floor(S.i / PER_DAY);
    $('#wk-day').textContent = `📅 ${DAYS[day]}`;
    $('#wk-n').textContent = `${ar(S.i % PER_DAY + 1)}/${ar(PER_DAY)}`;
    $stage.innerHTML = T(`<div class="wk-card" id="wk-card">
      <div class="wk-who"><i>${c[1]}</i><b>${c[0]}</b></div>
      <p>${c[2]}</p>
      <div class="wk-opts"><span class="l">⬅️ ${c[3]}</span><span class="r">${c[5]} ➡️</span></div>
      <div class="wk-me"><div class="frame sm">${me(Math.min(...Object.values(S.m)) < 25 ? 'sad' : 'happy')}</div></div></div>`);
    $('#wk-undo').hidden = !(S.undo && S.prev);
    S.eff = { l: scaled(c, 'l'), r: scaled(c, 'r') };
    bindDrag();
  }
  function scaled(c, side) {
    const e = eff(side === 'l' ? c[4] : c[6]);
    for (const k in e) {
      if (k === 's' && e[k] > 0 && P.has('procrast')) e[k] = Math.round(e[k] * 0.75);
      if (k === 'e' && e[k] < 0 && P.has('organized')) e[k] = Math.round(e[k] * 0.7);
      if (P.has('calm')) e[k] = Math.round(e[k] * 0.85);
    }
    return e;
  }
  function choose(side) {
    if (S.state !== 'play' || S.lock) return;
    const c = CARDS[S.plan[S.i]];
    const e = scaled(c, side);
    S.prev = { m: { ...S.m }, i: S.i };
    for (const k in e) S.m[k] = Math.max(0, Math.min(100, S.m[k] + e[k]));
    S.log.push({ c: S.plan[S.i], side });
    drawMeters(e);
    const dead = METERS.find((m) => S.m[m.k] <= 0 || S.m[m.k] >= 100);
    const crd = $('#wk-card');
    if (crd) crd.classList.add(side === 'l' ? 'out-l' : 'out-r');
    S.lock = true;
    if (dead) { S.dead = `${dead.k}${S.m[dead.k] <= 0 ? 0 : 100}`; S.state = 'ending'; return setTimeout(finish, 450); }
    S.i++;
    // بداية يوم جديد
    if (S.i % PER_DAY === 0) {
      const wk = Math.floor(S.i / PER_DAY) >= 5;
      S.m.e = Math.max(1, Math.min(99, S.m.e + (wk ? 6 : -3)));
    }
    if (S.i >= S.plan.length) { S.state = 'ending'; return setTimeout(finish, 450); }
    setTimeout(() => { S.lock = false; if (S.state === 'play') { drawCard(); drawMeters(); } }, 380);
  }
  function undo() {
    if (!S.undo || !S.prev || S.state !== 'play' || S.lock) return;
    S.undo--; S.m = S.prev.m; S.i = S.prev.i; S.prev = null; S.log.pop();
    drawMeters(); drawCard();
  }
  function hint(side) {
    if (S.state !== 'play' || S.lock) return;
    const c = CARDS[S.plan[S.i]];
    drawMeters(side ? scaled(c, side) : null);
  }
  function bindDrag() {
    const el = $('#wk-card'); if (!el) return;
    let x0 = null, dx = 0;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; });
    el.addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      el.classList.toggle('lean-l', dx < -30); el.classList.toggle('lean-r', dx > 30);
      hint(dx < -30 ? 'l' : dx > 30 ? 'r' : null);
    });
    const up = () => {
      if (x0 === null) return;
      x0 = null; el.style.transition = '';
      if (dx < -80) return choose('l');
      if (dx > 80) return choose('r');
      el.style.transform = ''; el.classList.remove('lean-l', 'lean-r'); hint(null);
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  $('#wk-l').addEventListener('click', () => choose('l'));
  $('#wk-r').addEventListener('click', () => choose('r'));
  $('#wk-l').addEventListener('pointerenter', () => S.state === 'play' && hint('l'));
  $('#wk-r').addEventListener('pointerenter', () => S.state === 'play' && hint('r'));
  $('#wk-undo').addEventListener('click', undo);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); drawCard(); }
  });

  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    const won = !S.dead;
    const vals = Object.values(S.m);
    const st = { won, m: S.m, min: Math.min(...vals), max: Math.max(...vals) };
    const got = TRAITS.filter((x) => x[3](st));
    const days = Math.floor(S.log.length / PER_DAY);
    const balance = 100 - (Math.max(...vals) - Math.min(...vals));
    const score = won ? 700 + balance * 3 : days * 80 + S.log.length * 5;
    const best = saveHS('week', score, got.map((x) => x[0]), { won });
    const say = won ? pick([['maqult', 'ما قلت لك؟ الثانوي يبي توازن: لا تذبح نفسك مذاكرة ولا تنساها.'], ['areef', 'حيلة: لا تخلي أي عداد يقرب من الأطراف، الوسط أمان.'], ['trend', '«عديت أسبوع في الثانوي بدون ما أنهار» 🏆 ترند!']])
      : pick([['law', 'لو [انتبهت|انتبهتي] للعداد الأحمر قبل… كان كملت الأسبوع.'], ['oloom', 'سمعت إن نص الثانوي صار لهم نفس الشي… مو [بس انت|بس انتي].'], ['jadda', 'ما عليه يا [ولدي|بنتي]، الأسبوع الجاي أحسن.']]);
    const n = NARRATORS[say[0]];
    const end = S.dead ? ENDS[S.dead] : null;
    card(`<h2>${won ? '🎉 [عديت|عديتي] الأسبوع!' : end[0]}</h2>
      ${end ? `<p class="wk-end">${end[1]}</p>` : '<p>الجمعة والسبت مروا، وبكرة أسبوع جديد… بس [انت|انتي] [صامد|صامدة] 💪</p>'}
      <div class="wk-final">${METERS.map((m) => `<span>${m.icon}<b>${ar(S.m[m.k])}</b></span>`).join('')}</div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report"><li>📅 ${won ? '[عشت|عشتي] الأسبوع كامل' : `[وصلت|وصلتي] لـ${DAYS[Math.min(6, days)]}`}</li><li>🃏 [قررت|قررتي] في ${ar(S.log.length)} موقف</li></ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>${say[1].startsWith("«") ? say[1] : `«${say[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 أسبوع ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, won ? 'win' : 'lose');
  }
  function stop(exit) { if (exit) opts.onExit?.(); }
  reset();
  return { stop, debug: () => S };
}
