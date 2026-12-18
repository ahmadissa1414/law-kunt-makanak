// المتجر: يبيع أشياء تزيد المتعة والتنوع، وما يبيع الفوز. الدفع بالجواهر بس (الدفع الحقيقي بعدين).
const STORE_KEY = 'lkm.store.v1';
const GEMS_KEY = 'lkm.gems.v1';

export const CATS = [
  ['look', '👕 المظهر'],
  ['start', '🎬 بدايات خاصة'],
  ['pack', '📦 حزم مواقف'],
  ['tool', '🧰 أدوات'],
];

// type: colors | acc | scenario | pack | cities | undo
export const ITEMS = [
  // المظهر
  { id: 'scarves2', cat: 'look', type: 'colors', icon: '🧕', price: 60, name: 'ألوان طرح جديدة', desc: 'ذهبي، وعنابي، وتركواز، ورمادي فاتح.' },
  { id: 'dresses2', cat: 'look', type: 'colors', icon: '👗', price: 50, name: 'فساتين ملونة للبنات الصغار', desc: 'بنفسجي، وأصفر ليموني، وأحمر، ونعناعي.' },
  { id: 'hair2', cat: 'look', type: 'colors', icon: '💇', price: 50, name: 'ألوان شعر', desc: 'حناء، وبني فاتح، وأسود مزرق.' },
  { id: 'acc_shades', cat: 'look', type: 'acc', icon: '🕶️', price: 40, name: 'نظارة شمسية', desc: 'تخليك [شكلك مشهور|شكلك مشهورة] حتى لو ما أحد يعرفك.' },
  { id: 'acc_crown', cat: 'look', type: 'acc', icon: '👑', price: 40, name: 'تاج ورقي', desc: 'من حفلة ميلاد قديمة. أم ترند تقول إنه «ستايل».' },
  { id: 'acc_phones', cat: 'look', type: 'acc', icon: '🎧', price: 50, name: 'سماعات', desc: 'عشان ما [تسمع|تسمعين] نصايح أبو لو.' },
  { id: 'acc_bisht', cat: 'look', type: 'acc', icon: '🧥', price: 80, name: 'بشت', desc: 'للرجال الكبار. يحسسك إنك بملكة… حتى لو رايح البقالة.', only: 'm' },
  { id: 'acc_flower', cat: 'look', type: 'acc', icon: '🌸', price: 40, name: 'وردة', desc: 'وردة على الطرحة أو الشعر.', only: 'f' },
  { id: 'acc_medal', cat: 'look', type: 'acc', icon: '🏅', price: 60, name: 'ميدالية ذهبية', desc: 'ما [فزت|فزتي] بشي… بس محد بيسأل.' },

  // بدايات خاصة
  { id: 'sc_farm', cat: 'start', type: 'scenario', icon: '🌴', price: 120, name: '[ورثت|ورثتي] مزرعة ما [تعرف|تعرفين] عنها شي', desc: 'عمك البعيد ترك لك مزرعة… ونخلها يبي [صاحب|صاحبة].' },
  { id: 'sc_scholar', cat: 'start', type: 'scenario', icon: '🎓', price: 120, name: '[راجع|راجعة] من الابتعاث', desc: 'شهادة، ولهجة نصها إنجليزي، وأهل ينتظرون الهدايا.', minAge: 22 },
  { id: 'sc_broke', cat: 'start', type: 'scenario', icon: '💸', price: 120, name: '[ولد|بنت] تاجر مفلس', desc: 'الاسم كبير والحساب صفر، وعليك دين ورثته.', minAge: 18 },
  { id: 'sc_viral', cat: 'start', type: 'scenario', icon: '📸', price: 120, name: '[صرت مشهور|صرتي مشهورة] فجأة', desc: 'مقطع واحد وصار الكل يعرفك… والحين لازم [تعيش|تعيشين] على قده.', minAge: 14 },
  { id: 'sc_twins', cat: 'start', type: 'scenario', icon: '👶', price: 120, name: 'جاك توأم', desc: '[متزوج|متزوجة] وفجأة صار عندك توأم. النوم صار ذكرى.', minAge: 22 },
  { id: 'sc_newcity', cat: 'start', type: 'scenario', icon: '🚚', price: 120, name: '[انتقلت|انتقلتي] لمدينة ما [تعرف|تعرفين] فيها أحد', desc: 'بداية جديدة، وجيران جدد، وما فيه أحد يعرف سوالفك القديمة.', minAge: 18 },

  // حزم مواقف
  { id: 'pk_ramadan', cat: 'pack', type: 'pack', icon: '🌙', price: 200, name: 'حزمة رمضان والعيد', desc: '٦ مواقف: السحور، والعزايم، والعيدية، وكليجا العيد…' },
  { id: 'pk_office', cat: 'pack', type: 'pack', icon: '🏢', price: 200, name: 'حزمة الدوام', desc: '٦ مواقف: مدير جديد، واجتماع الساعة ٤، وزميل ياكل غداك…' },
  { id: 'pk_travel', cat: 'pack', type: 'pack', icon: '✈️', price: 200, name: 'حزمة السفر', desc: '٦ مواقف: شنطة ضايعة، ورحلة متأخرة، وهدايا العايلة…' },
  { id: 'pk_neighbors', cat: 'pack', type: 'pack', icon: '🏘️', price: 200, name: 'حزمة الجيران', desc: '٦ مواقف: سيارة قدام بابك، وكورة في الشباك، وجار يطبخ…' },
  { id: 'pk_cities', cat: 'pack', type: 'cities', icon: '🗺️', price: 100, name: 'مدن إضافية', desc: 'القطيف، ورابغ، والدرعية، وشقراء، والنماص، والوجه.' },

  // أدوات
  { id: 'undo', cat: 'tool', type: 'undo', icon: '↩️', price: 40, name: 'إعادة قرار', desc: '[ترجع|ترجعين] في قرار بعد ما [تشوف|تشوفين] نتيجته. مرة وحدة بس في كل حياة.', stack: true },
];

export const item = (id) => ITEMS.find((x) => x.id === id);

function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { owned: {}, undo: 0 }; } catch { return { owned: {}, undo: 0 }; } }
function store(s) { localStorage.setItem(STORE_KEY, JSON.stringify(s)); }

export const gemsNow = () => +(localStorage.getItem(GEMS_KEY) || 0);
export const owns = (id) => !!load().owned[id];
export const undoTokens = () => load().undo || 0;
export const ownedPacks = () => ITEMS.filter((x) => x.type === 'pack' && owns(x.id)).map((x) => x.id);
export const ownedAcc = () => ITEMS.filter((x) => x.type === 'acc' && owns(x.id));
export const ownedScenarios = () => ITEMS.filter((x) => x.type === 'scenario' && owns(x.id));

export function buy(id) {
  const it = item(id);
  if (!it) return { ok: false, why: 'ما لقينا الغرض' };
  const s = load();
  if (!it.stack && s.owned[id]) return { ok: false, why: 'عندك هذا من قبل' };
  const g = gemsNow();
  if (g < it.price) return { ok: false, why: `تحتاج ${it.price - g} جوهرة زيادة` };
  localStorage.setItem(GEMS_KEY, String(g - it.price));
  if (it.stack) s.undo = (s.undo || 0) + 1;
  else s.owned[id] = true;
  store(s);
  return { ok: true, it };
}

export function useUndo() {
  const s = load();
  if (!s.undo) return false;
  s.undo--;
  store(s);
  return true;
}
