import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/theme.css";
import { App } from "./App";
import { currentSlug } from "./i18n";
import { BUILT_NEWS } from "./content/news/meta";
import { preloadArticle } from "./pages/blocks/News";

const root = document.getElementById("root")!;
const app = <StrictMode><App /></StrictMode>;

// Con el HTML generado por scripts/prerender.mjs (build) se hidrata; en desarrollo #root llega vacío y se monta de cero.
// En una noticia, el cuerpo ya viene en el HTML: se carga antes de hidratar para que el primer render coincida.
if (root.hasChildNodes()) {
  const ready = BUILT_NEWS.includes(currentSlug) ? preloadArticle(currentSlug) : Promise.resolve();
  ready.finally(() => hydrateRoot(root, app, { onRecoverableError: (e) => console.error("[hidratación]", e) }));
} else createRoot(root).render(app);
