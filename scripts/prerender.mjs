// Puts the rendered page into dist/index.html, so visitors and search engines get
// real content before any JavaScript runs. Also writes sitemap.xml and robots.txt.
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { render } from "../dist-ssr/entry-server.js";

const siteUrl = (process.env.SITE_URL || "https://vrajpanchal22.github.io").replace(/\/$/, "");
const html = readFileSync("dist/index.html", "utf8");
if (!html.includes("<!--app-->")) throw new Error("Placeholder <!--app--> not found in dist/index.html");

// Load the main font early, so the headline doesn't change shape after it appears.
const font = readdirSync("dist/assets").find((file) => /^archivo-latin-wdth-normal.*\.woff2$/.test(file));
if (!font) throw new Error("The Archivo font was not found in dist/assets");
const base = process.env.BASE_PATH ? `/${process.env.BASE_PATH.replace(/^\/|\/$/g, "")}/`.replace("//", "/") : "/";
const preload = `<link rel="preload" href="${base}assets/${font}" as="font" type="font/woff2" crossorigin />\n  </head>`;

writeFileSync("dist/index.html", html.replace("</head>", preload).replace("<!--app-->", () => render()));
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc></url>\n</urlset>\n`,
);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
rmSync("dist-ssr", { recursive: true, force: true });
console.log(`Prerendered for ${siteUrl}`);
