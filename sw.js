/* ==========================================================================
   3D 魔方小助手 · Service Worker 全量离线缓存
   支持 GitHub Pages 子路径部署与 iPadOS Safari 离线/主屏幕运行
   ========================================================================== */

const CACHE_NAME = 'magic-cube-offline-v3';

const CORE_ASSETS = [
    './',
    './index.html',
    './styles.css',
    './app.js',
    './manifest.webmanifest',
    './icon-180.png',
    './icon-512.png',
    './vendor/three.min.js',
    './vendor/cube.min.js',
    './vendor/solve.min.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(CORE_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key.startsWith('magic-cube-offline-') && key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// 带超时的网络请求，避免弱网/假连 Wi-Fi 长时间卡顿
function fetchWithTimeout(request, timeoutMs = 2500) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Network timeout')), timeoutMs);
        fetch(request)
            .then(response => {
                clearTimeout(timer);
                resolve(response);
            })
            .catch(err => {
                clearTimeout(timer);
                reject(err);
            });
    });
}

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    // 第三方不可变库（vendor/*）和图标：缓存优先，离线与在线都秒开
    const isImmutable = url.pathname.includes('/vendor/') || url.pathname.endsWith('.png');
    if (isImmutable) {
        event.respondWith(
            caches.match(req, { ignoreSearch: true }).then(cached => {
                if (cached) return cached;
                return fetch(req).then(res => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
                    }
                    return res;
                });
            })
        );
        return;
    }

    // 页面导航与主代码（index.html / app.js / styles.css / manifest）：
    // 在线优先获取最新并刷新缓存；离线或弱网超时立即走本地缓存
    event.respondWith(
        fetchWithTimeout(req, 2500)
            .then(res => {
                if (res && res.ok) {
                    const copy = res.clone();
                    const cacheKey = req.mode === 'navigate' ? './index.html' : url.pathname;
                    caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, copy));
                }
                return res;
            })
            .catch(async () => {
                if (req.mode === 'navigate') {
                    const navCached = await caches.match('./index.html', { ignoreSearch: true });
                    if (navCached) return navCached;
                }
                const cached = await caches.match(req, { ignoreSearch: true });
                if (cached) return cached;
                throw new Error('Offline and not in cache');
            })
    );
});
