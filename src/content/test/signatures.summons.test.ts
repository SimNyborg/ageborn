/**
 * The drop matrices' duel (DESIGN A18.17.14, G2's readings: the lead's decisions of 2026-12-21 on CONTENT's question
 * 9 and on riders; CONTENT jobs 3 and 4): `tools/counterDuel.ts` counts a summoner's summons and a carrier's riders
 * with their side from their spawn, and a duel ends only when a side's cards and what they spawned are all down. A
 * pair that spawns nothing duels exactly as the sim's plain harness, which the live matrix keeps until the switch-on.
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
import { LIVE_SIGNATURE_DROP } from '../index';

/**
 * Tests of drop 1 as a drop above the live game (its own counter matrix file). They run while the live game
 * plays drop 0; once drop 1 is live (R4) counters.json is drop 1's matrix and drop 2's tests cover the drop files
 * (`docs/requests/drop1-recheck-r4-checklist.md`).
 */
const DROP1_ABOVE_LIVE = LIVE_SIGNATURE_DROP < 1;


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
  it('duels a pair that spawns nothing exactly as the sim\'s plain harness (and a carrier, with riders left out)', () => {
    const cases: [CompiledContent, string, string, boolean][] = [
      [c1, 'bonker', 'tuskback', true],
      [c1, 'hoplite', 'belly_bowman', true],
      [c1, 'legion', 'longbowman', true],
      [content, 'bonker', 'tuskback', true],
      // Job 3's duel, riders left out: a carrier's riders are spawned only when it falls
      [c1, 'wooden_horse', 'phalangite', false],
      [c1, 'mammoth_matriarch', 'spear_hunter', false],
      [content, 'mammoth_matriarch', 'pikeman', false],
    ];
    for (const [c, a, b, ridersToo] of cases) {
      const [na, nb] = counts(c, a, b);
      for (const [x, y, nx, ny] of [[a, b, na, nb], [b, a, nb, na]] as const) {
        const s = runSummonDuel(c, x, y, nx, ny, { riders: ridersToo });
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
    // ... while their pups fight on. Whether a pup still stands at the end follows the de-phase's coins, which take
    // the match seed on drop content since F1e (2026-12-24), so the test no longer asks for it
    expect(s.spawned[0]).toBeGreaterThan(0);
    expect(s.ticks).toBeGreaterThan(plain.ticks);
  });

  it('counts the riders that jump off a fallen carrier from their spawn, as summons (the lead\'s decision, job 4)', () => {
    for (const [carrier, foe] of [['wooden_horse', 'phalangite'], ['siege_belfry', 'pikeman']] as const) {
      const [na, nb] = counts(c1, carrier, foe);
      const plain = runDuel(c1, carrier, foe, na, nb);
      const s = runSummonDuel(c1, carrier, foe, na, nb);
      const r = riders(carrier);
      // The braced Anti-heavies break every carrier: the plain duel ends there, the riders that jump out fight on
      expect(plain.hpLeftBp[0], carrier).toBe(0);
      expect(s.spawned, carrier).toEqual([na * r.count, 0]);
      expect(s.fieldedHp[0], carrier).toBe(na * hpL1(carrier) + na * r.count * hpL1(r.onDeathSpawn));
      expect(s.ownDownTick[0], carrier).toBe(plain.ticks);
      expect(s.ticks, carrier).toBeGreaterThan(plain.ticks);
      // Left out (job 3's duel), the riders change nothing
      const without = runSummonDuel(c1, carrier, foe, na, nb, { riders: false });
      expect({ hpLeftBp: without.hpLeftBp, ticks: without.ticks }, carrier).toEqual(plain);
    }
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

  it.runIf(DROP1_ABOVE_LIVE)('counts summons in the drop matrices only: the live matrix keeps the plain duel until the switch-on', () => {
    expect(SUMMONS_COUNT_FROM_DROP).toBe(1);
    // tools/counters.ts builds drop n's matrix with counterDuelFor(content, n): summons and riders from drop 1 on
    for (const [a, b] of [['kennel_master', 'greatsword_knight'], ['wooden_horse', 'phalangite']] as const) {
      const [na, nb] = counts(c1, a, b);
      const duel = counterDuelFor(c1, 1)(a, b, na, nb);
      expect(duel, `${a} vs ${b}`).toEqual(runSummonDuel(c1, a, b, na, nb));
      expect(duel.hpLeftBp, `${a} vs ${b}`).not.toEqual(runDuel(c1, a, b, na, nb).hpLeftBp);
    }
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
