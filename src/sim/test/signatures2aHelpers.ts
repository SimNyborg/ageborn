/**
 * Test content for the drop-2 kinds of track A (DESIGN A18.17.17: Burn, Focus, Rampage, Spotting): the frozen fixture
 * with some cards given drop-2 fields and, optionally, `economy.burn`, `economy.spotting` and the formation table.
 * Each call compiles its own content object (its own rules cache). Test data only; drop 2's rows live in the content
 * overlay (`src/content/raw/signatures/drop2.ts`).
 */
import type { CompiledContent, EconomyRules, FormationLinkRules, Sim, UnitDef } from '@/contracts';
import { MILLI } from '@/core';
import { raw as fixtureRaw } from '../../../tests/fixtures/content';
import { simCtx } from '../debug';
import { compileForSim } from '../shim';
import { unitRules } from '../units';
import { rt } from './sigHelpers';

/** Drop 2's starting numbers (A18.17.17). */
export const BURN_ECON: NonNullable<EconomyRules['burn']> = { healBp: 5000 };
export const SPOTTING_ECON: NonNullable<EconomyRules['spotting']> = { extraLu: 100, marks: ['mark'] };
export const FOCUS = { stepBp: 3000, maxBp: 25000, resetMs: 2000 } as const;
export const RAMPAGE = { kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 } as const;
export const BURN_ON_HIT = { kind: 'burn', magnitudeBp: 1500, durationMs: 3000 } as const;

export interface Sig2aOpts {
  units?: Readonly<Record<string, (u: UnitDef) => UnitDef>>;
  /** Extra rows, added to the fixture's first age. */
  add?: readonly UnitDef[];
  burn?: EconomyRules['burn'];
  spotting?: EconomyRules['spotting'];
  links?: FormationLinkRules;
}

/** The frozen fixture with the given patches, compiled by the sim's shim. */
export function sig2aFixture(o: Sig2aOpts = {}): CompiledContent {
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
  const economy: EconomyRules = { ...fixtureRaw.economy };
  if (o.burn) economy.burn = o.burn;
  if (o.spotting) economy.spotting = o.spotting;
  const formation = fixtureRaw.economy.formation;
  if (o.links && formation) economy.formation = { ...formation, links: o.links };
  return compileForSim({ ...fixtureRaw, ages, economy });
}

/** A still, sturdy foe with no attack (it never fights back), `hp` whole HP. */
export const post =
  (hp = 100000) =>
  (u: UnitDef): UnitDef => ({ ...u, hp, speed: 0, attacks: [], abilities: [] });

/** Edge-to-edge distance between two live units, whole lu (tests only). */
export function edgeLu(sim: Sim, a: number, b: number): number {
  const ctx = simCtx(sim);
  const ua = rt(sim, a);
  const ub = rt(sim, b);
  const d = Math.abs(ua.x - ub.x) - unitRules(ctx, ua).half - unitRules(ctx, ub).half;
  return d / MILLI;
}

/** The own-side progress (lu) at which a side-1 unit of `card` stands `gapLu` edge to edge ahead of a side-0 unit. */
export function pAhead(sim: Sim, from: number, card: string, gapLu: number): number {
  const ctx = simCtx(sim);
  const u = rt(sim, from);
  const half = (ctx.rules.units[card]?.half ?? 0) / MILLI;
  const x = u.x / MILLI + unitRules(ctx, u).half / MILLI + gapLu + half;
  return 2000 - x;
}
