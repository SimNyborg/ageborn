/**
 * The Mint (queue item 42, `docs/design-history/item42-gold-building.md` addendum A3), on the Mint content behind
 * the `LIVE_MINT` switch: placement on Home pads, the scaffold, the payout grid (25 gold every 10 s from completion,
 * ten times), closing with no bounty, the gold-only kill bounty, no decay before Siege, the Siege stop and crumble,
 * flat gold (no Overdrive doubling, no research), Engineers' scaffold, the one-fort cap, the observation, hashing
 * and determinism; and that the switch off changes nothing.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CardId, MatchConfig, SideConfig, SimEvent } from '@/contracts';
import { unmergedContent } from '@/content/drops';
import { LIVE_MINT, MINT_IDS, mintContentFor } from '@/content/mint';
import { LANE_MLU, MILLI } from '@/core';
import { createSim } from '../createSim';
import { devGrantResearch, devPlaceFort, devSetGold, devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { buildReplay, verifyReplay } from '../replay';
import { matchConfig, sideConfig, Stamper } from './helpers';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const liveContent = unmergedContent();

const mintContent = mintContentFor({ unmerged: true });

const READY = 400; // the Fort slot is first ready at 0:20
const SCAFFOLD = 100; // 5 s
const EVERY = 200; // 10 s between payouts
const PAYOUTS = 10;
const foeP = (p: number): number => LANE_MLU / MILLI - p;

function withFort(s: SideConfig, fort: Partial<Record<AgeId, CardId>>): SideConfig {
  const loadouts = { ...s.loadouts };
  for (const age of Object.keys(loadouts) as AgeId[]) {
    const l = loadouts[age];
    if (l) loadouts[age] = { ...l, fort: fort[age] ?? null };
  }
  return { ...s, loadouts };
}

function config(o: { fort?: CardId; foeFort?: CardId; clock?: boolean; format?: MatchConfig['format']; seed?: number } = {}): MatchConfig {
  const fort = o.fort ?? 'gold_sluice';
  return matchConfig({
    content: mintContent,
    seed: o.seed ?? 7,
    format: o.format ?? 'full',
    sides: [
      withFort(sideConfig(mintContent), { stone: fort }),
      withFort(sideConfig(mintContent, { isBot: true, label: 'AI Test' }), { stone: o.foeFort ?? fort }),
    ],
    ...(o.clock ? {} : { training: { noClock: true } }),
  });
}

function mintSim(o: Parameters<typeof config>[0] = {}) {
  const sim = createSim(config(o));
  return { sim, st: new Stamper(sim), ctx: simCtx(sim) };
}

const rejection = (ev: readonly SimEvent[]): string | null => {
  const r = ev.find((e) => e.e === 'commandRejected');
  return r && r.e === 'commandRejected' ? r.reason : null;
};

const mintGold = (ev: readonly SimEvent[], side: 0 | 1 = 0): Extract<SimEvent, { e: 'goldEarned' }>[] =>
  ev.filter((e): e is Extract<SimEvent, { e: 'goldEarned' }> => e.e === 'goldEarned' && e.reason === 'mint' && e.side === side);

function mints(ctx: ReturnType<typeof simCtx>, side: 0 | 1 = 0) {
  return ctx.s.units.filter((u) => u.fort?.kind === 'mint' && u.side === side);
}

describe('the switch (LIVE_MINT off)', () => {
  it('the live content holds no Mint, and every other fort is the same card in both contents', () => {
    expect(LIVE_MINT).toBe(false);
    const live = Object.values(liveContent.forts);
    expect(live.some((f) => f.fortKind === 'mint' || f.mint !== undefined)).toBe(false);
    for (const id of MINT_IDS) {
      expect(liveContent.forts[id]).toBeUndefined();
      expect(liveContent.units[id]).toBeUndefined();
    }
    for (const f of live) expect(mintContent.forts[f.id]).toEqual(f);
    for (const u of Object.values(liveContent.units)) expect(mintContent.units[u.id]).toEqual(u);
    expect(mintContent.hash).not.toBe(liveContent.hash);
    // one Mint per age, every age of the live content
    expect(MINT_IDS.length).toBe(liveContent.order.ages.length);
    for (const age of liveContent.order.ages) expect(Object.values(mintContent.forts).filter((f) => f.age === age && f.fortKind === 'mint')).toHaveLength(1);
  });

  it('a live match never takes a Mint branch: no Mint state, no Mint gold, the same hash on the Mint content without a Mint', () => {
    // The same seed and plans with walls on both contents: the Mint content's extra cards change nothing in play.
    const run = (c: typeof liveContent) => {
      const cfg = matchConfig({
        content: c,
        seed: 11,
        format: 'short',
        sides: [withFort(sideConfig(c), { stone: 'palisade' }), withFort(sideConfig(c, { isBot: true, label: 'AI Test' }), { stone: 'palisade' })],
      });
      const sim = createSim(cfg);
      const st = new Stamper(sim);
      const ev: SimEvent[] = [];
      for (let t = 0; t < 1500; t++) ev.push(...st.step(...(t === READY ? [{ t: 'fort' as const, side: 0 as const, pad: 1 as const }] : [])));
      return { hash: hashState(simCtx(sim).s), ev };
    };
    const a = run(liveContent);
    const b = run(mintContent);
    expect(a.hash).toBe(b.hash);
    expect(a.ev.some((e) => e.e === 'fortEmptied' || (e.e === 'goldEarned' && e.reason === 'mint'))).toBe(false);
  });
});

describe('the Mint card (addendum A3)', () => {
  it('compiles per age: Rare, 150 gold, 3 pop, 0.5 × the Heavy Common, Home pads, 25 every 10 s ten times, no kill XP', () => {
    for (const id of MINT_IDS) {
      const f = mintContent.forts[id];
      expect(f).toMatchObject({ fortKind: 'mint', rarity: 'rare', cost: 150, pop: 3, size: 'medium', pads: 'home', mint: { goldPerPayout: 25, everyMs: 10000, payouts: 10, bountyXpBp: 0 } });
      const heavy = Object.values(mintContent.units).find((u) => u.age === f?.age && u.group === 'heavy' && u.rarity === 'common' && u.starter === true);
      expect(f?.hp).toBe(Math.trunc(((heavy?.hp ?? 0) * 5000) / 10000));
      expect(mintContent.units[id]).toMatchObject({ hidden: true, fort: { kind: 'mint' }, pop: 3, attacks: [] });
    }
    expect(mintContent.forts.gold_sluice?.hp).toBe(280);
  });
});

describe('placing a Mint', () => {
  it('Home pads only; pays 150, reserves 3 pop, raises a scaffold at 50% HP with the purse full', () => {
    const { sim, st, ctx } = mintSim();
    devSetGold(sim, 0, 1000);
    stepN(sim, READY);
    expect(rejection(st.step({ t: 'fort', side: 0, pad: 3 }))).toBe('fortPadKind');
    const pop = ctx.s.sides[0].pop;
    const ev = st.step({ t: 'fort', side: 0, pad: 0 });
    expect(rejection(ev)).toBeNull();
    expect(ev.find((e) => e.e === 'fortPlaced')).toMatchObject({ card: 'gold_sluice', pad: 0, cost: 150 });
    expect(ctx.s.sides[0].pop).toBe(pop + 3);
    const m = mints(ctx)[0];
    expect(m?.fort).toMatchObject({ kind: 'mint', done: false, mintLeft: PAYOUTS });
    expect(m?.hp).toBe(140 * 100);
  });

  it('one fort up at a time: a Mint blocks a second placement until it closes', () => {
    const { sim, st } = mintSim();
    devSetGold(sim, 0, 2000);
    stepN(sim, READY);
    expect(rejection(st.step({ t: 'fort', side: 0, pad: 0 }))).toBeNull();
    stepN(sim, 500);
    expect(rejection(st.step({ t: 'fort', side: 0, pad: 1 }))).toBe('fortMax');
  });
});

describe('the payout grid', () => {
  it('pays 25 gold every 10 s from completion, ten times, at the Mint, then closes with no bounty and frees its pop and pad', () => {
    const { sim, st, ctx } = mintSim();
    devSetGold(sim, 0, 1000);
    stepN(sim, READY);
    st.step({ t: 'fort', side: 0, pad: 0 });
    const placed = ctx.s.tick;
    const id = mints(ctx)[0]?.id as number;
    const pop = ctx.s.sides[0].pop;
    const ev: { tick: number; e: SimEvent }[] = [];
    for (let t = 0; t < SCAFFOLD + EVERY * PAYOUTS + 5; t++) for (const e of st.step()) ev.push({ tick: ctx.s.tick, e });
    const pays = ev.filter((x) => x.e.e === 'goldEarned' && x.e.reason === 'mint');
    expect(pays).toHaveLength(PAYOUTS);
    const done = placed + SCAFFOLD;
    pays.forEach((x, i) => {
      expect(x.tick).toBe(done + EVERY * (i + 1));
      expect(x.e).toMatchObject({ side: 0, amount: 25 * MILLI, x: 160 * MILLI });
    });
    // the 6th payout, 60 s after completion, returns the price (payback)
    expect((pays[5]?.tick ?? 0) - done).toBe(1200);
    const closed = ev.find((x) => x.e.e === 'fortEmptied');
    expect(closed?.e).toEqual({ e: 'fortEmptied', id, tick: closed?.tick });
    expect(closed?.tick).toBe(pays[9]?.tick);
    const died = ev.find((x) => x.e.e === 'died' && x.e.id === id)?.e;
    expect(died).toMatchObject({ killerSide: null, bountyGold: 0, bountyXp: 0, killerKind: 'decay' });
    expect(ev.some((x) => x.e.e === 'goldEarned' && x.e.side === 1 && x.e.reason === 'bounty')).toBe(false);
    expect(mints(ctx)).toHaveLength(0);
    expect(ctx.s.sides[0].pop).toBe(pop - 3);
    // the next one may go up at once on the same pad (the 25 s recharge is long done)
    expect(rejection(st.step({ t: 'fort', side: 0, pad: 0 }))).toBeNull();
  });

  it('gold is flat: Overdrive does not double it, and no research raises it', () => {
    const { sim, ctx } = mintSim();
    devGrantResearch(sim, 0, 'economy.granary');
    devGrantResearch(sim, 0, 'economy.market');
    devPlaceFort(sim, 0, 'gold_sluice', { pad: 0, done: true });
    ctx.s.phase = 'overdrive';
    const pays = mintGold(stepN(sim, EVERY * 3));
    expect(pays.map((e) => e.amount)).toEqual([25 * MILLI, 25 * MILLI, 25 * MILLI]);
  });

  it('a Mint never decays before Siege', () => {
    const { sim, ctx } = mintSim();
    devPlaceFort(sim, 0, 'gold_sluice', { pad: 0, done: true });
    const m = mints(ctx)[0];
    const hp = m?.hp;
    stepN(sim, EVERY * 9 + 100);
    expect(mints(ctx)[0]?.hp).toBe(hp);
  });

  it('Engineers shorten the scaffold to 3 s, so the grid starts 2 s earlier', () => {
    const { sim, st, ctx } = mintSim();
    devGrantResearch(sim, 0, 'defences.engineers');
    devSetGold(sim, 0, 1000);
    stepN(sim, READY);
    st.step({ t: 'fort', side: 0, pad: 0 });
    const placed = ctx.s.tick;
    const ev: { tick: number; e: SimEvent }[] = [];
    for (let t = 0; t < 60 + EVERY + 2; t++) for (const e of st.step()) ev.push({ tick: ctx.s.tick, e });
    expect(ev.find((x) => x.e.e === 'goldEarned' && x.e.reason === 'mint')?.tick).toBe(placed + 60 + EVERY);
  });
});

describe('destroyed and Siege', () => {
  it('the killer gets 75 gold and no XP; the owner no loss XP; no more payouts', () => {
    const { sim, ctx } = mintSim();
    const id = devPlaceFort(sim, 0, 'gold_sluice', { pad: 0, done: true });
    // a Tuskback (Heavy, ×2 vs structures) walks into it
    devSpawn(sim, 1, 'tuskback', { p: foeP(260) });
    const ev = stepN(sim, 600);
    const died = ev.find((e) => e.e === 'died' && e.id === id);
    expect(died).toMatchObject({ killerSide: 1, bountyGold: 75 * MILLI, bountyXp: 0 });
    expect(ev.some((e) => e.e === 'xpEarned' && e.side === 1 && e.reason === 'kill')).toBe(false);
    expect(ev.some((e) => e.e === 'fortEmptied')).toBe(false);
    const fell = ev.indexOf(died as SimEvent);
    expect(mintGold(ev.slice(fell))).toHaveLength(0);
    expect(mints(ctx)).toHaveLength(0);
  });

  it('Siege: no payout from its first tick, no placing, and the Mint crumbles like any fort', () => {
    const { sim, st, ctx } = mintSim({ clock: true, format: 'short' });
    const siege = ctx.siegeTick as number;
    stepN(sim, siege - 250);
    devPlaceFort(sim, 0, 'gold_sluice', { pad: 0, done: true });
    // one payout at Siege − 50 ticks, the next would fall in Siege
    const before = mintGold(stepN(sim, 249));
    expect(ctx.s.phase).not.toBe('siege');
    const hpAtSiege = mints(ctx)[0]?.hp as number;
    const after: SimEvent[] = [];
    while (ctx.s.tick < siege + 1100 && !sim.state.outcome) after.push(...st.step());
    expect(before).toHaveLength(1);
    expect(mintGold(after)).toHaveLength(0);
    // crumbled within 50 s of Siege (−2% a second), or broken sooner
    expect(mints(ctx)).toHaveLength(0);
    expect(hpAtSiege).toBeGreaterThan(0);
    // placing in Siege is refused
    if (!sim.state.outcome) {
      devSetGold(sim, 0, 1000);
      expect(rejection(st.step({ t: 'fort', side: 0, pad: 1 }))).toBe('fortSiege');
    }
  });

  it('a payout due on the Siege start tick is not paid', () => {
    const { sim, ctx } = mintSim({ clock: true, format: 'short' });
    const siege = ctx.siegeTick as number;
    stepN(sim, siege - EVERY);
    devPlaceFort(sim, 0, 'gold_sluice', { pad: 0, done: true });
    const m = mints(ctx)[0];
    expect(m?.fort?.mintNextTick).toBe(siege);
    const ev = stepN(sim, EVERY + 5);
    expect(mintGold(ev)).toHaveLength(0);
  });
});

describe('observation, hash and determinism', () => {
  it('both sides see the purse and the next payout', () => {
    const { sim } = mintSim();
    devPlaceFort(sim, 0, 'gold_sluice', { pad: 0, done: true });
    stepN(sim, EVERY + 50);
    const mine = sim.observe(0).units.find((u) => u.fort === 'mint');
    const theirs = sim.observe(1).units.find((u) => u.fort === 'mint');
    expect(mine).toMatchObject({ mintLeft: PAYOUTS - 1, mintInTicks: EVERY - 50 });
    expect(theirs).toMatchObject({ mintLeft: PAYOUTS - 1, mintInTicks: EVERY - 50 });
    expect(sim.observe(0).units.filter((u) => u.fort && u.fort !== 'mint').every((u) => u.mintLeft === undefined)).toBe(true);
  });

  it('the purse is hashed', () => {
    const { sim, ctx } = mintSim();
    devPlaceFort(sim, 0, 'gold_sluice', { pad: 0, done: true });
    const h = hashState(ctx.s);
    const m = mints(ctx)[0];
    if (m?.fort) m.fort.mintLeft = 3;
    expect(hashState(ctx.s)).not.toBe(h);
  });

  it('a match with Mints played to its end replays to the same hash', () => {
    const play = () => {
      const sim = createSim(config({ clock: true, format: 'short', seed: 21 }));
      const st = new Stamper(sim);
      let placed = 0;
      while (!sim.state.outcome && sim.state.tick < 20000) {
        const t = sim.state.tick;
        // both sides place a Mint whenever the rules allow (the commands are refused otherwise)
        const cmds = t % 100 === 0 && t >= READY ? [{ t: 'fort' as const, side: 0 as const, pad: 0 as const }, { t: 'fort' as const, side: 1 as const, pad: 1 as const }] : [];
        for (const e of st.step(...cmds)) if (e.e === 'fortPlaced') placed++;
      }
      return { sim, placed };
    };
    const a = play();
    expect(a.sim.state.outcome).not.toBeNull();
    expect(a.placed).toBeGreaterThan(2);
    const r = buildReplay(a.sim);
    expect(verifyReplay(r, mintContent).ok).toBe(true);
    expect(play().sim.state.hashes).toEqual(a.sim.state.hashes);
  });
});
