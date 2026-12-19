// فصل الثانوي، اللعبة الثالثة: «تعليم السواقة».
// أبوك جنبك، وصبره له حدود. مطبات، علامة قف، قطاوة، كورة عيال، سيارات مصفوفة… و[صف|صفي] قدام البيت في الآخر.
import { avatar, defaultLook } from '../avatar.js';
import { NARRATORS } from '../data.js';
import { gx, ar, pick } from '../text.js';
import { perksHS, perkHtmlHS, saveHS } from './hs.js';

const LEN = 620; // متر
const PX = 7; // بكسل لكل متر
const MODS = [
  { key: 'night', icon: '🌙', name: 'بالليل', desc: 'الشارع مظلم… النور بس قدامك.' },
  { key: 'rain', icon: '🌧️', name: 'مطر', desc: 'الفرامل تزحلق شوي!' },
  { key: 'mom', icon: '👩', name: 'أمك ورا', desc: '«شوي شوي!» كل شوي… وأبوك يتوتر أكثر.' },
  { key: 'bro', icon: '👦', name: 'أخوك ورا', desc: 'يدق البوري كل شوي من ورا 😅' },
];
const SAY = {
  bump: ['آآآخ راسي! المطب يا [ولدي|بنتي]!', 'المطب ما يحتاج سرعة صاروخ!', 'كسرت ظهري! هدّ هدّ!'],
  stop: ['ما [وقفت|وقفتي] عند القف! القف يعني وقوف كامل!', 'العلامة حمرا يعني قف، مو «تقريباً قف»!', 'لو فيه سيارة كان صار حادث!'],
  stopOk: ['زين! وقوف كامل 👍', 'كذا السواقة! شفت يمين ويسار؟', 'ممتاز، [هدّيت|هدّيتي] صح.'],
  pet: ['القطوة! انتبه[|ي]!', 'مياااو! الحمدلله نطت!', 'المسكينة كانت بتطير من الخوف!'],
  ball: ['الكورة! وراها عيال دايم!', 'لما تشوف كورة… [هدّ|هدّي]، العيال جايين وراها!'],
  car: ['صدمت سيارة أبو صالح!! 😱', 'المراية! المراية راحت!', 'هذي سيارة الجيران… بندفع!'],
  curb: ['الرصيف! الرصيف!', 'ارجع[|ي] للشارع!', 'الكفر بينفجر على الرصيف!'],
  speed: ['السرعة ٤٠ هنا!', 'شف اللوحة! ٤٠!', 'ليش مستعجل[|ة]؟ وراك طيارة؟'],
  calm: ['زين زين…', 'مو بطال!', 'كذا، على هونك.', 'ما شاء الله، أحسن من أخوك!'],
  mom: ['شوي شوي!', 'يا ويلي انتبه[|ي]!', 'خف السرعة الله يخليك!', 'يا رجال، قل له[|ا] يهدّي!'],
};
const TRAITS = [
  ['safedriver', '🚗', 'سواق[|ة] آمن[|ة]', (s) => s.done && s.errors === 0],
  ['parkpro', '🅿️', '[يصف|تصف] صح', (s) => s.parked],
  ['leadfoot', '🏎️', 'رجل[ه|ها] ثقيلة', (s) => s.speeding >= 4 || s.bumps >= 2],
  ['carefuldriver', '🐢', '[حذر|حذرة]', (s) => s.done && s.avg < 22],
  ['dadfired', '😤', 'أبوك نزّلك', (s) => !s.done],
];

export function startDrive(root, opts) {
  const g = opts.gender || 'm';
  const T = (s) => gx(s, g);
  const P = perksHS();
  const dadLook = { ...defaultLook('m', 48), skin: opts.look?.skin ?? 1, head: 'shemagh', beard: 1 };
  root.innerHTML = `<div class="mg drive">
    <div class="mg-hud"><button class="mg-x" data-mg="exit" aria-label="خروج">✕</button><span>🚗 <b id="dv-v">٠</b> كم</span><span class="dv-p">🧔 <i><b id="dv-p"></b></i></span><span class="mg-mod" id="mg-mod"></span></div>
    <canvas id="dv-cv"></canvas>
    <div class="dv-dad" id="dv-dad"></div>
    <div class="dv-say" id="dv-say"></div>
    <div class="dv-ctl">
      <button class="mg-b" data-k="left">⬅️</button>
      <button class="mg-b dv-brake" data-k="brake">🛑<small>فرامل</small></button>
      <button class="mg-b dv-gas" data-k="gas">⛽<small>بنزين</small></button>
      <button class="mg-b" data-k="right">➡️</button>
    </div>
    <div class="mg-over" id="mg-over"></div></div>`;
  const $ = (s) => root.querySelector(s);
  const cv = $('#dv-cv'), ctx = cv.getContext('2d'), $over = $('#mg-over');
  const forced = (location.hash.match(/mod=(\w+)/) || [])[1];
  if (location.hash.includes('dbg')) window.__drv = () => S;
  let S, W = 0, H = 0;
  const keys = { left: false, right: false, gas: false, brake: false };
  const card = (h, cls = '') => { $over.className = 'mg-over show'; $over.innerHTML = T(`<div class="mg-card ${cls}">${h}</div>`); };
  const hide = () => { $over.className = 'mg-over'; $over.innerHTML = ''; };
  function size() { const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width); H = cv.height = Math.round(r.height); }
  const ROAD = () => Math.min(W * 0.62, 280);

  function course() {
    const o = [];
    let y = 60;
    const kinds = ['bump', 'stop', 'pet', 'car', 'bump', 'ball', 'car', 'limit', 'pet', 'car', 'stop', 'bump'];
    const order = kinds.sort(() => Math.random() - 0.5);
    for (const k of order) {
      if (k === 'limit') { o.push({ k, y, end: y + 70 }); y += 80; continue; }
      { const side = Math.random() < 0.5 ? -1 : 1; o.push({ k, y, side, x: k === 'pet' || k === 'ball' ? side * 1.4 : 0, hit: false, done: false }); }
      y += 36 + Math.random() * 12;
      if (y > LEN - 70) break;
    }
    o.push({ k: 'home', y: LEN - 20 });
    return o;
  }
  function reset() {
    const mod = forced ? MODS.find((m) => m.key === forced) || null : Math.random() < 0.6 ? pick(MODS) : null;
    S = { state: 'intro', mod, d: 0, v: 0, x: 0, pat: 100, obj: course(), errors: 0, bumps: 0, stopsOk: 0, speeding: 0, overT: 0, t: 0, vSum: 0, parked: false, momT: 6, broT: 5, shake: 0, sayT: 0, done: false, limit: false };
    $('#mg-mod').textContent = mod ? T(`${mod.icon} ${mod.name}`) : '';
    dad();
    const uses = { calm: 'أبوك يصبر أكثر', organized: 'تشوف اللوحات بدري', brain: 'تعرف وش الجاي', social: 'تسولف مع أبوك وتهديه', honest: 'أبوك يثق فيك', creative: '', nervy: 'يدك ترجف شوي', procrast: '', shady: 'أبوك يراقبك زيادة' };
    card(`<h2>🚗 تعليم السواقة</h2>
      <div class="quote"><div class="frame sm">${avatar(dadLook, 54)}</div><div><b>أبوك</b><p>«اليوم [تسوق|تسوقين] لين البيت! بس ترى… صبري له حدود 😅»</p></div></div>
      <ul class="mk-rules"><li>⛽ بنزين و🛑 فرامل، ⬅️➡️ للدركسون</li><li>〰️ المطب: [خفف|خففي] تحت ٢٠</li><li>🛑 علامة قف: وقوف كامل قبل الخط</li><li>🐈⚽ انتبه[|ي] للي يقطع الشارع، ولا [تصدم|تصدمين] السيارات المصفوفة</li><li>🅿️ في الآخر [صف|صفي] في المربع الأخضر</li></ul>
      ${perkHtmlHS(P, uses)}
      ${S.mod ? `<p class="gl-mod">${S.mod.icon} <b>${S.mod.name}</b>: ${S.mod.desc}</p>` : ''}
      <div class="mg-actions"><button class="btn big green" data-mg="go">🔑 [شغّل|شغّلي] السيارة</button><button class="btn pill" data-mg="exit">رجوع</button></div>`);
  }
  function dad() { $('#dv-dad').innerHTML = `<div class="frame sm">${avatar({ ...dadLook, mood: S.pat < 45 ? 'sad' : 'happy' }, 50)}</div>`; }
  function say(k, who = 'dad') {
    const el = $('#dv-say');
    el.textContent = T(`${who === 'mom' ? '👩 ' : '🧔 '}${pick(SAY[k])}`);
    el.className = 'dv-say show'; S.sayT = 2.2;
  }
  function err(k, amt) {
    S.errors++;
    const m = (P.has('calm') ? 0.8 : 1) * (S.mod?.key === 'mom' ? 1.2 : 1) * (P.has('shady') ? 1.15 : 1) * (P.has('honest') ? 0.9 : 1);
    S.pat = Math.max(0, S.pat - amt * m);
    S.shake = 0.35; say(k); dad();
    if (navigator.vibrate) navigator.vibrate(90);
    if (S.pat <= 0) finish();
  }

  function tick(dt) {
    if (S.state !== 'play') return;
    S.t += dt;
    const rain = S.mod?.key === 'rain';
    if (keys.gas) S.v += 16 * dt;
    if (keys.brake) S.v -= (rain ? 26 : 40) * dt;
    if (!keys.gas && !keys.brake) S.v -= 3 * dt;
    S.v = Math.max(0, Math.min(60, S.v));
    const steer = (keys.left ? -1 : 0) + (keys.right ? 1 : 0);
    S.x += steer * dt * (1.6 + S.v / 40) + (P.has('nervy') ? (Math.random() - 0.5) * dt * 0.4 : 0);
    S.x = Math.max(-1.25, Math.min(1.25, S.x));
    const mps = S.v / 3.6;
    const d0 = S.d; S.d += mps * dt;
    S.vSum += S.v * dt;
    // الرصيف
    if (Math.abs(S.x) > 1) { if (!S.onCurb) { S.onCurb = true; err('curb', 10); } S.v = Math.min(S.v, 12); } else S.onCurb = false;
    for (const o of S.obj) {
      if (o.k === 'bump' && !o.done && d0 < o.y && S.d >= o.y) { o.done = true; if (S.v > 20) { S.bumps++; err('bump', 15); } }
      if (o.k === 'stop' && !o.done) {
        if (S.d > o.y - 14 && S.d < o.y && S.v < 1.5) { o.done = true; S.stopsOk++; say('stopOk'); S.pat = Math.min(100, S.pat + 4); dad(); }
        else if (S.d >= o.y) { o.done = true; err('stop', 20); }
      }
      if ((o.k === 'pet' || o.k === 'ball') && !o.done) {
        // يبدأ يقطع لما تقرب ٢٥ متر
        if (S.d > o.y - 28) o.x += dt * o.side * -0.55 * (o.k === 'ball' ? 1.4 : 1);
        const near = Math.abs(S.d + 3 - o.y) < 3.5 && Math.abs(o.x - S.x) < 0.38;
        if (near && S.v > 4) { o.done = true; o.hit = true; err(o.k, 20); }
        if (Math.abs(o.x) > 1.6 || S.d > o.y + 6) o.done = true;
      }
      if (o.k === 'car' && !o.done) {
        o.x = o.side * 0.62;
        if (Math.abs(S.d + 3 - o.y) < 4 && Math.abs(o.x - S.x) < 0.5) { o.done = true; o.hit = true; err('car', 25); S.v = 0; }
        if (S.d > o.y + 5) o.done = true;
      }
      if (o.k === 'limit') {
        if (S.d > o.y && S.d < o.end) { S.limit = true; if (S.v > 42) { S.overT += dt; if (S.overT > 1.2) { S.overT = 0; S.speeding++; err('speed', 6); } } }
        else if (S.d >= o.end) S.limit = false;
      }
    }
    // الصف قدام البيت
    const home = S.obj[S.obj.length - 1];
    if (S.d > home.y + 12) return finish();
    if (Math.abs(S.d - home.y) < 4 && S.v < 0.5 && Math.abs(S.x) < 0.45) { S.parked = true; return finish(); }
    // الركاب
    if (S.mod?.key === 'mom') { S.momT -= dt; if (S.momT <= 0) { S.momT = 6 + Math.random() * 5; say('mom', 'mom'); } }
    if (S.mod?.key === 'bro') { S.broT -= dt; if (S.broT <= 0) { S.broT = 5 + Math.random() * 5; S.shake = 0.3; const el = $('#dv-say'); el.textContent = '👦 بيييب! 📯 هههه'; el.className = 'dv-say show'; S.sayT = 1.5; } }
    if (S.sayT > 0) { S.sayT -= dt; if (S.sayT <= 0) $('#dv-say').className = 'dv-say'; }
    if (S.shake > 0) S.shake -= dt;
    // مدح بين وقت ووقت
    if (S.t > 8 && Math.random() < dt / 14 && S.sayT <= 0 && S.v > 10 && S.v < 40) say('calm');
    $('#dv-v').textContent = ar(Math.round(S.v));
    const pb = $('#dv-p'); pb.style.width = `${S.pat}%`; pb.classList.toggle('hot', S.pat < 40);
  }

  function draw() {
    if (!W) return;
    const rw = ROAD(), cx = W / 2;
    const carY = H * 0.74;
    const sh = S.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    ctx.save(); ctx.translate(sh, 0);
    // أرض
    ctx.fillStyle = '#e8d6b0'; ctx.fillRect(-10, 0, W + 20, H);
    // رصيف
    ctx.fillStyle = '#cfc6b8'; ctx.fillRect(cx - rw / 2 - 16, 0, rw + 32, H);
    ctx.fillStyle = '#6d6a70'; ctx.fillRect(cx - rw / 2, 0, rw, H);
    // خطوط
    const off = (S.d * PX) % 40;
    ctx.fillStyle = '#f4ecdc';
    for (let y = -40; y < H + 40; y += 40) ctx.fillRect(cx - 3, y + off, 6, 22);
    // بيوت ونخل
    ctx.font = '28px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = -2; k < H / 70 + 2; k++) {
      const wy = Math.floor(S.d * PX / 70) + k;
      const y = carY - (wy * 70 - S.d * PX);
      const em = ['🏠', '🌴', '🏡', '🌳'][Math.abs(wy) % 4];
      ctx.fillText(em, cx - rw / 2 - 40, y); ctx.fillText(['🌴', '🏠', '🌳', '🏡'][Math.abs(wy) % 4], cx + rw / 2 + 40, y);
    }
    const sy = (m) => carY - (m - S.d) * PX; // متر إلى شاشة
    const sx = (x) => cx + x * rw / 2;
    for (const o of S.obj) {
      const y = sy(o.y); if (y < -80 || y > H + 80) continue;
      if (o.k === 'bump') { for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#2b2420' : '#f3d23b'; ctx.fillRect(cx - rw / 2 + i * rw / 8, y - 6, rw / 8, 12); } }
      if (o.k === 'stop') { ctx.fillStyle = '#fff'; ctx.fillRect(cx - rw / 2, y - 3, rw, 6); ctx.font = '30px serif'; ctx.fillText('🛑', cx + rw / 2 + 16, y - 26); }
      if (o.k === 'pet' || o.k === 'ball') { if (!o.hit) { ctx.font = '30px serif'; ctx.fillText(o.k === 'pet' ? '🐈' : '⚽', sx(o.x), y); } }
      if (o.k === 'car') { const x = sx(o.side * 0.62); ctx.fillStyle = ['#4f8a6b', '#c0392b', '#2c3e66'][Math.abs(Math.round(o.y)) % 3]; rr(x - 22, y - 34, 44, 68, 10); ctx.fill(); ctx.fillStyle = '#bfe0f2'; ctx.fillRect(x - 16, y - 24, 32, 14); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 3; rr(x - 22, y - 34, 44, 68, 10); ctx.stroke(); }
      if (o.k === 'limit') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + rw / 2 + 22, y, 18, 0, 7); ctx.fill(); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#2b2420'; ctx.font = 'bold 15px sans-serif'; ctx.fillText('40', cx + rw / 2 + 22, y + 1); }
      if (o.k === 'home') { ctx.fillStyle = 'rgba(140,196,90,.55)'; ctx.fillRect(cx - rw * 0.25, y - 30, rw * 0.5, 60); ctx.strokeStyle = '#3fa06a'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.strokeRect(cx - rw * 0.25, y - 30, rw * 0.5, 60); ctx.setLineDash([]); ctx.font = '40px serif'; ctx.fillText('🏡', cx - rw / 2 - 40, y); ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = '#2e6b12'; ctx.fillText('P', cx, y); }
    }
    // السيارة
    const x = sx(S.x);
    ctx.fillStyle = opts.gender === 'f' ? '#e79bb0' : '#f0a742';
    rr(x - 22, carY - 36, 44, 72, 12); ctx.fill();
    ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 3; rr(x - 22, carY - 36, 44, 72, 12); ctx.stroke();
    ctx.fillStyle = '#bfe0f2'; ctx.fillRect(x - 16, carY - 26, 32, 16);
    if (keys.brake) { ctx.fillStyle = '#ff3b30'; ctx.fillRect(x - 20, carY + 30, 10, 5); ctx.fillRect(x + 10, carY + 30, 10, 5); }
    ctx.restore();
    if (S.mod?.key === 'night') {
      const gr = ctx.createRadialGradient(x, carY - 90, 30, x, carY - 90, 220);
      gr.addColorStop(0, 'rgba(10,12,30,0)'); gr.addColorStop(1, 'rgba(10,12,30,.86)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    }
    if (S.mod?.key === 'rain') { ctx.strokeStyle = 'rgba(200,220,255,.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const rx = (i * 97 + S.t * 300) % W, ry = (i * 53 + S.t * 700) % H; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke(); } }
    // شريط المسافة
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(10, 10, 10, H - 20);
    ctx.fillStyle = '#3fa06a'; ctx.fillRect(10, 10 + (H - 20) * (1 - Math.min(1, S.d / LEN)), 10, (H - 20) * Math.min(1, S.d / LEN));
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function finish() {
    if (S.state === 'over') return;
    S.state = 'over';
    for (const k in keys) keys[k] = false;
    const done = S.pat > 0;
    const avg = S.t ? S.vSum / S.t : 0;
    const st = { done, errors: S.errors, parked: S.parked, speeding: S.speeding, bumps: S.bumps, avg };
    const got = TRAITS.filter((x) => x[3](st));
    const score = done ? Math.round(S.pat * 5 + (S.parked ? 150 : 0) + S.stopsOk * 30 + Math.max(0, 120 - S.t)) : Math.round(S.d / 4);
    const best = saveHS('drive', score, got.map((x) => x[0]), { done });
    const verdict = !done ? 'انزل[|ي]! أنا بسوق… قلبي ما يتحمل 😩' : S.pat >= 80 ? 'ما شاء الله! من بكرة [توديني|توديني] الدوام 😎' : S.pat >= 50 ? 'زين… بس نحتاج كم درس بعد.' : 'وصلنا… الحمدلله على السلامة. بس لا تقول لأمك وش صار.';
    const say = done ? pick([['maqult', 'ما قلت لك؟ السواقة هدوء وانتباه، مو سرعة.'], ['wasfa', 'أبوك يبي له كاسة بابونج بعد هالمشوار 😂'], ['trend', '«أول مرة أسوق والوالد جنبي» 🚗 ترند!']])
      : pick([['law', 'لو [خففت|خففتي] عند المطب الأول… كان أبوك ما عصب.'], ['qurshain', 'المراية ب٣٠٠ ريال! من مصروفك 😂'], ['jadda', 'جدك علّمني السواقة في البر… ولا فيه رصيف!']]);
    const n = NARRATORS[say[0]];
    const R = [`🧔 صبر أبوك: ${ar(Math.round(S.pat))}٪`, `📏 [مشيت|مشيتي] ${ar(Math.round(Math.min(S.d, LEN)))} متر`];
    if (S.bumps) R.push(`〰️ [طرت|طرتي] على المطب ${ar(S.bumps)} ${S.bumps === 1 ? 'مرة' : S.bumps === 2 ? 'مرتين' : 'مرات'}`);
    if (S.stopsOk) R.push(`🛑 [وقفت|وقفتي] صح عند القف ${S.stopsOk === 1 ? 'مرة' : 'مرتين'}`);
    if (S.speeding) R.push(`🏎️ [تعديت|تعديتي] السرعة ${S.speeding === 1 ? 'مرة' : S.speeding === 2 ? 'مرتين' : `${ar(S.speeding)} مرات`}`);
    R.push(S.parked ? '🅿️ [صفيت|صفيتي] في المربع بالضبط!' : done ? '🅿️ ما [صفيت|صفيتي] في المربع' : '🚪 أبوك نزّلك قبل البيت');
    card(`<h2>${!done ? '😤 أبوك نزّلك!' : S.parked && S.pat >= 70 ? '🏆 سواق[|ة] بالفطرة!' : '🏠 وصلنا'}</h2>
      <div class="quote"><div class="frame sm">${avatar({ ...dadLook, mood: done && S.pat >= 50 ? 'happy' : 'sad' }, 54)}</div><div><b>أبوك</b><p>«${verdict}»</p></div></div>
      <div class="mg-score"><b>${ar(score)}</b><small>نقطة${best ? ' · رقم قياسي جديد! 🏆' : ''}</small></div>
      <ul class="bs-report">${R.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h3>وش بان من شخصيتك؟</h3>
      <div class="mg-traits">${got.length ? got.map(([, i, t]) => `<span>${i} ${t}</span>`).join('') : '<span>🙂 للحين ما بان شي…</span>'}</div>
      <div class="quote"><div class="frame sm">${avatar(n.look, 54)}</div><div><b>${n.name}</b><p>${say[1].startsWith("«") ? say[1] : `«${say[1]}»`}</p></div></div>
      <div class="mg-actions"><button class="btn big green" data-mg="again">🔁 درس ثاني</button><button class="btn pill" data-mg="exit">الرئيسية</button></div>`, done ? 'win' : 'lose');
  }

  const press = (e, v) => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); keys[b.dataset.k] = v; b.classList.toggle('on', v); };
  const ctl = $('.dv-ctl');
  ctl.addEventListener('pointerdown', (e) => press(e, true));
  ctl.addEventListener('pointerup', (e) => press(e, false));
  ctl.addEventListener('pointerleave', () => { for (const k in keys) keys[k] = false; ctl.querySelectorAll('.on').forEach((b) => b.classList.remove('on')); });
  ctl.addEventListener('pointercancel', (e) => press(e, false));
  const KM = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'gas', ArrowDown: 'brake' };
  const kd = (e) => { if (KM[e.key]) keys[KM[e.key]] = true; };
  const ku = (e) => { if (KM[e.key]) keys[KM[e.key]] = false; };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mg]'); if (!b) return;
    if (b.dataset.mg === 'exit') return stop(true);
    if (b.dataset.mg === 'again') return reset();
    if (b.dataset.mg === 'go' && S.state === 'intro') { S.state = 'play'; hide(); }
  });
  let raf = 0, last = 0, alive = true;
  function loop(now) { if (!alive) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (cv.clientWidth !== W || cv.clientHeight !== H) size(); tick(dt); draw(); raf = requestAnimationFrame(loop); }
  function stop(exit) { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); if (exit) opts.onExit?.(); }
  reset();
  raf = requestAnimationFrame(loop);
  return { stop, debug: () => S, keys };
}
