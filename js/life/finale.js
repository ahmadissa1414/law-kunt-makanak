// الحلقة الأخيرة: نهاية قصة العيلة. تجي بعد الجيل الثالث، أو لما تنقطع العيلة.
// حفل جوائز من الرواة، وبعده أسماء النهاية مثل الأفلام.
import { NARRATORS } from '../data.js';
import { avatar } from '../avatar.js';
import { px, ar, SAR, esc } from '../text.js';
import { ENDINGS } from './endings.js';
import { DREAMS } from './dreams.js';

export const FINAL_GEN = 3;
export const FINAL_GEMS = 100;

const by = (arr, f, dir = 1) => [...arr].sort((a, b) => dir * (f(b) - f(a)))[0];

// [الراوي، الجائزة، اختيار الفايز، كلمة الراوي]
const AWARDS = [
  ['qurshain', '💰 جائزة أبو قرشين للمحفظة الثقيلة', (A) => by(A, (x) => x.net), (x) => `${SAR(Math.round(x.net))}! أنا فخور… بس لا {يفكر|تفكر} {يصرفها|تصرفها} على حفلة.`],
  ['jadda', '🎂 جائزة أم كان زمان لطول العمر', (A) => by(A, (x) => x.age), (x) => `${ar(x.age)} سنة! كان زمان نقول «الله يطول عمرك»… و{هو صدّق|هي صدّقت}.`],
  ['trend', '🌟 جائزة أم ترند للشهرة', (A) => by(A, (x) => x.rep ?? 50), (x) => `سمعة ${ar(Math.round(x.rep ?? 50))} من ١٠٠. {كان|كانت} أشهر مني… وأنا ما أسامح.`],
  ['wasfa', '😄 جائزة أم وصفة للضحكة', (A) => by(A, (x) => x.happy ?? 50), (x) => `{أكثر واحد|أكثر وحدة} {ضحك|ضحكت} في العيلة. السر؟ أكيد وصفاتي.`],
  ['areef', '🧳 جائزة أبو عرّيف للمغامرة', (A) => by(A, (x) => x.trips ?? 0), (x) => `${ar(x.trips ?? 0)} سفرات! لو {سمع|سمعت} كلامي كانت صارت ٥٠… بس مقبولة.`],
  ['oloom', '👨‍👩‍👧 جائزة أم العلوم لأكبر عيلة', (A) => by(A, (x) => x.kids), (x) => `${ar(x.kids)} عيال! أعرف أسماءهم كلهم، وأعرف مين فيهم يأخذ آخر قطعة كيك.`],
  ['law', '🤦 جائزة أبو لو لـ«لو إنك…»', (A) => by(A, (x) => x.net, -1), (x) => `لو إن{ه|ها} {ادخر|ادخرت} شوي… بس يلا، الفلوس مو كل شي. تقريباً.`],
];

const CREDITS = [
  ['الإخراج', 'أبو عرّيف (بدون إذن من أحد)'],
  ['الإنتاج', 'جدك أبو قرشين (الميزانية: ٥٠ ريال وفنجال قهوة)'],
  ['الأخبار الحصرية', 'خالتك أم العلوم'],
  ['المؤثرات والفلاتر', 'بنت عمك أم ترند'],
  ['الاستشارات الطبية', 'عمتك أم وصفة (غير مرخصة)'],
  ['السيناريو', 'خالك أبو لو، اللي كان بيكتب أحسن «لو إنه…»'],
  ['الحكمة والقصص', 'جدتك أم كان زمان'],
  ['التوقعات', 'عمك أبو ما قلت لك (وكلها طلعت صح)'],
  ['الضيافة', 'دلة القهوة، اللي ما بردت ولا يوم'],
  ['المراجعة اللغوية', 'قروب العايلة، اللي صحح كل غلطة… بغلطتين'],
  ['شكر خاص', '[انت|انتي]، لأنك [عشت|عشتي] كل هذا'],
];

export function finaleView(L, arch) {
  const fam = L.fam || L.lid;
  let A = arch.filter((x) => x.fam === fam).sort((a, b) => (a.gen || 1) - (b.gen || 1));
  if (!A.length) A = arch.slice(-1);
  const first = A[0];
  const solo = A.length === 1;
  const tree = A.map((x) => {
    const e = ENDINGS.find((k) => k.key === x.ending);
    const d = x.dream && DREAMS.find((k) => k.key === x.dream.key);
    return `<div class="gen-row">
      <div class="frame sm">${avatar({ ...x.look, gender: x.gender, age: Math.min(x.age, 80) }, 50)}</div>
      <div><b>الجيل ${ar(x.gen || 1)}: ${esc(x.name)}</b><small>${x.gender === 'f' ? 'عاشت' : 'عاش'} ${ar(x.age)} سنة، ${e ? `${e.icon} ${px(e.name.replace(/\[([^\]|]*)\|([^\]]*)\]/g, '{$1|$2}'), x.gender)}` : ''}</small>
      ${d ? `<small>${d.icon} الحلم: ${x.dream.ok ? 'تحقق ✅' : `ما تحقق (${ar(Math.round((x.dream.p || 0) * 100))}٪)`}</small>` : ''}</div>
    </div>`;
  }).join('<div class="gen-arrow">⬇️</div>');
  const awards = AWARDS.map(([k, title, sel, line]) => {
    const w = sel(A);
    const n = NARRATORS[k];
    return `<div class="award">
      <div class="frame sm">${avatar(n.look, 48)}</div>
      <div><small>${title}</small><b>🏆 ${esc(w.name)}</b><p>${n.name}: «${px(line(w), w.gender)}»</p></div>
    </div>`;
  }).join('');
  return `<div class="finale">
    <div class="end-icon">🎬</div>
    <h2>الحلقة الأخيرة</h2>
    <p class="sub">قصة عيلة ${esc(first.name)}${solo ? '' : `، ${ar(A.length)} أجيال`}</p>
    <div class="card tree">${tree}</div>
    <h3 class="sec">🏆 حفل جوائز العيلة</h3>
    ${solo ? `<p class="hint">المرشح الوحيد هو ${esc(first.name)}… فالجوائز كلها ${first.gender === 'f' ? 'لها' : 'له'}. مبروك؟</p>` : ''}
    <div class="awards">${awards}</div>
    <div class="credits"><div class="roll">
      <b>لو كنت مكانك</b>
      ${CREDITS.map(([a, b]) => `<p><small>${a}</small><br>${b}</p>`).join('')}
      <b>النهاية</b>
    </div></div>
    <div class="quote"><div class="frame sm">${avatar(NARRATORS.maqult.look, 54)}</div><div><b>${NARRATORS.maqult.name}</b><p>«ما قلت لك إنها بتخلص؟»</p></div></div>
    ${L.finaleGems ? `<span class="badge">💎 +${ar(L.finaleGems)} جوهرة لختام القصة</span>` : ''}
    <button class="btn big green" data-l="newlife">🎬 قصة جديدة: عيلة جديدة</button>
    <button class="btn pill" data-l="home">الرئيسية</button>
  </div>`;
}
