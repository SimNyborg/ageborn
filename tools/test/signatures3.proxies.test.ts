/**
 * Drop 3's G5 proxies (PLAN-3 6.10) on the drop-3-shaped fixture: legal plans in G5's three formats, each proxy
 * fields the cards it is named for, the mono driver keeps the training to its group, the gates read as DESIGN's G5
 * table, and a proxy match is deterministic.
 */
import { describe, expect, it } from 'vitest';
import type { BotController, Command, Observation, UnitDef } from '../../src/contracts';
import { loadBots } from '../lib/modules';
import { planIssues } from '../lib/plans';
import { isDiver, isFuse, isHardlight, isMech, isTaggedHealer } from '../signatures/drop3Kinds';
import { DROP3_G5_FORMATS, DROP3_PROXIES, DROP3_REPLAYED, gate3Pass, MonoDriver, PROXIES3, playProxy3, proxyFields } from '../signatures/drop3Proxies';
import { isOverrun } from '../signatures/roles';
import { drop3Fixture } from './drop3Fixture';

const fx = drop3Fixture();
const AGES = ['modern', 'future', 'cosmic'] as const;
const fielded = (id: (typeof DROP3_PROXIES)[number]): string[] => AGES.flatMap((a) => proxyFields(fx, id, a));

describe('drop-3 proxies on the fixture', () => {
  it('have legal plans in every G5 format', () => {
    for (const id of DROP3_PROXIES) for (const f of DROP3_G5_FORMATS) expect(planIssues(fx, PROXIES3[id].plan(fx), f), `${id} ${f}`).toEqual([]);
  });

  it('field the cards they are named for', () => {
    const has = (id: (typeof DROP3_PROXIES)[number], test: (u: UnitDef) => boolean): boolean => fielded(id).some((c) => test(fx.units[c] as UnitDef));
    expect(has('overrun_rush', isOverrun)).toBe(true);
    expect(has('hardlight_ball', isHardlight)).toBe(true);
    expect(has('heal_ball', isHardlight)).toBe(true);
    expect(AGES.some((a) => (PROXIES3.heal_ball.plan(fx)[a]?.units ?? []).some((c) => c !== null && isTaggedHealer(fx.units[c] as UnitDef)))).toBe(true);
    expect(has('decoy_screen', (u) => u.signature?.variant === 'decoys')).toBe(true);
    expect(has('mono_dive', isDiver)).toBe(true);
    expect(has('mono_fuse', isFuse)).toBe(true);
    expect(has('mono_air', (u) => u.tags.includes('air'))).toBe(true);
    expect(has('mono_mech', isMech)).toBe(true);
    expect(has('air_base_share', (u) => u.tags.includes('air'))).toBe(true);
  });

  it('list every drop-3 proxy once, with a gate', () => {
    expect(new Set(DROP3_PROXIES).size).toBe(DROP3_PROXIES.length);
    for (const id of DROP3_PROXIES) expect(PROXIES3[id].id).toBe(id);
    expect(DROP3_REPLAYED.map((r) => r.proxy)).toContain('raider_rush');
  });
});

describe('gate3Pass', () => {
  it('reads the G5 table', () => {
    expect(gate3Pass(PROXIES3.overrun_rush.gate, 2500)).toBe(true);
    expect(gate3Pass(PROXIES3.overrun_rush.gate, 2501)).toBe(false);
    expect(gate3Pass(PROXIES3.heal_ball.gate, 3499)).toBe(false);
    expect(gate3Pass(PROXIES3.heal_ball.gate, 4000)).toBe(true);
    expect(gate3Pass(PROXIES3.heal_ball.gate, 4501)).toBe(false);
    expect(gate3Pass(PROXIES3.mono_dive.gate, 3600)).toBe(false);
    expect(gate3Pass(PROXIES3.form_then_charge.gate, 9000)).toBeNull();
    expect(gate3Pass(PROXIES3.air_base_share.gate, 5000)).toBeNull();
    expect(gate3Pass(PROXIES3.air_base_share.gate, 5000, { airShareBp: 1500, liveAirShareBp: 1000 })).toBe(true);
    expect(gate3Pass(PROXIES3.air_base_share.gate, 5000, { airShareBp: 1501, liveAirShareBp: 1000 })).toBe(false);
    const line = DROP3_REPLAYED.find((r) => r.proxy === 'line_ball')?.gate;
    expect(line && gate3Pass(line, 4400, { live: 3800 })).toBe(false);
    expect(line && gate3Pass(line, 4200, { live: 3800 })).toBe(true);
  });
});

describe('MonoDriver', () => {
  const tray = ['trench_raider', 'bulldozer', 'tankette', null, null, null, null];
  const obs = (gold: number): Observation => ({ me: { tray, gold } }) as unknown as Observation;
  const issuing = (cmds: Command[]): BotController => ({ snapshotDelayTicks: 6, onTick: () => cmds });
  const train = (slot: number): Command => ({ t: 'train', side: 0, slot: slot as 0 });

  it('rewrites a train outside the group to an affordable group card, holds while saving for one, passes the rest', () => {
    const d = new MonoDriver(issuing([train(0), { t: 'evolve', side: 0 }]), fx, isOverrun);
    expect(d.onTick(obs(1_000_000))).toEqual([train(1), { t: 'evolve', side: 0 }]);
    expect(d.onTick(obs(0))).toEqual([{ t: 'evolve', side: 0 }]);
    expect(d.stats).toEqual({ rewritten: 1, held: 1 });
    expect(new MonoDriver(issuing([train(1)]), fx, isOverrun).onTick(obs(0))).toEqual([train(1)]);
    expect(new MonoDriver(issuing([train(0)]), fx, isDiver).onTick(obs(0))).toEqual([train(0)]);
  });
});

describe('playProxy3', () => {
  it('plays a proxy against tier VII, deterministically', async () => {
    const bots = await loadBots();
    const a = playProxy3(fx, bots, { id: 'mono_air', seed: 2, format: 'w2.modern' });
    const b = playProxy3(fx, bots, { id: 'mono_air', seed: 2, format: 'w2.modern' });
    expect(a).toEqual(b);
    expect(a.ticks).toBeGreaterThan(0);
    expect([0, 0.5, 1]).toContain(a.score);
    expect(a.airBaseShareBp).toBeGreaterThanOrEqual(0);
    expect(a.airBaseShareBp).toBeLessThanOrEqual(10_000);
    const c = playProxy3(fx, bots, { id: 'overrun_rush', seed: 2, format: 'w2.modern', proxySide: 1 });
    expect(c.proxySide).toBe(1);
  }, 60_000);
});
