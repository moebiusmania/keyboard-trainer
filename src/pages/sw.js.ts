// Service worker: makes the site installable and playable offline.
// VERSION and PRECACHE are filled in by astro.config.mjs at the end of the build, when the
// names of all the published files are known: they change (and installed apps update their
// offline copy) only when something is deployed.
import type { APIRoute } from "astro";

const body = `const VERSION = "__VERSION__";
// The caches are shared by every site on the same domain (e.g. all the projects on
// user.github.io): only the ones starting with this prefix belong to this app
const PREFIX = "tasto-dopo-tasto-";
const CACHE = PREFIX + VERSION;
const PRECACHE = "__PRECACHE__";
// How long a page can wait for a slow network, if there is a saved copy
const PATIENCE = 3000;

// Styles, scripts and fonts have a hash of their content in the name: they never change
const isHashed = (path) => path.includes("/_astro/");

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // "reload" skips the HTTP cache, so the new version never saves old files
      .then((cache) => cache.addAll(
        PRECACHE.map((path) => new Request(path, { cache: isHashed(path) ? "default" : "reload" })),
      ))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

/** From the network, saving a copy; "no-cache" so the HTTP cache cannot give back an old file */
async function fromNetwork(event, cache, options) {
  const response = await fetch(event.request, options);
  if (response.ok && !new URL(event.request.url).search) {
    const copy = response.clone();
    event.waitUntil(cache.put(event.request, copy).catch(() => {}));
  }
  return response;
}

async function hashedFile(event) {
  const cache = await caches.open(CACHE);
  return (await cache.match(event.request)) ?? fromNetwork(event, cache);
}

/** The network first, so updates show up right away; the copy if it is missing, slow or broken */
async function freshFile(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  const network = fromNetwork(event, cache, { cache: "no-cache" });
  event.waitUntil(network.catch(() => {}));

  const saved = await cache.match(request, { ignoreSearch: true });
  if (saved) {
    const late = new Promise((resolve) => setTimeout(resolve, PATIENCE));
    const response = await Promise.race([network, late]).catch(() => null);
    return response && response.status < 500 ? response : saved;
  }
  try {
    return await network;
  } catch (error) {
    if (request.mode !== "navigate") throw error;
    return (await cache.match("./")) ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(isHashed(url.pathname) ? hashedFile(event) : freshFile(event));
});
`;

export const GET: APIRoute = () =>
  new Response(body, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
