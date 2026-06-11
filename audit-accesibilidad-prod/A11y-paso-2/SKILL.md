---
name: A11y-paso-2
description: |
  Paso 2 de una auditoría de accesibilidad: auditoría automática con Playwright + axe-core. Detecta de forma rápida, repetible y trazable las violaciones que una máquina puede juzgar con certeza (contraste, atributos ARIA, etiquetado, target size, reflow, foco, keyboard, prefers-reduced-motion). Cubre el ~35% de criterios WCAG. Triggers: "A11y paso 2", "auditoría automática accesibilidad", "axe core", "playwright a11y", "audit automatizado WCAG", "scan accesibilidad", "lanzar axe".
---

# A11y paso 2: auditoría automática

**Objetivo:** Ejecutar Playwright + axe-core + módulos custom sobre el alcance cerrado en el paso 1 para detectar violaciones que una máquina juzga con alta confianza. Generar un borrador automatizado que alimenta el paso 3 (manual) y nunca se entrega al cliente como informe final.

**Contexto de uso:** Después de aprobar el documento de alcance del paso 1. Antes del paso 3 (manual). El output de esta skill es input directo del paso 3.

**Referencia de criterios:** La fuente de verdad para qué SC cubre cada módulo está en [`A11y-shared/references/wcag-criteria.md`](../A11y-shared/references/wcag-criteria.md). El paso 2 y el paso 3 leen el mismo archivo para no divergir.

**Cómo trabajan Tony y Claude en este paso:**
1. Claude lee el documento de alcance del paso 1 y deriva configuración del script.
2. Claude prepara `auth.json` si hay páginas autenticadas (con credenciales que aporta Tony).
3. Tony ejecuta el script desde el directorio del proyecto. Claude no lanza Playwright en sandbox por defecto.
4. Claude analiza la salida, deduplica, clasifica y genera el borrador.
5. Tony revisa los falsos positivos antes de pasar al paso 3.

---

# BLOQUE 1 — POR QUÉ PLAYWRIGHT

## 1.1 Violaciones que solo se detectan tras renderizar

Un análisis estático del HTML no las ve. Justifican usar Playwright sí o sí:

- Componentes inyectados por JS en SPAs (React, Vue, Angular) que no existen en el HTML inicial.
- Contraste real de color con la cascada CSS, herencia, custom properties, modo oscuro y estados `:hover`, `:focus`, `:active` aplicados.
- Foco visible real (outline calculado post-CSS).
- Aria-live regions y anuncios dinámicos: toasts, errores inline, contadores.
- Modales, drawers y overlays que aparecen al interactuar.
- Skip links visibles solo en focus.
- Mensajes de error de formulario que aparecen tras submit.
- Componentes con comportamiento: carrousels, tabs, accordions, comboboxes, menús, datepickers.
- Lazy-loaded content (imágenes, secciones bajo scroll, contenido en viewport).
- Texto generado client-side: i18n cargado por JS, datos de API, contenido personalizado.
- Target size real, post-CSS y post-zoom.
- Trampa de foco en `<dialog>` modal real.

## 1.2 Tests dinámicos que solo Playwright permite

- **Navegación por teclado**: tabular en bucle, capturar orden de foco, comparar con orden visual.
- **Trampa de foco en modales**: abrir modal, tabular N veces, verificar que no se escapa al fondo.
- **Foco programático**: tras acción, comprobar `document.activeElement`.
- **Skip links**: tabular desde inicio, verificar que el primer foco visible es un skip link funcional.
- **Emulación de viewports**: 375x812, 768x1024, 1440x900 estándar; 320x568 para reflow.
- **Reflow a 320 CSS px (WCAG 1.4.10)**: viewport 320, verificar ausencia de scroll horizontal en main.
- **Zoom 200% y 400% (WCAG 1.4.4)**: `deviceScaleFactor` o transform.
- **Prefers-reduced-motion**: `page.emulateMedia({ reducedMotion: 'reduce' })`, validar que animaciones se desactivan o degradan.
- **Forced colors (WCAG 1.4.1, Windows High Contrast)**: `page.emulateMedia({ forcedColors: 'active' })`.
- **Prefers-color-scheme**: validar modo oscuro si el cliente lo soporta.
- **Accessibility tree snapshot**: comparar lo que un AT vería con lo visual.
- **Formularios**: submit vacío, datos inválidos; validar asociación de errores vía `aria-describedby`, `aria-invalid`, foco al primer error.

## 1.3 Configuración base recomendada

- **Motores**: Chromium principal, WebKit obligatorio para iOS/Safari, Firefox como red de seguridad.
- **Viewports estándar**: mobile 375x812, tablet 768x1024, desktop 1440x900. Solo añadir 320x568 para test específico de reflow.
- **Timeouts**: navigation 30s, action 10s. SPAs pesadas: esperar `networkidle` + selector clave (`main`, `h1`, `[data-testid="ready"]` o el que indique el cliente).
- **Páginas autenticadas**: pre-grabar `storageState` con un test de login, reutilizar con `--auth=auth.json`. Credenciales en `.env`, nunca en repo.
- **Capturas**: screenshot por viewport + accessibility tree dump + axe report JSON por URL y viewport.
- **Tracing**: `retain-on-failure` para inspeccionar runs problemáticos.

## 1.4 Límites de Playwright (esto va al paso 3 manual)

- Lectores de pantalla reales (NVDA, JAWS, VoiceOver, TalkBack): el accessibility tree de Chromium es aproximación, no reproduce lo que un AT real anuncia.
- Calidad del alt text: detecta presencia, no si describe lo correcto.
- Jerarquía semántica de headings: detecta orden, no si tiene sentido para el contenido.
- Comprensibilidad de lenguaje, lectura fácil, microcopy: dominio del paso 3 y de `ux-content-director`.
- Significado de iconos: valida presencia de aria-label, no si el label es útil.
- Orden de tabulación "lógico": Playwright lo registra, un humano juzga si es coherente con la tarea.
- PDFs accesibles: requiere PAC o validación manual.
- Vídeo y audio: detecta `<track>`, no calidad de subtítulos ni audiodescripción.
- CAPTCHAs: bloquean automatización y suelen ser ellos mismos un fallo a11y.
- Tiempos y sesiones: difíciles de testear en una pasada.
- Cognición y WCAG 3.x: requieren evaluación cualitativa.

---

# BLOQUE 2 — STACK Y MÓDULOS

## 2.1 Stack base

| Pieza | Rol | Notas |
|---|---|---|
| Playwright | Orquestador, renderizado, interacción | Necesita Node 18+ y `npx playwright install` |
| @axe-core/playwright | Reglas WCAG automatizables | Cubre ~30% de WCAG, no firma conformance |
| axe-core | Motor de reglas | Versión >=4.10 con soporte WCAG 2.2 |
| Pa11y (opcional) | Doble check sobre axe en algunas reglas | Útil para clientes con auditoría previa hecha con Pa11y |
| Lighthouse a11y (opcional) | Snapshot a nivel página | Útil para reporte ejecutivo, no para conformance |

## 2.2 Módulos custom del script

Cada módulo escribe un JSON específico en `internal-raw/.../`. La cobertura de SC de cada uno está documentada en [`A11y-shared/references/wcag-criteria.md`](../A11y-shared/references/wcag-criteria.md) (sección "Matriz de cobertura por módulo").

| Módulo | Output | SC que cubre |
|---|---|---|
| `runAxe` | `axe.json` | Cobertura WCAG amplia (ver tags `wcag2a/aa, wcag21aa, wcag22aa`) |
| `runKeyboard` | `keyboard.json` | 2.1.1, 2.1.2, 2.4.3 |
| `runFocus` | `focus.json` | 2.4.1 (skip link en primer Tab) |
| `runFocusObscured` | `focus-obscured.json` + `focus/*.png` | 2.4.7, 2.4.11, 2.4.13 |
| `runTargetSize` | `target-size.json` | 2.5.8 |
| `runForms` | `forms.json` | 1.3.1, 3.3.2 (labels) |
| `runFormSubmit` | `form-submit.json` | 3.3.1, 3.3.3, 4.1.3 (errores tras submit) |
| `runAutocomplete` | `autocomplete.json` | 1.3.5 (autocomplete en datos personales) |
| `runContrastImages` | `contrast-images.json` | 1.4.3 (parcial; texto sobre imágenes/gradientes) |
| `runHeadings` | `headings.json` | 1.3.1 (gaps de jerarquía H1-H6) |
| `runReflow` | `reflow.json` | 1.4.10 (viewport 320x568) |
| `runZoom200` | `zoom-200.json` + `zoom-200.png` | 1.4.4 |
| `runMotion` | `motion.json` | 2.2.2 (parcial), 2.3.3 |
| `tree.json` (snapshot) | accessibility tree | 1.3.2, 4.1.2 |

Los módulos dinámicos solo se ejecutan en chromium-desktop por defecto (los otros viewports y motores ejecutan solo axe + screenshots). Eso evita inflar el run sin perder cobertura, porque la mayoría son evaluaciones DOM-level no dependientes de viewport.

---

# BLOQUE 3 — EJECUTAR EL SCRIPT DE CAPTURA Y ANÁLISIS

Lanzar desde el directorio del proyecto del cliente, no desde la carpeta de la skill:

```bash
cd <project-dir>
node "<path-a-skill>/scripts/a11y-audit.mjs" --url=<URL>
```

> El script resuelve `playwright` y `@axe-core/playwright` desde el CWD del proyecto (`createRequire`), así que no hace falta copiarlo ni instalar dependencias en la carpeta de la skill. Solo asegúrate de estar en el directorio del proyecto cliente al ejecutarlo.

**Flags disponibles:**

- `--url=<url>` (required). URL base.
- `--pages=/path1,/path2` páginas adicionales sobre la URL base (default solo home).
- `--pages-file=<path>` alternativa a `--pages`, una URL por línea.
- `--level=A|AA|AAA` (default AA). Nivel WCAG a evaluar.
- `--wcag=2.0|2.1|2.2` (default 2.2). Versión a evaluar.
- `--output-dir=<path>` override de output (default `./audits/<client-slug>/<YYYY-MM-DD>-<scope-id>/`).
- `--viewports=mobile,tablet,desktop` (default los tres). Subset a probar.
- `--engines=chromium,webkit,firefox` (default chromium). Motores a usar.
- `--skip=keyboard,focus,focus-obscured,target-size,forms,form-submit,autocomplete,contrast-images,headings,reflow,zoom,motion,axe` módulos a saltar.
- `--auth=<path-a-auth.json>` storage state pregrabado para sesiones autenticadas.
- `--ready-selector="main"` selector que indica que la página está lista (default `main, h1`).
- `--max-pages=<n>` corta el run si la lista supera N URLs (default 200).
- `--headed` lanza browser con UI para debug.
- `--trace` activa tracing `retain-on-failure`.
- `--no-screenshots` omite capturas para runs rápidos de regresión.

**Salida**:

```
audits/<client-slug>/<YYYY-MM-DD>-<scope-id>/
├── scope.md                 # copia del paso 1 para autocontener
├── summary.json             # resumen ejecutivo del run
├── issues.json              # tabla deduplicada de issues
├── issues.csv               # mismo en CSV para Sheets
├── draft-preliminar.md      # borrador con disclaimer
├── internal-raw/
│   ├── <url-slug>/
│   │   ├── <viewport>/
│   │   │   ├── axe.json
│   │   │   ├── tree.json
│   │   │   ├── keyboard.json
│   │   │   ├── screenshot.png
│   │   │   └── ...
└── run.log
```

---

# BLOQUE 4 — GUARDARRAILES ENDURECIDOS

| Guardarrail | Versión endurecida |
|---|---|
| Carga de página | Esperar `domcontentloaded` + `networkidle` + presencia de selector clave (`main`, `h1` o el indicado en `--ready-selector`). Si en 60s no aparece, marcar URL como "no auditable" con razón y seguir. No abortar la auditoría completa. |
| Volumen de violations | Deduplicar por (regla axe, selector base de componente). Marcar crítico si: (a) >5 issues únicos en flujos del paso 1, o (b) un issue único afecta a >20% de URLs auditadas, o (c) cualquier issue de impacto "critical" en flujo de pago, login o alta. |
| Cobertura | 100% de plantillas únicas (1 instancia por plantilla) + 100% de páginas críticas del paso 1. En sitios >500 URLs, 3 instancias por plantilla. Documentar "cobertura por plantilla" en el resumen. |
| Confianza en axe | Separar output en tres cubos: (1) WCAG conformance fails con tags `wcag2a/wcag2aa/wcag21aa/wcag22aa` → fallo, (2) best-practice → recomendación, (3) needs-review/incomplete → marcar para paso 3. Disclaimer fijo: "Automatizado cubre ~35% WCAG; resto en paso 3". |
| Producción vs staging | Staging si existe y es representativo; si no, producción en modo solo lectura (sin submit, sin compra, sin alta). Lista de URLs y endpoints prohibidos definida en el paso 1. Para checkout, exigir staging o tarjetas de prueba. |
| Persistencia | Ruta `/audits/<client-slug>/<YYYY-MM-DD>-<scope-id>/`. `client-slug` del paso 1 (anonimizado si NDA). `scope-id` hash corto del documento de alcance. Copia del alcance dentro de la carpeta. |
| Publicación | Dos artefactos: `internal-raw/` (uso interno) y `draft-preliminar.md` con cabecera "Borrador automatizado, no apto para cliente, no firma WCAG conformance". El informe final sale tras el paso 3. |
| URLs no auditables | Diferenciar (a) error HTTP/red → lista al final, (b) 200 con contenido trampa (título contiene "error", "404"; body <X bytes) → marcar sospechosa para revisión manual. Resumen final con conteo por categoría. |

---

# BLOQUE 5 — CÓMO EJECUTA CLAUDE ESTA SKILL

1. **Lectura del alcance.** Claude lee `scope.md` del paso 1. Si no existe, pide a Tony la ruta o la información mínima.
2. **Derivación de configuración.** Claude propone el comando exacto con sus flags a partir del alcance: nivel WCAG, viewports, motores, URLs.
3. **Preparación de auth.** Si hay zona autenticada, Claude genera un script `setup-auth.mjs` que graba `auth.json`. Tony lo lanza una vez con credenciales locales.
4. **Lanzamiento.** Tony ejecuta el script. Claude no lo lanza en sandbox por defecto (entornos del cliente, latencia, secretos).
5. **Análisis del output.** Claude lee `issues.json`, deduplica si hace falta, marca falsos positivos típicos, prepara la tabla para el paso 3.
6. **Borrador.** Claude redacta `draft-preliminar.md` con el disclaimer fijo y la cobertura real.
7. **Handover al paso 3.** Claude lista qué tests automáticos no pudieron resolverse y qué áreas necesitan validación humana.

---

# APÉNDICE — Falsos positivos típicos de axe que Claude revisa antes de pasarlos

- `color-contrast` sobre texto encima de imágenes: el color real depende de la imagen, axe lo aproxima.
- `aria-required-children` en componentes con render asíncrono: si los hijos cargan tras axe, falso positivo.
- `region` sobre páginas con layouts no estándar pero válidos semánticamente.
- `nested-interactive` en patrones `<button>` con `<a>` decorativo: revisar caso a caso.
- `frame-title` en iframes de terceros (chat, mapas, pagos): documentar y derivar al proveedor, no marcar como fallo del cliente sin contexto.
- `landmark-unique` cuando hay múltiples `<nav>` con `aria-label` distintos: si los labels son únicos y distinguibles, axe a veces lo marca igual.

Estos casos pasan a "needs-review" en lugar de "fail" y se llevan al paso 3 con nota.
