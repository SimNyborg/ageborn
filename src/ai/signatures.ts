/**
 * The brain's signature rules (DESIGN A18.17.11, docs/signatures/ai-1.md tasks 3-6): raids, the Legion, formations,
 * Cover first, the War Cry and the Generals' styles, with the same commands and the same public information as a
 * player (A7.1).
 *
 * Every rule reads only drop-1 facts: a card's signature facts (`UnitCard.sig`, from the content's `cover`,
 * `raider`, `hardened`, `testudo`, `firstHitBonus.runUpLu`, `shove`, `shatter`, `aim`, `coverPass` and `formation`
 * fields), the sim's signature reports on the lane (`SeenUnit.charging`, `.formation`, `.testudo`), or, for the
 * content-wide styles, `CardBook.sigActive`. Live content has none of them, so no rule here moves a score or a
 * decision there (A18.17.13; `test/signatures.live.test.ts` proves it on fixed matches).
 *
 * Money in milli-gold, distances in milli-lu (the bot's frame), scores in bp.
 */
import type { CardId, FormationRole, Observation } from '@/contracts';
import { BP, MILLI } from '@/core';
import { COVER_MIN_RANGE, stopsShot, type CardBook, type ShieldFacts, type UnitCard } from './book';
import type { BotMemory } from './memory';
import type { Personality } from './personalities';
import type { TierParams } from './tiers';
import type { SeenUnit, View } from './view';

// ---------------------------------------------------------------------------------------------
// Raids (A18.17.3 Raider, A18.17.11 "Answering", item51 4.2 "Raider: AI")

/** The fight must be this far from the gate before a raider can slip past it (a raid on a fight at the gate is the gate's). */
export const GUARD_MIN_FRONT = 300 * MILLI;
/** A guard stands at least this far behind the bot's front: not in the fight itself. */
export const GUARD_GAP = 150 * MILLI;
/** The guard card's train bonus while the guard is missing, bp of score. */
export const RAID_GUARD_BONUS = 6000;
/** A raider's train bonus while nothing on the enemy side would stop it (an all-ranged army or a held turtle), bp of score. */
export const RAID_OPEN_BONUS = 3000;
/** An all-ranged army needs at least this many enemy ground troops on the lane to be read as one. */
const RAID_OPEN_MIN_FOES = 2;

/** The enemy fields raiders: a raider card on its Scouted list (public, A7.1) or a raider on the lane. */
export function raidersScouted(v: View, book: CardBook): boolean {
  for (const id of v.obs.foe.scouted ?? []) if (book.units[id]?.sig?.raider === true) return true;
  return v.foes.some((u) => u.def?.sig?.raider === true);
}

/** A card that can guard the gate against raiders: a melee troop that stays to fight (no raider, siege or Legendary). */
export function isGuardCard(c: UnitCard): boolean {
  return c.melee && c.sig?.raider !== true && !c.siegeOnly && !c.legendary && !c.levy && !c.hidden;
}

/**
 * One melee troop is kept between the gate and the fight while enemy raiders are scouted (A18.17.11): the fight is
 * the bot's front, and a guard is an own melee troop (not a raider) standing at least {@link GUARD_GAP} behind it, or
 * one in the queue (it spawns at the gate). Only missing while the front is {@link GUARD_MIN_FRONT} or more out.
 */
export function raidGuardMissing(v: View, book: CardBook): boolean {
  const front = v.myFront;
  if (front === null || front < GUARD_MIN_FRONT) return false;
  for (const u of v.mine) if (!u.air && u.def !== undefined && isGuardCard(u.def) && u.p <= front - GUARD_GAP) return false;
  for (const c of v.queue) {
    const d = book.units[c];
    if (d && isGuardCard(d)) return false;
  }
  return true;
}

/**
 * Raids pay against turtles and all-ranged armies (item51 4.2): nothing on the enemy side would stop a raider (no
 * enemy melee troop on the lane and no built enemy fort), while the enemy shows an army of shooters or holds its
 * line. An empty lane alone does not count, so the bots do not open with raids (A18.17.12: raids must not make
 * early games swingy).
 */
export function raidOpen(v: View): boolean {
  let ground = 0;
  for (const u of v.foes) {
    if (u.air) continue;
    if (u.def?.melee === true) return false;
    ground += 1;
  }
  if (v.foeForts.some((f) => !f.scaffold)) return false;
  return ground >= RAID_OPEN_MIN_FOES || (ground > 0 && v.obs.foe.stance === 'hold');
}

// ---------------------------------------------------------------------------------------------
// The Legion (A18.17.6, item45 4.1 "How the AI answers it" and "How the AI plays it")

/** A turret the scouted Legion's shields do not stop scores this much more in the turret choice (the anti-air style +50%). */
export const LEGION_TURRET_BONUS_BP = 5000;
/** A closing or closed legionary counts ×1.2 in a power's value: it cannot step out of a zone at half pace. */
export const SHELL_POWER_BP = 12000;
/** The push gate counts an enemy turret the bot's leading legionary's shields stop at half (150 instead of 300). */
export const SHELL_TURRET_SHARE_BP = 5000;

/**
 * The shields of the Legion cards the bot has scouted (tiers V+, `TierParams.sigLegion`): a legionary on the lane
 * now; tiers VII+ also remember one (their composition memory and the public Scouted list). One entry per card.
 */
export function legionShields(v: View, mem: BotMemory, book: CardBook, t: TierParams): ShieldFacts[] {
  if (!t.sigLegion) return [];
  const ids = new Set<CardId>();
  for (const u of v.foes) if (u.def?.sig?.testudo) ids.add(u.card);
  if (t.remembersComposition) {
    for (const r of mem.remembered()) if (book.units[r.card]?.sig?.testudo) ids.add(r.card);
    for (const id of v.obs.foe.scouted ?? []) if (book.units[id]?.sig?.testudo) ids.add(id);
  }
  const out: ShieldFacts[] = [];
  for (const id of [...ids].sort()) {
    const s = book.units[id]?.sig?.testudo?.shield;
    if (s) out.push(s);
  }
  return out;
}

/** A turret answers a scouted Legion when none of its shields stops the turret's shots (the coverage rule). */
export function turretAnswersShell(shields: readonly ShieldFacts[], turret: CardId, book: CardBook): boolean {
  const shot = book.turrets[turret]?.shot;
  return shields.length > 0 && shot !== undefined && !shields.some((s) => stopsShot(s, shot));
}

/** The bot's frontmost ground unit (the highest p; ties to the lower id), or null. */
export function frontmost(units: readonly SeenUnit[]): SeenUnit | null {
  let best: SeenUnit | null = null;
  for (const u of units) if (!u.air && (best === null || u.p > best.p || (u.p === best.p && u.id < best.id))) best = u;
  return best;
}

/**
 * The push gate's turret defence (A7.2: 300 per enemy turret), whole gold. With `sigLegion` (V+) and a legionary
 * leading the bot's ground units, an enemy turret whose shots its shields stop counts half (item45 4.1 "Pushing"),
 * so a bot with a Legion pushes into arrow turrets it would otherwise bank against.
 */
export function turretDefence(v: View, book: CardBook, sigLegion: boolean, perTurret: number): number {
  const shell = sigLegion ? frontmost(v.mine)?.def?.sig?.testudo : undefined;
  let sum = 0;
  for (const t of v.obs.foe.turrets) {
    if (!t) continue;
    const shot = book.turrets[t.card]?.shot;
    sum += shell && shot && stopsShot(shell.shield, shot) ? Math.trunc((perTurret * SHELL_TURRET_SHARE_BP) / BP) : perTurret;
  }
  return sum;
}

// ---------------------------------------------------------------------------------------------
// Formations (A18.17.5, A18.17.11 "Building", tiers V+)

/** A formation card trained in a banked wave wants its partner next: this bonus, bp of score ... */
export const PAIR_BONUS = 5000;
/** ... for this long. */
export const PAIR_TICKS = 160;
/** Own troops this close to the Hold flag are gathered at it. */
export const FLAG_NEAR = 120 * MILLI;
/** Before Charging from Hold, a bot waits at most this long for its gathered troops to form up (8 s). */
export const FORM_UP_TICKS = 160;
/** Chargers are released onto a lane clear this far ahead of them (A18.17.3: the 120 lu run-up) plus their reach. */
export const CHARGE_LANE_SLACK = 30 * MILLI;

/**
 * The partners that make a formation with a card of `role` trained just before them (A18.17.5): Cover with Cover (a
 * Shield Wall) or a Reach troop behind it (a Phalanx), a Shove troop with a Reach troop behind it (a Phalanx), a
 * charger with a charger (a Wedge), a beast with beasts (a Pack). A Reach troop is a Phalanx's back, not a front.
 */
export function partnerRoles(role: FormationRole): readonly FormationRole[] {
  switch (role) {
    case 'cover':
      return ['cover', 'reach'];
    case 'shove':
      return ['reach'];
    case 'charger':
      return ['charger'];
    case 'beast':
      return ['beast'];
    default:
      return [];
  }
}

/** Own units gathered at the Hold flag (within {@link FLAG_NEAR}). */
export function atFlag(v: View): SeenUnit[] {
  return v.mine.filter((u) => !u.air && (u.p > v.holdP ? u.p - v.holdP : v.holdP - u.p) <= FLAG_NEAR);
}

/**
 * Troops gathered at the flag that could form a link formation (A18.17.5) but stand in none yet: two Cover troops
 * (a Shield Wall), a Cover or Shove troop and a Reach troop (a Phalanx), or three beasts (a Pack, counting bodies).
 * The Wedge forms only while charging, so chargers never wait for it.
 */
export function unformedAtFlag(gathered: readonly SeenUnit[], book: CardBook): boolean {
  const links = book.links;
  if (!links) return false;
  let cover = 0;
  let front = 0;
  let reach = 0;
  let beasts = 0;
  for (const u of gathered) {
    const role = u.def?.sig?.role;
    if (!role) continue;
    if (u.formation !== null) return false;
    if (role === 'cover') cover += 1;
    if (role === 'cover' || role === 'shove') front += 1;
    if (role === 'reach') reach += 1;
    if (role === 'beast') beasts += 1;
  }
  return (
    (links.shieldWall !== undefined && cover >= links.shieldWall.min) ||
    (links.phalanx !== undefined && front > 0 && reach > 0) ||
    (links.pack !== undefined && beasts >= links.pack.min)
  );
}

/**
 * Held chargers (Momentum troops at the flag) and whether the lane ahead of the frontmost is clear for their run-up
 * (A18.17.3: 120 lu) plus its reach: then a release from Hold gives them their charge (A18.17.11 "Building").
 */
export function heldChargers(gathered: readonly SeenUnit[], foes: readonly SeenUnit[]): { any: boolean; laneClear: boolean } {
  let lead: SeenUnit | null = null;
  for (const u of gathered) if (u.def?.sig?.momentum && (lead === null || u.p > lead.p)) lead = u;
  if (!lead) return { any: false, laneClear: false };
  const need = (lead.def?.sig?.momentum?.runUp ?? 0) + (lead.def?.range ?? 0) + CHARGE_LANE_SLACK;
  let nearest: number | null = null;
  for (const f of foes) if (!f.air && f.p >= lead.p && (nearest === null || f.p < nearest)) nearest = f.p;
  return { any: true, laneClear: nearest === null || nearest - lead.p >= need };
}

// ---------------------------------------------------------------------------------------------
// Cover first (A18.17.11 "Building", tiers III+)

/** A shooter for the Cover-first rule: a ranked troop (its first attack reaches 100 lu) that is no support. */
export function isShooter(c: UnitCard): boolean {
  return c.range >= COVER_MIN_RANGE && c.group !== 'support' && !c.melee;
}

/** An own Cover troop is out in the bot's half (up to mid-lane) or in the queue: the wave's shooters have their shield. */
export function coverOut(v: View, book: CardBook, mid: number): boolean {
  for (const u of v.mine) if (!u.air && u.def?.sig?.cover && u.p <= mid) return true;
  return v.queue.some((c) => (book.units[c]?.sig?.cover ?? null) !== null);
}

// ---------------------------------------------------------------------------------------------
// The War Cry (A18.17.3; A18.17.11 "Tiers": VII+ time pushes to their own War Cry)

/** A push waits at most this long for an own War Cry that is about to be ready (4 s). */
export const WAR_CRY_WAIT_TICKS = 80;
/** A crier fights (and cries) once an enemy is this close beyond its first attack's reach. */
const CRY_SLACK = 40 * MILLI;

/**
 * Estimates when each own War Cry is ready again, from the lane alone (the cry is no observation field): a crier
 * cries when its cry is ready and an enemy is within its reach (the built trigger); then it waits its period. Fed
 * every observation by the bot's memory, on drop-1 content only.
 */
export class WarCryWatch {
  private readonly readyAt = new Map<number, number>();

  observe(obs: Observation, book: CardBook): void {
    const alive = new Set<number>();
    for (const u of obs.units) {
      if (u.side !== obs.side || u.hp <= 0) continue;
      const c = book.units[u.card];
      const every = c?.warCryTicks ?? 0;
      if (!c || every <= 0) continue;
      alive.add(u.id);
      if (obs.tick < (this.readyAt.get(u.id) ?? 0)) continue;
      const reach = c.range + CRY_SLACK;
      const fighting = obs.units.some((f) => f.side !== obs.side && f.hp > 0 && f.fort === undefined && (f.p > u.p ? f.p - u.p : u.p - f.p) <= reach);
      if (fighting) this.readyAt.set(u.id, obs.tick + every);
    }
    for (const id of [...this.readyAt.keys()]) if (!alive.has(id)) this.readyAt.delete(id);
  }

  /** Ticks until the soonest cry of these own criers is ready (0 = ready now), or null without a crier. */
  readyIn(criers: readonly SeenUnit[], now: number): number | null {
    let best: number | null = null;
    for (const u of criers) {
      if ((u.def?.warCryTicks ?? 0) <= 0) continue;
      const left = Math.max(0, (this.readyAt.get(u.id) ?? 0) - now);
      if (best === null || left < best) best = left;
    }
    return best;
  }
}

// ---------------------------------------------------------------------------------------------
// The Generals' styles (A18.17.11 "Generals", task 6), on drop-1 content only

/**
 * A personality's signature style: bp of score added to a card's train score by its signature facts. Only on
 * content with the drop in play (`CardBook.sigActive`).
 */
export interface SigStyle {
  /** Captain Kettle: raiders ... */
  raider?: number;
  /** ... and chargers (Momentum). */
  momentum?: number;
  /** Mama Moss: walls (Cover troops) ... */
  cover?: number;
  /** ... and shooters. */
  shooter?: number;
  /** Baroness Ledger: Hardened heavies. */
  hardened?: number;
  /** Sgt. Boomsworth: artillery (siege range). */
  siegeRange?: number;
  /** Madame Tempest: War Cries ... */
  warCry?: number;
  /** ... and supports. */
  support?: number;
  /** Rook: Shatter against scouted shields and armour, braced answers to scouted chargers. */
  answers?: number;
}

/** What the enemy is known to field (visible or on its Scouted list), by family, for Rook's answers. */
export interface ScoutedFamilies {
  /** Cover, a testudo, Hardened or an innate shield: Shatter strips or ignores them. */
  armour: boolean;
  /** Momentum chargers: braced troops take no charge. */
  chargers: boolean;
}

export function scoutedFamilies(v: View, book: CardBook): ScoutedFamilies {
  const out: ScoutedFamilies = { armour: false, chargers: false };
  const read = (c: UnitCard | undefined): void => {
    const s = c?.sig;
    if (!s) return;
    if (s.cover || s.testudo || s.hardened > 0) out.armour = true;
    if (s.momentum) out.chargers = true;
  };
  for (const id of v.obs.foe.scouted ?? []) read(book.units[id]);
  for (const u of v.foes) read(u.def);
  return out;
}

/** The style bonus of a card for a personality (bp of score); 0 off drop-1 content. */
export function sigStyleBonus(book: CardBook, P: Personality, c: UnitCard, scouted: ScoutedFamilies): number {
  const st = P.sigStyle;
  if (!book.sigActive || !st) return 0;
  const s = c.sig;
  let bp = 0;
  if (st.raider && s?.raider) bp += st.raider;
  if (st.momentum && s?.momentum) bp += st.momentum;
  if (st.cover && s?.cover) bp += st.cover;
  if (st.shooter && isShooter(c)) bp += st.shooter;
  if (st.hardened && (s?.hardened ?? 0) > 0) bp += st.hardened;
  if (st.siegeRange && s?.siegeRange) bp += st.siegeRange;
  if (st.warCry && c.warCryTicks > 0) bp += st.warCry;
  if (st.support && c.group === 'support') bp += st.support;
  if (st.answers && ((scouted.armour && s?.shatter) || (scouted.chargers && c.braced))) bp += st.answers;
  return bp;
}
