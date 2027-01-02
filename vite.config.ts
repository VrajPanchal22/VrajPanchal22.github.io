import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// The GitHub Pages workflow sets BASE_PATH, so the backup also works in a project repo.
// The main site is on Amplify, and every copy names it as the official address.
const base = `/${(process.env.BASE_PATH ?? "").replace(/^\/|\/$/g, "")}/`.replace("//", "/");
const siteUrl = (process.env.SITE_URL || "https://vraj-portfolio.amplify.app").replace(/\/$/, "");

const siteUrlPlugin: Plugin = {
  name: "site-url",
  transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("%SITE_URL%", siteUrl) },
};

export default defineConfig({
  base,
  define: { __YEAR__: new Date().getFullYear() },
  plugins: [siteUrlPlugin, react(), tailwindcss()],
});
