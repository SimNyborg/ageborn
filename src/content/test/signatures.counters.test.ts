/**
 * The counter matrix of signature drop 1 (DESIGN B4, A18.17.13; CONTENT C5): `generated/counters.sig1.json`, written
 * by `npx tsx tools/counters.ts --signatures 1` from `contentFor({ signatures: 1 })`, names its drop in its input
 * hash and covers every collectable card of the drop, the held-back Legion included. Its duels count a summoner's
 * summons and a carrier's riders with their side from their spawn (`tools/counterDuel.ts`, the lead's decisions of
 * 2026-12-21).
 *
 * Staleness is not a test failure here, unlike the live matrix (`counters.test.ts`): the drop's matrix serves the
 * tools and the gates, and it lags on purpose while the sim's drop-1 kinds land with `SIM_VERSION` unchanged. It is
 * regenerated after each SIM milestone and tuning pass; `npx tsx tools/counters.ts --signatures 1 --check` reports it.
 */
import { describe, expect, it } from 'vitest';
import { BP } from '@/core/fixed';
import { counterInputHash, parseCounterFile, SIM_DUEL_ENGINE } from '../counters/matrix';
import countersSig0Json from '../generated/counters.sig0.json';
import { applySignatures, contentFor, counterFileFor } from '../drops';
import { LIVE_SIGNATURE_DROP, baseMetaTables, content, counterFile } from '../index';
import { raw } from '../raw';
import { SIM_VERSION } from '@/sim/replay';

/**
 * Tests of drop 1 as a drop above the live game (its own counter matrix file). They run while the live game
 * plays drop 0; once drop 1 is live (R4) counters.json is drop 1's matrix and drop 2's tests cover the drop files
 * (`docs/requests/drop1-recheck-r4-checklist.md`).
 */
const DROP1_ABOVE_LIVE = LIVE_SIGNATURE_DROP < 1;


const file = counterFileFor(1);
const drop1 = contentFor({ signatures: 1 });

describe('generated/counters.sig1.json (A18.17.13)', () => {
  it.runIf(DROP1_ABOVE_LIVE)('is drop 1\'s own file and names its drop', () => {
    expect(file).not.toBe(counterFile);
    expect(file.inputHash).toMatch(/^sig1-[0-9a-f]{8}$/);
    expect(file.engine).toBe(SIM_DUEL_ENGINE);
    expect(drop1.counters.legion).toBeDefined();
  });

  it('covers every collectable unit of drop 1, released or held back, in content order', () => {
    const units = applySignatures(raw, baseMetaTables, 1).raw.ages.flatMap((t) => t.units).filter((u) => !u.hidden).map((u) => u.id);
    expect(file.units).toEqual(units);
    expect(file.units).toContain('legion');
  });

  it('holds a full antisymmetric matrix in bp, mirrors even', () => {
    const M = (a: string, b: string): number => file.matrixBp[a]?.[b] ?? Number.NaN;
    for (const a of file.units) {
      expect(M(a, a), a).toBe(BP / 2);
      for (const b of file.units) expect(M(a, b) + M(b, a), `${a}/${b}`).toBe(BP);
    }
  });

  it('rates the counters renamed for G2 as answers (≥ 60; the lead\'s readings of 2026-12-21, CONTENT jobs 3 and 4, F1)', () => {
    // Siege range inside 150 lu and cheaper cards that lose to a Legendary or an Epic gave way to cards that win, and
    // so did the counters that lose to a carrier with its riders or to a summoner with its summons
    const renamed: [string, string][] = [
      ['war_chariot', 'war_elephant'],
      ['ursa_paladin', 'squire_pair'],
      ['javelineer', 'rhodian_slingers'],
      ['cave_bear', 'hunting_wolves'],
      ['belly_bowman', 'bronze_colossus'],
      ['bronze_colossus', 'wooden_horse'],
      ['kennel_master', 'siege_belfry'],
      ['yeoman_archer', 'kennel_master'],
      // F1 (2026-12-23): the 22 named counters that still lost on the final matrix (sig1-2308c11b); the slows named
      // against the chargers gave way to the braced Anti-heavies that win the fight
      ['cave_bear', 'bonker'],
      ['boulder_hurler', 'tuskback'],
      ['tuskback', 'sabertooth'],
      ['cave_bear', 'woolly_rhino'],
      ['mammoth_matriarch', 'cave_bear'],
      ['minotaur', 'hoplite'],
      ['belly_bowman', 'war_chariot'],
      ['javelineer', 'phalangite'],
      ['war_chariot', 'amazon_rider'],
      ['war_chariot', 'legion'],
      ['warhammer_sergeant', 'destrier_knight'],
      ['brigand', 'pikeman'],
      ['kennel_master', 'flailman'],
      ['kennel_master', 'greatsword_knight'],
      ['destrier_knight', 'yeoman_archer'],
      ['kennel_master', 'warhammer_sergeant'],
      ['kennel_master', 'lindworm'],
      ['ursa_paladin', 'lindworm'],
      // F1e (2026-12-24): the Atlatl Thrower lost the Pelt Rager's front scenario after the two-pass de-phase
      ['woolly_rhino', 'pelt_rager'],
    ];
    for (const [x, card] of renamed) {
      expect(drop1.units[card]?.signature?.counters, card).toContain(x);
      expect(file.matrixBp[x]?.[card], `${x} vs ${card}`).toBeGreaterThanOrEqual(6000);
    }
  });

  it.runIf(DROP1_ABOVE_LIVE)('records the hash of the drop-1 duel inputs it was made from (stale only by a later content change)', () => {
    const t = applySignatures(raw, baseMetaTables, 1).raw;
    const now = `sig1-${counterInputHash(t.ages.flatMap((x) => x.units), t.economy, t.battle, SIM_VERSION)}`;
    // Informational: a mismatch means drop1.ts changed since the last regeneration (not a failure, see above).
    if (file.inputHash !== now) console.info(`counters.sig1.json is stale (${file.inputHash} vs ${now}): npx tsx tools/counters.ts --signatures 1`);
    expect(file.inputHash.startsWith('sig1-')).toBe(true);
  });
});

describe('generated/counters.sig0.json (drop 0, PLAN 9 R4 step 4)', () => {
  it('is drop 0\'s own file: the live matrix while drop 0 is live, its own once drop 1 is', () => {
    const d0 = parseCounterFile(countersSig0Json);
    expect(d0.inputHash).toMatch(/^sig0-[0-9a-f]{8}$/);
    if ((LIVE_SIGNATURE_DROP as number) === 0) {
      // the same duels as counters.json, under drop 0's own name (the switch-on regenerates it at 11.0.0)
      expect(d0.inputHash).toBe(`sig0-${counterFile.inputHash}`);
      expect(d0.units).toEqual(counterFile.units);
      expect(d0.matrixBp).toEqual(counterFile.matrixBp);
    } else {
      expect(counterFileFor(0).inputHash).toBe(d0.inputHash);
      expect(contentFor({ signatures: 0 }).counters).not.toBe(content.counters);
    }
  });
});
