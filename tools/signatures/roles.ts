/**
 * Card roles read from the content's signature fields (DESIGN A18.17.3-A18.17.6, docs/signatures/PLAN.md rule 4:
 * never hard-coded card ids). The drop-1 exploit proxies (`tools/proxies.ts`), the G2 scenarios and the static
 * gates use them, so a drop's tuning, a held-back raider or a later drop's cards need no tool change. On the live
 * content (no signature fields yet) every predicate is false and the proxies fall back to the baseline plan.
 */
import type { AgeId, CardId, CompiledContent, FormationRole, SignatureFamily, UnitDef } from '../../src/contracts';
import { agesOf, unitsOfAge } from '../lib/plans';

/** Raider (A18.17.3): runs past enemy ranked troops and supports; only melee, forts and the base stop it. */
export const isRaider = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'raider');

/**
 * A raider card for the raider rush (G5): the `raider` ability, or a held-back raider, today's rules under the Raider
 * chip (A18.17.12, the `holdback.<card>` variant), so the rush spams the same cards whichever option the drop ships.
 * The same as `isRaider` on content without a held-back raider.
 */
export const isRaiderCard = (u: UnitDef): boolean => isRaider(u) || u.signature?.family === 'raider';

/** Cover (A18.17.3): its shield covers itself and the troops just behind it from straight shots. */
export const hasCover = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'cover');

/** Momentum (A18.17.3): a first-hit bonus with a run-up (today's first-hit bonus has none). */
export const isMomentum = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'firstHitBonus' && (a.runUpLu ?? 0) > 0);

/** Hardened (A18.17.3): every hit it takes is `perHit` weaker. */
export const isHardened = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'hardened' && a.perHit > 0);

/** The testudo (A18.17.6): the Legion's shell. */
export const isTestudo = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'testudo');

/** Shove (A18.17.3): every n-th swing knocks the target back. */
export const isShover = (u: UnitDef): boolean => u.attacks.some((a) => a.shove !== undefined);

/** Shatter (A18.17.3): hits strip shields and ignore Cover, Hardened, Mail and the testudo. */
export const isShatter = (u: UnitDef): boolean => u.attacks.some((a) => a.shatter === true);

/** Aimed Shot (A18.17.3): the view flag `aim` on a long windup. */
export const isAimed = (u: UnitDef): boolean => u.attacks.some((a) => a.aim === true);

/** An arcing first attack (the coverage rule's arcs pass shields, A18.17.4). */
export const isArc = (u: UnitDef): boolean => {
  const p = u.attacks[0]?.projectile;
  return p !== undefined && 'arc' in p && p.arc === true;
};

/**
 * Siege range (A18.17.3, data): the age's artillery Epic firing from far back, a ground-only first attack with a
 * range of at least 500 lu and a minimum range of at least 100 lu.
 */
export const isSiegeRange = (u: UnitDef): boolean => {
  const a = u.attacks[0];
  return a !== undefined && a.range >= 500 && (a.minRange ?? 0) >= 100 && a.hitsGround && !a.hitsAir;
};

/** A siege engine that fights only buildings (the Wooden Horse, the Battering Ram). */
export const isSiegeEngine = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'siegeOnly');

/** A leaper (Leap, `pounce`): it jumps the front onto troops at the back. */
export const isLeaper = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'pounce');

/** A summoner and the card it summons (the Kennel Master's War Hound, the Beast Caller's pup). */
export function summonOf(u: UnitDef): CardId | null {
  const s = u.abilities.find((a) => a.kind === 'summon');
  return s?.kind === 'summon' ? s.card : null;
}

/** A melee troop: its first attack reaches less than 100 lu (the A2.7 ranks' line; raiders stop at these). */
export const isMelee = (u: UnitDef): boolean => (u.attacks[0]?.range ?? 0) < 100;

/** An air unit. */
export const isAir = (u: UnitDef): boolean => u.tags.includes('air');

/** A shooter: a fighting troop whose first attack reaches 100 lu or more (supports left out). */
export const isShooter = (u: UnitDef): boolean => u.attacks.length > 0 && !isMelee(u) && !isSupport(u);

/** Slows on hit, or a foe aura that slows (the Dread aura): a slowed charger loses its run-up (A18.17.3). */
export const isSlow = (u: UnitDef): boolean =>
  u.attacks.some((a) => (a.onHit ?? []).some((s) => s.kind === 'slow')) || u.abilities.some((a) => a.kind === 'aura' && a.foe === true && a.status.kind === 'slow');

/** Chaff: a squad card (two or more bodies a charge spends its first hit on). */
export const isChaff = (u: UnitDef): boolean => (u.squad?.count ?? 1) >= 2;

/** A call-in: a strike called down on enemies (never covered, A18.17.4). */
export const isCallIn = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'callStrike');

/**
 * A breaker of Cover, the Shield Wall and the testudo (A18.17.14's G2 readings): arcs and lobs, Shatter, call-ins and
 * siege bolts, the hits a shield or a shell does not stop.
 */
export const isCoverBreaker = (u: UnitDef): boolean => isArc(u) || isShatter(u) || isCallIn(u) || isSiegeRange(u);

/** A War Cry (A18.17.3): the periodic shield aura, with or without timed boons. */
export const hasWarCry = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'periodicShieldAura');

/** A support troop (the follow rule's class; G4 leaves supports out). */
export const isSupport = (u: UnitDef): boolean => u.group === 'support' || u.role === 'support';

// Drop 2's kinds (A18.17.16-A18.17.17), read from their fields like the drop-1 roles above.

/** Burn (A18.17.17): an attack whose hits set the target burning. */
export const isBurn = (u: UnitDef): boolean => u.attacks.some((a) => (a.onHit ?? []).some((s) => s.kind === 'burn'));

/** Focus (A18.17.17): an attack whose consecutive hits on one target grow. */
export const isFocus = (u: UnitDef): boolean => u.attacks.some((a) => a.focus !== undefined);

/** Backstep (A18.17.17): hops back from melee. */
export const isBackstep = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'backstep');

/** Tunnel (A18.17.17): spawned on Charge it travels underground and surfaces at the enemy gate. */
export const isTunneler = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'tunnel');

/** A First Cut troop (item 15 4.2, the Samurai Age's Foot Samurai): the `draw` ability. */
export const isDraw = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'draw');

/** Overrun (A18.17.17): small and medium unbraced enemies do not block it; it tramples them. */
export const isOverrun = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'overrun');

/** Rampage (A18.17.17): each kill adds damage and a bite target. */
export const isRampage = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'rampage');

/** A marker (Spotting's, A18.17.17): an attack that applies a `mark` status (the Flare Spotter's flares, Sunder). */
export const isMarker = (u: UnitDef): boolean => u.attacks.some((a) => (a.onHit ?? []).some((s) => s.kind === 'mark'));

/**
 * A spotter's shooter (A18.17.17): a fighting troop whose first attack has a `minRange` (Long range and siege range),
 * so it may fire beyond its range at a marked enemy when the content has `economy.spotting`.
 */
export const canSpot = (u: UnitDef): boolean => (u.attacks[0]?.minRange ?? 0) > 0 && !isSupport(u);

/** A Firing Line and Square member (A18.17.5: `line`). */
export const isLine = (u: UnitDef): boolean => u.formation === 'line';

/** A healer (a `heal` ability): what Burn halves (A18.17.17). */
export const isHealer = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'heal');

/** Braced (a `brace` ability): Overrun's stop and the Wedge's breaker. */
export const isBraced = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'brace');

/** A large or huge troop: what stops an Overrun troop (its `maxSize` is medium in drop 2). */
export const isLarge = (u: UnitDef): boolean => u.size === 'large' || u.size === 'huge';

/** The card's formation role (A18.17.5), or null. */
export const formationRole = (u: UnitDef): FormationRole | null => u.formation ?? null;

/** The card's signature family (A18.17.1), or null on content without signatures. */
export const familyOf = (u: UnitDef): SignatureFamily | null => u.signature?.family ?? null;

/**
 * The age's units with a role, Legendaries last, then table order: the collectable units (`unitsOfAge`), which
 * include a drop's held-back new cards (the Legion is `released: false` until its art ships, but the gates measure
 * it, CONTENT's note).
 */
export function unitsWith(content: CompiledContent, age: AgeId, has: (u: UnitDef) => boolean): UnitDef[] {
  const us = unitsOfAge(content, age).filter(has);
  return [...us.filter((u) => u.rarity !== 'legendary'), ...us.filter((u) => u.rarity === 'legendary')];
}

/** The ages a drop's content gives signatures, in age order. */
export function signatureAges(content: CompiledContent): AgeId[] {
  return agesOf(content).filter((age) => unitsOfAge(content, age).some((u) => u.signature !== undefined));
}

/** Whether the content carries any signature fields (a drop's content; the live content has none yet). */
export function hasSignatures(content: CompiledContent): boolean {
  return Object.values(content.units).some((u) => u.signature !== undefined);
}
