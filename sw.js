// 수학 타로 오프라인 도우미: 한 번 열면 인터넷이 끊겨도 열린다.
// 앱은 늘 새 판을 먼저 받아 보고(네트워크 먼저), 안 되면 저장해 둔 판을 연다.
const CACHE = "mtarot-v1";
const FILES = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === "navigate" ? "/" : r;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }   // 비밀번호 화면(401)은 저장하지 않는다
    else if (res.status === 401) return res;
    return res;
  }).catch(() => caches.match(key).then(m => m || caches.match("/"))));
});
