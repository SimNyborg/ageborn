/**
 * Signatures drop 3, SIM-A3 (DESIGN A18.17.18): the shared delayed impact's record type and the pure pieces around it
 * (its compiled blast attack, its creation with a pid, its hash). The machinery itself is `systems/delayedImpact.ts`;
 * Fuse sticks charges in `systems/fuse.ts`, Dive locks points in `systems/dive.ts`.
 *
 * Inert by construction: a record exists only after a Fuse swing lands or a diver locks a point, which needs content
 * with `AttackDef.fuse` or the `dive` ability. Before the first one `SimStateRt.delayed` is absent, and the hash covers
 * the list only while one is pending (tag −85, the lead's M0 assignment), so every golden keeps its hash.
 */
import type { CardId, Side } from '@/contracts';
import type { Fnv1a } from '@/core';
import type { AttackRules, EconRules } from './rules';
import type { Ctx } from './state';

/**
 * What a delayed impact does when it lands: `fuse` a Fuse charge's point splash around its carrier, `bomb` a dive's
 * splash on the locked point, `strafe` a dive's line through it.
 */
export type DelayedShape = 'fuse' | 'bomb' | 'strafe';

/**
 * One pending delayed impact (A18.17.18 "The shared delayed impact"). Every field is a plain value, hashed while the
 * record is pending. Records are kept in pid order (`pid` comes from the shared id counter when the record is made), so
 * they arrive among the shots of their tick by pid (tie-break 1).
 */
export interface DelayedRt {
  pid: number;
  kind: 'fuse' | 'dive';
  shape: DelayedShape;
  /** The source's side (the planter's or the diver's). */
  side: Side;
  /** The planter or the diver: read once on the arrival tick (dead, stunned, or caught by an enemy power). */
  src: number;
  /** The source's card (the hit's `sourceCard`, so kills and bounty go to it). */
  card: CardId;
  /** The source check applies (a Fuse's `needsPlanter`; always for a dive). */
  check: boolean;
  /**
   * Caught by an enemy power (the lead's ruling 14.1.1, "judged at the cast"): a cast that can hit the source started
   * while the record was pending with the source in its zone, or was already running when the record was made with the
   * source in its zone then. A caught record duds or is spoiled on its tick.
   */
  caught: boolean;
  /** Fuse: the carrier's id (the `fuse` events' `id`); 0 for a dive. */
  carrier: number;
  /** Fuse: the carrier still carries it (alive when last followed); false once it died. Always false for a dive. */
  on: boolean;
  /** World x in milli-lu: the carrier's last x (followed in step 10) or the dive's locked x. */
  x: number;
  /** The arrival tick (B3 step 10). */
  tick: number;
  /** Damage in centi at the source's level: the swing's hit × `blastBp`, or the dive's damage. */
  dmg: number;
  /** The source's damage buff, bp, fixed at the swing or the lock. */
  buff: number;
  /** The blast radius or the dive's half width, mlu. */
  radius: number;
  /** The most targets it hits. */
  cap: number;
  /** The source card's index in `SimRules.unitList`. */
  ri: number;
  /** Fuse: the index of the planting attack (its type mods and damage type); −1 for a dive. */
  ai: number;
  /** The planter's research at the swing (Hunters' tag bonus, its Troops class); 0, 0, −1 for a dive. */
  vsTags: number;
  vsBp: number;
  cls: number;
}

/** The fields of a new record; `pid` is assigned by {@link addDelayed}. */
export type NewDelayed = Omit<DelayedRt, 'pid'>;

/** Adds a pending delayed impact with the next shared id as its pid, and returns it. Creates the list on first use. */
export function addDelayed(ctx: Ctx, rec: NewDelayed): DelayedRt {
  const d: DelayedRt = { pid: ctx.s.nextId, ...rec };
  ctx.s.nextId += 1;
  const list = ctx.s.delayed;
  if (list === undefined) ctx.s.delayed = [d];
  else list.push(d);
  return d;
}

/**
 * Hashes the pending delayed impacts: the count, then every record. `hashState.ts` calls it only while one is pending,
 * behind its tag −85 (written there, so the tag test sees it), so older states hash as before.
 */
export function hashDelayed(h: Fnv1a, list: readonly DelayedRt[]): void {
  h.int(list.length);
  for (const d of list) {
    h.int(d.pid).str(d.kind).str(d.shape).int(d.side).int(d.src).str(d.card).bool(d.check).bool(d.caught).int(d.carrier).bool(d.on);
    h.int(d.x).int(d.tick).int(d.dmg).int(d.buff).int(d.radius).int(d.cap).int(d.ri).int(d.ai).int(d.vsTags).int(d.vsBp).int(d.cls);
  }
}

const BLAST_ATTACKS = new WeakMap<AttackRules, AttackRules>();

/**
 * The attack a Fuse blast resolves with: the planting attack's damage type and type mods (the ×3 against armored and
 * mech), as a point splash of the fuse's radius under the area rule, past every shield. It is no swing (A18.17.18): not melee (so the leap
 * filter never applies), no on-hit statuses, no drag or pull, no focus, shove or second fuse. Derived once per attack.
 */
export function blastAttack(a: AttackRules, econ: EconRules): AttackRules {
  const cached = BLAST_ATTACKS.get(a);
  if (cached !== undefined) return cached;
  const b: AttackRules = {
    ...a,
    melee: false,
    // Never covered (A18.17.18): no Cover, Shield Wall or roof stops a charge that is already stuck.
    coverPass: true,
    area: 'splash',
    radius: a.fuse ? a.fuse.radius : 0,
    count: 1,
    maxTargets: econ.areaMaxTargets,
    volley: 1,
    scatter: 0,
    onHit: [],
    drag: 0,
    pullRadius: 0,
    pullFracBp: 0,
    shove: null,
    focus: null,
    fuse: null,
    volleyStep: 0,
  };
  BLAST_ATTACKS.set(a, b);
  return b;
}
