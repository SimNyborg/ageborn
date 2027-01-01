/* global document, window, indexedDB -- page.evaluate callbacks run in the page */
// Checks the owner preview next to the live game, as GitHub Pages serves them (docs/decisions.md, "Owner preview").
//
//   npm run build && npx vite build --mode preview
//   mkdir -p <site> && cp -r dist <site>/ageborn && cp -r dist-preview <site>/ageborn/preview
//   python3 -m http.server 8090 --directory <site>
//   node tools/preview/verifyOwnerPreview.mjs --base http://127.0.0.1:8090 [--shots <dir>]
//
// In one browser profile (one origin, so one localStorage, as on the owner's phone) it plays the live game first, then
// the preview with every switch, and checks: the live build ignores the dev switches and loads none of their code; the
// preview shows its tag, tells robots to stay away, honours each switch, and keeps every key it writes under
// `ageborn.preview/`; the live keys are byte for byte what the live game left, also after a save made in the preview.
// Exits 1 on any failed check. With --shots it saves screenshots at 844x390 and 1280x720.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const BASE = arg('base', 'http://127.0.0.1:8090');
const SHOTS = arg('shots', null);
const LIVE = `${BASE}/ageborn/`;
const PREVIEW = `${BASE}/ageborn/preview/`;
const PREFIX = 'ageborn.preview/';
const DEV_CHUNKS = /(sigPreview|mintPreview|pathsPreview|ownerPreview)[-.]/;

let failures = 0;
const check = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failures += 1;
};

// the project's Playwright may want another browser build than the machine has; CHROMIUM names one (as damageCapture.mjs)
const exe = process.env.CHROMIUM ?? (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const requests = [];
page.on('request', (r) => requests.push(r.url()));
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

async function open(url, { waitGame = true } = {}) {
  requests.length = 0;
  errors.length = 0;
  await page.goto(url, { waitUntil: 'load' });
  if (waitGame) await page.waitForFunction(() => document.getElementById('splash')?.classList.contains('is-gone') === true, null, { timeout: 60_000 }).catch(() => undefined);
  else await page.waitForSelector('[data-testid="dev-page-list"]', { timeout: 30_000 }).catch(() => undefined);
  await page.waitForTimeout(2500);
}

/** Every localStorage key and value, read from the live page (the raw storage there). */
async function rawStorage() {
  const here = page.url();
  if (!here.startsWith(LIVE) || here.startsWith(PREVIEW)) await page.goto(`${LIVE}favicon.svg`);
  return page.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      out[k] = localStorage.getItem(k);
    }
    return out;
  });
}
const liveOnly = (all) => Object.fromEntries(Object.entries(all).filter(([k]) => !k.startsWith(PREFIX)));
const previewOnly = (all) => Object.keys(all).filter((k) => k.startsWith(PREFIX));
const diffKeys = (a, b) => Object.keys({ ...a, ...b }).filter((k) => a[k] !== b[k]);
const same = (a, b) => diffKeys(a, b).length === 0;

async function shot(name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  for (const [w, h] of [
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SHOTS, `${name}-${w}x${h}.png`) });
  }
  await page.setViewportSize({ width: 844, height: 390 });
}

// 1. The live game, as a player opens it.
await open(LIVE);
check((await page.locator('[data-preview-tag]').count()) === 0, 'live: no preview tag');
check((await page.locator('meta[name="robots"]').count()) === 0, 'live: no robots meta (unchanged)');
let all = await rawStorage();
const live0 = liveOnly(all);
check(Object.keys(live0).some((k) => k.startsWith('ageborn.save.')), `live: the live game saved (${Object.keys(live0).filter((k) => k.startsWith('ageborn.')).join(', ')})`);
check(previewOnly(all).length === 0, 'live: no preview keys yet');

// 2. The live build ignores every dev switch.
for (const q of ['?dev=1&sig=1&game=1', '?dev=1&sig=3&game=1', '?dev=1&mint=1&game=1', '?dev=1&sig=1&paths=1&game=1', '?dev=1&merge=1&game=1', '?dev=1&shogun=1&game=1']) {
  await open(LIVE + q);
  check(!requests.some((u) => DEV_CHUNKS.test(u)), `live ${q}: loads no preview code`);
  all = await rawStorage();
  check(!Object.keys(all).some((k) => k.includes('/')), `live ${q}: no switch keys written`);
}
all = await rawStorage();
const live1 = liveOnly(all);

// 3. The preview: tag, robots, its own storage seeded from the live save.
await open(PREVIEW);
check(errors.length === 0, `preview: no page errors ${errors.join(' | ')}`);
check((await page.locator('[data-preview-tag]').count()) === 1, 'preview: shows the Preview tag');
check((await page.locator('[data-preview-tag]').innerText()).trim() === 'Preview', 'preview: the tag reads "Preview"');
check((await page.locator('meta[name="robots"][content*="noindex"]').count()) === 1, 'preview: noindex meta');
await shot('preview-home');
all = await rawStorage();
check(same(liveOnly(all), live1), `preview: live keys unchanged after the first open ${diffKeys(liveOnly(all), live1).join(', ')}`);
check(all[`${PREFIX}.seeded`] !== undefined && Number(all[`${PREFIX}.seeded`]) >= 1, `preview: seeded from the live save (${all[`${PREFIX}.seeded`]} keys)`);
check(all[`${PREFIX}ageborn.save.A`] !== undefined || all[`${PREFIX}ageborn.save.B`] !== undefined, 'preview: has its own save slots');

// 4. The dev page list with the preview links.
await open(`${PREVIEW}?dev=1`, { waitGame: false });
check((await page.locator('[data-testid="preview-links"]').count()) === 1, 'preview ?dev=1: shows the preview links');
const links = await page.locator('[data-preview-link]').count();
check(links >= 15, `preview ?dev=1: ${links} links`);
await shot('preview-links');
await open(`${LIVE}?dev=1`, { waitGame: false });
check((await page.locator('[data-testid="preview-links"]').count()) === 0, 'live ?dev=1: no preview links');

// 5. Every switch in the preview, with its keys under the preview's prefix.
const SWITCHES = [
  ['?dev=1&sig=1', /sigPreview/, `${PREFIX}ageborn.sig1/`],
  ['?dev=1&sig=2', /sigPreview/, `${PREFIX}ageborn.sig2/`],
  ['?dev=1&sig=3', /sigPreview/, `${PREFIX}ageborn.sig3/`],
  ['?dev=1&mint=1', /mintPreview/, `${PREFIX}ageborn.mint/`],
  ['?dev=1&sig=1&paths=1', /pathsPreview/, `${PREFIX}ageborn.sig1/ageborn.paths/`],
  ['?dev=1&merge=1', /sigPreview/, `${PREFIX}ageborn.m15/`],
  ['?dev=1&shogun=1', /sigPreview/, `${PREFIX}ageborn.sig2-shogun/`],
  ['?dev=1&sig=3&mint=1&paths=1', /pathsPreview/, `${PREFIX}ageborn.sig3/ageborn.paths/`],
];
for (const [q, chunk, prefix] of SWITCHES) {
  await open(PREVIEW + q);
  check(errors.length === 0, `preview ${q}: no page errors ${errors.slice(0, 2).join(' | ')}`);
  check(requests.some((u) => chunk.test(u)), `preview ${q}: loads its preview code`);
  check((await page.locator('[data-preview-tag]').count()) === 1, `preview ${q}: tag shown`);
  if (q === '?dev=1&sig=1' || q === '?dev=1&mint=1') await shot(`preview-${q.replace(/[?&=]/g, '')}`);
  all = await rawStorage();
  const keys = Object.keys(all);
  check(keys.some((k) => k.startsWith(prefix)), `preview ${q}: its save is under ${prefix}`);
  check(same(liveOnly(all), live1), `preview ${q}: live keys unchanged ${diffKeys(liveOnly(all), live1).join(', ')}`);
}

// 6. Switches that also work on the live build, in the preview.
for (const q of ['?dev=1&lead=1&game=1', '?dev=1&stakes=1&game=1', '?dev=1&ranks=1#screens', '?dev=1#ranks', '?dev=1#sigfx']) {
  await open(PREVIEW + q, { waitGame: !q.includes('#') });
  if (q.includes('#')) await page.waitForTimeout(3000);
  check(errors.length === 0, `preview ${q}: no page errors ${errors.slice(0, 2).join(' | ')}`);
  if (q === '?dev=1#sigfx') {
    const text = await page.locator('body').innerText();
    check(!/runs on the dev server only/.test(text), 'preview #sigfx: the signature page runs (not the dev-server notice)');
  }
}

// 7. A save made in the preview never changes the live save.
await open(`${PREVIEW}?dev=1&game=1`);
const wrote = await page.evaluate(async () => {
  const c = window.__agebornDev?.controller;
  const doc = c?.save.peek();
  if (!c || !doc) return false;
  c.setSave({ ...doc, settings: { ...doc.settings, damageNumbers: !doc.settings.damageNumbers } }, { immediate: true });
  await new Promise((r) => setTimeout(r, 1500));
  return true;
});
check(wrote, 'preview: changed a setting and saved');
all = await rawStorage();
check(same(liveOnly(all), live1), `preview save: live keys byte for byte unchanged ${diffKeys(liveOnly(all), live1).join(', ')}`);
const pSlots = [all[`${PREFIX}ageborn.save.A`], all[`${PREFIX}ageborn.save.B`]];
check(pSlots.some((s) => s !== undefined && s !== live1['ageborn.save.A'] && s !== live1['ageborn.save.B']), 'preview save: the preview slot holds the new save');

// 8. The live game after all that: its own save, unchanged, and the preview's keys never read back.
await open(LIVE);
all = await rawStorage();
const after = liveOnly(all);
const changed = Object.keys({ ...live1, ...after }).filter((k) => live1[k] !== after[k]);
console.log(`     live keys the live game itself changed on its reopen: ${changed.join(', ') || 'none'}`);
check(!changed.some((k) => k.includes('/')), 'live reopen: no preview-shaped keys');
const idb = await page.evaluate(async () => (indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name) : []));
check(!idb.some((n) => n && !n.startsWith(PREFIX)), `IndexedDB: no unprefixed preview databases (${idb.join(', ') || 'none'})`);

// The preview inside a battle (tag over the HUD).
if (SHOTS) {
  await open(`${PREVIEW}?quick=short`);
  await page.waitForTimeout(4000);
  await shot('preview-battle');
}

// 9. A browser that pins Web Storage: the preview must not start at all (fails closed) and must write nothing.
{
  const pinnedContext = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  await pinnedContext.addInitScript(() => {
    const real = window.localStorage;
    const set = Storage.prototype.setItem;
    const remove = Storage.prototype.removeItem;
    window.__rawWrites = [];
    Storage.prototype.setItem = function (k, v) {
      window.__rawWrites.push(String(k));
      return set.call(this, k, v);
    };
    Storage.prototype.removeItem = function (k) {
      window.__rawWrites.push(`-${String(k)}`);
      return remove.call(this, k);
    };
    Object.defineProperty(window, 'localStorage', { configurable: false, enumerable: true, value: real });
  });
  const p = await pinnedContext.newPage();
  const pinnedErrors = [];
  p.on('pageerror', (e) => pinnedErrors.push(String(e)));
  await p.goto(LIVE, { waitUntil: 'load' });
  await p.waitForFunction(() => document.getElementById('splash')?.classList.contains('is-gone') === true, null, { timeout: 60_000 }).catch(() => undefined);
  await p.waitForTimeout(2500);
  const snap = () =>
    p.evaluate(() => {
      const out = {};
      for (let i = 0; i < localStorage.length; i += 1) out[localStorage.key(i)] = localStorage.getItem(localStorage.key(i));
      return out;
    });
  const liveBefore = await snap();
  check(Object.keys(liveBefore).length > 0, `pinned storage: the live game saved as usual (${Object.keys(liveBefore).length} keys)`);
  await p.goto(`${PREVIEW}?dev=1&game=1`, { waitUntil: 'load' });
  await p.waitForTimeout(5000);
  const state = await p.evaluate(() => ({
    notice: document.querySelector('[data-preview-refused]')?.textContent ?? null,
    role: document.querySelector('[data-preview-refused]')?.getAttribute('role') ?? null,
    rootChildren: document.getElementById('app')?.childElementCount ?? -1,
    tag: document.querySelector('[data-preview-tag]') !== null,
    game: window.__agebornDev !== undefined,
    writes: window.__rawWrites,
  }));
  check(state.notice !== null && /did not start/.test(state.notice) && state.role === 'alert', `pinned storage: the preview shows its notice (${state.notice})`);
  check(state.rootChildren === 0 && !state.tag && !state.game, 'pinned storage: the game did not start (empty root, no tag, no controller)');
  check(state.writes.length === 0, `pinned storage: the preview wrote nothing (${state.writes.join(', ') || 'none'})`);
  check(pinnedErrors.some((e) => /PreviewStorageRefused|could not keep/.test(e)), 'pinned storage: the refusal stopped the entry graph');
  if (SHOTS) {
    await p.screenshot({ path: path.join(SHOTS, 'preview-refused-844x390.jpg'), type: 'jpeg', quality: 80 });
    await p.setViewportSize({ width: 1280, height: 720 });
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(SHOTS, 'preview-refused-1280x720.jpg'), type: 'jpeg', quality: 80 });
  }
  await p.goto(`${LIVE}favicon.svg`);
  const liveAfter = await snap();
  check(same(liveAfter, liveBefore), `pinned storage: every key byte for byte unchanged ${diffKeys(liveAfter, liveBefore).join(', ')}`);
  await pinnedContext.close();
}

// 10. Run order: a getter in front of each storage global logs the script that read it, until the install has put
// its view in place of `localStorage`. Only the install chunk may appear (the entry imports it straight after the
// bundler runtime; vite.config.ts and tools/preview/installFirst.ts). A game chunk here would mean it ran first and
// could have reached the live save. The install renames the IndexedDB factory's methods but keeps the global, so the
// `indexedDB` getter stays for the whole page; reads after the install are not logged, or they would look early.
{
  const orderContext = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  await orderContext.addInitScript(() => {
    window.__storageReads = [];
    const probes = {};
    const installed = () => Object.getOwnPropertyDescriptor(window, 'localStorage')?.get !== probes.localStorage;
    for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) {
      const d = Object.getOwnPropertyDescriptor(window, name);
      if (!d?.get) continue;
      const read = d.get;
      probes[name] = function get() {
        if (!installed()) {
          const frame = (new Error().stack ?? '').split('\n').find((l) => /https?:\/\/\S+\.js/.test(l)) ?? '';
          window.__storageReads.push({ name, script: /https?:\/\/\S+?\.js/.exec(frame)?.[0] ?? '(no script)' });
        }
        return read.call(window);
      };
      Object.defineProperty(window, name, { configurable: true, enumerable: d.enumerable, get: probes[name] });
    }
  });
  const p = await orderContext.newPage();
  const orderErrors = [];
  p.on('pageerror', (e) => orderErrors.push(String(e)));
  for (const q of ['', '?dev=1&sig=1&game=1', '?dev=1&shogun=1&game=1', '?dev=1']) {
    await p.goto(PREVIEW + q, { waitUntil: 'load' });
    await p.waitForTimeout(4000);
    const reads = await p.evaluate(() => window.__storageReads);
    const scripts = [...new Set(reads.map((r) => r.script.replace(/^.*\//, '')))];
    const others = scripts.filter((s) => !/^ownerPreviewStorage-[\w-]+\.js$/.test(s));
    check(reads.length > 0 && scripts.some((s) => s.startsWith('ownerPreviewStorage-')), `run order ${q || '(plain)'}: the install read the storage globals (${reads.length} reads)`);
    check(others.length === 0, `run order ${q || '(plain)'}: no other script touched them before the install ${others.join(', ')}`);
    const view = await p.evaluate(() => Object.getOwnPropertyDescriptor(window, 'localStorage')?.get?.toString().includes('__storageReads') === true);
    check(!view, `run order ${q || '(plain)'}: the install replaced the probe with its own view`);
  }
  check(orderErrors.length === 0, `run order: no page errors ${orderErrors.slice(0, 2).join(' | ')}`);
  await orderContext.close();
}

await browser.close();
console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
