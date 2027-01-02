// Captures every drop-2 tell: per build (dev, prod), size and mode (normal, lite, reduce), stages the picked battle,
// fast-forwards to just before the beat, then steps frames on Playwright's clock to the beat and screenshots.
import { launch, openGame, stage, fastForward } from './lib.mjs';
import { SHOTS, PICKS as PICKS_ALL, PICKS_PLAY } from './shots.mjs';
const PICKS = process.argv.includes('set=play') ? PICKS_PLAY : PICKS_ALL;
import fs from 'node:fs';
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const builds = (args.builds ?? 'dev').split(',');
const sizes = (args.sizes ?? '844x390,1280x720').split(',');
const modes = (args.modes ?? 'normal,lite,reduce').split(',');
const only = args.only ? args.only.split(',') : null;
const dpr = Number(args.dpr ?? 2);
const outDir = args.out ?? 'caps';
const sweep = args.sweep ? args.sweep.split(',').map(Number) : null;
fs.mkdirSync(outDir, { recursive: true });
const b = await launch();
const results = [];
for (const build of builds) for (const size of sizes) for (const mode of modes) {
  const [w, h] = size.split('x').map(Number);
  const { ctx, page } = await openGame(b, { build, w, h, dpr, lite: mode === 'lite', reduce: mode === 'reduce', clock: true });
  for (const [pid, pick] of Object.entries(PICKS)) {
    if (only && !only.includes(pid)) continue;
    const shot = SHOTS.find((s) => s.id === (pick.shot ?? pid));
    const t0 = Date.now();
    await page.clock.resume();
    await stage(page, { difficulty: 'easy', ...shot, seed: pick.seed, watch: true });
    await page.evaluate(async () => { const r = window.__agebornDev.controller.route.peek(); const a = r.battle.session.artReady(); if (a) await a; });
    const offs = sweep ?? [pick.after];
    const target = pick.tick + Math.min(...offs);
    await fastForward(page, Math.max(1, target - 50));
    for (let k = 0; k < 5; k++) { try { await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5000)); break; } catch (e) { if (k === 4) throw e; } }
    const tickNow = () => page.evaluate(() => window.__agebornDev.controller.route.peek().battle?.session.sim.state.tick ?? -1);
    let centered = false;
    for (let f = 0; f < 400; f++) {
      const t = await tickNow();
      if (!centered && (pick.x !== null || t >= target - 20)) {
        const x = pick.x ?? (await page.evaluate((card) => { const st = window.__agebornDev.controller.route.peek().battle.session.sim.state; const u = st.units.find((u) => u.card === card && u.side === 0 && u.tunnel); return u ? Math.round(u.x / 1000) : 1000; }, pick.follow));
        await page.evaluate((x) => window.__agebornDev.view().cameraCommand({ t: 'center', x }), x);
        centered = true;
      }
      if (t >= target && centered) break;
      await page.clock.runFor(33);
    }
    for (const off of offs.sort((a, b) => a - b)) {
      while ((await tickNow()) < pick.tick + off) await page.clock.runFor(33);
      const tick = await tickNow();
      const beat = await page.evaluate((k) => window.__d2.log.find((r) => r.k === k)?.tick ?? null, shot.beat);
      const file = `${outDir}/${pid}-${build}-${w}-${mode}${sweep ? '-o' + off : ''}.png`;
      await page.screenshot({ path: file });
      results.push({ pid, build, size, mode, tick, beatSeen: beat, file, ms: Date.now() - t0 });
      console.log(pid, build, size, mode, 'tick', tick, 'beat', beat, Date.now() - t0, 'ms');
    }
  }
  await ctx.close();
}
fs.writeFileSync(`${outDir}/results-${builds.join('_')}-${modes.join('_')}-${sizes.join('_')}.json`, JSON.stringify(results, null, 1));
await b.close();
