/* ==========================================================================
   3D 魔方小助手 · Service Worker 全量离线缓存 + 联网自动热更新
   支持 GitHub Pages 子路径部署与 iPadOS Safari 离线/主屏幕运行
   ========================================================================== */

const APP_VERSION = 'v4';
const CACHE_NAME = `magic-cube-offline-${APP_VERSION}`;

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
            .then(async cache => {
                // 使用 cache: 'reload' 绕过浏览器/CDN旧HTTP缓存，确保拿到真正的最新版本
                await Promise.all(
                    CORE_ASSETS.map(async url => {
                        const req = new Request(url, { cache: 'reload' });
                        const res = await fetch(req);
                        if (res && res.ok) {
                            await cache.put(url, res);
                        }
                    })
                );
            })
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

self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// 带超时的网络请求，避免弱网/假连 Wi-Fi 长时间卡顿
function fetchWithTimeout(input, init, timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Network timeout')), timeoutMs);
        fetch(input, init)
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
                        caches.open(CACHE_NAME).then(cache => cache.put(url.pathname, copy));
                    }
                    return res;
                });
            })
        );
        return;
    }

    // 页面导航与主代码（index.html / app.js / styles.css / manifest）：
    // 在线时绕过 HTTP 旧缓存拉取最新并刷新离线缓存；离线或弱网超时立即走本地缓存
    event.respondWith(
        fetchWithTimeout(req.url, { cache: 'no-cache' }, 3000)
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
