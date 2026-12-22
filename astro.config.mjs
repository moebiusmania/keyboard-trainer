import { defineConfig } from "astro/config";
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// The address of the published site, also in a subfolder:
// SITE_URL=https://esempio.it/tastiera/ bun run build
const location = new URL(process.env.SITE_URL || "https://example.com/");

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

// Fills in the service worker with the list of every published page and file, to save
// for offline use, and with its version: a hash of all of them. When a deploy changes
// something, sw.js changes too, and installed apps download the new version.
const serviceWorkerFiles = {
  name: "service-worker-files",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const root = fileURLToPath(dir);
      const files = [];
      for await (const path of walk(root)) {
        const name = "/" + relative(root, path).replaceAll("\\", "/");
        if (name !== "/sw.js") files.push(name);
      }
      files.sort((a, b) => a.localeCompare(b));

      const hash = createHash("sha256");
      for (const name of files) {
        hash.update(name);
        hash.update(await readFile(join(root, name)));
      }
      const version = hash.digest("hex").slice(0, 16);

      // Paths relative to the service worker, so they also work in a subfolder
      const precache = files
        .filter((name) => name !== "/social-preview.png")
        .map((name) => "." + name.replace(/\/index\.html$/, "/"));

      const sw = join(root, "sw.js");
      const source = await readFile(sw, "utf8");
      await writeFile(
        sw,
        source.replace('"__VERSION__"', () => JSON.stringify(version)).replace('"__PRECACHE__"', () => JSON.stringify(precache, null, 2)),
      );
    },
  },
};

export default defineConfig({
  site: location.origin,
  base: location.pathname,
  outDir: "./_site",
  compressHTML: false,
  devToolbar: { enabled: false },
  // Only from this computer; `bun run dev:lan` also opens it to the other devices on the network
  server: { port: 3000 },
  // Every script and font stays in a file of its own, cached with a name that changes with its content
  // The CSS is not minified: the minifier moves animation-timeline into the animation
  // shorthand, which browsers do not accept, and the scroll animations of the home break
  vite: { build: { assetsInlineLimit: 0, cssMinify: false } },
  integrations: [serviceWorkerFiles],
});
