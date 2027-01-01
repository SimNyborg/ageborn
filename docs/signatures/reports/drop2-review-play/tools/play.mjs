// DROP2-PLAY-REVIEW: real battles on ?dev=1&sig=2&game=1 with the dev autopilot (the Balanced brain at tier V) as the
// player, a drop-2 deck, against a General at a chosen tier. Fast-forwards in chunks, centres the camera on the front
// and screenshots each chunk; logs the drop-2 events and the result.
// node play.mjs [only=id,id] [w=844] [h=390] [mode=normal|lite|reduce] [build=dev|prod] [every=400] [out=play]
import { launch, openGame } from './lib.mjs';
import fs from 'node:fs';
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const W = Number(args.w ?? 844), H = Number(args.h ?? 390), mode = args.mode ?? 'normal', build = args.build ?? 'dev';
const every = Number(args.every ?? 400), outDir = args.out ?? 'play';
const only = args.only ? args.only.split(',') : null;
fs.mkdirSync(outDir, { recursive: true });

// Decks (side 0, the player): the age's tray, drop-2 cards first. Ages not listed keep the preview save's tray.
const DECKS = {
  showpieces: { stone: ['mammoth_matriarch', 'bonker', 'pebbler'], bronze: ['hydra', 'hoplite', 'javelineer'], medieval: ['lindworm', 'footman', 'longbowman'], gunpowder: ['fusilier', 'voltigeurs', 'cuirassier', 'corsair'], industrial: ['carbineer', 'steam_driller', 'sapper', 'riveter'] },
  lineG: { gunpowder: ['fusilier', 'voltigeurs', 'grand_marshal', 'corsair'], industrial: ['carbineer', 'iron_mantlet', 'steam_golem', 'riveter'], medieval: ['lindworm', 'footman', 'longbowman'] },
  diggers: { industrial: ['sapper', 'steam_driller', 'flare_spotter', 'trench_mortar', 'riveter'], gunpowder: ['voltigeurs', 'cuirassier', 'fusilier', 'corsair'], medieval: ['lindworm', 'footman', 'longbowman'] },
  tractor: { industrial: ['steam_tractor', 'carbineer', 'riveter', 'iron_mantlet'], gunpowder: ['cuirassier', 'fusilier', 'grand_marshal', 'corsair'] },
  starter: {},
};

// Sessions: Short and Standard wars, several decks, tiers III-VII.
export const SESSIONS = [
  { id: 's1', format: 'short', deck: 'showpieces', general: 'kettle', tier: 3, seed: 11 },
  { id: 's2', format: 'short', deck: 'showpieces', general: 'ledger', tier: 5, seed: 12 },
  { id: 's3', format: 'short', deck: 'showpieces', general: 'rook', tier: 7, seed: 13 },
  { id: 's4', format: 'short.medieval', deck: 'lineG', general: 'kettle', tier: 3, seed: 21 },
  { id: 's5', format: 'short.medieval', deck: 'lineG', general: 'ledger', tier: 5, seed: 22 },
  { id: 's6', format: 'short.medieval', deck: 'diggers', general: 'twins', tier: 7, seed: 23 },
  { id: 's7', format: 'short.medieval', deck: 'diggers', general: 'boomsworth', tier: 5, seed: 24 },
  { id: 's8', format: 'short.medieval', deck: 'tractor', general: 'rook', tier: 6, seed: 25 },
  { id: 's9', format: 'standard', deck: 'showpieces', general: 'kettle', tier: 4, seed: 31 },
  { id: 's10', format: 'standard', deck: 'diggers', general: 'moss', tier: 6, seed: 32 },
  { id: 's11', format: 'standard', deck: 'lineG', general: 'twins', tier: 7, seed: 33 },
  { id: 's12', format: 'short.medieval', deck: 'starter', general: 'ledger', tier: 3, seed: 34 },
];

const b = await launch();
const { ctx, page } = await openGame(b, { build, w: W, h: H, dpr: 1, lite: mode === 'lite', reduce: mode === 'reduce' });
const summary = [];
for (const s of SESSIONS) {
  if (only && !only.includes(s.id)) continue;
  const t0 = Date.now();
  const info = await page.evaluate(({ s, deck }) => {
    const c = window.__agebornDev.controller;
    const first = c.quickBattle(s.format, 'normal');
    const base = first.setup;
    const content = base.config.content;
    const g = content.generals?.list?.[s.general];
    const pad = (a) => [...a, ...Array(7 - a.length).fill(null)].slice(0, 7);
    const sides = base.config.sides.map((side, i) => {
      if (i === 0) {
        const loadouts = { ...side.loadouts };
        for (const [age, units] of Object.entries(deck)) loadouts[age] = { ...loadouts[age], units: pad(units) };
        return { ...side, loadouts };
      }
      // the General's own War Plan for every age it has
      const loadouts = { ...side.loadouts };
      for (const [age, l] of Object.entries(g?.warPlan ?? {})) if (loadouts[age] && l.units) loadouts[age] = { ...loadouts[age], units: pad(l.units), ...(l.turrets ? { turrets: l.turrets } : {}), ...(l.powers ? { powers: { ...loadouts[age].powers, ...l.powers } } : {}) };
      return { ...side, label: s.general[0].toUpperCase() + s.general.slice(1), loadouts };
    });
    const profile = { ...base.brain.profile, generalId: s.general, tier: s.tier, ...(g?.weights ? { weights: g.weights } : {}), ...(g?.openings ? { openings: g.openings } : {}) };
    const setup = { ...base, brain: { ...base.brain, profile }, opponent: { ...base.opponent, generalId: s.general, tier: s.tier }, config: { ...base.config, seed: s.seed, sides } };
    c.setAutopilot(true);
    const bh = c.startSetup(setup);
    window.__pl = { log: [], units: {} };
    bh.session.onTick((events, sim) => {
      const st = sim.state;
      for (const ev of events) {
        let k = null;
        switch (ev.e) {
          case 'unitSpawned': window.__pl.units[ev.id] = [ev.side, ev.card]; k = ev.summoned ? null : 'spawn'; break;
          case 'statusApplied': k = ev.kind === 'burn' ? 'burn' : null; break;
          case 'attackStarted': k = ev.focus >= 4 ? 'focus4' : ev.charge ? 'chargeHit' : null; break;
          case 'backstep': k = 'backstep'; break;
          case 'tunnel': k = 'tunnel.' + ev.phase; break;
          case 'trampled': k = 'trampled'; break;
          case 'rampage': k = 'rampage'; break;
          case 'projectileFired': k = ev.spotted ? 'spotted' : null; break;
          case 'formed': k = 'formed.' + ev.kind; break;
          case 'abilityUsed': k = 'ability.' + ev.ability; break;
          case 'knockback': k = ev.spoiled ? 'spoiled' : null; break;
          case 'glanced': k = 'glanced'; break;
          default: k = null;
        }
        if (!k) continue;
        const id = ev.id ?? ev.from ?? ev.by ?? (ev.ids ? ev.ids[0] : -1);
        const u = window.__pl.units[id];
        const uu = st.units.find((x) => x.id === id); window.__pl.log.push({ k, tick: st.tick, side: ev.side ?? (u ? u[0] : null), card: u ? u[1] : (ev.card ?? null), x: uu ? Math.round(uu.x / 1000) : (ev.x !== undefined ? Math.round(ev.x / 1000) : null) });
      }
    });
    return { general: g ? 'found' : 'missing', weights: !!g?.weights, format: bh.setup.config.format, seed: bh.setup.config.seed };
  }, { s, deck: DECKS[s.deck] });
  await page.evaluate(async () => { const r = window.__agebornDev.controller.route.peek(); const a = r.battle?.session.artReady(); if (a) await a; });
  let shot = 0;
  let ended = null;
  const seen = new Set();
  const TELLS = ['burn', 'focus4', 'backstep', 'tunnel.under', 'tunnel.surfacing', 'trampled', 'rampage', 'spotted', 'formed.firingLine', 'formed.square', 'formed.shieldWall', 'formed.wedge', 'formed.phalanx', 'ability.periodicShieldAura', 'spoiled', 'chargeHit'];
  let lastPeriodic = 0;
  for (let i = 0; i < 2000; i++) {
    await page.evaluate((t) => window.__agebornDev.fastForward(t), 10);
    const st = await page.evaluate(() => {
      const r = window.__agebornDev.controller.route.peek();
      const sim = r.battle?.session.sim;
      if (!sim) return { gone: true };
      const s = sim.state;
      const mine = s.units.filter((u) => u.side === 0).map((u) => u.x / 1000);
      const theirs = s.units.filter((u) => u.side === 1).map((u) => u.x / 1000);
      const front = mine.length && theirs.length ? (Math.max(...mine) + Math.min(...theirs)) / 2 : 1000;
      return { tick: s.tick, outcome: s.outcome, front: Math.round(front), hp: s.sides.map((x) => Math.round((x.baseHp * 100) / x.baseMaxHp)) };
    });
    if (st.gone) { ended = st; break; }
    const fresh = await page.evaluate(({ tells, seen }) => window.__pl.log.filter((r) => tells.includes(r.k) && !seen.includes(r.side + r.k)), { tells: TELLS, seen: [...seen] });
    let snap = null;
    if (fresh.length > 0) { const f = fresh[0]; for (const r of fresh) seen.add(r.side + r.k); snap = { x: f.x ?? st.front, tag: `${f.side}-${f.k}-${f.card}` }; }
    else if (st.tick - lastPeriodic >= every) snap = { x: st.front, tag: 'front' };
    if (snap) {
      if (snap.tag === 'front') lastPeriodic = st.tick;
      await page.evaluate((x) => window.__agebornDev.view().cameraCommand({ t: 'center', x }), Math.max(300, Math.min(1700, snap.x)));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${outDir}/${s.id}-${W}-${mode}-${String(shot).padStart(2, '0')}-t${st.tick}-${snap.tag}.png` });
      shot++;
    }
    if (st.outcome) { ended = st; break; }
  }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${outDir}/${s.id}-${W}-${mode}-zz-end.png` });
  const log = await page.evaluate(() => window.__pl.log);
  const counts = {};
  for (const r of log) { const key = `${r.side}:${r.k}${r.k === 'spawn' ? '.' + r.card : ''}`; counts[key] = (counts[key] ?? 0) + 1; }
  const row = { ...s, info, ended, counts, ms: Date.now() - t0 };
  summary.push(row);
  console.log(JSON.stringify({ id: s.id, ended, ms: row.ms }));
}
fs.writeFileSync(`${outDir}/summary-${W}-${mode}${only ? '-' + only.join('_') : ''}.json`, JSON.stringify(summary, null, 1));
await ctx.close();
await b.close();
