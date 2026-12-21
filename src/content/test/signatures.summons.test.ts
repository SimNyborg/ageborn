/**
 * The drop matrices' duel (DESIGN A18.17.14, G2's readings: the lead's decision of 2026-12-21 on CONTENT's question
 * 9; CONTENT job 3): `tools/counterDuel.ts` counts a summoner's summons with its side from their spawn, and a duel
 * ends only when a side's cards and their summons are all down. A pair that summons nothing duels exactly as the
 * sim's plain harness, which the live matrix keeps until the switch-on.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, CompiledContent } from '@/contracts';
import { devSpawn, simCtx } from '@/sim/debug';
// Tests may cross layers (eslint): the drop matrices' duel lives with the tool that writes them.
import { runDuel } from '@/sim/duel';
import { counterDuelFor, duelSim, hpAtSpawn, runSummonDuel, SUMMONS_COUNT_FROM_DROP } from '../../../tools/counterDuel';
import { duelCounts, type DuelContent } from '../counters/duel';
import { duelPair, duelUnitTable, matrixBpOf } from '../counters/matrix';
import { contentFor } from '../drops';
import { content, counterFile } from '../index';
import { raw } from '../raw';

const c1 = contentFor({ signatures: 1 });

function counts(c: CompiledContent, a: string, b: string): [number, number] {
  return duelCounts(c.units[a]?.cost ?? 0, c.units[b]?.cost ?? 0);
}

/** A card's full HP at level 1 in a duel (no research or modifiers), centi-HP. */
const hpL1 = (id: string): number => (c1.units[id]?.hp ?? 0) * 100;

function riders(id: string): Extract<AbilityDef, { kind: 'riders' }> {
  const r = c1.units[id]?.abilities.find((x) => x.kind === 'riders');
  if (!r || r.kind !== 'riders') throw new Error(`${id} carries no riders`);
  return r;
}

describe('the drop matrices\' duel (tools/counterDuel.ts)', () => {
  it('duels a pair that summons nothing exactly as the sim\'s plain harness, riders included', () => {
    const cases: [CompiledContent, string, string][] = [
      [c1, 'bonker', 'tuskback'],
      [c1, 'hoplite', 'belly_bowman'],
      [c1, 'legion', 'longbowman'],
      [c1, 'wooden_horse', 'phalangite'],
      [c1, 'mammoth_matriarch', 'spear_hunter'],
      [content, 'bonker', 'tuskback'],
      [content, 'mammoth_matriarch', 'pikeman'],
    ];
    for (const [c, a, b] of cases) {
      const [na, nb] = counts(c, a, b);
      for (const [x, y, nx, ny] of [[a, b, na, nb], [b, a, nb, na]] as const) {
        const s = runSummonDuel(c, x, y, nx, ny);
        expect({ hpLeftBp: s.hpLeftBp, ticks: s.ticks }, `${x} vs ${y}`).toEqual(runDuel(c, x, y, nx, ny));
        expect(s.spawned, `${x} vs ${y}`).toEqual([0, 0]);
      }
    }
  });

  it('counts each summon from its spawn: its full HP joins its side\'s HP fielded', () => {
    const [na, nb] = counts(c1, 'kennel_master', 'greatsword_knight');
    const s = runSummonDuel(c1, 'kennel_master', 'greatsword_knight', na, nb);
    expect(s.spawned[0]).toBeGreaterThan(0);
    expect(s.spawned[1]).toBe(0);
    expect(s.fieldedHp[0]).toBe(na * hpL1('kennel_master') + s.spawned[0] * hpL1('war_hound'));
    expect(s.fieldedHp[1]).toBe(nb * hpL1('greatsword_knight'));
    // The plain duel scores the Kennel Masters alone and never sees the hounds the knights cut down
    const plain = runDuel(c1, 'kennel_master', 'greatsword_knight', na, nb);
    expect(s.hpLeftBp[0]).toBeLessThan(plain.hpLeftBp[0]);
  });

  it('ends a duel only when a side\'s cards and their summons are all down', () => {
    const [na, nb] = counts(c1, 'beast_caller', 'sabertooth');
    const plain = runDuel(c1, 'beast_caller', 'sabertooth', na, nb);
    const s = runSummonDuel(c1, 'beast_caller', 'sabertooth', na, nb);
    // The Sabertooths leap at the Beast Callers: the plain duel ends when they fall ...
    expect(plain.hpLeftBp[0]).toBe(0);
    expect(s.ownDownTick[0]).toBe(plain.ticks);
    // ... while their pups fight on and still stand at the end
    expect(s.spawned[0]).toBeGreaterThan(0);
    expect(s.ticks).toBeGreaterThan(plain.ticks);
    expect(s.hpLeftBp[0]).toBeGreaterThan(0);
  });

  it('leaves riders out unless asked: they jump off a carrier, no summoner calls them', () => {
    const [na, nb] = counts(c1, 'wooden_horse', 'phalangite');
    const plain = runDuel(c1, 'wooden_horse', 'phalangite', na, nb);
    const s = runSummonDuel(c1, 'wooden_horse', 'phalangite', na, nb, { riders: true });
    const r = riders('wooden_horse');
    expect(s.spawned).toEqual([na * r.count, 0]);
    expect(s.fieldedHp[0]).toBe(na * hpL1('wooden_horse') + na * r.count * hpL1(r.onDeathSpawn));
    expect(s.ownDownTick[0]).toBe(plain.ticks);
    expect(s.ticks).toBeGreaterThan(plain.ticks);
  });

  it('gives a unit gone within its spawn tick the HP the sim spawns it with', () => {
    const spawned = new Set<string>();
    for (const u of Object.values(c1.units)) {
      for (const ab of u.abilities) {
        if (ab.kind === 'summon') spawned.add(ab.card);
        if (ab.kind === 'riders') spawned.add(ab.onDeathSpawn);
      }
    }
    expect(spawned.size).toBeGreaterThanOrEqual(10);
    for (const card of spawned) {
      for (const level of [1, 7]) {
        const sim = duelSim(c1);
        const u = devSpawn(sim, 1, card, { p: 850, level, summoned: true });
        // An id the state does not hold: the sim's own HP rule
        expect(hpAtSpawn(simCtx(sim), -1, card, level), `${card} L${level}`).toBe(u.maxHp);
        expect(hpAtSpawn(simCtx(sim), u.id, card, level), `${card} L${level}`).toBe(u.maxHp);
      }
    }
  });

  it('counts summons in the drop matrices only: the live matrix keeps the plain duel until the switch-on', () => {
    expect(SUMMONS_COUNT_FROM_DROP).toBe(1);
    // tools/counters.ts builds drop n's matrix with counterDuelFor(content, n)
    const [na, nb] = counts(c1, 'kennel_master', 'greatsword_knight');
    expect(counterDuelFor(c1, 1)('kennel_master', 'greatsword_knight', na, nb)).toEqual(runSummonDuel(c1, 'kennel_master', 'greatsword_knight', na, nb));
    const [la, lb] = counts(content, 'kennel_master', 'greatsword_knight');
    expect(counterDuelFor(content, 0)('kennel_master', 'greatsword_knight', la, lb)).toEqual(runDuel(content, 'kennel_master', 'greatsword_knight', la, lb));
    // A live summoner pair still reads as the plain harness wrote it
    const duelContent: DuelContent = { units: duelUnitTable(raw.ages.flatMap((t) => t.units)), economy: raw.economy, battle: raw.battle };
    const plain = (a: string, b: string, x: number, y: number) => runDuel(content, a, b, x, y);
    for (const [a, b] of [['kennel_master', 'greatsword_knight'], ['beast_caller', 'sabertooth']] as const) {
      expect(counterFile.matrixBp[a]?.[b], `${a} vs ${b}`).toBe(matrixBpOf(duelPair(duelContent, a, b, plain)).ab);
    }
  });
});
