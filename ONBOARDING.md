# Acceso al repositorio Design skills

Guía para dar y obtener acceso de lectura (pull) al repositorio de skills del
equipo de diseño de Garaje de Ideas.

El repositorio es privado. Nadie lo ve si no se le da acceso de forma explícita.
El acceso de lectura se gestiona a través de un equipo (team) de la organización
GDI-Garaje-de-Ideas, no persona a persona. Así, dar de alta o de baja a alguien
es añadirlo o quitarlo del equipo, no tocar el repo cada vez.

Hay dos roles en esta guía:
- **Administrador:** monta el equipo y da de alta a la gente. Lo hace una persona
  (o unas pocas) con permisos de owner en la organización.
- **Miembro del equipo:** quien solo necesita leer y descargar las skills.

---

## Parte 1: para el administrador (configuración inicial, una sola vez)

### Paso 1: crear el equipo de lectura

1. Entra en la organización: `https://github.com/orgs/GDI-Garaje-de-Ideas/teams`
2. Pulsa **New team**.
3. Nombre del equipo: `Diseño` (o el que prefieras).
4. Crea el equipo.

Por qué: el equipo es el contenedor de personas al que luego das acceso. Gestionas
el grupo una vez y la gente entra y sale de ahí.

### Paso 2: dar al equipo acceso de lectura al repositorio

1. Entra en el repositorio `Design-skills`.
2. Ve a **Settings > Collaborators and teams**.
3. En la sección de equipos, pulsa **Add teams**.
4. Busca y selecciona el equipo `Diseño`.
5. En el rol, elige **Read**.
6. Confirma.

Por qué Read: permite clonar, descargar y hacer pull, pero no subir cambios ni
tocar la configuración. Es justo lo que necesita quien solo consume skills.

---

## Parte 2: para el administrador (dar de alta a cada persona)

Cada persona que quieras añadir necesita, antes que nada, una cuenta de GitHub.
Pídele su nombre de usuario de GitHub (o el email con el que se registró).

### Paso 1: invitarla a la organización

1. Entra en `https://github.com/orgs/GDI-Garaje-de-Ideas/people`
2. Pulsa **Invite member**.
3. Escribe su usuario o email y envía la invitación.

### Paso 2: añadirla al equipo de lectura

1. Entra en `https://github.com/orgs/GDI-Garaje-de-Ideas/teams`
2. Abre el equipo `Diseño`.
3. Pulsa **Add a member**, búscala y añádela.

A partir de aquí, esa persona hereda el acceso de lectura del equipo. Para darle
de baja, basta con quitarla del equipo.

---

## Parte 3: para el miembro del equipo (obtener acceso y usar las skills)

### Paso 1: tener cuenta de GitHub

Si no tienes, créala gratis en `https://github.com` con tu correo de Garaje.
Pasa tu nombre de usuario a quien gestione el repositorio.

### Paso 2: aceptar la invitación

Te llegará una invitación a la organización GDI-Garaje-de-Ideas por email y dentro
de GitHub. Acéptala. Hasta que no la aceptas, no tienes acceso.

### Paso 3: instalar GitHub Desktop

1. Descarga GitHub Desktop desde `https://desktop.github.com` e instálalo.
2. Ábrelo e inicia sesión con tu cuenta de GitHub.

Por qué esta app: te deja descargar y actualizar el repositorio con botones, sin
usar la terminal.

### Paso 4: clonar el repositorio

1. En GitHub Desktop: **File > Clone repository**.
2. En la lista aparecerá `GDI-Garaje-de-Ideas/Design-skills`. Selecciónalo.
3. Elige dónde guardarlo en tu Mac y pulsa **Clone**.

Clonar es bajar una copia del repositorio a tu ordenador.

### Paso 5: usar una skill en Claude

1. Abre en el Finder la carpeta que se acaba de clonar.
2. Copia la carpeta de la skill que quieras a tu directorio de skills de Claude:
   `~/.claude/skills/`
3. Reinicia Claude Code. La skill queda disponible.

### Paso 6: mantenerte al día

Antes de usar las skills, abre GitHub Desktop y pulsa **Fetch origin** y, si hay
novedades, **Pull origin**. Eso baja las skills nuevas o actualizadas que el
equipo haya subido. Luego vuelve a copiar a `~/.claude/skills/` la que necesites.

Por qué: el repositorio cambia cuando otros suben skills. El pull es lo que trae
esos cambios a tu copia.

---

## Glosario rápido

- **Repositorio (repo):** la carpeta del proyecto que vive en GitHub.
- **Organización:** la cuenta de Garaje de Ideas en GitHub que agrupa repos y personas.
- **Team (equipo):** un grupo de personas dentro de la organización al que se le
  dan permisos de golpe.
- **Clonar:** descargar una copia del repositorio a tu ordenador.
- **Pull / Fetch:** traer a tu copia los cambios que otros han subido.
- **Read (lectura):** permiso para ver, clonar y descargar, pero no para subir.

---

## Dudas

Para problemas de acceso, contacta con quien administre el repositorio en el
equipo de diseño de Garaje de Ideas.
