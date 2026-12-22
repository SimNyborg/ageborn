/**
 * Smoke: whole matches with all four track-A kinds of drop 2 on (DESIGN A18.17.17): Focus on the Bonker, Burn on the
 * Tuskback, Spotting for a Pebbler with a minimum range and a Spear Hunter whose throws mark, Rampage on the Mammoth
 * Matriarch. Scripted players through the end; the same seed gives the same hashes, HP stays in bounds, and the kinds
 * show in the events.
 */
import { describe, expect, it } from 'vitest';
import type { SimEvent, UnitDef } from '@/contracts';
import { simCtx } from '../debug';
import { baselineLoadout, matchConfig, runMatch, sideConfig } from './helpers';
import { sigPlayer } from './sigPlayer';
import { BURN_ECON, BURN_ON_HIT, FOCUS, RAMPAGE, SPOTTING_ECON, sig2aFixture } from './signatures2aHelpers';

const ALL = sig2aFixture({
  units: {
    bonker: (u: UnitDef) => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, focus: FOCUS })) }),
    tuskback: (u: UnitDef) => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, onHit: [...(a.onHit ?? []), BURN_ON_HIT] })) }),
    pebbler: (u: UnitDef) => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, minRange: 30 })) }),
    spear_hunter: (u: UnitDef) => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, onHit: [{ kind: 'mark', magnitudeBp: 1000, durationMs: 3000 }] })) }),
    mammoth_matriarch: (u: UnitDef) => ({ ...u, abilities: [...u.abilities, RAMPAGE] }),
  },
  burn: BURN_ECON,
  spotting: SPOTTING_ECON,
});

/** A Stone-only war (golden 18's pattern): build-order players hold to gather six troops, then charge. */
function play(seed: number) {
  const lo = baselineLoadout(ALL, 'stone');
  const units = ['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'mammoth_matriarch', 'pebbler', 'bonker'];
  const cfg = matchConfig({
    seed,
    format: 'short',
    content: ALL,
    sides: [
      sideConfig(ALL, { loadouts: { stone: { ...lo, units } } }),
      sideConfig(ALL, { isBot: true, label: 'AI Test', loadouts: { stone: { ...lo, units: [...units].reverse() } } }),
    ],
  });
  let bad = '';
  const r = runMatch(
    cfg,
    [
      sigPlayer(ALL, 0, { order: [0, 1, 2, 3, 1, 0, 4], gather: 6, regroup: 2, every: 10, turrets: 1 }),
      sigPlayer(ALL, 1, { order: [1, 3, 5, 4, 2, 6, 0], gather: 6, regroup: 2, every: 10, turrets: 1 }),
    ],
    {
      keepEvents: true,
      maxTicks: 12000,
      onTick: (sim) => {
        for (const u of simCtx(sim).s.units) {
          if (bad === '' && (u.hp < 0 || u.hp > u.maxHp || !Number.isInteger(u.hp) || u.shield < 0)) bad = `${u.card}#${u.id} hp ${u.hp}/${u.maxHp}`;
        }
      },
    },
  );
  return { r, bad };
}

const count = (ev: readonly SimEvent[], f: (e: SimEvent) => boolean) => ev.filter(f).length;

describe('drop 2 track A smoke (A18.17.17)', () => {
  it('two runs of a seed agree hash for hash; HP stays in bounds; every kind shows', () => {
    for (const seed of [1]) {
      const a = play(seed);
      const b = play(seed);
      expect(a.bad).toBe('');
      expect(b.r.sim.state.hashes).toEqual(a.r.sim.state.hashes);
      const ev = a.r.events;
      expect(count(ev, (e) => e.e === 'hit' && e.burn === true)).toBeGreaterThan(0);
      expect(count(ev, (e) => e.e === 'attackStarted' && (e.focus ?? 0) > 1)).toBeGreaterThan(0);
      expect(count(ev, (e) => e.e === 'projectileFired' && e.spotted === true)).toBeGreaterThan(0);
      expect(count(ev, (e) => e.e === 'rampage')).toBeGreaterThan(0);
    }
  });
});
