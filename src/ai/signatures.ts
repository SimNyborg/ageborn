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
import { rankDefence } from './paths';
import type { Personality } from './personalities';
import type { TierParams } from './tiers';
import type { SeenUnit, View } from './view';

// ---------------------------------------------------------------------------------------------
// Raids (A18.17.3 Raider, A18.17.11 "Answering", item51 4.2 "Raider: AI")
//
// Answering raids needs no rule of its own here: raiders near the bot's front are in the counter sample, raiders that
// break through are base threats for its turrets (`estimate.ts` `raidThreat`), and Plunder's gold is kept back
// (`view.ts`). The design's "one melee troop kept between the gate and the fight" was built and measured with SIM M2
// against a raider rush (tier VII, Short War): kept at all times it fed lone blockers into the raid (raid wins 27.5%
// against 15% without the rules, n = 40), and even as an answer to a breach it lost the bot 10 points more base (46%
// against 35%, n = 80), so it is left out (docs/signatures/reports/ai.md, docs/decisions.md).

/** A raider's train bonus while nothing on the enemy side would stop it (an all-ranged army or a held turtle), bp of score. */
export const RAID_OPEN_BONUS = 3000;
/** An all-ranged army needs at least this many enemy ground troops on the lane to be read as one. */
const RAID_OPEN_MIN_FOES = 2;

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
    // Turret paths (queue item 12 prototype): a ranked turret counts more (`paths.ts`); 0 on live content.
    const each = perTurret + (t.rank ? rankDefence(v, book.content, t) : 0);
    sum += shell && shot && stopsShot(shell.shield, shot) ? Math.trunc((each * SHELL_TURRET_SHARE_BP) / BP) : each;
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

/**
 * A burst of two or more trains (F1-AI, review 9's "Cover before shooters has no effect": the rule acted only in a
 * banked wave, 26.6% Cover first with it against 26.4% without at tier III): the bot can pay for its cheapest Cover
 * card and its cheapest shooter now, so it trains both in a row and the Cover troop can go first.
 */
export function coverBurst(v: View): boolean {
  let cover: number | null = null;
  let shooter: number | null = null;
  for (const s of v.tray) {
    const c = s.card;
    if (c.sig?.cover && (cover === null || c.cost < cover)) cover = c.cost;
    if (isShooter(c) && (shooter === null || c.cost < shooter)) shooter = c.cost;
  }
  return cover !== null && shooter !== null && v.gold >= cover + shooter;
}

// ---------------------------------------------------------------------------------------------
// Answering Cover (F1-AI, review 9's "Cover walls get no answer")

/**
 * A card's train bonus while enemy Cover troops stand on the lane (bp of score, tiers III+ like the raid bonus): the
 * bot's share of Cover's answers rises as the charge threat (×2) raises its share of charger answers (review 9 measured
 * the defender's share of the named counters at 29.3% before a Cover troop showed and 28.9% after, against 5-10% →
 * 25-41% for chargers). It halves with each own answer already out or queued, as the role term does, so it adds
 * answers without a stream of one card: always on once a Cover card was scouted, it made the Flailman (the Footman's
 * named counter) the top card of 68 of Echo's age segments at tier VII, from 19.
 */
export const COVER_ANSWER_BONUS = 4000;

/**
 * The answers to the enemy's Cover troops on the lane (A18.17.3: Cover stops straight shots from the front): the named
 * counters of their cards (`signature.counters`), and any card whose first attack splashes, arcs over the shield or
 * shatters it. Each card's train bonus ({@link COVER_ANSWER_BONUS}, halved per own answer out or queued and per answer
 * among `recent`, the bot's last trains); null while no enemy Cover troop stands on the lane.
 */
export function coverAnswers(v: View, book: CardBook, recent: readonly CardId[] = []): ((c: UnitCard) => number) | null {
  const named = new Set<CardId>();
  let seen = false;
  for (const u of v.foes) {
    if (u.air || u.summoned || !u.def?.sig?.cover) continue;
    seen = true;
    for (const x of book.content.units[u.card]?.signature?.counters ?? []) named.add(x);
  }
  if (!seen) return null;
  const answers = (c: UnitCard): boolean => named.has(c.id) || (c.shot !== null && (c.shot.area === 'splash' || c.shot.arc || c.shot.shatter));
  let out = 0;
  for (const u of v.mine) if (u.def && answers(u.def)) out += 1;
  for (const id of [...v.queue, ...recent]) {
    const d = book.units[id];
    if (d && answers(d)) out += 1;
  }
  const bonus = Math.trunc(COVER_ANSWER_BONUS / (1 + out));
  return (c) => (answers(c) ? bonus : 0);
}

// ---------------------------------------------------------------------------------------------
// Chargers released together (F1-AI, PLAN 10.1 decision 5: the Wedge read 0.0 in G6, its chargers never charged as one)

/**
 * One own charger stands at the Hold flag while another is still on its way (behind the flag on the lane, or in the
 * queue): released now, they would charge apart and form no Wedge (A18.17.5: 2+ linked chargers, all charging), so the
 * bot waits for the second (within the form-up bound) and releases both in one wave.
 */
export function chargerComing(v: View, gathered: readonly SeenUnit[], book: CardBook): boolean {
  if (!book.links?.wedge) return false;
  let atFlagN = 0;
  for (const u of gathered) if (u.def?.sig?.momentum) atFlagN += 1;
  if (atFlagN !== 1) return false;
  for (const u of v.mine) if (!u.air && u.def?.sig?.momentum && u.p < v.holdP - FLAG_NEAR) return true;
  return v.queue.some((c) => (book.units[c]?.sig?.momentum ?? null) !== null);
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
  /** Mama Moss: walls (Cover troops) ... (from tier III, A18.17.11's Cover-first column; F1d item 4) */
  cover?: number;
  /** ... and shooters (from tier III, A18.17.11's Cover-first column; F1d item 4). */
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

/**
 * The style bonus of a card for a personality (bp of score); 0 off drop-1 content. A raider style applies only while
 * `raidOk` (F1-AI, review 9's "Kettle spams raiders and loses": raiders were 38-71% of Kettle's trains whatever the
 * enemy fielded): the raid is open ({@link raidOpen}) and the bot's last trains were no raider (`brain.ts`). The walls
 * and shooters style applies only while `walls`, the tier's Cover-first column (`TierParams.sigCoverFirst`, III+; F1d
 * item 4: at tiers I-II Mama Moss walled a new player's straight shooters out, her War Path levels 19-24 points harder
 * on drop content than live); every other style applies at every tier.
 */
export function sigStyleBonus(book: CardBook, P: Personality, c: UnitCard, scouted: ScoutedFamilies, raidOk = true, walls = true): number {
  const st = P.sigStyle;
  if (!book.sigActive || !st) return 0;
  const s = c.sig;
  let bp = 0;
  if (st.raider && s?.raider && raidOk) bp += st.raider;
  if (st.momentum && s?.momentum) bp += st.momentum;
  if (st.cover && s?.cover && walls) bp += st.cover;
  if (st.shooter && isShooter(c) && walls) bp += st.shooter;
  if (st.hardened && (s?.hardened ?? 0) > 0) bp += st.hardened;
  if (st.siegeRange && s?.siegeRange) bp += st.siegeRange;
  if (st.warCry && c.warCryTicks > 0) bp += st.warCry;
  if (st.support && c.group === 'support') bp += st.support;
  if (st.answers && ((scouted.armour && s?.shatter) || (scouted.chargers && c.braced))) bp += st.answers;
  return bp;
}
