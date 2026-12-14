// sw.js — เก็บหน้าเว็บไว้ในเครื่อง ให้เปิดได้แม้สัญญาณเน็ตไม่ดี (เช่น ช่วงน้ำท่วม)
const CACHE = "welfare-check-v8";
const FILES = ["./", "./index.html", "./rules.js", "./manifest.json", "./logo.webp", "./bg-mayor.webp", "./bg-office.webp", "./bg-prang.webp", "./bg-church.webp", "./bg-mosque.webp", "./bg-portuguese.webp", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// ลองโหลดจากเน็ตก่อน ถ้าไม่ได้ค่อยใช้ของที่เก็บไว้
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
