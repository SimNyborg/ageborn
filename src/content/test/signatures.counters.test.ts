/**
 * The counter matrix of signature drop 1 (DESIGN B4, A18.17.13; CONTENT C5): `generated/counters.sig1.json`, written
 * by `npx tsx tools/counters.ts --signatures 1` from `contentFor({ signatures: 1 })`, names its drop in its input
 * hash and covers every collectable card of the drop, the held-back Legion included. Its duels count a summoner's
 * summons with their side from their spawn (`tools/counterDuel.ts`, the lead's decision of 2026-12-21).
 *
 * Staleness is not a test failure here, unlike the live matrix (`counters.test.ts`): the drop's matrix serves the
 * tools and the gates, and it lags on purpose while the sim's drop-1 kinds land with `SIM_VERSION` unchanged. It is
 * regenerated after each SIM milestone and tuning pass; `npx tsx tools/counters.ts --signatures 1 --check` reports it.
 */
import { describe, expect, it } from 'vitest';
import { BP } from '@/core/fixed';
import { counterInputHash, SIM_DUEL_ENGINE } from '../counters/matrix';
import { applySignatures, contentFor, counterFileFor } from '../drops';
import { counterFile, metaTables } from '../index';
import { raw } from '../raw';
import { SIM_VERSION } from '@/sim/replay';

const file = counterFileFor(1);
const drop1 = contentFor({ signatures: 1 });

describe('generated/counters.sig1.json (A18.17.13)', () => {
  it('is drop 1\'s own file and names its drop', () => {
    expect(file).not.toBe(counterFile);
    expect(file.inputHash).toMatch(/^sig1-[0-9a-f]{8}$/);
    expect(file.engine).toBe(SIM_DUEL_ENGINE);
    expect(drop1.counters.legion).toBeDefined();
  });

  it('covers every collectable unit of drop 1, released or held back, in content order', () => {
    const units = applySignatures(raw, metaTables, 1).raw.ages.flatMap((t) => t.units).filter((u) => !u.hidden).map((u) => u.id);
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

  it('rates the counters renamed for G2 as answers (≥ 60; the lead\'s readings of 2026-12-21, CONTENT job 3)', () => {
    // Siege range inside 150 lu and cheaper cards that lose to a Legendary or an Epic gave way to cards that win
    const renamed: [string, string][] = [
      ['war_chariot', 'war_elephant'],
      ['ursa_paladin', 'squire_pair'],
      ['war_elephant', 'wooden_horse'],
      ['javelineer', 'rhodian_slingers'],
      ['cave_bear', 'hunting_wolves'],
      ['belly_bowman', 'bronze_colossus'],
    ];
    for (const [x, card] of renamed) {
      expect(drop1.units[card]?.signature?.counters, card).toContain(x);
      expect(file.matrixBp[x]?.[card], `${x} vs ${card}`).toBeGreaterThanOrEqual(6000);
    }
  });

  it('records the hash of the drop-1 duel inputs it was made from (stale only by a later content change)', () => {
    const t = applySignatures(raw, metaTables, 1).raw;
    const now = `sig1-${counterInputHash(t.ages.flatMap((x) => x.units), t.economy, t.battle, SIM_VERSION)}`;
    // Informational: a mismatch means drop1.ts changed since the last regeneration (not a failure, see above).
    if (file.inputHash !== now) console.info(`counters.sig1.json is stale (${file.inputHash} vs ${now}): npx tsx tools/counters.ts --signatures 1`);
    expect(file.inputHash.startsWith('sig1-')).toBe(true);
  });
});
