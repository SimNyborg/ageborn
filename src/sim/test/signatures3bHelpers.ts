/**
 * Test content for drop 3's track-B kinds (DESIGN A18.17.18: the EMP switch, heal tags, the pulse status, the volley
 * row, the splash stagger, primed): the frozen fixture with some cards given drop-3 fields (A18.17.18's starting
 * numbers), and small tools to drive one tick exactly. Each call compiles its own content object (its own rules cache).
 * Test data only; drop 3's rows live in the content overlay (`src/content/raw/signatures/drop3.ts`, CONTENT-3).
 */
import type { AbilityDef, CompiledContent, EconomyRules, FormationLinkRules, Sim, SimEvent, UnitDef } from '@/contracts';
import { raw as fixtureRaw } from '../../../tests/fixtures/content';
import { simCtx } from '../debug';
import type { AttackRules } from '../rules';
import { compileForSim } from '../shim';
import { fireProjectile } from '../systems/projectiles';
import { unitRules } from '../units';
import { rt } from './sigHelpers';

/** The Barrier Trooper's hardlight wall (A18.17.18). */
export const HARDLIGHT: AbilityDef = { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true };
/** The EMP Saboteur's pulse with the switch (A18.17.18). */
export const EMP_SWITCH: AbilityDef = { kind: 'emp', everyMs: 8000, triggerRadius: 120, radius: 120, stunMs: 1500, hardlightOffMs: 3000 };
/** The Sky Hermit's pulse (A18.17.18): a 4 s mark, no freeze. */
export const HERMIT_PULSE: AbilityDef = {
  kind: 'timeStop',
  everyMs: 14000,
  radius: 120,
  freezeMs: 0,
  legendaryFreezeMs: 0,
  statuses: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }],
};
/** The drop-1 formation table with the F1 grace (A18.17.5). */
export const LINKS3: FormationLinkRules = {
  linkLu: 48,
  graceMs: 500,
  shieldWall: { min: 2, behindLu: 100, bp: 3500 },
  phalanx: { damageBp: 2500 },
};

/** A still troop (speed 0). */
export const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });
/** A still Barrier Trooper: the card's guard resist replaced by the hardlight wall, the `cover` role. */
export const trooper = (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  formation: 'cover',
  abilities: [...u.abilities.filter((a) => a.kind !== 'resist'), HARDLIGHT],
});
/** The card's EMP gains the switch (`hardlightOffMs`, default 3 s); still. */
export const saboteur =
  (offMs = 3000) =>
  (u: UnitDef): UnitDef => ({
    ...u,
    speed: 0,
    abilities: u.abilities.map((a) => (a.kind === 'emp' ? { ...a, hardlightOffMs: offMs } : a)),
  });
/** Adds an ability (or replaces the card's ability of that kind). */
export const withAbility =
  (ab: AbilityDef, o: { speed?: number } = {}) =>
  (u: UnitDef): UnitDef => ({
    ...u,
    ...(o.speed !== undefined ? { speed: o.speed } : {}),
    abilities: [...u.abilities.filter((a) => a.kind !== ab.kind), ab],
  });
/** Marks the card's signature `primed` (a minimal signature row when it has none). */
export const primedSig = (u: UnitDef): UnitDef => ({
  ...u,
  signature: { family: u.signature?.family ?? 'emp', strongKey: `card.${u.id}.strong`, weakKey: `card.${u.id}.weak`, counters: [], ...u.signature, primed: true },
});
/** Chains row patches. */
export const all =
  (...fs: ((u: UnitDef) => UnitDef)[]) =>
  (u: UnitDef): UnitDef =>
    fs.reduce((x, f) => f(x), u);

export interface Sig3bOpts {
  units?: Readonly<Record<string, (u: UnitDef) => UnitDef>>;
  links?: FormationLinkRules;
  spotting?: EconomyRules['spotting'];
  burn?: EconomyRules['burn'];
}

/** The frozen fixture with the given patches, compiled by the sim's shim. */
export function sig3bFixture(o: Sig3bOpts = {}): CompiledContent {
  const patch = o.units ?? {};
  const ages = fixtureRaw.ages.map((a) => ({
    ...a,
    units: a.units.map((u) => {
      const f = patch[u.id];
      return f ? f(structuredClone(u)) : u;
    }),
  }));
  const economy: EconomyRules = { ...fixtureRaw.economy };
  if (o.spotting) economy.spotting = o.spotting;
  if (o.burn) economy.burn = o.burn;
  const formation = fixtureRaw.economy.formation;
  if (o.links && formation) economy.formation = { ...formation, links: o.links };
  return compileForSim({ ...fixtureRaw, ages, economy });
}

/**
 * Fires `shooter`'s first attack at `target` so that it lands on the next tick (step 10, then step 13), after that
 * tick's formation pass (step 6) and abilities (step 7): the "shot in the same tick" of A18.17.18.
 */
export function shootNextTick(sim: Sim, shooter: number, target: number): void {
  const ctx = simCtx(sim);
  const s = rt(sim, shooter);
  const t = rt(sim, target);
  const r = unitRules(ctx, s);
  const a = r.attacks[0] as AttackRules;
  fireProjectile(ctx, {
    side: s.side,
    sourceId: s.id,
    sourceCard: s.card,
    sourceKind: 'unit',
    owner: 'unit',
    ri: r.idx,
    a,
    attackIndex: 0,
    targetId: t.id,
    fromX: s.x,
    toX: t.x,
    dmg: a.damage * 100,
    vsBase: 0,
    dmgBuffBp: 0,
    mount: -1,
    travelTicks: 1,
  });
}

/** The events of one kind in a stream. */
export function evs<K extends SimEvent['e']>(events: readonly SimEvent[], e: K): (SimEvent & { e: K })[] {
  return events.filter((x): x is SimEvent & { e: K } => x.e === e);
}

/** The side-1 own-side progress (lu) at which a side-1 `card` stands `gapLu` edge to edge ahead of side-0 unit `from`. */
export function facing(sim: Sim, from: number, card: string, gapLu: number): number {
  const ctx = simCtx(sim);
  const u = rt(sim, from);
  const half = (ctx.rules.units[card]?.half ?? 0) / 1000;
  return 2000 - (u.x / 1000 + unitRules(ctx, u).half / 1000 + gapLu + half);
}

/** A Dive Bomber's (bomb) or a Strafer's (strafe) dive on fixture numbers (A18.17.18; the search is SIM-A3's). */
export const dive = (shape: 'bomb' | 'strafe'): AbilityDef => ({
  kind: 'dive',
  everyMs: shape === 'bomb' ? 6000 : 8000,
  searchLu: shape === 'bomb' ? 300 : 200,
  minTargets: 2,
  telegraphMs: 2000,
  shape,
  halfLu: shape === 'bomb' ? 50 : 60,
  damage: shape === 'bomb' ? 170 : 70,
  dmgType: shape === 'bomb' ? 'blast' : 'laser',
  maxTargets: shape === 'bomb' ? 6 : 4,
  sideLockoutMs: 2000,
  ...(shape === 'bomb' ? { escortLu: 60 } : {}),
});
