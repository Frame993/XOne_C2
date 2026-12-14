/**
 * Entrada de servidor del prerender (scripts/prerender.mjs): HTML del cuerpo y metadatos de la ruta actual.
 *
 * El idioma y la ruta se fijan al importar (src/i18n.ts lee `location`), así que el script define
 * `globalThis.location` y evalúa este módulo una vez por ruta. Sigue el mismo enrutado que `App`
 * (src/index.tsx) y los mismos `seo` que cada página pasa a `SiteLayout`.
 */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "../App";
import { currentSlug, locale, link, isBuilt } from "../i18n";
import { BUILT_SLUGS } from "../content/pages/slugs";
import { PAGES } from "../content/pages";
import { BUILT_NEWS } from "../content/news/meta";
import { articleDoc, preloadArticle } from "../pages/blocks/News";
import * as C from "../content/xone";

export type Head = { lang: "es" | "en"; title: string; description: string; image?: string; type: "website" | "article"; found: boolean };

export function head(): Head {
  const base = { lang: locale, type: "website" as const, found: true };
  if (currentSlug === "") return { ...base, ...C.home.seo };
  if (currentSlug === "evento-valencia") return { ...base, ...C.eventPage.seo };
  const page = PAGES[currentSlug];
  if (page) return { ...base, ...page[locale].seo };
  if (BUILT_NEWS.includes(currentSlug)) return { ...base, ...articleDoc(currentSlug).seo, type: "article" };
  return {
    ...base,
    found: false,
    title: locale === "en" ? "Page not found | XOne" : "Página no encontrada | XOne",
    description: locale === "en" ? "This page does not exist." : "Esta página no existe.",
  };
}

/** Todas las rutas que se generan: portada + páginas construidas, en los dos idiomas. */
export const ROUTES: string[] = ["", ...BUILT_SLUGS].filter(isBuilt).flatMap((s) => [link(s, "es"), link(s, "en")]);

/** Datos que la página necesita antes del primer render (hoy, el cuerpo de una noticia). */
export async function prepare() {
  if (BUILT_NEWS.includes(currentSlug)) await preloadArticle(currentSlug);
}

/** HTML de la página actual, en su estado inicial (el mismo que el primer render del navegador). */
export const render = () => renderToString(<StrictMode><App /></StrictMode>);
