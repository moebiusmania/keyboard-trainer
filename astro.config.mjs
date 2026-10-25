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

// Service worker version: a hash of every published page and file.
// When a deploy changes something, sw.js changes too, and installed apps
// download the new version for offline use.
const serviceWorkerVersion = {
  name: "service-worker-version",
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

      const sw = join(root, "sw.js");
      await writeFile(sw, (await readFile(sw, "utf8")).replace("__VERSION__", version));
    },
  },
};

export default defineConfig({
  site: location.origin,
  base: location.pathname,
  outDir: "./_site",
  compressHTML: false,
  devToolbar: { enabled: false },
  // Reachable from other devices on the network (http://<ip-of-the-machine>:3000)
  server: { port: 3000, host: true },
  integrations: [serviceWorkerVersion],
});
