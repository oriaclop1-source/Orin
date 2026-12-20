/* Service worker: offline cache + background exam reminders (Android Chrome periodic sync). */
const V = 'yud-v4';
const ASSETS = ['./', 'index.html', 'app.js', 'data.js', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'yud-state').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// network first (schedule updates), cache fallback (offline)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(ca => ca.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});

const getState = async () => { try { const r = await (await caches.open('yud-state')).match('state'); return r ? r.json() : {}; } catch { return {}; } };
const putState = async s => (await caches.open('yud-state')).put('state', new Response(JSON.stringify(s)));

self.addEventListener('message', e => { if (e.data?.type === 'state') putState(e.data); });

async function check() {
  try { importScripts('data.js'); } catch { }
  const s = await getState();
  s.notified ||= {};
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const list = (self.SCHEDULE || []).concat(s.custom || []).filter(e => ['exam', 'quiz', 'task'].includes(e.kind) && !(s.hidden || {})[e.id]);
  for (const e of list) {
    const [y, m, d] = e.date.split('-').map(Number);
    const n = Math.round((new Date(y, m - 1, d) - today) / 864e5);
    if (![0, 1, 3].includes(n) || ((s.done || {})[e.id] && n > 0)) continue;
    const k = e.id + ':' + n; if (s.notified[k]) continue;
    s.notified[k] = 1;
    let t = e.title; const rn = (s.rename || {})[e.subject]; if (rn && /אשכול/.test(t)) t = t.replace(/אשכול [אב]/, rn);
    await self.registration.showNotification(n === 0 ? `היום: ${t} 🍀` : n === 1 ? `מחר: ${t}` : `עוד 3 ימים: ${t}`,
      { body: n === 0 ? 'בהצלחה!' : 'לחץ לעוזר האישי', icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'he', tag: k, data: { url: './#exam/' + e.id } });
  }
  await putState(s);
}
self.addEventListener('periodicsync', e => { if (e.tag === 'exam-check') e.waitUntil(check()); });

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) { c.navigate(url); return c.focus(); }
    return clients.openWindow(url);
  }));
});
