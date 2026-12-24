import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// The deploy workflow sets both values from the repository's Pages settings,
// so the same code works on username.github.io, in a project repo and on a custom domain.
const base = `/${(process.env.BASE_PATH ?? "").replace(/^\/|\/$/g, "")}/`.replace("//", "/");
const siteUrl = (process.env.SITE_URL || "https://vrajpanchal22.github.io").replace(/\/$/, "");

const siteUrlPlugin: Plugin = {
  name: "site-url",
  transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("%SITE_URL%", siteUrl) },
};

export default defineConfig({
  base,
  define: { __YEAR__: new Date().getFullYear() },
  plugins: [siteUrlPlugin, react(), tailwindcss()],
});
