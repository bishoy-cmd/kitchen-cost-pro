/* Kitchen Cost Pro - Service Worker بسيط.
   الشبكة أولًا دائمًا (عشان التحديثات تظهر فورًا ومفيش بيانات قديمة)،
   والنسخة المخزّنة بتُستخدم فقط لو النت قطع، عشان التطبيق يفتح بدل صفحة بيضاء.
   لا يخزّن أي طلبات لقاعدة البيانات (Supabase) ولا الصور المرفوعة. */
const CACHE = 'kcp-shell-v10';
const SHELL = ['./', './index.html', './app.js', './recipes.js', './inventory.js', './sales.js', './xlsx.js', './admin.js', './ops.js', './dish.js', './control.js', './fin.js', './fin2.js', './cater.js','./analytics.js', './qr.js', './orders.js', './ops2.js', './menu.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const lib = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'].includes(u.hostname);   // مكتبات ثابتة: تتخزّن عشان الكاشير يفتح بدون نت
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !lib)) return;     // الاتصال بـ Supabase مباشر دايمًا
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
