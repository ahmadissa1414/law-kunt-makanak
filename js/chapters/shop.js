// فصل الثانوي (للبنات): «مشروعي الصغير».
// متجر صغير من البيت: رسايل الزبائن، الطلبات، المساومة، والتقييم… وفي الآخر نشوف الربح.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { ar, pick } from '../text.js';
import { perksHS, perkHtmlHS, saveHS } from './hs.js';

const DUR = 90;
const PRODUCTS = [
  { k: 'candle', icon: '🕯️', name: 'شموع معطرة', cost: 8, make: 4 },
  { k: 'cake', icon: '🧁', name: 'كب كيك', cost: 5, make: 3 },
  { k: 'beads', icon: '📿', name: 'إكسسوارات خرز', cost: 6, make: 3.5 },
];
const PRICES = [
  { k: 'low', name: 'رخيص', mul: 1.6, demand: 1.35, haggle: 0.15 },
  { k: 'mid', name: 'متوسط', mul: 2.5, demand: 1, haggle: 0.3 },
  { k: 'high', name: 'غالي', mul: 3.6, demand: 0.7, haggle: 0.55 },
];
const NAMES = ['أم فهد', 'ريما', 'هيفاء', 'لطيفة', 'دانة', 'شهد', 'نوف', 'العنود', 'جود', 'منيرة', 'رهف', 'غلا'];
const MODS = [
  { key: 'mom', icon: '👩', name: 'أمك تساعد', desc: 'الصنع أسرع… بس تعلق على كل شي 😅' },
  { key: 'late', icon: '🚚', name: 'المورد متأخر', desc: 'أول ١٥ ثانية ما فيه مواد!' },
  { key: 'eid', icon: '🎉', name: 'موسم العيد', desc: 'الطلبات كثيرة!' },
  { key: 'battery', icon: '🔋', name: 'الجوال ٥٪', desc: 'الرسايل لازم تنرد أسرع.' },
];
const TRAITS = [
  ['bizgirl', '💼', 'سيدة أعمال', (s) => s.profit >= 120 && s.rating >= 4.3],
  ['politeseller', '🌸', 'أسلوبها حلو', (s) => s.rude === 0 && s.replied >= 6],
  ['overpromise', '🫢', 'توعد وما توفي', (s) => s.promises >= 2],
  ['haggler2', '🤝', 'تعرف تفاوض', (s) => s.fairDeal >= 2],
  ['workaholic', '⚙️', 'ما توقف', (s) => s.made >= 14],
];

export function startShop(root, opts) {
  const P = perksHS();
  const T = (s) => String(s).replace(/\[([^\]|]*)\|([^\]]*)\]/g, '$2');
  const mom = avatar({ ...defaultLook('f', 42), skin: opts.look?.skin ?? 1, scarf: 0 }, 50);
  root.innerHTML = `<div class="mg shop">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>⏱️ <b id="sh-t">٠</b></span><span>💰 <b id="sh-m">٠</b></span><span>⭐ <b id="sh-r">٤٫٠</b></span><span class="mg-mod" id="mg-mod"></span></div>
    <div class="sh-body">
      <div class="sh-sec"><b>💬 الرسايل</b><div class="sh-dms" id="sh-dms"></div></div>
      <div class="sh-sec"><b>📦 الطلبات</b><div class="sh-orders" id="sh-orders"></div></div>
    </div>
    <p class="sd-say" id="sh-say"></p>
    <div class="sh-work" id="sh-work"></div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__shop = () => S;
  let S, uid = 0;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const say = (t) => { const e = $('#sh-say'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };

  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = { state: 'intro', mod, t: DUR, money: 0, rating: 4, ratings: [], stock: 0, slots: [null, null], dms: [], orders: [], dmT: 1.5, prod: null, price: null,
      sold: 0, late: 0, rude: 0, replied: 0, ignored: 0, promises: 0, fairDeal: 0, made: 0, spike: 0, refused: 0 };
    $('#mg-mod').textContent = mod ? `${mod.icon} ${mod.name}` : '';
    $('#sh-dms').innerHTML = ''; $('#sh-orders').innerHTML = ''; $('#sh-work').innerHTML = '';
    const uses = { social: 'الزبونات يرجعون لك', organized: 'تصنعين أسرع', calm: 'ما تعصبين على الزبونات', honest: 'تقييمك يبدأ أعلى', brain: 'تحسبين الربح', creative: 'منتجك يلفت النظر', procrast: 'تبدين متأخرة', nervy: 'الرسايل توترك', shady: 'الناس يشكّون' };
    card(`<h2>🛍️ مشروعي الصغير</h2>
      <p>الصيف جا، و[قررت|قررتي] [تفتح|تفتحين] متجر صغير من البيت! أول شي [اختار|اختاري] منتجك وسعرك:</p>
      <div class="sh-pick">${PRODUCTS.map((p) => `<button class="fn-ch" data-prod="${p.k}"><i>${p.icon}</i><b>${p.name}</b><small>التكلفة ${ar(p.cost)} ريال</small></button>`).join('')}</div>
      <div class="sh-pick">${PRICES.map((p) => `<button class="fn-ch" data-price="${p.k}"><b>${p.name}</b><small>${p.k === 'low' ? 'طلبات كثير، ربح قليل' : p.k === 'mid' ? 'وسط' : 'ربح كثير… ومساومة أكثر'}</small></button>`).join('')}</div>
      ${perkHtmlHS(P, uses)}
      ${mod ? `<p class="gl-mod">${mod.icon} <b>${mod.name}</b>: ${mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go" disabled id="sh-go">📲 افتحي المتجر</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
    if (P.has('honest')) S.rating = 4.3;
  }
  const unit = () => Math.round(S.prod.cost * S.price.mul);
  function rate(v) { S.ratings.push(v); const all = [S.rating, ...S.ratings.slice(-8)]; S.rating = Math.max(1, Math.min(5, all.reduce((a, b) => a + b, 0) / all.length)); }
  // ---------- الرسايل ----------
  function newDM() {
    const who = pick(NAMES);
    const r = Math.random();
    let dm;
    if (S.spike > 0 || r < 0.42) {
      const q = 1 + Math.floor(Math.random() * (S.mod?.key === 'eid' ? 3 : 2));
      dm = { type: 'order', who, q, text: `«أبي ${ar(q)} من ${S.prod.name} ${S.prod.icon}، متى توصل؟»`, a: [['✅ أقبل الطلب', 'accept'], ['🙏 أعتذر، مشغولة', 'refuse']] };
    } else if (r < 0.42 + S.price.haggle * 0.5) {
      dm = { type: 'haggle', who, text: pick(['«غالي مرة! تسوين لي خصم ٥٠٪؟ 🥺»', '«بنت خالتي تبيع أرخص منك…»', '«خصم ولا أروح لغيرك؟»']), a: [['🙂 أقدر أعطيك ١٠٪', 'fair'], ['🤝 تم، ٥٠٪', 'cave'], ['😤 لا تشترين', 'rude']] };
    } else if (r < 0.8) {
      dm = { type: 'ask', who, text: pick(['«كم يوم التوصيل؟»', '«فيه ألوان ثانية؟»', '«تقدرين تكتبين اسمي عليه؟»', '«المنتج صناعة بيت؟»']), a: [['💬 أرد بصراحة', 'honest'], ['✨ «أي شي تبينه، خلال ساعة!»', 'promise'], ['👀 أتجاهل', 'ignore']] };
    } else if (!S.adDone && S.t < DUR - 20) {
      S.adDone = true;
      dm = { type: 'ad', who: 'مشهورة سناب 🌟', text: '«أسوي لك إعلان؟ بس أبي ٢ قطعة ببلاش 😉»', a: [['🌟 تم!', 'ad'], ['🙅 لا شكراً', 'noad']] };
    } else {
      dm = { type: 'ask', who, text: '«وش أحلى شي عندك؟»', a: [['💬 أنصحها بصدق', 'honest'], ['✨ «كله! وخلال ساعة!»', 'promise'], ['👀 أتجاهل', 'ignore']] };
    }
    dm.id = ++uid; dm.t = (S.mod?.key === 'battery' ? 9 : 13) + (P.has('calm') ? 2 : 0); dm.max = dm.t;
    S.dms.push(dm);
    if (S.dms.length > 3) { S.dms.shift(); S.ignored++; rate(3); }
    drawDMs();
  }
  function drawDMs() {
    $('#sh-dms').innerHTML = S.dms.length ? S.dms.map((d) => `<div class="sh-dm"><div><b>${d.who}</b><p>${d.text}</p><div class="qz-timer"><i style="width:${d.t / d.max * 100}%"></i></div></div><div class="sh-a">${d.a.map(([l, v]) => `<button class="btn pill" data-dm="${d.id}" data-a="${v}">${l}</button>`).join('')}</div></div>`).join('') : '<small class="mk-small">ما فيه رسايل… 📭</small>';
  }
  function answer(id, a) {
    const d = S.dms.find((x) => x.id === id); if (!d || S.state !== 'play') return;
    S.dms = S.dms.filter((x) => x !== d);
    S.replied++;
    if (a === 'accept') { S.orders.push({ id: ++uid, who: d.who, q: d.q, t: 38, max: 38, promised: false }); say(`📦 طلب جديد من ${d.who}!`); }
    if (a === 'refuse') { S.refused++; rate(4); say(`🙏 ${d.who}: «ولا يهمك، مرة ثانية»`); }
    if (a === 'fair') { S.fairDeal++; S.orders.push({ id: ++uid, who: d.who, q: 1, t: 32, max: 32, mul: 0.9 }); rate(4.6); say(`🤝 ${d.who}: «تم! أبي قطعة»`); }
    if (a === 'cave') { S.orders.push({ id: ++uid, who: d.who, q: 1, t: 32, max: 32, mul: 0.5 }); rate(4.8); say('😬 بعتيها بنص السعر… ربحك راح'); }
    if (a === 'sorry') { rate(4); if (S.stock > 0) S.stock--; say('🙏 اعتذرتي وأعطيتيها هدية… سامحتك 💕'); }
    if (a === 'rude') { S.rude++; rate(1.5); say(`😡 ${d.who} كتبت تقييم: «أسلوب سيء!» ⭐`); }
    if (a === 'honest') { rate(4.7); say(pick(['💬 «شكراً على الصراحة! 💕»', '💬 «حلو، بطلب قريب»'])); if (Math.random() < 0.45) S.dmT = Math.min(S.dmT, 0.6); }
    if (a === 'promise') { S.promises++; rate(4.9); say('✨ فرحت… بس وعدتيها بشي صعب 😬'); S.complaint = (S.complaint || 0) + 1; }
    if (a === 'ignore') { S.ignored++; rate(2.5); }
    if (a === 'ad') { if (S.stock >= 2) S.stock -= 2; S.spike = 14; say('🌟 الإعلان نزل! الرسايل بتنهال 📈'); }
    if (a === 'noad') say('🙅 تمام، نكمل على رواق');
    drawAll();
  }
  // ---------- الصنع والتوصيل ----------
  function makeTime() { return S.prod.make * (S.mod?.key === 'mom' ? 0.65 : 1) * (P.has('organized') ? 0.8 : 1) * (P.has('procrast') ? 1.15 : 1); }
  function startMake(i) {
    if (S.state !== 'play' || S.slots[i]) return;
    if (S.mod?.key === 'late' && S.t > DUR - 15) return say('🚚 المواد ما وصلت للحين!');
    S.slots[i] = { t: makeTime(), max: makeTime() };
    S.money -= S.prod.cost;
    drawWork();
  }
  function deliver(id) {
    const o = S.orders.find((x) => x.id === id); if (!o || S.state !== 'play') return;
    if (S.stock < o.q) return say(`📦 تحتاجين ${ar(o.q)} وعندك ${ar(S.stock)} بس`);
    S.stock -= o.q; S.orders = S.orders.filter((x) => x !== o);
    const late = o.t <= 0;
    S.money += Math.round(unit() * o.q * (o.mul || 1)); S.sold += o.q;
    rate(late ? 3 : 5);
    say(late ? `📦 وصل متأخر… ${o.who} زعلانة شوي` : pick([`📦 ${o.who}: «يجنن! 😍»`, `📦 ${o.who}: «بطلب مرة ثانية أكيد»`, `📦 ${o.who} نزلت ستوري عن منتجك! 💕`]));
    drawAll();
  }
  function drawWork() {
    $('#sh-work').innerHTML = `<div class="sh-stock"><i>${S.prod.icon}</i><b>${ar(S.stock)}</b><small>جاهز</small></div>
      ${S.slots.map((s, i) => `<button class="sh-slot ${s ? 'busy' : ''}" data-mk="${i}">${s ? `<i>⚙️</i><div class="qz-timer"><i style="width:${(1 - s.t / s.max) * 100}%"></i></div>` : `<i>➕</i><small>اصنعي (−${ar(S.prod.cost)})</small>`}</button>`).join('')}
      ${P.has('brain') ? `<div class="sh-stock"><i>🧮</i><small>القطعة ب${ar(unit())}</small></div>` : ''}`;
  }
  function drawOrders() {
    $('#sh-orders').innerHTML = S.orders.length ? S.orders.map((o) => `<button class="sh-or ${o.t <= 0 ? 'late' : o.t < 8 ? 'soon' : ''}" data-or="${o.id}"><b>${o.who}</b><span>${S.prod.icon}×${ar(o.q)}${o.mul === 0.5 ? ' ½' : o.mul ? ' −١٠٪' : ''}</span><div class="qz-timer"><i style="width:${Math.max(0, o.t / o.max * 100)}%"></i></div><small>${o.t <= 0 ? '⚠️ متأخر' : '📦 وصّلي'}</small></button>`).join('') : '<small class="mk-small">ما فيه طلبات</small>';
  }
  function hud() {
    $('#sh-t').textContent = ar(Math.max(0, Math.ceil(S.t)));
    $('#sh-m').textContent = ar(S.money);
    $('#sh-r').textContent = `${ar(Math.floor(S.rating))}٫${ar(Math.floor(S.rating * 10) % 10)}`;
  }
  function drawAll() { drawDMs(); drawOrders(); drawWork(); hud(); }

  root.addEventListener('click', (e) => {
    const pr = e.target.closest('[data-prod]'); if (pr && S.state === 'intro') { S.prod = PRODUCTS.find((p) => p.k === pr.dataset.prod); root.querySelectorAll('[data-prod]').forEach((b) => b.classList.toggle('on', b === pr)); $('#sh-go').disabled = !(S.prod && S.price); return; }
    const pc = e.target.closest('[data-price]'); if (pc && S.state === 'intro') { S.price = PRICES.find((p) => p.k === pc.dataset.price); root.querySelectorAll('[data-price]').forEach((b) => b.classList.toggle('on', b === pc)); $('#sh-go').disabled = !(S.prod && S.price); return; }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro' && S.prod && S.price) { S.state = 'play'; hide(); S.stock = 1; drawAll(); say('📲 المتجر مفتوح! أول رسالة جاية…'); }
  });
  root.addEventListener('pointerdown', (e) => {
    const mk = e.target.closest('[data-mk]'); if (mk) { e.preventDefault(); return startMake(+mk.dataset.mk); }
    const or = e.target.closest('[data-or]'); if (or) { e.preventDefault(); return deliver(+or.dataset.or); }
    const dm = e.target.closest('[data-dm]'); if (dm) { e.preventDefault(); return answer(+dm.dataset.dm, dm.dataset.a); }
  });

  let momT = 8;
  function tick(dt) {
    if (S.state !== 'play') return;
    S.t -= dt;
    if (S.t <= 0) return finish();
    S.dmT -= dt * S.price.demand * (S.spike > 0 ? 2.2 : 1) * (S.mod?.key === 'eid' ? 1.3 : 1) * (P.has('social') ? 1.1 : 1) * (P.has('creative') ? 1.1 : 1) * (P.has('shady') ? 0.85 : 1);
    if (S.spike > 0) S.spike -= dt;
    if (S.dmT <= 0) { S.dmT = 4.2 + Math.random() * 2.5; newDM(); }
    // شكوى من الوعود
    if (S.complaint > 0 && Math.random() < dt / 9) { S.complaint--; S.dms.push({ id: ++uid, type: 'cmp', who: pick(NAMES), text: '«قلتي خلال ساعة! وين طلبي؟! 😠»', a: [['🙏 أعتذر، وأعطيك هدية', 'sorry'], ['😤 مو ذنبي', 'rude']], t: 12, max: 12 }); }
    let redraw = false;
    for (const d of S.dms) { d.t -= dt; if (d.t <= 0) { S.ignored++; rate(2.5); d.gone = true; redraw = true; } }
    if (redraw) { S.dms = S.dms.filter((d) => !d.gone); say('⌛ رسالة ما انردت… الزبونة راحت'); }
    for (const o of S.orders) { const was = o.t > 0; o.t -= dt; if (was && o.t <= 0) { S.late++; rate(2); say(`⏰ طلب ${o.who} تأخر!`); } }
    for (let i = 0; i < 2; i++) { const s = S.slots[i]; if (s) { s.t -= dt; if (s.t <= 0) { S.slots[i] = null; S.stock++; S.made++; } } }
    if (S.mod?.key === 'mom') { momT -= dt; if (momT <= 0) { momT = 10 + Math.random() * 6; say(pick(['👩 «لا تحطين سعر رخيص، تعبك غالي!»', '👩 «نظفي المطبخ بعدين 😤»', '👩 «جارتنا تبي ٣ قطع، بلاش لها!» 🙃', '👩 «ما شاء الله عليك يا بنتي»'])); } }
    drawAll();
  }
  function finish() {
    S.state = 'over';
    const profit = S.money;
    const st = { profit, rating: S.rating, rude: S.rude, replied: S.replied, promises: S.promises, fairDeal: S.fairDeal, made: S.made };
    const got = TRAITS.filter((x) => x[3](st));
    const score = Math.max(0, Math.round(profit * 2 + S.rating * 40 + S.sold * 5 - S.late * 10));
    const best = saveHS('shop', score, got.map((x) => x[0]));
    const say2 = profit >= 120 ? pick([['qurshain', 'هذي حفيدتي! تعرف قيمة الريال 💰'], ['trend', '«متجري الصغير» 🛍️ صار ترند في الحارة!'], ['maqult', 'ما قلت لك؟ الأسلوب الحلو يجيب زبائن أكثر من الإعلان.']])
      : pick([['law', 'لو ما وعدتي بأشياء ما تقدرين عليها… كان التقييم أعلى.'], ['areef', 'حيلة: لا تبيعين بخسارة، والخصم الصغير يكفي.'], ['wasfa', 'التعب يبي فطور زين قبل الشغل! 🍳']]);
    const n = NARRATORS[say2[0]];
    const R = [`💰 الربح: ${ar(profit)} ريال`, `⭐ التقييم: ${ar(Math.floor(S.rating))}٫${ar(Math.floor(S.rating * 10) % 10)}`, `${S.prod.icon} [بعت|بعتي] ${ar(S.sold)} قطعة، و[صنعت|صنعتي] ${ar(S.made)}`];
    if (S.late) R.push(`⏰ ${ar(S.late)} طلب تأخر`);
    if (S.rude) R.push(`😤 [رديت|رديتي] بأسلوب قاسي ${S.rude === 1 ? 'مرة' : `${ar(S.rude)} مرات`}`);
    if (S.promises) R.push(`✨ وعدتي بأشياء صعبة ${S.promises === 1 ? 'مرة' : `${ar(S.promises)} مرات`}`);
    if (S.ignored) R.push(`👀 ${ar(S.ignored)} رسالة ما انردت`);
    card(`<h2>${profit >= 120 ? '💼 مشروع ناجح!' : profit > 0 ? '🙂 بداية حلوة' : '📉 خسارة… بس تعلمتي'}</h2>
      <div class="quote"><div class="frame sm">${mom}</div><div><b>أمك</b><p>«${profit >= 120 ? 'ما شاء الله! بنتي صارت تاجرة 😍' : profit > 0 ? 'زين، أهم شي تعلمتي.' : 'الفلوس راحت… بس الخبرة باقية يا بنتي.'}»</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>«${say2[1]}»</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 يوم ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, profit > 0 ? 'win' : 'lose');
  }
  let raf = 0, last = 0, alive = true, acc = 0;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; acc += dt; if (acc >= 0.1) { tick(acc); acc = 0; } raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S };
}
