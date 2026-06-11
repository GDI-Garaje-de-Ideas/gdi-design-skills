---
name: A11y-paso-5
description: |
  Paso 5 de una auditoría de accesibilidad: informe agregado. Toma el roadmap priorizado del paso 4 y genera dos entregables al cliente: (1) Google Doc con formato estructurado por flujo de negocio (resumen ejecutivo, metodología, hallazgos, plan de remediación, anexos) y (2) Google Sheet de cumplimiento por criterio WCAG basado en plantilla oficial de Garaje, rellenando Component, Page, Problem, Solution, Rol, Severity, Screenshot. Triggers: "A11y paso 5", "informe agregado accesibilidad", "generar informe a11y", "entregar auditoría", "exportar roadmap a Google Doc", "rellenar plantilla cumplimiento WCAG".
---

# A11y paso 5: informe agregado

**Objetivo:** Convertir el roadmap del paso 4 en dos entregables al cliente:
1. **Google Doc**: informe agregado por flujo de negocio con resumen ejecutivo, metodología, hallazgos detallados, plan de remediación y anexos.
2. **Google Sheet**: cumplimiento por criterio WCAG, basado en la plantilla oficial de Garaje, con columnas F-L rellenas a partir de los hallazgos.

**Contexto de uso:** Después del paso 4. Es el último paso de la cadena A11y. Lo que la skill produce es lo que el cliente recibe.

**Referencia de criterios:** Usa [`A11y-shared/references/wcag-criteria.md`](../A11y-shared/references/wcag-criteria.md) como fuente de verdad para SC, cobertura y SC nuevos de 2.2 que la plantilla no incluye.

**Cómo trabajan Tony y Claude:**
1. Claude lee `roadmap.json` del paso 4 y `scope.md` del paso 1.
2. Claude lanza el script que duplica la plantilla Sheet y rellena F-L con los hallazgos. SC sin hallazgos se marcan Pass. SC nuevos de 2.2 se añaden al final del bloque correspondiente.
3. Claude lanza el script que duplica la plantilla Doc y reemplaza placeholders con contenido del roadmap.
4. Tony abre los dos documentos generados, ajusta el formato visual del Doc (Inter, highlights, espaciados) y revisa el Sheet.
5. Tony entrega los URLs al cliente.

---

# BLOQUE 1 — ENTREGABLES

## 1.1 Google Doc

- **Título**: `Auditoría accesibilidad — <cliente> — <fecha>`
- **Carpeta**: subcarpeta del cliente dentro de la carpeta de auditorías de Garaje (default ID `YOUR_DRIVE_FOLDER_ID` o la que indique `--drive-folder`).
- **Origen**: copia de la plantilla preformateada `A11y paso 5 — Plantilla informe agregado` (ID `YOUR_DOC_TEMPLATE_ID`).
- **Estructura**: portada, resumen ejecutivo, metodología, estado de conformidad WCAG, hallazgos por flujo, plan de remediación, anexos.
- **Formato**: tipografía Inter, headings jerárquicos, tablas estilo Notion, highlights en bloques destacados. El boceto sale del script; el ajuste visual final lo hace Tony en Google Docs (5-15 min).

## 1.2 Google Sheet

- **Título**: `Auditoría accesibilidad — <cliente> — <fecha> — cumplimiento WCAG`
- **Carpeta**: misma que el Doc.
- **Origen**: copia de la plantilla oficial Garaje (ID `YOUR_SHEET_TEMPLATE_ID`).
- **Columnas A-E**: prellenadas (Principles, Guideline, WCAG, Criterio de Conformidad, Requirement).
- **Columnas F-L que rellena la skill**:
  - **F Component**: del campo `where.selector` del roadmap (acortado a tag.clase principal).
  - **G Page**: del campo `where.url` del roadmap (URL relativa al dominio).
  - **H Problem**: del campo `description` del roadmap.
  - **I Solution**: del campo `recommendation` del roadmap.
  - **J Rol**: derivado del tipo de issue (heurística del bloque 4 de esta skill). Si la plantilla trae Rol preasignado y no hay hallazgos en ese SC, se respeta.
  - **K Severity**: mapeo del bucket del paso 4 (P0/P1 → Alta, P2 → Media, P3 → Baja).
  - **L Screenshot**: path local relativo desde `audits/<client>/<fecha>-<scope>/` (ej. `internal-raw/.../focus/focus-03.png`).

## 1.3 Reglas de duplicación de filas

- **Una fila por hallazgo.** Si SC 1.4.3 Contraste tiene 8 hallazgos, se duplica 8 veces tras la fila base.
- **SC sin hallazgos** se marcan con Severity = "Pass", Problem = "—", Solution = "Cumplido", Rol respetando lo preasignado.
- **SC nuevos de WCAG 2.2** que no estén en la plantilla (2.4.11 Focus Not Obscured, 2.5.7 Dragging Movements, 2.5.8 Target Size si falta, 3.2.6 Consistent Help, 3.3.7 Redundant Entry, 3.3.8/3.3.9 Accessible Authentication) se añaden al final del bloque correspondiente (Operable/Understandable) con metadatos completos.
- **SC no testeable** (no-testable, deferred del paso 4) entra con Severity = "Pendiente de validar" y Problem describiendo el motivo.

---

# BLOQUE 2 — MAPEO ROADMAP → SHEET

Para cada hallazgo del `roadmap.json`:

| Campo del Sheet | Origen en `roadmap.json` | Transformación |
|---|---|---|
| F Component | `findings[].where.selector` | Recortar a 40 chars máx, conservando tag.clase principal |
| G Page | `findings[].where.url` | URL relativa al dominio del scope; si transversal, "Global" |
| H Problem | `findings[].description` | Texto completo, max 500 chars |
| I Solution | `findings[].recommendation` | Texto completo, max 500 chars |
| J Rol | `findings[].rule` + tabla heurística (bloque 4) | Design / Dev / Design + Dev / Content |
| K Severity | `findings[].bucket` | P0→Alta, P1→Alta, P2→Media, P3→Baja, flagged→"Pendiente de validar" |
| L Screenshot | `findings[].where.screenshot` | Path relativo desde la raíz del audit |

Para los SC sin hallazgos:

| Campo | Valor |
|---|---|
| F Component | "—" |
| G Page | "—" |
| H Problem | "—" |
| I Solution | "Cumplido" |
| J Rol | Respeta lo preasignado en la plantilla; si vacío, "—" |
| K Severity | "Pass" |
| L Screenshot | "—" |

---

# BLOQUE 3 — MAPEO ROADMAP → DOC

La plantilla Doc tiene placeholders con sintaxis `{{nombre}}`. El script los reemplaza por contenido del roadmap. Lista completa en [`references/placeholders.md`](references/placeholders.md).

Categorías de placeholders:

1. **Metadatos directos**: `{{cliente}}`, `{{fecha}}`, `{{scope_id}}`, `{{wcag_version}}`, etc. → del metadata del roadmap y del scope.md.
2. **Contadores agregados**: `{{p0_count}}`, `{{p1_count}}`, `{{total_hallazgos}}` → del `summary.byBucket` del roadmap.
3. **Bloques de texto generados**: `{{top_3_criticos}}`, `{{seccion_flujos}}`, `{{fase_1..4}}`, `{{tabla_principios}}`, `{{tabla_niveles}}` → texto plano con line breaks y caracteres especiales, formateado por el script.
4. **Links**: `{{scope_link}}`, `{{sheet_link}}` → URLs del paso 1 (si está en Drive) y del Sheet generado en paralelo.

El script genera el contenido y aplica reemplazos vía Google Docs API `replaceAllText`. El formato visual fino (Inter, highlights, espaciados) lo aplica Tony manualmente sobre el Doc generado.

---

# BLOQUE 4 — HEURÍSTICA DE ROL POR TIPO DE ISSUE

Cuando la plantilla no preasigna Rol y la skill tiene que derivarlo del tipo de issue:

| Tipo de issue / Regla axe | Rol asignado |
|---|---|
| color-contrast, focus-visible, target-size, focus-appearance | Design |
| image-alt, link-name, button-name, label calidad, heading calidad | Content |
| aria-*, role-*, name-role-value, semantic HTML, keyboard, focus order | Dev |
| form errors, error suggestion, label association, autocomplete | Design + Dev |
| video-caption, audio descriptions, transcripts | Content + Design |
| consistent navigation, consistent help, multiple ways | Design |
| time-based media, animations, motion | Dev |
| performance, semantic landmarks, ARIA structure | Dev |
| Cualquier otro / unknown | Design + Dev (default seguro) |

Si Tony discrepa con el rol asignado, lo edita en el Sheet a mano. La heurística no es definitiva.

---

# BLOQUE 5 — EJECUTAR LA SKILL

Lanzar desde el directorio del proyecto del cliente:

```bash
cd <project-dir>
node "<path-a-skill>/scripts/a11y-report.mjs" \
  --roadmap=./audits/<client>/<fecha>-<scope>/roadmap.json \
  --client="<cliente>" \
  --drive-folder=YOUR_DRIVE_FOLDER_ID
```

**Flags disponibles:**
- `--roadmap=<path>` (required). Ruta al `roadmap.json` del paso 4.
- `--scope=<path>` (default `./scope.md` o del directorio del audit). Documento del paso 1.
- `--client="<nombre>"` (default lo deriva del scope o del path).
- `--drive-folder=<id>` (default `YOUR_DRIVE_FOLDER_ID`). Carpeta destino en Drive.
- `--sheet-template=<id>` (default ID de la plantilla oficial Garaje).
- `--doc-template=<id>` (default ID de la plantilla preformateada del informe).
- `--dry-run` no ejecuta APIs, solo imprime lo que haría.
- `--credentials=<path>` ruta al `credentials.json` de OAuth (default `~/.config/garaje/google-credentials.json`).
- `--token=<path>` ruta al `token.json` cacheado (default `~/.config/garaje/google-token.json`).

**Output**:
- Crea Sheet duplicado, rellena F-L, guarda en la carpeta.
- Crea Doc duplicado, reemplaza placeholders, guarda en la carpeta.
- Imprime los URLs y los IDs.
- Escribe `report-output.json` en la carpeta del audit con los URLs y metadata.

---

# BLOQUE 6 — SETUP ONE-TIME DE AUTH

La skill usa Google Drive API, Sheets API y Docs API. Auth via OAuth. Ver [`references/google-auth-setup.md`](references/google-auth-setup.md) para los pasos:

1. Crear proyecto en Google Cloud Console
2. Activar Drive, Sheets, Docs APIs
3. Crear credencial OAuth Client ID tipo Desktop
4. Descargar `credentials.json` y guardar en `~/.config/garaje/google-credentials.json`
5. Primer run: abre browser, autoriza, guarda token

Esto solo se hace una vez. Después la skill funciona sin intervención.

---

# BLOQUE 7 — GUARDARRAILES ENDURECIDOS

| Guardarrail | Versión endurecida |
|---|---|
| El Sheet duplica toda la plantilla aunque haya 0 hallazgos en un SC | Sí: la plantilla representa la lista oficial de SC, mantenerla intacta es parte del valor. Los SC sin hallazgos se marcan Pass explícito, no se borran. |
| Un hallazgo con SC no presente en la plantilla se ignora | No. Si el roadmap tiene un hallazgo con SC nuevo de 2.2 (2.4.11, 2.5.7, 3.2.6, etc.) la skill añade fila para ese SC al bloque correspondiente. Nada se pierde silenciosamente. |
| El Doc reemplaza placeholders sin verificar contexto | No. Antes de aplicar batchUpdate, la skill verifica que todos los placeholders esperados existen en el Doc. Si falta alguno, avisa y aborta con la lista. Si sobra un placeholder no reemplazado, lo deja como TODO visible. |
| El Doc se entrega tal cual sale del script | No. El boceto sale con headings y estructura pero sin tipografía Inter ni highlights aplicados. Tony hace una pasada visual antes de entregar. La skill indica esto explícitamente al terminar. |
| Si auth falla, abortar y fail | Mejor: cachear hasta dónde llegó. Si falla en el Sheet, Doc se cancela. Si falla en el Doc, Sheet ya está creado y se reporta. Tony no pierde trabajo. |
| Path local de screenshots se entrega en celda L | El path va literal. La skill no sube imágenes a Drive en MVP. Si Tony quiere screenshots embebidos, lo gestiona en paso 6 o lo añadimos como flag. |
| Severity mapping fijo | P0/P1→Alta, P2→Media, P3→Baja. Si Tony lanza con `--severity-mode=strict`, P0→Alta, P1→Media, P2→Baja (excluye P3). Flag para clientes que quieran ranking más estricto. |
| Una skill = un cliente | Sí. La skill no soporta batch multi-cliente. Cada cliente se lanza por separado. Esto evita errores de cross-contamination y permite revisión humana entre lanzamientos. |

---

# BLOQUE 8 — CÓMO EJECUTA CLAUDE ESTA SKILL

1. **Lectura de inputs.** Claude lee `roadmap.json` y `scope.md` (de paso 4 y paso 1). Si falta el roadmap, no se ejecuta.
2. **Validación pre-vuelo.** Verifica que la plantilla Sheet y la plantilla Doc están accesibles (read permission). Verifica auth OAuth con un read trivial.
3. **Preparación del Sheet.**
   - Construye lista ordenada de filas: plantilla original + SC nuevos de 2.2 al final de cada bloque.
   - Para cada SC, lista los hallazgos del roadmap que mapean a ese SC.
   - Genera el batch de updates con una fila por hallazgo + Pass para SC sin hallazgos.
4. **Preparación del Doc.**
   - Construye el diccionario de placeholders.
   - Genera secciones complejas como texto plano formateado (top 3, secciones por flujo, plan de remediación).
5. **Ejecución.**
   - Copia Sheet plantilla → renombra → batch update F-L.
   - Copia Doc plantilla → renombra → batchUpdate replaceAllText.
   - Si --dry-run, solo imprime el plan sin tocar APIs.
6. **Reporte.**
   - Imprime URLs y IDs.
   - Escribe `report-output.json` en la carpeta del audit.
   - Avisa a Tony de los ajustes manuales pendientes (formato visual del Doc).

---

# APÉNDICE — Errores comunes y soluciones

- **"Permission denied" al copiar plantilla**: la cuenta Google del OAuth no tiene acceso lectura a la plantilla. Compartirla con esa cuenta.
- **"Quota exceeded"**: Drive API limita 1000 escrituras/100s. Si hay >500 hallazgos, el script lanza en batches con throttling automático.
- **Placeholders sin reemplazar en el Doc**: aparece como `{{nombre}}` literal. Indica que la skill no tiene mapping para ese placeholder. Reportar para añadir al diccionario.
- **Sheet con filas duplicadas en orden raro**: el script ordena los hallazgos por bucket dentro del SC. Si el orden no es el esperado, abrir issue para revisar criterio.
