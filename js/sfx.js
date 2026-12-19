// مؤثرات صوتية تفاعلية (بدون موسيقى) — كلها مولّدة بـ WebAudio، بدون ملفات.
// تشتغل تلقائياً على كل الألعاب: لمس الأزرار، تغيّر عدادات الـHUD، الاهتزاز، وبطاقات النهاية.
const KEY = 'lkm.sfx.v1';
let on = localStorage.getItem(KEY) !== 'off';
let ctx = null;
const last = {};
const log = [];

function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(f, t0, dur, { type = 'sine', vol = 0.18, to = null } = {}) {
  const c = ctx; const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(t0, dur, vol = 0.15) {
  const c = ctx; const n = Math.floor(c.sampleRate * dur); const b = c.createBuffer(1, n, c.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(); s.buffer = b;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
  const g = c.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(c.destination); s.start(t0);
}

const SOUNDS = {
  tap: (t) => tone(620, t, 0.05, { vol: 0.07 }),
  go: (t) => { tone(440, t, 0.09, { vol: 0.1, to: 880 }); },
  tick: (t) => tone(980, t, 0.05, { vol: 0.07, type: 'triangle' }),
  ding: (t) => { tone(880, t, 0.12, { vol: 0.13 }); tone(1320, t + 0.08, 0.18, { vol: 0.12 }); },
  bigding: (t) => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * 0.06, 0.18, { vol: 0.12 })); },
  buzz: (t) => { tone(190, t, 0.16, { type: 'square', vol: 0.05, to: 140 }); tone(150, t + 0.05, 0.16, { type: 'square', vol: 0.04 }); },
  soft: (t) => tone(330, t, 0.14, { type: 'triangle', vol: 0.08, to: 260 }),
  coin: (t) => { tone(1240, t, 0.06, { vol: 0.08, type: 'triangle' }); tone(1660, t + 0.05, 0.12, { vol: 0.08, type: 'triangle' }); },
  bump: (t) => noise(t, 0.16, 0.22),
  win: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.26, { vol: 0.13, type: 'triangle' })); tone(1319, t + 0.48, 0.45, { vol: 0.1 }); },
  lose: (t) => { [392, 349, 311].forEach((f, i) => tone(f, t + i * 0.16, 0.24, { vol: 0.1, type: 'triangle' })); tone(262, t + 0.5, 0.5, { vol: 0.09, type: 'triangle', to: 230 }); },
  card: (t) => { tone(660, t, 0.14, { vol: 0.1, type: 'triangle' }); tone(990, t + 0.1, 0.22, { vol: 0.09, type: 'triangle' }); },
};

export function sfx(name) {
  const now = performance.now();
  if (now - (last[name] || 0) < 70) return;
  last[name] = now;
  log.push(name); if (log.length > 200) log.shift();
  if (!on || !SOUNDS[name]) return;
  const c = ac(); if (!c) return;
  try { SOUNDS[name](c.currentTime + 0.005); } catch { /* ignore */ }
}

export const sfxOn = () => on;
export function setSfx(v) { on = v; localStorage.setItem(KEY, v ? 'on' : 'off'); if (v) sfx('ding'); paintToggle(); }

// ---------- قراءة عدادات الـHUD ----------
const DIG = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9 };
function num(s) {
  const t = String(s).replace(/[٠-٩]/g, (d) => DIG[d]).replace('٫', '.').replace(/[^\d.\-:]/g, '');
  if (!t || t.includes(':')) return null;
  const v = parseFloat(t); return Number.isFinite(v) ? v : null;
}
// أول رمز في الـspan يحدد معنى العداد
const UP_GOOD = ['⭐', '😊', '👀', '🧑', '🔍', '👉', '🧮', '👩‍⚕️'];
const UP_BAD = ['❌', '🚨', '👴'];
const DOWN_BAD = ['❤️', '✋'];
const MONEY = ['💰', '💵'];
const PROGRESS = ['📦', '🛒', '✏️', '📥', '📚', '🔧', '📋', '📊', '🎮', '🁫', '🔁'];
const SKIP = ['⏱️', '🕗', '🕓', '🚗', '😰', '😳'];

function hudKind(b) {
  const span = b.closest('span'); if (!span) return null;
  const lead = span.textContent.trim();
  const has = (arr) => arr.find((e) => lead.startsWith(e));
  if (has(SKIP)) return null;
  if (b.id === 'dm-me') return 'good';
  if (b.id === 'dm-ab') return 'bad';
  if (has(UP_GOOD)) return 'good';
  if (has(UP_BAD)) return 'bad';
  if (has(DOWN_BAD)) return 'life';
  if (has(MONEY)) return 'money';
  if (has(PROGRESS)) return 'prog';
  return null;
}

const vals = new WeakMap();
function onHud(b) {
  const v = num(b.textContent); const old = vals.get(b); vals.set(b, v);
  if (v == null || old == null || v === old) return;
  const k = hudKind(b); if (!k) return;
  const up = v > old;
  if (k === 'good') sfx(up ? (v - old >= 50 ? 'bigding' : 'ding') : 'buzz');
  else if (k === 'bad') sfx(up ? 'buzz' : 'ding');
  else if (k === 'life') sfx(up ? 'ding' : 'buzz');
  else if (k === 'money') sfx('coin');
  else if (k === 'prog' && up) sfx('tick');
}

function scanHud(root) {
  root.querySelectorAll?.('.mg-hud b').forEach((b) => { if (!vals.has(b)) vals.set(b, num(b.textContent)); });
}

function onOver(el) {
  if (!el.classList.contains('show')) return;
  const c = el.querySelector('.mg-card');
  if (!c) return;
  if (c.querySelector('.mg-score')) sfx(c.classList.contains('lose') ? 'lose' : 'win');
  else if (c.classList.contains('win')) sfx('bigding');
  else if (c.classList.contains('lose')) sfx('soft');
  else sfx('card');
}

// رسائل التعليق داخل اللعبة: ✅ = صح، ❌ = غلط
const GOOD_TXT = ['✅', '👏', '🎉', '💯', '👌', '🥳', '✔️'];
const BAD_TXT = ['❌', '😬', '💥', '🚫', '🙈', '⚠️', '🚨'];
const seenTxt = new WeakMap();
function onText(el) {
  if (!el.closest?.('.mg') || el.closest('.mg-hud, .mg-over, button')) return;
  if (el.querySelector('button, input')) return;
  const t = el.textContent.trim();
  if (!t || t.length > 180 || seenTxt.get(el) === t) return;
  seenTxt.set(el, t);
  if (GOOD_TXT.some((e) => t.startsWith(e))) sfx('ding');
  else if (BAD_TXT.some((e) => t.startsWith(e))) sfx('buzz');
}

let toggle = null;
function paintToggle() {
  document.querySelectorAll('#sfx-tg, .sfx-h').forEach((el) => {
    el.textContent = on ? '🔊' : '🔇';
    el.setAttribute('aria-label', on ? 'كتم المؤثرات' : 'تشغيل المؤثرات');
    el.classList.toggle('off', !on);
  });
}
function addHudToggle(root) {
  root.querySelectorAll?.('.mg-hud').forEach((h) => {
    if (h.querySelector('.sfx-h')) return;
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'sfx-h';
    h.appendChild(bt);
  });
  paintToggle();
}

export function initSfx() {
  // فتح الصوت بأول لمسة (سياسة المتصفحات)
  const unlock = () => { if (on) ac(); };
  window.addEventListener('pointerdown', unlock, { capture: true });

  // صوت لمس الأزرار
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest?.('button, [data-act], [data-mg], [role="button"]');
    if (!b || b.id === 'sfx-tg' || b.classList.contains('sfx-h') || b.disabled) return;
    const m = b.dataset.mg;
    if (m === 'go' || m === 'next' || m === 'again') sfx('go');
    else sfx('tap');
  }, true);

  // الاهتزاز = خبطة
  if (navigator.vibrate) {
    const vib = navigator.vibrate.bind(navigator);
    navigator.vibrate = (p) => { sfx('bump'); return vib(p); };
  } else navigator.vibrate = () => { sfx('bump'); return false; };

  const mo = new MutationObserver((list) => {
    const huds = new Set(); const overs = new Set(); const txts = new Set(); let okc = 0; let noc = 0;
    for (const m of list) {
      const t = m.target.nodeType === 3 ? m.target.parentElement : m.target;
      if (!t) continue;
      if (m.type === 'attributes') {
        if (t.classList?.contains('mg-over')) { overs.add(t); continue; }
        const was = ` ${m.oldValue || ''} `; const gained = (c) => t.classList?.contains(c) && !was.includes(` ${c} `);
        if (t.closest?.('.mg')) { if (['no', 'bad', 'wrong'].some(gained)) noc++; else if (['ok', 'right', 'good'].some(gained)) okc++; }
        continue;
      }
      const b = t.closest?.('.mg-hud b'); if (b) huds.add(b);
      if (t.classList?.contains('mg-over')) overs.add(t);
      else if (!b) txts.add(t);
      m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        if (n.matches?.('.mg-hud b')) huds.add(n);
        if (n.querySelector?.('.mg-hud')) { scanHud(n); addHudToggle(n); }
        if (n.matches?.('.mg-over.show')) overs.add(n);
        else if (n.parentElement === t && n.childElementCount <= 3) txts.add(n);
      });
    }
    huds.forEach(onHud); overs.forEach(onOver);
    if (noc) sfx('buzz'); else if (okc) sfx('ding');
    if (!huds.size && !noc && !okc) txts.forEach(onText);
  });
  mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class'] });

  // زر الكتم
  toggle = document.createElement('button');
  toggle.id = 'sfx-tg'; toggle.type = 'button';
  document.body.appendChild(toggle); paintToggle();
  document.addEventListener('click', (e) => {
    const t = e.target.closest?.('#sfx-tg, .sfx-h'); if (!t) return;
    e.stopPropagation(); e.preventDefault(); setSfx(!on);
  }, true);

  window.__sfx = () => log.slice();
}
