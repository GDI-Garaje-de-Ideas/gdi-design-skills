---
name: A11y-paso-3
description: |
  Paso 3 de una auditoría de accesibilidad: auditoría manual experta. Revisa lo que la máquina no puede juzgar: calidad del alt text, orden lógico de tabulación, experiencia con lector de pantalla real (NVDA, JAWS, VoiceOver, TalkBack), comprensibilidad del lenguaje, sentido semántico de la estructura y cognición. Cubre el ~65% restante de criterios WCAG que el paso 2 no firma. Triggers: "A11y paso 3", "auditoría manual accesibilidad", "revisión experta WCAG", "screen reader audit", "alt text review", "navegación teclado manual", "validar accesibilidad con AT".
---

# A11y paso 3: auditoría manual experta

**Objetivo:** Cubrir los criterios WCAG que requieren juicio humano y validar los resultados del paso 2 con tecnología asistiva real. Generar el informe final firmable de conformancia.

**Contexto de uso:** Después del paso 2 (auditoría automática). Toma como input la carpeta `audits/<client-slug>/<fecha>-<scope-id>/` con su `scope.md`, `summary.json`, `issues.json` y `internal-raw/`. El output de este paso es el informe final del cliente.

**Referencia de criterios:** La fuente de verdad sobre qué SC cubre el paso 2 y qué SC quedan obligatoriamente para paso 3 está en [`A11y-shared/references/wcag-criteria.md`](../A11y-shared/references/wcag-criteria.md). Si actualizas la lista de SC, hazlo allí; no aquí.

**Cómo trabajan Tony y Claude en este paso:**
1. Claude lee el output del paso 2 y prepara la lista priorizada de áreas a revisar manualmente.
2. Tony (o el auditor asignado) ejecuta las pruebas manuales con la matriz de TA del paso 1.
3. Claude estructura los hallazgos en el formato común y los cruza con los del paso 2.
4. Claude redacta el informe final, la declaración de accesibilidad si aplica y el plan de remediación priorizado.

---

# BLOQUE 1 — POR QUÉ EL PASO 2 NO BASTA

axe-core y herramientas similares cubren ~35% de los criterios WCAG con alta confianza. El 65% restante requiere humano. Lo que el paso 3 cubre:

| Tipo de juicio | Por qué no lo hace la máquina |
|---|---|
| Calidad del alt text | Detecta presencia, no si describe lo correcto ni si es útil |
| Jerarquía semántica de headings | Detecta orden, no si tiene sentido para el contenido |
| Orden lógico de tabulación | Registra el orden, no si es coherente con la tarea del usuario |
| Lenguaje claro y comprensible | Métrica de legibilidad ≠ comprensibilidad real |
| Experiencia con lector de pantalla real | El accessibility tree de Chromium es aproximación |
| Significado de iconos y aria-label | Valida presencia, no si el label es útil |
| Estructura semántica del contenido | HTML válido ≠ semántica adecuada para el caso |
| Identificación visible del foco | Detecta outline, no si es suficientemente perceptible en contexto |
| Asociación visual entre label e input | Detecta atributo, no si la relación visual es clara |
| Mensajes de error útiles | Detecta presencia, no si dicen qué hacer |
| Cognición y carga mental | Fuera del alcance de WCAG 2.x automatizable |
| PDFs y documentos accesibles | Estructura, tags y orden de lectura requieren PAC y revisión humana |

---

# BLOQUE 2 — MATRIZ DE PRUEBAS MANUALES

Para cada combinación de plataforma + TA, ejecutar el set completo de pruebas. La matriz mínima recomendada está fijada en el alcance del paso 1.

## 2.1 Lectores de pantalla a probar

| Plataforma | Navegador | TA | Cuándo usarlo |
|---|---|---|---|
| Windows | Chrome | NVDA | Por defecto en desktop. Standard de la industria, gratuito |
| Windows | Edge | JAWS | Si el cliente tiene base de usuarios corporativos (banca, AAPP) |
| macOS | Safari | VoiceOver | Validación de iOS y ecosistema Apple |
| iOS | Safari | VoiceOver | Apps web y móviles en iPhone/iPad |
| Android | Chrome | TalkBack | Apps web en Android |

Si el alcance incluye solo desktop UE, mínimo NVDA en Chrome. Si incluye móvil, sumar VoiceOver iOS y TalkBack Android. JAWS solo cuando el cliente lo exige o el sector (banca, AAPP) lo demanda.

## 2.2 Pruebas por criterio WCAG

Cobertura exhaustiva de los SC de WCAG 2.2 que requieren juicio humano. La fuente de verdad sobre qué cubre cada SC (auto vs manual) está en [`A11y-shared/references/wcag-criteria.md`](../A11y-shared/references/wcag-criteria.md).

Cada SC tiene "qué hace el auditor" y "qué documenta".

### Perceivable

- **1.1.1 Non-text content**: revisar cada imagen con función informativa. Validar que el alt describe la información que aporta, no la imagen literal. Decorativas con `alt=""`. Iconos accionables: validar nombre accesible útil.
- **1.2.x Time-based media**: vídeos con subtítulos sincronizados, transcripción disponible, audiodescripción si hay información visual relevante.
- **1.3.1 Info and Relationships**: estructura semántica con NVDA en modo navegación (flechas, H, K, F, B). Confirmar lectura por landmarks y headings con sentido.
- **1.3.2 Meaningful Sequence**: leer con CSS deshabilitado y comprobar que el orden tiene sentido.
- **1.3.3 Sensory Characteristics (A)**: detectar instrucciones que dependen solo de forma/color/tamaño/posición. Buscar literalmente "botón verde", "círculo rojo", "abajo a la derecha", "el de arriba". Documentar la frase exacta y dónde aparece.
- **1.3.4 Orientation (AA)**: probar el sitio en orientación bloqueada (rotar dispositivo o devtools). El contenido no debe restringirse a una orientación específica salvo que sea esencial (ej. una aplicación de piano).
- **1.4.1 Use of Color (A)**: detectar estados (error, required, success, disponibilidad) marcados solo con color sin icono ni texto. Ejemplo: select con item "agotado" solo en gris. Validar también gráficos y mapas donde el color sea la única señal.
- **1.4.2 Audio Control (A)**: detectar audio o vídeo con sonido que arranca solo y dura >3s sin control de pause/stop/volumen accesible.
- **1.4.3 Contrast minimum**: validar manualmente texto sobre imágenes y fondos con gradientes que `runContrastImages` haya marcado como sospechosos.
- **1.4.5 Images of Text (AA)**: detectar texto presentado como imagen en lugar de texto real (excepto logos). Si un heading visualmente prominente no aparece en el DOM, probable imagen de texto. Cruzar screenshots con `tree.json`.
- **1.4.10 Reflow**: confirmar en 320 CSS px sin scroll horizontal y sin pérdida de funcionalidad. Revisión visual del `reflow-320.png`.
- **1.4.11 Non-text contrast**: contraste de elementos de UI (bordes de inputs, iconos accionables, focus indicators) frente a fondo adyacente.
- **1.4.12 Text spacing**: aplicar bookmarklet de text-spacing (line-height 1.5, letter-spacing 0.12em, word-spacing 0.16em, paragraph 2x) y comprobar que el contenido no se rompe ni se solapa.
- **1.4.13 Content on Hover or Focus (AA)**: para cada tooltip y popover, validar que es (a) dismissible con Escape sin mover el foco, (b) hoverable (puedes pasar el cursor por encima sin que se cierre), (c) persistent (no desaparece tras X segundos sin interacción).

### Operable

- **2.1.1 Keyboard**: navegar el flujo crítico solo con teclado. Documentar elementos no alcanzables o que requieren ratón.
- **2.1.2 No keyboard trap**: validar que se puede salir de modales, datepickers, comboboxes y widgets custom con Tab/Shift+Tab/Escape.
- **2.1.4 Character Key Shortcuts (A)**: si el sitio tiene atajos de una sola tecla (J/K en feeds, etc.), validar que se pueden desactivar, remapear o solo se activan con foco en el componente.
- **2.2.1 Timing Adjustable (A)**: en sesiones con timeout, dejar la sesión inactiva. Debe avisar ≥20s antes de expirar y permitir extender. Excepción: límites esenciales (subasta en vivo).
- **2.2.2 Pause, Stop, Hide (A)**: carruseles, sliders, animaciones, tickers que se actualizan solos: validar que se pueden pausar y mantener pausados. Cualquier contenido en movimiento >5s requiere control accesible.
- **2.3.1 Three Flashes (A)**: detectar contenido que parpadee más de 3 veces por segundo. Inspección visual de vídeos, transiciones y animaciones CSS.
- **2.4.3 Focus order**: el orden de tabulación debe seguir la lógica de la tarea, no solo el orden visual.
- **2.4.4 Link purpose**: cada link debe ser comprensible aisladamente o por su contexto inmediato. "Más", "Aquí", "Leer más" sin contexto: fallo.
- **2.4.5 Multiple Ways (AA)**: validar que hay al menos 2 mecanismos para llegar a una página: nav, search, sitemap, breadcrumbs. Excepción: paso dentro de un proceso (checkout).
- **2.4.7 Focus visible**: indicador de foco perceptible en todos los componentes, incluyendo estados :focus-visible. Cruzar con screenshots de `internal-raw/.../focus/`.
- **2.4.11 Focus Not Obscured (Min) (AA, 2.2)**: con sticky headers, cookie banners, chats flotantes, modales: validar que el elemento focusado no queda totalmente oculto. Cruzar con `focus-obscured.json` (marca obscured) y validar visualmente.
- **2.5.1 Pointer Gestures (A)**: cualquier gesto multi-touch o path-based (pinch, swipe, drag complex) debe tener alternativa de un solo punto.
- **2.5.2 Pointer Cancellation (A)**: las acciones deben dispararse en `click`/`mouseup`, no en `mousedown`. Si se dispara antes de soltar, hay que poder cancelar moviendo el puntero fuera.
- **2.5.3 Label in name**: el nombre accesible debe contener el texto visible del control. Botón "Enviar" con `aria-label="Submit form"` es fail (dictado por voz no encuentra "Enviar").
- **2.5.4 Motion Actuation (A)**: si la app responde a movimiento del dispositivo (shake para deshacer), debe tener alternativa UI y poder desactivarse.
- **2.5.7 Dragging Movements (AA, 2.2)**: cualquier interacción de drag (sliders, kanban, swipe-to-action, drag-and-drop) debe tener alternativa de un solo click/tap.
- **2.5.8 Target size (mínimo 24x24 en AA, 2.2)**: validar manualmente en mobile, especialmente menús hamburguesa, CTAs en formularios, controles de tabla. Aplicar exenciones: inline en texto, spacing >24px entre adyacentes, browser defaults.

### Understandable

- **3.1.1 Language of page**: atributo `lang` correcto en `<html>`.
- **3.1.2 Language of parts**: cambios de idioma marcados con `lang` en el elemento concreto.
- **3.2.1 On focus / 3.2.2 On input**: no debe haber cambios de contexto inesperados al recibir foco o al introducir datos (un select que navega solo al cambiar valor = fail).
- **3.2.3 Consistent Navigation (AA)**: comparar el menú de navegación principal en >=3 páginas. Los items deben aparecer en el mismo orden. Si en una página hay items extra justificados, los comunes mantienen orden.
- **3.2.4 Consistent Identification (AA)**: componentes con la misma función llevan el mismo nombre accesible en todas las páginas. Icono de búsqueda con `aria-label="Buscar"` en home y `aria-label="Search"` en checkout: fail.
- **3.2.6 Consistent Help (A, 2.2)**: si hay mecanismos de ayuda (chat, contacto, FAQ link, número de teléfono), aparecen en la misma posición relativa entre páginas.
- **3.3.1 Error identification**: errores identificados textualmente, no solo con color. Cruzar con `form-submit.json` para confirmar que los errores se asocian semánticamente.
- **3.3.2 Labels or instructions**: campos con label visible y, si aplica, instrucciones de formato (ej. formato fecha esperado).
- **3.3.3 Error Suggestion (AA)**: los mensajes de error sugieren cómo arreglarlos. "Email inválido" sin más es insuficiente; "El email debe incluir un @ y un dominio" es válido.
- **3.3.4 Error Prevention (AA)**: en submissions legales o financieras (compra, contratación, eliminación de cuenta) validar que son reversibles, comprobables (revisión paso intermedio) o confirmables.
- **3.3.7 Redundant entry (A, 2.2)**: en formularios multi-step no se pide al usuario la misma info dos veces. La info anterior se autocompleta o se ofrece como selección.
- **3.3.8 Accessible Authentication (Min) (AA, 2.2)**: el login no debe requerir test cognitivo (memorizar, transcribir, calcular). Debe permitir copy-paste, soportar password managers. Captchas cognitivos: fail.
- **3.3.9 Accessible Authentication (Enh) (AAA, 2.2)**: el login no debe requerir reconocimiento de objetos ni de contenido personal del usuario.

### Robust

- **4.1.2 Name, role, value**: componentes custom (combobox, tabs, accordion, tree, dialog) validados con NVDA. Confirmar que rol y estado se anuncian correctamente.
- **4.1.3 Status messages**: mensajes de estado se anuncian sin cambio de foco (aria-live, role="status", role="alert"). Cruzar con `form-submit.json` (live regions).

---

# BLOQUE 3 — PROTOCOLO DE EJECUCIÓN

## 3.1 Setup del entorno

- Sistema operativo limpio o máquina virtual con TA instalado.
- Navegador en versión estable (no canary).
- Plugin axe DevTools instalado para validación cruzada in-situ.
- Bookmarklets útiles: text-spacing, headings outline, landmarks viewer.
- Captura de pantalla y de pantalla + audio (Loom o similar) para registrar issues complejos.

## 3.2 Por cada URL de la muestra del paso 1

1. Cargar URL en el navegador con TA activo.
2. Recorrer la página completa con TA por landmarks, headings y elementos focusables.
3. Ejecutar los flujos críticos definidos en el alcance: login, alta, compra, búsqueda, soporte.
4. Probar zoom 200% y 400% (Ctrl++).
5. Probar con forced-colors / high contrast activo.
6. Probar con reduced motion activo.
7. Probar en mobile con TA mobile (VoiceOver iOS, TalkBack Android) si está en alcance.
8. Documentar cada hallazgo en el formato común del Bloque 4.

## 3.3 Cruce con paso 2

Cada hallazgo del paso 2 marcado como "needs-review" se valida manualmente y se cierra como (a) fallo confirmado, (b) falso positivo justificado, (c) requiere cambio del producto para evaluar (ej. tarjeta de prueba).

---

# BLOQUE 4 — FORMATO DE HALLAZGO

Todos los hallazgos manuales se documentan con esta plantilla para que sean comparables con los del paso 2 y trazables en remediación.

```yaml
id: A11Y-MAN-001
source: manual
wcag:
  version: "2.2"
  criterion: "1.1.1"
  level: "A"
  techniques: ["H37", "F65"]
severity: critical | high | medium | low
impact: bloqueante | degrada | molesto | cosmético
where:
  url: https://...
  flow: "Checkout - paso 2"
  selector: "button.add-to-cart"
  screenshot: "internal-raw/<...>/manual/finding-001.png"
assistive_tech:
  - { tool: "NVDA 2024.4", browser: "Chrome 130", os: "Win11", outcome: "anuncia 'botón sin nombre'" }
  - { tool: "VoiceOver", browser: "Safari 17", os: "macOS 14", outcome: "anuncia 'botón'" }
description: |
  El botón añadir al carrito no tiene nombre accesible. NVDA anuncia "botón sin nombre"
  y el usuario no puede inferir su acción.
recommendation: |
  Añadir aria-label="Añadir al carrito" o texto visible dentro del botón.
  Si el icono lleva texto visible adyacente, asociarlos con aria-labelledby.
effort: S | M | L
owner_hint: frontend | content | design | qa
```

---

# BLOQUE 5 — CRITERIOS DE SEVERIDAD Y PRIORIZACIÓN

Heredados del paso 1 sección 8, aplicados consistentemente.

| Nivel | Criterio | Ejemplo |
|---|---|---|
| Crítico | Bloquea acceso a flujo principal o incumple WCAG A | Botón de pago sin nombre accesible |
| Alto | Degrada experiencia con TA, incumple AA en flujo principal | Errores de formulario solo en rojo, sin texto |
| Medio | Afecta usabilidad sin bloquear, AA en zona secundaria | Foco visible débil en footer |
| Bajo | Buenas prácticas o WCAG AAA | Skip link ausente, redundancia en alt |

Prioridad de remediación = función de severidad + esfuerzo + cobertura (cuántas URLs afecta).

---

# BLOQUE 6 — ENTREGABLES

Generados al cierre del paso 3:

1. **Informe ejecutivo** (5-8 pp): nivel de conformancia alcanzado, top hallazgos por flujo, riesgo legal, plan de remediación recomendado.
2. **Informe técnico** (extenso): cada hallazgo con plantilla del Bloque 4, agrupado por principio WCAG.
3. **Tabla de issues** (CSV / Sheets / Notion): para tracking en remediación.
4. **Declaración de accesibilidad** si el cliente la necesita publicar (formato oficial UE).
5. **Plan de remediación priorizado**: lista de issues con orden de ataque, dependencias y estimación.
6. **Sesión de devolución** (60-90 min): walkthrough con el cliente, foco en flujos críticos y demo con TA real.

---

# BLOQUE 7 — GUARDARRAILES ENDURECIDOS

| Guardarrail | Versión endurecida |
|---|---|
| "Probamos solo NVDA porque es el más común" | Mínimo: NVDA en desktop. Si el alcance del paso 1 incluye iOS o Android, obligatorio VoiceOver y TalkBack. Si sector banca o AAPP, sumar JAWS. La elección queda registrada en el informe con justificación. |
| "Si pasa el paso 2, no hace falta el paso 3" | El paso 2 cubre ~35% de WCAG. Cualquier firma de conformancia requiere paso 3. Si Tony decide saltarlo (por presupuesto), el informe lleva el disclaimer: "Auditoría parcial, no apta para declaración de conformancia". |
| "Una persona basta para auditar" | Cualquier hallazgo crítico debe confirmarse por una segunda persona o por otra TA antes de cerrarlo como fallo definitivo. Reduce sesgo individual. |
| "Auditamos solo la versión actual" | Si el cliente está mid-redesign, auditar la versión que va a salir, no la actual. Documentar fecha de snapshot y commit/build si aplica para que el informe sea trazable. |
| "Vale con probar los flujos críticos" | Flujos críticos + 1 instancia por plantilla única + páginas con tráfico >X% del total (datos del paso 1). Si el cliente no tiene analítica, muestreo proporcional por tipo de contenido. |
| "Reportamos lo que encontramos" | Reportar también lo que no se pudo testear (CAPTCHA bloqueante, contenido detrás de pago no compartido, app embebida de terceros) con razón y recomendación. Lo no testeado es información, no agujero. |
| "El cliente verá el informe completo" | Dos versiones: ejecutivo (cliente C-level) y técnico (equipo de producto/desarrollo). Misma data, distinta densidad. El ejecutivo se centra en riesgo y prioridad, el técnico en cómo arreglar. |

---

# BLOQUE 8 — CÓMO EJECUTA CLAUDE ESTA SKILL

1. **Lectura de inputs.** Claude lee `scope.md` del paso 1 y `summary.json` + `issues.json` del paso 2.
2. **Lista priorizada de pruebas manuales.** Claude genera la checklist por URL y por criterio WCAG, marcando lo que ya tiene cobertura automatizada y lo que requiere humano.
3. **Acompañamiento durante la auditoría.** Si Tony pega resultados (texto, capturas, vídeos), Claude estructura cada hallazgo en el formato YAML del Bloque 4.
4. **Cruce con paso 2.** Claude marca cada hallazgo del paso 2 marcado como "needs-review" con su resolución (confirmed, false-positive, deferred).
5. **Redacción de entregables.** Claude redacta los 6 entregables del Bloque 6 a partir de los hallazgos consolidados. Mantiene el tono de Garaje (voz-garaje) y la estructura comparable entre clientes.
6. **Validación final.** Claude pregunta a Tony qué hallazgos no se han podido testear y los añade explícitamente al informe con razón.
7. **Cierre.** Claude entrega los artefactos en la ruta `audits/<client-slug>/<fecha>-<scope-id>/final/` y prepara el guion de la sesión de devolución.

---

# APÉNDICE — Señales de auditoría incompleta (no firmar conformancia)

Si Claude detecta alguna de estas señales, avisar a Tony antes de firmar conformancia:

1. Menos del 100% de plantillas únicas auditadas manualmente.
2. Flujos críticos no validados con TA real (solo automatizado).
3. PDFs en alcance del paso 1 no validados con PAC o equivalente.
4. App nativa en alcance pero auditada solo en web.
5. Solo una persona ha hecho la auditoría, sin segunda validación de críticos.
6. Auditoría hecha en una versión que no es la que va a producción.
7. Más del 10% de URLs marcadas como "no testeable" sin justificación documentada.
8. Cliente exige conformancia WCAG sin haber resuelto los issues críticos identificados.
