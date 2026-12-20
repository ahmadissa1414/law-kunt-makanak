// شاشات الحياة: جدار العائلة، وبطاقة الشخصية، والأفعال، والمواقف، وملخص السنة، والنهاية.
import { NARRATORS, stageOf, REGIONS } from '../data.js';
import { avatar } from '../avatar.js';
import { gx, px, ar, SAR, pick, esc, gname, chance, rint, roundTo } from '../text.js';
import {
  T, tpFor, newYear, finishYear, actionsFor, doAction, startLife, repPhrase, mood, MOOD_WORD, jobLine, roleName, alive,
  person, relTo, fx, debtTotal, invTotal, netWorth, TRIPS, INV_NAMES, heirOf, kids, advance,
} from './engine.js';
import { DREAMS, dreamOf, dreamProg, dreamJabs } from './dreams.js';
import { finaleView, FINAL_GEN, FINAL_GEMS } from './finale.js';
import { pickEvents, getEvent } from './events.js';
import { endingOf, lifeSummary, gemsFor, ENDINGS } from './endings.js';
import { writePast } from '../past.js';
import { roastFor, JABS, ANYJAB, EVENT_JABS, REACT, genBorn } from './roasts.js';
import { track } from '../tasks.js';
import { ownedPacks, undoTokens, useUndo } from '../store.js';
import { applyScenario } from './scenarios.js';
import { TRAITS, HABITS } from '../data.js';

export const LIFE_KEY = 'lkm.life.v1';
const ALBUM_KEY = 'lkm.album.v1';
const GEMS_KEY = 'lkm.gems.v1';
const FEMALE_N = ['oloom', 'jadda', 'wasfa', 'trend'];
const ADVICE = ['لا [تستعجل|تستعجلين] في القرارات الكبيرة، [نام|نامي] عليها ليلة.', '[صل|صلي] رحمك، الأهل هم السند.', 'الصحة تاج، لا [تضيعها|تضيعينها] عشان الشغل.', '[ادخر|ادخري] ولو شوي، القليل يكبر.', 'الصاحب ساحب، [اختر|اختاري] ربعك زين.', 'الكلمة الطيبة ما تكلف شي، وترجع لك أضعاف.']

export const loadLife = () => { try { return JSON.parse(localStorage.getItem(LIFE_KEY)); } catch { return null; } };
export const album = () => { try { return JSON.parse(localStorage.getItem(ALBUM_KEY)) || {}; } catch { return {}; } };
export const gems = () => +(localStorage.getItem(GEMS_KEY) || 0);
const ARCH_KEY = 'lkm.archive.v1';
const PACK_ICON = { rm_: '🌙', of_: '🏢', tr_: '✈️', nb_: '🏘️' };
export const archive = () => { try { return JSON.parse(localStorage.getItem(ARCH_KEY)) || []; } catch { return []; } };

const TIPS = {
  wasfa: ['نوم ٧ ساعات أحسن من أي فيتامين.', 'امش[|ي] نص ساعة كل يوم، والباقي علي.', 'قلل[|ي] السكر والملح، وكثر[|ي] الموية.', 'الفحص الدوري مرة بالسنة يكشف المشكلة وهي صغيرة.',
    'الجوال قبل النوم يسرق نومك وانت ما [تدري|تدرين].', 'الفطور مو رفاهية، هو أول وقود ليومك.', 'لا [تشرب|تشربين] قهوة بعد العصر، إلا إذا [تبي|تبين] [تعد|تعدين] النجوم.', 'الضحك يخفف الضغط… جربت هالعلاج؟ ببلاش.',
    '[تقول|تقولين] «ما عندي وقت للرياضة» وعندك وقت لثلاث مسلسلات؟', 'كل شي له علاج عندي، إلا الكسل… هذا يبي له معجزة.', 'الماء ببلاش و[انت|انتي] [تشرب|تشربين] مشروب طاقة بـ١٥ ريال؟'],
  qurshain: ['ادخر[|ي] ١٠٪ من دخلك أول ما ينزل، قبل لا [تصرف|تصرفين] ريال.', 'القرض الاستهلاكي يخليك [تدفع|تدفعين] الشي مرتين.', 'خل[|ي] عندك فلوس طوارئ تكفي ٣ شهور، هذي اللي تنيمك مرتاح[|ة].', 'قبل أي شرية كبيرة، اصبر[|ي] أسبوع.',
    'اكتب[|ي] مصاريفك شهر واحد بس، و[بتنصدم|بتنصدمين] وين تروح فلوسك.', 'البطاقة الائتمانية مو فلوس زيادة، هي دين بلبس رسمي.', 'الاشتراكات الصغيرة تاكل الراتب بصمت. [راجعها|راجعيها] كل كم شهر.', 'لا [تشتري|تشترين] شي عشان الخصم، الخصم يوفر لك بس إذا كنت [تحتاجه|تحتاجينه].',
    'شفتك [تشتري|تشترين] قهوة بـ٢٢ ريال… قلبي ما تحمل.', 'أنا لليوم أستخدم نفس الشاحن من ٢٠٠٩، وشغال.', 'الكيس البلاستيك هذا لا [ترميه|ترمينه]، له استخدام بعد عشر سنين.'],
  jadda: ['كان زمان الريال يشري لك فطور وغدا، الحين ما يشري موية.', 'كان زمان نضحك على أقل شي… خذ[|ي] الحياة ببساطة.', 'الأسعار تزيد كل سنة يا [ولدي|بنتي]، والفلوس النايمة تخسر قيمتها.',
    'كان زمان الجيران أهل، [سلم|سلمي] على جارك ولو بابتسامة.', 'كان زمان نصلح الشي قبل نرميه… [جرب|جربي]، ترى يوفر.', 'زور[|ي] أهلك وهم موجودين، الزيارة ما تنتظر.', 'كان زمان ما عندنا جوالات، وكنا نعرف أخبار بعض أكثر.',
    'كان زمان نمشي للمدرسة ساعة… و[انت تشتكي|انتي تشتكين] من المصعد.', 'كان زمان التكييف هو المهفة، وكنا مبسوطين.', 'أنا بعمرك كنت أطبخ لعشرين واحد… و[انت|انتي] تحرق[|ين] الإندومي.'],
  areef: ['السوق بيطلع، أنا متأكد… تقريباً.', 'لو [سمعت|سمعتي] كلامي كان الحين عندك عمارة.', 'الذهب؟ الأسهم؟ العقار؟ كلها ممتازة، المهم تدخل[|ين] الحين!',
    'أنا خبير في كل شي، اسأل[|ي] أي أحد… لا، لا تسأل[|ين].', 'سمعت من واحد يعرف واحد إن السوق بيصعد بكرة.', 'خسرت؟ عادي! أنا خسرت أكثر منك وللحين متفائل.',
    'أنا ما خسرت، أنا «استثمرت في التجربة».', 'عندي مصدر موثوق… هو ولد خالة جار صاحبي.', 'كنت بشتري بتكوين بعشرة ريال، بس الدكان كان مسكّر.'],
  law: ['لو رجع فيني الزمن، كان سويت كل شي بالعكس.', 'لو… لو… بس يلا، المهم الجاي.', 'لو تعلمت لغة وأنا صغير، كان الحين أنا سفير.',
    'لو بديت أدخر من أول راتب، كان الحين متقاعد في جزيرة.', 'لو سمعت كلام أمي، كان… أشياء كثيرة.', 'الندم ما يرجع شي، بس يعلمك… هذا اللي أقوله لنفسي كل يوم.',
    'لو كنت أطول شوي، كان صرت لاعب.', 'لو ما نمت ذاك اليوم، كان… ما أدري وش كان، بس أكيد شي عظيم.', 'لو كل «لو» عندي بريال، كان الحين مليونير.'],
  oloom: ['سمعت إن بنت فلان تزوجت، وولد علان توظف. و[انت|انتي] وش أخبارك؟', 'أنا أعرف أخبار العايلة قبل ما تصير.', 'العايلة تجتمع الجمعة، لا [تغيب|تغيبين]!',
    'لا [تنقل|تنقلين] كلام عن أحد… إلا لي طبعاً.', 'جارتنا تقول إنك [شاطر|شاطرة]، وأنا قلت لها: أدري.', 'كلمة طيبة في المجلس توصل أسرع من أي رسالة.',
    'لا تخاف[|ين]، سرك في بير… والبير فيه قروب واتساب.', 'سمعت إنك [زعلان|زعلانة]؟ لا، ما أحد قال لي… أنا حسيت.', 'أنا ما أنقل الكلام، أنا «أحدّث» الناس.'],
  trend: ['[لبست نفس الثوب|لبستي نفس الفستان] مرتين بالأسبوع؟ يا فضيحتك.', 'صورتك الأخيرة جابت ٣ لايكات… منها أنا.', 'السمعة تتبني بسنين وتطيح بستوري.',
    'لا [تنشر|تنشرين] كل شي، خل[|ي] شي لك.', 'المشاهير اللي [تتابعهم|تتابعينهم] ما يدفعون فواتيرك.', 'قبل [تنشر|تنشرين]، [اسأل|اسألي] نفسك: لو شافها جدي وش بيقول؟',
    'شعارك بالحياة لازم يكون: [صوّر|صوّري] أول، و[كل|كلي] بعدين.', 'ليش ما [تسوي|تسوين] حساب؟ … لا خلاص، أخاف [تصير|تصيرين] أشهر مني.', 'آخر ترند؟ … كنت بقول لك بس نسيته، الترند يتغير كل ساعة.'],
  maqult: ['كل قرار [تسويه|تسوينه] اليوم بيرجع لك يوم… ما قلت لك؟', 'الأيام تدور، والأشياء ترجع لأهلها.', 'قلت لك من زمان، بس محد يسمعني.',
    'العادة الصغيرة اليوم، تصير شخصيتك بعد عشر سنين.', 'الوعد اللي ما توفيه يتسجل… عندي على الأقل.', 'اللي [تزرعه|تزرعينه] الحين [تحصده|تحصدينه] بعدين، خير أو شر.',
    'قلت لك… وما [سمعت|سمعتي]. قلت لك ثاني… وما [سمعت|سمعتي]. قلت لك ثالث… إيه أكيد ما [سمعت|سمعتي].', 'أنا ما أحب أقول «ما قلت لك»… كذب، أحبها مرة.', 'دفتري فيه كل نصيحة عطيتك إياها، وكلها عليها علامة «ما انسمعت».'],
};

export function createLifeUI({ app, goHome, onNewLife, onPhaseGo, phaseEndLines, onHeir, ageCap }) {
  let L = null;
  let V = { view: 'life' };

  const t = (s) => T(L, s);
  const save = () => localStorage.setItem(LIFE_KEY, JSON.stringify(L));

  function open(life) {
    L = life;
    L.packs = ownedPacks();
    V = { view: L.ending ? 'end' : 'life' };
    if (!L.ending && L.phase && L.age >= L.phase.target && !L.queue?.length) V = { view: 'phaseEnd', pend: L.phase, lines: (L.phase.lines ||= phaseEndLines?.(L) || []) };
    save();
    render();
  }

  function begin(profile, past) {
    const nl = startLife(profile, past);
    applyScenario(nl, profile.scenario);
    open(nl);
  }

  function nq(key, text, cls = '') {
    const n = NARRATORS[key];
    const st = L.narr[key];
    const f = FEMALE_N.includes(key);
    const dead = st && !st.alive;
    const look = { ...n.look, age: st?.age ?? n.look.age };
    return `<div class="quote ${cls}"><div class="frame sm">${avatar(look, 50)}</div><div><b>${n.name}${dead ? ` <small>${f ? 'الله يرحمها' : 'الله يرحمه'}</small>` : ''}</b><p>${dead ? (f ? 'كانت تقول: ' : 'كان يقول: ') : ''}«${t(text)}»</p></div></div>`;
  }

  function bar(v, cls = '') {
    return `<div class="sbar ${cls}"><i style="width:${Math.max(4, v)}%"></i></div>`;
  }

  function top() {
    const st = stageOf(L.age);
    return `<header class="ltop">
      <button class="btn icon" data-l="home" aria-label="الرئيسية">⌂</button>
      <div class="who"><b>${esc(L.p.name)}</b><small>${ar(L.age)} سنة، ${gname(st, L.p.gender)}</small></div>
      <div class="cash">💰 ${SAR(L.cash)}</div>
    </header>`;
  }

  function wall() {
    const order = ['father', 'mother', 'spouse', 'kid', 'sib', 'friend'];
    const ppl = alive(L).sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
    const fam = ppl.map((x) => `<button class="pf" data-l="person" data-id="${x.id}">
        <div class="frame">${avatar({ ...x.look, gender: x.gender, age: x.age, mood: x.rel > 65 ? 'happy' : x.rel < 35 ? 'sad' : 'neutral' }, 54)}</div>
        <small>${roleName(x)}</small><b>${esc(x.name)}، ${ar(x.age)}</b>${bar(x.rel, 'rel')}</button>`).join('');
    const nar = Object.entries(L.narr).filter(([, n]) => n.alive).map(([k, n]) => `<button class="pf nar" data-l="narr" data-id="${k}">
        <div class="frame sm">${avatar({ ...NARRATORS[k].look, age: n.age }, 44)}</div><small>${NARRATORS[k].name.split(' ').slice(0, 1).join(' ')}</small><b>${NARRATORS[k].name.split(' ').slice(1).join(' ')}</b>${bar(n.rel, 'rel')}</button>`).join('');
    return `<div class="wall2"><div class="rail">${fam}${nar ? `<div class="sep"></div>${nar}` : ''}</div></div>`;
  }

  function card() {
    const m = mood(L);
    const look = { ...L.p.look, gender: L.p.gender, age: L.age, mood: m };
    const debt = debtTotal(L);
    const inv = invTotal(L);
    return `<div class="card me">
      <div class="frame">${avatar(look, 86)}</div>
      <div class="stats">
        <div class="srow"><span>❤️ الصحة</span>${bar(L.st.health, L.st.health < 35 ? 'low' : '')}</div>
        <div class="srow"><span>😊 السعادة</span>${bar(L.st.happy, L.st.happy < 35 ? 'low' : '')}</div>
        <div class="line">⭐ ${repPhrase(L)}</div>
        <div class="line">💼 ${t(jobLine(L))}</div>
        ${debt ? `<div class="line warn">🧾 ديون: ${SAR(debt)}</div>` : ''}
        ${inv ? `<div class="line">📈 استثمارات: ${SAR(inv)}</div>` : ''}
        <div class="line mood">المزاج: ${t(MOOD_WORD[m])}</div>
        ${dreamOf(L) ? `<div class="dreambar"><span>${dreamOf(L).icon} حلمك</span><div class="bar"><i style="width:${Math.round(dreamProg(L) * 100)}%"></i></div><b>${ar(Math.round(dreamProg(L) * 100))}٪</b></div>` : ''}
      </div>
    </div>`;
  }

  function lifeView() {
    const acts = actionsFor(L);
    const dots = Array.from({ length: tpFor(L) }, (_, i) => `<i class="${i < L.tp ? 'on' : ''}"></i>`).join('');
    const last = L.lastLine ? `<div class="lastline">📅 ${t(L.lastLine)}</div>` : '';
    return `${top()}${wall()}${last}${card()}
      <div class="acts-head"><b>وش [بتسوي|بتسوين] هالسنة؟</b><span class="tp">نقاط الوقت ${dots}</span></div>
      <div class="acts">${acts.map((a) => `<button class="act" data-l="act" data-id="${a.id}" ${L.tp <= 0 ? 'disabled' : ''}><i>${a.icon}</i>${t(a.name)}</button>`).join('')}</div>
      ${V.toast ? `<div class="toast2" onclick="this.remove()">${t(V.toast)}</div>` : ''}
      ${V.toast && V.jab ? nq(V.jab[0], V.jab[1], 'jab') : ''}
      ${L.phase ? phaseFoot() : capped() ? capFoot() : `<div class="footer two"><button class="btn big green" data-l="year">${{ 1: 'سنة جديدة +١', 2: 'كمّل +سنتين', 3: 'كمّل +٣ سنين' }[L.pace || 1]}</button><button class="btn ff" data-l="ff">⏩ ${ffN() === 5 ? '٥ سنين' : ffN() === 1 ? 'سنة' : `${ar(ffN())} سنين`}</button></div>
      <p class="whisper">${t(cap() != null ? `[تقدر|تقدرين] [تكبر|تكبرين] لين عمر ${ar(cap().age)}… بعدها لازم [تخلص|تخلصين] زعيم الفصل.` : '«⏩» [يقدّم|يقدّمين] ٥ سنين، ويوقف إذا صار شي مهم.')}</p>`}`;
  }

  // سقف العمر في الرحلة: ما [تكبر|تكبرين] لعمر الفصل الجاي لين [تخلص|تخلصين] زعيم فصلك
  const cap = () => (L.journey && !L.phase && ageCap ? ageCap(L) : null);
  const capped = () => { const c = cap(); return c != null && L.age >= c.age; };
  const room = () => { const c = cap(); return c != null ? Math.max(0, c.age - L.age) : Infinity; };
  const ffN = () => Math.max(1, Math.min(5, room()));
  function capFoot() {
    const c = cap();
    return `<div class="phase-foot"><div class="phase-info">${t(c.done ? `🎉 [خلصت|خلصتي] الفصل! [ارجع|ارجعي] للرئيسية و[عش|عيشي] «مرّت السنين» لين عمر ${ar(c.next)}` : `🔒 [وصلت|وصلتي] عمر ${ar(L.age)}… عشان [توصل|توصلين] عمر ${ar(c.next)} لازم [تغلب|تغلبين] زعيم الفصل أول`)}</div>
      <button class="btn big green" data-l="home">🏠 ${t("[ارجع|ارجعي] للفصل")}</button></div>`;
  }
  // «مرّت السنين»: [تعيش|تعيشين] السنين سنة سنة (أو ٥ ٥) لين توصل عمر الفصل الجاي
  const phaseStep = () => Math.max(1, Math.min(L.pace || 1, L.phase.target - L.age));
  const phaseFF = () => Math.max(1, Math.min(5, L.phase.target - L.age));
  function phaseFoot() {
    const P = L.phase; const rem = P.target - L.age;
    return `<div class="phase-foot"><div class="phase-info">⏳ باقي ${ar(rem)} ${rem <= 10 && rem > 2 ? 'سنين' : 'سنة'} على فصل ${P.name} ${P.icon} (عمر ${ar(P.target)})</div>
      <div class="footer two"><button class="btn big green" data-l="year">${phaseStep() >= rem ? `${P.icon} آخر سنة!` : phaseStep() === 1 ? 'سنة جديدة +١' : `كمّل +${ar(phaseStep())}`}</button>${rem > 1 ? `<button class="btn ff" data-l="ff">⏩ ${phaseFF() === 5 ? '٥ سنين' : `${ar(phaseFF())} ${phaseFF() > 2 ? 'سنين' : 'سنة'}`}</button>` : ''}</div></div>
      <p class="whisper">${t('[وزّع|وزّعي] نقاط وقتك كل سنة… كل شي [تسويه|تسوينه] يأثر على الفصل الجاي.')}</p>`;
  }
  function phaseEndView() {
    const P = V.pend;
    return `${top()}<div class="card sum phase-end"><span class="jr-tag">⏳ مرّت السنين</span><h3>🎂 [وصلت|وصلتي] عمر ${ar(L.age)}!</h3>
      <h4>حياتك وش سوت في فصل ${P.name} ${P.icon}؟</h4><ul>${V.lines.map((l) => `<li>${l}</li>`).join('')}</ul></div>
      <div class="footer"><button class="btn big green" data-l="phasego">${P.icon} [ادخل|ادخلي] فصل ${P.name}</button></div>`;
  }

  function eventView() {
    const { def, item, opts } = V.cur;
    const seed = item.id.startsWith('seed:');
    const hint = V.cur.hint;
    return `${top()}
      ${V.toast ? `<div class="toast2" onclick="this.remove()">${t(V.toast)}</div>` : ''}
      ${seed ? nq('maqult', remind(item.data.from), 'remind') : ''}
      <div class="card ev">
        <div class="ev-title">${seed ? '⏳ رجعت لك' : `${PACK_ICON[item.id.slice(0, 3)] || ''} لو كنت مكانك…`}</div>
        <p>${t(def.text(L, item.data))}</p>
      </div>
      ${hint ? nq(hint[0], hint[1]) : ''}
      <div class="opts2">${opts.map((o, i) => `<button class="btn opt" data-l="choose" data-i="${i}">${t(typeof o.t === 'function' ? o.t(L) : o.t)}</button>`).join('')}</div>
      <p class="whisper">${t('قرارك ممكن يرجع لك بعد سنين…')}</p>`;
  }

  // ردة فعل الرواة على نتيجة القرار
  let lastReact = '';
  function reactTo(b) {
    if (!chance(0.7)) return null;
    const d = { cash: L.cash - b.cash, happy: L.st.happy - b.happy, rep: L.st.rep - b.rep, health: L.st.health - b.health, stress: L.st.stress - b.stress };
    const c = [];
    if (d.cash <= -3000) c.push(['cashDown', Math.min(30, -d.cash / 1000)]);
    if (d.cash >= 3000) c.push(['cashUp', Math.min(30, d.cash / 1000)]);
    if (d.happy >= 6) c.push(['happyUp', d.happy]);
    if (d.happy <= -4) c.push(['happyDown', -d.happy + 2]);
    if (d.rep >= 4) c.push(['repUp', d.rep]);
    if (d.rep <= -4) c.push(['repDown', -d.rep + 2]);
    if (d.health <= -4) c.push(['healthDown', -d.health + 3]);
    if (d.stress >= 7) c.push(['stressUp', d.stress]);
    if (L.seeds.length > b.seeds) c.push(['seed', 9]);
    c.sort((x, y) => y[1] - x[1]);
    const kind = c[0]?.[0] || 'plain';
    if (kind === 'plain' && !chance(0.4)) return null;
    const pool = REACT[kind].filter(([k, s]) => L.narr[k]?.alive && s !== lastReact);
    if (!pool.length) return null;
    const r = pick(pool);
    lastReact = r[1];
    return r;
  }

  // تذكير أبو ما قلت لك لما يرجع قرار قديم: صيغ كثيرة عشان ما يتكرر
  function remind(from) {
    return pick([
      `[تذكر|تذكرين] ${from}؟ ما قلت لك؟`,
      `${from}… [فاكر|فاكرة]؟ أنا فاكر، ومسجلها عندي.`,
      `قلت لك يوم ${from} إنها بترجع… وهذي هي رجعت.`,
      `الدنيا دوارة، و${from} لفت ورجعت لك.`,
      `${from}؟ كنت [تحسبها|تحسبينها] انتهت؟ ما قلت لك؟`,
      `أنا ما أنسى… ${from} للحين في دفتري.`,
      `هذي ثمرة ${from}. حلوة ولا مرة؟ بنشوف.`,
      `كل شي له يوم… ويوم ${from} وصل.`,
      `لا [تقول|تقولين] ما قلت لك! قلت لك من ${from}.`,
      `${from}… والحين [ذوق|ذوقي] النتيجة.`,
      `ترى ${from} ما راحت، كانت تنتظر بس.`,
      `الحياة تحب الإعادة… خصوصاً ${from}.`,
    ]);
  }

  function revealView() {
    const m = mood(L);
    return `${top()}
      <div class="reveal">
        <div class="frame">${avatar({ ...L.p.look, gender: L.p.gender, age: L.age, mood: m }, 96)}</div>
        <div class="card"><p>${t(V.reveal)}</p></div>
      </div>
      ${V.react ? nq(V.react[0], V.react[1], 'jab') : ''}
      <div class="footer"><button class="btn big green" data-l="next">كمّل</button></div>
      ${V.snap && undoTokens() > 0 && !L.undoUsed ? `<button class="btn pill undo" data-l="undo">↩️ [ارجع|ارجعي] في قرارك (عندك ${ar(undoTokens())})</button>` : ''}`;
  }

  function narrComment(s) {
    const aliveN = Object.entries(L.narr).filter(([, n]) => n.alive).map(([k]) => k);
    // الطقطقة على وضعك لها الأولوية
    const roasts = [...roastFor(L), ...dreamJabs(L)].filter(([k]) => aliveN.includes(k));
    if (!s.seed && roasts.length && chance(0.7)) { const [k, txt] = pick(roasts); return nq(k, txt); }
    let key;
    if (s.seed) key = 'maqult';
    else if (L.st.health < 45 && s.before.health - L.st.health > 2) key = 'wasfa';
    else if (debtTotal(L) > 0 && s.net < 0) key = 'qurshain';
    else if (s.net > 60000) key = 'areef';
    else if (!L.people.some((x) => x.role === 'spouse' && x.alive) && L.age >= 24 && L.age <= 40) key = 'oloom';
    else if (L.st.happy < 40) key = 'jadda';
    else key = pick(Object.keys(TIPS));
    if (!aliveN.includes(key) && chance(0.5)) key = pick(aliveN.length ? aliveN : ['maqult']);
    return nq(key, pick(TIPS[key]));
  }

  function summaryView() {
    const s = V.sum;
    const lines = s.out.length ? s.out : [pick(['سنة هادية، ومرت بسلام.', 'سنة عادية… والعادي أحياناً نعمة.', 'ما صار شي يذكر، بس انت[|ي] بخير وهذا يكفي.'])];
    const money = L.age >= 16 ? `<div class="money-row"><div>📥 الدخل<b>${SAR(s.inc)}</b></div><div>📤 المصاريف<b>${SAR(s.exp)}</b></div></div>` : '';
    return `${top()}
      <div class="card sum">
        <h3>${s.years > 1 ? `ملخص ${s.years === 2 ? 'سنتين' : `${ar(s.years)} سنين`}، من عمر ${ar(L.age - s.years + 1)} لين ${ar(L.age)}` : `ملخص سنة عمر ${ar(L.age)}`}</h3>
        <ul>${lines.map((l) => `<li>${t(l)}</li>`).join('')}</ul>
        ${money}
      </div>
      ${narrComment(s)}
      <div class="footer"><button class="btn big green" data-l="sumdone">${L.dead ? 'وش صار…' : 'كمّل'}</button></div>`;
  }

  function personView() {
    const narrKey = V.narr;
    let head;
    let rel;
    let extra = '';
    if (narrKey) {
      const n = NARRATORS[narrKey];
      const st = L.narr[narrKey];
      rel = st.rel;
      head = `<div class="frame big">${avatar({ ...n.look, age: st.age }, 120)}</div><h2>${n.name}</h2><small>${ar(st.age)} سنة</small>`;
      const mine = roastFor(L).filter(([k]) => k === narrKey);
      extra = nq(narrKey, mine.length && chance(0.6) ? pick(mine)[1] : pick(TIPS[narrKey]));
    } else {
      const x = person(L, V.pid);
      rel = x.rel;
      head = `<div class="frame big">${avatar({ ...x.look, gender: x.gender, age: x.age, mood: x.rel > 65 ? 'happy' : x.rel < 35 ? 'sad' : 'neutral' }, 120)}</div><h2>${esc(x.name)}</h2><small>${roleName(x)}، ${ar(x.age)} سنة</small>`;
    }
    const pg = narrKey ? NARRATORS[narrKey].look.gender : person(L, V.pid).gender;
    const relWord = rel >= 80 ? 'علاقتكم ما تنوصف' : rel >= 60 ? 'علاقتكم حلوة' : rel >= 40 ? 'علاقتكم عادية' : rel >= 20 ? 'علاقتكم باردة' : 'بينكم جفا';
    return `${top()}<div class="person">${head}
      <div class="relbox"><span>${relWord}</span>${bar(rel, 'rel big')}</div>${extra}
      ${px(`<div class="acts">
        <button class="act" data-l="pact" data-k="time" ${L.tp <= 0 ? 'disabled' : ''}><i>🫖</i>[اقعد|اقعدي] {معه|معها} وقت</button>
        <button class="act" data-l="pact" data-k="gift" ${L.cash < 300 ? 'disabled' : ''}><i>🎁</i>هدية (٣٠٠ ريال)</button>
        <button class="act" data-l="pact" data-k="call"><i>📞</i>[اتصل وسلّم|اتصلي وسلّمي]</button>
        <button class="act" data-l="pact" data-k="advice"><i>💡</i>[اطلب|اطلبي] {نصيحته|نصيحتها}</button>
        <button class="act" data-l="pact" data-k="joke"><i>😂</i>[ضحّك|ضحّكي]{ه|ها}</button>
        ${!narrKey && ['father', 'mother', 'spouse'].includes(person(L, V.pid)?.role) && L.age >= 18 ? `<button class="act" data-l="pact" data-k="help" ${L.tp <= 0 ? 'disabled' : ''}><i>🧰</i>[ساعد|ساعدي]{ه|ها} بشغلة</button>` : ''}
      </div>`, pg)}
      ${V.ptoast ? `<div class="toast2" onclick="this.remove()">${V.ptoast}</div>` : ''}
      <button class="btn pill" data-l="back">رجوع</button></div>`;
  }

  function sheetView() {
    if (V.sheet === 'travel') {
      return `${top()}<h3 class="sec">وين [تبي|تبين] [تسافر|تسافرين]؟</h3><div class="list">${TRIPS.map(([d, c], i) => `<button class="row-btn" data-l="travel" data-i="${i}"><b>✈️ ${d}</b><span>${SAR(c)}</span></button>`).join('')}</div><button class="btn pill" data-l="back">رجوع</button>`.replace(/\[[^\]]*\|[^\]]*\]/g, (m) => t(m));
    }
    const amounts = [0.25, 0.5].map((f) => roundTo(L.cash * f, 100)).filter((a) => a >= 1000);
    const kinds = [['deposit', '🏦', 'وديعة بنكية', 'آمنة، وربحها قليل'], ['gold', '🥇', 'ذهب', 'يحفظ القيمة غالباً'], ['stocks', '📊', 'أسهم', 'ممكن [تكسب|تكسبين] كثير… أو [تخسر|تخسرين]']];
    return `${top()}<h3 class="sec">وين [تحط|تحطين] فلوسك؟</h3>
      ${nq('areef', 'الأسهم! الأسهم! … أو الذهب. المهم لا [تخليها|تخلينها] نايمة.')}
      ${amounts.length ? `<div class="list">${kinds.map(([k, i, n, d]) => `<div class="inv"><div><b>${i} ${n}</b><small>${d}</small></div><div class="pills">${amounts.map((a) => `<button data-l="invest" data-k="${k}" data-a="${a}">${SAR(a)}</button>`).join('')}</div></div>`).join('')}</div>` : '<div class="card">فلوسك ما تكفي للاستثمار الحين. [جمّع|جمّعي] شوي و[ارجع|ارجعي].</div>'}
      <button class="btn pill" data-l="back">رجوع</button>`.replace(/\[[^\]]*\|[^\]]*\]/g, (m) => t(m));
  }

  function endView() {
    const e = ENDINGS.find((x) => x.key === L.ending.key);
    const s = L.ending.sum;
    const heir = heirOf(L);
    const final = !heir || (L.gen || 1) >= FINAL_GEN;
    const look = { ...L.p.look, gender: L.p.gender, age: L.age, mood: 'neutral' };
    return `<div class="end">
      <div class="frame big">${avatar(look, 110)}</div>
      <small>${esc(L.p.name)}، ${ar(L.age)} سنة</small>
      <div class="end-icon">${e.icon}</div>
      <h2>${t(e.name)}</h2>
      ${L.ending.isNew ? '<span class="badge">نهاية جديدة في الألبوم!</span>' : ''}
      ${L.ending.dream ? `<div class="card dream-end ${L.ending.dream.ok ? 'ok' : ''}">${DREAMS.find((d) => d.key === L.ending.dream.key).icon} ${L.ending.dream.ok ? `[حققت|حققتي] حلمك «${DREAMS.find((d) => d.key === L.ending.dream.key).name}»! +٣٠ 💎` : `حلمك «${DREAMS.find((d) => d.key === L.ending.dream.key).name}» وصل ${ar(Math.round(L.ending.dream.p * 100))}٪… قريب، بس ما كمل.`}</div>` : ''}
      <div class="fam-prog">📖 قصة العيلة: الجيل ${ar(L.gen || 1)} من ${ar(FINAL_GEN)}</div>
      <p>${t(e.desc)}</p>
      <div class="facts">
        <div class="fact"><i>💰</i><small>الثروة</small><b>${SAR(s.net)}</b></div>
        <div class="fact"><i>👨‍👩‍👧</i><small>العيال</small><b>${ar(s.kids)}</b></div>
        ${s.best ? `<div class="fact wide"><i>🏆</i><small>أفضل قرار</small><b>${t(s.best.text)} (عمر ${ar(s.best.age)})</b></div>` : ''}
        ${s.worst ? `<div class="fact wide"><i>🤦</i><small>أسوأ قرار</small><b>${t(s.worst.text)} (عمر ${ar(s.worst.age)})</b></div>` : ''}
        <div class="fact money wide"><i>💎</i><small>جواهر انكسبت</small><b>${ar(L.ending.gems)}</b></div>
      </div>
      ${final ? `<p class="hint">${heir ? 'هذا الجيل الثالث… قصة العيلة خلصت.' : 'ما فيه أحد يكمل بعدك… قصة العيلة خلصت هنا.'}</p><button class="btn big green" data-l="finale">🎬 الحلقة الأخيرة</button>` : `<button class="btn big green" data-l="heir">[كمّل|كمّلي] القصة ${heir.gender === 'f' ? 'ببنتك' : 'بولدك'} ${esc(heir.name)} (${ar(heir.age)} سنة)</button>
      <button class="btn pill" data-l="finale">🎬 [اختم|اختمي] قصة العيلة هنا</button>`}
      <button class="btn pill" data-l="home">الرئيسية</button>
    </div>`;
  }

  // المهام اللي خلصت توها تطلع فوق
  let pops = [];
  const sig = (type, d) => { pops.push(...track(type, L, d)); };

  function render() {
    const views = { life: lifeView, event: eventView, reveal: revealView, summary: summaryView, person: personView, sheet: sheetView, end: endView, phaseEnd: phaseEndView, finale: () => finaleView(L, archive()) };
    const pop = pops.length ? `<div class="task-pop">${pops.map((w) => `<div>🎯 ${w.bonus ? w.text : `[خلصت|خلصتي] مهمة: ${w.text}`} <b>+${ar(w.gems)} 💎</b></div>`).join('')}</div>` : '';
    pops = [];
    app.innerHTML = t(`<div class="life">${pop}${views[V.view]()}</div>`);
  }

  // ---------- مجرى السنة ----------

  function nextInQueue() {
    const item = L.queue.shift();
    if (!item) {
      const s = finishYear(L);
      s.seed = L.yearSeed;
      V = { view: 'summary', sum: s };
      L.lastLine = s.out[0] || null;
      save();
      return render();
    }
    const def = getEvent(item);
    if (!def) return nextInQueue();
    if (item.id.startsWith('seed:')) { L.yearSeed = true; sig('seed'); }
    const opts = def.opts(L, item.data).filter((o) => !o.if || o.if(L));
    let hint = null;
    try { hint = def.hint?.(L, item.data) || null; } catch { hint = null; }
    const extra = (EVENT_JABS[item.id] || []).filter(([k]) => L.narr[k]?.alive);
    if (extra.length && (!hint || chance(0.5))) hint = pick(extra);
    V = { view: 'event', cur: { item, def, opts, hint } };
    save();
    render();
    window.scrollTo(0, 0);
  }

  function end() {
    const alb = album();
    const arch = archive();
    const e = endingOf(L, alb, arch[arch.length - 1]?.ending);
    const isNew = !alb[e.key];
    alb[e.key] = (alb[e.key] || 0) + 1;
    localStorage.setItem(ALBUM_KEY, JSON.stringify(alb));
    const dr = dreamOf(L);
    const dreamOk = dr ? dreamProg(L) >= 1 : null;
    const g = gemsFor(L, isNew) + (dreamOk ? 30 : 0);
    localStorage.setItem(GEMS_KEY, String(gems() + g));
    L.ending = { key: e.key, isNew, gems: g, sum: lifeSummary(L), dream: dr ? { key: dr.key, ok: dreamOk, p: dreamProg(L) } : null };
    sig('end', { key: e.key, isNew, secret: !!e.secret });
    arch.push({ name: L.p.name, gender: L.p.gender, look: L.p.look, born: genBorn(L), age: L.age, ending: e.key, city: L.city.name, parent: L.parent || null, gen: L.gen || 1, net: netWorth(L), kids: kids(L).length, fam: L.fam || L.lid, rep: L.st.rep, happy: L.st.happy, trips: L.trips, dream: L.ending.dream, at: Date.now() });
    localStorage.setItem(ARCH_KEY, JSON.stringify(arch.slice(-200)));
    V = { view: 'end' };
    save();
    render();
    window.scrollTo(0, 0);
  }

  function heirLife() {
    const h = heirOf(L);
    const net = Math.max(0, netWorth(L));
    const share = roundTo(net * 0.4, 100);
    const region = REGIONS.find((r) => r.places.some((c) => c.name === L.city.name)) || REGIONS.find((r) => r.key === L.p.region);
    const city = region.places.find((c) => c.name === L.city.name) || region.places[0];
    const pool = TRAITS.map((x) => x.key).sort(() => Math.random() - 0.5);
    const traits = [L.p.traits[rint(0, 2)], ...pool.filter((k) => !L.p.traits.includes(k)).slice(0, 2)];
    if (h.wise && !traits.includes('stingy')) traits[2] = 'stingy';
    const habits = HABITS.filter((x) => !x.minAge || h.age >= x.minAge);
    const profile = {
      name: h.name, gender: h.gender, age: Math.min(75, Math.max(6, h.age)), born: genBorn(L) + L.age - h.age, look: { ...h.look, gender: h.gender, age: h.age },
      traits: [...new Set(traits)].slice(0, 3), habit: pick(habits).key,
      background: net > 800000 ? 'rich' : net > 150000 ? 'mid' : 'poor', region: region.key, city: city.name,
      pace: L.pace || 2, fam: L.fam || L.lid, dream: pick(DREAMS.filter((d) => d.key !== L.dream)).key,
    };
    while (profile.traits.length < 3) profile.traits.push(pool.find((k) => !profile.traits.includes(k)));
    const past = writePast(profile, city);
    past.cash += share;
    const parent = { name: L.p.name, gender: L.p.gender, ending: L.ending.key };
    const nl = startLife(profile, past);
    nl.lastLine = `${parent.gender === 'f' ? 'أمك' : 'أبوك'} ${parent.name} الله يرحم${parent.gender === 'f' ? 'ها' : 'ه'}، و${parent.gender === 'f' ? 'تركت' : 'ترك'} لك ${SAR(share)}.`;
    const pRole = parent.gender === 'f' ? 'mother' : 'father';
    const pp = nl.people.find((x) => x.role === pRole);
    if (pp) { pp.alive = false; pp.name = parent.name; }
    nl.gen = (L.gen || 1) + 1;
    nl.parent = { name: L.p.name, gender: L.p.gender };
    L = nl;
    sig('heir');
    open(nl);
  }

  // ---------- الأحداث ----------

  app.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-l]');
    if (!el || el.disabled || !L || !document.querySelector('.life')) return;
    const a = el.dataset.l;
    V.toast = null;
    if (a === 'home') { save(); return goHome(); }
    if (a === 'year') {
      L.yearSeed = false;
      if (L.phase) { const k = phaseStep(); L.phase.done++; advance(L, pickEvents, k, () => sig('year')); }
      else { if (capped()) return; advance(L, pickEvents, Math.max(1, Math.min(L.pace || 1, room())), () => sig('year')); }
      if (L.dead && L.journey) { L.dead = null; L.st.health = Math.max(L.st.health, 15); }
      if (L.dead) L.queue = L.queue.filter((q) => q.id === 'death');
      return nextInQueue();
    }
    if (a === 'choose') {
      const o = V.cur.opts[+el.dataset.i];
      let res = '';
      const snap = { L: JSON.stringify(L), cur: V.cur };
      const b4 = { cash: L.cash, happy: L.st.happy, rep: L.st.rep, health: L.st.health, stress: L.st.stress, seeds: L.seeds.length };
      try { res = o.go(L, V.cur.item.data) || ''; } catch (e) { console.error(e); res = 'صار شي ما توقعه أحد… والحياة كملت.'; }
      sig('choice', { ev: V.cur.item.id, t: o.t });
      V = { view: 'reveal', snap };
      V.reveal = res;
      V.react = reactTo(b4);
      save();
      render();
      return window.scrollTo(0, 0);
    }
    if (a === 'ff') {
      L.yearSeed = false;
      if (!L.phase && capped()) return;
      advance(L, pickEvents, L.phase ? phaseFF() : ffN(), () => sig('year'));
      if (L.dead && L.journey) { L.dead = null; L.st.health = Math.max(L.st.health, 15); }
      if (L.dead) L.queue = L.queue.filter((q) => q.id === 'death');
      return nextInQueue();
    }
    if (a === 'undo' && V.snap && !L.undoUsed && useUndo()) {
      const { cur } = V.snap;
      L = JSON.parse(V.snap.L);
      L.undoUsed = true;
      L.packs = ownedPacks();
      const opts = cur.def.opts(L, cur.item.data).filter((o) => !o.if || o.if(L));
      V = { view: 'event', cur: { ...cur, opts } };
      V.toast = '↩️ [رجعت|رجعتي] بالزمن… هالمرة [فكر|فكري] زين.';
      save();
      render();
      return window.scrollTo(0, 0);
    }
    if (a === 'next') return nextInQueue();
    if (a === 'sumdone') {
      if (L.dead) return end();
      if (L.phase && L.age >= L.phase.target) {
        V = { view: 'phaseEnd', pend: L.phase, lines: (L.phase.lines ||= phaseEndLines?.(L) || []) };
        save(); render(); return window.scrollTo(0, 0);
      }
      V = { view: 'life' };
      save();
      render();
      return window.scrollTo(0, 0);
    }
    if (a === 'act') {
      const id = el.dataset.id;
      if (id === 'travel' || id === 'invest') { V = { view: 'sheet', sheet: id }; return render(); }
      V.toast = doAction(L, id);
      sig('act', { id });
      const jp = [...(JABS[id] || []), ...(chance(0.3) ? ANYJAB : [])].filter(([k]) => L.narr[k]?.alive);
      const jab = jp.length && chance(0.28) ? pick(jp) : null;
      V.jab = jab || null;
      save();
      return render();
    }
    if (a === 'travel') { V = { view: 'life', toast: doAction(L, 'travel', +el.dataset.i) }; sig('act', { id: 'travel', arg: +el.dataset.i }); save(); return render(); }
    if (a === 'invest') { V = { view: 'life', toast: doAction(L, 'invest', [el.dataset.k, +el.dataset.a]) }; sig('act', { id: 'invest', arg: [el.dataset.k, +el.dataset.a] }); save(); return render(); }
    if (a === 'person') { V = { view: 'person', pid: el.dataset.id }; return render(); }
    if (a === 'more') { V.more = !V.more; return render(); }
    if (a === 'pback') { V = { view: 'life' }; return render(); }
    if (a === 'narr') { V = { view: 'person', narr: el.dataset.id }; return render(); }
    if (a === 'back') { V = { view: 'life' }; return render(); }
    if (a === 'pact') {
      const who = V.narr || V.pid;
      const k = el.dataset.k;
      const g = V.narr ? NARRATORS[V.narr].look.gender : person(L, V.pid).gender;
      const once = (tag) => { const f = `${tag}:${L.age}:${who}`; if (L.flags[f]) return false; L.flags[f] = 1; return true; };
      let msg = '';
      if (k === 'time') { L.tp--; relTo(L, who, 15); fx(L, { happy: 3, stress: -2 }); msg = pick(['{سولف|سولفت} معك ساعتين، وطلعت أسرار ما تعرفها.', 'شربتوا شاي وقهوة، و{نسى|نست} الجوال طول القعدة.', '{ضحك|ضحكت} على نكتة قديمة {كأنه أول مرة يسمعها|كأنها أول مرة تسمعها}.']); }
      if (k === 'gift') { L.cash -= 300; relTo(L, who, 10); L.gifts++; msg = pick(['{فتح|فتحت} الهدية و{قال|قالت}: «ليش كلفت على نفسك؟»… و{خذاها|خذتها} بسرعة.', 'الهدية عجبت{ه|ها} لدرجة إن{ه|ها} {صورها|صورتها} للقروب.']); }
      if (k === 'call') { if (!once('call')) msg = '[اتصلت|اتصلتي] هالسنة، المرة الثانية {بيحسب|بتحسب} فيه شي!'; else { relTo(L, who, 4); msg = '{رد|ردت} من أول رنة: «هلا والله! وينك؟»'; } }
      if (k === 'advice') { if (!once('adv')) msg = '{قال|قالت}: «نفس نصيحة المرة اللي فاتت… طبقتها؟»'; else { relTo(L, who, 3); fx(L, { stress: -2 }); msg = `{قال|قالت}: «${V.narr ? pick(TIPS[V.narr]) : pick(ADVICE)}»`; } }
      if (k === 'joke') { if (!once('joke')) msg = '{ابتسم|ابتسمت} مجاملة… النكتة نفسها مرتين ما تضبط.'; else if (chance(0.7)) { relTo(L, who, 5); fx(L, { happy: 3 }); msg = '{ضحك|ضحكت} لين {دمعت عيونه|دمعت عيونها}!'; } else { relTo(L, who, -2); msg = '{ما ضحك، وقال|ما ضحكت، وقالت}: «ثقيلة».'; } }
      if (k === 'help') { L.tp--; relTo(L, who, 12); fx(L, { rep: 2, stress: 2 }); msg = pick(['[ساعدت|ساعدتي]{ه|ها} في ترتيب المخزن، ولقيتوا أغراض من الثمانينات.', '[وديت|وديتي]{ه|ها} مشاويره، و{دعا|دعت} لك بكل إشارة.']); }
      V.ptoast = t(px(msg, g));
      sig('person', { k, who: V.narr || person(L, V.pid)?.role });
      save();
      return render();
    }
    if (a === 'newlife') { localStorage.removeItem(LIFE_KEY); return onNewLife(); }
    if (a === 'phasego') { const c = L.phase?.to; L.phase = null; save(); return onPhaseGo?.(c); }
    if (a === 'heir') return L.journey && onHeir ? onHeir(L) : heirLife();
    if (a === 'finale') {
      if (!L.finaleGems) { L.finaleGems = FINAL_GEMS; localStorage.setItem(GEMS_KEY, String(gems() + FINAL_GEMS)); localStorage.setItem('lkm.seasons.v1', String(+(localStorage.getItem('lkm.seasons.v1') || 0) + 1)); }
      V = { view: 'finale' };
      save();
      render();
      return window.scrollTo(0, 0);
    }
  });

  // نهاية رحلة الفصول: نحسب النهاية من حياتك كاملة
  function endJourney(life) {
    L = life; L.packs = ownedPacks();
    end();
  }
  const current = () => L;

  return { open, begin, endJourney, current, isOpen: () => !!document.querySelector('.life') };
}
