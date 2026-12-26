// Keeps the whole game on the device, so that it plays with no connection.
const CACHE = "stickio-v3";
const SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];
// the voices and the music, so that they are there with no connection
const SOUNDS = ["fear1", "fear2", "victory", "die1", "die2", "die3", "fallen", "warlord-roar", "warlord-groan", "warlord-die"].map((n) => `/sounds/${n}.mp3`);
const MUSIC = ["phalanx", "last-stand", "victory"].map((n) => `/music/${n}.mp3`);
// the story's lines (app/components/story/lines.json)
const VOICES = "ask notnow mustsay tomorrow always walkwith look gold nothing told hear orange raiders takethem getaway staydown help no listen takeit onlygold toolate stayLow coming there again cart youare gone".split(" ").map((n) => `/voice/${n}.mp3`);
const BUILT = "/_next/static/"; // these never change: a new build gives them new names

// The page names the files it needs: fetch every one of them.
async function store(page) {
  const cache = await caches.open(CACHE);
  const html = await page.clone().text();
  await cache.put("/", page);
  const files = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g))];
  await Promise.all(files.map(async (file) => (await cache.match(file)) ?? cache.add(file).catch(() => {})));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll([...SHELL.slice(1), ...SOUNDS, ...MUSIC, ...VOICES]);
      await store(await fetch("/", { cache: "reload" }));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // The page: the newest when there is a connection, the kept one when there is not.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((page) => {
          if (page.ok && url.pathname === "/") event.waitUntil(store(page.clone()));
          return page;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }

  // Everything else: the kept copy of a built file, else the network, kept for next time.
  event.respondWith(
    (async () => {
      const kept = await caches.match(request);
      if (kept && (url.pathname.startsWith(BUILT) || /^\/(sounds|music|voice)\//.test(url.pathname))) return kept;
      try {
        const got = await fetch(request);
        if (got.ok && url.pathname.startsWith(BUILT)) (await caches.open(CACHE)).put(request, got.clone());
        return got;
      } catch (error) {
        if (kept) return kept;
        throw error;
      }
    })(),
  );
});
