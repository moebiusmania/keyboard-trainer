// Renders the PNG app icons (PWA manifest, iOS home screen) from the SVG sources.
// Run with `bun run icons` after changing an SVG in src/icons/.
import { initWasm, Resvg } from "@resvg/resvg-wasm";

await initWasm(Bun.file(Bun.resolveSync("@resvg/resvg-wasm/index_bg.wasm", import.meta.dir)).arrayBuffer());

const icons: [source: string, size: number, output: string][] = [
  ["icon.svg", 192, "icon-192.png"],
  ["icon.svg", 512, "icon-512.png"],
  ["icon-maskable.svg", 192, "icon-maskable-192.png"],
  ["icon-maskable.svg", 512, "icon-maskable-512.png"],
  ["apple-touch-icon.svg", 180, "apple-touch-icon.png"],
];

const sources = new URL("../src/icons/", import.meta.url);
const outputs = new URL("../public/icons/", import.meta.url);

for (const [source, size, output] of icons) {
  const svg = await Bun.file(new URL(source, sources)).text();
  const png = new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
  await Bun.write(new URL(output, outputs), png);
  console.log(`${output} (${size}×${size})`);
}
