// حلم الحياة: يختاره اللاعب قبل ما يبدأ، ويعرف في النهاية إذا حققه
import { netWorth, kids, alive, acts } from './engine.js';

const relAvg = (L) => { const r = alive(L).filter((x) => x.role !== 'friend'); return r.length ? r.reduce((a, x) => a + x.rel, 0) / r.length : 30; };
const c = (v) => Math.max(0, Math.min(1, v));

export const DREAMS = [
  { key: 'rich', icon: '💰', name: '[أصير مليونير|أصير مليونيرة]', goal: 'ثروة مليون ريال', prog: (L) => c(netWorth(L) / 1000000) },
  { key: 'family', icon: '👨‍👩‍👧‍👦', name: 'عيلة كبيرة ومبسوطة', goal: '٣ عيال، وعلاقتك بأهلك فوق ٦٠', prog: (L) => (c(kids(L).length / 3) + c(relAvg(L) / 60)) / 2 },
  { key: 'world', icon: '🧳', name: 'أشوف الدنيا', goal: '٦ سفرات', prog: (L) => c(L.trips / 6) },
  { key: 'fame', icon: '🌟', name: 'الكل يعرفني', goal: 'سمعة فوق ٩٠', prog: (L) => c(L.st.rep / 90) },
  { key: 'calm', icon: '🍵', name: 'راحة البال', goal: 'سعادة فوق ٧٨ وضغط تحت ٣٠', prog: (L) => (c(L.st.happy / 78) + c((100 - L.st.stress) / 70)) / 2 },
  { key: 'kind', icon: '💛', name: 'أترك أثر طيب', goal: 'خير يرجع لك ٣ مرات (أو تطوع كثير)', prog: (L) => c(((L.goodSeeds || 0) + acts(L, 'volunteer') / 5) / 3) },
  { key: 'smart', icon: '📚', name: '[أصير أذكى واحد|أصير أذكى وحدة] في العيلة', goal: '١٠ كتب و٣ دورات', prog: (L) => (c((L.flags.books || 0) / 10) + c((L.flags.courses || 0) / 3)) / 2 },
];

export const dreamOf = (L) => DREAMS.find((d) => d.key === L.dream) || null;
export const dreamProg = (L) => { const d = dreamOf(L); try { return d ? d.prog(L) : 0; } catch { return 0; } };

// طقطقة الرواة على الحلم
export function dreamJabs(L) {
  const d = dreamOf(L);
  if (!d) return [];
  const p = dreamProg(L);
  if (p >= 1) return [['maqult', `حلمك «${d.name}» تحقق! ما قلت لك إنك [تقدر|تقدرين]؟`], ['jadda', 'الحلم اللي [حلمته|حلمتيه] صار حقيقة… الله يبارك لك.'], ['trend', 'حققت حلمك؟ هذا يبي له بوست مثبت.']];
  if (L.age >= 40 && p < 0.35) return [['law', `لو إنك [اشتغلت|اشتغلتي] على حلمك «${d.name}» من بدري… بس للحين فيه وقت، يمكن.`], ['oloom', `الحلم «${d.name}»؟ الناس صارت تسأل: وينه؟`], ['qurshain', 'الأحلام ببلاش، بس تحقيقها يبي شغل.'], ['maqult', 'الحلم ما يجي لحاله… ما قلت لك؟']];
  if (p >= 0.7) return [['areef', 'قربت من حلمك! [كمّل|كمّلي]، أنا معك… من بعيد.'], ['trend', 'باقي شوي على الحلم! أنا جاهزة أصوّر لحظة الوصول.']];
  return [];
}
