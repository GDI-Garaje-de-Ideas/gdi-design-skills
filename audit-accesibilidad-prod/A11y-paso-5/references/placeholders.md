# Placeholders del Doc — A11y paso 5

Lista canónica de placeholders que la skill reemplaza en la plantilla Google Doc.

Si Tony añade un placeholder nuevo en la plantilla, debe documentarlo aquí y actualizar el script para que sepa generar el valor.

Sintaxis: `{{nombre}}`. Sensible a mayúsculas/minúsculas. Sin espacios entre las llaves y el nombre.

---

## 1. Metadatos directos

Vienen del `metadata` del `roadmap.json` y del `scope.md` del paso 1.

| Placeholder | Origen | Ejemplo |
|---|---|---|
| `{{cliente}}` | `metadata.client` | "Empresa Ejemplo" |
| `{{sector}}` | `scope.md` campo sector | "Banca" |
| `{{fecha}}` | `metadata.generatedAt` | "27 de mayo de 2026" |
| `{{scope_id}}` | `metadata.scopeId` | "a3f7c8b2" |
| `{{wcag_version}}` | `metadata.wcag.version` | "2.2" |
| `{{wcag_level}}` | `metadata.wcag.level` | "AA" |
| `{{normativa}}` | `metadata.regulatoryFrame.join(', ')` | "EAA, RD 1112/2018" |
| `{{equipo}}` | input externo o default | "Garaje de Ideas" |
| `{{auditor_principal}}` | input externo | "Tony Seijas" |

## 2. Contadores agregados

Vienen del `summary` del `roadmap.json`.

| Placeholder | Origen | Ejemplo |
|---|---|---|
| `{{total_hallazgos}}` | `summary.totalFindings` | "42" |
| `{{p0_count}}` | `summary.byBucket.P0` | "5" |
| `{{p1_count}}` | `summary.byBucket.P1` | "12" |
| `{{p2_count}}` | `summary.byBucket.P2` | "18" |
| `{{p3_count}}` | `summary.byBucket.P3` | "7" |
| `{{conformidad_estado}}` | derivado: si p0>0 o p1>0 → "No conforme"; si solo p2/p3 → "Parcialmente conforme"; si todo Pass → "Conforme" | "No conforme" |

## 3. Bloques de texto generados

Texto plano con `\n` (line breaks). El script construye el contenido a partir del roadmap.

### `{{top_3_criticos}}`

Top 3 hallazgos P0 ordenados por score descendente. Formato:

```
1. [Flujo: Checkout] Botón "Pagar ahora" sin nombre accesible
   WCAG 1.1.1 (A) · Score 86.25 · Esfuerzo S
   
2. [Flujo: Login] Formulario de acceso con error solo por color
   WCAG 1.4.1 (A) · Score 78.50 · Esfuerzo M
   
3. ...
```

### `{{plan_titular}}`

Resumen de 3 líneas. Generado a partir del bucket más urgente. Ejemplo:

```
1. Cerrar los 5 hallazgos P0 críticos en las primeras 4 semanas. Bloquean acceso a flujos esenciales bajo EAA.
2. Atacar los 12 hallazgos P1 en los siguientes 2 meses, priorizando Checkout y Login.
3. Validar los 9 SC marcados como "Pendiente de validar" en la segunda iteración.
```

### `{{tabla_principios}}`

Tabla con conteo por principio WCAG. Generada como texto con tabulaciones (Tony la convierte a tabla en Docs si lo desea, o se respeta la tabla pre-creada de la plantilla).

```
Principio        SC totales   Fail   Pass   Pendiente
Perceivable      22           8      12     2
Operable         29           7      18     4
Understandable   17           3      11     3
Robust           3            1      2      0
```

### `{{tabla_niveles}}`

```
Nivel A     Fail: 8    Pass: 14    Pendiente: 3
Nivel AA    Fail: 11   Pass: 27    Pendiente: 6
Nivel AAA   No aplica (nivel objetivo: AA)
```

### `{{seccion_flujos}}`

Bloque grande que contiene todas las secciones de flujo. Cada flujo es un H2 (markdown `## `) seguido de subsecciones H3 por bucket.

```
## Transversales / Sistema

### P0 — Crítico (3)

- [FND-001] Botón con icono del design system sin nombre accesible
  WCAG 1.1.1 (A) · Páginas: 47 · Esfuerzo M · Path: internal-raw/.../...png
  
- [FND-002] ...

### P1 — Alto (4)

- ...

### P2 — Medio (2)

- ...

### P3 — Bajo (1)

- ...

## Checkout

### P0 — Crítico (2)

- ...
```

### `{{fase_1}}`, `{{fase_2}}`, `{{fase_3}}`, `{{fase_4}}`

Cada fase agrupa los hallazgos de un bucket. Lista con identificador, flujo, descripción corta y esfuerzo.

```
Fase 1 — P0 críticos (5 hallazgos)

- FND-001 [Transversales] Botón sin nombre accesible · Esfuerzo M
- FND-002 [Checkout] Modal de pago sin trampa de foco · Esfuerzo L
- FND-003 [Login] Error solo por color · Esfuerzo S
- FND-004 [Alta] Captcha cognitivo · Esfuerzo L
- FND-005 [Soporte] Chat sin alternativa accesible · Esfuerzo XL (third-party)
```

### `{{verificaciones_pendientes}}`

Lista de SC marcados como `no-testable` o `deferred` en el roadmap. Una línea por SC con razón.

```
- SC 2.1.4 Character Key Shortcuts: no testeado (requiere inspección de event listeners en código fuente)
- SC 2.2.1 Timing Adjustable: no testeado (no se pudo probar sesión inactiva en el tiempo del audit)
- SC 3.3.4 Error Prevention: deferred (depende de migración del checkout prevista Q3)
```

### `{{limitaciones}}`

Lista de qué no se ha podido auditar y por qué.

```
- 3 URLs auditadas devolvieron HTTP 401 (requieren login que no se proporcionó).
- El módulo de chat es de un tercero (Zendesk) y no se puede modificar desde el cliente.
- WCAG 2.2.1 Timing Adjustable no se valida en este audit; requiere prueba de sesión de >20 min.
```

## 4. Listas y meta de metodología

Vienen del `scope.md` y del `summary.json` del paso 2.

| Placeholder | Origen | Ejemplo |
|---|---|---|
| `{{urls_auditadas}}` | scope.md sección 4 + summary.urlsAudited | "52 URLs en 7 plantillas" |
| `{{flujos_criticos}}` | scope.md sección 4 | "Login, Alta, Checkout, Soporte" |
| `{{viewports}}` | summary.viewports | "mobile (375x812), tablet (768x1024), desktop (1440x900)" |
| `{{tecnologias_asistivas}}` | scope.md sección 6.3 | "NVDA 2024.4 + Chrome, VoiceOver + Safari iOS" |
| `{{herramientas}}` | constante de la skill | "Playwright, axe-core 4.10, NVDA, VoiceOver, axe DevTools" |
| `{{cobertura_auto}}` | constante | "35" |
| `{{cobertura_manual}}` | constante | "65" |

## 5. Links

| Placeholder | Origen | Ejemplo |
|---|---|---|
| `{{scope_link}}` | input externo o "Pendiente de subir" | URL del scope.md en Drive si está subido |
| `{{sheet_link}}` | URL del Sheet generado en paralelo | URL del Sheet que la skill acaba de crear |

---

## Validación pre-vuelo

Antes de aplicar el reemplazo, el script verifica que:

1. Todos los placeholders listados aquí están presentes en el Doc destino.
2. No hay placeholders en el Doc que no estén en esta lista (warning, no error).
3. Si falta algún placeholder esperado, aborta con la lista para que Tony lo añada antes de relanzar.

## Cómo añadir un placeholder nuevo

1. Añade el placeholder a la plantilla Doc (donde quieras que aparezca el contenido).
2. Documenta el placeholder en este archivo: origen, transformación, ejemplo.
3. Edita `scripts/a11y-report.mjs` función `buildPlaceholders()` para que genere el valor.
4. Relanza con un cliente de prueba.
