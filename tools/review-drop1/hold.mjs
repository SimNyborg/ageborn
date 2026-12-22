// REVIEW job 9: "Hold, then Charge" played by a script in the real game (drop 1), against a General.
// Trains a fixed order while holding at the flag, then calls Charge once `release` troops stand; screenshots every
// `every` ms. node hold.mjs OUT NAME '{"general":"moss","tier":7,"seed":3,"order":[0,0,4,2,2,3,1,1],"release":8,"holdP":800}'
import fs from 'node:fs';
import { launch, startMatch } from './game.mjs';
const [out, name, json] = process.argv.slice(2);
const o = JSON.parse(json);
const dir = `${out}/${name}`; fs.mkdirSync(dir, { recursive: true });
const { b, p, errs } = await launch({ vw: 844, vh: 390, dpr: o.dpr ?? 1 });
const mine = o.mine ?? { stone: ['hide_shield', 'pebbler', 'tuskback', 'bonker', 'spear_hunter', 'boulder_hurler', 'elk_chieftain'] };
await startMatch(p, { autopilot: false, mine, general: o.general, tier: o.tier, seed: o.seed, format: o.format ?? 'w1.stone' });
await p.evaluate((o) => {
  const c = window.__agebornDev.controller;
  const bt = c.route.peek().battle; const s = bt.session;
  let i = 0, released = false, held = false; window.__hold = { log: [] };
  const iv = setInterval(() => {
    const r = c.route.peek(); if (r.id !== 'battle') { clearInterval(iv); return; }
    const st = s.sim.state; const me = st.sides[0];
    if (!held && st.tick > 5) { s.issue({ t: 'stance', side: 0, mode: 'hold', holdP: o.holdP ?? 800 }); held = true; window.__hold.log.push({ tick: st.tick, a: 'hold' }); }
    const slot = o.order[i % o.order.length];
    const age = s.sim.config.content.formats[s.sim.config.format].ages[me.ageIndex];
    const card = s.sim.config.sides[0].loadouts[age]?.units[slot];
    const cost = card ? s.sim.config.content.units[card].cost : 9999;
    if (me.queue.length < 2 && me.gold >= cost) { s.issue({ t: 'train', side: 0, slot }); i++; }
    const mineAlive = st.units.filter((u) => u.side === 0 && u.hp > 0).length;
    const chargers = st.units.filter((u) => u.side === 0 && u.hp > 0 && (s.sim.config.content.units[u.card]?.formation === 'charger')).length;
    if (!released && mineAlive >= o.release && chargers >= (o.chargers ?? 0)) { s.issue({ t: 'stance', side: 0, mode: 'charge' }); released = true; window.__hold.log.push({ tick: st.tick, a: 'charge', mineAlive }); }
    if (released && mineAlive <= 2 && o.rehold) { s.issue({ t: 'stance', side: 0, mode: 'hold', holdP: o.holdP ?? 800 }); released = false; window.__hold.log.push({ tick: st.tick, a: 'rehold' }); }
  }, 250);
}, o);
const t0 = Date.now(); let n = 0;
while (Date.now() - t0 < (o.maxMs ?? 150000)) {
  const st = await p.evaluate(() => { const r = window.__agebornDev.controller.route.peek(); return { route: r.id, tick: r.battle?.session.sim.state.tick ?? -1 }; });
  if (st.route !== 'battle') break;
  await p.screenshot({ path: `${dir}/s${String(n++).padStart(4, '0')}_t${st.tick}.jpg`, type: 'jpeg', quality: 85 });
  await p.waitForTimeout(o.every ?? 700);
}
const rev = await p.evaluate(() => ({ ...window.__rev, hold: window.__hold }));
fs.writeFileSync(`${dir}/events.json`, JSON.stringify(rev));
console.log(JSON.stringify({ name, shots: n, hold: rev.hold.log, counts: rev.counts, errs: errs.slice(0, 5) }));
await b.close();
