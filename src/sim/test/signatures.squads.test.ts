/**
 * Squads of four (DESIGN A18.17.6: the Legion, the X0 squad widened from 2-3 to 4): one train command spawns all four
 * members at p 20 on one tick; the card's cost and pop split by four (each member 50 gold and 2 pop of 200 and 8), so
 * bounty and XP are paid on 50; the card waits for its whole pop; the duel harness fights the whole squad. The generic
 * squad code (training, units, deaths, duel) reads the count from the content, so nothing in it is special to four.
 */
import { describe, expect, it } from 'vitest';
import type { UnitDef } from '@/contracts';
import { contentFor } from '@/content/drops';
import { BP } from '@/core';
import { createSim } from '../createSim';
import { devSetGold, devSpawn, simCtx, stepN, unitById } from '../debug';
import { runDuel } from '../duel';
import { rulesFor } from '../rules';
import { L, Stamper, arena, baselineLoadout, matchConfig, ofKind, sideConfig } from './helpers';
import { LEGION } from './legionHelpers';
import { sigFixture } from './sigHelpers';

const { squad: _squad, ...single } = LEGION;
/** The Legion and the same legionary as a single card (squad 1), to compare the duel harness with. */
const LEG = sigFixture({ add: [LEGION, { ...single, id: 'legion_one' }] });

/** A lane on that fixture with the Legion in each side's tray slot 5 (no clock). */
function lane() {
  const lo = baselineLoadout(LEG, 'stone');
  const units = [...lo.units];
  units[5] = 'legion';
  const side = (label: string) => sideConfig(LEG, { label, loadouts: { stone: { ...lo, units } } });
  return createSim(matchConfig({ content: LEG, training: { noClock: true }, sides: [side('A'), side('B')] }));
}

describe('squads of four (A18.17.6)', () => {
  it('one train command spawns all four members at p 20 on one tick; cost and pop split by four', () => {
    const sim = lane();
    const st = new Stamper(sim);
    devSetGold(sim, 0, 1000);
    const pop0 = sim.state.sides[0].pop;
    expect(ofKind(st.step({ t: 'train', side: 0, slot: 5 }), 'commandRejected')).toEqual([]);
    // The card is paid whole (200 gold, milli-gold) when queued
    expect(simCtx(sim).s.sides[0].queue[0]?.paid).toBe(200 * 1000);
    const spawned = ofKind(stepN(sim, 100), 'unitSpawned').filter((e) => e.card === 'legion');
    expect(spawned).toHaveLength(4);
    expect(new Set(spawned.map((e) => e.tick)).size).toBe(1);
    expect(spawned.every((e) => !e.summoned && e.side === 0 && e.x === 20 * 1000)).toBe(true);
    // The card's 8 pop, 2 per member; each member is worth 50 of its 200 gold (bounty, scoring, auto-aim)
    expect(sim.state.sides[0].pop - pop0).toBe(8);
    const r = simCtx(sim).rules.units.legion;
    expect(r?.squad).toBe(4);
    expect(r?.value).toBe(50);
  });

  it('the card waits for its whole pop (8), then spawns all four together', () => {
    const sim = lane();
    const st = new Stamper(sim);
    devSetGold(sim, 0, 1000);
    st.step({ t: 'train', side: 0, slot: 5 });
    const s = simCtx(sim).s.sides[0];
    const cap = simCtx(sim).econ.popCap;
    s.pop = cap - 7;
    expect(ofKind(stepN(sim, 100), 'unitSpawned')).toHaveLength(0);
    expect(s.queue[0]?.waiting).toBe(true);
    s.pop = cap - 8;
    expect(ofKind(stepN(sim, 1), 'unitSpawned').filter((e) => e.card === 'legion')).toHaveLength(4);
    expect(s.pop).toBe(cap);
  });

  it('a member pays a quarter of the card bounty and XP and frees its 2 pop', () => {
    const sim = arena({ content: LEG });
    const w = devSpawn(sim, 0, 'legion', { p: 900 }).id;
    devSpawn(sim, 0, 'legion', { p: 300 });
    expect(sim.state.sides[0].pop).toBe(4);
    devSpawn(sim, 1, 'tuskback', { p: L - 940 });
    const u = unitById(sim, w);
    if (u) u.hp = 1;
    const died = ofKind(stepN(sim, 80), 'died').find((d) => d.id === w);
    const econ = simCtx(sim).econ;
    expect(died).toEqual(
      expect.objectContaining({
        killerKind: 'unit',
        bountyGold: Math.trunc((50 * 1000 * econ.bountyGoldBp) / BP),
        bountyXp: Math.trunc((50 * 1000 * econ.bountyXpBp) / BP),
      }),
    );
    expect(sim.state.sides[0].pop).toBe(2);
  });

  it('the duel harness fights the whole squad: one Legion card is four legionaries', () => {
    const squad = runDuel(LEG, 'legion', 'longbowman', 1, 3);
    const four = runDuel(LEG, 'legion_one', 'longbowman', 4, 3);
    expect(squad).toEqual(four);
    expect(squad.hpLeftBp[0] > 0 || squad.hpLeftBp[1] > 0).toBe(true);
  });

  it('the drop-1 Legion is a squad of four: 200 gold and 8 pop for the card, 50 and 2 for each member', () => {
    const r = rulesFor(contentFor({ signatures: 1 })).units.legion;
    expect(r).toEqual(expect.objectContaining({ squad: 4, cost: 200, pop: 8, value: 50 }));
    expect(Math.trunc((r?.pop ?? 0) / (r?.squad ?? 1))).toBe(2);
    const def: UnitDef | undefined = r?.def;
    expect(def?.squad).toEqual({ count: 4 });
  });
});
