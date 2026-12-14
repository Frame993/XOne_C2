# Plan de cambios v2 — revisión «Cambios para el diseñador» (2-dic-2026)

Documento de **planificación**, ejecutado en la rama `changes-v2` (estado al 14-dic-2026 en §6).
Fuente de la revisión: `docs/XOne_Web_ASDD_Cambios_para_disenador.docx` (13 cambios: 5 de prioridad 1, 5 de prioridad 2, 3 de prioridad 3).

## 1. Resumen, alcance y reglas

**Qué pide la revisión.** Cinco correcciones antes del evento de Valencia (los correos de campaña enlazan a la web), cinco ajustes de mensaje y tres de estructura. La revisión se hizo sobre xone-c2.netlify.app en español; **no revisó el inglés**, así que cada cambio de texto de este plan incluye su par EN.

**Estado general.**

| Grupo | Cambios | Situación |
|---|---|---|
| Se pueden ejecutar ya (texto aprobado en la revisión) | 1.1, 1.2, 1.5, 2.1, 2.4, 3.2 (con una decisión de redacción) | Sin dependencias del cliente |
| Técnicos, sin contenido nuevo | 1.3, 3.3 | 1.3 necesita dominio final e imagen para compartir; 3.3 no es código |
| Estructura, con decisiones abiertas | 3.1, 2.2 (titular) | Hay que decidir qué pasa con tres secciones que la lista nueva no nombra |
| Bloqueados en parte por datos del cliente | 1.4, 2.2 (vídeo Pascual), 2.3 (texto por caso), 2.5 | Se monta la estructura; el dato va como `[PENDIENTE]` |

**Reglas que aplican** (no se repiten aquí; léelas antes de ejecutar):

- [`CLAUDE.md`](../CLAUDE.md): no inventar contenido, no cambiar el estilo, ES y EN con la misma estructura, páginas nuevas con slug en `slugs.ts`, verificación obligatoria.
- [`docs/GUIA-DESARROLLO.md`](GUIA-DESARROLLO.md) §5 (secciones de la Home y `TOTAL`), §2 (bloques de página), §8 (verificación).
- [`docs/GUIA-MARCA.md`](GUIA-MARCA.md) y la skill `.claude/skills/xone-voz/SKILL.md` (vocabulario, sin cifras, «NappAI Voice», glosa de ASDD).
- [`CONTENT_MAP.md`](../CONTENT_MAP.md): todo lo que falte se anota como `[PENDIENTE]` y se pregunta.
- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md): solo utilidades de tokens y roles `type-*`.

**Criterio sobre el texto.** El texto que propone la revisión se trata como **fuente aprobada**. Las traducciones al inglés son nuestras y van marcadas «EN propuesto» para que alguien las valide. Todo lo demás que haga falta escribir y no esté en la revisión, en `docs/vision-asdd.md`, en las fichas o en xone.es **no se escribe**: va a `[PENDIENTE]`.

---

## 2. Los 13 cambios

### Prioridad 1 — antes del evento

#### 1.1 Quitar el lema antiguo de la portada

| | |
|---|---|
| **Pide** | Eliminar «La experiencia que conoces, con la IA que necesitas» bajo los botones del hero. Opcional: sustituir por «Más de 20 años de operación real, ahora con agentes.» |
| **Estado actual** | `hero.signature` en `src/content/site.es.ts:106` y `src/content/site.en.ts:106`. Se pinta en `src/pages/Home.tsx:75` (`<Reveal … as="p">{h.signature}</Reveal>`). También figura como «Firma» en la tabla de frases aprobadas de `docs/GUIA-MARCA.md:25` y viene de `docs/vision-asdd.md` §12.2. |
| **Cambio propuesto** | Borrar la clave `signature` en ES y EN y la línea 75 de `Home.tsx`. **Recomendación: no poner la línea de apoyo.** La frase alternativa ya está en la sección «Qué es ASDD» (`home.what.title` + `accent`, `site.es.ts:192`) y el hero ya muestra «+20 años en operación de campo» en `hero.proof`; ponerla también bajo los botones sería la tercera repetición en dos pantallas. Quitar la fila «Firma» de `GUIA-MARCA.md` (o marcarla como retirada). |
| **Contenido** | Aprobado. Nada pendiente. |
| **Dependencias** | Mismo componente que 2.1 y 3.2: la altura del hero se recalcula sola (`useLayoutEffect` de `Hero`, `Home.tsx:39-51`), pero hay que mirar el resultado tras los tres cambios juntos. |
| **Verificar** | `grep -rn "experiencia que conoces\|experience you know" src docs/GUIA-MARCA.md` → sin resultados. Capturas del hero a 1440 y 390, ES y EN. |

#### 1.2 Quitar la etiqueta «MENSAJE PRINCIPAL»

| | |
|---|---|
| **Pide** | En la tarjeta de ASDD de «Dos soluciones, una plataforma», cambiar «MENSAJE PRINCIPAL» por «LA NUEVA PLATAFORMA» (en paralelo con «LA BASE»). |
| **Estado actual** | `home.solutions.items[0].tag`: «Mensaje principal» en `site.es.ts:230`, «Main message» en `site.en.ts` (misma clave, ≈ línea 228). Se pinta en `Solutions`, `Home.tsx:244`; las mayúsculas las pone `type-overline`. El origen es una nota interna de `vision-asdd.md:120`. |
| **Cambio propuesto** | ES: `tag: "La nueva plataforma"`. EN propuesto: `tag: "The new platform"`. Sin cambios en el TSX. |
| **Contenido** | Aprobado. |
| **Dependencias** | **3.1 no incluye «Dos soluciones» en la portada nueva.** Si se confirma que esa sección sale de la Home (pregunta 7), este cambio deja de verse; aun así se hace ahora porque es P1, cuesta una línea y la etiqueta se reutiliza si la sección se mueve a otra página. |
| **Verificar** | `grep -rni "mensaje principal\|main message" src` → sin resultados. Captura de la sección. |

#### 1.3 Pre-renderizar las páginas (buscadores, IA y vistas previas)

**Pide.** Que cada página se sirva ya generada, con su título, descripción e imagen para compartir.

**Estado actual.**

- `index.html` devuelve `<div id="root"></div>` y un único `<title>XOne · Agent Self-Driven Development Platform</title>`. No hay `description`, `canonical`, `og:*` ni `twitter:*`.
- `public/_redirects`: `/*  /index.html  200`. Todas las rutas reciben el mismo HTML; las URL inexistentes responden 200 (404 «blanda»).
- `src/index.tsx`: `createRoot(...).render(<App />)`; `App` elige `Home`, `EventPage`, `ContentPage` o `NotFound` según `currentSlug`. No hay enrutador de cliente: cada enlace recarga la página, lo que encaja bien con HTML estático por ruta.
- `useHead` (`src/components/layout/SiteLayout.tsx:8-24`) pone `title`, `description`, `lang` y `hreflang` **en el navegador**, con `href` relativos; no pone `canonical`, `x-default` ni Open Graph.
- **La lista de rutas ya existe**: `["", ...BUILT_SLUGS]` (`src/content/pages/slugs.ts`, que incluye `SPECIAL_SLUGS` y `BUILT_NEWS`) × `es`/`en`. Son unas 91 rutas por idioma, ≈ 182 archivos HTML.
- **Los metadatos ya existen por página**: `PAGES[slug][es|en].seo` (`src/content/pages/*.ts`), `eventPage.seo` (`site.*.ts:147`), `articleDoc(slug).seo` (`src/pages/blocks/News.tsx:181`) y la Home (`Home.tsx:525`: título fijo y `description={C.hero.subtitle}`).
- **Obstáculo para renderizar en servidor**: el idioma y la ruta se fijan al **importar** los módulos. `src/i18n.ts:9-16` lee `location.pathname` en el nivel de módulo; `src/content/xone.ts:7` elige `site.es` o `site.en` al importar; `site.*.ts` llama a `link()` y `alternate()` al importar (p. ej. `nav.secondary.href`). Un mismo proceso no puede renderizar dos rutas con la misma instancia de módulos.
- No hay `sitemap.xml` ni `robots.txt` en `public/`, ni ninguna imagen apta para `og:image` (solo SVG en `public/brand/`).
- `react-dom/server` ya está en `node_modules` (viene con `react-dom`). Playwright **no** está instalado.

**Opciones evaluadas.**

| Opción | Cómo | A favor | En contra |
|---|---|---|---|
| **A. Captura con navegador sin interfaz** tras el build | Servir `dist/`, abrir cada ruta con Playwright y guardar `outerHTML` en `dist/<ruta>/index.html` | Cero cambios en la app; captura también lo que pone `useHead` | Chromium en el build de Netlify (peso, tiempo, dependencias del sistema). Captura el DOM **después** de ejecutar JS: estados de `Reveal`, clase `xo-gr`, `minHeight` en línea, escenas a medio animar. Al cargar, `createRoot` reemplaza ese DOM por el estado inicial → riesgo de parpadeo. No permite hidratar |
| **B. Script de build con `react-dom/server`** (recomendada) | `vite build --ssr` de una entrada de servidor + `scripts/prerender.mjs` que recorre la lista de rutas y escribe los HTML; el cliente pasa a `hydrateRoot` | Sin dependencias nuevas ni navegador en CI; rápido y determinista; HTML en estado inicial limpio; hidratación real; usa la lista y los `seo` que ya existen | Hay que resolver «idioma y ruta al importar» y revisar los componentes que leen el navegador durante el render |
| **C. Framework o plugin SSG** (vite-react-ssg, vike, Astro, Next) | Adoptar enrutador y estructura del plugin | Solución «de catálogo» | Reescritura de `index.tsx` e `i18n.ts`; dependencias nuevas; compatibilidad no comprobada con Vite 8 / TypeScript 7 del proyecto. Desproporcionado para una web sin enrutador de cliente |
| **D. Prerender en el borde de Netlify** (solo para robots) | Extensión de Netlify | Sin código | Solo vale mientras el sitio esté en Netlify (producción será xone.es, alojamiento por confirmar); sirve contenido distinto a robots y a personas; disponibilidad actual sin comprobar. Como mucho, parche temporal |

**Recomendación: opción B, en dos entregas** para que la parte urgente (vistas previas de los correos) no espere a la parte delicada (hidratación).

**1.3a — Metadatos estáticos por ruta** (cubre correos, LinkedIn, WhatsApp y el título en buscadores):

1. Nuevo módulo de datos sin React, p. ej. `src/prerender/routes.ts`, que exporte `routes(): { path, lang, slug, title, description, image? }[]` a partir de `BUILT_SLUGS`, `PAGES[slug][lang].seo`, `site.es`/`site.en` (`eventPage.seo`, Home) y las noticias. `PAGES` ya contiene `es` y `en` en el mismo objeto, así que **los `seo` no dependen del idioma de importación**; para Home y evento se importan `site.es` y `site.en` directamente (solo se leen cadenas, no los `href`). Las noticias necesitan una variante de `articleDoc` que reciba el idioma (hoy usa `t()`).
2. `scripts/prerender.mjs` (después de `vite build`): carga ese módulo (compilado con `vite build --ssr` o con `ssrLoadModule`), toma `dist/index.html` como plantilla y escribe `dist/<ruta>/index.html` y `dist/en/<ruta>/index.html` con: `<html lang>`, `<title>`, `meta description`, `link rel="canonical"` (absoluto), `hreflang` `es`, `en` y `x-default` (absolutos), `og:title`, `og:description`, `og:url`, `og:type`, `og:locale`, `og:image`, `twitter:card`.
3. Dominio en una variable (`SITE_URL`; en Netlify existe `URL`) para que canónicos y `og:url` valgan en pruebas y en xone.es.
4. `sitemap.xml` y `robots.txt` generados desde la misma lista. En el sitio de pruebas, `noindex` (pregunta 3).
5. `dist/404.html` y cambio de `public/_redirects` a `/*  /404.html  404`: Netlify sirve primero los archivos que existen, así que las rutas generadas siguen funcionando y las inexistentes devuelven 404 de verdad. En desarrollo no cambia nada (Vite sigue resolviendo en el navegador).
6. `package.json`: `"build": "node scripts/build-tokens.mjs && tsc && vite build && node scripts/prerender.mjs"`. `netlify.toml` no cambia (`npm run build`, `dist`).
7. `useHead` se queda como está (mantiene coherencia si algo cambia en cliente) y se amplía con `canonical`, o se retira cuando 1.3b esté hecho.
8. `PageDoc.seo` (`src/content/pages/types.ts:55`) gana `image?: string` opcional; por defecto, una imagen común.

**1.3b — HTML del cuerpo + hidratación** (cubre ChatGPT, Perplexity e indexación sin JS):

1. Entrada de servidor (`src/entry-server.tsx`) que exporte `render()` con `renderToString(<App />)`; extraer `App` de `src/index.tsx` a un módulo compartido.
2. Resolver «idioma y ruta al importar». Dos caminos:
   - **Mínimo (recomendado para empezar):** `i18n.ts:9` ya tiene `typeof location !== "undefined"`. El script define `globalThis.location = { pathname }` y **reevalúa el bundle de servidor por cada ruta** (bundle SSR en un solo archivo + `import()` con sufijo distinto, o un `worker`/proceso por ruta). Son ≈ 182 evaluaciones de un archivo; es barato.
   - **Limpio (más cambio):** convertir `locale`, `currentSlug`, `t()` y `link()` en funciones que lean un contexto. Toca casi todos los archivos de contenido; no se recomienda en esta tanda.
3. Cliente: `hydrateRoot` cuando `#root` trae contenido, `createRoot` si no (desarrollo).
4. Revisar desajustes de hidratación. Sitios ya localizados que leen el navegador o valores no deterministas: `useReducedMotion` (`src/components/fx/hooks.ts:4`, lee `matchMedia` en el estado inicial), `Motion.tsx:22` (contador que depende de `reduced`), y los archivos con `Math.random`/`Date` (`GridCanvas.tsx`, `GlyphField.tsx`, `Motion.tsx`, `Home.tsx` en `useLogoFlips`, `blocks/News.tsx`). Lo que ya está dentro de `useEffect`/`useLayoutEffect` no da problema (p. ej. `minH` del hero, `useLogoFlips`).
5. El `<script>` de `index.html` que añade la clase `xo-gr` se conserva: sin JS no se oculta nada, que es justo lo que necesita un robot.

**Contenido.**

- `[PENDIENTE]` **Imagen para compartir** (1200 × 630, PNG o JPG): no existe ninguna. Hace falta al menos una genérica de marca; opcionalmente una por familia (ASDD, casos de uso, evento). Es una pieza de diseño, no se improvisa.
- `[PENDIENTE]` **Dominio canónico** y fecha de paso a xone.es.
- Varias descripciones repiten la entrada del hero de su página; no se reescriben aquí (la revisión solo pide que sean propias de cada página, y ya lo son).

**Riesgos y dependencias.**

- La descripción de la Home es `C.hero.subtitle` (`Home.tsx:525`): cambia sola con 2.1, que es lo que pide la revisión (la frase de los cuatro verbos deja de estar en la descripción).
- 1.4 añade un formulario: si se elige Netlify Forms, **necesita** HTML estático (1.3b) para que Netlify lo detecte.
- 1.3b debe hacerse con la estructura de la Home ya estable o, si se hace antes, repetir la revisión de hidratación tras 3.1.
- `scripts/audit.mjs` se ejecuta hoy contra el servidor de desarrollo, que no tiene los HTML generados.

**Verificar.**

- `npm run build` y luego `npm run preview`.
- `curl -s http://localhost:4173/asdd/ | grep -E "<title>|description|og:|canonical|hreflang"` en 4-5 rutas ES y EN: título y descripción distintos en cada una.
- (1.3b) `curl -s … | grep -c "<h1"` → 1, y el texto del hero presente sin ejecutar JS. Consola sin avisos de hidratación.
- Ampliar `scripts/audit.mjs` con una pasada sin JavaScript (título único, descripción, `og:image`, canónico, un `h1`) y ejecutarlo contra `vite preview`.
- En el despliegue de pruebas: validadores de vista previa de LinkedIn y de Facebook/WhatsApp con dos URL distintas.

#### 1.4 Completar la página del evento

**Pide.** En `/evento-valencia/`: fecha (tentativa: 20 de enero de 2027) y ciudad, programa en 3-4 puntos, aviso de aforo limitado o por invitación, formulario de inscripción. En la portada: cambiar «Próximamente» por la fecha y un botón «Reserva tu plaza».

**Estado actual.**

| Dónde | Qué hay |
|---|---|
| `eventPage` — `site.es.ts:145-160`, `site.en.ts:144-159` | `seo`, `eyebrow`, `badge: "Próximamente"`, `title`, `accent`, `topic`, `meanwhile`, `links` (3), `mail` |
| `src/pages/EventPage.tsx` | `EventHero` (píldora + `h1` + píldora «Próximamente») y un bloque «Mientras tanto» con tres enlaces y el correo. Es página especial (`SPECIAL_SLUGS` en `slugs.ts:5`), no usa `ContentPage` |
| `home.event` — `site.es.ts:246`, EN equivalente | `badge: "Próximamente"`, `cta.label: "Explorar"`. Se pinta en `EventBand`, `Home.tsx:400-421` |
| `nav.menus[4].featured` — `site.es.ts:92`, `site.en.ts` equivalente | `overline: "Evento · Próximamente"`, `cta: "Explorar"` |
| `announcement` — `site.es.ts:12`, `site.en.ts:13` | «… en Valencia · Próximamente». La barra está desactivada por defecto (`SiteLayout`, `announcement = false`) |
| Formularios | El único que existe (`src/pages/blocks/Extra.tsx:70-130`) **solo abre el programa de correo** (`mailto:`); la política de privacidad dice que la web no guarda ni envía datos |
| Documentación | `docs/GUIA-MARCA.md` (fila «Evento»: botón **Explorar**), `CONTENT_MAP.md` (`[PENDIENTE]` del evento), comentario de cabecera de `EventPage.tsx` |

**Cambio propuesto.**

1. Ampliar `eventPage` en ES y EN con claves nuevas, **todas opcionales en el render** (lo que no tenga dato no se pinta; no se publican huecos ni textos de relleno):
   - `date` (texto visible) y `dateISO`; `city`; `venue` y `time` si llegan.
   - `notice` (aforo limitado o por invitación).
   - `programme: { title, items: string[] }` (3-4 puntos).
   - `registration: { title, cta, mode, href? }`.
2. `EventPage.tsx`: en el hero, la píldora de `badge` pasa a mostrar la fecha y se añade el botón de inscripción. Debajo, con piezas que ya existen (`SectionIndex`, `xo-cells`, lista numerada como el bloque `chips`): banda de datos (fecha · ciudad · aforo), programa e inscripción. «Mientras tanto» se mantiene al final con otro rótulo si procede.
3. Portada y resto: `home.event.badge` → fecha; `home.event.cta.label` → «Reserva tu plaza» (el documento de visión ya decía «Reservar plaza», §12.10); `nav.menus[4].featured.overline` y `cta`; `announcement.text` y `cta`; `eventPage.seo.description`.
4. **Inscripción — tres vías; decide el cliente (pregunta 2):**

| Vía | Qué supone | Comentario |
|---|---|---|
| a) Enlace al formulario del CRM que envía la campaña | `registration.href` externo; cero datos en la web | **Recomendada**: los correos salen de un CRM, que ya gestiona consentimiento y listas |
| b) Formulario que prepara un correo (`mailto:`), como el de contacto | Reutiliza el patrón de `Extra.tsx`; coherente con la política de privacidad actual | Poca conversión y sin registro de inscritos; sirve como solución provisional |
| c) Formulario con envío real (Netlify Forms u otro servicio) | Requiere 1.3b, cambiar el texto de privacidad (la web pasaría a recoger datos) y solo funciona en ese alojamiento | No recomendado sin confirmar dónde se aloja xone.es |

**Contenido.**

- Aprobado por la revisión: que haya fecha, programa, aviso de aforo, inscripción y el botón «Reserva tu plaza». EN propuesto: «Reserve your seat».
- `[PENDIENTE]` **fecha**: la revisión la da como *tentativa* (20-ene-2027). No se publica hasta que el cliente la confirme o autorice mostrarla como provisional.
- `[PENDIENTE]` lugar exacto y hora; **programa** (los 3-4 puntos: la revisión no los da); texto del aviso (¿«Aforo limitado» o «Solo con invitación»?); vía de inscripción y su URL; a quién se dirige la página (¿solo partners?, enlaza con 2.5).

**Riesgos y dependencias.** 2.4 toca `eventPage.links[1].text` (misma zona del archivo: hacerlos en el mismo orden para no pisarse). 1.3a debe estar antes de enviar correos (vista previa propia del evento). El bloque es temporal: anotar su retirada tras el evento, como ya dicen los comentarios de `site.es.ts:11` y `:245`.

**Verificar.** `grep -rn "Próximamente\|Coming soon" src` → sin resultados (cuando haya fecha). Capturas de `/evento-valencia/` y `/en/evento-valencia/` y de la banda de la portada a 1440 y 390. Probar el flujo de inscripción completo. Auditoría con 0 problemas.

#### 1.5 Texto alternativo en las imágenes

| | |
|---|---|
| **Pide** | 8 de las 36 imágenes de la portada no tienen texto alternativo; dar a cada una una descripción corta («Logo de Sacyr»). |
| **Estado actual** | Las 36 imágenes salen de dos sitios. **28** son la cinta de clientes (`Logos`, `Home.tsx:98-100`: 14 logos × 2 copias de `Marquee`; la segunda copia va con `aria-hidden`, `src/components/fx/Motion.tsx:83`), con `alt={c.name}` (solo el nombre). **8** son los logos que aparecen en reposo en las tarjetas de casos de éxito (`Cases`, `Home.tsx:386`): `alt=""` dentro de un `<span aria-hidden>`. Son 8 porque solo 8 de los 12 casos tienen logo en `clients` (`CASE_LOGO`, `Home.tsx:316`): Iberdrola, Gamesa, Sacyr, Navantia, Orenes, Loomis, JCarrion y Cofares. El `alt=""` fue deliberado (decorativo: el nombre ya está escrito en la tarjeta) y por eso `scripts/audit.mjs` no lo marca (solo detecta la ausencia del atributo). |
| **Cambio propuesto** | (1) `Home.tsx:386`: `alt={t(\`Logo de ${c.name}\`, \`${c.name} logo\`)}`. El contenedor sigue con `aria-hidden` (el lector de pantalla no lo lee dos veces; el texto queda disponible para buscadores y auditorías). (2) `Home.tsx:100`: `alt` y `note` con el mismo formato «Logo de …». (3) Mismo formato en los muros de logos de las páginas interiores (`src/pages/blocks/Extra.tsx:16`) para que sea coherente. No se tocan las imágenes realmente decorativas (`blocks/News.tsx:52` y `:145`, portadas con el título al lado). |
| **Contenido** | Aprobado («Logo de {nombre}»). Los nombres ya están en `clients` (`site.es.ts:117-122`). |
| **Dependencias** | Si 3.1 mueve la cinta de clientes o la sección de casos, el cambio viaja con el componente. |
| **Verificar** | En la consola del navegador, en `/` y `/en/`: `[...document.images].filter(i => !i.alt).length` → 0. Opcional: endurecer `audit.mjs` para marcar `alt` vacío fuera de un contenedor `aria-hidden`. |

### Prioridad 2 — mensaje

#### 2.1 Simplificar el inicio de la portada

| | |
|---|---|
| **Pide** | Título: «La plataforma que necesitas, con agentes de IA que entienden tu operación». Subtítulo: «Agentes de IA propios que entienden tu proceso, construyen la app a medida y la ponen a trabajar en la calle. Tú decides.» Dejar la frase de los cuatro verbos solo en «Las cuatro piezas». |
| **Estado actual** | `hero.title` / `hero.accent` / `hero.subtitle` en `site.es.ts:103-105` y `site.en.ts` (bloque `hero`, líneas 100-114). Pintado en `Home.tsx:70`. La frase de los cuatro verbos aparece hoy en **cuatro** sitios: `hero.subtitle`, la descripción de la Home (`Home.tsx:525`, que reutiliza `hero.subtitle`), `home.pieces.title` + `accent` (`site.es.ts:209`) y el destacado del menú Productos (`nav.menus[1].featured.title`, `site.es.ts:89`). El titular actual se repite en `footer.statement` (`site.es.ts:176`) y es el «Titular principal» de `GUIA-MARCA.md`. |
| **Cambio propuesto** | ES: `title: "La plataforma que necesitas,"`, `accent: "con agentes de IA que entienden tu operación"`, `subtitle` = el texto de la revisión. EN propuesto: `title: "The platform you need,"`, `accent: "with AI agents that understand your operation"`, `subtitle: "Our own AI agents that understand your process, build the tailor-made app and put it to work in the field. You decide."` La descripción para buscadores cambia sola. Actualizar el comentario de `HeroOrbit` (`Home.tsx:18`, «en el orden del subtítulo») y la tabla de `GUIA-MARCA.md` §2. |
| **Contenido** | Aprobado. Por decidir (pregunta 5): si `footer.statement` adopta el titular nuevo (recomendado, para que el cierre de marca coincida con la portada) y si el destacado del menú Productos conserva la frase de los cuatro verbos (recomendado: sí; es el menú de las piezas y la revisión solo señala portada y descripción). |
| **Riesgos** | El titular nuevo tiene 13 palabras; en nov-2026 se acortó a propósito a 4-9 (nota en `CONTENT_MAP.md` §0). Mirar los saltos de línea a 390 y 1440 (`text-balance` ya está en `SectionHeading`). Mismo componente que 1.1 y 3.2. Si 3.1 funde las piezas en el ciclo, la frase de los cuatro verbos debe seguir visible allí. |
| **Verificar** | Capturas del hero. `grep -rn "NappAI Voice escucha" src/content/site.es.ts` → solo en `home.pieces` y en el menú. Barrido de términos de la skill `xone-voz` §4. |

#### 2.2 Pruebas de ASDD, no solo de movilidad

| | |
|---|---|
| **Pide** | Titular la sección de clientes como «La base: más de 20 años en producción con XOne EMM». Añadir un bloque con la demo de Calidad Pascual (vídeo corto del bucle cerrado), si el cliente lo autoriza. |
| **Estado actual** | `Cases` (`Home.tsx:363-397`): cabecera escrita en el TSX con `t()` (`Home.tsx:370`): eyebrow «Casos de éxito», título «Clientes» + «en producción» y un subtítulo de sectores. `Testimonials` (`Home.tsx:426-493`): «Lo que dicen nuestros clientes», con citas que incluyen cifras («85%», «50%») ya anotadas como pendientes en `CONTENT_MAP.md`. Calidad Pascual solo aparece como logo (`site.es.ts:119`). **No hay ningún componente de vídeo en el proyecto** ni material de la demo en el repositorio. |
| **Cambio propuesto** | (1) Mover la cabecera a contenido: nueva clave `home.proof` en `site.es.ts`/`site.en.ts` (`eyebrow`, `title`, `accent`, `subtitle`), como pide `GUIA-DESARROLLO.md` §5. ES: `title: "La base:"`, `accent: "más de 20 años en producción con XOne EMM"`. EN propuesto: `"The foundation:"` + `"more than 20 years in production with XOne EMM"`. Eyebrow e índice no deben repetir palabras del título (p. ej. índice «Pruebas», eyebrow «Clientes»). (2) Bloque de la demo: clave opcional `home.demo` (`title`, `text`, `video: { src, poster, captions }`), **que no se pinta mientras no exista**. Recomendación técnica: vídeo propio en `public/` con `<video controls preload="none" poster>` y subtítulos, sin incrustar YouTube (cookies de terceros frente a una política de privacidad que dice que la web no recoge datos). Lleva nombre accesible y respeta `prefers-reduced-motion` (sin reproducción automática). |
| **Contenido** | Titular: aprobado. `[PENDIENTE]`: autorización de Calidad Pascual; el archivo de vídeo (duración, formato, peso), imagen de portada y subtítulos; el texto que lo acompaña (la revisión no lo da y no está en las fuentes). |
| **Dependencias** | Se hace **junto con 3.1**: la sección 6 de la portada nueva es «Pruebas (demo de Pascual + clientes)». Cambia la numeración y `TOTAL`. La decisión sobre `Testimonials` es de 3.1 (pregunta 7). |
| **Verificar** | Capturas de la sección; sin el dato `home.demo`, la página no muestra hueco alguno. Con vídeo: peso de la página, reproducción en móvil, subtítulos. |

#### 2.3 Conectar los casos de uso con ASDD

| | |
|---|---|
| **Pide** | En las 11 páginas de casos de uso, un bloque corto «Así funciona ASDD en este caso» con las 4 fases: Entender, Construir, Operar y Mejorar. Hoy la palabra ASDD no aparece y solo se ve la fase de Operar. |
| **Estado actual** | Páginas en `src/content/pages/usos-a.ts` (01-04), `usos-b.ts` (05-08) y `usos-c.ts` (09-11), catálogo en `src/content/usos.ts`. `grep -c "ASDD"` en los tres archivos → 0. «Con la solución de XOne» está en `usos-a.ts:60` (EN `:124`). Cada ficha tiene un orden de bloques propio (reto, cómo lo resolvemos, el cambio, control, piezas, para quién, resultados…) y **ya incluye una frase propia de XOneCode** en su bloque de piezas (p. ej. `usos-a.ts:78`: «Construye y adapta la solución a la operación de cada cliente en mucho menos tiempo»; `usos-b.ts:79`, `usos-c.ts:82`…). El texto es literal de las fichas del cliente. La numeración de índices de `ContentPage` se calcula sola (`ContentPage.tsx:301-302`): añadir un bloque no exige tocar contadores. |
| **Cambio propuesto** | Un único generador compartido, p. ej. `src/content/pages/usos-asdd.ts` → `asddBlock(slug, lang): Block`, que devuelve un bloque `cells` de 4 columnas (tipo ya existente en `types.ts:17`), insertado en las 11 fichas justo antes del bloque de piezas, en ES y EN. Título: «Así funciona ASDD» + acento «en este caso» (EN propuesto: «How ASDD works» + «in this case»). Celdas: `label` = fase, `lead` = quién actúa, `text` = qué pasa. **Origen del texto de cada celda, sin inventar:** Entender y Mejorar → texto general del ciclo (`vision-asdd.md` §4, ya en `home.cycle.steps`), igual en las 11; Construir → la frase de XOneCode de cada ficha (literal); Operar → resumen de los pasos que la ficha ya describe en «Cómo lo resolvemos / Cómo funciona». Índice y eyebrow sin repetir palabras con el título (p. ej. índice «Fases», eyebrow «Las cuatro fases»; ojo: `usos-b.ts:39` ya usa el índice «Ciclo»). |
| **Contenido** | Aprobado: el título del bloque y las cuatro fases. `[PENDIENTE]`: texto **específico por caso** para Entender y Mejorar (la revisión no lo da; las fichas no lo tienen). Mientras no llegue, se usa el general del documento de visión. Además, «Mejorar» sigue pendiente de validar con producto (`vision-asdd.md:56`): solo se describe con lo que dice el documento. Por decidir (pregunta 9): si «Con la solución de XOne» (`usos-a.ts:60`) se cambia por «Con ASDD»; es texto literal de la ficha del cliente. |
| **Riesgos** | 22 documentos (11 × 2 idiomas): hacerlo con el generador, no a mano. Entender y Mejorar idénticos en las 11 páginas pueden leerse repetitivos; es el precio de no inventar. Las fichas PDF descargables no tendrán este bloque (pregunta 9). |
| **Verificar** | `grep -c "asddBlock" src/content/pages/usos-*.ts` → 22 usos (o 11 llamadas × 2). Capturas de 2-3 fichas a 1440 y 390 (4 columnas → 1 en móvil). Auditoría con 0 problemas en las 22 rutas. |

#### 2.4 Unificar «soluciones» y «casos de uso»

**Pide.** Usar siempre «casos de uso» para los once; «Soluciones» queda para ASDD y XOne EMM.

**Estado actual y cambio.**

| Archivo y clave | Ahora | Propuesto (ES) | EN propuesto |
|---|---|---|---|
| `site.es.ts:234` / `site.en.ts:232` — `home.usos.title` | «Once soluciones,» | «Once casos de uso,» | «Eleven use cases,» |
| `site.es.ts:156` / `site.en.ts:155` — `eventPage.links[1].text` | «Once soluciones, de la llamada a la calle.» | «Once casos de uso, de la llamada a la calle.» | «Eleven use cases, from the call to the street.» |
| `src/content/pages/asdd.ts:244` / `:254` — `seo` de `casos-de-uso-home` | título «Casos de uso: soluciones con agentes de IA»; descripción «Once soluciones en las que…» | «Casos de uso con agentes de IA \| XOne»; «Once casos de uso en los que…» | «Use cases with AI agents \| XOne»; «Eleven use cases in which…» |
| `asdd.ts:247` / `:257` — índice del listado | «Soluciones» / «Solutions» | «Catálogo» | «Catalogue» |
| `asdd.ts:135` (y su par EN) — `related[].desc` | «Once soluciones reales con agentes» | «Once casos de uso reales con agentes» | «Eleven real use cases with agents» |

**No se tocan** (uso correcto): el menú «Soluciones» (`groups.soluciones`), «Dos soluciones, una plataforma», «solución a medida», el grupo antiguo «Soluciones XOne» y las frases literales de las fichas («una sola solución»).

**Detalle a resolver al ejecutar.** En la portada, el eyebrow de esa sección ya es «Casos de uso» (`home.usos.eyebrow`); con el título nuevo se repetiría «casos de uso» en eyebrow y título, contra la regla de `GUIA-DESARROLLO.md` §2. Propuesta: cambiar el eyebrow por «En la operación» (rótulo que ya se usa en `asdd.ts`) y dejar el índice como está. Lo mismo en `asdd.ts:247`, donde el eyebrow es «Once casos de uso» y por eso se propone el índice «Catálogo».

**Contenido.** Aprobado. **Dependencias:** misma zona que 1.4 (`eventPage`) y 1.3 (`seo`). **Verificar:** `grep -rniE "once soluciones|eleven solutions|soluciones con agentes|solutions with AI" src` → sin resultados; capturas de la sección y de `/casos-de-uso-home/`.

#### 2.5 Dar presencia a los partners

| | |
|---|---|
| **Pide** | Un bloque o una página «Para partners» que explique qué ganan con ASDD (ejemplo: entregar proyectos más rápido con XOneCode) y un acceso en el menú «Empresa». |
| **Estado actual** | Ya existen cinco páginas de partners, **fuera del menú**: `partners`, `hazte-partner-xone`, `hazte-partner-formulario`, `programadepartners` y `socios-estrategicos-xone` (`src/content/pages/empresa.ts:129-270`, grupo `G.comunidad`; slugs en `slugs.ts:72-76`). Su texto es el de xone.es, con el mensaje anterior (p. ej. «desarrollos multiexperiencia» en `empresa.ts`, bloque «Ecosistema» del programa). El único acceso visible es el pie: `footer.columns[3]` «Hazte partner» (`site.es.ts:182`). El menú Empresa (`groups.empresa`, `site.es.ts:31-38`) tiene 6 entradas, ninguna de partners. |
| **Cambio propuesto** | **Paso 1 (sin texto nuevo, ejecutable ya):** añadir a `groups.empresa.items`, en ES y EN, una entrada «Para partners» → `link("hazte-partner-xone")`, icono `handshake` o `user-plus` (ambos existen), y mantener el enlace del pie. La descripción corta del menú se toma de la que ya usa el grupo antiguo («Únete a la red de partners XOne», `site.es.ts:79`). **Paso 2 (cuando llegue el texto):** página nueva `para-partners` con el mensaje ASDD para el canal (en `empresa.ts`, registro en `slugs.ts`, entrada del menú apuntando a ella, enlaces a las páginas existentes del programa). **Sin sección propia en la portada**: 3.1 fija nueve secciones y ninguna es de partners; si se quiere presencia en la Home, la vía coherente es una línea o enlace dentro del bloque del evento, que es donde se habla a la red de partners. |
| **Contenido** | Aprobado: el nombre «Para partners», su sitio en el menú Empresa y **una** idea de ejemplo (entregar proyectos más rápido con XOneCode). `[PENDIENTE]`: el resto del texto (qué gana un partner con ASDD, condiciones, llamada a la acción). No se redacta: una frase de ejemplo no da para una página. Por decidir (pregunta 10): si las páginas antiguas de partners se reescriben, se dejan o se retiran (pendiente que ya existía en `CONTENT_MAP.md`). |
| **Riesgos** | El paso 1 lleva tráfico del menú a una página con el mensaje antiguo; el barrido de términos de `xone-voz` ya marca «multiexperiencia» en esas páginas. Avisar al cliente. Séptima entrada en el menú Empresa: comprobar el panel en escritorio y móvil. |
| **Verificar** | Capturas del menú Empresa abierto (1440 y 390, ES y EN). Auditoría: el enlace no acaba en 404 ni sale a xone.es. |

### Prioridad 3 — estructura y detalles

#### 3.1 Acortar la portada a 9 secciones

**Pide.** Fundir las piezas dentro del ciclo y reordenar: 1 Inicio · 2 Qué es ASDD + lo que no es · 3 Ciclo (con las piezas) · 4 Bucle cerrado · 5 Casos de uso · 6 Pruebas (demo de Pascual + clientes) · 7 Evento · 8 Llamada a la acción · 9 Preguntas frecuentes.

**Estado actual** (`Home()`, `Home.tsx:523-541`; `const TOTAL = 10` en `Home.tsx:11`):

| Orden actual | Componente | Índice | Destino propuesto |
|---|---|---|---|
| 1 | `Hero` | — | Se queda (1) |
| 2 | `Logos` (cinta de clientes) | — | **Por decidir**: bajo el hero como hoy o dentro de «Pruebas» |
| 3 | `WhatIsASDD` | 01 | Se queda (2); ya incluye «lo que no es» (`home.what.not`) |
| 4 | `Cycle` | 02 | Se queda (3) y absorbe las piezas |
| 5 | `Pieces` | 03 | **Se funde en `Cycle`** |
| 6 | `Loop` | 04 | Se queda (4) |
| 7 | `Solutions` («Dos soluciones») | 05 | **No está en la lista nueva** → sale de la portada (por confirmar) |
| 8 | `UseCases` | 06 | Se queda (5) |
| 9 | `EventBand` | — | Baja a después de «Pruebas» (7) |
| 10 | `WhyXOne` | 07 | **No está en la lista nueva** → sale de la portada (por confirmar) |
| 11 | `Cases` | 08 | Pasa a «Pruebas» (6) con el titular de 2.2 |
| 12 | `Testimonials` | 09 | **Por decidir**: dentro de «Pruebas» o fuera |
| 13 | `CTA` | — | Se queda (8) |
| 14 | `FAQ` | 10 | Se queda (9) |

**Cambio propuesto.**

1. **Piezas dentro del ciclo.** Quitar `<Pieces />` de `Home()`. En `Cycle`, tras la rejilla 2 × 2, una fila compacta con las cuatro piezas (icono con `IconTile`, papel, nombre y enlace «Conocer …»), sin el párrafo largo, encabezada por la frase «NappAI Voice escucha, NappAI piensa, XOne ejecuta y XOneCode construye y mejora» (así la frase queda en un solo sitio de la portada, como pide 2.1). **No borrar `home.pieces.items`**: lo usa `HeroOrbit` (`Home.tsx:19`). Las filas «Quién actúa» de cada paso no cambian.
2. **Orden nuevo** en `Home()`: `Hero`, (`Logos`), `WhatIsASDD`, `Cycle`, `Loop`, `UseCases`, `Proof` (demo si existe + `Cases` + lo que se decida de `Testimonials`), `EventBand`, `CTA`, `FAQ`.
3. **Numeración.** Las «9 secciones» de la revisión cuentan también hero, evento y cierre, que en la web no llevan índice. Con índice quedan: 01 Qué es ASDD · 02 Ciclo · 03 Bucle · 04 Casos de uso · 05 Pruebas · 06 FAQ → **`TOTAL = 6`** (7 si las opiniones conservan índice propio). Actualizar todos los `n={…}`.
4. **Lo que sale de la portada no se pierde:** los cinco diferenciales de «Por qué XOne» están en `/asdd/` (bloque «Diferencias», `asdd.ts:132`) y «Dos soluciones» se explica en `/xone-emm/` y en el menú Soluciones. Las claves `home.solutions` y `home.why` se eliminan de `site.es.ts` y `site.en.ts` solo si no queda ningún uso (`WhyXOne` usa además `home.what.link`).
5. Las anclas `#piezas`, `#soluciones` y `#por-que-xone` desaparecen: no hay enlaces internos hacia ellas (comprobado con `grep` en `src`).
6. Actualizar la documentación que describe la portada: `GUIA-DESARROLLO.md` §5 (ejemplo «03 / 10» y tabla de patrones) y la nota de `CONTENT_MAP.md` §0 («Home rehecha con el apartado 12…»).

**Contenido.** No hay texto nuevo salvo el de 2.2. Las decisiones abiertas son de estructura (pregunta 7).

**Riesgos y dependencias.**

- Contradice el apartado 12 de `vision-asdd.md` (la portada propuesta por el cliente incluía «Dos soluciones» y «Por qué XOne»): que el cliente lo sepa.
- Arrastra 2.2 (titular y demo), 2.1 (dónde queda la frase de los cuatro verbos), 1.2 (la etiqueta deja de verse), 1.5 (los `alt` viajan con los componentes) y 2.5 (no hay hueco para partners).
- Si 1.3b ya está hecho, repetir la comprobación de hidratación de la Home.
- La rejilla animada (`useGridReveal`, `GridSpacer`, `FullLine`) depende del orden de secciones: mirar las uniones entre bloques, sobre todo antes y después de `EventBand` (usa `GridSpacer nodesBottom={false}`).

**Verificar.** Captura de página completa de `/` y `/en/` a 1440 y 390; comparar la altura con la actual (≈ 16.000 px en escritorio según la revisión). Índices correlativos «01 / 06 … 06 / 06». Auditoría: 0 problemas (IDs duplicados, un solo `h1`).

#### 3.2 Traducir el sello de ASDD

| | |
|---|---|
| **Pide** | Acompañar siempre «AGENT SELF-DRIVEN DEVELOPMENT PLATFORM» de una traducción breve, por ejemplo «Plataforma de desarrollo impulsada por agentes». |
| **Estado actual** | `hero.eyebrow` (`site.es.ts:101`, `site.en.ts:101`), pintado como píldora `Eyebrow` por `SectionHeading` (`src/components/ui/Section.tsx`); las mayúsculas vienen del rol `type-overline`. El mismo nombre sin glosa aparece en `groups.soluciones.items[0].desc` (`site.es.ts:17`), `eventPage.topic` (`:152`), `home.solutions.items[0].title` (`:230`) y en varios `related[].desc` de `asdd.ts`. |
| **Conflicto de redacción** | La fuente del cliente ya fija la glosa: «**plataforma de desarrollo autodirigido por agentes**» (`vision-asdd.md:11`, recogida en `GUIA-MARCA.md` §1 y en la skill `xone-voz` §3). La revisión propone otra («impulsada por agentes») solo «por ejemplo». **Recomendación: usar la del documento de visión**, salvo que el cliente prefiera la nueva; en ese caso se cambia también en las guías (pregunta 6). |
| **Cambio propuesto** | Clave nueva `hero.gloss` en ES y EN, pintada como una línea pequeña junto al sello (bajo la píldora, `type-body-sm text-fg-muted`, sin estilos nuevos) solo si tiene valor. ES: la glosa elegida. EN: el sello ya está en inglés → clave vacía (misma estructura, no se pinta). Aplicar la misma glosa donde el nombre va solo ante un lector nuevo: descripción del menú Soluciones y `eventPage.topic`. No se cambia el rol tipográfico ni las mayúsculas (regla 2 de `CLAUDE.md`). |
| **Contenido** | Aprobado el criterio; redacción por confirmar entre las dos glosas. |
| **Dependencias** | Mismo bloque que 1.1 y 2.1: sello + glosa + titular de 13 palabras + subtítulo deben caber en el primer pantallazo, también a 390 px. |
| **Verificar** | Capturas del hero en ES (con glosa) y EN (sin ella). |

#### 3.3 Quitar el aviso de Netlify

| | |
|---|---|
| **Pide** | Quitar «Powered by Netlify» (esquina inferior derecha, todas las páginas) antes de publicar en xone.es. |
| **Estado actual** | **No sale del código.** `grep -rni netlify` en el repositorio (sin `node_modules`) y en `dist/` no devuelve nada salvo `netlify.toml`; `index.html`, `SiteLayout` y `Footer` no lo contienen. Por tanto lo añade Netlify al servir el sitio de pruebas (inyección en el despliegue, ajuste del sitio o de la cuenta, o barra de previsualización). |
| **Cambio propuesto** | Ningún cambio de código. Quien administre el sitio en Netlify revisa los ajustes del sitio (inyección de fragmentos, barra de colaboración en despliegues de rama o de vista previa, condiciones del plan) y lo desactiva. Si xone.es se aloja en otro servicio, desaparece solo. |
| **Contenido** | No aplica. |
| **Dependencias** | Con 1.3: comparar el HTML servido con el generado localmente confirma si hay inyección. |
| **Verificar** | `curl -s https://<sitio>/ \| grep -i netlify` en el despliegue final → sin resultados; captura de la esquina inferior derecha en producción. |

---

## 3. Dependencias entre cambios y orden de ejecución

### Cruces a tener en cuenta

| Cruce | Qué pasa | Cómo se resuelve |
|---|---|---|
| 1.1 + 2.1 + 3.2 | Los tres cambian el hero (`Home.tsx:68-84`, `hero` en `site.*.ts`) | Misma fase, una sola revisión visual del hero |
| 3.1 + 2.2 + `TOTAL` | 3.1 reordena y renumera; 2.2 cambia cabecera y añade bloque en la sección que 3.1 mueve | Misma fase; `TOTAL` se toca una vez |
| 3.1 vs 1.2 | «Dos soluciones» sale de la portada; la etiqueta corregida deja de verse | 1.2 se hace igualmente (P1, una línea) |
| 3.1 vs 2.1 | La frase de los cuatro verbos solo debe quedar en «las piezas», que se funde en el ciclo | La frase encabeza la fila de piezas dentro de `Cycle` |
| 3.1 vs 2.5 | No hay sección de partners entre las nueve | Menú + página; en la portada, como mucho, dentro del bloque del evento |
| 2.4 en evento y EN | «Once soluciones» está también en `eventPage.links` y en `site.en.ts`, y en `asdd.ts` (SEO e índice del listado) | Tabla de 2.4: cinco sitios × 2 idiomas |
| 2.4 vs regla de rótulos | «Casos de uso» quedaría en eyebrow y en título | Cambiar el eyebrow |
| 1.4 vs 1.3 | Vista previa propia del evento para los correos; Netlify Forms exigiría HTML estático | 1.3a antes de 1.4; la vía de inscripción se decide antes |
| 1.3b vs 3.1 | Reordenar la Home después de hidratar obliga a repetir la comprobación | 1.3b puede ir antes, pero se repite la prueba de la Home tras 3.1 |
| 3.2 vs guías | Dos glosas distintas (visión y revisión) | Decidir una y unificarla en web, guía de marca y skill |
| 2.3 vs «Mejorar» | La fase sigue sin validar con producto | Solo el texto del documento de visión |

### Orden recomendado

Cada fase deja `npm run build` en verde y se puede revisar sola.

| Fase | Cambios | Qué incluye | Bloqueos |
|---|---|---|---|
| **0. Preparación** | — | Enviar las preguntas del §4; añadir las entradas `[PENDIENTE]` a `CONTENT_MAP.md` | — |
| **1. Textos urgentes** | 1.1, 1.2, 1.5, 2.4 | Solo claves de `site.es.ts`/`site.en.ts`, `asdd.ts` y atributos `alt` | Ninguno |
| **2. Hero** | 2.1, 3.2 | Titular, subtítulo, glosa; `footer.statement` si se confirma | Pregunta 6 (glosa); se puede ejecutar con la del documento de visión |
| **3. Metadatos por ruta** | 1.3a (+ comprobación 3.3) | `scripts/prerender.mjs`, datos de rutas, `sitemap.xml`, `robots.txt`, `404.html`, `_redirects`, script de `build` | Imagen para compartir y dominio (se puede arrancar con una imagen provisional **no publicada** y `SITE_URL` de pruebas) |
| **4. Evento** | 1.4 | Claves nuevas de `eventPage`, `EventPage.tsx`, banda de la portada, menú, barra | Fecha confirmada, programa, aviso y vía de inscripción |
| **5. HTML del cuerpo** | 1.3b | Entrada de servidor, `hydrateRoot`, revisión de hidratación, auditoría sin JS | Ninguno (técnico) |
| **6. Portada** | 3.1, 2.2 | Fusión piezas-ciclo, orden nuevo, `TOTAL`, sección «Pruebas», bloque de demo condicionado al dato | Pregunta 7 (qué secciones salen); vídeo de Pascual |
| **7. Casos de uso** | 2.3 | Generador `asddBlock` y su inserción en las 11 fichas (ES y EN) | Ninguno para la versión con texto general |
| **8. Partners** | 2.5 | Paso 1: entrada en el menú Empresa. Paso 2: página `para-partners` | Paso 2: texto del cliente |
| **9. Cierre** | 3.3 y documentación | `GUIA-MARCA.md`, `GUIA-DESARROLLO.md`, `CONTENT_MAP.md`, `PAGES.md`; auditoría completa; comprobación del aviso de Netlify en el despliegue final | Acceso a los ajustes de Netlify |

Si el evento aprieta: las fases 1, 2 y 3 son las que protegen los correos de campaña (texto correcto y vista previa propia). La fase 4 depende del cliente; conviene pedir sus datos el primer día.

---

## 4. Preguntas abiertas y entradas `[PENDIENTE]`

### Preguntas para el cliente o el responsable

1. **Evento — datos.** ¿Se confirma el 20 de enero de 2027? ¿Lugar exacto y hora? ¿Cuáles son los 3-4 puntos del programa? ¿El aviso es «Aforo limitado» o «Solo con invitación»? ¿A quién se dirige la página: clientes, partners o ambos?
2. **Evento — inscripción.** ¿Formulario del CRM de la campaña (enlace o incrustado), formulario que prepara un correo como el de contacto, o formulario con envío real? Si la web va a recoger datos, hay que cambiar el texto de privacidad.
3. **Dominio y alojamiento.** ¿La versión final se publica en xone.es sobre Netlify o en otro servicio? ¿Fecha? ¿El sitio de pruebas debe llevar `noindex` hasta entonces?
4. **Imagen para compartir.** ¿Quién la diseña? ¿Una genérica o una por familia de páginas (ASDD, casos de uso, evento)?
5. **Titular nuevo.** ¿El cierre del pie (`footer.statement`) adopta el titular nuevo? ¿El destacado del menú Productos conserva la frase de los cuatro verbos?
6. **Glosa de ASDD.** ¿«Plataforma de desarrollo autodirigido por agentes» (documento de visión) o «impulsada por agentes» (revisión)? ¿Se muestra también en la versión inglesa?
7. **Portada de 9 secciones.** ¿«Dos soluciones» y «Por qué XOne» salen de la portada (su contenido sigue en `/xone-emm/` y `/asdd/`)? ¿Las opiniones de clientes se quedan dentro de «Pruebas» o salen? ¿La cinta de logos sigue bajo el hero?
8. **Demo de Calidad Pascual.** ¿Hay autorización? ¿Quién entrega el vídeo, la portada, los subtítulos y el texto que lo acompaña?
9. **Casos de uso.** ¿Entregan texto propio de «Entender» y «Mejorar» por caso, o vale el general del documento de visión? ¿Se cambia «Con la solución de XOne» por «Con ASDD»? ¿Se actualizan también las fichas PDF?
10. **Partners.** ¿Qué texto quieren para «Para partners» (qué gana el partner con ASDD)? ¿Las páginas actuales del programa, con el mensaje anterior, se reescriben, se mantienen o se retiran?
11. **Lema de apoyo (1.1).** ¿Se acepta no poner línea de apoyo bajo los botones, dado que la frase propuesta ya está en la sección siguiente?
12. **Inglés.** La revisión no lo miró. ¿Quién valida las traducciones marcadas «EN propuesto»?
13. **Aviso de Netlify.** ¿Quién tiene acceso a los ajustes del sitio para localizar de dónde sale y desactivarlo?

### Entradas a añadir en `CONTENT_MAP.md` (§0, lista de `[PENDIENTE]`)

- **[PENDIENTE] Evento de Valencia** (amplía la entrada actual): confirmar fecha (tentativa: 20-ene-2027), lugar y hora; programa en 3-4 puntos; texto del aviso de aforo o invitación; vía y URL de inscripción. Claves: `eventPage` y `home.event` en `site.es.ts` / `site.en.ts`.
- **[PENDIENTE] Imagen para compartir** (`og:image`, 1200 × 630): no existe; una genérica y, si se quiere, una por familia.
- **[PENDIENTE] Dominio canónico** y fecha de publicación en xone.es (canónicos, `hreflang`, `sitemap.xml`, `robots.txt`).
- **[PENDIENTE] Demo de Calidad Pascual**: autorización, vídeo, portada, subtítulos y texto. Clave prevista: `home.demo`.
- **[PENDIENTE] Casos de uso · bloque «Así funciona ASDD en este caso»**: texto propio por caso de «Entender» y «Mejorar» (se usa el general de `vision-asdd.md` §4). «Mejorar» sigue a la espera de validación de producto.
- **[PENDIENTE] «Con la solución de XOne»** (`usos-a.ts:60`): ¿pasa a «Con ASDD»? Es literal de la ficha 01.
- **[PENDIENTE] Página «Para partners»**: todo el texto salvo la idea de ejemplo de la revisión. Y qué se hace con las cinco páginas antiguas de partners.
- **[PENDIENTE] Glosa de ASDD**: «autodirigido por agentes» (visión §1) o «impulsada por agentes» (revisión 3.2).
- **[PENDIENTE] Portada**: destino de «Dos soluciones», «Por qué XOne», opiniones y cinta de logos tras el reordenamiento.
- **[PENDIENTE] Traducciones EN** de los textos nuevos de la revisión (titular, subtítulo, etiquetas, botón del evento): son nuestras; validar.
- **Anotar como hecho** al cerrar cada fase: retirada de la firma del hero, etiqueta «La nueva plataforma», «casos de uso» en lugar de «soluciones», titular y subtítulo nuevos.

---

## 5. Ejecución y verificación

**Quién y dónde.** La ejecución se hará más adelante con **Opus 5.5**, en la rama **`changes-v2`** (no se cambia de rama). **Sin commit ni push salvo que el usuario lo pida.** Este plan no modifica nada: el único archivo creado es este.

**Lista de verificación por fase** (de `CLAUDE.md` y `GUIA-DESARROLLO.md` §8):

- [ ] `npm run build` sin errores (incluye tokens y comprobación de tipos; desde la fase 3, también el script de prerender).
- [ ] Capturas con Playwright a **1440** y **390** px de lo cambiado, en **ES y EN**.
- [ ] `node scripts/audit.mjs http://localhost:<puerto>` → «0 problemas». Desde la fase 3, también contra `npm run preview` (los HTML generados no existen en desarrollo).
- [ ] Si hay cambios de texto: barrido de términos de la skill `xone-voz` §4 y lectura de la página entera.
- [ ] ES y EN con las mismas claves y la misma estructura (el tipo `typeof es` de `src/content/xone.ts:7` ya hace fallar el build si no coinciden).
- [ ] Lo que quede sin dato, anotado como `[PENDIENTE]` en `CONTENT_MAP.md`; nada de texto de relleno publicado.
- [ ] Documentación al día cuando cambie lo que describe (`GUIA-MARCA.md`, `GUIA-DESARROLLO.md`, `PAGES.md`).

**Nota práctica.** Playwright no está en `node_modules`. Instalarlo con `npm i --no-save playwright && npx playwright install chromium` evita tocar `package.json` si no se quiere añadir la dependencia; si se añade como `devDependency` (lo que indica la cabecera de `scripts/audit.mjs`), que sea una decisión consciente.

**Comprobaciones específicas por fase.**

| Fase | Además de lo común |
|---|---|
| 1 | Los `grep` de 1.1, 1.2 y 2.4 sin resultados; `document.images` sin `alt` vacío en `/` y `/en/` |
| 2 | Hero completo en el primer pantallazo a 390 px; saltos de línea del titular |
| 3 | `curl` sin JS: título, descripción, canónico, `hreflang` y `og:*` propios en al menos Home, `/asdd/`, un caso de uso, el evento y una noticia, en ES y EN; URL inexistente → 404 |
| 4 | Flujo de inscripción de principio a fin; sin restos de «Próximamente» |
| 5 | Consola sin avisos de hidratación en Home, una página de contenido, el evento y una noticia; texto presente con JS desactivado |
| 6 | Índices correlativos con el `TOTAL` nuevo; captura de página completa y comparación de altura; uniones de la rejilla |
| 7 | Tres fichas revisadas a mano (una de cada archivo `usos-*.ts`) en los dos idiomas |
| 8 | Menú Empresa abierto en escritorio y móvil |
| 9 | Aviso de Netlify ausente en el despliegue final |

---

## 6. Lista de control (espejo de la revisión)

Estado al 14-dic-2026, rama `changes-v2` (sin commit). Verificación en cada fase: build, auditoría 184 páginas · 0 problemas, capturas 1440/390 ES y EN; desde la fase 5, hidratación sin avisos.

| | Cambio | Estado | Fase | Pendiente |
|---|---|---|---|---|
| ☑ | 1.1 Quitar el lema antiguo | Hecho, sin línea de sustitución | 1 | — |
| ☑ | 1.2 «MENSAJE PRINCIPAL» → «LA NUEVA PLATAFORMA» | Hecho; la sección salió de la portada en la fase 6 | 1 | — |
| ◐ | 1.3 Pre-renderizar con título y descripción propios | Hecho (1.3a metadatos + 1.3b HTML e hidratación) con valores de prueba | 3 y 5 | Imagen para compartir definitiva, dominio final, comprobar el 404 en Netlify |
| ☐ | 1.4 Página del evento con fecha e inscripción | Sin empezar | 4 | Fecha, programa, aviso, vía de inscripción |
| ☑ | 1.5 Texto alternativo en las 8 imágenes | Hecho («Logo de …»), también en los muros de logos | 1 | — |
| ☑ | 2.1 Nuevo título y subtítulo | Hecho; `footer.statement` también adopta el titular | 2 | Validar EN |
| ◐ | 2.2 Pruebas de ASDD y nuevo título de clientes | Titular y sección «Pruebas» hechos | 6 | Autorización y vídeo de Pascual |
| ☑ | 2.3 Bloque «Así funciona ASDD» en los 11 casos | Hecho con generador (`usos-asdd.ts`) y texto general en Entender/Mejorar | 7 | Texto por caso (opcional) |
| ☑ | 2.4 «Casos de uso» en lugar de «soluciones» | Hecho (Home, evento, listado, ASDD, NappAI, NappAI Voice) | 1 | — |
| ◐ | 2.5 Bloque o página para partners | Paso 1 hecho (menú Empresa → `/hazte-partner-xone/`) | 8 | Texto de la página «Para partners»; la página de destino tiene el mensaje antiguo |
| ☑ | 3.1 Portada reordenada | Hecho: 6 secciones con índice; fuera «Dos soluciones» y «Por qué XOne»; opiniones dentro de «Pruebas» | 6 | Avisar al cliente (contradice visión §12) |
| ◐ | 3.2 Traducción del sello ASDD | Glosa «autodirigido por agentes» en menú Soluciones y evento; retirada del hero por decisión del usuario (ES y EN iguales) | 2 | — |
| ☐ | 3.3 Quitar el aviso de Netlify | No es código: Netlify inyecta `/.netlify/scripts/hud?variant=public` en cuentas del plan gratuito (`data-account-tier="free"`) | 9 | Quien administre la cuenta: plan o ajustes del sitio; desaparece si xone.es se aloja en otro servicio |
