import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "./utils";
import { Logo } from "./Logo";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";
import { Connector, FrameRails, RAILS } from "../fx/GridLines";
import { t } from "../../i18n";

export type NavLink = { label: string; href: string; lang?: string; title?: string };
/** `icon` es opcional: los menús de nombres propios (casos de éxito = clientes) van sin icono, porque un icono genérico no dice nada de una empresa. */
export type NavItem = { label: string; desc: string; href: string; icon?: IconName | string; tag?: string };
/** Bloque «Destacado» de cada menú: una frase aprobada que tenga que ver con ese menú y una acción. */
export type NavFeatured = { overline: string; title: string; cta: string; href: string };
export type NavMenu = { label: string; items: NavItem[]; caseIndex?: number; featured?: NavFeatured };
export type NavCase = { name: string; sector: string; href: string };

export function ThemeToggle() {
  // en el HTML generado (sin document) se asume oscuro, que es el tema de index.html → misma salida al hidratar
  const [dark, setDark] = useState(() => typeof document === "undefined" || document.documentElement.dataset.theme === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("xo-theme", dark ? "dark" : "light"); } catch { /* almacenamiento no disponible */ }
  }, [dark]);
  return (
    <button type="button" onClick={() => setDark((d) => !d)} className="inline-flex size-8 items-center justify-center rounded-md text-fg-secondary hover:bg-hover hover:text-fg" aria-label={dark ? t("Activar modo claro", "Switch to light mode") : t("Activar modo oscuro", "Switch to dark mode")}>
      <Icon name={dark ? "sun" : "moon"} />
    </button>
  );
}

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

/* ---------- Panel desplegable (escritorio) ---------- */

function MenuItem({ item }: { item: NavItem }) {
  const external = /^https?:/.test(item.href);
  return (
    <a href={item.href} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="group/item flex h-full gap-3.5 px-7 py-4 transition-colors duration-200 hover:bg-(--xo-color-menu-hover) focus-visible:bg-(--xo-color-menu-hover)">
      {item.icon && <Icon name={item.icon as IconName} size={18} className="mt-0.5 shrink-0 text-fg-muted transition-colors duration-200 group-hover/item:text-fg-accent" />}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex items-center gap-2 type-label text-fg">
          {item.label}
          {external && <Icon name="external" size={12} className="text-fg-muted" />}
          {item.tag && <span className="rounded-xs bg-(--xo-color-accent-subtle) px-1.5 py-px type-micro text-fg-accent">{item.tag}</span>}
        </span>
        <span className="type-body-sm text-fg-muted">{item.desc}</span>
      </span>
    </a>
  );
}

function MenuPanel({ menu, story, id, onNavigate }: { menu: NavMenu; story?: NavCase; id: string; onNavigate: () => void }) {
  const featured = menu.featured;
  const items: (NavItem | null)[] = menu.items.length % 2 ? [...menu.items, null] : menu.items;
  const line = "border-(--xo-color-menu-border)";
  return (
    // lámina a todo el ancho que prolonga la retícula de la página: mismas columnas, líneas y una fila vacía al final
    <div id={id} className={cn("border-b bg-(--xo-color-menu-bg)", line)} onClick={(e) => (e.target as HTMLElement).closest("a") && onNavigate()}>
      <div className={cn("xo-container xo-rails grid grid-cols-3 p-0", line)}>
        <div className={cn("col-span-2 flex flex-col border-r", line)}>
          <p className={cn("flex h-14 items-center border-b px-7 type-body-sm text-fg-muted", line)}>{menu.label}</p>
          <ul className="grid grid-cols-2">
            {items.map((it, i) => (
              <li key={it?.href ?? `vacío-${i}`} className={cn("border-b", line, i % 2 === 0 && "border-r")}>
                {it && <MenuItem item={it} />}
              </li>
            ))}
          </ul>
          <div aria-hidden className={cn("grid min-h-12 flex-1 grid-cols-2", "[&>i]:border-r", line)}><i className={line} /></div>
        </div>
        <div className="flex flex-col">
          <p className={cn("flex h-14 items-center border-b px-7 type-body-sm text-fg-muted", line)}>{t("Destacado", "Featured")}</p>
          {featured && (
            <a href={featured.href} className="group/f flex flex-col gap-3 bg-(--xo-color-signal-bg) px-7 py-6 text-(--xo-color-signal-fg) transition-colors duration-200 hover:bg-(--xo-color-signal-surface)">
              <span className="type-overline opacity-80">{featured.overline}</span>
              <span className="type-lead font-medium text-balance">{featured.title}</span>
              <span className="mt-2 inline-flex items-center gap-1.5 type-label underline underline-offset-4">
                {featured.cta}
                <Icon name="arrow" size={16} className="transition-transform duration-200 group-hover/f:translate-x-0.5" />
              </span>
            </a>
          )}
          {story && (
            <a href={story.href} className={cn("group/s flex flex-col gap-8 border-b px-7 py-6 transition-colors duration-200 hover:bg-(--xo-color-menu-hover)", line)}>
              <span className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 type-overline text-fg-accent"><i className="size-1 bg-accent" aria-hidden />{t("Caso de éxito", "Success story")}</span>
                <Icon name="arrow" size={18} className="text-fg-muted transition-[translate,color] duration-200 group-hover/s:translate-x-0.5 group-hover/s:text-fg-accent" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="type-title-sm text-fg">{story.name}</span>
                <span className="type-body text-fg-secondary">{story.sector}</span>
              </span>
            </a>
          )}
          <div aria-hidden className="min-h-12 flex-1" />
        </div>
      </div>
    </div>
  );
}

/* ---------- Navbar ---------- */

export function Navbar({ menus = [], links = [], cta, secondary, wiki, cases = [] }: {
  menus?: NavMenu[]; links?: NavLink[]; cta: NavLink; secondary?: NavLink; wiki?: NavLink; cases?: NavCase[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<number | null>(null);
  const [top, setTop] = useState(0);
  const header = useRef<HTMLElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef<number | undefined>(undefined);

  const measure = useCallback(() => setTop(header.current?.getBoundingClientRect().bottom ?? 0), []);
  const open = useCallback((i: number | null, delay = 0) => {
    window.clearTimeout(timer.current);
    if (delay) timer.current = window.setTimeout(() => { measure(); setActive(i); }, delay);
    else { measure(); setActive(i); }
  }, [measure]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (active !== null) { triggers.current[active]?.focus(); setActive(null); }
      setMobile(false);
    };
    const onScroll = () => (active !== null || mobile) && measure();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("scroll", onScroll); };
  }, [active, mobile, measure]);

  // bloqueo de scroll con el menú móvil abierto
  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
    if (mobile) measure();
  }, [mobile, measure]);

  /* Dinámica de la referencia: la lámina se despliega como una cortina (altura 0 → contenido, ~480 ms, ease-out),
     al cambiar de menú sigue abierta y sólo transiciona su altura mientras el contenido cambia al instante,
     y al cerrar se recoge rápido (~200 ms). El velo funde en paralelo. */
  const [shown, setShown] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [height, setHeight] = useState(0);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active !== null) {
      setShown(active);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setExpanded(true)));
      return () => cancelAnimationFrame(id);
    }
    setExpanded(false);
    const t = window.setTimeout(() => setShown(null), 260); // por si no llega transitionend (movimiento reducido)
    return () => window.clearTimeout(t);
  }, [active]);
  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    setHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, [shown]);
  const menu = shown !== null ? menus[shown] : null;
  const isOpen = active !== null && expanded;

  return (
    <header ref={header} data-gr className="xo-gr-head sticky top-0 z-40 border-b border-(--xo-navbar-border)" onMouseLeave={() => active !== null && open(null, 180)} onMouseEnter={() => window.clearTimeout(timer.current)}>
      {/* fondo translúcido en una capa propia: un backdrop-filter en el <header> convertiría a éste en el bloque contenedor de los hijos "fixed" (velo y menú móvil) */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-(--xo-navbar-bg)/90 backdrop-blur-md" />
      {/* nodos del borde inferior: en el marco exterior sólo medio nodo hacia arriba (debajo no siempre sigue el marco) */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0"><Connector style={{ left: RAILS.left, top: 0.5 }} /><Connector style={{ left: RAILS.right, top: 0.5 }} /><Connector half="top" className="hidden lg:block" style={{ left: RAILS.frameLeft, top: 0.5 }} /><Connector half="top" className="hidden lg:block" style={{ left: RAILS.frameRight, top: 0.5 }} /></div>
      {/* columnas exteriores del marco: la rejilla continúa por el header como en la referencia */}
      <FrameRails />
      {/* logo | menú centrado en el eje de la página (el mismo que los titulares del hero) | acciones a la derecha */}
      <div className="xo-container xo-rails flex h-(--xo-navbar-height) items-center justify-between gap-4 px-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* entrada del header (orden: logo → menús → acciones); la animan .xo-gr-st y --i en theme.css */}
        <a href="/" className="xo-gr-st shrink-0 justify-self-start rounded-sm" style={{ "--i": 0 } as CSSProperties} aria-label="XOne, inicio"><Logo /></a>

        <nav aria-label={t("Principal", "Main")} className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {menus.map((m, i) => (
              <li key={m.label} className="xo-gr-st" style={{ "--i": i + 1 } as CSSProperties}>
                <button
                  ref={(el) => { triggers.current[i] = el; }}
                  type="button"
                  aria-expanded={active === i}
                  aria-controls={`xo-menu-${slug(m.label)}`}
                  onClick={() => open(active === i ? null : i)}
                  onMouseEnter={() => open(i, active === null ? 90 : 0)}
                  className={cn("inline-flex h-8 items-center gap-1 rounded-md px-2 type-label xl:px-2.5 text-(--xo-navbar-link-fg) transition-colors duration-(--xo-duration-instant) hover:bg-(--xo-navbar-link-bg-hover)", active === i && "bg-(--xo-color-overlay-press) text-fg")}
                >
                  {m.label}
                  <Icon name="chevron-down" size={14} className={cn("text-fg-muted transition-transform duration-(--xo-duration-base)", active === i && "rotate-180")} />
                </button>
              </li>
            ))}
            {links.map((l, j) => (
              <li key={l.href} className="xo-gr-st" style={{ "--i": menus.length + 1 + j } as CSSProperties}><a href={l.href} onMouseEnter={() => active !== null && open(null)} className="inline-flex h-8 items-center rounded-md px-2.5 type-label text-(--xo-navbar-link-fg) transition-colors duration-(--xo-duration-instant) hover:bg-(--xo-navbar-link-bg-hover)">{l.label}</a></li>
            ))}
          </ul>
        </nav>

        {/* utilidad (idioma) | acción principal, separadas por una línea fina */}
        <div className="xo-gr-st flex items-center gap-1.5 justify-self-end" style={{ "--i": menus.length + links.length + 1 } as CSSProperties}>
          {secondary && <a href={secondary.href} hrefLang={secondary.lang} className="hidden h-8 items-center rounded-md px-2.5 type-label text-fg-secondary hover:bg-hover hover:text-fg sm:inline-flex" lang={secondary.lang} title={secondary.title}>{secondary.label}</a>}
          {secondary && <i aria-hidden className="mx-1.5 hidden h-5 w-px bg-line sm:block" />}
          <Button href={cta.href} size="sm" className="max-sm:hidden">{cta.label}</Button>
          <button type="button" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-hover lg:hidden" aria-expanded={mobile} aria-controls="xo-mobile-nav" aria-label={mobile ? t("Cerrar menú", "Close menu") : t("Abrir menú", "Open menu")} onClick={() => setMobile((o) => !o)}>
            <Icon name={mobile ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>

      {/* panel de escritorio + velo sobre la página */}
      {menu && (
        <>
          <div aria-hidden className={cn("fixed inset-x-0 bottom-0 -z-20 hidden bg-(--xo-color-menu-scrim) backdrop-blur-sm transition-opacity duration-250 ease-out motion-reduce:transition-none lg:block", isOpen ? "opacity-100" : "pointer-events-none opacity-0")} style={{ top }} onMouseEnter={() => open(null, 120)} onClick={() => open(null)} />
          <div
            className={cn("absolute inset-x-0 top-full hidden overflow-hidden shadow-float motion-reduce:transition-none lg:block", isOpen ? "transition-[height] duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)]" : "transition-[height] duration-200 ease-in")}
            style={{ height: isOpen ? height : 0 }}
            onTransitionEnd={(e) => { if (e.target === e.currentTarget && active === null) setShown(null); }}
            inert={active === null}
          >
            <div ref={content}>
              <MenuPanel key={menu.label} id={`xo-menu-${slug(menu.label)}`} menu={menu} story={menu.caseIndex !== undefined ? cases[menu.caseIndex] : undefined} onNavigate={() => setActive(null)} />
            </div>
          </div>
        </>
      )}

      {/* menú móvil: acordeón a pantalla completa */}
      <nav id="xo-mobile-nav" aria-label={t("Principal móvil", "Main (mobile)")} hidden={!mobile} className="fixed inset-x-0 bottom-0 overflow-y-auto border-t border-line-faint bg-bg lg:hidden" style={{ top }}>
        <ul className="xo-container flex flex-col px-0">
          {menus.map((m, i) => {
            const isOpen = mobileGroup === i;
            return (
              <li key={m.label} className="border-b border-line-faint">
                <button type="button" aria-expanded={isOpen} aria-controls={`xo-m-${slug(m.label)}`} onClick={() => setMobileGroup(isOpen ? null : i)} className="flex h-14 w-full items-center justify-between px-5 type-body font-medium text-fg">
                  {m.label}
                  <Icon name="chevron-down" className={cn("text-fg-muted transition-transform duration-(--xo-duration-base)", isOpen && "rotate-180")} />
                </button>
                <ul id={`xo-m-${slug(m.label)}`} hidden={!isOpen} className="border-t border-line-faint bg-surface pb-2">
                  {m.items.map((it) => (
                    <li key={it.href}>
                      <a href={it.href} onClick={() => setMobile(false)} className="flex items-center gap-3 px-5 py-3 type-body text-fg-secondary hover:text-fg">
                        {it.icon && <Icon name={it.icon as IconName} size={18} className="shrink-0 text-fg-muted" />}{it.label}
                        {it.tag && <span className="rounded-xs bg-(--xo-color-accent-subtle) px-1.5 py-px type-micro text-fg-accent">{it.tag}</span>}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
          {links.map((l) => (
            <li key={l.href} className="border-b border-line-faint"><a href={l.href} onClick={() => setMobile(false)} className="flex h-14 items-center px-5 type-body font-medium">{l.label}</a></li>
          ))}
          <li className="flex flex-col gap-3 px-5 py-6">
            <div className="flex gap-2">
              {wiki && <Button href={wiki.href} variant="ghost" className="flex-1" iconRight="external">{wiki.label}</Button>}
              {secondary && <Button href={secondary.href} variant="ghost" className="flex-1">{secondary.label}</Button>}
            </div>
            <Button href={cta.href} className="w-full">{cta.label}</Button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
