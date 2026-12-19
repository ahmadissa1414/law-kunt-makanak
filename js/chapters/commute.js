// فصل أول وظيفة (للأولاد): «زحمة الدوام» 🚗
// الخريطة شوارع: الأخضر سالك، الأصفر زحمة، الأحمر واقف 🚦. [اختر|اختاري] طريقك خطوة خطوة (ما فيه وقت حقيقي).
// لازم توصل الدوام قبل ٨:٠٠… وتبي قهوة ☕؟ ٣ أيام: عادي، مطر 🌧️، وحادث مفاجئ 🚧
import { avatar } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksJob, perkHtmlJob, saveJob } from './job.js';

const W = 5; const H = 4;
const COLORS = { 2: '#4caf50', 4: '#f2b632', 7: '#e5484d' };
const DAYS = [
  { name: 'الأحد', icon: '☀️', note: 'أول يوم… الطريق عادي', rain: 0, closed: 0, accident: 0 },
  { name: 'الاثنين', icon: '🌧️', note: 'مطر! كل الطرق أبطأ، وشارع غرقان', rain: 1, closed: 1, accident: 0 },
  { name: 'الثلاثاء', icon: '🚧', note: 'الإذاعة: «انتبهوا… فيه حادث بمكان ما!»', rain: 0, closed: 0, accident: 1 },
];
const LINES = ['📻 الإذاعة: «وصباح الخير يا رياض»', '🚦 إشارة… [تأمل|تأمل] السيارة اللي قدامك 😐', '🐈 قطو قطع الشارع… [وقفت|وقفت] له', '🚚 شاحنة قدامك ماشية ٢٠ 😤', '🎵 الأغنية حلوة… [خليتها|خليتها] تعيد', '🚗 واحد دخل عليك بدون إشارة 😑', '🙋 واحد يسأل «وين طريق المطار؟»'];
const TRAITS = [
  ['punctual', '⏰', 'دايم على الوقت', (s) => s.onTime === 3],
  ['shortcut', '🗺️', 'ملك الطرق المختصرة', (s) => s.best >= 2],
  ['coffeeking', '☕', 'ما [يداوم|تداوم] بدون قهوة', (s) => s.coffee >= 3],
  ['latecomer', '🐢', '«الزحمة!» عذر[ه|ها] الدايم', (s) => s.late >= 2],
];
const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const nid = (x, y) => y * W + x;

export function startCommute(root, opts) {
  const g = 'm';
  const T = (s) => gx(s, g);
  const P = perksJob();
  root.innerHTML = T(`<div class="mg commute">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span id="cm-d">☀️ الأحد</span><span>🕗 <b id="cm-t">٧:٣٠</b></span><span>⭐ <b id="cm-s">٠</b></span></div>
    <div class="cm-map" id="cm-map"></div>
    <div class="cm-log" id="cm-log">🚗 [اضغط|اضغطي] على تقاطع جنبك عشان تمشي له</div>
    <div class="cm-leg"><span style="--c:#4caf50">٢ د</span><span style="--c:#f2b632">٤ د</span><span style="--c:#e5484d">٧ د</span><span>☕ +٣ د</span></div>
    <div class="mg-over" id="mg-over"></div></div>`);
  const $ = (s) => root.querySelector(s);
  const $over = $('#mg-over');
  if (location.hash.includes('dbg')) window.__cmt = () => S;
  let S;
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  const fmt = (m) => `${ar(Math.floor(m / 60))}:${m % 60 < 10 ? '٠' : ''}${ar(m % 60)}`;

  function neighbors(n, E) {
    const x = n % W; const y = Math.floor(n / W); const out = [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx; const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const m = nid(nx, ny); const e = E[key(n, m)];
      if (e && !e.closed) out.push([m, e]);
    }
    return out;
  }
  function dijkstra(E, from, to) {
    const d = Array(W * H).fill(Infinity); const prev = Array(W * H).fill(-1); d[from] = 0;
    const q = new Set([...Array(W * H).keys()]);
    while (q.size) {
      let u = -1; for (const v of q) if (u < 0 || d[v] < d[u]) u = v;
      q.delete(u); if (d[u] === Infinity) break;
      for (const [m, e] of neighbors(u, E)) { const c = e.cost + S.rain; if (d[u] + c < d[m]) { d[m] = d[u] + c; prev[m] = u; } }
    }
    const path = []; for (let v = to; v >= 0; v = prev[v]) path.unshift(v);
    return { dist: d[to], path };
  }
  function makeDay() {
    const D = DAYS[S.day];
    S.rain = D.rain;
    let E; let sp;
    for (let tries = 0; tries < 50; tries++) {
      E = {};
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = nid(x, y);
        if (x < W - 1) E[key(n, nid(x + 1, y))] = { cost: pick([2, 2, 2, 4, 4, 7, 7]) };
        if (y < H - 1) E[key(n, nid(x, y + 1))] = { cost: pick([2, 2, 4, 4, 7]) };
      }
      if (D.closed) { const ks = Object.keys(E); for (let i = 0; i < 2; i++) E[pick(ks)].closed = true; }
      S.E = E;
      sp = dijkstra(E, S.home, S.office);
      if (sp.dist < Infinity && sp.dist >= 14) break;
    }
    S.E = E; S.pos = S.home; S.trail = [S.home]; S.coffeeTaken = false;
    S.cafe = pick(sp.path.slice(1, -1).length ? [...sp.path.slice(2, -1), nid(2, 1), nid(2, 2)].filter((v) => v !== S.home && v !== S.office) : [nid(2, 1)]);
    const budget = Math.ceil(sp.dist * 1.3) + 3 + (D.accident ? 6 : 0) + (P.has('organized') ? 3 : 0) - (P.has('procrast') ? 2 : 0);
    S.t = 8 * 60 - budget; S.t0 = S.t; S.sp = sp.dist;
    S.acc = null;
    if (D.accident) { const p = sp.path; const i = Math.max(1, Math.floor(p.length / 2)); S.acc = key(p[i], p[i + 1] ?? p[i - 1]); }
    $('#cm-d').textContent = `${D.icon} ${D.name}`;
    $('#cm-log').innerHTML = T(`${D.icon} ${D.note}${P.has('brain') ? `<br><small>🧠 أقصر طريق ياخذ تقريباً ${ar(sp.dist)} دقيقة</small>` : ''}`);
    draw();
  }
  function reset() {
    S = { state: 'intro', day: 0, score: 0, onTime: 0, late: 0, coffee: 0, best: 0, home: nid(0, H - 1), office: nid(W - 1, 0), log: [] };
    const uses = { brain: 'تعرف[|ين] مدة أقصر طريق', organized: 'تطلع[|ين] بدري ٣ دقايق', calm: 'الحادث ما يوترك', procrast: 'تطلع[|ين] متأخر دقيقتين 😅' };
    card(`<h2>🚗 زحمة الدوام</h2>
      <p>الدوام يبدأ الساعة <b>٨:٠٠</b>… والطريق من البيت 🏠 للشركة 🏢 ما يرحم!</p>
      <ul class="mk-rules"><li>🟢 سالك ٢ د · 🟡 زحمة ٤ د · 🔴 واقف ٧ د</li><li>👆 [اضغط|اضغطي] تقاطع جنبك وتمشي له… [خذ|خذي] راحتك بالتفكير</li><li>☕ القهوة على طريقك؟ +٣ دقايق بس تفرق المزاج!</li><li>📅 ٣ أيام: عادي، مطر، وحادث مفاجئ</li></ul>
      ${perkHtmlJob(P, uses)}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🔑 [شغّل|شغّلي] السيارة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  const XY = (n) => [40 + (n % W) * 70, 36 + Math.floor(n / W) * 70];
  function draw() {
    $('#cm-t').textContent = fmt(S.t); $('#cm-s').textContent = ar(S.score);
    const nb = new Set(S.state === 'play' ? neighbors(S.pos, S.E).map(([m]) => m) : []);
    let svg = `<svg viewBox="0 0 360 282" class="cm-svg">`;
    for (const [k, e] of Object.entries(S.E)) {
      const [a, b] = k.split('-').map(Number); const [x1, y1] = XY(a); const [x2, y2] = XY(b);
      const walked = S.trail.some((v, i) => i && key(S.trail[i - 1], v) === k);
      if (e.closed) svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a8f99" stroke-width="7" stroke-dasharray="6 6" stroke-linecap="round"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + 6}" text-anchor="middle" font-size="16">${e.acc ? '💥' : '🚧'}</text>`;
      else svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COLORS[e.cost]}" stroke-width="${walked ? 12 : 8}" stroke-linecap="round" opacity="${walked ? 1 : 0.85}"/>`;
    }
    for (let n = 0; n < W * H; n++) {
      const [x, y] = XY(n);
      const lbl = n === S.home ? '🏠' : n === S.office ? '🏢' : n === S.cafe && !S.coffeeTaken ? '☕' : '';
      svg += `<g data-go="${n}" class="cm-n ${nb.has(n) ? 'can' : ''}"><circle cx="${x}" cy="${y}" r="${nb.has(n) ? 17 : 12}" fill="${nb.has(n) ? '#fff' : '#2a2f3a'}" stroke="${nb.has(n) ? '#3a86ff' : '#55607a'}" stroke-width="4"/>${lbl ? `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20">${lbl}</text>` : ''}</g>`;
    }
    const [cx, cy] = XY(S.pos);
    svg += `<text x="${cx}" y="${cy - 14}" text-anchor="middle" font-size="26" class="cm-car">🚗</text></svg>`;
    $('#cm-map').innerHTML = svg;
  }
  function move(m) {
    const e = S.E[key(S.pos, m)]; if (!e || e.closed) return;
    const c = e.cost + S.rain;
    S.t += c; S.pos = m; S.trail.push(m);
    let line = c >= 7 ? `🔴 ${pick(['واقف… ', 'زحمة خانقة '])}${ar(c)} دقايق 😩` : c >= 4 ? `🟡 زحمة خفيفة، ${ar(c)} دقايق` : `🟢 سالك! ${ar(c)} دقايق 😎`;
    if (Math.random() < 0.35) line += `<br><small>${pick(LINES)}</small>`;
    // الحادث يبان لما توصل جنبه
    if (S.acc && !S.E[S.acc].closed) {
      const [a, b] = S.acc.split('-').map(Number);
      if (m === a || m === b || neighbors(m, S.E).some(([v]) => v === a || v === b)) {
        S.E[S.acc].closed = true; S.E[S.acc].acc = true;
        line += `<br><b>💥 حادث قدامك! الشارع مسكّر… ${P.has('calm') ? '[خذ|خذي] نفس و[دوّر|دوّري] طريق ثاني 🧊' : 'لاااا 😱 [دوّر|دوّري] طريق ثاني'}</b>`;
      }
    }
    if (m === S.cafe && !S.coffeeTaken) {
      S.pending = true;
      $('#cm-log').innerHTML = T(`${line}<div class="cm-cafe">☕ [وصلت|وصلت] للكوفي! تبي قهوة؟ (+٣ د)<button class="btn green" data-cof="1">☕ إيه!</button><button class="btn pill" data-cof="0">لا، مستعجل</button></div>`);
      return draw();
    }
    $('#cm-log').innerHTML = T(line);
    if (m === S.office) return arrive();
    draw();
  }
  function arrive() {
    S.state = 'arrived';
    const left = 8 * 60 - S.t;
    const taken = S.t - S.t0;
    let pts; let msg;
    if (left >= 0) { S.onTime++; pts = 60 + left * 6 + (S.coffeeTaken ? 20 : 0); msg = left >= 5 ? `🎉 [وصلت|وصلت] قبل الدوام بـ${ar(left)} دقايق!` : '😅 [وصلت|وصلت] على الحفة!'; }
    else { S.late++; pts = Math.max(0, 20 + left * 4); msg = `🐢 [تأخرت|تأخرت] ${ar(-left)} دقايق… المدير يطالع الساعة ⌚`; }
    const opt = taken <= S.sp + 3 + (S.coffeeTaken ? 3 : 0);
    if (opt) S.best++;
    S.score += pts;
    S.log.push({ day: DAYS[S.day].name, left, coffee: S.coffeeTaken });
    draw();
    const D = DAYS[S.day];
    S.day++;
    const last = S.day >= DAYS.length;
    setTimeout(() => {
      if (last) return finish();
      card(`<h2>${msg}</h2><p>${D.icon} ${D.name}${S.coffeeTaken ? ' · ☕ ومعك قهوتك' : ''}${opt ? ' · 🗺️ طريق ممتاز!' : ''}</p><div class="mg-score"><b>+${ar(pts)}</b></div>
        <div class="mg-actions"><button class="btn big green" data-mg="next">🌅 اليوم الجاي</button></div>`, left >= 0 ? 'win' : 'lose');
    }, 700);
  }
  root.addEventListener('click', (e) => {
    if (S?.state === 'play') {
      const cf = e.target.closest('[data-cof]');
      if (cf && S.pending) {
        S.pending = false;
        if (cf.dataset.cof === '1') { S.coffeeTaken = true; S.coffee++; S.t += 3; $('#cm-log').innerHTML = T(pick(['☕ «سبانش لاتيه بارد بليز» … المزاج ١٠٠٪', '☕ قهوة سعودية بالهيل… الحين نقدر نداوم', '☕ «وش اسمك؟» … كتبوه غلط 😂'])); }
        else $('#cm-log').innerHTML = T('🏃 مافي وقت للقهوة… [بتداوم|بتداوم] نعسان 😴');
        return draw();
      }
      const n = e.target.closest('[data-go]');
      if (n && !S.pending) { const m = +n.dataset.go; if (neighbors(S.pos, S.E).some(([v]) => v === m)) move(m); }
      return;
    }
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return opts.onExit?.();
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); makeDay(); }
    if (b.dataset.mg === 'next' && S.state === 'arrived') { S.state = 'play'; hide(); makeDay(); }
  });

  function finish() {
    S.state = 'over';
    const st = { onTime: S.onTime, late: S.late, coffee: S.coffee, best: S.best };
    const got = TRAITS.filter((x) => x[3](st));
    const best = saveJob('commute', S.score, got.map((x) => x[0]));
    const sayN = S.onTime === 3 ? pick([['maqult', 'ما قلت لك؟ [اطلع|اطلعي] بدري وارتاح.'], ['areef', 'معلومة: الطريق الأقصر مو دايم الأسرع 🗺️']])
      : pick([['qurshain', 'أيامنا كنا نروح الدوام على الحمار… وما نتأخر 🐴😏'], ['law', 'لو [طلعت|طلعتي] قبل بعشر دقايق… كان ما احتجت عذر الزحمة.']]);
    const nr = NARRATORS[sayN[0]];
    card(`<h2>${S.onTime === 3 ? '⏰ ولا يوم تأخير!' : '🚗 خلص الأسبوع… تقريباً'}</h2>
      <ul class="bs-report">${S.log.map((l) => `<li>${l.day}: ${l.left >= 0 ? `✅ قبل بـ${ar(l.left)} د` : `🐢 متأخر ${ar(-l.left)} د`}${l.coffee ? ' ☕' : ''}</li>`).join('')}</ul>
      <div class="mg-score"><b>${ar(S.score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(nr.look, 54)}</div><div><b>${nr.name}</b><p>${sayN[1].startsWith('«') ? sayN[1] : `«${sayN[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 أسبوع ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, S.onTime >= 2 ? 'win' : 'lose');
  }
  reset();
  return { stop: () => {}, debug: () => S };
}
