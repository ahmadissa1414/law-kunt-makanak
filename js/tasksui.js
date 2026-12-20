// شاشة المهام اليومية
import { NARRATORS } from './data.js';
import { avatar } from './avatar.js';
import { gx, ar, pick } from './text.js';
import { today, taskById, GEMS, BONUS, TIER_NAME, streakDay, doubled, msToReset } from './tasks.js';

const QUIPS = [
  ['maqult', 'المهام هذي بتعلمك شي… بس ما بقول لك وش هو. ما قلت لك؟'],
  ['qurshain', 'كل مهمة جواهر، والجواهر ما تنصرف على المطاعم. [فاهم|فاهمة]؟'],
  ['oloom', 'شفت مهامك اليوم قبلك… لا [تسألني|تسأليني] كيف.'],
  ['trend', 'خلص المهام و[صوّرها|صوّريها]! ولا لا… محد بيتفرج.'],
  ['areef', 'المهمة الصعبة؟ سهلة! [سو|سوي] اللي أقولك… ولا لا، [سو|سوي] العكس.'],
  ['law', 'لو كانت فيه مهام يومية أيامي… كان الحين أنا ملك الجواهر.'],
  ['jadda', 'كان زمان المهمة اليومية: حلب العنز وجلب الموية. [احمد|احمدي] ربك.'],
  ['wasfa', 'قبل المهام: [اشرب|اشربي] موية. هذي مهمة إضافية مني، بدون جواهر.'],
  ['maqult', 'اللي يخلص الثلاث كل يوم… يصير شي كبير. ما قلت لك؟'],
  ['qurshain', 'لا [تبدل|تبدلين] المهمة! التبديل يعني تهرب من الشغل… بس مسموح مرة.'],
  ['oloom', 'سمعت إن فيه أكثر من ٣ آلاف مهمة… يعني ما بتخلص لين أحفادك يكبرون.'],
  ['trend', 'المهمة السهلة لي، والصعبة لك. اتفقنا؟'],
  ['jadda', 'الصبح بدري يا [ولدي|بنتي]، المهام تتجدد الفجر مثل الديك.'],
  ['areef', 'عندي فكرة: [خلّ|خلّي] المهام تسوي نفسها… ما زبطت؟ طيب.'],
  ['law', 'لو [خلصت|خلصتي] أمس، كان الحين السلسلة أطول… بس يلا.'],
];

const hrs = (ms) => {
  const h = Math.floor(ms / 3600e3);
  const m = Math.floor((ms % 3600e3) / 60e3);
  return h ? `${ar(h)} ساعة و${ar(m)} دقيقة` : `${ar(m)} دقيقة`;
};

export function tasksScreen(gender, curAge) {
  const g = gender || 'm';
  const s = today(curAge);
  const day = streakDay(s);
  const x2 = doubled(s);
  const left = 7 - (day % 7);
  const [k, q] = pick(QUIPS);
  const nar = NARRATORS[k];
  const done = s.list.filter((x) => x.done).length;
  return gx(`
  <header class="top">
    <button class="btn icon" data-act="home" aria-label="رجوع">→</button>
    <b class="grow">🎯 مهام اليوم</b>
    <span class="badge">${ar(done)}/${ar(s.list.length)}</span>
  </header>
  <main class="body">
    <div class="card streak ${x2 ? 'x2' : ''}">
      <b>🔥 اليوم رقم ${ar(day)} ورا بعض</b>
      <small>${x2 ? 'اليوم السابع! كل الجواهر اليوم مضاعفة ×٢' : `باقي ${left === 1 ? 'يوم واحد' : `${ar(left)} أيام`} على يوم الجواهر المضاعفة`}</small>
      <small>المهام تتجدد بعد ${hrs(msToReset())} (الفجر، ٤ الصبح)</small>
    </div>
    <div class="tasks">
      ${s.list.map((x, i) => {
        const t = taskById(x.id);
        if (!t) return '';
        const pc = Math.min(100, Math.round((x.p / t.n) * 100));
        return `<div class="card task ${x.done ? 'done' : ''} t-${t.tier}">
          <div class="t-top"><span class="tier">${TIER_NAME[t.tier]}</span><span class="gem">💎 ${ar(GEMS[t.tier] * (x2 ? 2 : 1))}</span></div>
          <p>${x.done ? '✅ ' : ''}${t.text}</p>
          ${t.n > 1 ? `<div class="bar"><i style="width:${pc}%"></i></div><small>${ar(Math.min(x.p, t.n))} من ${ar(t.n)}${t.scope === 'life' ? '، في حياة وحدة' : t.scope === 'year' ? '، في نفس السنة' : ''}</small>` : ''}
          ${!x.done ? `<div class="t-acts"><button class="btn pill green t-go" data-act="tgo" data-i="${i}">🚀 [روح|روحي] للمهمة</button>${!s.swap ? `<button class="btn pill t-swap" data-act="tswap" data-i="${i}">🔄 [بدّل|بدّلي] <small>(مرة باليوم)</small></button>` : ''}</div>` : ''}
        </div>`;
      }).join('')}
    </div>
    <div class="card bonus ${s.bonus ? 'done' : ''}">${s.bonus ? '🎉 [خلصت|خلصتي] الثلاث و[أخذت|أخذتي]' : '🎁 [خلّص|خلّصي] الثلاث و[تاخذ|تاخذين]'} ${ar(BONUS * (x2 ? 2 : 1))} 💎 زيادة</div>
    <div class="quote"><div class="frame sm">${avatar(nar.look, 54)}</div><div><b>${nar.name}</b><p>«${q}»</p></div></div>
  </main>`, g);
}
