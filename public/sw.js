// Service Worker von Eramaster: macht die App offline nutzbar.
//
// Strategie:
//  - Seitenaufrufe: zuerst das Netz (immer die neueste Version), offline die gespeicherte App.
//  - /assets/* (Dateinamen mit Hash, ändern sich nie): aus dem Speicher, sonst Netz.
//  - Bilder/Karten von Wikimedia und die Schriften von Google: beim ersten Laden merken.
//  - Alles andere (Anmeldung, Cloud-Speicher von Firebase) bleibt unangetastet.

const CACHE = 'eramaster-v1';
const SHELL = ['/index.html', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/favicon-48.png'];
const RUNTIME_HOSTS = ['upload.wikimedia.org', 'thumb.wikimedia.org', 'fonts.googleapis.com', 'fonts.gstatic.com'];

// Der Server kann Dateien mit "Vary: Origin" markieren. Ohne ignoreVary würde eine gespeicherte
// Datei dann nicht wiedererkannt und die App bliebe offline weiß.
const MATCH = { ignoreVary: true };

const assetUrls = (html) => Array.from(new Set(html.match(/\/assets\/[^"')\s]+/g) || []));

// App-Hülle + alle Dateien, die die aktuelle index.html braucht, speichern.
async function precache() {
  const cache = await caches.open(CACHE);
  const res = await fetch('/index.html', { cache: 'no-cache' });
  if (!res.ok) return;
  const html = await res.clone().text();
  await cache.put('/index.html', res);
  await Promise.all(
    [...SHELL.slice(1), ...assetUrls(html)].map((url) => cache.add(url).catch(() => {}))
  );
}

// Alte /assets/-Dateien früherer Versionen entfernen.
async function pruneAssets(html) {
  const keep = new Set(assetUrls(html));
  const cache = await caches.open(CACHE);
  const keys = await cache.keys();
  await Promise.all(keys.map((req) => {
    const url = new URL(req.url);
    if (url.origin === self.location.origin && url.pathname.startsWith('/assets/') && !keep.has(url.pathname)) {
      return cache.delete(req, MATCH);
    }
    return null;
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Seitenaufruf (egal welche Route): immer die App ausliefern.
async function handleNavigation(event) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch('/index.html', { cache: 'no-cache' });
    if (res.ok) {
      const html = await res.clone().text();
      await cache.put('/index.html', res.clone());
      // fehlende Dateien der neuen Version nachladen, alte aufräumen (ohne die Antwort aufzuhalten)
      event.waitUntil((async () => {
        await Promise.all(assetUrls(html).map(async (url) => {
          if (!(await cache.match(url, MATCH))) await cache.add(url).catch(() => {});
        }));
        await pruneAssets(html);
      })());
      return res;
    }
  } catch {
    // offline → weiter unten aus dem Speicher
  }
  return (await cache.match('/index.html', MATCH)) || Response.error();
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, MATCH);
  if (hit) return hit;
  const res = await fetch(request);
  // "opaque" = fremde Herkunft ohne Einblick (Bilder/Schriften) – darf trotzdem gespeichert werden
  if (res.ok || res.type === 'opaque') cache.put(request, res.clone()).catch(() => {});
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, MATCH);
  const network = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone()).catch(() => {});
      return res;
    })
    .catch(() => hit || Response.error());
  return hit || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    const isFile = /\.[a-z0-9]+$/i.test(url.pathname); // z. B. ein direkt geöffnetes Bild
    if (request.mode === 'navigate' && !isFile) {
      event.respondWith(handleNavigation(event));
    } else if (url.pathname.startsWith('/assets/')) {
      event.respondWith(cacheFirst(request));
    } else if (url.pathname !== '/sw.js') {
      event.respondWith(staleWhileRevalidate(request));
    }
    return;
  }

  if (RUNTIME_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(request));
  }
  // alle anderen fremden Adressen (Firebase, Google-Anmeldung) gehen normal ins Netz
});
