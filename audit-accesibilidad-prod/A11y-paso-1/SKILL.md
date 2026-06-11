---
name: A11y-paso-1
description: |
  Paso 1 de una auditoría de accesibilidad: definir alcance y assets. Acota qué páginas o flujos entran, contra qué nivel de WCAG se mide, qué viewports y tecnología asistiva se prueban, y qué activos digitales del cliente se cubren. Genera un documento de alcance estable y comparable entre clientes. Triggers: "A11y paso 1", "definir alcance accesibilidad", "alcance auditoría accesibilidad", "scope WCAG", "dimensionar auditoría accesibilidad", "preparar audit a11y", "qué páginas auditamos".
---

# A11y paso 1: definir alcance y assets

**Objetivo:** Cerrar un documento de alcance sólido, defendible y comparable entre clientes antes de empezar la auditoría. Lo que no se acota aquí explota en la fase de auditoría como sobrecoste, retrasos o conclusiones débiles.

**Contexto de uso:** Primer paso de la cadena A11y. Se ejecuta antes de `A11y-paso-2` (automático), `A11y-paso-3` (manual), `A11y-paso-4` (priorización) y `A11y-paso-5` (informe). También consumible por `audit-web` cuando se quiere encajar la auditoría a11y en un análisis cross-disciplina. No sustituye a la auditoría: define qué se va a auditar y bajo qué criterios. La salida de esta skill alimenta directamente la propuesta comercial y la planificación del equipo.

**Referencia de criterios:** La fuente de verdad sobre qué SC cubre cada paso (2 automático, 3 manual) está en [`A11y-shared/references/wcag-criteria.md`](../A11y-shared/references/wcag-criteria.md). El paso 1 fija qué versión y nivel WCAG aplica al cliente; los pasos 2 y 3 consumen el archivo compartido para saber qué evaluar.

**Cómo trabajan Tony y Claude en este paso:**
1. Tony proporciona la información del bloque 1 (inputs obligatorios). Claude pregunta por lo que falte de una en una, no en bloque.
2. Claude propone qué fuentes externas consultar del bloque 2 según el caso y, si Tony aprueba, las ejecuta o le pide los datos.
3. Claude redacta la propuesta de alcance siguiendo la plantilla fija del bloque 3.
4. Tony revisa, ajusta criterios y aprueba.
5. Claude guarda el documento final en el formato y ruta que indique Tony (Notion, Drive, local).

---

# BLOQUE 1 — INPUTS OBLIGATORIOS DEL CLIENTE

Antes de proponer alcance, Claude necesita estos datos. Si falta más de uno, Claude no inventa: pregunta. Las preguntas se hacen de una en una, priorizando las que más cambian el resultado.

## 1.1 Cliente y contexto regulatorio

- [ ] Nombre del cliente, sector y país principal de operación
- [ ] Tamaño (empresa pública, privada cotizada, facturación anual si aplica EAA)
- [ ] Motivo de la auditoría: cumplimiento legal, reclamación recibida, due diligence, voluntaria, pre-contratación
- [ ] Normativa objetivo: ver árbol de decisión en sección 1.5

## 1.5 Árbol de decisión: qué WCAG aplica

La primera regla que matchea manda. Si hay varias, se queda la más estricta. WCAG 2.2 AA por defecto cuando no hay obligación explícita.

| Caso | Mínimo | Legislación | Excepciones | Frase de justificación |
|---|---|---|---|---|
| Sector público español | WCAG 2.1 AA | RD 1112/2018 (transpone EU 2016/2102) | Intranets pre-23/09/2019, ofimática pre-2018 si no es procedimental | "Como organismo público, RD 1112/2018 te obliga a EN 301 549, equivalente a WCAG 2.1 AA." |
| Sector público UE no español | WCAG 2.1 AA | Directive EU 2016/2102 | Idem | "La Directiva 2016/2102 fija WCAG 2.1 AA para sector público de cualquier país miembro." |
| Sector privado UE B2C en ámbito EAA (banca, ecommerce, transporte, telco, ebooks, audiovisual, ATM, ticketing, 112) | WCAG 2.1 AA | EAA Directive EU 2019/882 + Ley 11/2023, en vigor desde 28/06/2025 | Microempresas <10 empleados y <2M€ (solo servicios). Audiovisual pregrabado pre-28/06/2025. Carga desproporcionada documentada | "Desde el 28/06/2025, EAA te obliga a WCAG 2.1 AA en los servicios B2C en alcance." |
| Banca o seguros UE B2C | WCAG 2.1 AA + sectorial | EAA + PSD2 instrumentos de pago accesibles | B2B puro queda fuera | "Banca al consumidor cae bajo EAA. Recomendamos 2.2 AA por sensibilidad regulatoria." |
| Salud pública UE | WCAG 2.1 AA | RD 1112/2018 o EU 2016/2102 | Idem sector público | "Sanidad pública obligada por sector público a WCAG 2.1 AA." |
| Salud privada UE con cita o servicio B2C online | WCAG 2.1 AA | EAA si encaja como ecommerce o servicio electrónico al consumidor | Servicio médico presencial fuera de EAA | "Tu portal online entra en EAA; los servicios presenciales quedan fuera." |
| Educación pública | WCAG 2.1 AA | RD 1112/2018 | Pre-2018 si no es procedimentalmente necesario | "Centro educativo público obligado por RD 1112/2018." |
| Educación privada UE | 2.1 AA recomendado | EAA solo si vende online | No obligado si no vende online | "No estás obligado, pero recomendamos 2.1 AA por riesgo reputacional y servicio." |
| Sector público EEUU o con fondos federales | WCAG 2.0 AA | Section 508 Refresh (2017) | Legacy con plan progresivo | "Section 508 exige WCAG 2.0 AA. Si quieres armonizar con UE, sube a 2.1 AA para no auditar dos veces." |
| Sector privado EEUU B2C | WCAG 2.1 AA de facto | ADA Title III (jurisprudencia: Domino's, Winn-Dixie) | Sin versión oficial fijada | "ADA no fija versión, pero los litigios usan WCAG 2.1 AA. Recomendamos 2.2 AA por margen." |
| Microempresa UE B2C solo servicios | No obligada | Exención EAA Art. 4.5 | Productos sí están obligados aunque seas micro | "Como microempresa por debajo del umbral, EAA te exime de servicios. Productos sí." |
| Sin obligación explícita | WCAG 2.2 AA recomendado | Buena práctica, riesgo futuro | Ninguna | "No estás obligado hoy, pero 2.2 AA es el estándar que tribunales y mercado aplicarán en 3 años." |

**Recomendación operativa por defecto: WCAG 2.2 AA.** Versión vigente del W3C desde octubre 2023, coste delta sobre 2.1 bajo (9 criterios nuevos), futuro-proofea contra cambios normativos.

## 1.2 Activos digitales del cliente

- [ ] URLs (web pública, intranet, extranet, ecommerce, configurador, área privada)
- [ ] Apps nativas (iOS, Android) con enlaces a stores
- [ ] Documentos descargables relevantes (PDFs, contratos, facturas)
- [ ] Design system o librería de componentes si existe
- [ ] Auditorías previas o declaración de accesibilidad publicada

## 1.3 Audiencia y uso

- [ ] Perfiles de usuario principales (B2C, B2B, empleado interno, mayores, perfiles con discapacidad identificados)
- [ ] Volumen de tráfico y páginas más visitadas si hay analítica disponible
- [ ] Flujos críticos de negocio (compra, alta, login, soporte, gestión)
- [ ] Idiomas soportados

## 1.4 Restricciones del encargo

- [ ] Audiencia del informe (técnica, ejecutiva, legal)
- [ ] Acceso a entornos (producción, staging, credenciales de prueba)

---

# BLOQUE 2 — FUENTES EXTERNAS

Claude propone qué fuentes consultar antes de cerrar el alcance. Sin esto, la propuesta es genérica.

## 2.1 Imprescindibles

| Herramienta | Para qué la usa Claude | Decisión que mejora | Coste |
|---|---|---|---|
| Screaming Frog SEO Spider | Crawl real del sitio: número de URLs, plantillas, idiomas, profundidad | Dimensionar antes de cerrar muestra y detectar familias de páginas | Free hasta 500 URLs |
| Lighthouse y axe DevTools | Pre escaneo automático en URLs candidatas | Confirmar criticidad relativa de páginas antes de cerrar muestra | Free |
| Observatorio de Accesibilidad Web (OAW) y EU Web Accessibility Monitoring | Datos sectoriales de cumplimiento en EU y sector público español | Benchmark para justificar nivel objetivo y comunicar riesgo | Free |
| WebAIM Million | Estado de accesibilidad de las top 1M webs por sector | Contextualizar el riesgo del cliente frente al sector | Free |

## 2.2 Opcionales

| Herramienta | Para qué la usa Claude | Decisión que mejora | Coste |
|---|---|---|---|
| StatCounter Global Stats | Cuota real de navegadores, OS y resoluciones por país | Acotar matriz de configuraciones sin sobredimensionar | Free |
| Google Analytics del cliente | Páginas, dispositivos y flujos reales | Sustituye estimaciones de SimilarWeb con datos exactos | Free con acceso del cliente |
| Google Search Console del cliente | Páginas indexadas y queries relevantes | Detectar páginas críticas SEO que deben estar en alcance | Free con acceso del cliente |
| data.ai (App Annie) o Sensor Tower | Si hay app nativa: descargas, ratings, reseñas | Decidir si la app entra en alcance y con qué peso | data.ai free limitado. |
| Skill `resenas-stores` | Reseñas en stores clasificadas, detectando quejas de accesibilidad | Justificar funcionalidades críticas con voz del usuario | Free (interno) |
| WAVE API | Escaneo automático masivo de múltiples URLs | Priorizar muestra con datos en sitios de cientos de páginas | Free con límite. |
| Pa11y o axe-core en CI | Histórico del cliente si ya lo tiene integrado | Madurez interna del cliente y profundidad de auditoría | Free (open source) |
| UsableNet ADA Title III tracker y casos EAA | Jurisprudencia ADA reciente y casos EAA por sector | Calibrar riesgo legal y argumentar urgencia | Resumen free, reports bajo demanda |
| CERMI, ONCE, Fundación ONCE | Guías y estudios sectoriales en España | Aportar contexto local y citar fuentes reconocidas | Free |

## 2.3 Recomendación de Claude por defecto

Para el MVP del alcance, exigir solo las imprescindibles. Con SimilarWeb free, Wappalyzer, Screaming Frog free hasta 500 URLs, Lighthouse y OAW se cubre el 80% de las decisiones sin coste adicional. El salto a versiones Pro solo se justifica si Garaje hace más de 6 auditorías al año o si el cliente paga el dimensionamiento aparte.

---

# BLOQUE 3 — PLANTILLA DE SALIDA

Toda propuesta de alcance generada por esta skill sigue exactamente este esqueleto. Así dos clientes son comparables en una hoja con las mismas filas.

## 1. Ficha de auditoría

- Cliente, sector, país
- Fecha de propuesta de alcance, versión, autor
- Motivo de la auditoría
- Normativa de referencia

## 2. Marco normativo aplicable

- Versión y nivel de WCAG objetivo
- EAA, EN 301 549, RD 1112/2018, ADA, Section 508 si aplica
- Riesgo de no conformidad: legal, reputacional, contractual
- Fuente de la obligación (ley, contrato, política interna)

## 3. Inventario de activos

| Tipo | URL o ruta | Tecnología detectada | Idiomas | Criticidad |
|---|---|---|---|---|

## 4. Páginas y flujos en alcance

Lista numerada. Cada entrada con:
- URL o nombre del flujo
- Tipo (home, plantilla de producto, formulario, checkout, etc.)
- Justificación de inclusión (tráfico, criticidad de negocio, riesgo legal, representatividad)

## 5. Fuera de alcance

- Qué no se audita
- Razón (entorno en desarrollo, microsite obsoleto, contenido de terceros embebido, etc.)
- Riesgo asociado a esa exclusión

## 6. Matriz de configuraciones de prueba

- Viewports: anchos concretos para mobile, tablet, desktop
- Navegadores y OS de referencia
- Tecnología asistiva: NVDA, JAWS, VoiceOver, TalkBack, Dragon
- Modos: zoom 200% y 400%, alto contraste, modo oscuro, reduce motion

## 7. Estrategia de muestreo

- Número de páginas únicas a auditar
- Instancias por plantilla
- Tratamiento de PDFs y documentos descargables
- Criterio para apps nativas si aplica

## 8. Criterios de severidad y priorización

| Nivel | Criterio | Ejemplo |
|---|---|---|
| Crítico | Bloquea acceso a flujo principal o incumple WCAG A | Formulario de login sin label asociado |
| Alto | Degrada experiencia de usuarios con TA, incumple AA | Contraste 3.5:1 en CTA principal |
| Medio | Afecta a usabilidad sin bloquear, incumple AA en zona secundaria | Foco visible pobre en footer |
| Bajo | Buenas prácticas o WCAG AAA | Salto a contenido principal ausente |

## 9. Entregables

- Informe ejecutivo
- Informe técnico con tabla de issues
- Declaración de accesibilidad si aplica
- Plan de remediación priorizado
- Sesión de devolución de hallazgos

## 10. Esfuerzo estimado y equipo

| Perfil | Días | Tarea |
|---|---|---|

## 11. Supuestos y riesgos

- Supuestos que sostienen el alcance
- Riesgos que lo harían cambiar
- Condiciones para reabrir alcance (cambio de URLs, nuevo flujo, normativa adicional)

---

# CÓMO EJECUTA CLAUDE ESTA SKILL

1. **Check de inputs.** Claude muestra una lista de los 4 sub-bloques del bloque 1 marcando lo que ya sabe del contexto y lo que falta. Pregunta lo que falta empezando por lo que más mueve el resultado: motivo de la auditoría, normativa objetivo, activos digitales.
2. **Propuesta de fuentes externas.** Claude propone qué fuentes consultar según el caso (siempre las imprescindibles, las opcionales solo cuando aporten). Tony aprueba o descarta.
3. **Recopilación.** Claude ejecuta lo que puede (Lighthouse, crawl con Screaming Frog si Tony lo tiene instalado, búsquedas en OAW, WebAIM Million) y pide a Tony lo que requiere acceso del cliente (Analytics, Search Console).
4. **Redacción del alcance.** Claude rellena la plantilla del bloque 3 sin saltarse secciones. Si una sección no aplica, escribe "No aplica" y justifica.
5. **Revisión iterativa.** Tony revisa por bloques en este orden: marco normativo, páginas en alcance, matriz de configuraciones, esfuerzo. Claude ajusta.
6. **Cierre y guardado.** Claude pregunta dónde guardar (Notion, Drive, local) y en qué formato. Si va a Drive, recordar que Tony tiene una carpeta fija de auditorías.
7. **Handover.** Claude indica explícitamente: "Listo para `A11y-paso-2` con este alcance" (o "para `audit-web` si se va a encajar en análisis cross-disciplina").

---

# APÉNDICE — Señales de complejidad oculta en el alcance

Si Claude detecta 3 o más de estas señales, escalar la estimación de esfuerzo entre un 25% y un 40% y avisar a Tony.

1. **Sitio con más de 5 idiomas activos.** Multiplica esfuerzo en revisión de contenido y atributos lang.
2. **Cliente sin auditoría previa pero con producto en producción más de 5 años.** Deuda acumulada alta.
3. **Documentos descargables como parte central del servicio (banca, seguros, administración).** PDFs accesibles consumen tiempo desproporcionado.
4. **Componentes de terceros embebidos críticos para el flujo (chat, pago, vídeo, mapa).** Accesibilidad fuera de control del cliente.
5. **"Tenemos design system" sin enlace ni evidencia de adopción.** Probablemente no existe o nadie lo usa.
6. **Multi-marca o multi-país bajo el mismo dominio.** Variabilidad de plantillas alta.
7. **App nativa además de web sin auditoría previa de la app.** Disciplina distinta, herramientas distintas, esfuerzo subestimado.
8. **Cliente que cita WCAG sin distinguir nivel ni versión.** No saben contra qué se miden.
9. **"Queremos cumplir EAA" sin haber identificado qué productos del catálogo entran en EAA.** Conversación de scope legal pendiente.
10. **Sin acceso a usuarios reales con discapacidad para validación.** Limita profundidad de los hallazgos cualitativos.
