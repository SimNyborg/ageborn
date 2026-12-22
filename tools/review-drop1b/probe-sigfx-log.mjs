import { launch, newPage, BASE, OUT } from './lib.mjs';
const b = await launch();
const { page } = await newPage(b);
await page.goto(BASE + '?dev=1#sigfx/r.wall');
await page.waitForFunction(() => window.__sigfx?.ready, null, { timeout: 60000 });
const scenes = await page.evaluate(() => window.__sigfx.scenes);
console.log(scenes.join(' '));
for (const s of scenes.filter((x) => x.startsWith('r.'))) {
  await page.evaluate((x) => window.__sigfx.load(x), s);
  await page.waitForFunction(() => window.__sigfx.ready, null, { timeout: 60000 });
  await page.evaluate(() => window.__sigfx.step(36000));
  const log = await page.evaluate(() => window.__sigfx.log());
  const first = {};
  for (const e of log) { const k = e.e + (e.kind ? '.' + e.kind : '') + (e.shove ? '.shove' : '') + (e.charge ? '.charge' : '') + (e.phase ? '.' + e.phase : '') + (e.ability ? '.' + e.ability : ''); if (!(k in first)) first[k] = e.tick ?? e.t; }
  console.log(s, JSON.stringify(first));
}
console.log(page.errors.slice(0, 3));
await b.close();
