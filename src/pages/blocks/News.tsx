import { useEffect, useMemo, useState } from "react";
import { Button, Icon, ImgOrPlaceholder, Prose, Section, SectionIndex, cn } from "../../components/ui";
import { DotMatrix, FullLine, GridSpacer } from "../../components/fx";
import { Heading } from "../../components/layout/Heading";
import { NEWS, type NewsMeta } from "../../content/news/meta";
import { link, locale, t } from "../../i18n";
import { G, type PageDoc } from "../../content/pages/types";

/* Cuerpos de las noticias: un chunk por fichero, sólo se carga el que se abre. */
const BODIES = import.meta.glob<string>("../../content/news/*/*.md", { query: "?raw", import: "default" });
/* Cuerpos ya cargados: el prerender y el navegador (antes de hidratar) precargan el de la noticia abierta → va en el HTML. */
const LOADED = new Map<string, string>();

const IMG = (f: string) => `https://xone.es/media/${f}`;
export const newsBySlug = (slug: string) => NEWS.find((n) => n.slug === slug);
export const newsTitle = (n: NewsMeta) => n[locale];
export const formatDate = (iso: string) => new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z"));

/** Noticias del listado en el idioma actual: de cada par sólo se muestra la entrada publicada en ese idioma. */
export function listed() {
  return NEWS.filter((n) => !n.pair || (n.orig ?? "es") === locale);
}

/** Fichero del cuerpo: los pares guardan su texto con el nombre de la entrada en español. */
const bodyKey = (n: NewsMeta) => `../../content/news/${locale}/${n.orig === "en" && n.pair ? n.pair : n.body ?? n.slug}.md`;

/** Carga el cuerpo de una noticia antes de renderizar (src/prerender/entry-server.tsx y src/index.tsx). */
export async function preloadArticle(slug: string) {
  const n = newsBySlug(slug);
  const load = n && BODIES[bodyKey(n)];
  if (load) LOADED.set(bodyKey(n), await load());
}

/** Primer párrafo de texto del cuerpo (sin títulos, citas, listas, imágenes ni marcas de Markdown): entradilla del destacado. */
const firstParagraph = (md: string) => {
  const clean = (l: string) => l.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim();
  // un párrafo de verdad: ni títulos/citas/listas/imágenes, ni una línea que sólo es un enlace, y con cuerpo (≥ 60 caracteres)
  return md.split("\n").map((l) => l.trim())
    .filter((l) => l && !/^(#|>|!\[|[-*+] |\d+\.|\||<)/.test(l) && !/^\[[^\]]+\]\([^)]*\)\.?$/.test(l))
    .map(clean).find((l) => l.length >= 60);
};

/* ---------- Tarjeta ---------- */
/** Tarjeta de noticia. La imagen va DENTRO de la celda, con margen y radio 8 (nunca toca las líneas de la rejilla).
 *  Las imágenes de xone.es son muy dispares: todas llevan el mismo tratamiento (apagadas, a plena luz en hover).
 *  Sin imagen: sólo arte de caracteres (nunca texto encima; el año ya va en la fecha). `compact`: en móvil, sin imagen. */
function Card({ n, big = false, compact = false }: { n: NewsMeta; big?: boolean; compact?: boolean }) {
  const href = link(n.slug);
  const external = /^https?:/.test(href);
  const [lead, setLead] = useState<string>();
  useEffect(() => {
    if (!big) return;
    const load = BODIES[bodyKey(n)];
    if (load) load().then((md) => setLead(firstParagraph(md)));
  }, [big, n]);
  return (
    <a href={href} className={cn("group flex h-full flex-col transition-colors duration-(--xo-duration-base) hover:bg-surface", big && "lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center")}>
      <div className={cn("p-3 pb-0", big && "p-4 pb-0 lg:pb-4", compact && "max-sm:hidden")}>
        <div className={cn("relative aspect-[16/10] overflow-hidden border border-line-faint bg-surface-sunken", big ? "rounded-lg" : "rounded-md")}>
          {n.image ? (
            <ImgOrPlaceholder src={IMG(n.image)} alt="" note={newsTitle(n)} className="size-full object-cover object-top brightness-75 saturate-75 transition-[scale,filter] duration-(--xo-duration-slower) ease-(--xo-easing-out) group-hover:scale-[1.03] group-hover:brightness-100 group-hover:saturate-100" />
          ) : (
            <DotMatrix mode="field" className="inset-0" />
          )}
        </div>
      </div>
      <div className={cn("flex flex-1 flex-col gap-3 px-7 pt-5 pb-7", big && "md:px-10 md:py-10 lg:justify-center")}>
        <span className="flex items-center gap-2 type-body-sm text-fg-muted">
          <time dateTime={n.date}>{formatDate(n.date)}</time>
        </span>
        <span className={cn("text-balance text-fg group-hover:text-fg-accent", big ? "type-title-sm" : "type-item")}>{newsTitle(n)}</span>
        {big && lead && <span className="line-clamp-3 type-body text-fg-secondary">{lead}</span>}
        <span className={cn("inline-flex items-center pt-2 text-fg-muted transition-colors group-hover:text-fg-accent", big ? "mt-2" : "mt-auto")}>
          <Icon name={external ? "external" : "arrow"} size={16} className="transition-transform group-hover:translate-x-0.5" />
          <span className="sr-only">{external ? t("Leer la noticia (en xone.es)", "Read the story (on xone.es)") : t("Leer la noticia", "Read the story")}</span>
        </span>
      </div>
    </a>
  );
}

/* ---------- Listado ---------- */
/** El listado son DOS secciones con su separador e índice, como el resto de la web:
 *  1) «Lo último»: la noticia más reciente (siempre visible).  2) «Archivo»: encabezado + filtro por año + rejilla (12 y «Ver más»).
 *  El filtro sólo actúa sobre el archivo, así que elegir un año no mueve nada por encima. */
const PAGE = 12;
type Head = { index: string; eyebrow: string; title: string; accent?: string; subtitle?: string };
export function NewsList({ n, total, head }: { n: number; total: number; head: Head }) {
  const all = listed();
  const [featured, ...rest] = all;
  const years = useMemo(() => [...new Set(rest.map((x) => x.date.slice(0, 4)))], [rest]);
  const [year, setYear] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const filtered = year ? rest.filter((x) => x.date.startsWith(year)) : rest;
  const pick = (y: string | null) => { setYear(y); setLimit(PAGE); };
  return (
    <>
      <GridSpacer />
      <SectionIndex n={n} total={total} label={t("Lo último", "Latest")} />
      <Section label={t("Lo último", "Latest")}>
        <Card n={featured} big />
      </Section>

      <GridSpacer />
      <SectionIndex n={n + 1} total={total} label={head.index} />
      <Section label={head.eyebrow}>
        <Heading eyebrow={head.eyebrow} title={head.title} accent={head.accent} subtitle={head.subtitle} />
        <div role="group" aria-label={t("Filtrar por año", "Filter by year")} className="flex flex-wrap items-center gap-2 border-t border-b border-line-faint px-7 py-4 md:px-10">
          <span className="mr-2 type-overline text-fg-muted">{t("Año", "Year")}</span>
          {[null, ...years].map((y) => (
            <button key={y ?? "all"} type="button" aria-pressed={year === y} onClick={() => pick(y)}
              className={cn("inline-flex items-center rounded-pill border px-3 py-1 font-mono text-xs transition-colors max-sm:min-h-11 max-sm:px-4", year === y ? "border-accent-border bg-accent-subtle text-accent-subtle-fg" : "border-line text-fg-secondary hover:bg-hover")}>
              {y ?? t("Todas", "All")}
            </button>
          ))}
          <span className="ml-auto type-body-sm text-fg-muted" aria-live="polite">{t(`${filtered.length} noticias`, `${filtered.length} stories`)}</span>
        </div>
        <ul className="xo-cells sm:grid-cols-2 lg:grid-cols-3">
          {/* todas en el DOM (enlaces rastreables); las que pasan del límite sólo se ocultan hasta «Ver más» */}
          {filtered.map((x, i) => <li key={x.slug} hidden={i >= limit}><Card n={x} compact={i >= 3} /></li>)}
          {Array.from({ length: (3 - (Math.min(limit, filtered.length) % 3)) % 3 }, (_, k) => <li key={`vacía-${k}`} aria-hidden className="hidden lg:block" />)}
          {Math.min(limit, filtered.length) % 2 === 1 && <li aria-hidden className="hidden sm:block lg:hidden" />}
        </ul>
        {filtered.length > limit && (
          <div className="flex justify-center p-7">
            <Button variant="ghost" onClick={() => setLimit((l) => l + PAGE)}>
              {t(`Ver más noticias (${filtered.length - limit})`, `Show more stories (${filtered.length - limit})`)}
            </Button>
          </div>
        )}
      </Section>
    </>
  );
}

/* ---------- Noticia ---------- */
export function NewsArticle({ slug }: { slug: string }) {
  const n = newsBySlug(slug)!;
  const [md, setMd] = useState<string | null>(() => LOADED.get(bodyKey(n)) ?? null);
  useEffect(() => {
    if (LOADED.has(bodyKey(n))) return setMd(LOADED.get(bodyKey(n))!);
    const load = BODIES[bodyKey(n)];
    if (load) load().then(setMd);
    else setMd("");
  }, [n]);
  // portada sólo si el cuerpo no trae ya esa misma imagen (xone.es guarda la versión «-og» para redes y otra en el texto)
  const base = n.image?.replace(/-og(?=\.)/, "").replace(/\.[a-z]+$/i, "");
  const cover = n.image && md !== null && !md.includes(`/${base}.`) ? IMG(n.image) : null;
  const more = listed().filter((x) => x.built && x.slug !== slug && x.slug !== n.pair).slice(0, 4);
  return (
    <div className="relative">
      <FullLine position="bottom" />
      <Section className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
        <article lang={locale} className="xo-curvy flex flex-col gap-6 p-7 md:p-10 lg:border-r lg:border-line-faint lg:py-14">
          {cover && <img src={cover} alt="" className="h-auto w-full max-w-2xl rounded-lg border border-line" />}
          {md === null ? (
            <div aria-busy className="flex flex-col gap-3">{[90, 75, 82, 60].map((w) => <span key={w} className="h-4 animate-pulse rounded-pill bg-surface-sunken" style={{ width: `${w}%` }} />)}</div>
          ) : (
            <Prose md={md} className="max-w-3xl" />
          )}
        </article>
        <aside className="xo-curvy flex flex-col">
          <div className="sticky top-24 flex flex-col gap-4 p-7">
            <span className="type-overline text-fg-muted">{t("Más noticias", "More news")}</span>
            <ul className="flex flex-col">
              {more.map((x) => (
                <li key={x.slug} className="border-t border-line-faint first:border-t-0">
                  <a href={link(x.slug)} className="group flex flex-col gap-1 py-3">
                    <time dateTime={x.date} className="font-mono text-2xs text-fg-muted">{formatDate(x.date)}</time>
                    <span className="type-body-sm font-medium text-fg group-hover:text-fg-accent">{newsTitle(x)}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a href={link("noticias")} className="inline-flex items-center gap-1.5 type-body-sm font-medium text-fg-accent">{t("Todas las noticias", "All news")}<Icon name="arrow" size={14} /></a>
          </div>
        </aside>
      </Section>
    </div>
  );
}


/** Página de una noticia montada con la plantilla común (hero + cuerpo + sigue explorando + CTA). */
export function articleDoc(slug: string): PageDoc {
  const n = newsBySlug(slug)!;
  const title = newsTitle(n);
  return {
    group: G.recursos,
    crumb: { label: t("Noticias", "News"), slug: "noticias" },
    seo: { title: `${title} | XOne`, description: `${formatDate(n.date)} · ${title}` },
    hero: { title, lead: formatDate(n.date), labels: [t("Noticias", "News"), n.date.slice(0, 4), "XOne", t("Archivo", "Archive")], secondary: { label: t("Todas las noticias", "All news"), slug: "noticias" } },
    blocks: [{ type: "article", slug }],
  };
}
