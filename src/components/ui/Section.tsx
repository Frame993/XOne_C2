import type { ReactNode } from "react";
import { cn } from "./utils";
import { Connector, FullLine, RAILS } from "../fx/GridLines";

/** Índice de sección: 01 / 07 » ETIQUETA. Decorativo: aria-hidden. */
/** Fila índice «01 / 10 » etiqueta». Sin `n` muestra sólo la etiqueta (p. ej. el pie). */
export function SectionIndex({ n, total, label }: { n?: number; total?: number; label: string }) {
  const pad = (x: number) => String(x).padStart(2, "0");
  return (
    <div className="xo-gr-index relative" data-gr aria-hidden="true">
      <FullLine position="bottom" center centerHalf="top" />
      <span className="pointer-events-none absolute inset-x-0 top-0 z-[3] hidden lg:block"><Connector half="bottom" style={{ top: -0.5, left: RAILS.mid }} /></span>
      <div className="xo-container xo-rails grid lg:grid-cols-2">
        <div className="xo-curvy flex items-center gap-3 py-6 pr-7 pl-7 type-overline lg:py-[45px]">
          {/* división central: se dibuja de arriba abajo con el índice */}
          <span className="xo-gr-div absolute inset-y-0 right-0 hidden w-px bg-line-faint lg:block" />
          <span className="xo-gr-bar absolute top-1/2 left-0 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-accent" />
          <span className="xo-gr-label flex items-center gap-3">
            {n != null && <span className="text-fg-accent">{pad(n)}</span>}
            {n != null && total != null && <span className="text-fg-muted">/ {pad(total)}</span>}
            {n != null && <span className="text-fg-muted">»</span>}
            <span className="text-fg-muted">{label}</span>
          </span>
          {/* cometa: recorre la línea inferior desde el raíl hasta el nodo central y lo enciende al llegar */}
          <span className="xo-gr-comet pointer-events-none absolute -bottom-px left-0 z-[4] h-px w-32" />
          <span className="xo-gr-land pointer-events-none absolute -right-px -bottom-px z-[4] hidden size-[7px] translate-x-1/2 translate-y-1/2 rounded-pill lg:block" />
        </div>
        <div className="xo-curvy hidden lg:block" />
      </div>
    </div>
  );
}

/** Eyebrow con los chevrones del logo en lugar de las barras "//" de la referencia. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-pill border border-line bg-surface px-3 py-1 type-overline text-fg-secondary shadow-xs", className)}>
      {children}
    </span>
  );
}

/** Titular de sección: `accent` es la palabra resaltada en color de marca. */
export function SectionHeading({ eyebrow, title, accent, after, subtitle, align = "center", as: H = "h2", className }: { eyebrow?: string; title: string; accent?: string; after?: string; subtitle?: ReactNode; align?: "center" | "left"; as?: "h1" | "h2"; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4", align === "center" ? "items-center text-center" : "items-start", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <H className="text-balance text-fg type-title-sm md:type-title-md lg:type-title">
        {title}
        {accent && <> <span className="text-fg-accent-display">{accent}</span></>}
        {after && <> {after}</>}
      </H>
      {subtitle && <p className={cn("max-w-prose text-pretty text-fg-secondary type-body md:type-lead", align === "center" && "mx-auto")}>{subtitle}</p>}
    </div>
  );
}

export function Section({ id, children, className, label }: { id?: string; children: ReactNode; className?: string; label?: string }) {
  return (
    <section id={id} aria-label={label} className={cn("xo-container xo-rails", className)}>
      {children}
    </section>
  );
}
