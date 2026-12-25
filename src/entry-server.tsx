import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App, { pages } from "./App";

export { pages };
export const render = (path: string) => renderToString(<StrictMode><App path={path} /></StrictMode>);
