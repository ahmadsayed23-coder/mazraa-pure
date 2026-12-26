// OneSignal يشتغل من نفس الـ service worker، لأن المتصفح بيسمح بواحد بس لنفس المسار
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

// غيّر الرقم ده مع كل تحديث عشان التطبيق على الموبايلات يتحدث لوحده
const CACHE_NAME = 'mazraa-pure-v13';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './i18n.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // صفحات الموقع نفسه تتجاب جديدة دايمًا من غير كاش المتصفح (10 دقايق)، عشان أي تحديث يظهر على طول
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    fetch(e.request, own ? { cache: 'no-cache' } : undefined)
      // من غير نت: صفحات التطبيق (/products ...) بتفتح التطبيق المحفوظ
      .catch(() => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});

self.addEventListener('notificationclick', (e) => {
  if (!(e.notification.data && e.notification.data.local)) return; // إشعارات OneSignal بيتعامل معاها هو
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      if (list.length > 0) return list[0].focus();
      return clients.openWindow('./');
    })
  );
});
