/* えいごランド Service Worker（v2.10.3）
   GitHub Pages の Organization 配下では、同じオリジンの別アプリと Cache Storage を共有する。
   そのため、このアプリのキャッシュ名はすべて "eigoland-" で始める。
   ・eigoland-app-<版>  : アプリ本体（版を上げるたびに名前が変わる）
   ・eigoland-audio-v1  : 英単語の音声（アプリを更新しても残す）
   削除するのは「eigoland-app-」で始まる古いキャッシュと、このアプリの旧名「eigo-land-app-」だけ。
   ほかのアプリのキャッシュと、音声キャッシュは削除しない。 */
const APP_CACHE = 'eigoland-app-v2.10.3';
const AUDIO_CACHE = 'eigoland-audio-v1';
const APP_PREFIX = 'eigoland-app-';
const LEGACY_PREFIX = 'eigo-land-app-'; // v2.9.0 までのキャッシュ名（このアプリ専用）
const CORE = ['./', './index.html', './words.js', './emoji-pack.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

const scopeURL = new URL(self.registration.scope);
const AUDIO_PATH = new URL('./audio/', scopeURL).pathname;
const isAudio = url => url.pathname.startsWith(AUDIO_PATH);
/* 丸ごと保存できる応答だけキャッシュする（206 の部分応答やエラーは保存しない） */
const cacheable = res => res && res.ok && res.status === 200 && res.type === 'basic';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP_CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

/* 旧キャッシュに入っていた音声を、音声キャッシュへ移してから旧キャッシュを消す */
async function moveLegacyAudio(oldName, audio) {
  const old = await caches.open(oldName);
  for (const req of await old.keys()) {
    if (!isAudio(new URL(req.url))) continue;
    if (await audio.match(req)) continue;
    const res = await old.match(req);
    if (cacheable(res)) await audio.put(req, res);
  }
}

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const audio = await caches.open(AUDIO_CACHE);
    for (const name of await caches.keys()) {
      // 「eigoland-app-」「eigo-land-app-」で始まるもの以外（音声キャッシュ・別アプリ）には触れない
      const mine = name.startsWith(APP_PREFIX) || name.startsWith(LEGACY_PREFIX);
      if (!mine || name === APP_CACHE) continue;
      try { await moveLegacyAudio(name, audio); } catch (_) { /* 移せなくても削除は続ける（再生時に再取得できる） */ }
      await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) return;
  if (r.headers.has('range')) return; // 部分取得はブラウザーに任せる

  if (isAudio(url)) {
    // 音声：キャッシュ優先。なければ取得して保存
    e.respondWith((async () => {
      const audio = await caches.open(AUDIO_CACHE);
      const hit = await audio.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (cacheable(res)) e.waitUntil(audio.put(r, res.clone()).catch(() => {}));
      return res;
    })());
    return;
  }

  // アプリ本体：ネットワーク優先。成功したら保存、失敗したらキャッシュから返す
  e.respondWith((async () => {
    try {
      const res = await fetch(r);
      if (cacheable(res)) {
        const copy = res.clone(); // 返す前に複製する
        e.waitUntil(caches.open(APP_CACHE).then(c => c.put(r, copy)).catch(() => {}));
      }
      return res;
    } catch (err) {
      const hit = await caches.match(r, { cacheName: APP_CACHE }) || await caches.match(r, { cacheName: APP_CACHE, ignoreSearch: true });
      if (hit) return hit;
      if (r.mode === 'navigate') {
        const shell = await caches.match('./index.html', { cacheName: APP_CACHE });
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
