import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;
const path = location.pathname.slice(import.meta.env.BASE_URL.length).replace(/index\.html$/, "").replace(/([^/])$/, "$1/");
const app = <StrictMode><App path={path} /></StrictMode>;
// Production pages are prerendered. The dev server starts from an empty page.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
