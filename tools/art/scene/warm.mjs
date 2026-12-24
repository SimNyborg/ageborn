// Item 56 (art/blender/world/SCENE_GUIDE.md): warm a cold dev server (Vite transforms every module on the first page
// load, minutes on a busy machine), so the capture tools' own timeouts measure the game, not the first transform.
// usage: node tools/art/scene/warm.mjs <base url> [more base urls]
/* global window */
import { chromium } from 'playwright';

const exe = process.env.PW_CHROMIUM_PATH || undefined;
const browser = await chromium.launch({
  ...(exe ? { executablePath: exe } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let failed = 0;
for (const base of process.argv.slice(2)) {
  const t0 = Date.now();
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
  const page = await ctx.newPage();
  try {
    await page.goto(`${base}?dev=1#capture`, { timeout: 300_000 });
    await page.waitForFunction(() => window.__capture && typeof window.__capture.whenReady === 'function', null, { timeout: 300_000 });
    console.log(`[warm] ${base} ready in ${Math.round((Date.now() - t0) / 1000)} s`);
  } catch (e) {
    failed += 1;
    console.log(`[warm] ${base} not ready after ${Math.round((Date.now() - t0) / 1000)} s: ${String(e).slice(0, 160)}`);
  }
  await ctx.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
