// يشغّل اللعبة بدون إنترنت. يجيب الأحدث من الشبكة أول، وإذا ما فيه شبكة يفتح المحفوظ.
const CACHE = 'lkm-v67';
const FILES = ['./', 'index.html', 'manifest.json', 'css/style.css', 'js/app.js', 'js/data.js', 'js/avatar.js', 'js/text.js', 'js/analysis.js', 'js/past.js', 'js/life/engine.js', 'js/life/events.js', 'js/life/endings.js', 'js/life/ui.js', 'js/life/roasts.js', 'js/album.js', 'js/tasks.js', 'js/tasksui.js', 'js/life/choices.js', 'js/life/dreams.js', 'js/life/finale.js', 'js/store.js', 'js/storeui.js', 'js/life/packs.js', 'js/life/scenarios.js', 'js/life/acttext.js', 'js/chapters/bath.js',
  'js/chapters/grocery.js', 'js/chapters/football.js', 'js/chapters/bike.js', 'js/chapters/bus.js', 'js/chapters/market.js', 'js/chapters/rope.js', 'js/chapters/kitchen.js', 'js/chapters/boss.js', 'js/chapters/school.js', 'js/chapters/quiz.js', 'js/chapters/radio.js', 'js/chapters/science.js', 'js/chapters/planner.js', 'js/chapters/finals.js', 'js/chapters/canteen.js', 'js/chapters/monitor.js', 'js/chapters/sadu.js', 'js/chapters/library.js', 'js/chapters/hs.js', 'js/chapters/week.js', 'js/chapters/tracks.js', 'js/chapters/drive.js', 'js/chapters/camp.js', 'js/chapters/shop.js', 'js/chapters/admit.js', 'js/chapters/uni.js', 'js/chapters/reg.js', 'js/chapters/group.js', 'js/chapters/online.js', 'js/chapters/cook.js', 'js/chapters/event.js', 'js/chapters/defense.js', 'js/chapters/job.js', 'js/chapters/interview.js', 'js/chapters/inbox.js', 'js/chapters/sheet.js', 'js/chapters/commute.js', 'js/chapters/party.js', 'js/chapters/review.js', 'js/chapters/home.js', 'js/chapters/shopping.js', 'js/chapters/furnish.js', 'js/chapters/gathering.js', 'js/chapters/fix.js', 'js/chapters/garden.js', 'js/chapters/eid.js', 'js/chapters/old.js', 'js/chapters/memories.js', 'js/chapters/stories.js', 'js/chapters/meds.js', 'js/chapters/domino.js', 'js/chapters/album.js', 'js/chapters/legacy.js', 'js/sfx.js', 'js/journey.js', 'js/lifelink.js', 'js/verdict.js', 'js/help.js', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // no-cache: يتأكد من السيرفر كل مرة بدل نسخة المتصفح القديمة
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
