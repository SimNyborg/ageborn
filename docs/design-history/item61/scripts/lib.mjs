// Shared helpers for the item 61 UI simplicity captures (read-only; no tracked file changes).
//
// Environment (Step 0 of item61/simplicity-plan.md; every package sets its own):
//   PORT      the vite preview port of the build under test (default 8461, the orchestrator's); BASE overrides the whole URL
//   OUT       the folder for screenshots (default item61/runs/port-<PORT>/shots)
//   METRICS   the JSONL file each shot appends a summary line to (default item61/runs/port-<PORT>/metrics.jsonl)
//   PW_ROOT   the checkout whose node_modules holds Playwright (default: the current directory)
//   CONTROLS  the control counter to load (default <PW_ROOT>/tests/e2e/controls.ts, read with Node's type stripping)
//   PW_EXE    the Chromium binary (default the headless shell in /opt/pw-browsers)
// The defaults never point at the audit's own shots or metrics.jsonl, so a run cannot overwrite them.
import { createRequire } from 'node:module';
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ITEM61 = '/tmp/claude-0/s/448263306536/scratchpad/item61';
const env = (k, d) => (process.env[k] && process.env[k] !== '' ? process.env[k] : d);

export const PORT = Number(env('PORT', '8461'));
export const PW_ROOT = path.resolve(env('PW_ROOT', process.cwd()));
const require = createRequire(path.join(PW_ROOT, 'package.json'));
const pw = require('playwright');
const EXE = env('PW_EXE', '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
export const chromium = { launch: (o = {}) => pw.chromium.launch({ executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...o }) };

export const BASE = env('BASE', `http://localhost:${PORT}/ageborn/`);
export const OUT = path.resolve(env('OUT', `${ITEM61}/runs/port-${PORT}/shots`));
export const METRICS = path.resolve(env('METRICS', `${ITEM61}/runs/port-${PORT}/metrics.jsonl`));
mkdirSync(OUT, { recursive: true });
mkdirSync(path.dirname(METRICS), { recursive: true });

const CONTROLS = path.resolve(env('CONTROLS', path.join(PW_ROOT, 'tests/e2e/controls.ts')));
if (!existsSync(CONTROLS)) throw new Error(`no control counter at ${CONTROLS} (set PW_ROOT or CONTROLS)`);
/** The control counter (chrome, tiles, text) of `tests/e2e/controls.ts`, the same function the specs use. */
export const { countControls } = await import(pathToFileURL(CONTROLS).href);

export const VPS = { phone: { width: 844, height: 390 }, desk: { width: 1280, height: 720 } };

/**
 * Component roots measured on their own when they show (build plan Step 0): the HUD tray, the emote wheel, the live
 * menu, Army's header, the mode switcher sheet, the Skirmish setup and the Result's action bar.
 */
export const ROOTS = {
  tray: '[data-testid="hud-tray"]',
  wheel: '[data-testid="hud-emote-picker"]',
  liveMenu: '[data-testid="hud-live-menu-drop"]',
  armyHead: '[data-screen="warPlan"] .ui-screen__head',
  switcher: '[data-testid="modes-sheet"]',
  skirmish: '[data-testid="skirmish-setup"]',
  resultBar: '[data-testid="result-actions"]',
};

/** Collects the visible interactive controls and small/low-contrast text on the page. */
export function metricsInPage() {
  const vw = innerWidth, vh = innerHeight;
  const sel = 'button, [role=button], a[href], [role=tab], [role=switch], [role=checkbox], [role=radio], [role=slider], [role=menuitem], [role=option], input, select, textarea, summary';
  const shown = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) return null;
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return null;
      if (p.getAttribute && p.getAttribute('aria-hidden') === 'true' && p !== document.body) return null;
      if (p.inert) return null;
    }
    return r;
  };
  const occluded = (e, r) => {
    const pts = [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5]];
    for (const [fx, fy] of pts) {
      const x = Math.min(vw - 1, Math.max(0, r.left + r.width * fx));
      const y = Math.min(vh - 1, Math.max(0, r.top + r.height * fy));
      const t = document.elementFromPoint(x, y);
      if (t && (e.contains(t) || t.contains(e))) return false;
    }
    return true;
  };
  const controls = [];
  for (const e of document.querySelectorAll(sel)) {
    const r = shown(e);
    if (!r) continue;
    const occ = occluded(e, r);
    if (occ) continue;
    const label = (e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 50);
    const cs = getComputedStyle(e);
    controls.push({
      tag: e.tagName.toLowerCase(),
      role: e.getAttribute('role') || '',
      kind: e.getAttribute('data-kind') || '',
      primary: e.hasAttribute('data-primary'),
      disabled: e.disabled || e.getAttribute('aria-disabled') === 'true',
      cls: (e.className && typeof e.className === 'string' ? e.className : '').split(/\s+/).slice(0, 3).join(' '),
      label,
      x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height),
      bg: cs.backgroundColor,
    });
  }
  // text smaller than 12 px, and a rough contrast check against the nearest opaque background colour
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const smallText = [];
  const lowContrast = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const txt = n.textContent.replace(/\s+/g, ' ').trim();
    if (txt.length < 1) continue;
    const el = n.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const r = shown(el);
    if (!r) continue;
    if (occluded(el, r)) continue;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    if (fs < 12) smallText.push({ txt: txt.slice(0, 40), fs, w: cs.fontWeight });
    const fg = parse(cs.color);
    let bg = null;
    for (let p = el; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.backgroundImage && s.backgroundImage !== 'none') { bg = null; break; }
      const c = parse(s.backgroundColor);
      if (c && c.a >= 0.9) { bg = c; break; }
    }
    if (fg && bg) {
      const L1 = lum(fg), L2 = lum(bg);
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const eff = fg.a * ratio + (1 - fg.a) * 1;
      if (eff < 4.5) lowContrast.push({ txt: txt.slice(0, 40), ratio: Math.round(eff * 100) / 100, fs });
    }
  }
  return { vw, vh, controls, smallText, lowContrast, url: location.href };
}

/** The chrome, tiles and text of the page and of every component root in {@link ROOTS} that shows. */
export async function splitInPage(page) {
  const all = await page.evaluate(countControls, null);
  const roots = {};
  for (const [name, root] of Object.entries(ROOTS)) {
    const r = await page.evaluate(countControls, { root });
    if (r.found && r.chrome + r.tiles + r.text > 0) roots[name] = { chrome: r.chrome, tiles: r.tiles, text: r.text, chromeLabels: r.chromeLabels };
  }
  return { all, roots };
}

export async function shoot(page, name, vpName, extra = {}) {
  const file = `${OUT}/${name}_${vpName}.png`;
  await page.screenshot({ path: file });
  let m = null;
  try { m = await page.evaluate(metricsInPage); } catch (e) { m = { error: String(e) }; }
  let split = null;
  try { split = await splitInPage(page); } catch (e) { split = { error: String(e) }; }
  const c = m.controls ?? [];
  const summary = {
    name, vp: vpName, file,
    controls: c.length,
    chrome: split?.all?.chrome ?? null,
    tiles: split?.all?.tiles ?? null,
    text: split?.all?.text ?? null,
    roots: split?.roots ?? {},
    chromeLabels: split?.all?.chromeLabels ?? [],
    tileLabels: split?.all?.tileLabels ?? [],
    primaries: c.filter((x) => x.primary).length,
    goldOrGreen: c.filter((x) => x.kind === 'primary' || x.kind === 'progress').length,
    under44: c.filter((x) => x.w < 44 || x.h < 44).map((x) => `${x.label || x.cls}(${x.w}x${x.h})`),
    labels: c.map((x) => `${x.kind ? x.kind[0].toUpperCase() + ':' : ''}${x.label || '[' + x.cls + ']'}`),
    small: (m.smallText ?? []).map((t) => `${t.txt}@${t.fs}`),
    lowC: (m.lowContrast ?? []).map((t) => `${t.txt}@${t.ratio}`),
    ...(split?.error ? { splitError: split.error } : {}),
    ...extra,
  };
  appendFileSync(METRICS, JSON.stringify(summary) + '\n');
  return summary;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
