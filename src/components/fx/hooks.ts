import { useEffect, useRef, useState } from "react";

export function useReducedMotion() {
  // empieza en false también en el navegador para que la hidratación coincida con el HTML generado; se corrige al montar
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** true mientras el elemento está en pantalla (o una vez, con `once`). */
export function useInView<T extends Element>(opts: { once?: boolean; rootMargin?: string } = {}) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting && opts.once) io.disconnect();
    }, { rootMargin: opts.rootMargin ?? "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [opts.once, opts.rootMargin]);
  return [ref, inView] as const;
}

/** Lee variables CSS de tokens y las vuelve a leer al cambiar de tema. */
export function useTokenColors<K extends string>(el: React.RefObject<Element | null>, names: Record<K, string>) {
  const [colors, setColors] = useState<Record<K, string> | null>(null);
  useEffect(() => {
    const read = () => {
      const node = el.current ?? document.documentElement;
      const cs = getComputedStyle(node);
      setColors(Object.fromEntries(Object.entries(names).map(([k, v]) => [k, cs.getPropertyValue(v as string).trim()])) as Record<K, string>);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", read);
    return () => { mo.disconnect(); mq.removeEventListener("change", read); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return colors;
}

/** Canvas que se ajusta a su caja con devicePixelRatio. Devuelve ctx y tamaño CSS. */
export function setupCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: width, h: height };
}

/** hex/rgb → "r g b" para componer con alfa. */
export function withAlpha(color: string, a: number) {
  if (color.startsWith("#")) {
    const n = color.length === 4 ? color.slice(1).split("").map((c) => c + c).join("") : color.slice(1, 7);
    const v = parseInt(n, 16);
    return `rgb(${(v >> 16) & 255} ${(v >> 8) & 255} ${v & 255} / ${a})`;
  }
  return color.replace(/rgba?\(([^)]+)\)/, (_, inner) => `rgb(${inner.split(",").slice(0, 3).join(" ")} / ${a})`);
}

/**
 * Reveal de la rejilla: un único IntersectionObserver para todos los `[data-gr]` de la página (líneas, nodos,
 * índices de sección). Marca `data-gr="in"` la primera vez que entran en pantalla y pone `.xo-gr` en <html>
 * (sin JS no hay clase y todo se ve). También publica el progreso de lectura en `--xo-scroll` (0–1) para el
 * cabezal de los raíles. Los estilos viven en theme.css (`.xo-gr-*`).
 */
export function useGridReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("xo-gr");
    const reveal = (el: Element) => el.setAttribute("data-gr", "in");
    // Turno del hero: si la página se abre con el hero a la vista, lo que hay debajo espera a que el hero termine de
    // dibujarse (evento «xo:hero-drawn» de su GridCanvas, o un tope de tiempo si no hay lienzo, p. ej. en móvil) y
    // luego se dibuja en orden de lectura con un pequeño escalonado. Así nunca se ve la sección siguiente terminada
    // antes que el hero, ni dos zonas dibujándose a destiempo.
    const hero = document.querySelector("main section");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // sin turno si se vuelve a una posición guardada (recarga, atrás/adelante) o se entra por un ancla
    const nav = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    let open = reduced || !hero || !!location.hash || nav === "reload" || nav === "back_forward" || window.scrollY > 0 || hero.getBoundingClientRect().top > window.innerHeight * 0.5;
    const queue: Element[] = [];
    const timers: number[] = [];
    // mientras el hero se dibuja, todo lo que va detrás (resto de <main> y pie) espera oculto y luego aparece fundido
    const held: HTMLElement[] = [];
    if (!open && hero) {
      const after: Element[] = [];
      for (let n = hero.nextElementSibling; n; n = n.nextElementSibling) after.push(n);
      for (let n = hero.closest("main")?.nextElementSibling; n; n = n.nextElementSibling) after.push(n);
      for (const el of after) if (el instanceof HTMLElement && el.tagName !== "SCRIPT") { el.style.opacity = "0"; held.push(el); }
    }
    if (!open && hero) { root.classList.add("xo-intro"); hero.setAttribute("data-gr-hero", ""); }
    const flush = () => {
      if (open) return;
      open = true;
      timers.push(window.setTimeout(() => root.classList.remove("xo-intro"), 900));
      for (const el of held) { el.style.transition = "opacity 0.7s var(--xo-easing-out)"; el.style.opacity = ""; }
      timers.push(window.setTimeout(() => held.forEach((el) => (el.style.transition = "")), 800));
      queue.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      queue.forEach((el, i) => timers.push(window.setTimeout(() => reveal(el), Math.min(i, 10) * 70)));
      queue.length = 0;
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        // el hero y lo que va antes (header) entran ya; lo de después espera su turno
        if (open || hero?.contains(e.target) || (hero && hero.compareDocumentPosition(e.target) & Node.DOCUMENT_POSITION_PRECEDING)) reveal(e.target);
        else { e.target.setAttribute("data-gr", "wait"); queue.push(e.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    window.addEventListener("xo:hero-drawn", flush);
    // si la persona hace scroll antes de que acabe el hero, no se le hace esperar
    const onEarlyScroll = () => { if (window.scrollY > 24) flush(); };
    window.addEventListener("scroll", onEarlyScroll, { passive: true });
    timers.push(window.setTimeout(flush, window.innerWidth >= 996 ? 2600 : 1500));
    const scan = () => document.querySelectorAll('[data-gr=""], [data-gr="true"], .xo-cells:not([data-gr]), .xo-curvy:not([data-gr])').forEach((el) => io.observe(el));
    scan();
    // contenido que aparece después (pestañas, «ver más»…)
    let pending = 0;
    const mo = new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; scan(); }); });
    mo.observe(document.body, { childList: true, subtree: true });
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty("--xo-scroll", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(pending); timers.forEach(clearTimeout); window.removeEventListener("xo:hero-drawn", flush); window.removeEventListener("scroll", onEarlyScroll); held.forEach((el) => { el.style.opacity = ""; el.style.transition = ""; }); root.classList.remove("xo-intro"); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };  // .xo-gr se queda: la pone index.html antes del primer pintado (quitarla haría reaparecer y re-animar todo)
  }, []);
}
