const CACHE = 'verulam-sleep-lab-v5';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './samples/night-a-hidden-leak-uars.edf',
  './samples/night-a-o2ring.csv',
  './samples/night-b-aero-controlled.edf',
  './samples/night-b-o2ring.csv',
  './samples/slp60-physionet-psg.edf',
  './samples/resmed-sd-demo/STR.edf',
  './samples/resmed-sd-demo/DATALOG/20261226/20261226_230000_BRP.edf',
  './samples/resmed-sd-demo/DATALOG/20261226/20261226_230000_PLD.edf',
  './samples/resmed-sd-demo/DATALOG/20261226/20261226_230000_EVE.edf',
  './samples/resmed-sd-demo/apple-health-sample.xml',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); void caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); void caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => Response.error())),
  );
});
