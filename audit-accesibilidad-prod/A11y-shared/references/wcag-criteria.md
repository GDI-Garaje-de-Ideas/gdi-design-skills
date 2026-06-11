# WCAG 2.2 Success Criteria — referencia compartida para skills A11y

> **Fuente de verdad para A11y-paso-1, A11y-paso-2, A11y-paso-3 y A11y-paso-4.**
>
> Versión: WCAG 2.2 (W3C Recommendation, octubre 2023).
> Última revisión: 2026-05.
> Mantenimiento: actualización manual hasta que pasemos a Fase 2 (sincronización con W3C JSON-LD).

Las skills consumen este archivo así:
- **Paso 1**: define el nivel WCAG aplicable. La normativa del cliente puede exigir 2.0, 2.1 o 2.2; este archivo cubre 2.2 que es estricto-superior.
- **Paso 2**: la columna "Cubierto por" indica qué módulo del script automatizado evalúa cada SC.
- **Paso 3**: la sección "SC fuera de cobertura automatizada" define qué SC requieren validación humana y dónde mirar la evidencia.
- **Paso 4**: cada hallazgo priorizado lleva el SC al que mapea, alimentando severidad WCAG.

---

## Principle 1: Perceivable

### 1.1 Text Alternatives

**SC 1.1.1 Non-text Content (A)**
- Test: All `<img>` elements have meaningful `alt` attributes
- Test: Decorative images use `alt=""` or `role="presentation"`
- Test: `<svg>` elements have `aria-label`, `aria-labelledby`, or `<title>`
- Test: `<input type="image">` has `alt` attribute
- Test: `<area>` elements have `alt` text
- Test: CSS background images conveying information have text alternatives
- Common violation: `alt=""` on informative images, missing alt entirely, auto-generated alt like "image1.jpg"
- Selector: `img:not([alt])`, `img[alt=""]` (check if decorative), `svg:not([aria-label]):not([aria-labelledby])`

### 1.2 Time-based Media

**SC 1.2.1 Audio-only and Video-only (A)**
- Test: Audio-only has text transcript
- Test: Video-only has text description or audio track

**SC 1.2.2 Captions (A)**
- Test: Pre-recorded video has synchronized captions
- Check: `<track kind="captions">` element present

**SC 1.2.3 Audio Description or Media Alternative (A)**
- Test: Video has audio description or full text alternative

**SC 1.2.5 Audio Description (AA)**
- Test: Pre-recorded video has audio description track

### 1.3 Adaptable

**SC 1.3.1 Info and Relationships (A)**
- Test: Heading hierarchy H1-H6 is logical and sequential (no skipped levels)
- Test: Lists use proper `<ul>`, `<ol>`, `<dl>` markup
- Test: Tables have `<th>`, `<caption>`, `scope` attributes
- Test: Form fields have associated `<label>` elements
- Test: Landmark regions defined (`<main>`, `<nav>`, `<header>`, `<footer>`)
- Selector: `h1,h2,h3,h4,h5,h6` — verify order; `input:not([id])`, `label:not([for])`

**SC 1.3.2 Meaningful Sequence (A)**
- Test: DOM order matches visual reading order
- Test: CSS doesn't reorder content in misleading ways

**SC 1.3.3 Sensory Characteristics (A)**
- Test: Instructions don't rely solely on shape, color, size, or location
- Example violation: "Click the green button" without additional identification

**SC 1.3.4 Orientation (AA)**
- Test: Content not restricted to single display orientation unless essential

**SC 1.3.5 Identify Input Purpose (AA)**
- Test: Input fields for personal data have `autocomplete` attributes
- Selector: `input[type="text"], input[type="email"], input[type="tel"]` — check for `autocomplete`

### 1.4 Distinguishable

**SC 1.4.1 Use of Color (A)**
- Test: Color is not the only visual means of conveying information
- Example: Error states marked only by red border (needs icon or text too)

**SC 1.4.2 Audio Control (A)**
- Test: Auto-playing audio >3 seconds has pause/stop/volume control

**SC 1.4.3 Contrast (Minimum) (AA)**
- Test: Normal text ≥ 4.5:1 contrast ratio
- Test: Large text (18px regular or 14px bold) ≥ 3:1

**SC 1.4.4 Resize Text (AA)**
- Test: Text resizable to 200% without loss of content or functionality
- Test: No horizontal scrollbar at 200% zoom on 1280px viewport

**SC 1.4.5 Images of Text (AA)**
- Test: Text is not presented as images (except logos)

**SC 1.4.10 Reflow (AA)**
- Test: Content reflows at 320px width (400% zoom on 1280px) without horizontal scroll
- Test: No 2D scrolling for vertical content

**SC 1.4.11 Non-text Contrast (AA)**
- Test: UI components and graphical objects ≥ 3:1 contrast against adjacent colors
- Includes: form field borders, icons, chart elements, focus indicators

**SC 1.4.12 Text Spacing (AA)**
- Test: No loss of content when overriding: line-height 1.5x, paragraph spacing 2x, letter spacing 0.12em, word spacing 0.16em

**SC 1.4.13 Content on Hover or Focus (AA)**
- Test: Tooltip/popup content is dismissible (Escape), hoverable, and persistent

## Principle 2: Operable

### 2.1 Keyboard Accessible

**SC 2.1.1 Keyboard (A)**
- Test: All functionality available via keyboard
- Test: No keyboard-only exclusions (all clicks also work with Enter/Space)
- Selector: `[onclick]:not(button):not(a):not(input)` — non-interactive elements with click handlers

**SC 2.1.2 No Keyboard Trap (A)**
- Test: Focus can move away from every component using Tab/Shift+Tab/Escape
- Critical: Modal dialogs must trap focus BUT allow Escape to close

**SC 2.1.4 Character Key Shortcuts (A)**
- Test: Single character key shortcuts can be remapped or disabled

### 2.2 Enough Time

**SC 2.2.1 Timing Adjustable (A)**
- Test: Time limits can be turned off, adjusted, or extended
- Test: Session timeouts warn user ≥20 seconds before expiring

**SC 2.2.2 Pause, Stop, Hide (A)**
- Test: Auto-updating content has pause/stop controls
- Test: Moving/blinking content lasting >5 seconds can be paused

### 2.3 Seizures and Physical Reactions

**SC 2.3.1 Three Flashes or Below (A)**
- Test: No content flashes more than 3 times per second

### 2.4 Navigable

**SC 2.4.1 Bypass Blocks (A)**
- Test: Skip navigation link present and functional
- Selector: `a[href="#main"], a[href="#content"]` or similar skip link

**SC 2.4.2 Page Titled (A)**
- Test: Each page has descriptive `<title>` element
- Selector: `document.title`

**SC 2.4.3 Focus Order (A)**
- Test: Focus order follows logical reading sequence
- Test: `tabindex` values don't create confusing order (avoid positive tabindex)

**SC 2.4.4 Link Purpose (A)**
- Test: Link text describes purpose (no naked "click here", "read more", "more")
- Selector: `a` — check for descriptive innerText or `aria-label`

**SC 2.4.5 Multiple Ways (AA)**
- Test: Multiple ways to find pages (nav menu, search, sitemap)

**SC 2.4.6 Headings and Labels (AA)**
- Test: Headings and labels describe their topic or purpose

**SC 2.4.7 Focus Visible (AA)**
- Test: Keyboard focus indicator is visible on all interactive elements
- Test: Focus outline ≥2px and meets 3:1 contrast

**SC 2.4.11 Focus Not Obscured (Minimum) (AA) — NEW 2.2**
- Test: Focused component is not entirely hidden by author-created content
- Check: Sticky headers/footers, modals, toasts don't fully cover focused element

**SC 2.4.12 Focus Not Obscured (Enhanced) (AAA) — NEW 2.2**
- Test: No part of focused component hidden by author-created content

**SC 2.4.13 Focus Appearance (AAA) — NEW 2.2**
- Test: Focus indicator has area ≥ 2px perimeter of component, ≥ 3:1 contrast change

### 2.5 Input Modalities

**SC 2.5.1 Pointer Gestures (A)**
- Test: Multi-point or path-based gestures have single-pointer alternative

**SC 2.5.2 Pointer Cancellation (A)**
- Test: Down-event doesn't trigger action (use click/up-event)

**SC 2.5.3 Label in Name (A)**
- Test: Visible label text is included in accessible name
- Selector: `button, a, input` — compare visible text to `aria-label`

**SC 2.5.4 Motion Actuation (A)**
- Test: Motion-triggered actions have conventional UI alternative

**SC 2.5.7 Dragging Movements (AA) — NEW 2.2**
- Test: Drag operations have single-pointer alternative (click, tap)

**SC 2.5.8 Target Size (Minimum) (AA) — NEW 2.2**
- Test: Click/tap targets ≥ 24x24 CSS pixels
- Exceptions: inline targets in sentence, spacing-based (>24px between adjacent), browser defaults (no override), essential function, equivalent same-page
- Selector: `button, a, input[type="checkbox"], input[type="radio"]` — measure dimensions

## Principle 3: Understandable

### 3.1 Readable

**SC 3.1.1 Language of Page (A)**
- Test: `<html>` has valid `lang` attribute
- Selector: `document.documentElement.lang`

**SC 3.1.2 Language of Parts (AA)**
- Test: Content in different language has `lang` attribute on containing element

### 3.2 Predictable

**SC 3.2.1 On Focus (A)**
- Test: Receiving focus doesn't trigger unexpected context change

**SC 3.2.2 On Input (A)**
- Test: Changing input value doesn't automatically submit or navigate

**SC 3.2.3 Consistent Navigation (AA)**
- Test: Navigation menus appear in same order across pages

**SC 3.2.4 Consistent Identification (AA)**
- Test: Components with same function have same label across site

**SC 3.2.6 Consistent Help (A) — NEW 2.2**
- Test: Help mechanisms (chat, contact, FAQ) appear in same relative order across pages

### 3.3 Input Assistance

**SC 3.3.1 Error Identification (A)**
- Test: Errors identified in text (not just color)
- Test: Error messages describe the error specifically

**SC 3.3.2 Labels or Instructions (A)**
- Test: Input fields have visible labels
- Test: Required fields are indicated before submission

**SC 3.3.3 Error Suggestion (AA)**
- Test: Error messages suggest how to fix the issue

**SC 3.3.4 Error Prevention (AA)**
- Test: Legal/financial submissions are reversible, checked, or confirmable

**SC 3.3.7 Redundant Entry (A) — NEW 2.2**
- Test: Previously entered information auto-populated or selectable (don't ask twice)

**SC 3.3.8 Accessible Authentication (Minimum) (AA) — NEW 2.2**
- Test: Authentication doesn't require cognitive function test (memorize, transcribe, calculate)
- Exceptions: password managers supported, copy-paste allowed in auth fields

**SC 3.3.9 Accessible Authentication (Enhanced) (AAA) — NEW 2.2**
- Test: No object recognition or personal content recognition for auth

## Principle 4: Robust

### 4.1 Compatible

**SC 4.1.2 Name, Role, Value (A)**
- Test: Custom components have correct ARIA roles, states, properties
- Test: ARIA attributes match element semantics (no `role="button"` on `<div>` without keyboard handling)
- Test: Dynamic content changes announced via `aria-live` regions

**SC 4.1.3 Status Messages (AA)**
- Test: Status messages (success, error, progress) use `role="status"` or `role="alert"`
- Test: Screen readers announce status changes without focus shift

---

## Matriz de cobertura por módulo (paso 2: Playwright + axe)

Quién evalúa cada SC en el script `a11y-audit.mjs` del paso 2. Útil para construir la columna "evidencia" del informe y para distinguir hallazgos automatizados de verificaciones manuales del paso 3.

| SC | Cubierto por | Notas |
|---|---|---|
| 1.1.1 Non-text Content | axe | Calidad del alt = paso 3 manual |
| 1.2.x Time-based Media | axe (parcial) | Solo presencia de `<track>`. Calidad de captions = paso 3 |
| 1.3.1 Info and Relationships | axe + `runHeadings` | Cubre labels, landmarks, table headers, gaps de jerarquía |
| 1.3.2 Meaningful Sequence | axe + `tree.json` | Verificar AX tree vs visual order = parcial manual |
| 1.3.3 Sensory Characteristics | manual | Ver "SC fuera de cobertura" |
| 1.3.4 Orientation | manual | Inspeccionar CSS `@media (orientation)` lockings |
| 1.3.5 Identify Input Purpose | `runAutocomplete` | Detecta ausencia de `autocomplete` en email/tel/name |
| 1.4.1 Use of Color | manual | Ver "SC fuera de cobertura" |
| 1.4.2 Audio Control | manual | Auditar audio/video autoplay en DOM |
| 1.4.3 Contrast (Minimum) | axe + `runContrastImages` | axe + heurística sobre texto encima de imágenes/gradientes |
| 1.4.4 Resize Text | `runZoom200` (`zoom-200.png`) | Viewport con `deviceScaleFactor: 2` |
| 1.4.5 Images of Text | manual | Detectar via inspección de tags vs imágenes |
| 1.4.10 Reflow | `runReflow` (`reflow-320.png`) | Viewport 320x568 |
| 1.4.11 Non-text Contrast | axe (parcial) | UI components y focus indicators; iconos sin marcas claras = paso 3 |
| 1.4.12 Text Spacing | manual | Aplicar override CSS y revisar visualmente |
| 1.4.13 Content on Hover or Focus | manual | Ver "SC fuera de cobertura" |
| 2.1.1 Keyboard | `runKeyboard` | Tab walker recorre todos los interactivos visibles |
| 2.1.2 No Keyboard Trap | `runKeyboard` (`trap-detected`) | Detector de mismo elemento 5x sin progreso |
| 2.1.4 Character Key Shortcuts | manual | Inspeccionar event listeners |
| 2.2.1 Timing Adjustable | manual | Detectar setTimeout/setInterval en scripts |
| 2.2.2 Pause, Stop, Hide | `runMotion` (parcial) | Detecta animaciones activas; controles pause = paso 3 |
| 2.3.1 Three Flashes or Below | manual | Inspección visual o de animaciones CSS |
| 2.3.3 Animation from Interactions (AAA) | `runMotion` | Context con `prefers-reduced-motion: reduce` |
| 2.4.1 Bypass Blocks | `runFocus` (`isSkipLink`) | Primer Tab del documento |
| 2.4.2 Page Titled | axe | `document.title` |
| 2.4.3 Focus Order | `runKeyboard` (`inversions`) | Detecta saltos hacia arriba en y |
| 2.4.4 Link Purpose | manual + axe (parcial) | Axe marca "Read more"/"Click here". Calidad = paso 3 |
| 2.4.5 Multiple Ways | manual | Comparar páginas: nav, search, sitemap |
| 2.4.6 Headings and Labels | manual + axe | Presencia automática, descripción manual |
| 2.4.7 Focus Visible | `runFocusObscured` | Estado focused real + screenshot por elemento |
| 2.4.11 Focus Not Obscured (Min) | `runFocusObscured` (`obscured`) | `elementFromPoint` detecta overlays totales |
| 2.4.12 Focus Not Obscured (Enh, AAA) | `runFocusObscured` (parcial) | Detecta cobertura total. Cobertura parcial = paso 3 |
| 2.4.13 Focus Appearance (AAA) | `runFocusObscured` + screenshots | Visual review en `internal-raw/.../focus/` |
| 2.5.1 Pointer Gestures | manual | Inspeccionar gestos multi-touch/swipe |
| 2.5.2 Pointer Cancellation | manual | Inspeccionar onmousedown vs onclick |
| 2.5.3 Label in Name | manual | Ver "SC fuera de cobertura" |
| 2.5.4 Motion Actuation | manual | Detectar deviceMotion APIs |
| 2.5.7 Dragging Movements | manual | Detectar sliders/swipe sin alternativa |
| 2.5.8 Target Size (Minimum) | `runTargetSize` | Bounding boxes vs 24x24, con exenciones de spacing e inline |
| 3.1.1 Language of Page | axe | `<html lang>` |
| 3.1.2 Language of Parts | manual | Inspeccionar `lang` en spans/sections multilingüe |
| 3.2.1/3.2.2 On Focus / On Input | manual | Inspección de event handlers |
| 3.2.3 Consistent Navigation | manual | Requiere auditar múltiples páginas |
| 3.2.4 Consistent Identification | manual | Requiere auditar múltiples páginas |
| 3.2.6 Consistent Help | manual | Requiere auditar múltiples páginas |
| 3.3.1 Error Identification | `runFormSubmit` | Submit inválido + `analyzeErrorState` |
| 3.3.2 Labels or Instructions | `runForms` + axe | Cobertura completa |
| 3.3.3 Error Suggestion | `runFormSubmit` (parcial) | Detecta presencia, calidad del mensaje = paso 3 |
| 3.3.4 Error Prevention | manual | Inspeccionar flow legal/financiero |
| 3.3.7 Redundant Entry | manual | Requiere auditar multi-step forms |
| 3.3.8 Accessible Authentication (Min) | manual | Inspeccionar login: captcha cognitivo, soporte password manager |
| 3.3.9 Accessible Authentication (Enh) | manual | Idem, sin reconocimiento objeto/imagen |
| 4.1.2 Name, Role, Value | axe + `tree.json` | Cobertura completa |
| 4.1.3 Status Messages | `runFormSubmit` + axe | Detecta `role=alert`, `role=status` |

## SC fuera de cobertura automatizada

Lista de SC que ni axe ni los módulos Playwright del paso 2 pueden auditar. El paso 3 los cubre obligatoriamente. Para cada uno: qué comprobar y dónde buscar la evidencia en los artefactos de captura.

| SC | Qué verificar | Dónde mirar |
|---|---|---|
| **1.1.1 Calidad del alt** | Alt presente pero vacío/genérico/redundante ("image", "photo", nombre del archivo). Alt que describe el contenido pero no el propósito | `internal-raw/.../tree.json`, screenshots, validación con TA real |
| **1.3.3 Sensory Characteristics** | Instrucciones que dependen solo de forma/color/tamaño/posición ("Click the green button", "See the box on the right") | Recorrido manual de página, buscar términos como "botón verde", "abajo", "a la derecha", "círculo rojo" |
| **1.4.1 Use of Color** | Estados (error, success, required) marcados solo por color sin icono o texto | Screenshots + cruzar con `forms.json` (fields required, error states) |
| **1.4.2 Audio Control** | Audio que arranca solo >3s sin controles | Inspeccionar DOM `audio[autoplay]`, `video[autoplay]:not([muted])` |
| **1.4.5 Images of Text** | Texto presentado como imagen en lugar de texto real (excepto logos) | Screenshots: si un heading visualmente prominente no aparece en el DOM como texto, probable imagen de texto |
| **1.4.12 Text Spacing** | Aplicar overrides (line-height 1.5x, letter-spacing 0.12em, word-spacing 0.16em) y validar que no se rompe layout | Test manual con bookmarklet de text-spacing |
| **1.4.13 Content on Hover or Focus** | Tooltips deben ser: dismissible (Escape), hoverable (poder pasar el cursor por encima sin cerrar), persistent (no desaparecer en X segundos) | Inspeccionar `[role="tooltip"]`, `[aria-describedby]`. Validar con interacción manual |
| **2.1.4 Character Key Shortcuts** | Atajos de una sola tecla deben poder desactivarse o remapearse | Inspeccionar event listeners de keypress |
| **2.2.1 Timing Adjustable** | Sesiones con timeout corto sin aviso ni opción de extender | Probar dejar la sesión inactiva |
| **2.2.2 Pause, Stop, Hide** | Carruseles, sliders, animaciones >5s sin pause | Inspección visual + controles disponibles |
| **2.3.1 Three Flashes** | Contenido que destella >3 veces por segundo | Inspección visual de animaciones y vídeos |
| **2.4.4 Calidad del link purpose** | Links con texto descriptivo solo en contexto. "Más info" en una lista de 5 items con destinos diferentes | Recorrer página buscando `<a>` con texto genérico |
| **2.4.5 Multiple Ways** | El sitio ofrece al menos 2 mecanismos para llegar a una página: nav, search, sitemap, breadcrumbs | Comparar varias páginas |
| **2.4.6 Calidad de headings/labels** | Heading describe la sección? Label describe el campo? "Nombre" vs "Tu nombre completo (para envío del pedido)" | Recorrido manual con TA |
| **2.5.1 Pointer Gestures** | Gestos multi-touch o path-based (pinch, swipe) sin alternativa de un solo punto | Inspeccionar componentes con gestos |
| **2.5.2 Pointer Cancellation** | Acciones que se disparan en `onmousedown` en lugar de `onclick` | Inspeccionar event handlers |
| **2.5.3 Label in Name** | Texto visible del botón/link debe estar contenido en su accessible name. Botón visible "Enviar" con `aria-label="Submit form"` es fail | Cruzar texto visible vs aria-label/aria-labelledby en `tree.json` |
| **2.5.4 Motion Actuation** | Acciones disparadas por movimiento del dispositivo (shake) sin alternativa UI | Inspeccionar DeviceMotion APIs |
| **2.5.7 Dragging Movements** | Sliders, swipe, drag-and-drop sin alternativa de click/tap | Inspeccionar componentes con drag |
| **3.2.3 Consistent Navigation** | Mismo orden de items de nav en todas las páginas | Comparar `internal-raw/.../*/dom.html` de múltiples páginas |
| **3.2.4 Consistent Identification** | Componentes con misma función usan misma label (ej. icono de búsqueda siempre aria-label="Buscar", no "Search" en una página y "Buscar" en otra) | Comparar múltiples páginas |
| **3.2.6 Consistent Help** | Mecanismos de ayuda (chat, contacto, FAQ) en misma posición relativa entre páginas | Comparar múltiples páginas |
| **3.3.4 Error Prevention** | Submissions legales/financieras: reversibles, comprobables o confirmables | Probar flow real con datos de prueba |
| **3.3.7 Redundant Entry** | Formularios multi-step: la info ya proporcionada se reusa, no se pide otra vez | Recorrer flow completo |
| **3.3.8 / 3.3.9 Accessible Authentication** | Login no requiere captcha cognitivo. Permite copy-paste de password. No requiere reconocimiento de objetos o imágenes | Auditar página de login específicamente |

### Cómo reportar SC sin cobertura automatizada

Si la auditoría no incluye verificación manual de un SC en esta lista:
- **NO** marcarlo como "Pass" silencioso.
- Anotarlo en la sección "Verificaciones manuales pendientes" del informe, con el número del SC y el motivo (ej. "Requiere auditoría multi-página", "Requiere test en browser con overrides de CSS").
- Si se verifica manualmente durante el audit, marcarlo como hallazgo del paso 3 con el SC asociado.

---

## Resumen de módulos del paso 2

Lo que ejecuta el script `a11y-audit.mjs` y para qué sirve cada módulo. El paso 3 cubre lo que no entra aquí.

### Automated (módulos Playwright + axe-core)

| Módulo | SC que cubre | Notas |
|---|---|---|
| axe-core | 30+ SC | Motor de reglas WCAG; tags `wcag2a/aa, wcag21a/aa, wcag22aa` |
| `runKeyboard` | 2.1.1, 2.1.2, 2.4.3 | Tab walker, detección de trampa por loop y de inversiones de orden |
| `runFocus` | 2.4.1 | Skip link en el primer Tab |
| `runFocusObscured` | 2.4.7, 2.4.11, 2.4.13 | Foco por elemento + `elementFromPoint` + screenshot |
| `runTargetSize` | 2.5.8 | Bounding boxes vs 24x24 con exenciones de spacing e inline |
| `runReflow` | 1.4.10 | Viewport 320x568 |
| `runZoom200` | 1.4.4 | Viewport ampliado, validar ausencia de scroll horizontal |
| `runMotion` | 2.2.2 (parcial), 2.3.3 | `prefers-reduced-motion: reduce` |
| `runForms` | 1.3.1, 3.3.2 | Inputs sin label asociado |
| `runFormSubmit` | 3.3.1, 3.3.3, 4.1.3 | Submit vacío + análisis de error states |
| `runAutocomplete` | 1.3.5 | Inputs personales sin atributo `autocomplete` |
| `runContrastImages` | 1.4.3 (parcial) | Texto encima de imágenes o gradientes |
| `runHeadings` | 1.3.1 | Gaps de jerarquía H1-H6 (h1 → h3 sin h2) |
| `tree.json` (snapshot) | 1.3.2, 4.1.2 | Accessibility tree completo para validación cruzada |

### Manual assessment (no cubierto por automation)

Resumen, ver tabla completa en "SC fuera de cobertura automatizada":
1. Calidad de alt text, headings, labels
2. Sensory-only instructions
3. Use of color como único marcador
4. Tooltip behavior (dismissible/hoverable/persistent)
5. Images of text
6. Link purpose en contexto
7. Label in name (dictado por voz)
8. Consistencia cross-página (3.2.3, 3.2.4, 3.2.6)
9. Auth accesible (3.3.8, 3.3.9)
10. Multi-step forms (3.3.7 Redundant Entry)
11. Sliders, swipe, drag-and-drop (2.5.7)
12. Atajos de teclado de un solo carácter (2.1.4)
13. Time-based content (2.2.1, 2.2.2 completo, 2.3.1)
14. Gestos puntero y motion actuation (2.5.1, 2.5.2, 2.5.4)
