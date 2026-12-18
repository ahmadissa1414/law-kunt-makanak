// النهايات: تتحدد من مجموع الحياة. الأولى اللي تنطبق هي اللي تطلع.
import { netWorth, debtTotal, kids, alive } from './engine.js';

const relAvg = (L) => {
  const r = alive(L).filter((x) => x.role !== 'friend');
  return r.length ? r.reduce((a, x) => a + x.rel, 0) / r.length : 30;
};

export const ENDINGS = [
  { key: 'centenarian', secret: true, icon: '🎂', name: '[المعمّر اللي شاف|المعمّرة اللي شافت] كل شي', desc: '[عشت|عشتي] لين صار عمرك رقم يتصور مع الكيكة. [شفت|شفتي] أجيال تجي وتروح، و[حفظت|حفظتي] أسماء الكل… تقريباً.', if: (L) => L.age >= 92 },
  { key: 'treasure', secret: true, icon: '🪙', name: 'الكنز اللي تحت البلاطة', desc: '[جمعت|جمعتي] ثروة وما [صرفت|صرفتي] منها ريال على نفسك. الورثة لقوا الفلوس في أماكن ما يتخيلها أحد، منها علبة الشاي.', if: (L) => L.p.traits.includes('stingy') && netWorth(L) > 3000000 },
  { key: 'kind', icon: '💛', name: '[الطيب اللي محد نساه|الطيبة اللي محد نساها]', desc: 'الخير اللي [زرعته|زرعتيه] رجع لك من أماكن ما [توقعتها|توقعتيها]. في عزاك، نص الحضور كانوا ناس [ساعدتهم وانت ما تتذكر|ساعدتيهم وانتي ما تتذكرين].', if: (L) => L.goodSeeds >= 4 },
  { key: 'millionaire_alone', icon: '💰', name: '[المليونير|المليونيرة] الوحيد[|ة]', desc: 'الحساب البنكي مليان، والمجلس فاضي. الفلوس جات، بس الناس راحت.', if: (L) => netWorth(L) > 2000000 && relAvg(L) < 45 },
  { key: 'tycoon', icon: '🏪', name: '[التاجر اللي ما ينام|التاجرة اللي ما تنام]', desc: 'مشروعك كبر وكبرت معه الهموم. [كنت آخر واحد يطفي النور، وأول واحد يرد|كنتي آخر وحدة تطفي النور، وأول وحدة ترد] على الإيميل.', if: (L) => L.bizYears >= 10 && netWorth(L) > 800000 },
  { key: 'famous_debt', icon: '📸', name: '[المشهور المديون|المشهورة المديونة]', desc: 'الكل يعرفك، والبنك يعرفك أكثر. سمعتك تلمع، وكشف حسابك أحمر.', if: (L) => L.st.rep >= 68 && debtTotal(L) > 150000 },
  { key: 'rough', icon: '🌧️', name: 'حياة على الحافة', desc: 'الحياة كانت قاسية عليك، والديون والهموم ما رحمت. بس [وقفت|وقفتي] كل مرة، وهذا بحد ذاته إنجاز.', if: (L) => L.st.happy < 35 || netWorth(L) < 0 },
  { key: 'family', icon: '👨‍👩‍👧‍👦', name: '[أبو العيلة المبسوط|أم العيلة المبسوطة]', desc: 'بيتك كان دايم مليان ضحك وأصوات وأحذية عند الباب. الفلوس جات وراحت، بس الغنى الحقيقي كان حول سفرتك.', if: (L) => kids(L).length >= 3 && L.st.happy >= 65 && relAvg(L) >= 60 },
  { key: 'late_bloomer', icon: '🌱', name: 'اللي كل شيء جاه متأخر', desc: 'أغلب نجاحاتك جت بعد الخمسين. الطريق كان طويل، بس الوصول كان أحلى.', if: (L) => L.wealth50 != null && netWorth(L) > Math.max(400000, L.wealth50 * 3) },
  { key: 'rich', icon: '🏦', name: 'الحياة المرتاحة', desc: '[ادخرت|ادخرتي] و[استثمرت|استثمرتي] بعقل، و[عشت|عشتي] آخر أيامك بدون ما [تحسب|تحسبين] سعر الطماطم.', if: (L) => netWorth(L) > 3000000 },
  { key: 'adventurer', icon: '🧳', name: '[المغامر اللي شاف|المغامرة اللي شافت] الدنيا', desc: 'جوازك مليان أختام، وذكرياتك مليانة قصص. الاستقرار؟ ما كان من أولوياتك.', if: (L) => L.trips >= 6 },
  { key: 'loved', icon: '🤝', name: '[حبيب|حبيبة] الكل', desc: 'ما فيه أحد في العايلة إلا وله معك ذكرى حلوة. المجلس كان دايم يناديك.', if: (L) => relAvg(L) >= 70 && L.st.rep >= 55 },
  { key: 'simple', icon: '🏡', name: 'حياة بسيطة وحلوة', desc: 'ما كانت حياة أفلام، بس كانت حياتك [انت|انتي]: شاي العصر، وجمعة الأهل، وراتب آخر الشهر.', if: () => true },
];

export function endingOf(L) {
  return ENDINGS.find((e) => e.if(L));
}

export function lifeSummary(L) {
  const best = [...L.log].sort((a, b) => b.score - a.score)[0];
  const worst = [...L.log].sort((a, b) => a.score - b.score)[0];
  return {
    best: best && best.score > 0 ? best : null,
    worst: worst && worst.score < 0 ? worst : null,
    net: netWorth(L),
    kids: kids(L).length,
    age: L.age,
  };
}

// الجواهر: تنكسب من نهاية كل حياة، ونهاية جديدة تعطي أكثر
export function gemsFor(L, isNew) {
  return 10 + Math.floor(L.age / 10) * 2 + (isNew ? 25 : 0) + Math.min(10, L.goodSeeds * 2);
}
