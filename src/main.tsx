import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;
const app = <StrictMode><App /></StrictMode>;
// Production pages are prerendered. The dev server starts from an empty page.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
