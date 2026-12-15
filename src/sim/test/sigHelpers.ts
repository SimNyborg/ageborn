/**
 * Test content for the signature kinds (DESIGN A18.17): the frozen fixture with some cards given drop-1 fields
 * and, optionally, the formation table. Each call compiles its own content object (its own rules cache), so a
 * test can switch one rule on or off. Test data only; the drop's real rows live in the content overlay.
 */
import type { CompiledContent, FormationLinkRules, Side, UnitDef } from '@/contracts';
import { raw as fixtureRaw } from '../../../tests/fixtures/content';
import { simCtx } from '../debug';
import { compileForSim } from '../shim';
import type { UnitRt } from '../state';
import type { Sim } from '@/contracts';

/** The drop-1 formation table (A18.17.5 starting values). */
export const LINKS: FormationLinkRules = {
  linkLu: 48,
  shieldWall: { min: 2, behindLu: 100, bp: 3500 },
  phalanx: { damageBp: 2500 },
  wedge: { min: 2, behindBp: 5000, extraKnockbackLu: 20 },
  pack: { min: 3, speedBp: 1500, attackSpeedBp: 1500 },
};

export interface SigFixtureOpts {
  /** Per card id, a function from the fixture row to the test row. */
  units?: Readonly<Record<string, (u: UnitDef) => UnitDef>>;
  /** Extra rows, added to the fixture's first age. */
  add?: readonly UnitDef[];
  /** `economy.formation.links`; absent = none. */
  links?: FormationLinkRules;
}

/** The frozen fixture with the given signature patches, compiled by the sim's shim. */
export function sigFixture(o: SigFixtureOpts = {}): CompiledContent {
  const patch = o.units ?? {};
  const ages = fixtureRaw.ages.map((a, i) => ({
    ...a,
    units: [
      ...a.units.map((u) => {
        const f = patch[u.id];
        return f ? f(structuredClone(u)) : u;
      }),
      ...(i === 0 ? (o.add ?? []) : []),
    ],
  }));
  const formation = fixtureRaw.economy.formation;
  const economy = o.links && formation ? { ...fixtureRaw.economy, formation: { ...formation, links: o.links } } : fixtureRaw.economy;
  return compileForSim({ ...fixtureRaw, ages, economy });
}

/** The live unit with its internal fields (tests only). */
export function rt(sim: Sim, id: number): UnitRt {
  const u = simCtx(sim).s.units.find((x) => x.id === id);
  if (!u) throw new Error(`no unit ${id}`);
  return u;
}

/** Puts a side in Hold at its default flag (p 320), so troops gathered behind it stand still (test only). */
export function hold(sim: Sim, side: Side): void {
  simCtx(sim).s.sides[side].stance = 'hold';
}
