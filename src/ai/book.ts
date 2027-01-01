/**
 * The card book: the published card and rule data a bot plays with, precomputed once per content
 * object. Everything here is public knowledge (the card detail screens show the same numbers), so it
 * does not break the A7.1 honesty rules: bots still see the match only through `Observation`.
 *
 * Money is in milli-gold and distances in milli-lu, the units of `Observation` (DESIGN B3).
 */
import type {
  AgeId,
  AttackDef,
  CardId,
  CompiledContent,
  DiveShape,
  DmgType,
  FormationLinkRules,
  FormationRole,
  FortKind,
  Observation,
  StatusKind,
  PowerDef,
  RoleGroup,
  Tag,
  TurretDef,
  UnitDef,
} from '@/contracts';
import { BP, MILLI, fieldPulses, fortEconomyOf, fortPadRules, msToTicks, powerEconomyOf, powerReachRules, type FortPadRules, type PowerReachRules } from '@/core';

/** The sim's area kinds of an attack (A2.6), in its order of precedence: splash, pierce, cleave, chain, line, gate zone, follow. */
export type ShotArea = 'single' | 'splash' | 'pierce' | 'cleave' | 'chain' | 'line' | 'gateZone' | 'followBehind';

/**
 * A first attack as the coverage rule reads it (DESIGN A18.17.4): its reach, damage type, shape and the flags
 * that pass every shield. Public card-detail facts; distances in milli-lu.
 */
export interface ShotFacts {
  range: number;
  /** The attack's minimum range, milli-lu (0 without one): a Long range arc cannot hit inside it (A2.7, H6). */
  minRange: number;
  dmgType: DmgType;
  area: ShotArea;
  /** Splash radius, milli-lu (0 without splash). */
  splash: number;
  /** A drawn arc (`projectile.arc`): Cover lets it pass, the testudo's roof stops it. */
  arc: boolean;
  /** A siege weapon's shot that passes every shield (A18.17.4). */
  coverPass: boolean;
  /** Shatter (A18.17.3): never covered. */
  shatter: boolean;
}

/** A shield as the coverage rule reads it: the damage types it stops; a roof (the testudo) also stops arcs and small splash. */
export interface ShieldFacts {
  stops: readonly DmgType[];
  roof: boolean;
  /** The roof's splash limit, milli-lu (0 without a roof). */
  maxSplash: number;
}

/**
 * A card's signature facts (DESIGN A18.17.11 "Book", docs/signatures/ai-1.md task 1), read from the drop fields of
 * its content: the `cover`, `hardened`, `raider` and `testudo` abilities, `firstHitBonus.runUpLu`, the first
 * attack's `shove`, `shatter`, `aim` and `coverPass`, its siege range and `UnitDef.formation`. Live content carries
 * none of them, so every card of it has none (`UnitCard.sig` null) and no signature rule can act on it (A18.17.13).
 */
export interface SigCard {
  /** Raider (A18.17.3): enemy ranked troops and supports never block it; only melee, forts and the base stop it. */
  raider: boolean;
  /** Plunder per base hit, milli-gold (0 = none). */
  plunder: number;
  /** A plunderer's base hits come this often (its first attack's interval, ticks; 0 without Plunder). */
  plunderTicks: number;
  /** Cover (A18.17.3): its reach behind it (milli-lu), the share it stops (bp) and its shield; null = none. */
  cover: { behind: number; bp: number; shield: ShieldFacts } | null;
  /** Hardened (A18.17.3): the flat cut per hit taken, whole HP at level 1 (0 = none). */
  hardened: number;
  /** Its first attack is a Shatter attack (never covered; strips shields). */
  shatter: boolean;
  /** Momentum (A18.17.3): the run-up it needs (milli-lu) and its charge hit (bp); null = none. */
  momentum: { runUp: number; multBp: number } | null;
  /** Its first attack shoves every few swings (A18.17.3). */
  shove: boolean;
  /** Aimed Shot (A18.17.3): its first attack carries the aim. */
  aimed: boolean;
  /** Siege range (A18.17.3): a first attack reaching {@link SIEGE_RANGE_MIN_LU} lu with a minimum range of {@link SIEGE_MIN_RANGE_LU}. */
  siegeRange: boolean;
  /** Its first attack passes every shield (`coverPass`). */
  coverPass: boolean;
  /** The testudo (A18.17.6, the Legion): what its closed shell stops and by how much (bp); null = none. */
  testudo: { bp: number; shield: ShieldFacts } | null;
  /** Its formation role (A18.17.5), or null. */
  role: FormationRole | null;
  /**
   * Drop 2 (A18.17.17, docs/signatures/PLAN-2.md 6.6). Burn: one of its attacks sets its target burning (`onHit`
   * `burn`), which halves the heals on it (item51 4.2 "Burn: AI": the `vsHeal` hint).
   */
  burn: boolean;
  /** Focus: its first attack ramps on one target (`AttackDef.focus`); chaff and summons waste the ramp. */
  focus: boolean;
  /** Backstep: it hops back from melee (the `backstep` ability). */
  backstep: boolean;
  /** Tunnel: spawned on Charge it digs in and surfaces `surface` milli-lu before the enemy gate; null = none. */
  tunnel: { surface: number } | null;
  /** Overrun: small and medium unbraced enemies do not block it. */
  overrun: boolean;
  /** Rampage: each kill adds damage and a bite target. */
  rampage: boolean;
  /** Spotting: one of its attacks applies a status in `economy.spotting.marks` (the Flare Spotter's flares). */
  marker: boolean;
  /** Spotting: its first attack has a minimum range (Long range, siege range), so it may fire beyond its range at a mark. */
  spotter: boolean;
  /**
   * Drop 3 (A18.17.18 "The AI", docs/signatures/PLAN-3.md 6.5; `sig3.ts`). Fuse: one of its attacks sticks a charge
   * that blows later (`AttackDef.fuse`); it duds if the planter is stopped first.
   */
  fuse: boolean;
  /** Dive: its `dive` ability (shape, half width and search reach in milli-lu, telegraph in ticks), or null. */
  dive: { shape: DiveShape; half: number; search: number; telegraphTicks: number } | null;
  /** Hardlight Cover (`cover.hardlight`): an enemy EMP switch turns it off for a while. */
  hardlight: boolean;
  /** The EMP switch (`emp.hardlightOffMs`): its pulse radius (milli-lu) and how long a wall stays off (ticks), or null. */
  empSwitch: { radius: number; offTicks: number } | null;
  /** Heal tags (`heal.tags`): the only tags its heals reach, or null (every ally, or no healer). */
  healTags: readonly Tag[] | null;
  /** Death Blast (`onDeathExplode`): it bursts when it falls (an annotation: it alone never makes a card a signature card). */
  deathBlast: boolean;
  /** Overrun's size limit (`overrun.maxSize`): enemies up to it without Brace do not block it; null without Overrun. */
  overrunSize: 'small' | 'medium' | 'large' | null;
  /** Primed (`SignatureDef.primed`): the sim reports its cycle's readiness (`Observation.units[].primed`). */
  primed: boolean;
  /** Its `timeStop` stuns (a freeze above 0: the Clock Titan's Time Stop); an annotation like `deathBlast`. */
  timeStop: boolean;
  /** The pulse status (`timeStop.statuses`): its radius (milli-lu), the mark's duration (ticks) and size (bp), or null. */
  pulse: { radius: number; markTicks: number; markBp: number } | null;
  /**
   * The First Cut (the Samurai Age, `item15-samurai-age.md` 4.8; `firstCut.ts`): the card has the `draw` ability, so its
   * first swing on a fresh foe is a cut while it is ready (`Observation.units[].ready`).
   */
  draw: boolean;
}

/** Siege range (A18.17.3): range 560-600 with a minimum range of 150; live content has no first attack this long. */
export const SIEGE_RANGE_MIN_LU = 500;
export const SIEGE_MIN_RANGE_LU = 150;

/** The coverage rule's ranged line (A18.17.4): a shot from an attack reaching this far can be covered. */
export const COVER_MIN_RANGE = 100 * MILLI;

export interface UnitCard {
  id: CardId;
  age: AgeId;
  /** `AgeDef.index` order of the card's age (A2.3 underdog bounty). */
  ageIndex: number;
  group: RoleGroup;
  legendary: boolean;
  /** An Epic card: strikes deal it 50% (A2.9.6 `strikeEpicBp`). */
  epic: boolean;
  /** Card value V(u) = card cost in whole gold (DESIGN A7.2 "Values"). */
  value: number;
  /** Cost in milli-gold. */
  cost: number;
  /** X0 M1: members one train command spawns (1 for every card but a squad). */
  squad: number;
  /** One lane unit's share of the card value (value ÷ squad), whole gold: what a seen unit is worth. */
  memberValue: number;
  /** One lane unit's share of the cost (cost ÷ squad), milli-gold: what the foe paid per unit and its bounty. */
  memberCost: number;
  /** X0 M3: the summon a summoner sends and how many live at once, or null. */
  summons: { card: CardId; maxAlive: number } | null;
  pop: number;
  /** Range of the first attack in milli-lu (0 for units without attacks). */
  range: number;
  /** Walking speed in lu/s: table speed × `economy.marchSpeedBp` (A17.2), for the safe-window Evolve check (A7.3). */
  speed: number;
  hitsAir: boolean;
  air: boolean;
  hidden: boolean;
  /** Riders summoned when the unit dies (A5 `riders`), or null. */
  riders: { card: CardId; count: number } | null;
  /** A camp's Levy (A16.14.3): cost 0, counted at its AI value (8) in threat estimates only. */
  levy: boolean;
  /** A fort's hidden twin (A16.14.8): wall, tower or camp; null for real units. */
  fort: Exclude<FortKind, 'trap'> | null;
  /**
   * Breaks forts (A16.14.2): its attacks carry the ×2 structure mod (Heavy, Legendary, siege, artillery)
   * or it is a siege-only unit (Ram, Sapper: full base damage against forts).
   */
  breaker: boolean;
  /**
   * The structure row (A16.14.7 "answering forts", in place of `aiHint.vsStructure`): how well this card
   * answers a fort, bp on the counter scale (5,000 = even). Breakers 10,000 (×2); air 7,500 against walls,
   * camps and traps (it flies over them); other attacks with range ≥ 100 2,500 (×0.5); melee 5,000.
   */
  vsStructureBp: number;
  /** The same row against a tower, which shoots air: air counts by its range like any other unit. */
  vsTowerBp: number;
  /** Its first attack as the coverage rule reads it (A18.17.4), or null for a unit without attacks. */
  shot: ShotFacts | null;
  /**
   * A ground troop that stops a raider (A18.17.3; the sim's `raidPassable`): its first attack reaches under the ranks'
   * line (100 lu), or it has none, and it is not a support follower, an air unit or a fort (forts stop raiders too,
   * as structures; `estimate.ts` counts them apart).
   */
  melee: boolean;
  /** Brace (A2.7): immune to knockback and to first-hit and charge bonuses. */
  braced: boolean;
  /** Siege-only (A2.7 Battering Ram): it goes for the base and fights units only while blocked. */
  siegeOnly: boolean;
  /** A diver (Leap, the `pounce` ability): it lands behind a line. */
  diver: boolean;
  /**
   * Breaks formations (A18.17.5, A18.17.11 "Answering"): its first attack splashes, arcs, shatters or shoves, or it
   * dives. Used only against an observed formation, which the sim reports only on drop-1 content.
   */
  formationBreaker: boolean;
  /** A periodic boon to allies (`periodicShieldAura`: a War Cry in drop 1): its period in ticks, or 0. */
  warCryTicks: number;
  /**
   * A shield against shots (SIG-AI job 3, `balls.ts`): the card's Shield Wall (the `resist` ability against attacks
   * from range, A5.3) or, in drop 1, its Cover (A18.17.4) or its testudo (A18.17.6, the Legion; F1-AI, PLAN 10.1
   * decision 2). A held line with these in front is a shield ball.
   */
  shieldWall: boolean;
  /** A healer (the `heal` ability): Burn halves its heals (drop 2's `vsHeal` hint reads it). */
  healer: boolean;
  /** The card's tags (public on the card detail): drop 3's heal tags and the EMP read them (`sig3.ts`). */
  tags: readonly Tag[];
  /** Its collision size (A2.7): Overrun passes enemies up to its limit (drop 3's overrun read, `sig3.ts`). */
  size: UnitDef['size'];
  /** The card's signature facts, or null for a card without any drop field (every card of live content). */
  sig: SigCard | null;
  /**
   * A Common card (its rarity, public on the card detail). Set only where the First Cut is in play
   * (`CardBook.drawActive`), for the bait pick (`firstCut.ts` `cutBaitSlot`); absent on every other content.
   */
  common?: true;
}

/** A Fort card as a bot knows it (A16.14.4; card detail numbers). */
export interface FortCard {
  id: CardId;
  age: AgeId;
  ageIndex: number;
  kind: FortKind;
  /** Card value in whole gold (its price). */
  value: number;
  /** Price, milli-gold. */
  cost: number;
  pop: number;
  pads: 'home' | 'any';
  size: 'medium' | 'large' | null;
}

export interface TurretCard {
  id: CardId;
  age: AgeId;
  ageIndex: number;
  /** Cost in milli-gold. */
  cost: number;
  hitsAir: boolean;
  /** Minimum range from the own gate in milli-lu (0 = none): mortars cannot hit units camping the gate. */
  minRange: number;
  /** Rough strength for choosing between the two loadout turrets: damage per second, area weighted. */
  strength: number;
  /** Its attack as the coverage rule reads it (A18.17.4): which shields stop its shots. */
  shot: ShotFacts;
}

/**
 * What a bot needs to know about an Age Power (DESIGN A2.9.9 "book.ts: cost, reload, reach, family,
 * per-unit estimate and aiValueBp from content"), all public card-detail numbers.
 */
export interface PowerInfo {
  def: PowerDef;
  /** List price, whole gold (the observation carries the effective price). */
  cost: number;
  /**
   * The family's expected damage per touched unit at loadout multiplier 1.0, whole HP (A2.9.6 coverage
   * estimate): barrage count × 2 × radius ÷ zone hits (at most count) × damage; sweep damage once;
   * charge min(runners, hits per enemy) × damage; field damage per pulse × pulses; strike shots × damage.
   */
  perUnit: number;
  hitsAir: boolean;
  hitsGround: boolean;
  /** Zone (or cloud width) in milli-lu; 0 for powers without a zone. */
  zone: number;
  /** `maxTargets` (0 = no cap: drops, Suppress). */
  cap: number;
  /** Damages or controls enemy units (auto-aim with nothing eligible is rejected before payment). */
  harmful: boolean;
  /** A control field (snare, pull, stun): valued by `aiValueBp` on engaged targets (A2.9.9). */
  control: boolean;
  /** A2.9.9 value weight, bp of card cost (controls and buffs; the cloud 4,000). */
  aiValueBp: number;
  /** A drop's summoned card value, whole gold (card cost × count); 0 for other kinds. */
  dropValue: number;
  /**
   * A drop of a Draw troop's plain value (value × count), for the `first-cut-off` rule; set only on such a drop (the
   * Samurai Age's Reed Beds), absent everywhere else.
   */
  plainDropValue?: number;
}

export interface CardBook {
  content: CompiledContent;
  units: Readonly<Record<CardId, UnitCard>>;
  turrets: Readonly<Record<CardId, TurretCard>>;
  powers: Readonly<Record<CardId, PowerDef>>;
  /** AI facts per power (A2.9.9). */
  powerInfo: Readonly<Record<CardId, PowerInfo>>;
  /**
   * Age ids ordered by `AgeDef.index`. A format is a window of this order (A18.3.4); `View.ageIndex`
   * converts the observation's window position into this order.
   */
  ageOrder: readonly AgeId[];
  /** Fort cards (DESIGN A16.14): walls, towers, camps and traps. */
  forts: Readonly<Record<CardId, FortCard>>;
  /** Non-hidden unit cards per age index (for predicting the next enemy age). */
  unitsByAge: readonly (readonly UnitCard[])[];
  /** Counter matrix M[a][b] in bp (B4); missing rows read 5,000. */
  counterBp: Readonly<Record<CardId, Readonly<Record<CardId, number>>>>;
  /**
   * Signature drop fields are in play (A18.17.13): the content has `economy.formation.links` or a card with
   * signature facts. False on live content: every rule a drop brings checks this or a card's `sig`.
   */
  sigActive: boolean;
  /**
   * Signature drop 2's fields are in play (PLAN-2 rule 2): the content has drop 2's economy (`economy.spotting`,
   * `economy.burn`, the Firing Line or the Square). False on live and drop-1 content, so the drop-2 rules that act
   * on drop-1 facts (F2's raid guard) leave live and drop-1 play as they were.
   */
  sig2Active: boolean;
  /**
   * Signature drop 3's fields are in play (PLAN-3 rule 2): a card carries a drop-3 fact (Fuse, Dive, hardlight Cover,
   * the EMP switch, heal tags, the pulse status or primed). False on live, drop-1 and drop-2 content, so every drop-3
   * rule (`sig3.ts`) sleeps there.
   */
  sig3Active: boolean;
  /**
   * The Samurai Age's First Cut is in play (item 15 4.8, `firstCut.ts`): a card has the `draw` ability. False on every
   * content without the age, so its rules sleep there.
   */
  drawActive: boolean;
  /** The formation table (`economy.formation.links`, A18.17.5), or null (live content). */
  links: FormationLinkRules | null;
  /** Drop 2's Spotting (A18.17.17, `economy.spotting`): the reach beyond range at a marked enemy, milli-lu; null = none. */
  spotting: { extra: number } | null;
  econ: {
    queueMax: number;
    popCap: number;
    legendaryLimit: number;
    /** Milli-gold per mount purchase, index = mounts owned. */
    mountCosts: readonly number[];
    mountCount: number;
    sellRefundBp: number;
    startGold: number;
    passiveGoldPerSec: number;
    overdriveGoldBp: number;
    bountyGoldBp: number;
    /** A2.3 underdog bounty bonus, bp. */
    underdogBp: number;
    powerKillGoldBp: number;
    /** Legendaries take this share of power damage (A2.9.6). */
    legendaryPowerDamageBp: number;
    /** Epics take this share of strike damage (A2.9.6). */
    strikeEpicBp: number;
    /** Level multiplier step and cap (A5.1: 10,000 + step × (L − 1)). */
    levelStepBp: number;
    maxLevel: number;
    vanguardCount: number;
    lastStandRadius: number;
    /** Last Stand fires on its own at this base HP, bp (A2.11: 10%). */
    lastStandAutoBp: number;
    /** Mid-lane p (the centre of the power zone clamp, A2.1) and the power zone clamp, milli-lu. */
    midLane: number;
    zoneMin: number;
    zoneMax: number;
    /** Power reach rules in milli-lu (A2.9.4, core `powerReach`). */
    powerReach: PowerReachRules;
    ascendTicks: number;
    turretBuildTicks: number;
    /**
     * The bot's own minimum gap between two stance changes, ticks ({@link AI_STANCE_GAP_TICKS}, or the
     * content's stance cooldown when that is longer). The sim has no stance cooldown since 2026-10-07.
     */
    stanceGapTicks: number;
    /** Hold flag range and snap (A18.4.2), milli-lu, and its move cooldown in ticks. */
    flagMin: number;
    flagMax: number;
    flagSnap: number;
    flagMoveTicks: number;
    /** Turret range cap from the own gate (A2.8), milli-lu: where the turret cover ends. */
    turretCover: number;
    emoteCooldownTicks: number;
    /** Fort pad rules in milli-lu (core `fortPads`), or null for content without forts. */
    fort: FortPadRules | null;
    /** The fort slot recharge, ticks (A16.14.2). */
    fortRechargeTicks: number;
    /**
     * The falling gate (A17.3, `economy.gateFall`): in Overdrive and Siege an own unit killed this close to
     * the own gate (milli-lu; 0 when off) costs the base this share of its max HP (bp).
     */
    gateFall: number;
    gateFallHpBp: number;
  };
}

function firstRange(u: UnitDef): number {
  const a = u.attacks[0];
  return a ? a.range * MILLI : 0;
}

/**
 * A bot changes stance at most once per 3 s (owner decision 2026-10-07): the sim lets players switch
 * Back, Hold and Charge at once, so the AI rate-limits itself and never flickers between stances. The
 * value is the old sim cooldown, so the bots play exactly as before.
 */
export const AI_STANCE_GAP_TICKS = 60;

/** Structure row values, bp on the counter scale (5,000 = even): ×2, air over a wall, ×1, ×0.5. */
const STRUCTURE_BREAKER_BP = 10000;
const STRUCTURE_AIR_BP = 7500;
const STRUCTURE_EVEN_BP = 5000;
const STRUCTURE_RANGED_BP = 2500;

/** Does the unit break forts (A16.14.2)? The ×2 structure mod, or siege-only (base damage vs forts). */
function isBreaker(u: UnitDef): boolean {
  if (u.abilities.some((a) => a.kind === 'siegeOnly')) return true;
  return u.attacks.some((a) => (a.mods ?? []).some((m) => m.vs === 'structure'));
}

/** The structure row of a unit card (A16.14.7), against walls/camps (`tower` false) or towers. */
function structureRow(u: UnitDef, rangedMinLu: number, tower: boolean): number {
  if (u.fort || u.levy || u.attacks.length === 0) return STRUCTURE_EVEN_BP;
  if (isBreaker(u)) return STRUCTURE_BREAKER_BP;
  if (!tower && u.tags.includes('air')) return STRUCTURE_AIR_BP;
  return (u.attacks[0]?.range ?? 0) >= rangedMinLu ? STRUCTURE_RANGED_BP : STRUCTURE_EVEN_BP;
}

/** The sim's area kind of an attack (A2.6; `sim/rules.ts` `attackRules` precedence). */
function areaOf(a: AttackDef): ShotArea {
  if (a.splashRadius !== undefined) return 'splash';
  if (a.pierce) return 'pierce';
  if (a.cleave) return 'cleave';
  if (a.chain) return 'chain';
  if (a.line) return 'line';
  if (a.gateZone) return 'gateZone';
  if (a.followBehind !== undefined) return 'followBehind';
  return 'single';
}

/** An attack as the coverage rule reads it. */
export function shotFacts(a: AttackDef): ShotFacts {
  const proj = a.projectile;
  return {
    range: a.range * MILLI,
    minRange: (a.minRange ?? 0) * MILLI,
    dmgType: a.dmgType,
    area: areaOf(a),
    splash: (a.splashRadius ?? 0) * MILLI,
    arc: proj !== undefined && 'speed' in proj && proj.arc === true,
    coverPass: a.coverPass === true,
    shatter: a.shatter === true,
  };
}

/**
 * Does this shield stop the shot (DESIGN A18.17.4, the coverage rule; `sim/signatures.ts` `coverable` plus the
 * shield's damage types)? A ranged shot (≥ 100 lu) of a stopped type, not `coverPass` and not Shatter; a single,
 * pierce or chain hit and not an arc, or for a roof (the testudo) also an arc and a splash up to its limit.
 * Powers, call-ins and death blasts are never shots. The direction check (from ahead) is the sim's; a bot judges
 * the shot it would fire at a shield facing it.
 */
export function stopsShot(shield: ShieldFacts, shot: ShotFacts | null): boolean {
  if (!shot || shot.coverPass || shot.shatter || shot.range < COVER_MIN_RANGE) return false;
  if (!shield.stops.includes(shot.dmgType)) return false;
  if (shot.area === 'splash') {
    if (!shield.roof || shot.splash > shield.maxSplash) return false;
  } else if (shot.area !== 'single' && shot.area !== 'pierce' && shot.area !== 'chain') return false;
  return shield.roof || !shot.arc;
}

/**
 * The card's signature facts from its drop fields (A18.17.11 "Book"), or null when it has none. `spotMarks` are the
 * content's `economy.spotting.marks` (drop 2; none without Spotting), which make a card that applies one a marker.
 */
export function sigCard(u: UnitDef, spotMarks: readonly StatusKind[] = []): SigCard | null {
  let raider = false;
  let plunder = 0;
  let cover: SigCard['cover'] = null;
  let hardened = 0;
  let momentum: SigCard['momentum'] = null;
  let testudo: SigCard['testudo'] = null;
  let backstep = false;
  let tunnel: SigCard['tunnel'] = null;
  let overrun = false;
  let rampage = false;
  let overrunSize: SigCard['overrunSize'] = null;
  let dive: SigCard['dive'] = null;
  let hardlight = false;
  let empSwitch: SigCard['empSwitch'] = null;
  let healTags: SigCard['healTags'] = null;
  let deathBlast = false;
  let timeStop = false;
  let pulse: SigCard['pulse'] = null;
  let draw = false;
  for (const ab of u.abilities) {
    switch (ab.kind) {
      case 'raider':
        raider = true;
        plunder = Math.max(0, Math.trunc(ab.plunderGold ?? 0)) * MILLI;
        break;
      case 'cover':
        cover = { behind: ab.behindLu * MILLI, bp: ab.bp, shield: { stops: [...ab.stops], roof: false, maxSplash: 0 } };
        hardlight = ab.hardlight === true;
        break;
      case 'hardened':
        hardened = Math.max(0, Math.trunc(ab.perHit));
        break;
      case 'firstHitBonus':
        if (ab.runUpLu !== undefined && ab.runUpLu > 0) momentum = { runUp: ab.runUpLu * MILLI, multBp: ab.multBp };
        break;
      case 'testudo':
        testudo = { bp: ab.bp, shield: { stops: [...ab.stops], roof: true, maxSplash: ab.maxSplashLu * MILLI } };
        break;
      case 'backstep':
        backstep = true;
        break;
      case 'tunnel':
        tunnel = { surface: ab.surfaceLu * MILLI };
        break;
      case 'overrun':
        overrun = true;
        overrunSize = ab.maxSize;
        break;
      case 'rampage':
        rampage = true;
        break;
      case 'dive':
        dive = { shape: ab.shape, half: ab.halfLu * MILLI, search: ab.searchLu * MILLI, telegraphTicks: msToTicks(ab.telegraphMs) };
        break;
      case 'emp':
        if ((ab.hardlightOffMs ?? 0) > 0) empSwitch = { radius: ab.radius * MILLI, offTicks: msToTicks(ab.hardlightOffMs ?? 0) };
        break;
      case 'heal':
        if ((ab.tags?.length ?? 0) > 0) healTags = [...(ab.tags ?? [])];
        break;
      case 'onDeathExplode':
        deathBlast = true;
        break;
      case 'draw':
        draw = true;
        break;
      case 'timeStop': {
        if (ab.freezeMs > 0) timeStop = true;
        const mark = (ab.statuses ?? []).find((st) => st.kind === 'mark');
        if (mark) pulse = { radius: ab.radius * MILLI, markTicks: msToTicks(mark.durationMs), markBp: mark.magnitudeBp };
        break;
      }
      default:
        break;
    }
  }
  const a = u.attacks[0];
  const plunderTicks = plunder > 0 && a ? Math.max(1, msToTicks(a.intervalMs)) : 0;
  const shatter = a?.shatter === true;
  const shove = a?.shove !== undefined && a.shove.every > 0;
  const aimed = a?.aim === true;
  const coverPass = a?.coverPass === true;
  const siegeRange = a !== undefined && a.range >= SIEGE_RANGE_MIN_LU && (a.minRange ?? 0) >= SIEGE_MIN_RANGE_LU;
  const role = u.formation ?? null;
  const burn = u.attacks.some((x) => (x.onHit ?? []).some((st) => st.kind === 'burn'));
  const focus = a?.focus !== undefined && a.focus.stepBp > 0;
  const marker = spotMarks.length > 0 && u.attacks.some((x) => (x.onHit ?? []).some((st) => spotMarks.includes(st.kind)));
  const spotter = spotMarks.length > 0 && a !== undefined && (a.minRange ?? 0) > 0;
  const drop1 = raider || cover !== null || hardened > 0 || momentum !== null || testudo !== null || shatter || shove || aimed || coverPass || siegeRange || role !== null;
  const drop2 = burn || focus || backstep || tunnel !== null || overrun || rampage || marker || spotter;
  // Drop 3 (A18.17.18): `deathBlast`, `timeStop` and `overrunSize` are annotations; live cards burst, stop time and (drop
  // 2) overrun without drop 3, so they never make a card a signature card on their own.
  const fuse = u.attacks.some((x) => x.fuse !== undefined);
  const primed = u.signature?.primed === true;
  const drop3 = fuse || dive !== null || hardlight || empSwitch !== null || healTags !== null || pulse !== null || primed;
  return drop1 || drop2 || drop3 || draw
    ? {
        raider,
        plunder,
        plunderTicks,
        cover,
        hardened,
        shatter,
        momentum,
        shove,
        aimed,
        siegeRange,
        coverPass,
        testudo,
        role,
        burn,
        focus,
        backstep,
        tunnel,
        overrun,
        rampage,
        marker,
        spotter,
        fuse,
        dive,
        hardlight,
        empSwitch,
        healTags,
        deathBlast,
        overrunSize,
        primed,
        timeStop,
        pulse,
        draw,
      }
    : null;
}

/** The structure row's melee line and the raider's blocking line (A2.7 ranks, A18.17.3): range under 100 lu. */
const MELEE_BELOW_LU = 100;

function turretStrength(t: TurretDef): number {
  const a = t.attack;
  const per = Math.trunc((a.damage * 1000 * (a.volley ?? 1)) / Math.max(1, a.intervalMs));
  const area = a.splashRadius || a.pierce || a.cleave || a.chain || a.line || a.gateZone ? 2 : 1;
  return per * area;
}

/** The cloud's A2.9.9 value weight when content gives none. */
const CLOUD_VALUE_BP = 4000;

/** The A2.9.9 facts of one power. */
export function powerInfo(p: PowerDef): PowerInfo {
  const fx = p.effect;
  let perUnit = 0;
  let hitsAir = true;
  let hitsGround = true;
  let zone = 0;
  let harmful = false;
  let control = false;
  switch (fx.kind) {
    case 'barrage': {
      const cover = fx.zone > 0 ? Math.trunc((fx.count * 2 * fx.radius * BP) / fx.zone) : fx.count * BP;
      perUnit = Math.trunc((Math.min(fx.count * BP, cover) * fx.damage) / BP);
      hitsAir = fx.hitsAir;
      hitsGround = fx.hitsGround !== false;
      zone = fx.zone * MILLI;
      harmful = true;
      break;
    }
    case 'sweep':
      perUnit = fx.damage;
      hitsAir = fx.hitsAir;
      zone = fx.zone * MILLI;
      harmful = true;
      break;
    case 'stampede':
      perUnit = Math.min(fx.runners, fx.maxHitsPerEnemy) * fx.damage;
      hitsAir = false;
      zone = fx.distance * MILLI;
      harmful = true;
      break;
    case 'field':
      perUnit = (fx.damagePerPulse ?? 0) * fieldPulses(fx.durationMs);
      hitsAir = fx.hitsAir;
      zone = fx.zone * MILLI;
      harmful = true;
      control = (fx.statuses?.length ?? 0) > 0 || (fx.pullBp ?? 0) > 0;
      break;
    case 'strike':
      perUnit = fx.shots * fx.damage;
      hitsAir = fx.hitsAir;
      harmful = true;
      break;
    case 'cloud':
      zone = fx.width * MILLI;
      break;
    default:
      break;
  }
  return {
    def: p,
    cost: p.cost,
    perUnit,
    hitsAir,
    hitsGround,
    zone,
    cap: p.maxTargets ?? 0,
    harmful,
    control,
    aiValueBp: p.aiValueBp ?? (fx.kind === 'cloud' ? CLOUD_VALUE_BP : 0),
    dropValue: 0,
  };
}

const books = new WeakMap<CompiledContent, CardBook>();

/** The card book of a content object (cached). */
export function cardBook(content: CompiledContent): CardBook {
  const cached = books.get(content);
  if (cached) return cached;
  const e = content.economy;
  const ageOrder = (Object.keys(content.ages) as AgeId[]).sort((a, b) => content.ages[a].index - content.ages[b].index);
  const ageIndex = (age: AgeId): number => ageOrder.indexOf(age);

  const fortEcon = fortEconomyOf(e);
  const rangedMinLu = fortEcon?.rangedMinLu ?? 100;
  // A2.7 ranks: a ground troop whose first attack reaches this far is ranked (and never blocks a raider, A18.17.3).
  const meleeBelowLu = e.formation?.meleeRangeLu ?? MELEE_BELOW_LU;
  const units: Record<CardId, UnitCard> = {};
  let sigActive = false;
  let sig3Active = false;
  let drawActive = false;
  // Drop 2's Spotting (A18.17.17): the statuses that mark an enemy for Long range and siege range shots.
  const spotMarks: readonly StatusKind[] = e.spotting?.marks ?? [];
  for (const id of Object.keys(content.units).sort()) {
    const u = content.units[id];
    if (!u) continue;
    const riders = u.abilities.find((a) => a.kind === 'riders');
    const summon = u.abilities.find((a) => a.kind === 'summon');
    const a0 = u.attacks[0];
    const shot = a0 ? shotFacts(a0) : null;
    const sig = sigCard(u, spotMarks);
    if (sig) sigActive = true;
    if (sig && (sig.fuse || sig.dive !== null || sig.hardlight || sig.empSwitch !== null || sig.healTags !== null || sig.pulse !== null || sig.primed)) sig3Active = true;
    if (sig?.draw === true) drawActive = true;
    const diver = u.abilities.some((a) => a.kind === 'pounce');
    const follower = u.abilities.some((a) => a.kind === 'followSupport');
    const cry = u.abilities.find((a) => a.kind === 'periodicShieldAura');
    // A levy or a summon (X0 M3) costs 0 but counts at its AI value in threat estimates.
    const free = u.levy === true || u.summon === true;
    const squad = u.squad?.count ?? 1;
    const value = free ? (u.aiValue ?? 0) : u.cost;
    units[id] = {
      id,
      age: u.age,
      ageIndex: ageIndex(u.age),
      group: u.group,
      legendary: u.group === 'legendary' || u.rarity === 'legendary',
      epic: u.rarity === 'epic',
      // A16.14.3: a levy costs 0 but counts at its AI value (8) in threat estimates.
      value,
      cost: value * MILLI,
      squad,
      memberValue: Math.trunc(value / squad),
      memberCost: Math.trunc((value * MILLI) / squad),
      summons: summon?.kind === 'summon' ? { card: summon.card, maxAlive: summon.maxAlive } : null,
      pop: e.popByGroup[u.group] ?? 0,
      range: firstRange(u),
      speed: Math.max(0, Math.trunc((u.speed * e.marchSpeedBp) / BP)),
      hitsAir: u.attacks.some((a) => a.hitsAir),
      air: u.tags.includes('air'),
      hidden: u.hidden === true,
      riders: riders?.kind === 'riders' ? { card: riders.onDeathSpawn, count: riders.count } : null,
      levy: free,
      fort: u.fort?.kind ?? null,
      breaker: !u.fort && isBreaker(u),
      vsStructureBp: structureRow(u, rangedMinLu, false),
      vsTowerBp: structureRow(u, rangedMinLu, true),
      shot,
      melee: !u.fort && !follower && !u.tags.includes('air') && (a0 === undefined || a0.range < meleeBelowLu),
      braced: u.abilities.some((a) => a.kind === 'brace'),
      siegeOnly: u.abilities.some((a) => a.kind === 'siegeOnly'),
      diver,
      // Drop 3: a Dive (bomb or strafe) breaks a formation from above (A18.17.18 "Formations"); null on earlier content.
      formationBreaker: diver || (shot !== null && (shot.area === 'splash' || shot.arc || shot.shatter)) || sig?.shove === true || (sig?.dive ?? null) !== null,
      warCryTicks: cry?.kind === 'periodicShieldAura' ? msToTicks(cry.everyMs) : 0,
      shieldWall: u.abilities.some((a) => (a.kind === 'resist' && a.minSourceRange > 0) || a.kind === 'cover' || a.kind === 'testudo'),
      healer: u.abilities.some((a) => a.kind === 'heal'),
      tags: [...u.tags],
      size: u.size,
      sig,
    };
  }
  const forts: Record<CardId, FortCard> = {};
  for (const id of Object.keys(content.forts ?? {}).sort()) {
    const f = content.forts[id];
    if (!f) continue;
    forts[id] = { id, age: f.age, ageIndex: ageIndex(f.age), kind: f.fortKind, value: f.cost, cost: f.cost * MILLI, pop: f.pop, pads: f.pads, size: f.size };
  }
  const turrets: Record<CardId, TurretCard> = {};
  for (const id of Object.keys(content.turrets).sort()) {
    const t = content.turrets[id];
    if (!t) continue;
    turrets[id] = {
      id,
      age: t.age,
      ageIndex: ageIndex(t.age),
      cost: t.cost * MILLI,
      hitsAir: t.attack.hitsAir,
      minRange: (t.attack.minRange ?? 0) * MILLI,
      strength: turretStrength(t),
      shot: shotFacts(t.attack),
    };
  }
  // Age predictions only expect cards a player can meet (the release gate, `UnitDef.released`).
  const unitsByAge = ageOrder.map((age) => Object.values(units).filter((u) => u.age === age && !u.hidden && content.units[u.id]?.released !== false));

  const counterBp: Record<CardId, Record<CardId, number>> = {};
  for (const a of Object.keys(content.counters ?? {}).sort()) {
    const row = content.counters[a];
    if (!row) continue;
    const out: Record<CardId, number> = {};
    for (const b of Object.keys(row)) {
      const m = row[b];
      if (typeof m === 'number' && Number.isFinite(m)) out[b] = Math.max(0, Math.min(BP, Math.round(m * BP)));
    }
    counterBp[a] = out;
  }

  const infos: Record<CardId, PowerInfo> = {};
  for (const id of Object.keys(content.powers).sort()) {
    const p = content.powers[id];
    if (!p) continue;
    const info = powerInfo(p);
    if (p.effect.kind === 'paradrop') {
      const card = p.effect.card;
      const value = (units[card]?.value ?? 0) * p.effect.count;
      // A Draw troop lands ready, so its first swing is a cut (item 15 4.8; the orchestrator's ruling 3 on push 35's
      // review): value × count × the cut's multBp / BP. Only the Samurai Age has the `draw` ability.
      const draw = content.units[card]?.abilities?.find((ab) => ab.kind === 'draw');
      info.dropValue = draw?.kind === 'draw' ? Math.trunc((value * draw.multBp) / BP) : value;
      if (draw?.kind === 'draw') info.plainDropValue = value;
    }
    infos[id] = info;
  }

  // The First Cut's bait pick (item 15 4.8) reads a card's rarity, only where the age is in play.
  if (drawActive) for (const id of Object.keys(units)) if (content.units[id]?.rarity === 'common') (units[id] as UnitCard).common = true;
  const links: FormationLinkRules | null = e.formation?.links ?? null;
  const book: CardBook = {
    content,
    units,
    turrets,
    forts,
    powers: content.powers,
    powerInfo: infos,
    ageOrder,
    unitsByAge,
    counterBp,
    sigActive: sigActive || links !== null,
    sig2Active: e.spotting !== undefined || e.burn !== undefined || links?.firingLine !== undefined || links?.square !== undefined,
    sig3Active,
    drawActive,
    links,
    spotting: e.spotting ? { extra: e.spotting.extraLu * MILLI } : null,
    econ: {
      queueMax: e.queueMax,
      popCap: e.popCap,
      legendaryLimit: e.legendaryLimit,
      mountCosts: e.mountCosts.map((c) => c * MILLI),
      mountCount: e.mountCosts.length,
      sellRefundBp: e.sellRefundBp,
      startGold: e.startGold * MILLI,
      passiveGoldPerSec: e.passiveGoldPerSec * MILLI,
      overdriveGoldBp: e.overdrive.baseGoldBp,
      bountyGoldBp: e.bountyGoldBp,
      underdogBp: e.underdogBp,
      powerKillGoldBp: e.powerKillGoldBp,
      legendaryPowerDamageBp: e.legendaryPowerDamageBp,
      strikeEpicBp: powerEconomyOf(e).strikeEpicBp,
      levelStepBp: e.levelStepBp,
      maxLevel: e.maxLevel,
      vanguardCount: e.vanguardCount,
      lastStandRadius: e.lastStand.radius * MILLI,
      lastStandAutoBp: e.lastStand.autoBp,
      midLane: Math.trunc(((e.powerZoneClamp[0] + e.powerZoneClamp[1]) * MILLI) / 2),
      zoneMin: e.powerZoneClamp[0] * MILLI,
      zoneMax: e.powerZoneClamp[1] * MILLI,
      powerReach: powerReachRules(e, MILLI),
      ascendTicks: content.ticks.ascend,
      turretBuildTicks: content.ticks.turretBuild,
      stanceGapTicks: Math.max(AI_STANCE_GAP_TICKS, content.ticks.stanceCooldown),
      flagMin: e.holdFlag.minP * MILLI,
      flagMax: e.holdFlag.maxP * MILLI,
      flagSnap: Math.max(1, e.holdFlag.snapLu) * MILLI,
      flagMoveTicks: msToTicks(e.holdFlag.moveCooldownMs),
      turretCover: e.turretRangeCap * MILLI,
      emoteCooldownTicks: msToTicks(e.emoteCooldownMs),
      fort: fortPadRules(e, MILLI),
      fortRechargeTicks: fortEcon ? msToTicks(fortEcon.rechargeMs) : 0,
      gateFall: (e.gateFall?.lu ?? 0) * MILLI,
      gateFallHpBp: e.gateFall?.hpBp ?? 0,
    },
  };
  books.set(content, book);
  return book;
}

/** A match's clocks in ticks (A18.3.4), null where the format has none (the tutorial). */
export interface MatchClock {
  overdrive: number | null;
  siege: number | null;
  finalBell: number | null;
}

const clocks = new WeakMap<CardBook, Map<string, MatchClock>>();

/**
 * The clocks of the match's age window (public: the start screen shows the format). Formats with the
 * same window share their clocks (A18.3.4: clocks follow the window length), so the window in the
 * observation is enough.
 */
export function matchClock(book: CardBook, ages: readonly AgeId[] | undefined): MatchClock {
  const key = (ages ?? []).join(',');
  let byKey = clocks.get(book);
  if (!byKey) {
    byKey = new Map();
    clocks.set(book, byKey);
  }
  const hit = byKey.get(key);
  if (hit) return hit;
  const ticks = (ms: number | null): number | null => (ms === null ? null : msToTicks(ms));
  const formats = Object.keys(book.content.formats).sort();
  let out: MatchClock = { overdrive: null, siege: null, finalBell: null };
  for (const id of formats) {
    const f = book.content.formats[id];
    if (!f || f.ages.join(',') !== key || f.finalBellMs === null) continue;
    out = { overdrive: ticks(f.overdriveMs), siege: ticks(f.siegeMs), finalBell: ticks(f.finalBellMs) };
    break;
  }
  byKey.set(key, out);
  return out;
}

/**
 * The clocks a bot plays by (A18.3.4, A2.10.1, A2.10.2): the window's clocks; with Siege steps in the
 * observation, Siege I as the Siege and the observed Final Bell (null in Last Base Standing, which
 * shares its 7 ages with the Full War, so the window alone would wrongly report the Full War's Bell).
 */
export function observedClock(book: CardBook, obs: Pick<Observation, 'ages' | 'escalation'>): MatchClock {
  const c = matchClock(book, obs.ages);
  const e = obs.escalation;
  const first = e?.steps[0];
  return e && first ? { overdrive: c.overdrive, siege: first.tick, finalBell: e.finalBellTick ?? null } : c;
}

/** Counter value M[a][b] in bp; 5,000 (even) when the matrix has no entry. */
export function counterBp(book: CardBook, a: CardId, b: CardId): number {
  return book.counterBp[a]?.[b] ?? BP / 2;
}
