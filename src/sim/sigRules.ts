/**
 * Signatures and formations (DESIGN A18.17, queue items 51 and 52): the drop kinds compiled into runtime
 * units (mlu, ticks, bp). Content without the new fields compiles to nulls and zeros, so every rule built on
 * them is inert on it and live replays keep their hashes (A18.17.13). Compile-time only: this module imports
 * contracts and core, so `rules.ts` can use it without an import cycle; the runtime rules are in
 * `signatures.ts` and `systems/formations.ts`.
 */
import type { AbilityDef, CompiledContent, DmgType, FormationKind, FormationLinkRules, FormationRole, UnitDef } from '@/contracts';
import { MILLI, msToTicks } from '@/core';

/** Damage-type bits for the coverage rule's `stops` masks (A18.17.4). */
export const DMG_BIT: Readonly<Record<DmgType, number>> = { blunt: 1, slash: 2, pierce: 4, bullet: 8, laser: 16, blast: 32 };
/** Every damage type: the kneeling Firing Line front has no type limit (A18.17.5). */
export const ALL_DMG = 63;

/** Formation roles as small integers (A18.17.5); 0 = none. */
export const ROLE_NONE = 0;
export const ROLE_COVER = 1;
export const ROLE_SHOVE = 2;
export const ROLE_REACH = 3;
export const ROLE_CHARGER = 4;
export const ROLE_BEAST = 5;
export const ROLE_LINE = 6;

const ROLE_OF: Readonly<Record<FormationRole, number>> = {
  cover: ROLE_COVER,
  shove: ROLE_SHOVE,
  reach: ROLE_REACH,
  charger: ROLE_CHARGER,
  beast: ROLE_BEAST,
  line: ROLE_LINE,
};

/** Formation kinds as small integers in the priority order of A18.17.5; 0 = none. */
export const FORM_NONE = 0;
export const FORM_TESTUDO = 1;
export const FORM_SQUARE = 2;
export const FORM_WALL = 3;
export const FORM_PHALANX = 4;
export const FORM_LINE = 5;
export const FORM_WEDGE = 6;
export const FORM_PACK = 7;
/** The contract names of the formation kinds, indexed by the integers above. */
export const FORM_KINDS: readonly (FormationKind | null)[] = [null, 'testudo', 'square', 'shieldWall', 'phalanx', 'firingLine', 'wedge', 'pack'];

/** Momentum (A18.17.3): the run-up (mlu), the charge pace bonus and the charge hit (bp, mlu). */
export interface MomentumRules {
  runUp: number;
  chargeBp: number;
  multBp: number;
  kb: number;
}

/** Cover (A18.17.3): reach behind the shield (mlu), the share it stops (bp), the damage types (bits). */
export interface CoverRules {
  behind: number;
  bp: number;
  stops: number;
}

/**
 * The Legion's testudo (A18.17.6, queue item 45): the share a closed shell takes off a covered shot (bp), the
 * shields' damage types (bits), the roof's largest splash (mlu), the pace while closing or closed (bp), the link
 * and open distances (mlu) and the phase times (ticks).
 */
export interface TestudoRules {
  bp: number;
  stops: number;
  maxSplash: number;
  paceBp: number;
  link: number;
  open: number;
  closeTicks: number;
  openTicks: number;
  quietTicks: number;
  relockTicks: number;
}

/** A unit's signature rules (null on every unit of content that predates signatures). */
export interface SigUnitRules {
  momentum: MomentumRules | null;
  cover: CoverRules | null;
  /** Hardened (A18.17.3): the flat cut per hit taken, whole HP at level 1 (0 = none). */
  hardened: number;
  /** Raider (A18.17.3): plunder per base hit in milli-gold (0 = none); null when not a raider. */
  raider: { plunder: number } | null;
  /** The formation role (A18.17.5), `ROLE_*`. */
  role: number;
  /** The Legion's testudo (A18.17.6); null on every other unit. */
  testudo: TestudoRules | null;
}

/** The formation table (A18.17.5) in runtime units; an absent formation is null (switched off). */
export interface LinkRules {
  /** Centre distance (mlu) at which two neighbours in the file are linked. */
  link: number;
  shieldWall: { min: number; behind: number; bp: number } | null;
  phalanx: { damageBp: number } | null;
  wedge: { min: number; behindBp: number; extraKb: number } | null;
  pack: { min: number; speedBp: number; attackSpeedBp: number } | null;
  firingLine: { min: number; damageBp: number; kneelBp: number } | null;
  /** The Square; `braceKb` is the content's Brace knockback resist (A2.7), which its members take. */
  square: { min: number; trigger: number; holdTicks: number; vsChargeBp: number; fireRateBp: number; speedBp: number; braceKb: number } | null;
  /** The grace (F1): ticks a member keeps its formation after it last qualified; 0 = none. */
  graceTicks: number;
}

const mlu = (lu: number): number => Math.round(lu * MILLI);

function stopsMask(types: readonly DmgType[]): number {
  let m = 0;
  for (const t of types) m |= DMG_BIT[t];
  return m;
}

/** A unit's signature rules from its card, or null when it uses none (A18.17.3). */
export function sigUnitRules(def: UnitDef): SigUnitRules | null {
  let momentum: MomentumRules | null = null;
  let cover: CoverRules | null = null;
  let hardened = 0;
  let raider: { plunder: number } | null = null;
  let testudo: TestudoRules | null = null;
  for (const ab of def.abilities as readonly AbilityDef[]) {
    switch (ab.kind) {
      case 'firstHitBonus':
        if (ab.runUpLu !== undefined && ab.runUpLu > 0) {
          momentum = { runUp: mlu(ab.runUpLu), chargeBp: ab.chargeSpeedBp ?? 0, multBp: ab.multBp, kb: mlu(ab.knockback) };
        }
        break;
      case 'cover':
        cover = { behind: mlu(ab.behindLu), bp: ab.bp, stops: stopsMask(ab.stops) };
        break;
      case 'hardened':
        hardened = ab.perHit > 0 ? Math.trunc(ab.perHit) : 0;
        break;
      case 'raider':
        raider = { plunder: Math.max(0, Math.trunc(ab.plunderGold ?? 0)) * MILLI };
        break;
      case 'testudo':
        testudo = {
          bp: ab.bp,
          stops: stopsMask(ab.stops),
          maxSplash: mlu(ab.maxSplashLu),
          paceBp: ab.paceBp,
          link: mlu(ab.linkLu),
          open: mlu(ab.openLu),
          closeTicks: msToTicks(ab.closeMs),
          openTicks: msToTicks(ab.openMs),
          quietTicks: msToTicks(ab.quietMs),
          relockTicks: msToTicks(ab.relockMs),
        };
        break;
      default:
        break;
    }
  }
  const role = def.formation ? ROLE_OF[def.formation] : ROLE_NONE;
  if (!momentum && !cover && hardened === 0 && !raider && role === ROLE_NONE && !testudo) return null;
  return { momentum, cover, hardened, raider, role, testudo };
}

/**
 * The formation table of the content (`economy.formation.links`), or null when absent (A18.17.5). `braceKb` is the
 * content's Brace knockback resist (bp), which a Square's members take.
 */
export function linkRules(content: CompiledContent, braceKb: number): LinkRules | null {
  const l = (content.economy.formation as { links?: FormationLinkRules } | undefined)?.links;
  if (!l || !(l.linkLu > 0)) return null;
  return {
    link: mlu(l.linkLu),
    shieldWall: l.shieldWall ? { min: Math.max(2, l.shieldWall.min), behind: mlu(l.shieldWall.behindLu), bp: l.shieldWall.bp } : null,
    phalanx: l.phalanx ? { damageBp: l.phalanx.damageBp } : null,
    wedge: l.wedge ? { min: Math.max(2, l.wedge.min), behindBp: l.wedge.behindBp, extraKb: mlu(l.wedge.extraKnockbackLu) } : null,
    pack: l.pack ? { min: Math.max(2, l.pack.min), speedBp: l.pack.speedBp, attackSpeedBp: l.pack.attackSpeedBp } : null,
    firingLine: l.firingLine ? { min: Math.max(2, l.firingLine.min), damageBp: l.firingLine.damageBp, kneelBp: l.firingLine.kneelBp } : null,
    square: l.square
      ? {
          min: Math.max(2, l.square.min),
          trigger: mlu(l.square.triggerLu),
          holdTicks: msToTicks(l.square.holdMs),
          vsChargeBp: l.square.vsChargeBp,
          fireRateBp: l.square.fireRateBp,
          speedBp: l.square.speedBp,
          braceKb,
        }
      : null,
    graceTicks: l.graceMs !== undefined && l.graceMs > 0 ? msToTicks(l.graceMs) : 0,
  };
}
