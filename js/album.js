// ألبوم النهايات وأرشيف حيواتي
import { NARRATORS } from './data.js';
import { avatar } from './avatar.js';
import { gx, px, ar, esc, SAR } from './text.js';
import { ENDINGS } from './life/endings.js';
import { album, archive } from './life/ui.js';

// تعليق الرواة على كل نهاية في الألبوم ({ذ|ث} حسب جنس أول شخصية وصلت لها)
const SAY = {
  millionaire_alone: ['qurshain', 'مليون؟ ما شاء الله… بس لو تقسمه على عدد اللي يزورونك، يطلع كثير.'],
  rich: ['qurshain', 'هذي النهاية اللي أحلم فيها كل ليلة.'],
  rough: ['jadda', 'الحياة الصعبة تطلع رجال ونسوان من ذهب.'],
  family: ['jadda', 'البيت المزحوم بالعيال أغنى بيت.'],
  kind: ['maqult', 'الخير ما يضيع… ما قلت لك؟'],
  famous_debt: ['oloom', 'الكل {يعرفه|يعرفها}، والبنك {يعرفه|يعرفها} أكثر. أعرف القصة كاملة.'],
  h_night: ['wasfa', 'قلت لكم النوم بدري! محد يسمعني.'],
  h_phone: ['trend', 'حتى أنا قلت له {ينزّل|تنزّل} الجوال… ما سمع{|ت}.'],
  h_cart: ['qurshain', 'لا تفتح هالصفحة قدامي، ضغطي يرتفع.'],
  gamer: ['law', 'لو أني لعبت كذا أيامي… كان الحين أنا البطل.'],
  couch: ['jadda', 'كان زمان ما فيه كنب، نقعد على الأرض وما نشتكي.'],
  debtfree: ['qurshain', 'هذا {ولدي|بنتي}! ولا ريال دين!'],
  installments: ['maqult', 'القسط الأول يجيب الثاني… ما قلت لك؟'],
  gen90: ['jadda', 'جيل التسعينات… الله يكثّر منهم.'],
  gen80: ['trend', 'صباح الخير بصورة ورد… للحين توصلني في المنام.'],
  gen00: ['qurshain', 'جيل الألفين نجح؟ طيب… أعترف، أنا غلطان هالمرة.'],
  view47: ['trend', '٤٧ مشاهدة… منها ١٢ أنا. لا تقولون لأحد.'],
  perfect: ['oloom', 'دوّرت {له|لها} على غلطة ٥٠ سنة… والله ما لقيت.'],
  candle: ['wasfa', 'الصحة أول، والباقي يجي. الله يحفظكم.'],
};
const GENERIC = [
  ['maqult', 'كل نهاية لها بداية… وكل بداية لها نهاية. ما قلت لك؟'],
  ['oloom', 'هذي النهاية أعرف ناس وصلوا لها… بس ما بقول مين.'],
  ['law', 'لو كنت مكان{ه|ها}… كان وصلت لنفس الشي، بس أسرع.'],
  ['areef', 'نهاية حلوة! بس لو {استشارني|استشارتني} كان صارت أحلى.'],
  ['jadda', 'الله يذكر أيام{ه|ها} بالخير، كانت حلوة.'],
];
const hash = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

export function albumScreen(S) {
  const tab = S.atab || 'end';
  return `
  <header class="top">
    <button class="btn icon" data-act="home" aria-label="رجوع">→</button>
    <div class="seg tabs">
      <button class="${tab === 'end' ? 'on' : ''}" data-act="atab" data-v="end">📖 النهايات</button>
      <button class="${tab === 'arch' ? 'on' : ''}" data-act="atab" data-v="arch">🗂️ حيواتي</button>
    </div>
  </header>
  <main class="body">${tab === 'end' ? endingsTab(S) : archiveTab()}</main>`;
}

function endingsTab(S) {
  const alb = album();
  const arch = archive();
  const got = ENDINGS.filter((e) => alb[e.key]).length;
  const firstOf = (k) => arch.find((x) => x.ending === k);
  const lastG = arch[arch.length - 1]?.gender || 'm';
  const sel = S.asel && ENDINGS.find((e) => e.key === S.asel);
  return `
  <div class="card progress">
    <b>النهايات المجموعة: ${ar(got)} من ${ar(ENDINGS.length)}</b>
    <div class="bar"><i style="width:${Math.round((got / ENDINGS.length) * 100)}%"></i></div>
    <small>${gx(got === 0 ? 'الألبوم فاضي… [عِش|عيشي] أول حياة و[ارجع|ارجعي].' : got < 10 ? 'بداية حلوة، والطريق طويل.' : got < 30 ? '[صرت تعرف|صرتي تعرفين] الحياة زين… بس فيه أسرار باقية.' : 'أسطورة! باقي القليل.', lastG)}</small>
  </div>
  ${sel ? detail(sel, alb, firstOf(sel.key), lastG) : ''}
  <div class="agrid">
    ${[...ENDINGS.filter((e) => !e.secret), ...ENDINGS.filter((e) => e.secret)].map((e) => {
      const n = alb[e.key];
      const g = firstOf(e.key)?.gender || lastG;
      if (n) return `<button class="acard on ${S.asel === e.key ? 'sel' : ''}" data-act="acard" data-v="${e.key}"><i>${e.icon}</i><b>${gx(e.name, g)}</b><small>×${ar(n)}</small></button>`;
      if (e.secret) return `<button class="acard lock secret" data-act="acard" data-v="${e.key}"><i>❔</i><b>؟؟؟</b><small>سرية</small></button>`;
      return `<button class="acard lock ${S.asel === e.key ? 'sel' : ''}" data-act="acard" data-v="${e.key}"><i>🔒</i><b>؟</b><small>${gx(e.hint || '', g)}</small></button>`;
    }).join('')}
  </div>`;
}

function detail(e, alb, first, g0) {
  if (!alb[e.key]) {
    return `<div class="card adetail lock"><i>${e.secret ? '❔' : '🔒'}</i><b>${e.secret ? 'نهاية سرية' : gx('ما [وصلت|وصلتي] لها للحين', g0)}</b><p>${e.secret ? gx('شروطها مخفية… [عِش|عيشي] حياة غير متوقعة، يمكن [تلقاها|تلقينها].', g0) : `تلميح: ${gx(e.hint || '', g0)}`}</p></div>`;
  }
  const g = first?.gender || g0;
  const [k, s] = SAY[e.key] || GENERIC[hash(e.key) % GENERIC.length];
  const nar = NARRATORS[k];
  return `<div class="card adetail">
    <i>${e.icon}</i><b>${gx(e.name, g)}</b>
    <p>${gx(e.desc, g)}</p>
    <small>انوصل لها ${alb[e.key] === 1 ? 'مرة وحدة' : `${ar(alb[e.key])} مرات`}${first ? `، وأول ${first.gender === 'f' ? 'وحدة' : 'واحد'}: ${esc(first.name)} بعمر ${ar(first.age)}` : ''}</small>
    <div class="quote"><div class="frame sm">${avatar(nar.look, 48)}</div><div><b>${nar.name}</b><p>«${px(s, g)}»</p></div></div>
  </div>`;
}

function archiveTab() {
  const arch = archive().slice().reverse();
  if (!arch.length) return '<div class="card empty">ما عندك حيوات للحين. أول حياة تخلصها تنحفظ هنا، مع نهايتها وعيالها.</div>';
  return `<p class="hint">كل حياة لعبتوها، من الأحدث للأقدم. ولما تكمّل بأحد العيال، يطلع اسم أبوه أو أمه تحت اسمه.</p>
  <div class="arch">${arch.map((x) => {
    const e = ENDINGS.find((k) => k.key === x.ending);
    const g = x.gender;
    return `<div class="card life-row">
      <div class="frame">${avatar({ ...x.look, gender: g, age: Math.min(x.age, 80) }, 56)}</div>
      <div class="lr-main">
        <b>${esc(x.name)}</b>
        <small>مواليد ${ar(x.born).replace(/٬/g, '')}، ${g === 'f' ? 'عاشت' : 'عاش'} ${ar(x.age)} سنة في ${esc(x.city)}</small>
        ${x.parent ? `<small>👪 ${g === 'f' ? 'بنت' : 'ولد'} ${esc(x.parent.name)}، الجيل ${ar(x.gen)}</small>` : ''}
        <small>💰 ${SAR(x.net)}، 👨‍👩‍👧 ${ar(x.kids)} عيال</small>
      </div>
      <div class="lr-end"><i>${e?.icon || '🏁'}</i><small>${e ? gx(e.name, g) : ''}</small></div>
    </div>`;
  }).join('')}</div>`;
}
