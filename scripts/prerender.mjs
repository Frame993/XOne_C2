/**
 * Prerender de metadatos (fase 1.3a del plan de cambios v2), después de `vite build`:
 * escribe un HTML por ruta (`dist/<slug>/index.html`, `dist/en/<slug>/index.html`) con su propio
 * <html lang>, título, descripción, canónico, hreflang y Open Graph, más `sitemap.xml`, `robots.txt` y `404.html`.
 * El cuerpo va ya renderizado con react-dom/server (fase 1.3b) y el navegador lo hidrata (src/index.tsx).
 *
 * Variables:
 *   SITE_URL   dominio canónico, sin barra final. Por defecto, `URL` de Netlify o el sitio de pruebas.
 *   SITE_INDEX "true" para permitir la indexación. Por defecto solo se indexa https://xone.es;
 *              en cualquier otro dominio (pruebas) van `noindex` y `Disallow: /`.
 */
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const tmp = join(root, "node_modules/.prerender");

const SITE = (process.env.SITE_URL || process.env.URL || "https://xone-c2.netlify.app").replace(/\/+$/, "");
const INDEX = process.env.SITE_INDEX ? process.env.SITE_INDEX === "true" : SITE === "https://xone.es";
// [PENDIENTE] imagen para compartir definitiva (1200 × 630): esta es provisional, una captura del hero
const OG_IMAGE = "/og/xone-provisional.png";

// 1 · Módulo de metadatos compilado para Node (mismo código que la web, sin navegador)
await rm(tmp, { recursive: true, force: true });
await build({
  configFile: false,
  root,
  logLevel: "warn",
  plugins: [react()],
  build: { ssr: "src/prerender/entry-server.tsx", outDir: tmp, emptyOutDir: true, rollupOptions: { output: { entryFileNames: "entry.mjs" } } },
});
const modUrl = pathToFileURL(join(tmp, "entry.mjs")).href;

// el idioma y la ruta se leen de `location` al importar → una evaluación por ruta
let n = 0;
async function headFor(pathname) {
  globalThis.location = { pathname, hash: "", search: "" };
  const m = await import(`${modUrl}?r=${n++}`);
  await m.prepare();
  return { h: m.head(), routes: m.ROUTES, html: m.render() };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const abs = (p) => (/^https?:/.test(p) ? p : SITE + p);
const altOf = (path, lang) => {
  const slug = path.replace(/^\/en(\/|$)/, "/");
  return lang === "en" ? (slug === "/" ? "/en/" : `/en${slug}`) : slug;
};

const template = await readFile(join(dist, "index.html"), "utf8");

function page(path, h, html = "") {
  const tags = [
    `<meta name="description" content="${esc(h.description)}" />`,
    INDEX && h.found ? "" : `<meta name="robots" content="noindex" />`,
    h.found ? `<link rel="canonical" href="${abs(path)}" />` : "",
    ...(h.found ? ["es", "en"].map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(altOf(path, l))}" />`) : []),
    h.found ? `<link rel="alternate" hreflang="x-default" href="${abs(altOf(path, "es"))}" />` : "",
    `<meta property="og:type" content="${h.type}" />`,
    `<meta property="og:site_name" content="XOne" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    h.found ? `<meta property="og:url" content="${abs(path)}" />` : "",
    `<meta property="og:locale" content="${h.lang === "en" ? "en_GB" : "es_ES"}" />`,
    `<meta property="og:locale:alternate" content="${h.lang === "en" ? "es_ES" : "en_GB"}" />`,
    `<meta property="og:image" content="${abs(h.image || OG_IMAGE)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(h.title)}" />`,
    `<meta name="twitter:description" content="${esc(h.description)}" />`,
    `<meta name="twitter:image" content="${abs(h.image || OG_IMAGE)}" />`,
  ].filter(Boolean);
  return template
    .replace(/<html lang="[^"]*"/, `<html lang="${h.lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(h.title)}</title>`)
    .replace("</head>", `    ${tags.join("\n    ")}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
}

// 2 · Una página por ruta
const { routes } = await headFor("/");
const titles = new Map();
for (const path of routes) {
  const { h, html } = await headFor(path);
  if (!h.found) throw new Error(`Ruta sin página: ${path}`);
  const file = join(dist, path, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page(path, h, html));
  titles.set(path, h.title);
}

// 3 · 404 (en español; si la URL empieza por /en/, la app pinta el 404 en inglés al cargar)
// el cuerpo se deja vacío: la URL real decide el idioma del 404 y el navegador lo monta de cero
await writeFile(join(dist, "404.html"), page("/404/", (await headFor("/__404__/")).h));

// 4 · sitemap.xml y robots.txt
const urls = routes
  .filter((p) => !p.startsWith("/en"))
  .map((p) => {
    const alts = ["es", "en"].map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(altOf(p, l))}"/>`).join("\n");
    return ["es", "en"].map((l) => `  <url>\n    <loc>${abs(altOf(p, l))}</loc>\n${alts}\n  </url>`).join("\n");
  })
  .join("\n");
await writeFile(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
await writeFile(join(dist, "robots.txt"), INDEX ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n` : `# Sitio de pruebas: no indexar (SITE_INDEX=true o dominio xone.es para abrirlo)\nUser-agent: *\nDisallow: /\n`);

// títulos repetidos dentro del mismo idioma = metadatos que no son propios de cada página (aviso, no error)
const key = ([p, t]) => `${p.startsWith("/en/") ? "en" : "es"}·${t}`;
const dup = [...titles].filter((e, i, all) => all.findIndex((o) => key(o) === key(e)) !== i);
await rm(tmp, { recursive: true, force: true });
console.log(`prerender: ${routes.length} rutas · ${SITE} · ${INDEX ? "indexable" : "noindex"}${dup.length ? ` · ${dup.length} títulos repetidos: ${dup.map(([p]) => p).join(", ")}` : ""}`);
