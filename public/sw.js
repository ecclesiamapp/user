/* eslint-disable no-restricted-globals */
/**
 * Service Worker Leve (PWA Offline Read-Only) — Ecclesiam App
 * TASK-57: Estratégia stale-while-revalidate restrita a páginas e mídias públicas.
 * Bloqueia expressamente rotas administrativas, autenticação, Área do Fiel (/meu-espaco) e mutações.
 */

const CACHE_VERSION = 'ecclesiam-public-v8';

function isLocalDevelopmentHost() {
  const host = self.location && self.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
}

const PRECACHE_ASSETS = [
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
];

const BLOCKED_PATH_PREFIXES = [
  '/acesso-piloto',
  '/admin',
  '/login',
  '/meu-espaco',
  '/api/pilot-access',
  '/api/admin',
  '/api/auth',
  '/api/upload',
  '/api/notifications',
  '/api/dizimo',
  '/api/secretaria',
  '/_next/webpack-hmr',
];

const ALLOWED_PUBLIC_PAGE_PREFIXES = [
  '/agenda-liturgica',
  '/avisos',
  '/comunidades',
  '/folhetos',
  '/historia',
  '/horarios',
  '/noticias',
  '/mensagens',
  '/programacao',
  '/movimentos',
  '/dizimo',
  '/instalar',
  '/privacidade',
];

const ALLOWED_PUBLIC_ASSET_PREFIXES = [
  '/_next/static/',
  '/images/',
  '/icon-',
  '/manifest.webmanifest',
];

function isBlockedPath(pathname) {
  return BLOCKED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isCacheablePublicRequest(request, url) {
  if (!request || request.method !== 'GET') return false;
  if (url.origin !== self.location.origin) return false;

  const { pathname, search } = url;

  if (isBlockedPath(pathname)) return false;

  // Nunca cacheia URLs com parâmetros de token/sessão/callback
  if (/[?&](code|token|access_token|refresh_token|next)=/i.test(search)) {
    return false;
  }

  // Nunca cacheia hot-update de dev
  if (pathname.includes('hot-update')) return false;

  // Rota inicial pública e API pública de liturgia diária
  if (pathname === '/' || pathname === '/api/liturgia') {
    return true;
  }

  // Páginas públicas de leitura (Home, Agenda, Comunidades, História, Folhetos etc.)
  if (
    ALLOWED_PUBLIC_PAGE_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return true;
  }

  // Assets estáticos públicos e folhetos PDF
  if (
    ALLOWED_PUBLIC_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    pathname.endsWith('.pdf') ||
    pathname.endsWith('.webp') ||
    pathname.endsWith('.png')
  ) {
    return true;
  }

  return false;
}

function isResponseCacheable(response) {
  if (!response || !response.ok || response.status !== 200) return false;
  if (response.type === 'opaque' || response.type === 'error') return false;

  const cacheControl = (response.headers && response.headers.get('cache-control')) || '';
  if (/\b(no-store|private)\b/i.test(cacheControl)) {
    return false;
  }

  if (response.headers && response.headers.get('set-cookie')) {
    return false;
  }

  return true;
}

self.addEventListener('install', (event) => {
  if (isLocalDevelopmentHost()) {
    event.waitUntil(self.skipWaiting());
    return;
  }
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) =>
              isLocalDevelopmentHost()
                ? key.startsWith('ecclesiam-public-')
                : key.startsWith('ecclesiam-public-') && key !== CACHE_VERSION
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isNavigationRequest(request) {
  if (request.mode === 'navigate') return true;
  const accept = (request.headers && request.headers.get('accept')) || '';
  return accept.includes('text/html');
}

function offlineFallbackResponse() {
  return new Response('Sem conexão com a internet no momento.', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.type === 'opaqueredirect') {
      return networkResponse;
    }
    if (isResponseCacheable(networkResponse)) {
      cache.put(request, networkResponse.clone()).catch(() => undefined);
    }
    return networkResponse;
  } catch {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    const homeFallback = await cache.match('/');
    if (homeFallback) return homeFallback;

    return offlineFallbackResponse();
  }
}

async function cacheFirstStatic(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cachedResponse = await cache.match(request);
  if (cachedResponse) return cachedResponse;

  try {
    const networkResponse = await fetch(request);
    if (isResponseCacheable(networkResponse)) {
      cache.put(request, networkResponse.clone()).catch(() => undefined);
    }
    return networkResponse;
  } catch {
    return offlineFallbackResponse();
  }
}

async function staleWhileRevalidateAsset(event, request) {
  const cache = await caches.open(CACHE_VERSION);
  const cachedResponse = await cache.match(request);

  const networkPromise = fetch(request)
    .then((networkResponse) => {
      if (isResponseCacheable(networkResponse)) {
        cache.put(request, networkResponse.clone()).catch(() => undefined);
      }
      return networkResponse;
    })
    .catch(() => null);

  if (cachedResponse) {
    event.waitUntil(networkPromise);
    return cachedResponse;
  }

  const freshResponse = await networkPromise;
  return freshResponse || offlineFallbackResponse();
}

self.addEventListener('fetch', (event) => {
  // Bypass total de cache em desenvolvimento local (evita chunks stale do Webpack/Next.js)
  if (isLocalDevelopmentHost()) {
    return;
  }

  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Bypass completo para rotas bloqueadas (/admin, /login, /meu-espaco, /api/admin) e não-GET
  if (!isCacheablePublicRequest(request, url)) {
    return;
  }

  // 1. Navegações HTML sempre usam Network-First para evitar versão desatualizada no mobile
  if (isNavigationRequest(request)) {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  // 2. Chunks estáticos com hash imutável usam Cache-First
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirstStatic(request));
    return;
  }

  // 3. Mídias públicas, PDFs e API pública de liturgia usam Stale-While-Revalidate
  event.respondWith(staleWhileRevalidateAsset(event, request));
});
