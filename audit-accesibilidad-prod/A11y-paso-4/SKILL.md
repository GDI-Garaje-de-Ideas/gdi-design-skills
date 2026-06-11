---
name: A11y-paso-4
description: |
  Paso 4 de una auditoría de accesibilidad: priorización. Cruza cada hallazgo de los pasos 2 y 3 con 7 dimensiones (severidad WCAG, impacto usuario, criticidad de flujo, esfuerzo de fix, cobertura, confianza, visibilidad pública) para convertir la lista en un roadmap accionable estructurado por flujo de negocio con buckets P0-P3. Filosofía User-impact-first. Output data estructurada (JSON + Markdown intermedio) que alimenta el paso 5 de entrega. Triggers: "A11y paso 4", "priorizar hallazgos accesibilidad", "roadmap accesibilidad", "ordenar issues WCAG", "buckets P0 P1 P2 P3 accesibilidad", "scoring a11y".
---

# A11y paso 4: priorización

**Objetivo:** Convertir la lista de hallazgos confirmados (paso 2 + paso 3) en un roadmap entregable al cliente, ordenado por flujo de negocio con buckets P0-P3 calculados con score híbrido. Cero input adicional al cliente: toda la priorización se infiere de los inputs anteriores.

**Contexto de uso:** Después del paso 3 (manual). Antes del paso 5 (entrega en formato físico). El output de esta skill es data estructurada lista para que la skill de entrega la convierta en Google Doc, Sheets, Notion, slides o lo que toque.

**Referencia de criterios:** El mapeo SC → módulo (paso 2) o SC → procedimiento manual (paso 3) está en [`A11y-shared/references/wcag-criteria.md`](../A11y-shared/references/wcag-criteria.md). El paso 4 usa ese archivo para validar que cada hallazgo prioriza contra un SC trazable.

**Cómo trabajan Tony y Claude:**
1. Claude lee los outputs de paso 1 (scope.md), paso 2 (issues.json) y paso 3 (hallazgos manuales).
2. Claude normaliza los hallazgos a un schema común y los enriquece con las 7 dimensiones.
3. Claude calcula score y bucket de cada uno, los agrupa por flujo de negocio (o transversal).
4. Claude genera `roadmap.json` + `roadmap.md` intermedio.
5. Tony revisa la asignación de flujos, los multiplicadores de esfuerzo aplicados y los buckets borderline.
6. Si todo cuadra, paso 5 toma el control para la entrega física.

---

# BLOQUE 1 — INPUTS

La skill consume tres fuentes. Si falta alguna, Claude pregunta antes de calcular.

| Fuente | Archivo | Qué aporta |
|---|---|---|
| Paso 1 | `scope.md` | Flujos críticos del cliente, normativa aplicable, lista de URLs por plantilla |
| Paso 2 | `audits/.../issues.json` + `internal-raw/` | Hallazgos automatizados de axe-core deduplicados |
| Paso 3 | `findings-manual.yaml` (o equivalente) | Hallazgos manuales con TA, calidad de alt text, orden tab, etc. |

Si paso 3 todavía no está cerrado, la skill puede correr en "modo preliminar" con solo paso 2, marcando todos los issues con flag de baja confianza. No se entrega así al cliente.

---

# BLOQUE 2 — LAS 7 DIMENSIONES DEL SCORE

Cada dimensión se evalúa 1-5. Los anclajes son los siguientes (sirven de referencia para Claude y de defensa ante el cliente).

## 2.1 Severidad WCAG (peso 20%)

Mide la gravedad normativa del fallo dado el contexto regulatorio del cliente (del paso 1).

| Valor | Anclaje |
|---|---|
| 5 | Fail de criterio A bajo normativa aplicable (EAA, RD 1112/2018, ADA, Section 508) |
| 4 | Fail de criterio AA bajo normativa aplicable |
| 3 | Fail de criterio A sin normativa aplicable (cliente voluntario) |
| 2 | Fail de criterio AA sin normativa aplicable o regla axe best-practice con base WCAG |
| 1 | Fail de criterio AAA, regla experimental, o recomendación sin respaldo normativo |

## 2.2 Impacto usuario (peso 25%, el más importante)

Mide el efecto real sobre personas con discapacidad intentando completar la tarea.

| Valor | Anclaje |
|---|---|
| 5 | Bloquea totalmente la tarea (botón principal sin nombre accesible, formulario sin labels, modal con trampa de foco) |
| 4 | Degrada gravemente la experiencia (errores solo por color, orden de tab roto en checkout, contraste insuficiente en CTA crítica) |
| 3 | Tarea posible pero significativamente más difícil (foco visible débil, alt insuficiente, heading mal jerarquizado) |
| 2 | Molesto pero superable (animaciones sin reduced-motion, skip link ausente cuando hay landmark) |
| 1 | Cosmético o buena práctica sin impacto funcional real |

## 2.3 Criticidad de flujo (peso 20%)

Mide la importancia del flujo de negocio donde aparece. Se deriva de los flujos críticos declarados en el paso 1.

| Valor | Anclaje |
|---|---|
| 5 | Flujo crítico declarado en paso 1: pago, login, alta, soporte, emergencia |
| 4 | Flujo secundario de negocio: búsqueda, configuración cuenta, perfil, gestión |
| 3 | Páginas de información clave: home, landing principal, ficha de producto, FAQ |
| 2 | Páginas informativas secundarias: blog, ayuda no crítica, sobre nosotros |
| 1 | Footer, legal, contenido marginal, backoffice no expuesto |

## 2.4 Esfuerzo de fix (peso 10%, invertido)

Mide cuánto cuesta arreglarlo. Menos esfuerzo puntúa más alto (premia quick wins). Resultado de tabla base + multiplicador de contexto (ver bloque 5).

| Valor | Etiqueta | Rango orientativo |
|---|---|---|
| 5 | S | < 2h |
| 4 | M | 2h - 1d |
| 3 | L | 1d - 3d |
| 2 | XL | 3d - 10d |
| 1 | XXL | > 10d, refactor mayor |

## 2.5 Cobertura (peso 15%)

Mide cuántas URLs auditadas se ven afectadas por el mismo issue. Premia fixes sistémicos.

| Valor | Anclaje |
|---|---|
| 5 | >50% de URLs auditadas |
| 4 | 20-50% de URLs auditadas |
| 3 | 5-20% de URLs auditadas |
| 2 | 2-5% de URLs auditadas |
| 1 | 1 URL aislada (<2%) |

## 2.6 Confianza (peso 5%)

Mide la solidez del hallazgo. Evita que dudas no validadas suban al top.

| Valor | Anclaje |
|---|---|
| 5 | Fail confirmado por axe con tag WCAG + validado en paso 3 con TA real |
| 4 | Fail confirmado por axe con tag WCAG (sin paso 3) |
| 3 | Fail confirmado solo en paso 3 manual con TA real |
| 2 | needs-review de axe o hallazgo manual sin doble validación |
| 1 | Hipótesis, deferred o no-testable |

## 2.7 Visibilidad pública (peso 5%)

Mide la exposición pública del issue. Penaliza issues escondidos en backoffice, premia visibles.

| Valor | Anclaje |
|---|---|
| 5 | Página indexada en buscadores + top tráfico (home, landing principal) |
| 4 | Página pública indexada con tráfico significativo |
| 3 | Página pública con poco tráfico |
| 2 | Tras login pero accesible a cualquier usuario registrado |
| 1 | Backoffice, admin, contenido cerrado |

---

# BLOQUE 3 — FÓRMULA Y BUCKETS

## 3.1 Fórmula del score

```
weighted_sum = (wcag * 0.20) + (impact * 0.25) + (criticality * 0.20)
             + (effort * 0.10) + (coverage * 0.15) + (confidence * 0.05) + (visibility * 0.05)

score = (weighted_sum - 1) * 25
```

`weighted_sum` está siempre en [1, 5]. `score` siempre en [0, 100].

## 3.2 Umbrales de bucket

| Bucket | Score | weighted_sum equivalente | Significado |
|---|---|---|---|
| P0 | ≥ 75 | ≥ 4.0 | Crítico. Atacar primero. |
| P1 | 55 - 74.9 | 3.2 - 3.99 | Alto. Siguiente fase. |
| P2 | 35 - 54.9 | 2.4 - 3.19 | Medio. Cuando se pueda. |
| P3 | < 35 | < 2.4 | Bajo. Mejora cosmética o muy localizada. |

## 3.3 Orden dentro del bucket

Por score numérico descendente. En empate, criterios de desempate en este orden:
1. Severidad WCAG (5 > 1)
2. Impacto usuario (5 > 1)
3. Cobertura (5 > 1)
4. Esfuerzo (5 > 1, menos esfuerzo gana)
5. Id alfabético

---

# BLOQUE 4 — TABLA HEURÍSTICA DE ESFUERZO BASE

Mapeo de tipo de issue a etiqueta de esfuerzo base. El multiplicador de contexto (bloque 5) afina.

## 4.1 Reglas axe-core comunes

| Regla axe | Esfuerzo base | Notas |
|---|---|---|
| image-alt, role-img-alt, svg-img-alt, object-alt | S | Añadir alt o aria-label |
| button-name, link-name, input-button-name, select-name | S | Añadir nombre accesible |
| label, form-field-multiple-labels | S | Asociar label a input |
| html-has-lang, html-lang-valid, html-xml-lang-mismatch, valid-lang | S | Atributo lang |
| duplicate-id, duplicate-id-aria | S | Limpiar ids duplicados |
| frame-title | S | Añadir title a iframe |
| no-autoplay-audio | S | Quitar autoplay |
| skip-link, bypass | M | Añadir skip link y target con landmark |
| color-contrast, color-contrast-enhanced | M | Cambiar tokens de color |
| aria-required-attr, aria-valid-attr, aria-allowed-attr | M | Corregir atributos ARIA |
| aria-required-children, aria-required-parent, aria-roles | M | Corregir patrón ARIA |
| aria-hidden-focus, aria-hidden-body | S-M | Sacar de aria-hidden lo focusable |
| landmark-* | M | Reorganizar landmarks |
| list, listitem | M | Estructura semántica |
| presentation-role-conflict | M | Limpiar role="presentation" mal aplicado |
| region | M | Envolver contenido en landmark |
| td-headers-attr, th-has-data-cells, table-fake-caption | M | Estructura de tabla |
| scrollable-region-focusable | M | Hacer focusable scroll region |
| target-size (WCAG 2.2) | M | Rediseño de tamaños de target |
| focus-order-semantics, focusable-content | L | Refactor de orden semántico |
| nested-interactive | L | Refactor de componente con anidamiento interactivo |
| video-caption | L | Subtítulos sincronizados |

## 4.2 Hallazgos manuales típicos

| Tipo de hallazgo manual | Esfuerzo base | Notas |
|---|---|---|
| Alt text incorrecto o no útil | S | Reescribir alt |
| Heading sin jerarquía lógica | M | Refactor de h1-h6 |
| Orden de tabulación ilógico | L | Puede requerir refactor DOM |
| Componente custom (combobox, tabs, etc) mal anunciado por TA | L | Refactor ARIA + tests |
| Modal sin trampa de foco o sin foco inicial | L | Implementar focus trap |
| Mensaje de error genérico ("ha habido un problema") | S | Reescribir microcopy |
| Lenguaje complejo, plain language ausente | M | Reescritura con content design |
| PDF sin etiquetar | M | Re-etiquetar en Acrobat |
| PDF con estructura compleja sin etiquetar | L | Re-etiquetado y orden de lectura |
| Vídeo sin subtítulos | L | Transcripción y sincronización |
| Audiodescripción ausente en vídeo con info visual relevante | XL | Grabación y producción |
| Carrusel sin pausa ni controles teclado | M | Añadir controles |
| CAPTCHA sin alternativa accesible | L | Migrar a reCAPTCHA v3 o alternativa |
| Date picker custom no accesible | L | Refactor o reemplazo |
| Tabla compleja sin headers anidados | M | Refactor table semantics |
| Time-based session sin aviso | M | Añadir warning y extender |

## 4.3 Default cuando no hay match

Si el tipo de issue no aparece en las tablas, Claude asigna **M** y lo marca con flag `effort-default-applied` para que Tony revise.

---

# BLOQUE 5 — MULTIPLICADORES DE CONTEXTO

Modifican el esfuerzo base. Se aplican según el contexto del componente afectado.

| Contexto | Multiplicador esfuerzo | Multiplicador cobertura |
|---|---|---|
| Página aislada (selector apunta a una URL única) | x1 | x1 (cobertura calculada normal) |
| Componente del design system (clase data-component, prefijo del DS, instancia en >5 URLs) | x1.5 | Cobertura forzada a 5 |
| Integración con tercero (chat, mapa, pago embebido, vídeo externo) | x2 + flag `third-party` | x1 |
| Legacy (página marcada como pre-redesign en paso 1 o detectada con stack obsoleto) | x1.5 | x1 |
| Contenido editable por CMS (textos, alts, imágenes subidas por el cliente) | x1 si trivial, x1.5 si requiere proceso editorial | x1 |

**Conversión de multiplicador a etiqueta**: tras multiplicar el esfuerzo base (en horas estimadas), volver a mapear a S/M/L/XL.

- S base * 1.5 → M
- M base * 1.5 → L
- L base * 1.5 → XL
- L base * 2 → XL (con flag third-party también)
- S base * 2 → M (con flag third-party)

Si el multiplicador llevaría a XXL (> 10d), Claude marca el issue con flag `xxl-effort-review` para que Tony confirme.

---

# BLOQUE 6 — DETECCIÓN DE FLUJO DE NEGOCIO

Claude asigna cada hallazgo a un flujo. La lógica es esta, en orden:

1. **Match directo desde paso 1**: si la URL del hallazgo aparece en un flujo declarado en `scope.md`, asignación directa.
2. **Match por patrón de URL**: heurística sobre el path:
   - `/checkout`, `/cart`, `/pago`, `/pay`, `/order` → Checkout
   - `/login`, `/signin`, `/auth` → Login
   - `/register`, `/signup`, `/alta`, `/registro` → Alta
   - `/search`, `/buscar` → Búsqueda
   - `/account`, `/profile`, `/perfil`, `/mi-cuenta` → Cuenta
   - `/help`, `/support`, `/ayuda`, `/contacto` → Soporte
   - `/` (home) o `/index` → Home
   - Resto: ver paso 3.
3. **Match por selector global (transversal)**: si el selector apunta a header, footer, nav top-level, banner, contentinfo o a un componente del design system presente en >70% de URLs auditadas → **Transversales / Sistema**.
4. **Sin match**: flujo "Otros" con flag `flow-undetermined` para revisión.

Los flujos del paso 1 se mantienen en orden de criticidad declarado. "Transversales / Sistema" va siempre primero. "Otros" siempre al final.

---

# BLOQUE 7 — TRATAMIENTO DE ISSUES AMBIGUOS

Los hallazgos no confirmados entran al roadmap con flag visible y confianza baja (que reduce el score automáticamente).

| Estado | De dónde viene | Flag | Confianza |
|---|---|---|---|
| confirmed | Paso 2 (axe wcag tag) + paso 3 validado | sin flag | 5 |
| confirmed-axe | Paso 2 (axe wcag tag) sin paso 3 | sin flag | 4 |
| confirmed-manual | Paso 3 solo, TA real | sin flag | 3 |
| needs-review | Paso 2 marcó incomplete o paso 3 sin doble validación | `needs-review` | 2 |
| no-testable | Paso 3 no pudo testear (CAPTCHA, integración 3rd party, contenido tras pago) | `no-testable` | 1 |
| deferred | Tony lo marca porque depende de migración futura | `deferred` | 1 |

Los flags se muestran en el roadmap junto al issue. La confianza ya está incorporada en el score.

---

# BLOQUE 8 — SCHEMA JSON DE SALIDA

```json
{
  "metadata": {
    "client": "<client-slug>",
    "scopeId": "<scope-id>",
    "generatedAt": "<ISO timestamp>",
    "wcag": { "version": "2.2", "level": "AA" },
    "regulatoryFrame": ["EAA", "RD 1112/2018"],
    "philosophy": "user-impact-first",
    "weights": {
      "wcagSeverity": 0.20,
      "userImpact": 0.25,
      "flowCriticality": 0.20,
      "fixEffort": 0.10,
      "coverage": 0.15,
      "confidence": 0.05,
      "publicVisibility": 0.05
    }
  },
  "summary": {
    "totalFindings": 0,
    "byBucket": { "P0": 0, "P1": 0, "P2": 0, "P3": 0 },
    "byFlow": { "Transversales / Sistema": 0, "Checkout": 0, "...": 0 },
    "byFlag": { "confirmed": 0, "needs-review": 0, "no-testable": 0, "deferred": 0 }
  },
  "flows": [
    {
      "name": "Transversales / Sistema",
      "order": 0,
      "isTransversal": true,
      "buckets": {
        "P0": ["A11Y-FND-001", "..."],
        "P1": ["..."],
        "P2": ["..."],
        "P3": ["..."]
      }
    },
    {
      "name": "Checkout",
      "order": 1,
      "isTransversal": false,
      "buckets": { "P0": [], "P1": [], "P2": [], "P3": [] }
    }
  ],
  "findings": [
    {
      "id": "A11Y-FND-001",
      "flow": "Transversales / Sistema",
      "isTransversal": true,
      "bucket": "P0",
      "score": 87.5,
      "weightedSum": 4.5,
      "dimensions": {
        "wcagSeverity":    { "value": 5, "label": "Fail A bajo EAA",              "weight": 0.20, "weighted": 1.00 },
        "userImpact":      { "value": 5, "label": "Bloquea tarea",                "weight": 0.25, "weighted": 1.25 },
        "flowCriticality": { "value": 5, "label": "Transversal a flujos críticos","weight": 0.20, "weighted": 1.00 },
        "fixEffort":       { "value": 4, "label": "M tras multiplicador DS",      "weight": 0.10, "weighted": 0.40 },
        "coverage":        { "value": 5, "label": ">50% URLs (design system)",    "weight": 0.15, "weighted": 0.75 },
        "confidence":      { "value": 5, "label": "Confirmado axe + paso 3",      "weight": 0.05, "weighted": 0.25 },
        "publicVisibility":{ "value": 4, "label": "Páginas públicas con tráfico", "weight": 0.05, "weighted": 0.20 }
      },
      "wcag": {
        "version": "2.2",
        "criterion": "1.1.1",
        "level": "A",
        "techniques": ["H37", "F65"]
      },
      "where": {
        "url": "https://example.com/...",
        "selector": "button.ds-icon-button",
        "screenshot": "internal-raw/.../screenshot.png"
      },
      "description": "El botón con icono del design system no tiene nombre accesible. NVDA anuncia 'botón sin nombre'.",
      "recommendation": "Añadir aria-label en el componente base del design system. Se replica en X instancias.",
      "effort": {
        "label": "M",
        "baseLabel": "S",
        "contextMultiplier": 1.5,
        "contextReason": "design-system"
      },
      "origin": "paso-2-axe + paso-3-manual",
      "rule": "button-name",
      "assistiveTech": ["NVDA 2024.4 / Chrome / Win11", "VoiceOver / Safari 17 / macOS 14"],
      "flag": null,
      "flagReason": null
    }
  ]
}
```

Además del JSON, Claude genera `roadmap.md` con el mismo dato en formato Markdown navegable: una sección por flujo, dentro de cada flujo los buckets P0-P3, dentro de cada bucket la lista ordenada por score.

---

# BLOQUE 9 — GUARDARRAILES ENDURECIDOS

| Guardarrail | Versión endurecida |
|---|---|
| El score determina el orden absoluto | Dentro de cada bucket el score ordena. Entre buckets manda el bucket. Un P1 con score 74.9 no salta a P0 aunque esté cerca. |
| Esfuerzo S/M/L/XL es comparable entre clientes | Esfuerzo base por tipo de issue está en tabla estándar (bloque 4). El multiplicador de contexto se documenta por issue. Si el cliente discrepa, se ajusta el multiplicador en su roadmap. |
| Issue del design system siempre es P0 | No automático. Un issue del DS con bajo impacto usuario (ej. micro-detalle del focus en footer) puede ser P2. La cobertura solo pesa 15%. P0 requiere que impacto y criticidad también sean altos. |
| Cobertura se calcula por número absoluto | Cobertura es % de URLs auditadas afectadas, no número absoluto. Un sitio con 10 URLs y 5 afectadas es 50% (5). Un sitio con 200 y 5 afectadas es 2.5% (2). |
| Visibilidad alta sube prioridad | Visibilidad pesa solo 5%. Sirve para desempatar dentro de bucket, no para escalar entre buckets. Un cosmético en home no salta a un checkout roto. |
| needs-review se ignora hasta paso 3 | needs-review entra al roadmap con flag y confianza 2. El cliente decide. No se confirma sin paso 3. |
| Flujo no detectado = "Otros" | Si Claude no asigna flujo con confianza, marca `flow-undetermined` y manda a "Otros" al final del roadmap. Nunca se inventa flujo. |
| Si la suma de pesos cambia entre clientes | Pesos por defecto user-impact-first. La skill acepta override en metadata para casos puntuales (cliente bajo demanda legal puede pedir conformidad-first). Tony lo decide explícitamente, nunca silencioso. |
| Score se redondea para presentar | El score se calcula con decimales y se ordena con decimales. Solo se redondea a entero en el Markdown intermedio. El JSON guarda el valor exacto. |
| Cualquier hallazgo es priorizable | Hallazgos con flag `no-testable` o `deferred` van con confianza 1 y aparecen casi siempre en P3. El roadmap los lista pero deja claro que no son acción inmediata. |
| Un fix arregla varios hallazgos | Cada hallazgo se prioriza independientemente. La señal de cobertura captura el efecto. Si Tony quiere agruparlos como "fix conjunto", ese es un trabajo del paso 5, no del 4. |

---

# BLOQUE 10 — CÓMO EJECUTA CLAUDE ESTA SKILL

1. **Lectura de inputs.** Claude lee `scope.md` (paso 1), `issues.json` y `internal-raw/` (paso 2), y los hallazgos manuales (paso 3). Si falta paso 3, avisa y ofrece modo preliminar.
2. **Normalización.** Convierte todos los hallazgos al schema común. Asigna id estable: `A11Y-FND-<n>` correlativo por orden de aparición.
3. **Detección de flujo.** Aplica el bloque 6 a cada hallazgo. Marca `flow-undetermined` donde no haya match con confianza.
4. **Cálculo de las 7 dimensiones.** Aplica los anclajes del bloque 2. Para cobertura, recorre el `summary.json` del paso 2 para calcular el porcentaje real de URLs afectadas.
5. **Cálculo de esfuerzo.** Aplica tabla base (bloque 4) + multiplicador de contexto (bloque 5). Mapea a valor 1-5 final.
6. **Cálculo de score y bucket.** Fórmula del bloque 3. Asigna bucket. Aplica orden interno con criterios de desempate.
7. **Generación de output.** Escribe `audits/<client-slug>/<fecha>-<scope-id>/roadmap.json` y `roadmap.md`.
8. **Validación previa al handover.** Claude reporta a Tony:
   - Cuántos hallazgos por bucket
   - Cuántos con flag (needs-review, no-testable, deferred, flow-undetermined, effort-default-applied, xxl-effort-review, third-party)
   - Top 5 P0 con su justificación de score (qué dimensiones lo subieron)
9. **Handover.** Claude indica: "Listo para paso 5 con `roadmap.json`".

---

# APÉNDICE A — Ejemplo de scoring resuelto

**Hallazgo**: Botón "Pagar ahora" del checkout sin nombre accesible. NVDA anuncia "botón sin nombre". Detectado por axe (regla `button-name`) y confirmado en paso 3 con NVDA + VoiceOver.

| Dimensión | Valor | Justificación | Peso | Ponderado |
|---|---|---|---|---|
| WCAG severity | 5 | Fail criterio 1.1.1 / 4.1.2 nivel A bajo EAA (cliente UE ecommerce) | 0.20 | 1.00 |
| User impact | 5 | Bloquea totalmente la tarea de pago para usuarios con TA | 0.25 | 1.25 |
| Flow criticality | 5 | Checkout, flujo crítico declarado en paso 1 | 0.20 | 1.00 |
| Fix effort | 5 | S base (añadir aria-label), página aislada x1 | 0.10 | 0.50 |
| Coverage | 2 | 1 URL afectada de 50 auditadas (2%) | 0.15 | 0.30 |
| Confidence | 5 | Confirmado axe + paso 3 con dos TA | 0.05 | 0.25 |
| Public visibility | 3 | Página tras login pero accesible a cualquier usuario registrado | 0.05 | 0.15 |
| **Total weighted sum** |  |  |  | **4.45** |
| **Score** | (4.45 - 1) * 25 |  |  | **86.25** |
| **Bucket** | **P0** (>= 75) |  |  |  |

---

# APÉNDICE B — Ejemplo de scoring borderline

**Hallazgo**: Contraste 4.2:1 (debe ser >= 4.5:1) en texto del footer de la home. Detectado por axe (regla `color-contrast`), no validado en paso 3 por falta de tiempo. Componente del design system, replicado en 100% de páginas.

| Dimensión | Valor | Justificación | Peso | Ponderado |
|---|---|---|---|---|
| WCAG severity | 4 | Fail criterio 1.4.3 nivel AA bajo EAA | 0.20 | 0.80 |
| User impact | 2 | Molesto pero superable; texto secundario en footer | 0.25 | 0.50 |
| Flow criticality | 1 | Footer | 0.20 | 0.20 |
| Fix effort | 4 | S base (cambiar token de color), DS x1.5 → M | 0.10 | 0.40 |
| Coverage | 5 | 100% de URLs (design system) | 0.15 | 0.75 |
| Confidence | 4 | Confirmado axe, sin paso 3 | 0.05 | 0.20 |
| Public visibility | 5 | Indexada, home y top tráfico | 0.05 | 0.25 |
| **Total weighted sum** |  |  |  | **3.10** |
| **Score** | (3.10 - 1) * 25 |  |  | **52.5** |
| **Bucket** | **P2** (35 - 54.9) |  |  |  |

Nota: aunque la cobertura y visibilidad son máximas, el bajo impacto usuario y la baja criticidad del flujo (footer) mantienen el score en P2. La filosofía user-impact-first hace su trabajo.

---

# APÉNDICE C — Issues que Claude vigila especialmente

Estos hallazgos suelen escalar mal con scoring puro y merecen revisión adicional de Tony antes de cerrar el roadmap:

1. **Issues sistémicos con cobertura 5 y bajo impacto**: pueden subir más de lo que merecen si el cliente no entiende que es un fix de propagación. Revisar.
2. **Issues con flag `third-party`**: el cliente no puede arreglarlo solo. Marcar claramente en el roadmap que requiere coordinación o cambio de proveedor.
3. **Issues con flag `deferred`**: pueden parecer P3 por baja confianza pero ser objetivamente P0 si la migración futura no resuelve el problema. Tony revisa.
4. **Hallazgos solo del paso 2 sin paso 3**: confianza máxima 4. Si todo el roadmap es así, Garaje no firma conformancia (paso 3 ausente).
5. **Hallazgos en flujos críticos del paso 1 que caen en P2-P3**: doble check. Si es flujo crítico y queda bajo, hay desalineación entre criticidad declarada y resultado.
6. **Default `effort-default-applied`**: tipo de issue no presente en tabla, Claude asume M. Tony revisa antes de cerrar.

Estos casos se listan en el bloque "validación previa al handover" del paso 10.
