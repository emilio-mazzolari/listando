const CACHE_NAME = "lista-spesa-cache-v428";
const API_CACHE  = "lista-spesa-api-v428";

const FILES = [
  "/manifest.json",
  "/logolistando.png",
  "/logolistando-192.png",
  "/icon-pwa-192.png",
  "/icon-pwa-512.png",
  "/favicon-32.png",
  "/favicon-16.png",
  "/index.html",
  "/login.html",
  "/canzoni.html",
  "/debiti.html",
  "/desideri.html",
  "/faccende.html",
  "/film.html",
  "/foto.html",
  "/foto_album.html",
  "/hobby.html",
  "/libri.html",
  "/luoghi.html",
  "/note.html",
  "/password.html",
  "/profilo.html",
  "/ricette.html",
  "/giochi.html",
  "/listando-ui.js",
  "/giochi-parole.js",
  "/giochi-arcade.css",
  "/giochi-arcade.js",
  "/giochi-quattro.js",
  "/giochi-panico.js",
  "/giochi-chi.js",
  "/giochi-mimo.js",
  "/giochi-giallo.js",
  "/giochi-hub.js",
  "/giochi-multi.js",
  "/giochi-cassaforte.js",
  "/giochi-srv.js",
  "/giochi-collegamento.js",
  "/giochi-memory-arte.js",
  "/giochi-memory.js",
  "/giochi-mondi-carte.js",
  "/giochi-mondi-arte.js",
  "/giochi-mondi.js",
  "/giochi-tombola.js",
  "/giochi-beat.js",
  "/giochi-lupus-arte.js",
  "/giochi-lupus.js",
  "/giochi-lupus-tavolo.js",
  "/trova.js",
  "/risparmi.html",
  "/spesa.html",
  "/spesa_prodotti.html",
  "/spese_viaggio.html",
  "/todo.html",
  "/utenze.html",
  "/valigia.html",
  "/valigia_elencocose.html",
  "/satispay-logo.webp",
  "/linear-logo.png",
  "/bestshopping-logo.png",
  "/rigoni-logo.jpg",
  "/wordans-logo.svg",
  "/vendita.html",
  "/regali.html",
  "/abbonamenti.html",
  "/scadenze.html",
  "/tessere.html",
  "/piante.html",
  "/sport.html",
  "/documenti.html",
  "/auth-bridge.html",
  "/etichette.html",
  "/admin.html",
  "/fitness.html",
  "/sidebar.js",
];

/* INSTALL — cache: 'reload' bypassa HTTP cache e prende i file freschi dalla rete */
self.addEventListener("install", (event) => {
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(FILES.map(url =>
        fetch(new Request(url, { cache: 'reload' }))
          .then(r => { if (r.ok) cache.put(url, r); })
          .catch(() => {})
      ))
    )
  );
});

/* ACTIVATE */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.map(k => (k !== CACHE_NAME && k !== API_CACHE) ? caches.delete(k) : null)
      ))
      .then(() => self.clients.claim())
  );
});

/* FETCH */
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // POST/PATCH/DELETE e API Vercel: nessuna intercettazione (non sono cacheabili)
  if (event.request.method !== 'GET' ||
      (url.hostname === self.location.hostname && (url.pathname.startsWith('/api/') || url.pathname.startsWith('/annuncio/')))) {
    return;
  }

  // Supabase REST API — GET: network first, cache come fallback offline
  if (url.hostname === 'eejdpophfxsrqdvsucye.supabase.co' &&
      url.pathname.startsWith('/rest/v1/') &&
      event.request.method === 'GET') {
    event.respondWith(
      caches.open(API_CACHE).then(cache =>
        fetch(event.request)
          .then(response => {
            if (response.ok) cache.put(event.request, response.clone());
            return response;
          })
          .catch(() => cache.match(event.request).then(r => r || Response.error()))
      )
    );
    return;
  }

  // Risorse esterne (CDN, auth Supabase, ecc.): solo network
  if (url.hostname !== self.location.hostname) {
    event.respondWith(fetch(event.request).catch(() => Response.error()));
    return;
  }

  // Pagine e codice dell'app (html, js, css, json): prima la rete, così si vede sempre l'ultima versione.
  // Se la rete non risponde entro 4 secondi o manca la connessione, si usa la copia salvata.
  const codice = event.request.mode === 'navigate' || /\.(html|js|css|json)$/.test(url.pathname) || url.pathname === '/';
  if (codice) {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache => {
        const rete = fetch(event.request).then(response => {
          if (response.ok) cache.put(event.request, response.clone());
          return response;
        });
        const attesa = new Promise(res => setTimeout(res, 4000));
        return Promise.race([rete.catch(() => null), attesa.then(() => null)]).then(r => {
          if (r) return r;
          return cache.match(event.request, { ignoreSearch: false })
            .then(c => c || cache.match(url.pathname))
            .then(c => c || rete.catch(() => Response.error()));
        });
      })
    );
    return;
  }

  // Immagini e altri file: cache first + aggiornamento in background
  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(event.request).then(cached => {
        const networkFetch = fetch(event.request).then(response => {
          if (response.ok) cache.put(event.request, response.clone());
          return response;
        }).catch(() => null);
        return cached || networkFetch;
      })
    )
  );
});

/* PUSH */
self.addEventListener("push", (event) => {
  let data = { title: "Listando", body: "", url: "/todo.html" };
  try { data = event.data.json(); } catch (e) {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/logolistando.png",
      badge: "/logolistando.png",
      tag: data.tag || ("listando-" + Date.now()),
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: data.vibrate || [200, 100, 200],
      data: { url: data.url || "/todo.html" },
    })
  );
});

/* NOTIFICATION CLICK */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/todo.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const existing = list.find((c) => c.url.includes("listando") || c.url.endsWith("/"));
      if (existing) { existing.focus(); existing.navigate(url); }
      else clients.openWindow(url);
    })
  );
});
