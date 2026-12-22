// REVIEW job 9b, items 2, 3 and 10: each real drop-1 scene of the sigfx dev page at phone size, in Graphics High,
// Lite and Reduce motion; a screenshot at each new beat (first event of a kind) +2 and +8 ticks.
// Usage: node probe-sigfx-cap.mjs [scene ...]   (env MODES=high,lite,reduce)
import fs from 'node:fs';
import { launch, newPage, BASE, OUT } from './lib.mjs';

const MODES = (process.env.MODES ?? 'high,lite,reduce').split(',');
const DIR = `${OUT}/sigfx`;
fs.mkdirSync(DIR, { recursive: true });
const b = await launch();
const want = process.argv.slice(2);
const summary = [];
for (const mode of MODES) {
  const { page } = await newPage(b, { width: 844, height: 390 });
  const q = mode === 'lite' ? '&lite=1' : mode === 'reduce' ? '&reduce=1' : '';
  await page.goto(`${BASE}?dev=1${q}#sigfx/r.wall`);
  await page.waitForFunction(() => window.__sigfx?.ready, null, { timeout: 60000 });
  const scenes = (await page.evaluate(() => window.__sigfx.scenes)).filter((s) => s.startsWith('r.') && (want.length === 0 || want.includes(s)));
  for (const s of scenes) {
    await page.evaluate((x) => window.__sigfx.load(x), s);
    await page.waitForFunction(() => window.__sigfx.ready, null, { timeout: 60000 });
    await page.waitForTimeout(1500); // the art loads
    const seen = new Set();
    let n = 0;
    for (let guard = 0; guard < 60; guard++) {
      // run until a new kind of beat, in page
      const r = await page.evaluate((seenArr) => {
        const seen = new Set(seenArr);
        const keyOf = (e) => e.e + (e.kind ? '.' + e.kind : '') + (e.shove ? '.shove' : '') + (e.charge ? '.charge' : '') + (e.aim ? '.aim' : '') + (e.phase ? '.' + e.phase : '') + (e.ability ? '.' + e.ability : '') + (e.hard ? '.hard' : '') + (e.shatter ? '.shatter' : '') + (e.on === true ? '.on' : e.on === false ? '.off' : '');
        let from = window.__sigfx.log().length;
        for (let i = 0; i < 2000; i++) {
          window.__sigfx.step(50);
          const log = window.__sigfx.log();
          for (let j = from; j < log.length; j++) {
            const k = keyOf(log[j]);
            if (!seen.has(k) && k !== 'knockback' && k !== 'unformed') return { key: k, tick: window.__sigfx.tick(), ev: log[j] };
          }
          from = log.length;
          if (window.__sigfx.tick() > 800) return null;
        }
        return null;
      }, [...seen]);
      if (!r) break;
      seen.add(r.key);
      for (const after of [2, 8]) {
        await page.evaluate((k) => { for (let i = 0; i < k; i++) window.__sigfx.step(50); }, after === 2 ? 2 : 6);
        const f = `${DIR}/${s}-${mode}-${String(++n).padStart(2, '0')}-${r.key}-+${after}.png`;
        await page.screenshot({ path: f });
      }
      summary.push(`${mode} ${s} t=${r.tick} ${r.key} ${JSON.stringify(r.ev).slice(0, 160)}`);
    }
  }
  if (page.errors.length) summary.push(`${mode} errors: ${page.errors.slice(0, 3).join(' | ')}`);
  await page.context().close();
}
fs.writeFileSync(`${DIR}/summary-${MODES.join('-')}.txt`, summary.join('\n'));
console.log(summary.join('\n'));
await b.close();
