/**
 * Turret paths and War Council III behind the `upgradePaths` switch (queue item 12 prototype;
 * `docs/design-history/item12-upgrade-paths.md` addendum A.2-A.4). The rule tests run on the live content with the
 * overlay (`withUpgradePaths`), Short format (window of 3 ages: ranks open at ages 0, 1 and 2). The switch-off tests
 * check that content without the overlay keeps every live rule.
 */
import { describe, expect, it } from 'vitest';
import type { CardId, CompiledContent, Command, MatchConfig, Observation, SimEvent } from '@/contracts';
import { content as live } from '@/content';
import { LIVE_UPGRADE_PATHS, hasUpgradePaths, withUpgradePaths } from '@/content/upgradePaths';
import { createSim } from '../createSim';
import { devGrantResearch, devPlaceTurret, devSetBaseBp, devSetGold, devSetPower, devSetXp, devSpawn, simCtx, stepN, unitById } from '../debug';
import { hashState } from '../hashState';
import { pathStructure, pathTypeModBp, turretRankPrice } from '../paths';
import type { Impact } from '../state';
import { L, matchConfig, ofKind, runMatch, scriptedPlayer, sideConfig, Stamper, STRATEGIES } from './helpers';

const PATHS = withUpgradePaths(live) as CompiledContent;

function pathCfg(o: Partial<MatchConfig> = {}): MatchConfig {
  const c = (o.content ?? PATHS) as CompiledContent;
  return matchConfig({ content: c, format: 'short', training: { noClock: true }, sides: [sideConfig(c), sideConfig(c, { isBot: true })], ...o });
}

function pathSim(o: Partial<MatchConfig> = {}) {
  return createSim(pathCfg(o));
}

const RANK = (mount: 0 | 1 | 2 | 3 = 0, branch?: 0 | 1): Command => ({ t: 'turretRank', side: 0, mount, ...(branch !== undefined ? { branch } : {}) });

function rejected(ev: readonly SimEvent[]): string | undefined {
  return ofKind(ev, 'commandRejected')[0]?.reason;
}

/** Ranks the turret on mount 0 up to `rank`, raising the side's age as the window needs. Returns the stamper. */
function rankTo(sim: ReturnType<typeof pathSim>, rank: number, branch: 0 | 1 = 0): Stamper {
  const st = new Stamper(sim);
  for (let r = 1; r <= rank; r += 1) {
    const ctx = simCtx(sim);
    if (ctx.s.sides[0].ageIndex < r - 1) {
      ctx.s.sides[0].ageIndex = r - 1;
      ctx.s.sides[1].ageIndex = r - 1;
    }
    devSetGold(sim, 0, 2000);
    const ev = st.step(RANK(0, r === 3 ? branch : undefined));
    expect(rejected(ev)).toBeUndefined();
    stepN(sim, 25);
  }
  return st;
}

/** Steps until the side-0 turret on mount 0 hits `id`; returns the hit's damage (centi) or −1. */
function nextTurretHit(sim: ReturnType<typeof pathSim>, id: number, max = 400): number {
  for (let i = 0; i < max; i += 1) {
    const hit = ofKind(sim.step([]), 'hit').find((h) => h.targetId === id && h.sourceId < 0);
    if (hit) return hit.damage;
  }
  return -1;
}

/** A target at 150 lu in front of the side-0 base, so turrets reach it and it does not walk into the base at once. */
function target(sim: ReturnType<typeof pathSim>, card: CardId): number {
  const u = devSpawn(sim, 1, card, { p: L - 260 });
  const rt = unitById(sim, u.id);
  if (rt) {
    rt.hp = rt.maxHp * 50;
    rt.maxHp = rt.hp;
  }
  return u.id;
}

describe('upgradePaths switch: off in the live game, inert without the overlay', () => {
  it('is off, and the live content has no turret paths and its own War Council', () => {
    expect(LIVE_UPGRADE_PATHS).toBe(false);
    expect(hasUpgradePaths(live)).toBe(false);
    expect((live as { turretPaths?: unknown }).turretPaths).toBeUndefined();
    expect(live.research.picks.some((p) => p.rank === 3 && p.track === 'troops')).toBe(false);
  });

  it('the overlay has its own hash and leaves the live content as it was; applying it twice returns the same object', () => {
    const before = live.hash;
    expect(PATHS.hash).not.toBe(live.hash);
    expect(PATHS.hash).toMatch(/^[0-9a-f]{8}$/);
    expect(withUpgradePaths(live)).toBe(PATHS);
    expect(withUpgradePaths(PATHS as never)).toBe(PATHS);
    expect(live.hash).toBe(before);
    expect(Object.isFrozen(PATHS)).toBe(true);
  });

  it('live content rejects turretRank as noTurret and creates no path state; the state hash is unchanged by the attempt', () => {
    const base = createSim(matchConfig({ content: live, format: 'short', training: { noClock: true }, sides: [sideConfig(live), sideConfig(live, { isBot: true })] }));
    const probe = createSim(matchConfig({ content: live, format: 'short', training: { noClock: true }, sides: [sideConfig(live), sideConfig(live, { isBot: true })] }));
    devPlaceTurret(base, 0, 0, 'rock_tosser');
    devPlaceTurret(probe, 0, 0, 'rock_tosser');
    devSetGold(base, 0, 1000);
    devSetGold(probe, 0, 1000);
    const st = new Stamper(probe);
    expect(rejected(st.step(RANK(0)))).toBe('noTurret');
    base.step([]);
    expect(simCtx(probe).s.sides[0].turrets[0]?.path).toBeUndefined();
    expect(probe.state.sides[0].gold).toBe(base.state.sides[0].gold);
    expect(hashState(simCtx(probe).s)).toBe(hashState(simCtx(base).s));
  });

  it('a whole match on live content plays the same with the paths code present (no path fields appear)', () => {
    const cfg = matchConfig({ content: live, format: 'short', seed: 7, sides: [sideConfig(live), sideConfig(live, { isBot: true })] });
    const r = runMatch(cfg, [scriptedPlayer(live, 0, 7, STRATEGIES.balanced!), scriptedPlayer(live, 1, 7, STRATEGIES.turtle!)], { maxTicks: 6000 });
    const s = simCtx(r.sim).s;
    for (const side of s.sides) {
      expect(side.fx.path).toBeNull();
      expect(side.miracleAge).toBeUndefined();
      for (const t of side.turrets) expect(t?.path).toBeUndefined();
    }
    for (const u of s.units) expect(u.fx?.path ?? null).toBeNull();
  });
});

describe('turret paths: the turretRank command (addendum A.3-A.4)', () => {
  it('rank I costs 100 gold at once, emits turretRanked and refits for 1 s with no shot', () => {
    const sim = pathSim();
    devPlaceTurret(sim, 0, 0, 'rock_tosser');
    devSetGold(sim, 0, 1000);
    const st = new Stamper(sim);
    const ev = st.step(RANK(0));
    expect(ofKind(ev, 'turretRanked')[0]).toMatchObject({ side: 0, mount: 0, rank: 1, branch: -1, cost: 100000 });
    const t = simCtx(sim).s.sides[0].turrets[0]!;
    expect(t.path).toMatchObject({ rank: 1, branch: -1, rankPaid: 100000 });
    expect(t.path!.refitUntil - sim.state.tick).toBe(20 - 0);
    const id = target(sim, 'bonker');
    const fired: number[] = [];
    for (let i = 0; i < 60; i += 1) if (ofKind(sim.step([]), 'turretFired').some((f) => f.side === 0 && f.mount === 0)) fired.push(sim.state.tick);
    expect(fired.length).toBeGreaterThan(0);
    expect(fired[0]).toBeGreaterThanOrEqual(t.path!.refitUntil);
    expect(unitById(sim, id)).toBeDefined();
    expect(rejected(st.step(RANK(0)))).toBe('rankLocked');
  });

  it('a rank during the refit is turretBusy; ranks open on the Council window; rank III needs a branch; rank IV is rankMax', () => {
    const sim = pathSim();
    devPlaceTurret(sim, 0, 0, 'rock_tosser');
    devSetGold(sim, 0, 5000);
    const st = new Stamper(sim);
    st.step(RANK(0));
    expect(rejected(st.step(RANK(0)))).toBe('turretBusy');
    stepN(sim, 25);
    expect(rejected(st.step(RANK(0)))).toBe('rankLocked');
    simCtx(sim).s.sides[0].ageIndex = 1;
    simCtx(sim).s.sides[1].ageIndex = 1;
    expect(ofKind(st.step(RANK(0)), 'turretRanked')[0]).toMatchObject({ rank: 2, cost: 175000 });
    stepN(sim, 25);
    simCtx(sim).s.sides[0].ageIndex = 2;
    simCtx(sim).s.sides[1].ageIndex = 2;
    expect(rejected(st.step(RANK(0)))).toBe('branchNeeded');
    expect(ofKind(st.step(RANK(0, 1)), 'turretRanked')[0]).toMatchObject({ rank: 3, branch: 1, cost: 250000 });
    expect(simCtx(sim).s.sides[0].turrets[0]!.path!.rankPaid).toBe(525000);
    stepN(sim, 25);
    expect(rejected(st.step(RANK(0, 0)))).toBe('rankMax');
  });

  it('rejects a bad mount or branch, an empty mount and too little gold', () => {
    const sim = pathSim();
    devPlaceTurret(sim, 0, 0, 'rock_tosser');
    const st = new Stamper(sim);
    devSetGold(sim, 0, 50);
    expect(rejected(st.step(RANK(0)))).toBe('noGold');
    devSetGold(sim, 0, 1000);
    expect(rejected(st.step({ t: 'turretRank', side: 0, mount: 9 as 0 }))).toBe('badCommand');
    expect(rejected(st.step({ t: 'turretRank', side: 0, mount: 0, branch: 2 as 0 }))).toBe('badCommand');
    expect(rejected(st.step(RANK(1)))).toBe('noTurret');
  });

  it('the underdog pays 20% less, as for research', () => {
    const sim = pathSim();
    devPlaceTurret(sim, 0, 0, 'rock_tosser');
    devSetGold(sim, 0, 1000);
    simCtx(sim).s.sides[1].ageIndex = 1;
    expect(turretRankPrice(simCtx(sim), 0, 1)).toBe(80000);
    expect(ofKind(new Stamper(sim).step(RANK(0)), 'turretRanked')[0]?.cost).toBe(80000);
  });

  it('a turret under construction cannot rank', () => {
    const sim = pathSim();
    devPlaceTurret(sim, 0, 0, 'rock_tosser');
    simCtx(sim).s.sides[0].turrets[0]!.state = 'building';
    devSetGold(sim, 0, 1000);
    expect(rejected(new Stamper(sim).step(RANK(0)))).toBe('turretBusy');
  });

  it('Reinforced is +20% damage, Drilled Crew +20% fire rate; both sum with research inside the A18.2 caps', () => {
    const plain = pathSim();
    devPlaceTurret(plain, 0, 0, 'rock_tosser');
    const base = nextTurretHit(plain, target(plain, 'bonker'));
    const ranked = pathSim();
    devPlaceTurret(ranked, 0, 0, 'rock_tosser');
    rankTo(ranked, 1);
    const one = nextTurretHit(ranked, target(ranked, 'bonker'));
    expect(base).toBeGreaterThan(0);
    expect(one).toBe(Math.trunc((base * 12000) / 10000));
    // The damage cap: research +30% and Reinforced +20% stop at +35%.
    const capped = pathSim();
    devPlaceTurret(capped, 0, 0, 'rock_tosser');
    rankTo(capped, 1);
    simCtx(capped).s.sides[0].fx.turretDamageBp = 3000;
    expect(nextTurretHit(capped, target(capped, 'bonker'))).toBe(Math.trunc((base * 13500) / 10000));
    // Drilled Crew: a shorter interval between shots.
    const gap = (sim: ReturnType<typeof pathSim>): number => {
      target(sim, 'bonker');
      const at: number[] = [];
      for (let i = 0; i < 400 && at.length < 3; i += 1) if (ofKind(sim.step([]), 'turretFired').some((f) => f.side === 0)) at.push(sim.state.tick);
      return (at[2] as number) - (at[1] as number);
    };
    const g0 = gap(plain);
    const two = pathSim();
    devPlaceTurret(two, 0, 0, 'rock_tosser');
    rankTo(two, 2);
    const g2 = gap(two);
    expect(g2).toBeLessThan(g0);
    expect(g2).toBe(Math.max(1, Math.round((g0 * 10000) / 12000)));
  });

  it('Heavy Shot: ×1.5 against armored and mech, nothing extra against light troops', () => {
    const plain = pathSim();
    devPlaceTurret(plain, 0, 0, 'rock_tosser');
    const vsArmoredPlain = nextTurretHit(plain, target(plain, 'tuskback'));
    const heavy = pathSim();
    devPlaceTurret(heavy, 0, 0, 'rock_tosser');
    rankTo(heavy, 3, 0);
    const vsArmored = nextTurretHit(heavy, target(heavy, 'tuskback'));
    // Ranks I-II give +20% damage (+ fire rate); Heavy Shot adds the ×1.5 type mod against armored.
    expect(vsArmored).toBe(Math.trunc((Math.trunc((vsArmoredPlain * 12000) / 10000) * 15000) / 10000));
    const light = pathSim();
    devPlaceTurret(light, 0, 0, 'rock_tosser');
    const vsLightPlain = nextTurretHit(light, target(light, 'bonker'));
    const heavy2 = pathSim();
    devPlaceTurret(heavy2, 0, 0, 'rock_tosser');
    rankTo(heavy2, 3, 0);
    expect(nextTurretHit(heavy2, target(heavy2, 'bonker'))).toBe(Math.trunc((vsLightPlain * 12000) / 10000));
  });

  it('pathTypeModBp keeps an attack\'s own type mod and only fills an unnamed one', () => {
    const imp = { path: { vs2Tags: 0, vs2Bp: 0, typeTags: 0b10, typeBp: 15000, snare: null, snareLegendaryBp: 0, burn: null, pierceRadius: 0, pierceBp: 0, structBp: 0 } } as unknown as Impact;
    const tr = { tags: 0b10 } as never;
    expect(pathTypeModBp(imp, tr, 10000)).toBe(15000);
    expect(pathTypeModBp(imp, tr, 7000)).toBe(7000);
    expect(pathTypeModBp(imp, { tags: 0b01 } as never, 10000)).toBe(10000);
    expect(pathTypeModBp({} as Impact, tr, 10000)).toBe(10000);
  });

  it('Tar Shot snares 25% for 1.5 s; a Legendary keeps the snare half as long', () => {
    const sim = pathSim();
    devPlaceTurret(sim, 0, 0, 'rock_tosser');
    rankTo(sim, 3, 1);
    const id = target(sim, 'tuskback');
    expect(nextTurretHit(sim, id)).toBeGreaterThan(0);
    const snare = unitById(sim, id)!.statuses.find((s) => s.kind === 'snare');
    expect(snare).toMatchObject({ magnitudeBp: 2500 });
    const left = snare!.untilTick - sim.state.tick;
    expect(left).toBeGreaterThanOrEqual(28);
    expect(left).toBeLessThanOrEqual(30);
    const leg = pathSim();
    devPlaceTurret(leg, 0, 0, 'rock_tosser');
    rankTo(leg, 3, 1);
    const lid = target(leg, 'mammoth_matriarch');
    expect(nextTurretHit(leg, lid)).toBeGreaterThan(0);
    const ls = unitById(leg, lid)!.statuses.find((s) => s.kind === 'snare');
    expect(ls).toBeDefined();
    const half = ls!.untilTick - leg.state.tick;
    expect(half).toBeLessThanOrEqual(15);
    expect(half).toBeGreaterThanOrEqual(13);
  });

  it('Modernise keeps the path (the new turret is ranked, no refit); Sell refunds half the ranks with the turret', () => {
    const sim = pathSim();
    devPlaceTurret(sim, 0, 0, 'rock_tosser');
    const st = rankTo(sim, 2);
    const ctx = simCtx(sim);
    ctx.s.sides[0].ageIndex = 1;
    devSetGold(sim, 0, 2000);
    const ev = st.step({ t: 'replaceTurret', side: 0, mount: 0, slot: 0 });
    expect(rejected(ev)).toBeUndefined();
    stepN(sim, 400);
    const t = ctx.s.sides[0].turrets[0]!;
    expect(ctx.rules.turrets[t.card]?.age).toBe('bronze');
    expect(t.path).toMatchObject({ rank: 2, rankPaid: 275000 });
    expect(t.path!.refitUntil).toBeLessThanOrEqual(sim.state.tick);
    // Sell: the card refund plus 50% of the ranks.
    const sell = pathSim();
    devPlaceTurret(sell, 0, 0, 'rock_tosser');
    const ss = rankTo(sell, 1);
    const sctx = simCtx(sell);
    const card = sctx.rules.turrets.rock_tosser!;
    devSetGold(sell, 0, 0);
    ss.step({ t: 'sellTurret', side: 0, mount: 0 });
    const g0 = sell.state.sides[0].gold;
    stepN(sell, 200);
    expect(sctx.s.sides[0].turrets[0]).toBeNull();
    const refund = Math.trunc((card.cost * 1000 * sctx.econ.sellRefundBp) / 10000) + 50000;
    // Gold also grows with income while the sale runs; the refund is the jump on top of it.
    const income = sell.state.sides[0].gold - g0 - refund;
    expect(income).toBeGreaterThanOrEqual(0);
    expect(income).toBeLessThan(refund);
  });

  it('the observation shows rank, branch and the refit to both sides; the state hash covers the path', () => {
    const a = pathSim();
    const b = pathSim();
    devPlaceTurret(a, 0, 0, 'rock_tosser');
    devPlaceTurret(b, 0, 0, 'rock_tosser');
    devSetGold(a, 0, 1000);
    devSetGold(b, 0, 1000);
    new Stamper(a).step(RANK(0));
    b.step([]);
    const mine = a.observe(0).me.turrets[0];
    expect(mine).toMatchObject({ card: 'rock_tosser', rank: 1, branch: -1, refitting: true });
    const theirs = (a.observe(1) as Observation).foe.turrets[0];
    expect(theirs).toMatchObject({ rank: 1 });
    expect(b.observe(0).me.turrets[0]).toEqual({ card: 'rock_tosser', age: 'stone' });
    // Same gold both ways (the rank paid 100 gold): the hash still tells the two apart.
    simCtx(b).s.sides[0].gold = simCtx(a).s.sides[0].gold;
    expect(hashState(simCtx(a).s)).not.toBe(hashState(simCtx(b).s));
  });

  it('plays deterministically: two runs with ranks and Council III picks give the same hash', () => {
    const run = (): number => {
      const cfg = pathCfg({ training: undefined, seed: 11 });
      const ranker = (side: 0 | 1) => {
        const inner = scriptedPlayer(PATHS, side, 11, STRATEGIES.balanced!);
        return (obs: Observation): Command[] => {
          const out = inner(obs);
          if (obs.tick % 40 === 0) for (let m = 0; m < 2; m += 1) if (obs.me.turrets[m]) out.push({ t: 'turretRank', side, mount: m as 0 | 1, branch: (m % 2) as 0 | 1 });
          return out;
        };
      };
      const r = runMatch(cfg, [ranker(0), ranker(1)], { maxTicks: 8000 });
      return hashState(simCtx(r.sim).s);
    };
    expect(run()).toBe(run());
  });
});

describe('War Council III (addendum A.4)', () => {
  it('every line reaches rank III at 125 / 250 / 400 gold; Quick Loaders and Arsenal are gone', () => {
    const rs = PATHS.research;
    for (const track of ['troops', 'defences', 'economy', 'command'] as const) expect(rs.cost[track]).toEqual([125, 250, 400]);
    expect(rs.picks.some((p) => p.id === 'defences.quick_loaders' || p.id === 'defences.arsenal')).toBe(false);
    for (const cls of ['infantry', 'ranged', 'heavy', 'antiArmor', 'support']) {
      for (const rank of [1, 2, 3]) expect(rs.picks.filter((p) => p.group === cls && p.rank === rank)).toHaveLength(2);
    }
    for (const track of ['defences', 'economy', 'command'] as const) {
      for (const rank of [1, 2, 3]) expect(rs.picks.filter((p) => p.track === track && p.rank === rank)).toHaveLength(2);
    }
    const sim = pathSim();
    devSetGold(sim, 0, 1000);
    const ev = new Stamper(sim).step({ t: 'research', side: 0, track: 'economy', rank: 1, pick: 0 });
    expect(ofKind(ev, 'researchStarted')[0]?.cost).toBe(125000);
  });

  it('troop picks belong to the class and apply to troops trained afterwards', () => {
    const sim = pathSim();
    const before = devSpawn(sim, 0, 'bonker');
    devGrantResearch(sim, 0, 'troops.infantry.veterans');
    const after = devSpawn(sim, 0, 'bonker');
    const ranged = devSpawn(sim, 0, 'pebbler');
    expect(unitById(sim, before.id)!.fx?.path ?? null).toBeNull();
    expect(unitById(sim, after.id)!.fx?.path?.veteranBp).toBe(800);
    expect(unitById(sim, after.id)!.kills).toBe(0);
    expect(unitById(sim, ranged.id)!.fx?.path ?? null).toBeNull();
  });

  it('Veterans: +8% damage per kill, up to 3 kills', async () => {
    const { veteranBp } = await import('../paths');
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.infantry.veterans');
    const u = unitById(sim, devSpawn(sim, 0, 'bonker').id)!;
    expect(veteranBp(u)).toBe(0);
    u.kills = 2;
    expect(veteranBp(u)).toBe(1600);
    u.kills = 7;
    expect(veteranBp(u)).toBe(2400);
  });

  it('Phalanx braces (full knockback resist); Juggernaut is immune to knockback and drag', async () => {
    const { pathBraced, pathKbImmune, pathKbResist } = await import('../paths');
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.infantry.phalanx');
    devGrantResearch(sim, 0, 'troops.heavy.juggernaut');
    const inf = unitById(sim, devSpawn(sim, 0, 'bonker').id)!;
    const hv = unitById(sim, devSpawn(sim, 0, 'tuskback').id)!;
    expect(pathBraced(inf)).toBe(true);
    expect(pathKbResist(inf, 0)).toBe(10000);
    expect(pathKbImmune(inf)).toBe(false);
    expect(pathKbImmune(hv)).toBe(true);
    expect(pathKbResist(hv, 2000)).toBe(10000);
  });

  it('Fire Arrows: a ranged troop\'s hit sets a burn', () => {
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.ranged.fire_arrows');
    devSpawn(sim, 0, 'pebbler', { p: 900 });
    const foe = devSpawn(sim, 1, 'tuskback', { p: L - 1080 });
    const rt = unitById(sim, foe.id)!;
    rt.hp = rt.maxHp * 20;
    rt.maxHp = rt.hp;
    let burnt = false;
    for (let i = 0; i < 300 && !burnt; i += 1) {
      sim.step([]);
      burnt = (unitById(sim, foe.id)?.statuses ?? []).some((s) => s.kind === 'burn');
    }
    expect(burnt).toBe(true);
  });

  it('Pierce: a ranged hit carries on to the next enemy behind the target at half damage', () => {
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.ranged.pierce');
    const shooter = devSpawn(sim, 0, 'pebbler', { p: 900 });
    const first = devSpawn(sim, 1, 'tuskback', { p: L - 1080 });
    const second = devSpawn(sim, 1, 'tuskback', { p: L - 1110 });
    for (const id of [first.id, second.id]) {
      const rt = unitById(sim, id)!;
      rt.hp = rt.maxHp * 20;
      rt.maxHp = rt.hp;
    }
    let pair: { a: number; b: number } | null = null;
    for (let i = 0; i < 300 && !pair; i += 1) {
      const hits = ofKind(sim.step([]), 'hit').filter((h) => h.sourceId === shooter.id);
      const a = hits.find((h) => h.targetId === first.id);
      const b = hits.find((h) => h.targetId === second.id);
      if (a && b) pair = { a: a.damage, b: b.damage };
    }
    expect(pair).not.toBeNull();
    expect(pair!.b).toBeLessThan(pair!.a);
    expect(pair!.b).toBeGreaterThan(0);
  });

  it('Breaker: +25% against bases and forts (a structure mod)', () => {
    const imp = { path: { structBp: 2500 } } as unknown as Impact;
    expect(pathStructure(imp, 1000)).toBe(1250);
    expect(pathStructure(null, 1000)).toBe(1000);
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.heavy.breaker');
    expect(unitById(sim, devSpawn(sim, 0, 'tuskback').id)!.fx?.path?.structBp).toBe(2500);
  });

  it('Marksmen, Quick Nock, Tank Killers and Harriers compile to their stats', () => {
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.ranged.marksmen');
    devGrantResearch(sim, 0, 'troops.antiArmor.tank_killers');
    const r = unitById(sim, devSpawn(sim, 0, 'pebbler').id)!;
    const a = unitById(sim, devSpawn(sim, 0, 'spear_hunter').id)!;
    expect(r.fx?.vsBp).toBe(2500);
    expect(a.fx?.path?.vs2Bp).toBe(2000);
    const sim2 = pathSim();
    devGrantResearch(sim2, 0, 'troops.ranged.quick_nock');
    devGrantResearch(sim2, 0, 'troops.antiArmor.harriers');
    expect(unitById(sim2, devSpawn(sim2, 0, 'pebbler').id)!.fx?.attackSpeedBp).toBe(1800);
    expect(unitById(sim2, devSpawn(sim2, 0, 'spear_hunter').id)!.fx?.attackSpeedBp).toBe(1500);
  });

  it('Miracle: once per age, the first own troop to fall near a carrier stands up at 30% HP', () => {
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.support.miracle');
    devSpawn(sim, 0, 'drum_shaman', { p: 300 });
    const victim = unitById(sim, devSpawn(sim, 0, 'bonker', { p: 340 }).id)!;
    const other = unitById(sim, devSpawn(sim, 0, 'bonker', { p: 350 }).id)!;
    victim.hp = 0;
    let ev = sim.step([]);
    expect(ofKind(ev, 'revived')[0]).toMatchObject({ id: victim.id, hp: Math.trunc((victim.maxHp * 3000) / 10000) });
    expect(unitById(sim, victim.id)?.hp).toBeGreaterThan(0);
    other.hp = 0;
    ev = sim.step([]);
    expect(ofKind(ev, 'revived')).toHaveLength(0);
    expect(simCtx(sim).s.sides[0].miracleAge).toBe(0);
  });

  it('Banners: the support aura reaches 50% further', () => {
    const plain = pathSim();
    devGrantResearch(plain, 0, 'troops.support.war_drums');
    const sim = pathSim();
    devGrantResearch(sim, 0, 'troops.support.war_drums');
    devGrantResearch(sim, 0, 'troops.support.banners');
    const r0 = unitById(plain, devSpawn(plain, 0, 'drum_shaman').id)!.fx?.aura?.radius ?? 0;
    const r1 = unitById(sim, devSpawn(sim, 0, 'drum_shaman').id)!.fx?.aura?.radius ?? 0;
    expect(r0).toBeGreaterThan(0);
    expect(r1).toBe(Math.trunc((r0 * 15000) / 10000));
  });

  it('Thick Walls raises max and current base HP by the same amount when the pick completes', () => {
    const sim = pathSim();
    const s = simCtx(sim).s.sides[0];
    const max = s.baseMaxHp;
    devSetBaseBp(sim, 0, 5000);
    devSetGold(sim, 0, 1000);
    new Stamper(sim).step({ t: 'research', side: 0, track: 'defences', rank: 1, pick: 1 });
    const hp = s.baseHp;
    const ev = stepN(sim, 400);
    expect(ofKind(ev, 'researchDone')).toHaveLength(1);
    expect(s.baseMaxHp).toBe(Math.trunc((max * 10600) / 10000));
    expect(s.baseHp - hp).toBe(s.baseMaxHp - max);
  });

  it('Keep Walls stacks with Thick Walls (+16% in all)', async () => {
    const { pathBaseMax } = await import('../paths');
    const sim = pathSim();
    devGrantResearch(sim, 0, 'defences.thick_walls');
    devGrantResearch(sim, 0, 'defences.keep_walls');
    expect(pathBaseMax(simCtx(sim).s.sides[0], 100000)).toBe(116000);
  });

  it('Sally Port: trained troops spawn 60 lu further forward; the Hold flag stays at 380 lu or more', () => {
    const sim = pathSim();
    const ctx = simCtx(sim);
    devGrantResearch(sim, 0, 'defences.sally_port');
    devSetGold(sim, 0, 1000);
    const st = new Stamper(sim);
    st.step({ t: 'train', side: 0, slot: 0 });
    let spawned: number | null = null;
    for (let i = 0; i < 200 && spawned === null; i += 1) {
      const sp = ofKind(sim.step([]), 'unitSpawned').find((e) => e.side === 0);
      if (sp) spawned = sp.id;
    }
    expect(spawned).not.toBeNull();
    const u = unitById(sim, spawned!)!;
    expect(u.x).toBeGreaterThanOrEqual(ctx.econ.spawnP + 60000 - 2000);
    expect(ctx.s.sides[0].fx.path?.holdMin).toBe(380000);
  });

  it('Bastion: troops trained while the base is at 50% or less get +10% damage', () => {
    const sim = pathSim();
    devGrantResearch(sim, 0, 'defences.bastion');
    const high = unitById(sim, devSpawn(sim, 0, 'bonker').id)!;
    devSetBaseBp(sim, 0, 5000);
    const low = unitById(sim, devSpawn(sim, 0, 'bonker').id)!;
    expect(high.fx?.damageBp ?? 0).toBe(0);
    expect(low.fx?.damageBp).toBe(1000);
  });

  it('Guildhall: +2.5 gold/s and a training queue one shorter; Levy: Commons 12% cheaper and 1 gold/s less income', () => {
    const plain = pathSim();
    const g = pathSim();
    devGrantResearch(g, 0, 'economy.guildhall');
    devSetGold(plain, 0, 0);
    devSetGold(g, 0, 0);
    stepN(plain, 20);
    stepN(g, 20);
    expect(g.state.sides[0].gold - plain.state.sides[0].gold).toBe(2500);
    const q = simCtx(g).econ.queueMax;
    devSetGold(g, 0, 5000);
    const st = new Stamper(g);
    const cmds = Array.from({ length: q }, () => ({ t: 'train' as const, side: 0 as const, slot: 0 as const }));
    const ev = st.step(...cmds);
    expect(ofKind(ev, 'commandRejected').map((e) => e.reason)).toEqual(['queueFull']);
    const levy = pathSim();
    devGrantResearch(levy, 0, 'economy.levy');
    devSetGold(levy, 0, 0);
    stepN(levy, 20);
    expect(plain.state.sides[0].gold - levy.state.sides[0].gold).toBe(1000);
    // Same gold, same tick: Levy pays 12% less for a Common (50 gold → 44) and earns 1 gold/s (50 milli a tick) less.
    const ref = pathSim();
    devSetGold(ref, 0, 1000);
    devSetGold(levy, 0, 1000);
    expect(rejected(new Stamper(ref).step({ t: 'train', side: 0, slot: 0 }))).toBeUndefined();
    expect(rejected(new Stamper(levy).step({ t: 'train', side: 0, slot: 0 }))).toBeUndefined();
    expect(live.units.bonker!.cost).toBe(50);
    expect(levy.state.sides[0].gold - ref.state.sides[0].gold).toBe(6000 - 50);
  });

  it('Master Gunners raises a power\'s shields as its damage (+12%)', () => {
    const shieldWith = (gunners: boolean): number => {
      const sides = [sideConfig(PATHS, { plan: { power: 'aegis' } }), sideConfig(PATHS, { isBot: true })] as [ReturnType<typeof sideConfig>, ReturnType<typeof sideConfig>];
      const sim = pathSim({ sides });
      const st = new Stamper(sim);
      devSetXp(sim, 0, 5000);
      st.step({ t: 'evolve', side: 0 });
      stepN(sim, 200);
      expect(sim.state.sides[0].ageIndex).toBe(1);
      if (gunners) devGrantResearch(sim, 0, 'command.master_gunners');
      const u = devSpawn(sim, 0, 'hoplite', { p: 300 });
      devSetPower(sim, 0, 1000000);
      devSetGold(sim, 0, 1000);
      const ev = st.step({ t: 'power', side: 0, slot: 'field' });
      expect(rejected(ev)).toBeUndefined();
      stepN(sim, 40);
      return unitById(sim, u.id)?.shield ?? 0;
    };
    const plain = shieldWith(false);
    expect(plain).toBeGreaterThan(0);
    expect(shieldWith(true)).toBe(Math.trunc((plain * 11200) / 10000));
  });

  it('Standing Orders, Master Gunners, Quartermasters and Last Stand Drill set the side\'s power and Last Stand numbers', () => {
    const sim = pathSim();
    for (const id of ['command.standing_orders', 'command.master_gunners', 'command.quartermasters', 'command.last_stand_drill']) devGrantResearch(sim, 0, id);
    const f = simCtx(sim).s.sides[0].fx;
    expect(f.path).toMatchObject({ powerControlBp: 2000, powerDamageBp: 1200, lastStandThresholdBp: 3500, lastStandDamageBp: 2000 });
    expect(f.powerCostBp).toBe(2000);
  });
});
