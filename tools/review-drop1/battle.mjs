// REVIEW job 9: a real drop-1 battle on screen, the player's side played by the dev autopilot (tier V Balanced)
// with my plan, against a General at a tier. Screenshots every `every` ms, events with times, captions seen.
// node battle.mjs OUT NAME '{"general":"kettle","tier":7,"seed":1,"format":"short","speed":1,"every":1000,"maxMs":540000,"mine":{...}}'
import fs from 'node:fs';
import { launch, startMatch } from './game.mjs';
const [out, name, json] = process.argv.slice(2);
const o = JSON.parse(json);
const dir = `${out}/${name}`; fs.mkdirSync(dir, { recursive: true });
const { b, p, errs } = await launch({ vw: o.vw ?? 844, vh: o.vh ?? 390, dpr: o.dpr ?? 1, extra: o.extra ?? '' });
const PLAN = {
  stone: ['hide_shield', 'pebbler', 'tuskback', 'bonker', 'spear_hunter', 'boulder_hurler', 'elk_chieftain'],
  bronze: ['shield_bearer', 'hoplite', 'phalangite', 'war_chariot', 'belly_bowman', 'legion', 'aulos_piper'],
  medieval: ['footman', 'pikeman', 'destrier_knight', 'crossbowman', 'flailman', 'herald', 'mangonel_cart'],
};
const info = await startMatch(p, { autopilot: true, mine: o.mine ?? PLAN, ...o });
fs.writeFileSync(`${dir}/setup.json`, JSON.stringify(info, null, 1));
await p.evaluate((s) => { const r = window.__agebornDev.controller.route.peek(); r.battle?.session.setSpeed?.(s); }, o.speed ?? 1);
const t0 = Date.now(); let n = 0; const caps = []; let lastCap = '';
const shotsLog = [];
while (Date.now() - t0 < (o.maxMs ?? 540000)) {
  const st = await p.evaluate(() => {
    const c = window.__agebornDev.controller; const r = c.route.peek();
    const bt = r.battle; const prompt = bt?.prompt?.peek?.();
    return { route: r.id, tick: bt?.session.sim.state.tick ?? -1, prompt: prompt?.textKey ?? null, units: bt ? bt.session.sim.state.units.length : 0 };
  });
  if (st.prompt && st.prompt !== lastCap) { caps.push({ ms: Date.now() - t0, ...st }); lastCap = st.prompt; await p.screenshot({ path: `${dir}/cap_${caps.length}.png` }); }
  if (!st.prompt) lastCap = '';
  if (st.route !== 'battle') { await p.screenshot({ path: `${dir}/end.png` }); break; }
  const f = `s${String(n++).padStart(4, '0')}_t${st.tick}.jpg`;
  await p.screenshot({ path: `${dir}/${f}`, type: 'jpeg', quality: 80 });
  shotsLog.push({ f, ...st });
  await p.waitForTimeout(o.every ?? 1000);
}
const rev = await p.evaluate(() => window.__rev);
fs.writeFileSync(`${dir}/events.json`, JSON.stringify(rev));
fs.writeFileSync(`${dir}/shots.json`, JSON.stringify(shotsLog));
fs.writeFileSync(`${dir}/captions.json`, JSON.stringify(caps));
console.log(JSON.stringify({ name, shots: n, caps, counts: rev.counts, errs: errs.slice(0, 5) }));
await b.close();
