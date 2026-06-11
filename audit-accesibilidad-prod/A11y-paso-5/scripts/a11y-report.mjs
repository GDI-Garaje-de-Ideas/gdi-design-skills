#!/usr/bin/env node
/**
 * A11y paso 5 — informe agregado.
 *
 * Genera:
 *   1. Google Sheet de cumplimiento por SC WCAG (duplica plantilla oficial Garaje + rellena F-L)
 *   2. Google Doc de informe agregado (duplica plantilla preformateada + reemplaza placeholders)
 *
 * Uso:
 *   cd <project-dir>
 *   node "<path-a-skill>/scripts/a11y-report.mjs" \
 *     --roadmap=./audits/<client>/<fecha>-<scope>/roadmap.json \
 *     --client="<cliente>"
 *
 * Requisitos:
 *   npm i -D googleapis open
 *   Auth setup: ver references/google-auth-setup.md
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import readline from 'node:readline';

// Resolver desde el CWD del proyecto cliente (igual que paso 2)
const requireFromCwd = createRequire(`${process.cwd()}/_`);
const { google } = requireFromCwd('googleapis');

// ---------------------------------------------------------------------------
// 1. Configuración y CLI
// ---------------------------------------------------------------------------

const DEFAULTS = {
  driveFolder: process.env.GARAJE_DRIVE_FOLDER || 'YOUR_DRIVE_FOLDER_ID',
  sheetTemplate: process.env.GARAJE_SHEET_TEMPLATE || 'YOUR_SHEET_TEMPLATE_ID',
  docTemplate: process.env.GARAJE_DOC_TEMPLATE || 'YOUR_DOC_TEMPLATE_ID',
  credentials: join(homedir(), '.config/garaje/google-credentials.json'),
  token: join(homedir(), '.config/garaje/google-token.json'),
};

const { values: args } = parseArgs({
  options: {
    roadmap: { type: 'string' },
    scope: { type: 'string' },
    client: { type: 'string' },
    'drive-folder': { type: 'string', default: DEFAULTS.driveFolder },
    'sheet-template': { type: 'string', default: DEFAULTS.sheetTemplate },
    'doc-template': { type: 'string', default: DEFAULTS.docTemplate },
    credentials: { type: 'string', default: DEFAULTS.credentials },
    token: { type: 'string', default: DEFAULTS.token },
    'dry-run': { type: 'boolean', default: false },
    'check-auth': { type: 'boolean', default: false },
    'severity-mode': { type: 'string', default: 'default' }, // default | strict
    help: { type: 'boolean', default: false },
  },
});

const log = (...m) => console.log(`[${new Date().toISOString()}]`, ...m);

if (args.help) {
  console.log(`A11y paso 5 — informe agregado
Ver SKILL.md bloque 5 para la lista completa de flags.`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// 2. Auth OAuth
// ---------------------------------------------------------------------------

const SCOPES = [
  // 'drive' completo en lugar de 'drive.file' porque necesitamos leer plantillas
  // creadas por otros usuarios (la plantilla oficial Garaje es propiedad de Ignacio).
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/documents',
];

async function authorize() {
  if (!existsSync(args.credentials)) {
    throw new Error(`No se encuentra ${args.credentials}. Ver references/google-auth-setup.md`);
  }
  const creds = JSON.parse(await readFile(args.credentials, 'utf8'));
  const conf = creds.installed || creds.web;

  // Loopback flow (OAuth Desktop moderno; OOB está deprecado desde 2022)
  const port = 53682;
  const redirectUri = `http://localhost:${port}/callback`;
  const oAuth2Client = new google.auth.OAuth2(conf.client_id, conf.client_secret, redirectUri);

  if (existsSync(args.token)) {
    const token = JSON.parse(await readFile(args.token, 'utf8'));
    oAuth2Client.setCredentials(token);
    return oAuth2Client;
  }

  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
  });

  log('Abriendo browser para autorizar…');
  log('Si no se abre, copia esta URL:');
  log(authUrl);

  // Servidor local que captura el code del callback
  const code = await new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      try {
        const url = new URL(req.url, `http://localhost:${port}`);
        if (url.pathname !== '/callback') {
          res.writeHead(404); res.end(); return;
        }
        const errParam = url.searchParams.get('error');
        const codeParam = url.searchParams.get('code');
        if (errParam) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`<h1>Autorización rechazada</h1><p>${errParam}</p>`);
          server.close();
          reject(new Error(`OAuth error: ${errParam}`));
          return;
        }
        if (!codeParam) {
          res.writeHead(400); res.end('Falta code'); return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>Listo</h1><p>Ya puedes cerrar esta pestaña y volver a la terminal.</p>');
        server.close();
        resolve(codeParam);
      } catch (e) {
        res.writeHead(500); res.end(); server.close(); reject(e);
      }
    });
    server.listen(port, '127.0.0.1', async () => {
      try {
        const open = (await import('open')).default;
        await open(authUrl);
      } catch {}
    });
    server.on('error', reject);
  });

  const { tokens } = await oAuth2Client.getToken(code);
  oAuth2Client.setCredentials(tokens);
  await mkdir(dirname(args.token), { recursive: true });
  await writeFile(args.token, JSON.stringify(tokens, null, 2));
  log(`Token guardado en ${args.token}`);
  return oAuth2Client;
}

async function checkAuth(auth) {
  const drive = google.drive({ version: 'v3', auth });
  const about = await drive.about.get({ fields: 'user(emailAddress,displayName)' });
  log(`Auth OK: ${about.data.user.emailAddress}`);
  return about.data.user;
}

// ---------------------------------------------------------------------------
// 3. Inputs
// ---------------------------------------------------------------------------

async function loadInputs() {
  if (!args.roadmap) throw new Error('--roadmap=<path> es obligatorio');
  const roadmap = JSON.parse(await readFile(args.roadmap, 'utf8'));

  let scopeText = '';
  const scopePath = args.scope || join(dirname(args.roadmap), 'scope.md');
  if (existsSync(scopePath)) {
    scopeText = await readFile(scopePath, 'utf8');
  }

  const client = args.client || roadmap.metadata?.client || 'cliente';
  const today = new Date().toISOString().slice(0, 10);
  return { roadmap, scopeText, client, today };
}

// ---------------------------------------------------------------------------
// 4. Mapeo: helpers comunes
// ---------------------------------------------------------------------------

function severityFromBucket(bucket, mode) {
  if (mode === 'strict') {
    if (bucket === 'P0') return 'Alta';
    if (bucket === 'P1') return 'Media';
    if (bucket === 'P2') return 'Baja';
    return null; // P3 excluido en strict
  }
  if (bucket === 'P0' || bucket === 'P1') return 'Alta';
  if (bucket === 'P2') return 'Media';
  return 'Baja';
}

const ROLE_HEURISTIC = [
  { match: /color-contrast|focus-visible|target-size|focus-appearance/, role: 'Design' },
  { match: /image-alt|link-name|button-name|alt|heading-content|label-content/, role: 'Content' },
  { match: /aria-|role-|name-role-value|semantic|keyboard|focus-order|tabindex/, role: 'Dev' },
  { match: /form|error|autocomplete|label/, role: 'Design + Dev' },
  { match: /video-caption|audio-description|transcript/, role: 'Content + Design' },
  { match: /consistent|multiple-ways/, role: 'Design' },
  { match: /time-based|animation|motion/, role: 'Dev' },
];

function roleFromRule(rule) {
  if (!rule) return 'Design + Dev';
  for (const r of ROLE_HEURISTIC) if (r.match.test(rule)) return r.role;
  return 'Design + Dev';
}

function extractScCode(wcag, rule) {
  // Formato esperado canónico: {version:"2.2", criterion:"1.4.3", ...}
  if (wcag?.criterion) return wcag.criterion;
  // Compat: roadmap del paso 4 emite string tipo "wcag2a,wcag244,wcag412"
  // Tomar el primer tag con código numérico de 3+ dígitos como SC primario.
  if (typeof wcag === 'string') {
    const tags = wcag.split(',').map((t) => t.trim());
    for (const t of tags) {
      const m = t.match(/^wcag(\d)(\d)(\d+)$/);
      if (m) return `${m[1]}.${m[2]}.${m[3]}`;
    }
  }
  // Fallback: mapeo regla → SC primario para hallazgos manuales sin wcag estructurado.
  const ruleToSc = {
    'manual-redirect-307': '3.2.5',
    'manual-fake-404': '3.3.1',
    'manual-map-keyboard': '2.1.1',
    'manual-chatbot': '1.4.3',
    'manual-pdf-deferred': null,
  };
  if (rule && rule in ruleToSc) return ruleToSc[rule];
  return null;
}

// ---------------------------------------------------------------------------
// 5. SC nuevos de 2.2 a añadir
// ---------------------------------------------------------------------------

const NEW_22_SCS = [
  { principle: 'Operable',       guideline: '2.4 Navegable',                 wcag: 'WCAG 2.4.11', level: 'AA',  requirement: 'Foco no oculto (mínimo)',         insertAfter: 'WCAG 2.4.7' },
  { principle: 'Operable',       guideline: '2.5 Entrada con puntero y gestos', wcag: 'WCAG 2.5.7', level: 'AA', requirement: 'Movimientos de arrastre con alternativa', insertAfter: 'WCAG 2.5.4' },
  { principle: 'Operable',       guideline: '2.5 Entrada con puntero y gestos', wcag: 'WCAG 2.5.8', level: 'AA', requirement: 'Tamaño objetivo mínimo (24x24px)',         insertAfter: 'WCAG 2.5.7' },
  { principle: 'Understandable', guideline: '3.2 Predecible',                wcag: 'WCAG 3.2.6',  level: 'A',  requirement: 'Ayuda coherente entre páginas', insertAfter: 'WCAG 3.2.4' },
  { principle: 'Understandable', guideline: '3.3 Asistencia en la entrada', wcag: 'WCAG 3.3.7',  level: 'A',  requirement: 'Entrada redundante (no pedir info ya proporcionada)', insertAfter: 'WCAG 3.3.4' },
  { principle: 'Understandable', guideline: '3.3 Asistencia en la entrada', wcag: 'WCAG 3.3.8',  level: 'AA', requirement: 'Autenticación accesible (mínimo)', insertAfter: 'WCAG 3.3.7' },
];

// ---------------------------------------------------------------------------
// 6. Construcción del Sheet
// ---------------------------------------------------------------------------

function indexFindingsBySc(roadmap) {
  const idx = new Map();
  for (const f of roadmap.findings || []) {
    const sc = extractScCode(f.wcag, f.rule);
    if (!sc) continue;
    const key = `WCAG ${sc}`;
    if (!idx.has(key)) idx.set(key, []);
    idx.get(key).push(f);
  }
  // Ordenar dentro de cada SC por score desc
  for (const list of idx.values()) list.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  return idx;
}

function buildSheetRows(originalRows, findingsBySc, mode) {
  // originalRows: array de arrays [Principle, Guideline, WCAG, Criterio, Requirement, Component, ..., Screenshot]
  // Devuelve nuevas filas a escribir (manteniendo header + filas existentes + inserciones)
  const output = [originalRows[0]]; // header
  const insertedScs = new Set();

  for (let i = 1; i < originalRows.length; i++) {
    const row = [...originalRows[i]];
    const scKey = (row[2] || '').toString().trim();
    insertedScs.add(scKey);

    const findings = findingsBySc.get(scKey) || [];

    if (findings.length === 0) {
      // SC sin hallazgos → Pass
      const rolPreasignado = (row[9] || '').toString().trim() || '—';
      output.push([
        row[0], row[1], row[2], row[3], row[4],
        '—', '—', '—', 'Cumplido', rolPreasignado, 'Pass', '—',
      ]);
    } else {
      // Una fila por hallazgo
      for (const f of findings) {
        const severity = severityFromBucket(f.bucket, mode);
        if (severity === null) continue; // strict mode excluye P3
        const flag = f.flag ? ` (${f.flag})` : '';
        const finalSeverity = f.flag === 'no-testable' || f.flag === 'deferred'
          ? 'Pendiente de validar'
          : severity;
        output.push([
          row[0], row[1], row[2], row[3], row[4],
          truncate(f.where?.selector || '', 40),
          truncate(f.where?.url || (f.isTransversal ? 'Global' : '—'), 60),
          truncate((f.description || '') + flag, 500),
          truncate(f.recommendation || '', 500),
          row[9]?.trim() || roleFromRule(f.rule),
          finalSeverity,
          f.where?.screenshot || '—',
        ]);
      }
    }
  }

  // Añadir SC nuevos de 2.2 que no están en la plantilla
  for (const sc of NEW_22_SCS) {
    if (insertedScs.has(sc.wcag)) continue;
    const findings = findingsBySc.get(sc.wcag) || [];
    if (findings.length === 0) {
      output.push([
        sc.principle, sc.guideline, sc.wcag, sc.level, sc.requirement,
        '—', '—', '—', 'Cumplido', '—', 'Pass', '—',
      ]);
    } else {
      for (const f of findings) {
        const severity = severityFromBucket(f.bucket, mode);
        if (severity === null) continue;
        const finalSeverity = f.flag === 'no-testable' || f.flag === 'deferred'
          ? 'Pendiente de validar'
          : severity;
        output.push([
          sc.principle, sc.guideline, sc.wcag, sc.level, sc.requirement,
          truncate(f.where?.selector || '', 40),
          truncate(f.where?.url || (f.isTransversal ? 'Global' : '—'), 60),
          truncate(f.description || '', 500),
          truncate(f.recommendation || '', 500),
          roleFromRule(f.rule),
          finalSeverity,
          f.where?.screenshot || '—',
        ]);
      }
    }
  }

  return output;
}

function truncate(s, n) {
  s = String(s || '');
  return s.length <= n ? s : s.slice(0, n - 1) + '…';
}

async function fillSheet({ auth, sheetId, rows }) {
  const sheets = google.sheets({ version: 'v4', auth });
  // Detectar el primer sheet por gid
  const meta = await sheets.spreadsheets.get({ spreadsheetId: sheetId });
  const sheet = meta.data.sheets[0];
  const sheetName = sheet.properties.title;

  // Limpiar contenido existente A2:L
  await sheets.spreadsheets.values.clear({
    spreadsheetId: sheetId,
    range: `${sheetName}!A2:L`,
  });
  // Escribir todo desde A1
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `${sheetName}!A1`,
    valueInputOption: 'RAW',
    requestBody: { values: rows },
  });
}

// ---------------------------------------------------------------------------
// 7. Construcción del Doc
// ---------------------------------------------------------------------------

function buildPlaceholders({ roadmap, scopeText, client, today }) {
  const meta = roadmap.metadata || {};
  const sum = roadmap.summary || {};
  const byBucket = sum.byBucket || {};

  const findings = roadmap.findings || [];
  const top3 = findings
    .filter((f) => f.bucket === 'P0')
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 3)
    .map((f, i) => `${i + 1}. [${f.flow}] ${f.description}\n   WCAG ${extractScCode(f.wcag)} (${f.wcag?.level || ''}) · Score ${(f.score ?? 0).toFixed(1)} · Esfuerzo ${f.effort?.label || '—'}`)
    .join('\n\n') || '—';

  const conformidad =
    (byBucket.P0 || 0) > 0 || (byBucket.P1 || 0) > 0 ? 'No conforme' :
    (byBucket.P2 || 0) > 0 || (byBucket.P3 || 0) > 0 ? 'Parcialmente conforme' :
    'Conforme';

  // Sección de flujos completa
  const flows = roadmap.flows || [];
  const findingsById = new Map(findings.map((f) => [f.id, f]));
  const flowSections = flows.map((flow) => {
    const heading = flow.isTransversal ? `## ${flow.name}` : `## ${flow.name}`;
    const buckets = ['P0', 'P1', 'P2', 'P3'];
    const bucketBlocks = buckets.map((b) => {
      const ids = flow.buckets?.[b] || [];
      if (ids.length === 0) return '';
      const items = ids.map((id) => {
        const f = findingsById.get(id);
        if (!f) return '';
        const flag = f.flag ? ` [${f.flag}]` : '';
        return `- [${f.id}] ${f.description}${flag}\n  WCAG ${extractScCode(f.wcag)} (${f.wcag?.level || ''}) · Esfuerzo ${f.effort?.label || '—'} · ${f.where?.url || 'Global'}`;
      }).filter(Boolean).join('\n\n');
      return `### ${b} (${ids.length})\n\n${items}`;
    }).filter(Boolean).join('\n\n');
    return `${heading}\n\n${bucketBlocks || '_Sin hallazgos en este flujo._'}`;
  }).join('\n\n');

  // Fases de remediación
  const fase = (bucket) => {
    const items = findings.filter((f) => f.bucket === bucket).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    if (items.length === 0) return '_Sin hallazgos en este bucket._';
    return items.map((f) => `- ${f.id} [${f.flow}] ${f.description} · Esfuerzo ${f.effort?.label || '—'}`).join('\n');
  };

  // Tabla principios y niveles (texto tabulado)
  const principios = ['Perceivable', 'Operable', 'Understandable', 'Robust'];
  const principiosCounts = principios.map((p) => {
    const count = findings.filter((f) => {
      const sc = extractScCode(f.wcag);
      if (!sc) return false;
      const first = parseInt(sc.split('.')[0], 10);
      return ({ 1: 'Perceivable', 2: 'Operable', 3: 'Understandable', 4: 'Robust' })[first] === p;
    }).length;
    return `${p}\tHallazgos: ${count}`;
  }).join('\n');

  const nivelesCounts = ['A', 'AA', 'AAA'].map((lv) => {
    const count = findings.filter((f) => f.wcag?.level === lv).length;
    return `Nivel ${lv}\tHallazgos: ${count}`;
  }).join('\n');

  // Verificaciones pendientes (flagged)
  const pendientes = findings
    .filter((f) => ['no-testable', 'deferred', 'needs-review'].includes(f.flag))
    .map((f) => `- SC ${extractScCode(f.wcag)} (${f.flag}): ${f.description}`)
    .join('\n') || '_Ninguna._';

  // Limitaciones (de scope.md o defaults)
  const limitaciones = '_Pendiente de cumplimentar manualmente si aplica._';

  return {
    cliente: client,
    sector: extractFromScope(scopeText, /sector[:\s]+([^\n]+)/i) || '—',
    fecha: formatDate(today),
    scope_id: meta.scopeId || '—',
    wcag_version: meta.wcag?.version || '2.2',
    wcag_level: meta.wcag?.level || 'AA',
    normativa: (meta.regulatoryFrame || []).join(', ') || '—',
    equipo: 'Garaje de Ideas',
    auditor_principal: extractFromScope(scopeText, /auditor[:\s]+([^\n]+)/i) || 'Tony Seijas',

    total_hallazgos: String(sum.totalFindings || findings.length),
    p0_count: String(byBucket.P0 || 0),
    p1_count: String(byBucket.P1 || 0),
    p2_count: String(byBucket.P2 || 0),
    p3_count: String(byBucket.P3 || 0),
    conformidad_estado: conformidad,
    top_3_criticos: top3,
    plan_titular: buildPlanTitular(byBucket),

    urls_auditadas: extractFromScope(scopeText, /URLs?[^:]*:\s*([^\n]+)/i) || '—',
    flujos_criticos: (flows.filter((f) => !f.isTransversal).map((f) => f.name).join(', ')) || '—',
    viewports: 'mobile (375x812), tablet (768x1024), desktop (1440x900)',
    tecnologias_asistivas: 'NVDA + Chrome, VoiceOver + Safari',
    herramientas: 'Playwright, axe-core 4.10, NVDA, VoiceOver, axe DevTools',
    cobertura_auto: '35',
    cobertura_manual: '65',
    limitaciones,

    tabla_principios: principiosCounts,
    tabla_niveles: nivelesCounts,

    seccion_flujos: flowSections || '_Sin hallazgos._',

    fase_1: fase('P0'),
    fase_2: fase('P1'),
    fase_3: fase('P2'),
    fase_4: fase('P3'),

    scope_link: extractFromScope(scopeText, /scope_link[:\s]+([^\n]+)/i) || 'Pendiente de subir',
    sheet_link: 'Pendiente (se rellena al final del run)',
    verificaciones_pendientes: pendientes,
  };
}

function buildPlanTitular(byBucket) {
  const lines = [];
  if (byBucket.P0) lines.push(`1. Cerrar los ${byBucket.P0} hallazgos P0 críticos en las primeras 4 semanas.`);
  if (byBucket.P1) lines.push(`${lines.length + 1}. Atacar los ${byBucket.P1} hallazgos P1 en los siguientes 2 meses, priorizando los flujos críticos.`);
  if (byBucket.P2 || byBucket.P3) lines.push(`${lines.length + 1}. Distribuir P2/P3 en sprints regulares de mejora continua.`);
  return lines.join('\n') || '_Sin hallazgos prioritarios._';
}

function extractFromScope(text, re) {
  const m = re.exec(text);
  return m ? m[1].trim() : null;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

async function fillDoc({ auth, docId, placeholders }) {
  const docs = google.docs({ version: 'v1', auth });
  const requests = Object.entries(placeholders).map(([key, value]) => ({
    replaceAllText: {
      containsText: { text: `{{${key}}}`, matchCase: true },
      replaceText: String(value ?? ''),
    },
  }));
  await docs.documents.batchUpdate({
    documentId: docId,
    requestBody: { requests },
  });
}

// ---------------------------------------------------------------------------
// 8. Drive helpers
// ---------------------------------------------------------------------------

async function copyFile({ auth, fileId, title, parentId }) {
  const drive = google.drive({ version: 'v3', auth });
  const res = await drive.files.copy({
    fileId,
    requestBody: { name: title, parents: parentId ? [parentId] : undefined },
    fields: 'id,name,webViewLink',
  });
  return res.data;
}

async function readSheetValues({ auth, sheetId }) {
  const sheets = google.sheets({ version: 'v4', auth });
  const meta = await sheets.spreadsheets.get({ spreadsheetId: sheetId });
  const sheetName = meta.data.sheets[0].properties.title;
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${sheetName}!A1:L`,
  });
  return res.data.values || [];
}

// ---------------------------------------------------------------------------
// 9. Pipeline principal
// ---------------------------------------------------------------------------

async function main() {
  const auth = await authorize();

  if (args['check-auth']) {
    await checkAuth(auth);
    return;
  }

  const { roadmap, scopeText, client, today } = await loadInputs();
  log(`Cliente: ${client} · Fecha: ${today} · Roadmap: ${args.roadmap}`);

  const sheetTitle = `Auditoría accesibilidad — ${client} — ${today} — cumplimiento WCAG`;
  const docTitle = `Auditoría accesibilidad — ${client} — ${today}`;

  if (args['dry-run']) {
    log('[dry-run] Plan:');
    log(`  - Copiar Sheet ${args['sheet-template']} → "${sheetTitle}" en folder ${args['drive-folder']}`);
    log(`  - Rellenar F-L con ${(roadmap.findings || []).length} hallazgos`);
    log(`  - Copiar Doc ${args['doc-template']} → "${docTitle}" en folder ${args['drive-folder']}`);
    log(`  - Reemplazar placeholders con metadata + secciones por flujo + plan + anexos`);
    return;
  }

  // 1) Sheet
  log('Copiando plantilla Sheet…');
  const sheetCopy = await copyFile({ auth, fileId: args['sheet-template'], title: sheetTitle, parentId: args['drive-folder'] });
  log(`Sheet creado: ${sheetCopy.webViewLink}`);

  log('Leyendo filas originales…');
  const originalRows = await readSheetValues({ auth, sheetId: sheetCopy.id });

  log('Construyendo filas con hallazgos…');
  const findingsBySc = indexFindingsBySc(roadmap);
  const newRows = buildSheetRows(originalRows, findingsBySc, args['severity-mode']);
  log(`Filas a escribir: ${newRows.length} (original: ${originalRows.length})`);

  log('Rellenando Sheet…');
  await fillSheet({ auth, sheetId: sheetCopy.id, rows: newRows });

  // 2) Doc
  log('Copiando plantilla Doc…');
  const docCopy = await copyFile({ auth, fileId: args['doc-template'], title: docTitle, parentId: args['drive-folder'] });
  log(`Doc creado: ${docCopy.webViewLink}`);

  log('Construyendo placeholders…');
  const placeholders = buildPlaceholders({ roadmap, scopeText, client, today });
  placeholders.sheet_link = sheetCopy.webViewLink;

  log('Rellenando Doc…');
  await fillDoc({ auth, docId: docCopy.id, placeholders });

  // 3) Output
  const auditDir = dirname(args.roadmap);
  const output = {
    generatedAt: new Date().toISOString(),
    client,
    today,
    sheet: { id: sheetCopy.id, url: sheetCopy.webViewLink, title: sheetTitle },
    doc: { id: docCopy.id, url: docCopy.webViewLink, title: docTitle },
  };
  await writeFile(join(auditDir, 'report-output.json'), JSON.stringify(output, null, 2));

  log('—');
  log(`Doc:   ${docCopy.webViewLink}`);
  log(`Sheet: ${sheetCopy.webViewLink}`);
  log(`Salida: ${join(auditDir, 'report-output.json')}`);
  log('—');
  log('Pendiente manual: aplicar tipografía Inter, highlights y ajustes visuales finos en el Doc.');
}

main().catch((err) => {
  console.error('[fatal]', err.message);
  if (process.env.DEBUG) console.error(err.stack);
  process.exit(1);
});
