# Google APIs auth — setup one-time

La skill A11y-paso-5 usa Google Drive API, Sheets API y Docs API. Necesita credenciales OAuth la primera vez. Después funciona sin intervención.

## Paso 1. Crear proyecto en Google Cloud Console

1. Ir a https://console.cloud.google.com/
2. Crear proyecto: "Garaje A11y Skills" (o usar uno existente).
3. Anotar el Project ID.

## Paso 2. Activar las APIs necesarias

En el menú "APIs & Services" → "Library", activar:

- Google Drive API
- Google Sheets API
- Google Docs API

## Paso 3. Configurar OAuth consent screen

1. "APIs & Services" → "OAuth consent screen"
2. User type: **Internal** (si tienes Workspace) o **External** (si no).
3. App name: "Garaje A11y Skills"
4. Support email: tu email Garaje.
5. Scopes: añadir
   - `.../auth/drive` (acceso completo a Drive del usuario; `drive.file` no basta porque la app necesita leer plantillas que la propia app no creó)
   - `.../auth/spreadsheets`
   - `.../auth/documents`
6. Test users: añadir tu email Garaje.

## Paso 4. Crear credenciales OAuth Client ID

1. "APIs & Services" → "Credentials" → "Create credentials" → "OAuth client ID".
2. Application type: **Desktop app**.
3. Name: "Garaje A11y CLI".
4. Descargar el `credentials.json`.
5. Mover a `~/.config/garaje/google-credentials.json`:

```bash
mkdir -p ~/.config/garaje
mv ~/Downloads/client_secret_*.json ~/.config/garaje/google-credentials.json
chmod 600 ~/.config/garaje/google-credentials.json
```

## Paso 5. Primer run (genera token)

La primera vez que se ejecuta `a11y-report.mjs`:

1. Detecta que no hay `~/.config/garaje/google-token.json`.
2. Abre el browser con la URL de autorización OAuth.
3. Autoriza con tu cuenta Garaje.
4. Copia el código que devuelve la página.
5. Lo pega en la terminal cuando el script lo pida.
6. El script guarda el token en `~/.config/garaje/google-token.json`.

A partir de aquí, los siguientes runs usan el token cacheado.

## Renovación del token

El token tiene refresh automático. Si expira:

```bash
rm ~/.config/garaje/google-token.json
# Relanzar el script, vuelve a hacer el flow OAuth interactivo
```

## Dependencias npm

El script necesita `googleapis` instalado en el proyecto del cliente:

```bash
cd <project-dir>
npm i -D googleapis open
```

`open` se usa para abrir el browser durante el flow OAuth.

## Verificación de auth

Antes de lanzar la skill por primera vez en un cliente, verificar acceso con un comando trivial:

```bash
node "<path-a-skill>/scripts/a11y-report.mjs" --check-auth
```

Imprime el email autenticado y los scopes concedidos. Si falla, revisar credenciales y token.

## Permisos sobre las plantillas

La cuenta autenticada necesita permiso de lectura sobre:
- Plantilla Sheet: ID `YOUR_SHEET_TEMPLATE_ID`
- Plantilla Doc: ID `YOUR_DOC_TEMPLATE_ID`

Si no tiene acceso, pedir al responsable del Sheet que lo comparta como Viewer.

Permiso de escritura sobre:
- Carpeta destino de auditorías: ID `YOUR_DRIVE_FOLDER_ID`

## Seguridad

- `credentials.json` y `token.json` viven en `~/.config/garaje/`, NUNCA en el repo del cliente.
- `.gitignore` del repo Garaje incluye estas rutas para evitar pushes accidentales.
- El token tiene acceso completo a Drive, Sheets, Docs del usuario. Revocar desde Google Account Security si el portátil se compromete.
