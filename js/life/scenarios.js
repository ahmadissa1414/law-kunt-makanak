// البدايات الخاصة من المتجر: تتطبق على الحياة بعد ما تبدأ مباشرة.
import { REGIONS } from '../data.js';
import { fx, plant, addDebt, spouse, NAMES } from './engine.js';
import { newKid, newSpouse } from './events.js';
import { pick, rint } from '../text.js';

const APPLY = {
  sc_farm(L) {
    L.flags.farm = true;
    plant(L, 'farm_dates', [1, 2], 1, 'المزرعة');
    fx(L, { happy: 6 });
    return 'عمك البعيد الله يرحمه ترك لك مزرعة فيها ٤٠ نخلة… وما أحد يعرف ليه اختارك [انت|انتي].';
  },
  sc_scholar(L) {
    Object.assign(L.work, { kind: 'job', edu: 'degree', title: L.work.kind === 'job' && L.work.title ? L.work.title : (L.p.gender === 'f' ? 'مهندسة' : 'مهندس'), salary: Math.max(L.work.salary || 0, rint(11, 15) * 1000), years: 0, perf: 65 });
    fx(L, { rep: 10, happy: 5 });
    return '[رجعت|رجعتي] من الابتعاث بشهادة ووظيفة، ونص كلامك صار إنجليزي. «يعني… you know».';
  },
  sc_broke(L) {
    addDebt(L, 'دين الوالد', 150000);
    L.cash = 2000;
    fx(L, { stress: 10, rep: 5 });
    return 'الكل يقول «[ولد|بنت] فلان التاجر!»… وما يدرون إن الحساب فيه ٢٠٠٠ ريال ودين ١٥٠ ألف.';
  },
  sc_viral(L) {
    L.st.rep = Math.max(L.st.rep, 85);
    L.flags.viral = true;
    fx(L, { happy: 6, stress: 6 });
    return 'مقطع ١٥ ثانية لك [وانت تعطس|وانتي تعطسين] وصل ٣ مليون مشاهدة. الحين الكل يعرفك… حتى البقال.';
  },
  sc_twins(L) {
    if (!spouse(L)) newSpouse(L);
    for (const g of [pick(['m', 'f']), pick(['m', 'f'])]) newKid(L, g, pick(NAMES[g])).age = 1;
    fx(L, { happy: 10, stress: 12, health: -3 });
    return 'توأم! عمرهم سنة، ويبكون بالتناوب كأنهم متفقين. النوم صار ذكرى جميلة.';
  },
  sc_newcity(L) {
    const all = REGIONS.flatMap((r) => r.places.map((c) => ({ ...c, region: r.name }))).filter((c) => c.name !== L.city.name);
    const c = pick(all);
    L.city = { name: c.name, region: c.region, cost: c.cost, jobs: c.jobs };
    fx(L, { rep: -10, stress: 6, happy: 3 });
    for (const p of L.people) if (p.role === 'friend') p.rel = Math.max(20, p.rel - 15);
    return `[انتقلت|انتقلتي] لـ${c.name}، وما أحد هنا يعرفك. لا سوالف قديمة… ولا أحد يسلفك.`;
  },
};

export function applyScenario(L, id) {
  if (!id || !APPLY[id]) return;
  L.scenario = id;
  L.lastLine = APPLY[id](L);
}
