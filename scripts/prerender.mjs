// Writes every page as plain HTML, so visitors and search engines get real content
// before any JavaScript runs. Also writes sitemap.xml and robots.txt.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { pages, render } from "../dist-ssr/entry-server.js";

const siteUrl = (process.env.SITE_URL || "https://vrajpanchal22.github.io").replace(/\/$/, "");
const template = readFileSync("dist/index.html", "utf8");

/** Replaces text that has to be there, so a changed template fails the build instead of the page. */
function swap(html, from, to) {
  if (!html.includes(from)) throw new Error(`Not found in dist/index.html: ${from}`);
  return html.replaceAll(from, () => to);
}
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

// Load the main font early, so the headline doesn't change shape after it appears.
const font = readdirSync("dist/assets").find((file) => /^archivo-latin-wdth-normal.*\.woff2$/.test(file));
if (!font) throw new Error("The Archivo font was not found in dist/assets");
const base = process.env.BASE_PATH ? `/${process.env.BASE_PATH.replace(/^\/|\/$/g, "")}/`.replace("//", "/") : "/";
const shell = swap(template, "</head>", `<link rel="preload" href="${base}assets/${font}" as="font" type="font/woff2" crossorigin />\n  </head>`);

writeFileSync("dist/index.html", swap(shell, "<!--app-->", render("")));

const text = (pattern) => template.match(pattern)?.[1] ?? "";
const home = { title: text(/<title>(.*?)<\/title>/), description: text(/name="description" content="(.*?)"/), ogTitle: text(/og:title" content="(.*?)"/), ogDescription: text(/og:description" content="(.*?)"/) };
for (const page of pages) {
  let html = swap(shell, `<title>${home.title}</title>`, `<title>${escape(page.title)}</title>`);
  html = swap(html, `name="description" content="${home.description}"`, `name="description" content="${escape(page.description)}"`);
  html = swap(html, `og:title" content="${home.ogTitle}"`, `og:title" content="${escape(page.title)}"`);
  html = swap(html, `og:description" content="${home.ogDescription}"`, `og:description" content="${escape(page.description)}"`);
  html = swap(html, `rel="canonical" href="${siteUrl}/"`, `rel="canonical" href="${siteUrl}/${page.path}"`);
  html = swap(html, `og:url" content="${siteUrl}/"`, `og:url" content="${siteUrl}/${page.path}"`);
  mkdirSync(`dist/${page.path}`, { recursive: true });
  writeFileSync(`dist/${page.path}index.html`, swap(html, "<!--app-->", render(page.path)));
}

const urls = ["", ...pages.map((page) => page.path)].map((path) => `  <url><loc>${siteUrl}/${path}</loc></url>`).join("\n");
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
rmSync("dist-ssr", { recursive: true, force: true });
// The bundler also copies PostgreSQL unpacked, 16 MB that the lab never asks for. It uses the packed files.
for (const file of readdirSync("dist/assets")) if (/^(pglite|initdb)-.*\.(wasm|data)$/.test(file)) rmSync(`dist/assets/${file}`);
console.log(`Prerendered ${pages.length + 1} pages for ${siteUrl}`);
