// شاشة المتجر
import { NARRATORS } from './data.js';
import { avatar } from './avatar.js';
import { gx, ar, pick } from './text.js';
import { CATS, ITEMS, owns, gemsNow, undoTokens } from './store.js';

// تعليقات على الصرف: أبو قرشين ضد الصرف، وأم ترند معه، والباقين بالنص
const QUIPS = [
  ['qurshain', 'الجواهر هذي تعبت عليها! [فكّر|فكّري] مرتين… لا، ثلاث.'],
  ['qurshain', 'أيامنا كان الإكسسوار الوحيد: ساعة أبوي. وكانت واقفة.'],
  ['qurshain', 'تاج ورقي بأربعين جوهرة؟ أنا أسوي لك واحد من كرتون الحليب ببلاش.'],
  ['qurshain', 'اللي يصرف كل جواهره اليوم… بكرة يطالع المتجر من ورا الزجاج.'],
  ['qurshain', 'البشت حلو… بس لا [تلبسه|تلبسينه] وانت رايح البقالة. الناس تتكلم.'],
  ['trend', '[اشتر|اشتري]! [اشتر|اشتري]! الصرف حياة، والصورة تبي نظارة شمسية.'],
  ['trend', 'الطرحة الذهبية؟ ترند الموسم! لا [تفوتها|تفوتينها]… أنا ما أعرف وش الموسم بس.'],
  ['trend', 'كل شي هنا يطلع حلو في الصورة. حتى الدين.'],
  ['maqult', '[اشتريت|اشتريتي] حزمة الدوام؟ بتندم على الاجتماع الساعة ٤. ما قلت لك؟'],
  ['maqult', 'إعادة القرار ما تصلح كل شي… بس تصلح شي واحد. ما قلت لك؟'],
  ['oloom', 'سمعت إن المزرعة اللي في المتجر فيها نخلة تتكلم… أو يمكن أنا اللي أتكلم.'],
  ['oloom', 'يقولون في حزمة الجيران قطة تعرف كل أسرار الحارة. مثلي بالضبط.'],
  ['jadda', 'يا [ولدي|بنتي]، الجواهر مثل الملح: [حط|حطي] منها بالشوية.'],
  ['jadda', 'حزمة رمضان؟ والله إن كليجتي أحسن من حقتهم. بس يلا.'],
  ['areef', 'عندي خطة: [اشتر|اشتري] كل شي، بعدين [بيعه|بيعيه]… ما فيه بيع؟ طيب انسى.'],
  ['law', 'لو كان فيه متجر أيامي… كان اشتريت إعادة قرار ورجعت في قرار الشراء.'],
];

const priceTxt = (it, g) => {
  const have = gemsNow();
  return have >= it.price ? `[اشتر|اشتري] بـ ${ar(it.price)} 💎` : `تحتاج ${ar(it.price - have)} 💎 زيادة`;
};

export function storeScreen(S, gender) {
  const g = gender || 'm';
  const cat = S.scat || 'look';
  const list = ITEMS.filter((x) => x.cat === cat);
  const [k, q] = pick(QUIPS);
  const nar = NARRATORS[k];
  const msg = S.smsg;
  const card = (it) => {
    const have = it.stack ? 0 : owns(it.id);
    const can = gemsNow() >= it.price;
    const just = msg && msg.id === it.id;
    return `<div class="card sitem ${have ? 'own' : ''} ${just && msg.ok ? 'pop' : ''}">
      <i class="sic">${it.icon}</i>
      <div class="sbody"><b>${it.name}</b>${it.only ? `<span class="only">${it.only === 'm' ? 'للشخصيات الرجالية' : 'للشخصيات النسائية'}</span>` : ''}<p>${it.desc}</p>
        ${it.stack ? `<small>عندك ${ar(undoTokens())}</small>` : ''}
        ${just && !msg.ok ? `<small class="err">${msg.why}</small>` : ''}
        ${just && msg.ok ? `<small class="ok">${it.type === 'acc' || it.type === 'colors' ? 'صار لك! [غيّره|غيّريه] من شاشة الشكل.' : it.type === 'scenario' ? 'صار لك! [اختره|اختاريه] قبل «ابدأ الحياة».' : it.type === 'undo' ? '[استخدمه|استخدميه] بعد أي قرار ما عجبك.' : 'صار لك! بيطلع في حياتك الجاية.'}</small>` : ''}
      </div>
      ${have ? '<span class="sown">✅ عندك</span>' : `<button class="btn pill ${can ? 'green' : ''}" data-act="sbuy" data-v="${it.id}" ${can ? '' : 'disabled'}>${priceTxt(it, g)}</button>`}
    </div>`;
  };
  return gx(`
  <header class="top">
    <button class="btn icon" data-act="sback" aria-label="رجوع">→</button>
    <b class="grow">🛍️ المتجر</b>
    <span class="badge">💎 ${ar(gemsNow())}</span>
  </header>
  <main class="body">
    <div class="pills wrap scats">${CATS.map(([c, n]) => `<button class="${c === cat ? 'on' : ''}" data-act="scat" data-v="${c}">${n}</button>`).join('')}</div>
    <div class="sitems">${list.map(card).join('')}</div>
    <div class="quote"><div class="frame sm">${avatar(nar.look, 54)}</div><div><b>${nar.name}</b><p>«${q}»</p></div></div>
    <p class="hint">الجواهر تجيك من المهام اليومية، ونهايات الحياة، وتحقيق الحلم، والحلقة الأخيرة. المتجر يبيع متعة وتنويع… ما يبيع الفوز.</p>
  </main>`, g);
}
