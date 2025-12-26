const CACHE_NAME = "handdetectorcodex-cache-v6";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./kawaii-raiden.html",
  "./styles.css",
  "./app/main.js",
  "./app/camera.js",
  "./app/sw-register.js",
  "./app/ui/dropdown.js",
  "./app/ui/toast.js",
  "./app/ui/fps.js",
  "./app/ui/posture-indicator.js",
  "./app/gesture/recognizer.js",
  "./app/gesture/hand-state.js",
  "./app/gesture/labels.js",
  "./app/gesture/ok.js",
  "./app/gesture/grasp.js",
  "./app/gesture/draw.js",
  "./vendor/mediapipe/tasks-vision/vision_bundle.mjs",
  "./vendor/mediapipe/tasks-vision/wasm/vision_wasm_internal.js",
  "./vendor/mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm",
  "./vendor/mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js",
  "./vendor/mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm",
  "./game/main.js",
  "./game/sprites.js",
  "./game/math.js",
  "./game/input/keyboard.js",
  "./game/input/pointer.js",
  "./game/input/hand-actions.js",
  "./game/ui/posture-badge.js",
  "./game/raiden/game.js",
  "./game/raiden/render.js",
  "./game/raiden/stages.js",
  "./game/raiden/weapons.js",
  "./svgdraw/postures/open.svg",
  "./svgdraw/postures/fist.svg",
  "./svgdraw/postures/victory.svg",
  "./svgdraw/postures/thumbsUp.svg",
  "./svgdraw/postures/thumbsDown.svg",
  "./svgdraw/postures/pointingUp.svg",
  "./svgdraw/postures/iLoveYou.svg",
  "./svgdraw/postures/ok.svg",
  "./svgdraw/postures/grasp.svg",
  "./svgdraw/postures/unknown.svg",
  "./assets/gesture_recognizer.task",
];

const CACHEABLE_EXT = /\.(?:js|mjs|css|html|wasm|task|svg)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(CORE_ASSETS);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => (key === CACHE_NAME ? null : caches.delete(key))),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (!event.data || typeof event.data !== "object") return;
  if (event.data.type === "refresh-cache") {
    event.waitUntil(refreshCache());
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (!req || req.method !== "GET") return;

  const url = new URL(req.url);
  const isNavigate = req.mode === "navigate";
  const shouldCache =
    isNavigate ||
    req.destination === "script" ||
    req.destination === "style" ||
    req.destination === "worker" ||
    CACHEABLE_EXT.test(url.pathname);

  if (!shouldCache) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      if (isNavigate) {
        const cached = await cache.match(req, { ignoreSearch: true });
        const fallback = await cache.match("./index.html");
        try {
          const fresh = await fetch(req);
          if (fresh && (fresh.ok || fresh.type === "opaque")) {
            cache.put(req, fresh.clone());
          }
          return fresh;
        } catch {
          return cached || fallback || new Response("Offline", { status: 503 });
        }
      }

      const cached = await cache.match(req, { ignoreSearch: true });
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(fetchPromise);
        return cached;
      }

      const fresh = await fetchPromise;
      return fresh || new Response("Offline", { status: 503 });
    })(),
  );
});

async function refreshCache() {
  const cache = await caches.open(CACHE_NAME);
  const requests = await cache.keys();

  await Promise.allSettled(
    requests.map(async (req) => {
      try {
        const res = await fetch(req, { cache: "no-store" });
        if (res && (res.ok || res.type === "opaque")) await cache.put(req, res);
      } catch {}
    }),
  );
}
