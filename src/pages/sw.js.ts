// Service worker: makes the site installable and playable offline.
// Generated at build time so the precache lists every published page and file;
// VERSION is filled in by astro.config.mjs with a hash of the whole site, so it changes
// (and installed apps update their offline copy) only when something is deployed.
import type { APIRoute } from "astro";
import { readdirSync } from "node:fs";
import { published } from "../lib/site.ts";

function publicFiles(dir: string, prefix = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? publicFiles(`${dir}/${entry.name}`, `${prefix}/${entry.name}`)
      : [`${prefix}/${entry.name}`]
  );
}

// While developing, every start of the server is a new version
const version = import.meta.env.DEV ? Date.now().toString(16) : "__VERSION__";

export const GET: APIRoute = () => {
  const pages = published
    .map((page) => page.url as string)
    .filter((url) => url.endsWith("/"))
    .sort();

  const files = publicFiles("public")
    .filter((file) => !file.endsWith(".html") && !file.endsWith(".svg") || file === "/favicon.svg")
    .filter((file) => file !== "/social-preview.png")
    .sort();

  // Paths relative to the service worker, so they also work in a subfolder
  const precache = [...pages, ...files].map((path) => "." + path);

  const body = `const VERSION = "${version}";
// The caches are shared by every site on the same domain (e.g. all the projects on
// user.github.io): only the ones starting with this prefix belong to this app
const PREFIX = "tasto-dopo-tasto-";
const CACHE = PREFIX + VERSION;
const FONTS = PREFIX + "fonts";
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // "reload" skips the HTTP cache, so the new version never saves old files
      .then((cache) => cache.addAll(PRECACHE.map((path) => new Request(path, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(PREFIX) && key !== CACHE && key !== FONTS)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Fonts: from the cache, refreshed in the background
  if (url.hostname === "fonts.bunny.net") {
    event.respondWith(
      caches.open(FONTS).then((cache) =>
        cache.match(request).then((cached) => {
          const network = fetch(request).then((response) => {
            if (response.ok || response.type === "opaque") cache.put(request, response.clone());
            return response;
          }).catch(() => cached || Response.error());
          return cached || network;
        })
      ),
    );
    return;
  }

  // Pages, styles, scripts and icons: the network first, so updates show up
  // right away (also while developing); the cache when offline
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          if (response.ok) caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches.open(CACHE).then((cache) =>
            cache.match(request, { ignoreSearch: true })
              .then((cached) => cached || (request.mode === "navigate" ? cache.match("./") : Response.error()))
          )
        ),
    );
  }
});
`;
  return new Response(body, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
};
