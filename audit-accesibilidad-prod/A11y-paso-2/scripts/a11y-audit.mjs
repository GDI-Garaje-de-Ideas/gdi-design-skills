#!/usr/bin/env node
/**
 * A11y paso 2 — auditoría automática con Playwright + axe-core.
 *
 * Uso:
 *   cd <project-dir>
 *   node "<path-a-skill>/scripts/a11y-audit.mjs" --url=https://example.com
 *
 * Requisitos:
 *   npm i -D playwright @axe-core/playwright
 *   npx playwright install
 *
 * Flags soportadas (ver SKILL.md bloque 3).
 */

import { mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';

// El script vive vía symlink desde ~/.claude/skills/ a Google Drive.
// Node ESM resuelve los imports estáticos desde la ruta real (Drive),
// donde no hay node_modules. Forzamos la resolución desde el CWD del
// proyecto cliente, donde sí están instalados playwright y axe.
const requireFromCwd = createRequire(`${process.cwd()}/_`);
const { chromium, firefox, webkit } = requireFromCwd('playwright');
const { AxeBuilder } = requireFromCwd('@axe-core/playwright');

// ---------------------------------------------------------------------------
// 1. CLI parsing
// ---------------------------------------------------------------------------

const { values: args } = parseArgs({
  options: {
    url: { type: 'string' },
    pages: { type: 'string' },
    'pages-file': { type: 'string' },
    level: { type: 'string', default: 'AA' },
    wcag: { type: 'string', default: '2.2' },
    'output-dir': { type: 'string' },
    viewports: { type: 'string', default: 'mobile,tablet,desktop' },
    engines: { type: 'string', default: 'chromium' },
    skip: { type: 'string', default: '' },
    auth: { type: 'string' },
    'ready-selector': { type: 'string', default: 'main, h1' },
    'max-pages': { type: 'string', default: '200' },
    'client-slug': { type: 'string' },
    'scope-id': { type: 'string' },
    headed: { type: 'boolean', default: false },
    trace: { type: 'boolean', default: false },
    'no-screenshots': { type: 'boolean', default: false },
    'url-delay-ms': { type: 'string', default: '0' },
    help: { type: 'boolean', default: false },
  },
});

if (args.help || !args.url) {
  console.log(`A11y paso 2 — auditoría automática
Uso: node a11y-audit.mjs --url=<url> [opciones]
Ver SKILL.md bloque 3 para la lista completa de flags.`);
  process.exit(args.url ? 0 : 1);
}

// ---------------------------------------------------------------------------
// 2. Configuración derivada
// ---------------------------------------------------------------------------

const VIEWPORTS = {
  mobile: { width: 375, height: 812 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900 },
  reflow: { width: 320, height: 568 },
};

const ENGINES = { chromium, firefox, webkit };

const wcagTags = (() => {
  const version = args.wcag.replace('.', '');
  const level = args.level.toLowerCase();
  const tags = ['wcag2a'];
  if (level !== 'a') tags.push('wcag2aa');
  if (level === 'aaa') tags.push('wcag2aaa');
  if (version === '21' || version === '22') {
    tags.push('wcag21a');
    if (level !== 'a') tags.push('wcag21aa');
  }
  if (version === '22') {
    tags.push('wcag22aa');
  }
  return tags;
})();

const selectedViewports = args.viewports.split(',').map((v) => v.trim()).filter(Boolean);
const selectedEngines = args.engines.split(',').map((e) => e.trim()).filter(Boolean);
const skipModules = new Set(args.skip.split(',').map((s) => s.trim()).filter(Boolean));

const today = new Date().toISOString().slice(0, 10);
const scopeId = args['scope-id'] || createHash('sha256').update(args.url + today).digest('hex').slice(0, 8);
const clientSlug = args['client-slug'] || new URL(args.url).hostname.replace(/[^a-z0-9]/gi, '-').toLowerCase();
const outputDir = resolve(
  args['output-dir'] || `./audits/${clientSlug}/${today}-${scopeId}`,
);

// ---------------------------------------------------------------------------
// 3. URLs en alcance
// ---------------------------------------------------------------------------

async function collectUrls() {
  const base = new URL(args.url);
  const urls = new Set([base.href]);

  if (args.pages) {
    for (const path of args.pages.split(',').map((p) => p.trim()).filter(Boolean)) {
      urls.add(new URL(path, base).href);
    }
  }
  if (args['pages-file']) {
    const content = await readFile(args['pages-file'], 'utf8');
    for (const line of content.split('\n').map((l) => l.trim()).filter(Boolean)) {
      urls.add(line.startsWith('http') ? line : new URL(line, base).href);
    }
  }

  const list = [...urls];
  const max = parseInt(args['max-pages'], 10);
  if (list.length > max) {
    console.warn(`[warn] ${list.length} URLs > max-pages (${max}). Truncando.`);
    return list.slice(0, max);
  }
  return list;
}

// ---------------------------------------------------------------------------
// 4. Helpers
// ---------------------------------------------------------------------------

const slug = (s) => s.replace(/https?:\/\//, '').replace(/[^a-z0-9]/gi, '-').toLowerCase().replace(/-+/g, '-').replace(/^-|-$/g, '') || 'root';
const log = (...m) => console.log(`[${new Date().toISOString()}]`, ...m);

async function ensureDir(p) { await mkdir(p, { recursive: true }); }
async function writeJson(p, data) { await ensureDir(dirname(p)); await writeFile(p, JSON.stringify(data, null, 2)); }

function detectTrapContent({ title, bodyLength }) {
  if (bodyLength < 500) return 'body-too-small';
  const lower = (title || '').toLowerCase();
  for (const needle of ['error', '404', 'not found', 'no encontrad', 'forbidden', '403', '500']) {
    if (lower.includes(needle)) return `title-contains:${needle}`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// 5. Módulos de chequeo
// ---------------------------------------------------------------------------

async function runAxe(page, opts) {
  if (skipModules.has('axe')) return null;
  const builder = new AxeBuilder({ page }).withTags(wcagTags);
  return await builder.analyze();
}

async function runKeyboard(page) {
  if (skipModules.has('keyboard')) return null;
  const focusOrder = [];
  // 50 tabs como tope; suficiente para detectar trampas y orden roto
  for (let i = 0; i < 50; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const rect = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
        label: el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 60),
        id: el.id || null,
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        visible: rect.width > 0 && rect.height > 0,
      };
    });
    if (!info) break;
    focusOrder.push(info);
  }
  // Detección rápida de orden no monotónico (heurística, no prueba absoluta)
  let inversions = 0;
  for (let i = 1; i < focusOrder.length; i++) {
    const prev = focusOrder[i - 1];
    const cur = focusOrder[i];
    if (cur.y < prev.y - 50) inversions++;
  }
  return { focusOrder, inversions };
}

async function runFocus(page) {
  if (skipModules.has('focus')) return null;
  // Sin foco previo, tabular una vez y comprobar si el primer foco es un skip link visible
  await page.evaluate(() => document.body.focus());
  await page.keyboard.press('Tab');
  return await page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      tag: el.tagName.toLowerCase(),
      text: el.textContent?.trim().slice(0, 80),
      outlineWidth: cs.outlineWidth,
      outlineStyle: cs.outlineStyle,
      outlineColor: cs.outlineColor,
      isSkipLink: /skip|saltar|ir al contenido/i.test(el.textContent || ''),
    };
  });
}

async function runTargetSize(page) {
  if (skipModules.has('target-size')) return null;
  // SC 2.5.8 (WCAG 2.2 AA): targets >= 24x24 CSS px.
  // Exenciones aplicadas: inline links en texto, native controls (select/input/textarea).
  return await page.evaluate(() => {
    const MIN = 24;
    const selectors = [
      'a[href]', 'button', 'input:not([type="hidden"])', 'select', 'textarea',
      '[role="button"]', '[role="link"]', '[role="checkbox"]', '[role="radio"]',
      '[role="switch"]', '[role="tab"]', '[role="menuitem"]',
      '[onclick]', '[tabindex="0"]',
    ];
    const elements = Array.from(document.querySelectorAll(selectors.join(',')));
    const targets = [];
    for (const el of elements) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width === 0 || r.height === 0) continue;
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const tag = el.tagName.toLowerCase();
      const isInlineLink = tag === 'a' && el.closest('p, li, td, span, h1, h2, h3, h4, h5, h6');
      const isNativeControl = ['select', 'input', 'textarea'].includes(tag);
      targets.push({
        tag,
        text: (el.textContent || el.value || '').trim().slice(0, 40),
        width: Math.round(r.width),
        height: Math.round(r.height),
        passes: r.width >= MIN && r.height >= MIN,
        isInlineLink: !!isInlineLink,
        isNativeControl,
        role: el.getAttribute('role'),
      });
    }
    const fails = targets.filter((t) => !t.passes && !t.isInlineLink && !t.isNativeControl);
    return {
      checked: targets.length,
      failCount: fails.length,
      exemptInlineLinks: targets.filter((t) => !t.passes && t.isInlineLink).length,
      exemptNativeControls: targets.filter((t) => !t.passes && t.isNativeControl).length,
      samples: fails.slice(0, 30),
    };
  });
}

async function runReflow(page, url, readySelector) {
  if (skipModules.has('reflow')) return null;
  await page.setViewportSize(VIEWPORTS.reflow);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
  await page.waitForSelector(readySelector, { timeout: 60_000 }).catch(() => {});
  const hasHorizontalScroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  return { hasHorizontalScroll };
}

async function runMotion(page, url, readySelector) {
  if (skipModules.has('motion')) return null;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
  await page.waitForSelector(readySelector, { timeout: 60_000 }).catch(() => {});
  // Heurística: animaciones aún corriendo tras reduced-motion
  return await page.evaluate(() => {
    const animated = document.getAnimations?.() || [];
    return {
      activeAnimations: animated.length,
      samples: animated.slice(0, 10).map((a) => ({
        playState: a.playState,
        effectTarget: a.effect?.target?.tagName?.toLowerCase(),
      })),
    };
  });
}

async function runForms(page) {
  if (skipModules.has('forms')) return null;
  return await page.evaluate(() => {
    const inputs = document.querySelectorAll('input, select, textarea');
    const unlabeled = [];
    for (const el of inputs) {
      if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') continue;
      const labelledBy = el.getAttribute('aria-labelledby');
      const ariaLabel = el.getAttribute('aria-label');
      const id = el.id;
      const hasLabel = id && document.querySelector(`label[for="${id}"]`);
      if (!labelledBy && !ariaLabel && !hasLabel) {
        unlabeled.push({ tag: el.tagName.toLowerCase(), type: el.type, name: el.name });
      }
    }
    return { unlabeledCount: unlabeled.length, samples: unlabeled.slice(0, 20) };
  });
}

// SC 1.3.5 Identify Input Purpose: inputs personales sin autocomplete
async function runAutocomplete(page) {
  if (skipModules.has('autocomplete')) return null;
  return await page.evaluate(() => {
    // Tipos que WCAG 1.3.5 espera autocomplete (subset Common Input Purposes)
    const expected = new Set([
      'email', 'tel', 'url',
    ]);
    const namePatterns = [
      /name/i, /apellid/i, /nombre/i, /surname/i, /given.*name/i, /family.*name/i,
      /address/i, /direcci/i, /city/i, /ciudad/i, /postal/i, /zip/i, /country/i, /pais/i,
      /phone/i, /telef/i, /tel\b/i, /movil/i,
      /email/i, /correo/i,
      /birth/i, /naci/i, /bday/i, /dob/i,
      /card/i, /tarjeta/i, /cc-\w/i,
      /username/i, /usuario/i,
    ];
    const inputs = document.querySelectorAll('input, select');
    const missing = [];
    for (const el of inputs) {
      const t = (el.getAttribute('type') || 'text').toLowerCase();
      if (['hidden', 'submit', 'button', 'reset', 'checkbox', 'radio', 'file', 'range', 'color', 'image'].includes(t)) continue;
      const ac = el.getAttribute('autocomplete');
      if (ac && ac !== 'off' && ac !== 'on') continue; // autocomplete con valor semántico, OK
      const nameAttr = (el.getAttribute('name') || '').toLowerCase();
      const id = (el.id || '').toLowerCase();
      const placeholder = (el.getAttribute('placeholder') || '').toLowerCase();
      const looksPersonal = expected.has(t) || namePatterns.some((r) => r.test(nameAttr) || r.test(id) || r.test(placeholder));
      if (looksPersonal) {
        missing.push({
          tag: el.tagName.toLowerCase(),
          type: t,
          name: nameAttr,
          id: id || null,
          autocomplete: ac || null,
        });
      }
    }
    return { missingCount: missing.length, samples: missing.slice(0, 30) };
  });
}

// SC 3.3.1 / 3.3.3 / 4.1.3: submit con datos inválidos y analizar mensajes de error
async function runFormSubmit(page) {
  if (skipModules.has('form-submit')) return null;
  return await page.evaluate(() => {
    const forms = Array.from(document.querySelectorAll('form'));
    const results = [];
    for (const form of forms.slice(0, 3)) {
      // Probar submit con campos requeridos vacíos
      const requiredInputs = Array.from(form.querySelectorAll('[required]'));
      if (requiredInputs.length === 0) continue;

      // Intentar submit (sin enviar a servidor real: preventDefault)
      let prevented = false;
      const onSubmit = (e) => { e.preventDefault(); prevented = true; };
      form.addEventListener('submit', onSubmit, { once: true });
      try {
        if (typeof form.requestSubmit === 'function') {
          form.requestSubmit();
        } else {
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      } catch {}
      form.removeEventListener('submit', onSubmit);

      // Tras intento, analizar estado de errores
      const liveRegions = form.querySelectorAll('[role="alert"], [role="status"], [aria-live]');
      const invalids = Array.from(form.querySelectorAll('[aria-invalid="true"]'));
      const errorsLinked = invalids.filter((el) => {
        const id = el.getAttribute('aria-describedby');
        return id && id.split(/\s+/).some((x) => document.getElementById(x));
      });
      const visibleErrorTexts = Array.from(form.querySelectorAll('.error, .invalid, [data-error], [class*="error" i], [class*="invalid" i]'))
        .filter((el) => (el.textContent || '').trim().length > 0)
        .map((el) => (el.textContent || '').trim().slice(0, 120));

      results.push({
        action: form.getAttribute('action') || null,
        requiredCount: requiredInputs.length,
        submitPrevented: prevented,
        liveRegionsCount: liveRegions.length,
        ariaInvalidCount: invalids.length,
        ariaInvalidWithDescribedby: errorsLinked.length,
        visibleErrorSamples: visibleErrorTexts.slice(0, 5),
      });
    }
    return { formsTested: results.length, samples: results };
  });
}

// SC 1.4.3 (parcial): texto encima de imágenes o gradientes que axe no evalúa con precisión
async function runContrastImages(page) {
  if (skipModules.has('contrast-images')) return null;
  return await page.evaluate(() => {
    const candidates = [];
    const all = document.querySelectorAll('*');
    for (const el of all) {
      const text = (el.textContent || '').trim();
      if (!text || text.length < 3) continue;
      // Solo nodos hoja con texto directo
      const hasTextChild = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0);
      if (!hasTextChild) continue;

      const cs = getComputedStyle(el);
      const bgImage = cs.backgroundImage;
      const hasBgImage = bgImage && bgImage !== 'none';
      const hasGradient = hasBgImage && /gradient/i.test(bgImage);
      // Inspeccionar padres por background-image (texto sin bg propio sobre contenedor con imagen)
      let ancestorWithImage = null;
      let p = el.parentElement;
      let depth = 0;
      while (p && depth < 5) {
        const pcs = getComputedStyle(p);
        if (pcs.backgroundImage && pcs.backgroundImage !== 'none') {
          ancestorWithImage = { tag: p.tagName.toLowerCase(), gradient: /gradient/i.test(pcs.backgroundImage) };
          break;
        }
        p = p.parentElement; depth++;
      }
      if (hasBgImage || ancestorWithImage) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        candidates.push({
          tag: el.tagName.toLowerCase(),
          textSample: text.slice(0, 80),
          fontSize: cs.fontSize,
          color: cs.color,
          ownBackgroundImage: hasBgImage ? (hasGradient ? 'gradient' : 'image') : null,
          ancestorBackgroundImage: ancestorWithImage,
        });
      }
    }
    return { count: candidates.length, samples: candidates.slice(0, 30) };
  });
}

// SC 1.3.1 (parcial): jerarquía de headings con gaps
async function runHeadings(page) {
  if (skipModules.has('headings')) return null;
  return await page.evaluate(() => {
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]'));
    const outline = headings.map((el) => {
      const explicit = el.getAttribute('aria-level');
      const level = explicit ? parseInt(explicit, 10) : parseInt(el.tagName.substring(1), 10);
      return {
        level,
        text: (el.textContent || '').trim().slice(0, 80),
        tag: el.tagName.toLowerCase(),
      };
    });
    const h1Count = outline.filter((h) => h.level === 1).length;
    const gaps = [];
    for (let i = 1; i < outline.length; i++) {
      const prev = outline[i - 1];
      const cur = outline[i];
      if (cur.level - prev.level > 1) {
        gaps.push({ from: prev.level, to: cur.level, atIndex: i, prevText: prev.text, curText: cur.text });
      }
    }
    return { totalHeadings: outline.length, h1Count, gaps, outline: outline.slice(0, 40) };
  });
}

// SC 1.4.4 Resize Text 200%: emular zoom y validar
async function runZoom200(page, url, readySelector, outDir) {
  if (skipModules.has('zoom')) return null;
  // Estrategia: page.evaluate ajusta document.body.style.zoom = 2 (Chromium) — fallback transform: scale(2)
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
  await page.waitForSelector(readySelector, { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => {
    // Probar zoom CSS (Chromium); si no, transform
    document.documentElement.style.zoom = '2';
    if (!('zoom' in document.documentElement.style)) {
      document.body.style.transform = 'scale(2)';
      document.body.style.transformOrigin = 'top left';
      document.body.style.width = '50%';
    }
  });
  await page.waitForTimeout(500);
  const hasHorizontalScroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (!args['no-screenshots']) {
    await page.screenshot({ path: join(outDir, 'zoom-200.png'), fullPage: false });
  }
  return { hasHorizontalScroll };
}

// SC 2.4.7, 2.4.11, 2.4.13: foco por elemento + before/after state + obscured cubre-rect.
// Detecta:
//   - Sin cambio visual al recibir foco (style/outline/box-shadow/border) → fail 2.4.7
//   - Outline ausente o <1px → fail 2.4.7 / 2.4.13
//   - Elemento totalmente cubierto por overlay → fail 2.4.11
async function runFocusObscured(page, outDir) {
  if (skipModules.has('focus-obscured')) return null;

  // Marcar candidatos visibles en viewport
  const focusables = await page.evaluate(() => {
    const sel = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], [role="button"]';
    const list = Array.from(document.querySelectorAll(sel))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.top >= 0 && r.top < window.innerHeight;
      })
      .slice(0, 30);
    return list.map((el, i) => {
      el.setAttribute('data-a11y-focus-id', `f-${i}`);
      return `f-${i}`;
    });
  });

  const findings = [];
  let idx = 0;

  for (const fid of focusables) {
    const handle = await page.$(`[data-a11y-focus-id="${fid}"]`);
    if (!handle) continue;
    try {
      // Reset focus para snapshot 'before'
      await page.evaluate(() => document.body.focus());
      await page.waitForTimeout(40);

      const before = await handle.evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          outline: s.outlineStyle === 'none' || s.outlineWidth === '0px' ? null : `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`,
          outlineWidthPx: parseFloat(s.outlineWidth) || 0,
          outlineStyle: s.outlineStyle,
          boxShadow: s.boxShadow === 'none' ? null : s.boxShadow,
          border: s.border,
          backgroundColor: s.backgroundColor,
          color: s.color,
        };
      });

      await handle.focus();
      await page.waitForTimeout(80);

      const after = await handle.evaluate((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          tag: el.tagName.toLowerCase(),
          text: (el.textContent || '').trim().slice(0, 60),
          outline: s.outlineStyle === 'none' || s.outlineWidth === '0px' ? null : `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`,
          outlineWidthPx: parseFloat(s.outlineWidth) || 0,
          outlineStyle: s.outlineStyle,
          boxShadow: s.boxShadow === 'none' ? null : s.boxShadow,
          border: s.border,
          backgroundColor: s.backgroundColor,
          color: s.color,
          rect: { x: r.x, y: r.y, w: r.width, h: r.height },
          isFocused: el === document.activeElement,
        };
      });

      // Cambio de estilo entre before y after
      const styleChanged = (
        before.outline !== after.outline ||
        before.boxShadow !== after.boxShadow ||
        before.border !== after.border ||
        before.backgroundColor !== after.backgroundColor ||
        before.color !== after.color
      );
      const hasVisibleOutlineWhenFocused = after.outlineWidthPx >= 1 && after.outlineStyle !== 'none';
      const hasFocusBoxShadow = after.boxShadow && /inset|0px|[1-9]/.test(after.boxShadow);
      const changedOnFocus = styleChanged || hasVisibleOutlineWhenFocused || hasFocusBoxShadow;

      // Detección de obscured: elemento de encima cubre el target completo
      const obscured = await handle.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.x + r.width / 2;
        const cy = r.y + r.height / 2;
        const top = document.elementFromPoint(cx, cy);
        if (!top || top === el || el.contains(top) || top.contains(el)) return null;
        const tr = top.getBoundingClientRect();
        const covers = tr.left <= r.left && tr.right >= r.right && tr.top <= r.top && tr.bottom >= r.bottom;
        if (!covers) return null;
        return {
          tag: top.tagName.toLowerCase(),
          id: top.id || null,
          classes: typeof top.className === 'string' ? top.className.slice(0, 50) : null,
        };
      });

      // Screenshot del elemento focused
      if (!args['no-screenshots'] && idx < 10) {
        const focusShotsDir = join(outDir, 'focus');
        await ensureDir(focusShotsDir);
        await page.screenshot({
          path: join(focusShotsDir, `focus-${String(idx).padStart(2, '0')}.png`),
          clip: {
            x: Math.max(0, after.rect.x - 8),
            y: Math.max(0, after.rect.y - 8),
            width: after.rect.w + 16,
            height: after.rect.h + 16,
          },
        }).catch(() => {});
      }

      const result = {
        id: fid,
        tag: after.tag,
        text: after.text,
        changedOnFocus,
        outlineBefore: before.outline,
        outlineAfter: after.outline,
        boxShadowBefore: before.boxShadow,
        boxShadowAfter: after.boxShadow,
        isObscured: !!obscured,
        obscurer: obscured,
        rect: after.rect,
      };
      findings.push(result);
      idx++;
    } catch {}
  }

  await page.evaluate(() => {
    document.querySelectorAll('[data-a11y-focus-id]').forEach((el) => el.removeAttribute('data-a11y-focus-id'));
  });

  return {
    total: findings.length,
    obscured: findings.filter((f) => f.isObscured).length,
    noChangeOnFocus: findings.filter((f) => !f.changedOnFocus).length,
    samples: findings,
    sc_evaluated: ['2.4.7', '2.4.11', '2.4.13'],
  };
}

// ---------------------------------------------------------------------------
// 6. Pipeline principal
// ---------------------------------------------------------------------------

async function auditUrl({ engineName, viewportName, url, browser }) {
  const viewport = VIEWPORTS[viewportName];
  const context = await browser.newContext({
    viewport,
    storageState: args.auth && existsSync(args.auth) ? args.auth : undefined,
  });
  const page = await context.newPage();
  const readySelector = args['ready-selector'];

  const outDir = join(outputDir, 'internal-raw', slug(url), `${engineName}-${viewportName}`);
  await ensureDir(outDir);

  if (args.trace) {
    await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  }

  const result = {
    url, engine: engineName, viewport: viewportName,
    httpStatus: null, trap: null, ready: false, error: null,
  };

  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    result.httpStatus = response?.status() ?? null;

    if (result.httpStatus && result.httpStatus >= 400) {
      result.error = `HTTP ${result.httpStatus}`;
      await context.close();
      return result;
    }

    await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
    try {
      await page.waitForSelector(readySelector, { timeout: 60_000 });
      result.ready = true;
    } catch {
      result.error = `ready-selector not found in 60s: ${readySelector}`;
    }

    const title = await page.title();
    const bodyLength = await page.evaluate(() => document.body.innerText.length);
    result.trap = detectTrapContent({ title, bodyLength });

    if (!args['no-screenshots']) {
      await page.screenshot({ path: join(outDir, 'screenshot.png'), fullPage: true });
    }

    // Accessibility tree (page.accessibility eliminado en Playwright >=1.50)
    try {
      if (page.accessibility?.snapshot) {
        const tree = await page.accessibility.snapshot({ interestingOnly: false });
        if (tree) await writeJson(join(outDir, 'tree.json'), tree);
      }
    } catch (treeErr) {
      // No abortar el resto del audit si el accessibility tree falla.
    }

    // Axe
    const axeResult = await runAxe(page);
    if (axeResult) await writeJson(join(outDir, 'axe.json'), axeResult);

    // Tests dinámicos solo en chromium-desktop para no inflar el run
    if (engineName === 'chromium' && viewportName === 'desktop') {
      const keyboard = await runKeyboard(page);
      if (keyboard) await writeJson(join(outDir, 'keyboard.json'), keyboard);

      const focus = await runFocus(page);
      if (focus) await writeJson(join(outDir, 'focus.json'), focus);

      const focusObscured = await runFocusObscured(page, outDir);
      if (focusObscured) await writeJson(join(outDir, 'focus-obscured.json'), focusObscured);

      const targets = await runTargetSize(page);
      if (targets) await writeJson(join(outDir, 'target-size.json'), targets);

      const forms = await runForms(page);
      if (forms) await writeJson(join(outDir, 'forms.json'), forms);

      const formSubmit = await runFormSubmit(page);
      if (formSubmit) await writeJson(join(outDir, 'form-submit.json'), formSubmit);

      const autocomplete = await runAutocomplete(page);
      if (autocomplete) await writeJson(join(outDir, 'autocomplete.json'), autocomplete);

      const contrastImages = await runContrastImages(page);
      if (contrastImages) await writeJson(join(outDir, 'contrast-images.json'), contrastImages);

      const headings = await runHeadings(page);
      if (headings) await writeJson(join(outDir, 'headings.json'), headings);

      const reflow = await runReflow(page, url, readySelector);
      if (reflow) await writeJson(join(outDir, 'reflow.json'), reflow);

      const zoom = await runZoom200(page, url, readySelector, outDir);
      if (zoom) await writeJson(join(outDir, 'zoom-200.json'), zoom);

      const motion = await runMotion(page, url, readySelector);
      if (motion) await writeJson(join(outDir, 'motion.json'), motion);
    }

    result.success = true;
  } catch (err) {
    result.error = err.message;
  } finally {
    if (args.trace) {
      const traceSuffix = result.error ? 'failed' : 'ok';
      await context.tracing.stop({ path: join(outDir, `trace-${traceSuffix}.zip`) }).catch(() => {});
    }
    await context.close();
  }

  return result;
}

async function main() {
  await ensureDir(outputDir);
  await ensureDir(join(outputDir, 'internal-raw'));

  // Copia del scope si existe
  const scopePath = process.env.A11Y_SCOPE_PATH || './scope.md';
  if (existsSync(scopePath)) {
    await writeFile(join(outputDir, 'scope.md'), await readFile(scopePath, 'utf8'));
  }

  const urls = await collectUrls();
  log(`Auditando ${urls.length} URLs en ${selectedEngines.length} motor(es) x ${selectedViewports.length} viewport(s).`);
  log(`WCAG ${args.wcag} ${args.level} | tags: ${wcagTags.join(',')}`);
  log(`Output: ${outputDir}`);

  const results = [];
  const urlDelayMs = parseInt(args['url-delay-ms'], 10) || 0;
  if (urlDelayMs > 0) log(`[delay] respetando ${urlDelayMs}ms entre URLs distintas`);

  for (const engineName of selectedEngines) {
    const engine = ENGINES[engineName];
    if (!engine) { log(`[skip] motor desconocido: ${engineName}`); continue; }

    const browser = await engine.launch({ headless: !args.headed });
    try {
      for (const viewportName of selectedViewports) {
        if (!VIEWPORTS[viewportName]) { log(`[skip] viewport desconocido: ${viewportName}`); continue; }
        let isFirstUrl = true;
        for (const url of urls) {
          if (!isFirstUrl && urlDelayMs > 0) {
            await new Promise((r) => setTimeout(r, urlDelayMs));
          }
          isFirstUrl = false;
          log(`→ ${engineName} ${viewportName} ${url}`);
          const r = await auditUrl({ engineName, viewportName, url, browser });
          results.push(r);
        }
      }
    } finally {
      await browser.close();
    }
  }

  // Resumen
  const summary = {
    generatedAt: new Date().toISOString(),
    url: args.url,
    wcag: `${args.wcag} ${args.level}`,
    engines: selectedEngines,
    viewports: selectedViewports,
    urlsAudited: urls.length,
    runs: results.length,
    notAuditable: results.filter((r) => r.error || r.trap).map((r) => ({
      url: r.url, engine: r.engine, viewport: r.viewport, reason: r.error || `trap:${r.trap}`,
    })),
  };
  await writeJson(join(outputDir, 'summary.json'), summary);

  // Borrador preliminar
  const draft = `# Borrador preliminar — auditoría automática
> **Aviso:** Borrador automatizado. No apto para cliente. No firma WCAG conformance.
> El paso 2 cubre ~35% de criterios WCAG. El resto se valida en el paso 3 (manual).

**Cliente:** ${clientSlug}
**Fecha:** ${today}
**Alcance:** ${args.url}
**Norma:** WCAG ${args.wcag} ${args.level}
**Motores:** ${selectedEngines.join(', ')}
**Viewports:** ${selectedViewports.join(', ')}
**URLs auditadas:** ${urls.length}
**No auditables:** ${summary.notAuditable.length}

Ver \`summary.json\` y \`internal-raw/\` para detalle. Pasar al paso 3 con esta carpeta como input.
`;
  await writeFile(join(outputDir, 'draft-preliminar.md'), draft);

  log(`Listo. Output en ${outputDir}`);
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
