// REVIEW job 9, item 8: frame times on a phone profile (CPU 4x slowdown, Graphics High), drop 1 (sig=1) vs live (sig=0).
// Part A: the SIG-VIEW G9 pair (`stress` 80 troops on drop-1 content vs `stressLive`), the page's own measure().
// Part B: a real match of two Generals (autopilot on my side), fast-forwarded to busy points, then rAF frame deltas at 1x.
// node perf.mjs OUT '{"part":"A"|"B","sig":1,"general":"kettle","tier":7,"seed":11,"at":[3000,6000],"secs":20}'
import fs from 'node:fs';
import { chromium } from 'playwright';
import { launch, startMatch } from './game.mjs';
const [out, json] = process.argv.slice(2);
const o = JSON.parse(json);
fs.mkdirSync(out, { recursive: true });
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? 0; };
const summ = (d) => ({ n: d.length, p50: +pct(d, 0.5).toFixed(2), p95: +pct(d, 0.95).toFixed(2), p99: +pct(d, 0.99).toFixed(2), worst: +Math.max(...d).toFixed(2), over33: d.filter((x) => x > 33.4).length });
async function rafDeltas(p, secs) {
  return p.evaluate((secs) => new Promise((res) => {
    const d = []; let last = 0; const t0 = performance.now();
    const f = (t) => { if (last) d.push(t - last); last = t; if (t - t0 < secs * 1000) requestAnimationFrame(f); else res(d); };
    requestAnimationFrame(f);
  }), secs);
}
const results = [];
if (o.part === 'A') {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 })).newPage();
  const cdp = await p.context().newCDPSession(p);
  await p.goto('http://localhost:5173/?dev=1#sigfx');
  await p.waitForFunction(() => window.__sigfx !== undefined, null, { timeout: 60000 });
  for (const rate of [1, 4]) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    for (const scene of ['stressLive', 'stress', 'stressLive', 'stress']) {
      await p.evaluate((s) => window.__sigfx.load(s), scene);
      await p.waitForTimeout(500);
      await p.evaluate(() => window.__sigfx.step(1500));
      const m = await p.evaluate(() => window.__sigfx.measure(600));
      results.push({ rate, scene, ...m });
      console.log(JSON.stringify(results.at(-1)));
    }
  }
  await b.close();
} else {
  const { b, p, errs } = await launch({ vw: 844, vh: 390, dpr: 1, sig: o.sig });
  await p.evaluate(() => { const c = window.__agebornDev.controller; const s = c.save.peek(); c.setSave({ ...s, settings: { ...s.settings, graphics: 'high' } }, { immediate: true }); });
  const cdp = await p.context().newCDPSession(p);
  await startMatch(p, { autopilot: !o.crowd, mine: o.mine, general: o.general ?? 'kettle', tier: o.tier ?? 7, seed: o.seed ?? 11, format: o.format ?? 'short' });
  await p.waitForTimeout(3000);
  // time the view's own work per frame (render + event intake), main thread
  await p.evaluate(() => {
    const v = window.__agebornDev.view(); window.__vt = { r: [], on: false };
    const r = v.render.bind(v); v.render = (...a) => { const t = performance.now(); const x = r(...a); if (window.__vt.on) window.__vt.r.push(performance.now() - t); return x; };
  });
  if (o.crowd) {
    // a crowded lane: my side holds at the flag and trains whatever it can afford, the General plays as it likes
    await p.evaluate(async (o) => {
      const d = window.__agebornDev; const s = d.controller.route.peek().battle.session;
      s.issue({ t: 'stance', side: 0, mode: 'hold', holdP: o.holdP ?? 900 });
      for (let i = 0; i < o.crowd / 20; i++) {
        const st = s.sim.state, me = st.sides[0];
        // probe only (not game code): both treasuries topped up so both armies fill the lane
        if (o.rich) for (const sd of st.sides) sd.gold = Math.max(sd.gold, 400000);
        if (me.queue.length < 2) for (const slot of o.slots ?? [0, 3, 1, 4]) s.issue({ t: 'train', side: 0, slot });
        await d.fastForward(20);
      }
    }, o);
  }
  let done = 0;
  if (o.crowd) done = await p.evaluate(() => window.__agebornDev.controller.route.peek().battle.session.sim.state.tick);
  for (const at of o.at ?? [3000, 6000]) {
    if (at > done) await p.evaluate((n) => window.__agebornDev.fastForward(n), at - done); done = at;
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => { const st = window.__agebornDev.controller.route.peek().battle?.session.sim.state; return { tick: st?.tick, units: st?.units.filter((u) => u.hp > 0).length }; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => { window.__vt.on = true; window.__vt.r = []; });
    const d = await rafDeltas(p, o.secs ?? 20);
    const vr = await p.evaluate(() => { window.__vt.on = false; return window.__vt.r; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const info2 = await p.evaluate(() => { const st = window.__agebornDev.controller.route.peek().battle?.session.sim.state; return { tick: st?.tick, units: st?.units.filter((u) => u.hp > 0).length }; });
    await p.screenshot({ path: `${out}/b_sig${o.sig}_t${at}.jpg`, type: 'jpeg', quality: 80 });
    results.push({ sig: o.sig, at, before: info, after: info2, raf: summ(d), viewRenderMs: summ(vr) });
    console.log(JSON.stringify(results.at(-1)));
    done = info2.tick ?? done;
  }
  console.log(JSON.stringify({ errs: errs.slice(0, 3) }));
  await b.close();
}
fs.writeFileSync(`${out}/perf_${o.part}${o.sig ?? ''}.json`, JSON.stringify(results, null, 1));
