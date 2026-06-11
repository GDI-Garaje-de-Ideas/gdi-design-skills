# Recursos de IA del equipo de diseño

Repositorio del equipo de diseño de Garaje de Ideas con recursos reutilizables para trabajar con IA: skills de Claude Code, servidores MCP y otras herramientas y materiales de valor.

La regla es la misma para todo: lo que sirva a varias personas se empaqueta una vez aquí y el equipo lo reutiliza, en lugar de rehacerlo cada vez. Este repo es la fuente de verdad.

## Qué hay en este repo

- **Skills de Claude Code:** capacidades que enseñan a Claude a ejecutar una tarea concreta con un flujo, unos inputs y unos outputs definidos (auditar una web, preparar un brief, montar un deck, analizar reseñas).
- **Servidores MCP:** integraciones que dan a la IA acceso a herramientas o datos (por ejemplo, `el-buen-agente-mcp`).
- **Otros recursos:** prompts, plantillas, guías y utilidades que ayuden a trabajar mejor con IA.

Cada recurso vive en su propia carpeta. Las secciones siguientes detallan las skills, que son el tipo más común; para un MCP u otro recurso, sigue el README de su carpeta.

## Antes de subir: no incluyas información confidencial

Este repositorio es público. Todo lo que subas es visible para cualquiera en internet y queda en el historial. Antes de commitear, asegúrate de que NO incluyes:

- Nombres de clientes o proyectos identificables. Usa ejemplos genéricos ("Empresa Ejemplo").
- Emails, nombres o datos personales, tuyos o de compañeros.
- Credenciales: claves de API, tokens, contraseñas, archivos de credenciales.
- IDs internos de Google Drive, Docs o Sheets, o rutas internas. Pásalos por variable de entorno o configuración, nunca escritos en el código.
- Capturas o textos con datos reales de un proyecto.

Usa siempre ejemplos y placeholders. Si una skill necesita un dato real para funcionar, que lo lea de una variable de entorno o de la configuración local, no del repositorio.

### Guardarraíl automático

El repo trae un hook que revisa lo que vas a subir y bloquea el commit si detecta emails corporativos, credenciales o nombres de cliente. Actívalo una vez después de clonar:

```bash
git config core.hooksPath .githooks
cp .githooks/clients.txt.example .githooks/clients.txt   # luego edita y pon los clientes reales
```

La lista de clientes (`.githooks/clients.txt`) no se sube al repo, para no exponer esos nombres en un repositorio público. Si el hook salta con un falso positivo y estás seguro de que no es confidencial, puedes saltarlo con `git commit --no-verify` (con cuidado).

## Cómo usar una skill

1. Clona o actualiza este repo (en GitHub Desktop: `Fetch origin` o `Pull origin`).
2. Copia la carpeta de la skill que quieras a tu directorio de skills de Claude:
   `~/.claude/skills/`
3. Reinicia Claude Code. La skill queda disponible y se activa sola cuando el
   contexto encaja, o invocándola con su comando si lo tiene (ej: `/plan-dia`).

Para actualizar una skill a su última versión, haz `Pull` y vuelve a copiar la carpeta.

## Anatomía de una skill

Cada skill es una carpeta. El único archivo obligatorio es `SKILL.md`:
nombre-de-la-skill/
├── SKILL.md # obligatorio: instrucciones + metadatos
├── scripts/ # opcional: scripts de apoyo (Python, shell)
├── templates/ # opcional: plantillas que usa la skill
└── otros.md # opcional: documentos de apoyo que SKILL.md referencia

El `SKILL.md` empieza siempre con un bloque de frontmatter entre `---`:
```markdown
---
name: nombre-de-la-skill
description: "Qué hace, cuándo usarla y con qué triggers. Una o dos frases."
command: /nombre-de-la-skill   # opcional, solo si se invoca como comando
---

Título de la skill:
Aquí van las instrucciones para Claude: contexto, pasos, inputs y outputs.
La descripción es lo más importante. Claude decide si activar una skill leyendo su description. Si está vaga, la skill no se dispara cuando debería. Una buena descripción incluye:
Qué hace la skill, en concreto.
Cuándo usarla.
Los triggers: frases que el usuario diría y que deberían activarla.

Ejemplo de la skill competitive-research:
"Analiza competidores de Garaje de Ideas: fichas individuales, comparativa de
servicios y presencia sectorial. Triggers: análisis competitivo, competitive
research, comparar con competidores, benchmark agencias."

## Cómo contribuir

En los tres casos el flujo de git es el mismo: haz `Pull origin` para partir de la última versión, crea tu carpeta, y al terminar haz `Commit` y `Push origin`. Lo que cambia es qué metes dentro. Recuerda activar el guardarraíl la primera vez (ver "Antes de subir") y no incluir datos confidenciales.

### Una skill

1. Crea una carpeta con el nombre de la skill (ver convenciones).
2. Dentro, un `SKILL.md` con su frontmatter (ver "Anatomía de una skill") y los archivos de apoyo que necesite (`scripts/`, `templates/`).
3. Commit y push. Para usarla, cópiala a `~/.claude/skills/`.

### Un MCP

1. Crea una carpeta con el nombre del servidor MCP.
2. Incluye el código del servidor y un `README.md` propio que explique qué hace, cómo se instala y cómo se conecta a Claude (comando de arranque y variables de entorno necesarias).
3. No subas credenciales ni tokens: que se lean de variables de entorno, y documenta cuáles hacen falta.
4. Commit y push.

### Otros recursos

1. Crea una carpeta con un nombre descriptivo (por ejemplo, `prompts-research` o `plantillas-brief`).
2. Añade el recurso (prompt, plantilla, guía o utilidad) y un `README.md` corto que explique qué es y cómo se usa.
3. Commit y push.

## Convenciones
Nombre de carpeta: en minúsculas, palabras separadas por guion
(plan-dia, audit-web, competitive-research). El nombre de la carpeta y el campo name del frontmatter deben coincidir.
No subas datos sensibles: nada de claves de API, datos de clientes, información personal ni rutas privadas dentro de las skills.
Una skill, una tarea: si una skill hace demasiadas cosas, pártela.
Documenta los inputs: deja claro en el SKILL.md qué necesita la skill para funcionar (archivos, accesos, contexto previo).

## Estructura del repositorio
gdi-design-skills/
├── README.md
├── nombre-skill/           # una skill (carpeta con SKILL.md)
│   └── SKILL.md
├── nombre-mcp/             # un servidor MCP (con su propio README)
│   └── ...
└── otros-recursos/         # prompts, plantillas, guías, utilidades

##Dudas
Para preguntas sobre cómo crear o mejorar una skill, contacta con el equipo de
diseño de Garaje de Ideas.
