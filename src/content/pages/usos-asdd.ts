// Revisión dic-2026 (2.3): bloque «Así funciona ASDD en este caso» en las 11 fichas de casos de uso, ES y EN.
// No se redacta texto nuevo:
//   · Entender y Mejorar → el ciclo general del documento de visión §4 (`home.cycle.steps`, igual en las 11).
//     [PENDIENTE] texto propio por caso, si el cliente lo entrega. «Mejorar» sigue a la espera de validación de producto.
//   · Construir → la frase de XOneCode del bloque «Nuestras piezas» de cada ficha (literal).
//   · Operar → la frase de XOne del mismo bloque (literal).
import type { Block, Page } from "./types";
import { home as homeES } from "../site.es";
import { home as homeEN } from "../site.en";

type Lang = "es" | "en";
const HOME = { es: homeES, en: homeEN };
const PIECES_EYEBROW = { es: "Nuestras piezas", en: "Our pieces" };
const HEAD = {
  es: { index: "Fases", eyebrow: "Las cuatro fases", title: "Así funciona ASDD", accent: "en este caso" },
  en: { index: "Stages", eyebrow: "The four stages", title: "How ASDD works", accent: "in this case" },
};

const sentence = (s: string) => (/[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** Frase de una pieza («XOne», «XOneCode») en el bloque de piezas de la ficha, venga como celda o como fila. */
function pieceText(block: Block, name: string): string | undefined {
  if (block.type === "cells") {
    const it = block.items.find((i) => i.lead === name || i.label === name);
    return it && sentence(it.text);
  }
  if (block.type === "rows") {
    const it = block.items.find((i) => i.title === name);
    if (!it) return undefined;
    const parts = it.text.length ? it.text : it.list ?? [];
    return parts.length ? parts.map(sentence).join(" ") : undefined;
  }
  return undefined;
}

/** El bloque ASDD de una ficha, a partir de su propio bloque de piezas. */
function asddBlock(pieces: Block, lang: Lang, slug: string): Block {
  const c = HOME[lang].cycle;
  const [understand, build, operate, improve] = c.steps;
  const build1 = pieceText(pieces, "XOneCode");
  const operate1 = pieceText(pieces, "XOne");
  if (!build1 || !operate1) throw new Error(`[usos-asdd] ${slug} (${lang}): falta la frase de XOneCode o de XOne en «${PIECES_EYEBROW[lang]}»`);
  const cell = (s: typeof understand, lead: string, text: string) => ({
    label: s.tag, icon: s.icon, lead, text, more: [`${c.decideLabel}: ${s.decide.charAt(0).toLowerCase()}${s.decide.slice(1)}`],
  });
  return {
    type: "cells", cols: 4, ...HEAD[lang],
    items: [
      cell(understand, understand.who + ".", `${understand.lead} ${understand.text}`),
      cell(build, "XOneCode.", build1),
      cell(operate, "XOne.", operate1),
      cell(improve, improve.who + ".", `${improve.lead} ${improve.text}`),
    ],
  };
}

/** Inserta el bloque ASDD justo antes de «Nuestras piezas» en cada ficha y en los dos idiomas. */
export function withAsdd(pages: Record<string, Page>): Record<string, Page> {
  return Object.fromEntries(
    Object.entries(pages).map(([slug, page]) => [slug, Object.fromEntries((["es", "en"] as const).map((lang) => {
      const doc = page[lang];
      const at = doc.blocks.findIndex((b) => "eyebrow" in b && b.eyebrow === PIECES_EYEBROW[lang]);
      if (at < 0) throw new Error(`[usos-asdd] ${slug} (${lang}): no hay bloque «${PIECES_EYEBROW[lang]}»`);
      return [lang, { ...doc, blocks: [...doc.blocks.slice(0, at), asddBlock(doc.blocks[at], lang, slug), ...doc.blocks.slice(at)] }];
    })) as Page]),
  );
}
