// نخ بده — offline support
importScripts('./js/version.js');
const CACHE = 'nakh-bede-' + self.NB_VERSION;
// The board image is large; it is fetched after install, in the background, so it
// never competes with the first screen. (It is also cached the first time it is used.)
// The board image is fetched by the page itself (it picks the full or the lite size)
// and stored the first time it is used; nothing to prefetch here.
const LAZY = ['./assets/persian/loading/poster-default.webp', './assets/persian/scenes/bg-c.webp', './assets/persian/scenes/card-c.webp', './assets/persian/scenes/card-c1.webp', './assets/persian/scenes/card-c2.webp', './assets/persian/scenes/btn-c-ok.webp', './assets/persian/scenes/btn-c-no.webp', './assets/persian/scenes/orn.webp', './assets/persian/textures/kilim-band.webp', './assets/persian/textures/kilim-rug.webp', './assets/persian/textures/linen.webp', './assets/persian/textures/paper.webp', './assets/persian/backgrounds/home/base-v2-c.webp', './assets/persian/mode-cards/card-local-saadi.webp', './assets/persian/mode-cards/card-online-hafez.webp',
  './assets/persian/mode-cards/card-quick-khayyam.webp', './assets/persian/mode-cards/card-nakhchin-rumi.webp', './assets/persian/mode-cards/card-homo-parvin.webp', './assets/persian/mode-cards/card-daily-ferdowsi.webp',
  // the mode pictures of the local game setup (portrait phones)
  './assets/persian/icons/modes/general.webp', './assets/persian/icons/modes/proverbs.webp', './assets/persian/icons/modes/idioms.webp', './assets/persian/icons/modes/food.webp', './assets/persian/icons/modes/places.webp', './assets/persian/icons/modes/figures.webp', './assets/persian/icons/modes/movies.webp', './assets/persian/icons/modes/sports.webp', './assets/persian/icons/modes/animals.webp', './assets/persian/icons/modes/nowruz.webp', './assets/persian/icons/modes/yalda.webp', './assets/persian/icons/modes/kids.webp', './assets/persian/icons/modes/random.webp', './assets/persian/icons/modes/more.webp',
  // the knitted pawns of the Iran map and the cloth under them (portrait phones)
  './assets/persian/icons/pawns/knit-01.webp', './assets/persian/icons/pawns/knit-02.webp', './assets/persian/icons/pawns/knit-03.webp', './assets/persian/icons/pawns/knit-04.webp', './assets/persian/icons/pawns/knit-05.webp', './assets/persian/icons/pawns/knit-06.webp', './assets/persian/icons/pawns/knit-07.webp', './assets/persian/icons/pawns/knit-08.webp', './assets/persian/icons/pawns/knit-09.webp', './assets/persian/icons/pawns/knit-10.webp', './assets/persian/icons/pawns/cloth-normal.webp', './assets/persian/icons/pawns/cloth-special.webp',
  // the courtyard page of the teams (local game setup, portrait phones)
  './assets/persian/teams/corner-left.webp', './assets/persian/teams/corner-right.webp', './assets/persian/teams/corner-top.webp', './assets/persian/teams/cushion-01.webp', './assets/persian/teams/cushion-02.webp', './assets/persian/teams/cushion-03.webp', './assets/persian/teams/cushion-04.webp', './assets/persian/teams/cushion-05.webp', './assets/persian/teams/cushion-06.webp', './assets/persian/teams/cushion-07.webp', './assets/persian/teams/cushion-08.webp', './assets/persian/teams/cushion-09.webp', './assets/persian/teams/cushion-10.webp', './assets/persian/teams/pool.webp',
  // the page of the shop (portrait phones); the pictures of the things are stored when they are first seen, and those of the player's own things at every start
  './assets/persian/shop/ui/add.webp', './assets/persian/shop/ui/back.webp', './assets/persian/shop/ui/bag.webp', './assets/persian/shop/ui/card.webp', './assets/persian/shop/ui/cat.webp', './assets/persian/shop/ui/coin.webp', './assets/persian/shop/ui/coin2.webp', './assets/persian/shop/ui/cream.webp', './assets/persian/shop/ui/crown.webp', './assets/persian/shop/ui/fl-shop-l.webp', './assets/persian/shop/ui/fl-shop-r.webp', './assets/persian/shop/ui/gold.webp', './assets/persian/shop/ui/input.webp', './assets/persian/shop/ui/peacock.webp', './assets/persian/shop/ui/shop-hero.webp', './assets/persian/shop/ui/sp-l.webp', './assets/persian/shop/ui/sp-r.webp', './assets/persian/shop/ui/sun.webp', './assets/persian/shop/ui/tab0.webp', './assets/persian/shop/ui/tab1.webp', './assets/persian/shop/ui/tabbar.webp', './assets/persian/shop/ui/teal.webp',
  // the page of the friends (portrait phones); the rest of its look is the shop's
  './assets/persian/friends/badge-blue.webp', './assets/persian/friends/badge-green.webp', './assets/persian/friends/badge-plum.webp', './assets/persian/friends/badge-red.webp', './assets/persian/friends/badge-teal.webp', './assets/persian/friends/corner-l.webp', './assets/persian/friends/corner-r.webp', './assets/persian/friends/count.webp', './assets/persian/friends/hero.webp', './assets/persian/friends/panel.webp', './assets/persian/friends/rowline.webp', './assets/persian/friends/share.webp', './assets/persian/friends/trash.webp',
  // «آنلاین با دوستان» and the friends' waiting room (portrait phones); the rest of their look is the shop's
  './assets/persian/room/back.webp', './assets/persian/room/chk.webp', './assets/persian/room/cnt-l.webp', './assets/persian/room/cnt-r.webp', './assets/persian/room/cor-l.webp', './assets/persian/room/cor-r.webp', './assets/persian/room/creamy.webp', './assets/persian/room/door.webp', './assets/persian/room/gold.webp', './assets/persian/room/gro-l.webp', './assets/persian/room/gro-r.webp', './assets/persian/room/hero-home.webp', './assets/persian/room/hero-room.webp', './assets/persian/room/nakhi.webp', './assets/persian/room/rib-cloth.webp', './assets/persian/room/rib-mask.webp', './assets/persian/room/rib-rope.webp', './assets/persian/room/rope.webp', './assets/persian/room/ropeg.webp', './assets/persian/room/spr-l.webp', './assets/persian/room/spr-r.webp', './assets/persian/room/ticket.webp', './assets/persian/room/vine-l.webp', './assets/persian/room/vine-r.webp',
  // «بازی سریع» and the public waiting room (portrait phones)
  './assets/persian/quick/navy.webp', './assets/persian/quick/sky.webp',
  // the page of the modes and the board (local game setup, portrait phones)
  './assets/persian/setup/arrow-left.webp', './assets/persian/setup/arrow-right.webp', './assets/persian/setup/btn-back.webp', './assets/persian/setup/btn-menu.webp', './assets/persian/setup/btn-start.webp', './assets/persian/setup/card-mid-cream.webp', './assets/persian/setup/card-mid-teal.webp', './assets/persian/setup/card-side-cream.webp', './assets/persian/setup/card-side-teal.webp', './assets/persian/setup/card-tall-cream.webp', './assets/persian/setup/card-tall-teal.webp', './assets/persian/setup/cloth.webp', './assets/persian/setup/corner-1.webp', './assets/persian/setup/corner-2.webp', './assets/persian/setup/corner-3.webp', './assets/persian/setup/corner-4.webp', './assets/persian/setup/corner-5.webp', './assets/persian/setup/corner-6.webp', './assets/persian/setup/map-frame.webp', './assets/persian/setup/maps/ahvaz.webp', './assets/persian/setup/maps/bushehr.webp', './assets/persian/setup/maps/iran.webp', './assets/persian/setup/maps/isfahan.webp', './assets/persian/setup/maps/kerman.webp', './assets/persian/setup/maps/kermanshah.webp', './assets/persian/setup/maps/mashhad.webp', './assets/persian/setup/maps/sanandaj.webp', './assets/persian/setup/maps/shiraz.webp', './assets/persian/setup/maps/tehran.webp', './assets/persian/setup/maps/yazd.webp', './assets/persian/setup/mode-food.webp', './assets/persian/setup/mode-general.webp', './assets/persian/setup/mode-proverbs.webp', './assets/persian/setup/rope.webp', './assets/persian/setup/star.webp', './assets/persian/setup/tick.webp',
  // «کدوم درسته؟», «واژه‌باف», «گویش‌گرد» and «نخ‌کشی»
  './assets/persian/homo/cover.webp', './assets/persian/vajebaf/cover.webp', './assets/persian/vajebaf/dehkhoda.webp', './assets/persian/vajebaf/paper.webp', './assets/persian/vajebaf/weave.webp', './assets/persian/gooyesh/band.webp', './assets/persian/gooyesh/bushehr.webp', './assets/persian/gooyesh/cover.webp', './assets/persian/gooyesh/dashtestan.webp', './assets/persian/gooyesh/isfahan.webp', './assets/persian/gooyesh/kazerun.webp', './assets/persian/gooyesh/kerman.webp', './assets/persian/gooyesh/linen.webp', './assets/persian/gooyesh/mashhad.webp', './assets/persian/gooyesh/naser-khosrow.webp', './assets/persian/gooyesh/pin.webp', './assets/persian/gooyesh/shiraz.webp', './assets/persian/nakhkeshi/cover.webp', './assets/persian/nakhkeshi/nakhi-pull.webp', './assets/persian/nakhkeshi/night.webp', './assets/persian/nakhkeshi/pouria-pull.webp', './assets/persian/nakhkeshi/pouria-win.webp', './assets/persian/nakhkeshi/pouria.webp', './assets/persian/nakhkeshi/yard.webp', './assets/persian/mode-cards/card-vajebaf-dehkhoda.webp', './assets/persian/mode-cards/card-gooyesh-naser-khosrow.webp', './assets/persian/mode-cards/card-nakhkeshi-pouria.webp'];
const FONT_CACHE = 'nakh-bede-fonts-v1';
const CORE = [
  './', './index.html',
  './css/styles.css',
  './js/version.js', './js/data.js', './js/packs.js', './js/shopdata.js', './js/maps.js', './js/avatar.js', './js/wheel.js', './js/mapfx.js', './js/mapview.js', './js/setupview.js', './js/teamsview.js', './js/party.js', './js/shopview.js', './js/friendsview.js', './js/roomview.js', './js/quickview.js', './js/safety.js', './js/dailywords.js', './js/daily.js', './js/keys.js', './js/ui.js', './js/dailyview.js', './js/homodata.js', './js/homophones.js', './js/nakhchindata.js', './js/nakhchin.js', './js/nakhchinview.js', './js/wordrace.js', './js/extramodes.js', './js/modes/vajebaf.js', './js/modes/gooyesh.js', './js/modes/nakhkeshi.js', './js/account.js', './js/app.js', './js/firebase.js', './js/firebase-sdk.js',
  './assets/logo.webp', './assets/mascot.webp', './assets/mascot-laugh.webp', './assets/splash-base.webp', './assets/splash-full.webp', './assets/splash-dot-1.webp', './assets/splash-dot-2.webp', './assets/splash-dot-3.webp', './assets/persian/characters/nakhi-b-front.webp', './assets/persian/characters/nakhi-emblem-512.webp', './assets/persian/characters/nakhi-head-badge-128.webp',
  './assets/fonts/vazirmatn-arabic.woff2', './assets/fonts/vazirmatn-latin.woff2',
  './assets/fonts/lalezar-arabic.woff2', './assets/fonts/kufam-arabic.woff2', './assets/fonts/lalezar-latin.woff2',
  './assets/music/fun.mp3', './assets/card-back.webp', './assets/card-word.webp', './assets/card-action.webp',
  './manifest.webmanifest', './privacy.html',
  './icons/icon-96.png', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-192.png', './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // one missing file must not fail the whole install
      .then((c) => Promise.allSettled(CORE.map((u) => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => {
        caches.open(CACHE).then((c) => Promise.allSettled(LAZY.map((u) => c.add(new Request(u, { cache: 'reload' })))));
        return self.skipWaiting();
      })
  );
});

// the page asks which version took over, to know whether it must reload
self.addEventListener('message', (e) => {
  if (e.data === 'version' && e.ports && e.ports[0]) e.ports[0].postMessage(self.NB_VERSION);
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== FONT_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve from cache for an instant start, refresh in the background so the next
// launch picks up whatever was published since.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Google Fonts: keep a copy so the real typeface shows even on a weak connection
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          const live = fetch(req)
            .then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })
            .catch(() => hit);
          return hit || live;
        })
      )
    );
    return;
  }
  if (url.origin !== self.location.origin) return;   // Firebase stays online

  // Code and pages: ask the network first (bypassing the HTTP cache) so a new
  // version shows up on the very next open; fall back to the stored copy when
  // offline or slow. Images and other assets stay cache-first.
  const isCode = req.mode === 'navigate' || /\.(?:js|css|html|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    e.respondWith(
      caches.open(CACHE).then((cache) => {
        const live = fetch(req, { cache: 'no-cache' }).then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        });
        const timeout = new Promise((_, rej) => setTimeout(rej, 4000));
        return Promise.race([live, timeout]).catch(() =>
          cache.match(req, { ignoreSearch: true }).then((hit) => hit || live.catch(() => cache.match('./index.html')))
        );
      })
    );
    return;
  }

  e.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((hit) => {
        const live = fetch(req)
          .then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; })
          .catch(() => hit || cache.match('./index.html'));
        return hit || live;
      })
    )
  );
});
