// REVIEW job 9 probe: the real game on drop 1 (?dev=1&sig=1&game=1) with a save that owns every card.
// Exports open(page opts) helpers; run directly for a smoke: node game.mjs OUTDIR
import { chromium } from 'playwright';
import fs from 'node:fs';
export async function launch({ vw = 844, vh = 390, dpr = 1, sig = 1, port = 5173, extra = '' } = {}) {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: dpr, hasTouch: false });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${port}/?dev=1${sig ? `&sig=${sig}` : ''}&game=1${extra}`);
  await p.waitForFunction(() => window.__agebornDev !== undefined, null, { timeout: 60000 });
  await p.evaluate(() => {
    const c = window.__agebornDev.controller;
    const content = c.services.content;
    const s = c.save.peek();
    const collection = { ...s.collection };
    for (const u of Object.values(content.units)) if (!u.hidden) collection[u.id] = { level: 7, copies: 3, isNew: false, foil: 'none' };
    for (const t of Object.values(content.turrets)) collection[t.id] = { level: 7, copies: 3, isNew: false, foil: 'none' };
    for (const t of Object.values(content.powers)) collection[t.id] = { level: 7, copies: 3, isNew: false, foil: 'none' };
    const wp = s.warPath;
    const warPath = { ...wp, legacy: true, stars: { ...wp.stars, 'wp.stone.l01': 1, 'wp.stone.l02': 1 } };
    const flags = { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true };
    c.setSave({ ...s, collection, warPath, tutorial: { ...s.tutorial, step: 4 }, matchesPlayed: Math.max(30, s.matchesPlayed), trophies: { ...s.trophies, current: 1500, best: 1500 }, flags }, { immediate: true });
    c.showTitle();
  });
  await p.waitForTimeout(1500);
  return { b, ctx, p, errs };
}
/** Starts a match: my loadouts per age, the General, tier, format, seed; autopilot plays my side when asked. */
export async function startMatch(p, o) {
  return p.evaluate(async (o) => {
    const c = window.__agebornDev.controller;
    const content = c.services.content;
    const ms = await import('/src/app/matchSetup.ts');
    const opp = ms.generalOpponent(content, { generalId: o.general ?? 'balanced', displayName: o.name ?? 'AI', tier: o.tier ?? 4, level: o.level ?? 7, format: o.format ?? 'short', seed: o.seed ?? 1 });
    const setup = ms.matchSetupFor(c.save.peek(), opp, 'skirmish', content, { standardLevels: true });
    const fill = (units) => ({ units: [...units, null, null, null, null, null, null, null].slice(0, 7), turrets: [null, null], powers: { home: null, field: null }, fort: null });
    const base = (side, ages) => { for (const [age, units] of Object.entries(ages)) { const old = side.loadouts[age]; side.loadouts[age] = old && !o.bare ? { ...old, units: fill(units).units } : fill(units); } };
    if (o.mine) base(setup.config.sides[0], o.mine);
    if (o.theirs) base(setup.config.sides[1], o.theirs);
    setup.config.sides[1].levels = { ...setup.config.sides[0].levels };
    c.setAutopilot(!!o.autopilot);
    const battle = c.startSetup({ ...setup, script: null });
    // log every sim event of interest
    window.__rev = { ev: [], counts: {}, cmds: [] };
    const sim = battle.session.sim;
    const step = sim.step.bind(sim);
    sim.step = (cmds) => {
      for (const cmd of cmds) window.__rev.cmds.push({ tick: sim.state.tick, ...cmd });
      const out = step(cmds);
      for (const e of out) {
        window.__rev.counts[e.e] = (window.__rev.counts[e.e] ?? 0) + 1;
        if (['charged', 'formed', 'unformed', 'glanced', 'raidPast', 'plundered', 'testudo', 'abilityUsed', 'stanceChanged', 'matchEnded', 'spawned', 'ageUp', 'unitSpawned'].includes(e.e) || (e.e === 'attackStarted' && (e.charge || e.shove))) window.__rev.ev.push(e);
      }
      return out;
    };
    return { format: setup.config.format, ages: Object.keys(setup.config.sides[0].loadouts), mine: setup.config.sides[0].loadouts, theirs: setup.config.sides[1].loadouts };
  }, o);
}
export const tick = (p) => p.evaluate(() => { const r = window.__agebornDev.controller.route.peek(); return r.battle?.session.sim.state.tick ?? -1; });
if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const { b, p, errs } = await launch();
  await p.screenshot({ path: `${out}/home.png` });
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
}
