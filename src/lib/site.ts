// Content and helpers shared by the pages.
// Texts live in Markdown files with YAML frontmatter inside src/, like before:
// the `_data.yml` files give default values to the files in their folder
// (and subfolders), and files with `contentOnly: true` are read but not published.
import { load } from "js-yaml";
import markdownIt from "markdown-it";
import markdownItAttrs from "markdown-it-attrs";
import markdownItDeflist from "markdown-it-deflist";

export type Data = Record<string, any>;

const sources = import.meta.glob<string>(["/src/**/*.md", "/src/**/_data.yml"], {
  query: "?raw",
  import: "default",
  eager: true,
});

// ---------- Markdown ----------
const markdown = markdownIt({ html: true }).use(markdownItAttrs).use(markdownItDeflist);
markdown.disable("code");

/** Markdown to HTML; `inline` skips the paragraph */
export function md(text: unknown, inline = false): string {
  const source = text?.toString() || "";
  return (inline ? markdown.renderInline(source) : markdown.render(source)).trim();
}

// ---------- Pages ----------
function folders(path: string): string[] {
  const parts = path.split("/").slice(2, -1); // without "/src" and the file name
  return parts.map((_, i) => "/src/" + parts.slice(0, i + 1).join("/"));
}

function folderData(folder: string): Data {
  const source = sources[`${folder}/_data.yml`];
  return source ? (load(source) as Data) ?? {} : {};
}

function frontmatter(source: string): [Data, string] {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return [{}, source];
  return [(load(match[1]) as Data) ?? {}, match[2]];
}

function defaultUrl(path: string): string {
  const url = path.replace(/^\/src/, "").replace(/\.md$/, "/");
  return url.replace(/\/index\/$/, "/");
}

export const pages: Data[] = Object.entries(sources)
  .filter(([path]) => path.endsWith(".md"))
  .map(([path, source]) => {
    const [data, content] = frontmatter(source);
    const inherited = [folderData("/src"), ...folders(path).map(folderData)];
    const page = Object.assign({}, ...inherited, data);
    page.url ??= defaultUrl(path);
    page.content = content;
    page.sourcePath = path;
    return page;
  });

/** Pages matching "key=value" (all of them without a query), sorted by `sort` */
export function search(query?: string, sort?: string): Data[] {
  let result = pages;
  if (query) {
    const [key, value] = query.split("=");
    result = result.filter((page) => String(page[key]) === value);
  }
  if (sort) result = [...result].sort((a, b) => (a[sort] > b[sort] ? 1 : a[sort] < b[sort] ? -1 : 0));
  return result;
}

/** The pages that are published (not contentOnly) */
export const published = pages.filter((page) => !page.contentOnly);

export const ui = search("id=interface")[0];

// ---------- Addresses ----------
// The site can be published in a subfolder (e.g. GitHub Pages):
// absolute links get the base path of the site address.
const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export function url(path: string, absolute = false): string {
  const relative = path.startsWith("/") ? base + path : path;
  return absolute ? new URL(relative, import.meta.env.SITE).href : relative;
}

// ---------- JSON ----------
/** Serializes data for <script type="application/json"> without breaking the HTML */
export function json(value: unknown): string {
  return JSON.stringify(value ?? null)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
}
