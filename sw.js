// Keeps the game playable offline, and quick to open: every file comes from the device first, and is checked against the
// network behind the scenes for the next visit. A new CACHE name brings a new version in one go together with VERSION in index.html.
const CACHE = 'ninja-v41-balance';
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const FILES = [
  'menu/stand-crane.webp', 'menu/stand-dragon.webp', 'menu/stand-eclipse.webp', 'menu/stand-ember.webp', 'menu/stand-gold.webp', 'menu/stand-jade.webp', 'menu/stand-lionheart.webp', 'menu/stand-panda.webp', 'menu/stand-paw.webp', 'menu/stand-rush.webp', 'menu/stand-samurai.webp', 'menu/stand-scarab.webp', 'menu/stand-scout.webp', 'menu/stand-shadow.webp',
  'tribe.js', 'menu/tribe-night.webp', 'menu/tribe-fire.webp', 'menu/tribe-forest.webp', 'menu/tribe-snow.webp', 'menu/tribe-whale.webp', 'menu/tribe-phoenix.webp', 'menu/tribe-turtle.webp', 'menu/tribe-tiger.webp',
  'beasts/tiger.bin', 'beasts/phoenix.bin', 'beasts/turtle.bin', 'beasts/whale.bin', 'menu/arm-beast-dragon.webp', 'menu/arm-beast-tiger.webp', 'menu/arm-beast-phoenix.webp', 'menu/arm-beast-turtle.webp', 'menu/arm-beast-whale.webp',
  'mystic.js', 'menu/lead-jade.webp', 'menu/tok-jade.webp', 'menu/lead-lionheart.webp', 'menu/tok-lionheart.webp', 'menu/lead-eclipse.webp', 'menu/tok-eclipse.webp',
  './', 'index.html', 'manifest.webmanifest', 'i18n.js', 'manga.js', 'pwa.js', 'audio.js', 'music.js', 'ninja.js', 'hero.js', 'ink.js', 'enhancedGraphics.js', 'dragon.js', 'foes.js', 'cities.js', 'guide.js', 'stage.js', 'market.js', 'actor.js', 'duel.js', 'gear.js', 'worlds.js', 'mage.js', 'spirit.js', 'beasts.js', 'cosmic.js', 'upgrades.js', 'chest.js', 'ember.js', 'wardrobe5.js', 'weapons.js', 'race.js', 'ladder.js', 'ceremony.js', 'contracts.js', 'progress.js',
  'fonts/dela-ja.woff2', 'fonts/dela-latin-ext.woff2', 'fonts/dela-latin.woff2', 'fonts/fonts.css', 'fonts/rubik-hebrew-italic.woff2', 'fonts/rubik-hebrew.woff2', 'fonts/rubik-latin-ext-italic.woff2', 'fonts/rubik-latin-ext.woff2', 'fonts/rubik-latin-italic.woff2', 'fonts/rubik-latin.woff2',
  'icons/logo-192.png', 'icons/logo-512.png', 'icons/logo-apple-180.png',
  'menu/arm-sword-flame.webp', 'menu/arm-sword-staff.webp', 'menu/arm-sword-axe.webp', 'menu/arm-sword-sun.webp', 'menu/arm-sword-scythe.webp', 'menu/arm-sword-ice.webp', 'menu/arm-sword-maul.webp', 'menu/arm-sword-crane.webp', 'menu/arm-sword-bolt.webp', 'menu/arm-star-kunai.webp', 'menu/arm-star-venom.webp', 'menu/arm-star-feather.webp', 'menu/arm-star-boomerang.webp', 'menu/arm-star-plasma.webp', 'menu/arm-star-shadow.webp', 'menu/arm-star-fireball.webp', 'menu/arm-star-magma.webp', 'menu/arm-sword-fan.webp', 'menu/arm-sword-claw.webp', 'menu/arm-star-crescent.webp', 'menu/guide-hi.webp', 'menu/guide-point.webp', 'menu/guide-cheer.webp', 'menu/lead-kitsune.webp', 'menu/lead-rabbit.webp', 'menu/lead-owl.webp', 'menu/tok-kitsune.webp', 'menu/tok-rabbit.webp', 'menu/tok-owl.webp', 'menu/lead-classic-fire.webp', 'menu/lead-classic-forest.webp', 'menu/lead-classic-night.webp', 'menu/lead-classic-snow.webp', 'menu/lead-cyber.webp', 'menu/lead-dragon.webp', 'menu/lead-ember.webp', 'menu/lead-scout.webp', 'menu/lead-scarab.webp', 'menu/lead-rush.webp', 'menu/lead-paw.webp', 'menu/lead-crane.webp', 'menu/lead-frost.webp', 'menu/lead-guard.webp', 'menu/lead-pharaoh.webp', 'menu/lead-phoenix.webp', 'menu/lead-gold.webp', 'menu/lead-panda.webp', 'menu/lead-samurai.webp', 'menu/lead-shadow.webp', 'menu/home.webp', 'menu/map.webp', 'menu/race.webp', 'menu/shop.webp', 'menu/locker.webp', 'menu/tok-classic-fire.webp', 'menu/tok-classic-forest.webp', 'menu/tok-classic-night.webp', 'menu/tok-classic-snow.webp', 'menu/tok-cyber.webp', 'menu/tok-dragon.webp', 'menu/tok-ember.webp', 'menu/tok-scout.webp', 'menu/tok-scarab.webp', 'menu/tok-rush.webp', 'menu/tok-paw.webp', 'menu/tok-crane.webp', 'menu/tok-frost.webp', 'menu/tok-guard.webp', 'menu/tok-pharaoh.webp', 'menu/tok-phoenix.webp', 'menu/tok-gold.webp', 'menu/tok-panda.webp', 'menu/tok-samurai.webp', 'menu/tok-shadow.webp', 'menu/trophy.webp',
  'one-promise/index.html','one-promise/05.webp', 'one-promise/08.webp','one-promise/0.webp','one-promise/1.webp','one-promise/2.webp','one-promise/s1.webp','one-promise/s2.webp','one-promise/s3.webp','one-promise/s4.webp','one-promise/s5.webp','one-promise/s6.webp','one-promise/s7.webp','one-promise/s8.webp','one-promise/s9.webp','one-promise/s10.webp',
  CDN + 'build/three.module.min.js', CDN + 'examples/jsm/utils/BufferGeometryUtils.js', CDN + 'examples/jsm/geometries/RoundedBoxGeometry.js'
];

// no-cache: ask the server whether each file changed, and never trust the browser's own older copy
const fresh = f => new Request(f, { cache: 'no-cache' });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => f.startsWith(CDN) ? f : fresh(f)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ninja-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const keep = async (key, res) => { const copy = res.ok && res.clone(); if (copy && await caches.has(CACHE)) await (await caches.open(CACHE)).put(key, copy); return res; };
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || req.headers.has('range')) return;
  if (url.origin === location.origin) {
    const key = url.origin + url.pathname, load = () => fetch(fresh(key)).then(r => keep(key, r));
    e.respondWith(caches.match(key, { cacheName: CACHE }).then(hit => {
      if (!hit) return load(); e.waitUntil(load().catch(() => { })); return hit;
    }));
  }
  else if (url.hostname === 'cdn.jsdelivr.net') e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => keep(req, r))));
});
