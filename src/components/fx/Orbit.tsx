import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "../ui/Icon";
import { cn } from "../ui/utils";
import { useReducedMotion } from "./hooks";

export type OrbitNode = { icon: IconName; label: string };

/**
 * Órbita del hero. Tres arcos concéntricos alrededor de una píldora central (el único acento, con halo y
 * resplandor): el anillo interior es decorativo, el medio lleva las piezas principales (con nombre y un radio
 * con pulso hacia el centro) y el exterior, más tenue, los elementos secundarios. Los anillos giran muy
 * despacio en sentidos opuestos; los nodos se contrarrotan para quedar derechos. Laterales, techo y la mitad
 * inferior se funden con máscara. Movimiento reducido: quieta. Decorativa: se describe con `label`.
 */
export function Orbit({ center, inner, outer, label, className }: { center: string; inner: OrbitNode[]; outer: OrbitNode[]; label: string; className?: string }) {
  const reduced = useReducedMotion();
  const mask = "linear-gradient(to right,transparent,#000 14%,#000 86%,transparent),linear-gradient(to bottom,transparent,#000 10%,#000 calc(100% - 64px),transparent calc(100% - 36px))";
  return (
    <div role="img" aria-label={label} className={cn("relative h-[384px] w-full max-lg:h-[250px]", className)}>
      {/* resplandor de acento bajo el centro */}
      <div aria-hidden className="pointer-events-none absolute bottom-16 left-1/2 h-[360px] w-[720px] -translate-x-1/2 translate-y-1/2 bg-[radial-gradient(closest-side,var(--xo-color-cyan-alpha-24),transparent)] max-lg:bottom-10 max-lg:h-[220px] max-lg:w-[420px]" />
      <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ maskImage: mask, WebkitMaskImage: mask, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}>
        <Stage>
          <span className="absolute rounded-full border border-dashed border-line-faint" style={{ width: 280, height: 280, left: -140, top: -140 }} />
          <Ring r={390} nodes={outer} duration={180} reverse reduced={reduced} offset={8} size={44} tone="muted" />
          <Ring r={250} nodes={inner} duration={14} reduced={reduced} offset={0} size={64} tone="strong" spokes sway={10} span={140} />
        </Stage>
      </div>
      <Stage>
        <span className="absolute inline-flex h-14 -translate-x-1/2 -translate-y-1/2 items-center rounded-pill bg-(--xo-color-accent-solid) px-8 type-item text-(--xo-color-accent-solid-fg) shadow-accent">
          {!reduced && <i aria-hidden className="xo-halo absolute inset-0 rounded-pill border border-(--xo-color-accent-solid)" />}
          {center}
        </span>
      </Stage>
    </div>
  );
}

/** Punto de origen de la órbita: centro abajo; en móvil se escala desde ahí. */
function Stage({ children }: { children: ReactNode }) {
  return <div className="absolute bottom-16 left-1/2 size-0 max-lg:bottom-10 max-lg:scale-[0.56]">{children}</div>;
}

/**
 * Un anillo. Sin `sway` gira entero (`duration` s por vuelta); con `sway` se reparte en `span` grados y oscila
 * ±`sway` grados (`duration` s por ida), de modo que todos sus nodos quedan siempre a la vista.
 */
function Ring({ r, nodes, duration, reverse, reduced, offset, size, tone, spokes, sway, span = 360 }: {
  r: number; nodes: OrbitNode[]; duration: number; reverse?: boolean; reduced: boolean; offset: number; size: number; tone: "strong" | "muted"; spokes?: boolean; sway?: number; span?: number;
}) {
  const spin = (dir: boolean): CSSProperties | undefined =>
    reduced ? undefined
    : sway ? ({ "--sway": `${dir ? sway : -sway}deg`, animation: `xo-sway ${duration}s var(--xo-easing-in-out) infinite alternate` } as CSSProperties)
    : { animation: `xo-orbit ${duration}s linear infinite ${dir ? "reverse" : "normal"}` };
  const step = span / nodes.length;
  const strong = tone === "strong";
  return (
    <>
      <span className={cn("absolute rounded-full border", strong ? "border-line" : "border-line-faint")} style={{ width: r * 2, height: r * 2, left: -r, top: -r }} />
      <div className="absolute size-0" style={spin(!!reverse)}>
        {nodes.map((n, i) => {
          const a = (span < 360 ? -90 - span / 2 + step / 2 : -90) + offset + i * step;
          const rad = (a * Math.PI) / 180;
          return (
            <span key={n.label + i}>
              {/* radio: línea fina del centro al nodo, con un pulso de acento que viaja hacia el centro */}
              {spokes && (
                <span className="absolute left-0 top-0 h-px origin-left bg-linear-to-r from-transparent to-line-loud" style={{ width: r - size / 2, rotate: `${a}deg` }}>
                  {!reduced && <i className="xo-spoke absolute -top-[1.5px] left-0 size-1 rounded-pill bg-accent shadow-[0_0_8px_2px_var(--xo-color-accent-solid)]" style={{ "--r": `${r - size / 2}px`, animationDelay: `${(i * 1.3).toFixed(1)}s` } as CSSProperties} />}
                </span>
              )}
              <span title={n.label}
                className={cn("absolute inline-flex items-center justify-center rounded-full border", strong ? "border-line-loud bg-surface text-fg shadow-float" : "border-line-faint bg-bg-subtle text-fg-muted")}
                style={{ width: size, height: size, left: Math.cos(rad) * r - size / 2, top: Math.sin(rad) * r - size / 2, ...spin(!reverse) }}>
                <Icon name={n.icon} size={strong ? 24 : 18} />
                {strong && <span className="absolute top-full mt-2 whitespace-nowrap rounded-xs bg-bg px-1.5 py-0.5 type-overline text-fg-muted max-lg:hidden">{n.label}</span>}
              </span>
            </span>
          );
        })}
      </div>
    </>
  );
}
