/**
 * The event mapper (DESIGN B6 Event mapper, A12, A14.2): turns the sim's `SimEvent`s into primitive
 * view actions using the `feel.config.json` rules: clips, flashes, hitstop, trauma, particles,
 * numbers, sounds and music. It is pure apart from a little per-match memory (crumble stage, evolve
 * count, cosmetic RNG), so the whole A12 table is testable without Pixi.
 *
 * Settings (hitstop off, reduce motion, shake slider, damage-number mode) are applied by the view when
 * it executes the actions, so the mapper output does not depend on them.
 */
import type { AbilityDef, AttackDef, CardId, CompiledContent, DmgType, EffectId, FormationKind, PowerDef, SimEvent, Side, SoundId, UnitDef } from '@/contracts';
import { msToTicks, ticksToMs, type CosmeticRng } from '@/core';
import { ClashDetector, clashWidth, countNear, type ClashUnit } from './clash';
import { bitsMat, blowTier, bodySizeOf, heavyBody, hitTier, hitstopFor, LEAP_DEFAULTS, matchSeed, materialOf, shareBp, SIZE_CODE, sparkKind, stuckKindOf, TIER_CODE } from './combatFeel';
import { clashRules, combatTuning, feelRule, signatureTuning, type FeelRuleExt, type RenderFeelConfig } from './feelConfig';
import { DECK_ANCHORS_ART } from './deckAnchors.gen';
import { BASE_DEPTH_LU, LANE_LU, MILLI_LU, gateX } from './layout';
import { abilityOf, glanceMatOf, isWarCry, shieldMatOf, shotCodeOf, SignatureState, SIG_MAT_CODE, SIG_SHOT_CODE, warCryVariant } from './signatureFeel';
import { BACKDROP_WIPE_MS } from './seam';
import type { Anchor, ViewAction } from './types';
import { FORT_SOUNDS, fortBuildSound, fortHitSound, fortMaterial, MINT_FORT_SOUNDS, WARP_CAMPS } from './fortFeel';

/** What the mapper needs to know about a live unit. */
export interface UnitInfo {
  side: Side;
  card: CardId;
  /** World x in lu. */
  x: number;
  /** Max HP (centi-HP, as the sim's `UnitState.maxHp`) for the hit tiers; absent: the card's base HP. */
  maxHp?: number;
  /** Its shields (temporary and innate) as a share of max HP before this tick's events (a Shatter's pop, A18.17.3). */
  shieldBp?: number;
}

/** The attack behind a hit of `dmg` from this card (riders' attacks count), else its first attack. */
function attackForHit(def: UnitDef | undefined, dmg: DmgType): AttackDef | undefined {
  if (!def) return undefined;
  const all: AttackDef[] = [...def.attacks];
  for (const a of def.abilities) if (a.kind === 'riders') all.push(a.attack);
  return all.find((a) => a.dmgType === dmg) ?? all[0];
}

/** Is the attack behind a hit of `dmg` from this card a melee one (no projectile)? */
export function meleeHit(def: UnitDef | undefined, dmg: DmgType): boolean {
  const atk = attackForHit(def, dmg);
  return !!atk && atk.projectile === undefined;
}

/** The projectile visual of the attack behind a hit (an arrow, a javelin), or null. */
/** A Heavy, Epic or Legendary: its fall is a moment worth a screen kick whoever made it (review A, S5). */
function bigGroup(def: UnitDef | undefined): boolean {
  return def?.group === 'heavy' || def?.group === 'epic' || def?.group === 'legendary';
}

/** The projectile visual of a card's first attack (what a shield it hits stops), or null. */
function projectileOfAttack(def: UnitDef | undefined): string | null {
  const p = def?.attacks[0]?.projectile;
  return p && 'visualId' in p ? p.visualId : null;
}

function projectileOfHit(def: UnitDef | undefined, dmg: DmgType): string | null {
  const p = attackForHit(def, dmg)?.projectile;
  return p && 'visualId' in p ? p.visualId : null;
}

/**
 * The announcer's line for a result stinger (P7, docs/requests/p7-announcer-hooks.md): "Victory!" with the victory
 * stinger, "Defeat." with the defeat stinger; any other cue (a draw has no stinger) says nothing. The battle view says
 * it where it plays the stinger, on the collapse's stinger beat or at once when no base falls.
 */
export function stingerLine(cue: string): 'victory' | 'defeat' | null {
  return cue === 'stinger.victory' ? 'victory' : cue === 'stinger.defeat' ? 'defeat' : null;
}

/** Turret source ids (WP2 convention, docs/decisions.md WP2 "source ids"): -10 - (side × 4 + mount). */
export const TURRET_SOURCE_BASE = -10;
export const POWER_SOURCE_ID = -1;
export const LAST_STAND_SOURCE_ID = -2;

export function decodeTurretSource(id: number): { side: Side; mount: number } | null {
  if (id > TURRET_SOURCE_BASE) return null;
  const k = TURRET_SOURCE_BASE - id;
  const side = Math.floor(k / 4);
  if (side !== 0 && side !== 1) return null;
  return { side, mount: k % 4 };
}

/** Hit spark by damage type (A14.1). */
export const SPARK_BY_DMG: Record<DmgType, EffectId> = {
  blunt: 'fx.spark_blunt',
  slash: 'fx.spark_slash',
  pierce: 'fx.spark_pierce',
  bullet: 'fx.spark_bullet',
  laser: 'fx.scorch_laser',
  blast: 'fx.blast',
};

/** A modifier at or above ×1.5 is "effective", at or below ×0.75 "resisted" (A11 Counter feedback). */
export const EFFECTIVE_BP = 15000;
/** The Anti-heavy counter (×3.0 vs Heavy, A16): from ×2.5 an armour crack plays on top of the hit. */
export const ANTI_HEAVY_CRACK_BP = 25000;
/** A slow mark is renewed when the old one has at most this many ticks left (a field pulses every 10). */
const SLOW_MARK_RENEW_TICKS = 10;
/** The Brace plant replays at most every 1.2 s per unit. */
const BRACE_GAP_TICKS = 24;
/** A silent healer's heal gesture (its attack clip, 0.8 s) starts at most every 1.2 s, not every 0.5 s pulse. */
export const HEAL_GESTURE_GAP_TICKS = 24;
/** Repair and Mend (drop 3): their tool shows on a healed body at most once in this many ticks (1 s). */
const MEND_SHOW_TICKS = 20;
/** How long a sprout is up (`fx.mend`, 760 ms). */
const SPROUT_UP_TICKS = 16;
/** Whose pull is a can's ring (a card of its own: the Corsair's and the Harpoon Gunner's hooks keep their look). */
const RING_PULL_CARDS: ReadonlySet<CardId> = new Set(['graviton_halberdier']);
/** The card whose Death Blast is a geode. */
const GEODE_CARD: CardId = 'crystal_guard';

/** A Time Stop that marks instead of freezing (drop 3's pulse), else undefined. */
function pulseOf(def: UnitDef | undefined): { radius: number } | undefined {
  const ab = abilityOf(def, 'timeStop');
  return ab?.statuses?.some((s) => s.kind === 'mark') ? ab : undefined;
}
/** Where the heal gesture's impact frame lands (about the Repair Drone sheet's natural 0.29 s). */
export const HEAL_GESTURE_IMPACT_MS = 300;
/** Semitones per Last Base Standing escalation step (Siege I-III, Crumble I-II...): the horn climbs. */
const ESCALATION_SEMITONES: readonly number[] = [0, 0, 2, 4, 7, 9, 12, 14];

/** Playback rate (bp) for the escalation horn at `step`. */
export function escalationPitchBp(step: number): number {
  const semis = ESCALATION_SEMITONES[Math.max(0, Math.min(step, ESCALATION_SEMITONES.length - 1))] ?? 0;
  return Math.round(10000 * Math.pow(2, semis / 12));
}
export const RESISTED_BP = 7500;

export function sparkFor(dmg: DmgType, modBp: number): EffectId {
  if (modBp >= EFFECTIVE_BP) return 'fx.spark_effective';
  if (modBp <= RESISTED_BP) return 'fx.puff_resisted';
  return SPARK_BY_DMG[dmg];
}

/** Hit sound: `hit_<dmgType>`, `explosion_s` for blast, `hit_effective` for effective hits (A12, A14.2). */
export function hitSoundFor(dmg: DmgType, modBp: number): SoundId {
  if (modBp >= EFFECTIVE_BP) return 'hit_effective';
  if (dmg === 'blast') return 'explosion_s';
  return `hit_${dmg}`;
}

/** Spawn sound: the card's own, else the A14.2 default by role group. */
export function spawnSoundFor(def: UnitDef | undefined): SoundId {
  if (def?.sfx.spawn) return def.sfx.spawn;
  if (!def) return 'spawn_pop';
  if (def.group === 'legendary') return 'spawn_legendary';
  if (def.group === 'heavy' || def.group === 'epic') return 'spawn_heavy';
  return 'spawn_pop';
}

/** Death sound: the card's own, else `die_mech` for the mech tag and `die_bio` otherwise (A14.2). */
export function dieSoundFor(def: UnitDef | undefined): SoundId {
  if (def?.sfx.die) return def.sfx.die;
  return def?.tags.includes('mech') ? 'die_mech' : 'die_bio';
}

/** Pitch of the deeper death grunt of a heavy body (queue item 38 A7, track S's levels). */
export const HEAVY_DIE_PITCH_BP = 9000;

/**
 * A body's death voice by its weight (queue item 38 A7): Legendaries and huge bodies die with the big voice
 * (`die_bio_l`, `die_mech_l`), other heavy bodies with the usual one pitched down; a card's own sound stays its own.
 */
export function dieVoiceOf(def: UnitDef | undefined): { id: SoundId; pitchBp?: number } {
  const id = dieSoundFor(def);
  if (id !== 'die_bio' && id !== 'die_mech') return { id };
  const size = bodySizeOf(def);
  if (size === 'l') return { id: `${id}_l` };
  return size === 'm' ? { id, pitchBp: HEAVY_DIE_PITCH_BP } : { id };
}

/** The attack at `index`: the unit's own attacks, then rider attacks (B15 `UnitState.attacks`). */
export function attackOf(def: UnitDef | undefined, index: number): AttackDef | undefined {
  if (!def) return undefined;
  const own = def.attacks[index];
  if (own) return own;
  const riders = def.abilities.find((a) => a.kind === 'riders');
  return riders && riders.kind === 'riders' ? riders.attack : undefined;
}

/**
 * Semitones added by each own evolve, in turn (A13 / A17.8 key changes: +2, +2, +1, +1, +1, +1, +1,
 * so +9 at Cosmic). The same rule as `@/audio` `EVOLVE_TRANSPOSE_STEPS`.
 */
export const TRANSPOSE_STEPS = [2, 2, 1, 1, 1, 1, 1] as const;

/** Total transposition after `n` own evolves. */
export function transposeAfter(n: number): number {
  let t = 0;
  for (let i = 0; i < n; i++) t += TRANSPOSE_STEPS[Math.min(i, TRANSPOSE_STEPS.length - 1)] ?? 1;
  return t;
}

/** Base crumble stage for an HP fraction: 1 at ≤ 75%, 2 at ≤ 50%, 3 at ≤ 25% (A11 Bases). */
export function crumbleStage(hp: number, maxHp: number): 0 | 1 | 2 | 3 {
  if (maxHp <= 0) return 0;
  const bp = (hp * 10000) / maxHp;
  if (bp <= 2500) return 3;
  if (bp <= 5000) return 2;
  if (bp <= 7500) return 1;
  return 0;
}

/** Number of coins that fly to the counter for a bounty (1-4, A12 Unit death). */
export function coinCount(bountyMilliGold: number): number {
  return Math.max(1, Math.min(4, Math.round(bountyMilliGold / 1000 / 25)));
}

interface Subs {
  spark?: EffectId;
  hitSound?: SoundId;
  /** The killing blow's own sound: `hit_heavy` for a heavy share, else the hit sound (queue item 38 A3). */
  killSound?: SoundId;
  attackSound?: SoundId;
  dieSound?: SoundId;
  spawnSound?: SoundId;
  powerSound?: SoundId;
  fanfare?: SoundId;
}

/** The formations whose stance pose locks with a dip before its slam (the shield lock, the spear set, the kneel, the square). */
const SLAM_FORMATIONS: ReadonlySet<FormationKind> = new Set<FormationKind>(['shieldWall', 'phalanx', 'firingLine', 'square']);

interface RuleTarget {
  at: Anchor;
  victim?: number;
  attacker?: number;
  base?: Side;
  dir?: { x: number; y: number };
  subs?: Subs;
  /** Effect options in the art's names (WP4 `effects/recipes.ts`): side, dir, radius, zone, durationMs, ... */
  opts?: Record<string, number>;
  spreadLu?: number;
  gapKey?: string;
  /** Keep the particles on the anchor unit while it lives (status effects). */
  follow?: boolean;
  /** Multiplies every particle count (Paratroopers: one parachute per trooper). */
  countMul?: number;
  /** The side whose units get `fxTarget: 'sideUnits'` particles. */
  side?: Side;
  /** With `side`: only that side's `maxUnits` frontmost units (a capped buff). */
  maxUnits?: number;
  /** World x of the event's source (lu): its sounds pan by it (queue item 38 step 7). */
  x?: number;
  /** With `x`: the sounds pan but never fade off view (a power's hits, A13). */
  noFade?: boolean;
  /** Pitches for the rule's sounds by their placeholder (`$dieSound`: a heavy body's deeper grunt). */
  pitchBp?: Readonly<Record<string, number>>;
  /** The blow's contact (A5): the rule's particles at the anchor unit play where the blow lands on it. */
  contact?: { from?: number; dir?: 1 | -1; tip?: true };
  /**
   * The rule's particles and sounds start this much later (ms): a formation's lock dust and clack wait for the slam of
   * the lock-in pose, which opens with a dip (ART-3, REV-MOTION nit 1). Particles read it as the `delayMs` option.
   */
  delayMs?: number;
  /**
   * False: the rule plays without its screen kick (review A, S5: a small unit's kill or death kicks only when it is the
   * player's own kill; a big fight's dozens of kills otherwise jitter the screen).
   */
  kick?: boolean;
  /** True: the victim does not flash (items 51/52: a blow clinked off armour or caught by the troop's own shield). */
  noFlash?: boolean;
}

/** A field's damage numbers merge across its 0.5 s pulses into one running total per unit. */
const FIELD_NUMBER_MERGE_MS = 700;
/** Drop 3: a fuse blast's radius when the planter's data cannot be read (A18.17.18: 40 lu). */
const FUSE_DEFAULT_RADIUS = 40;
/** Drop 3: how far up the hull a blast's fireball sits (a share of the body's height), or off the ground when loose. */
const FUSE_LIFT_SHARE = 0.55;
const FUSE_LOOSE_LIFT_LU = 30;
/** Drop 2: a troop's burn ticks (one a second) roll up into one running number while it burns. */
const BURN_NUMBER_MERGE_MS = 1100;
/** Drop 2: a Focus attack's heat stops climbing here (the sixth consecutive hit is the x2.5 cap, A18.17.17). */
export const FOCUS_MAX_STEP = 6;
/** Drop 2: a backstep's hop when its card's data is not at hand (A18.17.17's `hopMs`). */
const BACKSTEP_DEFAULT_MS = 300;

/** Drop 2: the drill's whine climbs a whole tone per Focus step past the first (10000 = as recorded). */
export function focusPitchBp(step: number): number {
  const s = Math.max(1, Math.min(FOCUS_MAX_STEP, step));
  return Math.round(10000 * Math.pow(2, (2 * (s - 1)) / 12));
}

/** Drop 2: about how tall a card is drawn (lu), by its body class (the Rampage's roar sits at the head). */
function bodyHeightOf(def: UnitDef | undefined): number {
  const size = bodySizeOf(def);
  return size === 'l' ? 150 : size === 'm' ? 96 : 62;
}

/** +1 when `side` faces right (side 0), -1 otherwise: the art mirrors directional effects by `dir`. */
const dirOf = (side: Side): number => (side === 0 ? 1 : -1);

function resolve(s: string, subs: Subs | undefined): string | null {
  if (!s.startsWith('$')) return s;
  const v = subs?.[s.slice(1) as keyof Subs];
  return v ?? null;
}

const other = (s: Side): Side => (s === 0 ? 1 : 0);

export interface MapperOptions {
  content: CompiledContent;
  feel: RenderFeelConfig;
  mySide: Side;
  rng: CosmeticRng;
}

/**
 * The side whose action caused an event (A13 sound priority): the event's own side, else the side of
 * the unit or turret that acted. Null when the event belongs to nobody (phases, the match end).
 */
export function actingSide(ev: SimEvent, unit: (id: number) => UnitInfo | undefined): Side | null {
  const e = ev as { side?: Side; id?: number };
  const source = (id: number): Side | null => decodeTurretSource(id)?.side ?? (id > 0 ? (unit(id)?.side ?? null) : null);
  if (ev.e === 'died') return ev.killerSide;
  if (ev.e === 'projectileFired') return source(ev.from);
  if (ev.e === 'hit') {
    const s = source(ev.sourceId);
    if (s !== null) return s;
    const target = unit(ev.targetId)?.side;
    return target === undefined ? null : target === 0 ? 1 : 0;
  }
  if (e.side !== undefined) return e.side;
  if (e.id !== undefined) return unit(e.id)?.side ?? null;
  return null;
}


/** The short freeze before your evolve's camera push (A12 evolve moment, audit #5). */
export const EVOLVE_FREEZE_MS = 220;
/** The evolve camera push holds this long past `ageUp`: the beat and the new base assembling. */
export const EVOLVE_PUSH_AFTER_MS = 1400;
/** The new age's music takes over this fast on the fanfare (docs/requests/quality-audio-evolve.md). */
export const EVOLVE_CUE_FADE_MS = 150;
/** Length passed to an effect that loops on a unit for as long as it lives (it stops when the unit dies). */
export const UNIT_LOOP_MS = 600_000;

export class EventMapper {
  feel: RenderFeelConfig;
  private readonly content: CompiledContent;
  private readonly mySide: Side;
  private readonly rng: CosmeticRng;
  private crumble: [number, number] = [0, 0];
  private evolves: [number, number] = [0, 0];
  /** Centre and width (lu) of recent casts, from their telegraphs (line barrages and sweeps play from the centre). */
  private readonly casts = new Map<number, { x: number; zone: number; targetId: number; power: string }>();
  /** Units a field cast already hit (`castId:unitId`): a field's later pulses only add to the number. */
  private fieldHits = new Set<string>();
  /** The Suppress power each side cast last (its silenced mounts play that power's jam effect). */
  private suppressBy: [string, string] = ['', ''];
  /** Sources whose area ring already played in the current `map` call (one ring per impact, not per victim). */
  private areaShown = new Set<string>();
  /** Live traps by id (A16.14.3): their card (snap or blast) and x. */
  private readonly traps = new Map<number, { card: string; side: Side }>();
  /** Forts that crumbled away (decay): their removal is quiet (A16.14.8). */
  private readonly decayed = new Set<number>();
  /** Mints that closed on their last payout (queue item 42): their removal is a quiet close. */
  private readonly emptied = new Set<number>();
  /** The sim tick of the events being mapped (the view sets it before `map`); slow marks are timed by it. */
  tick = 0;
  /** Per unit, the tick its slow or snare mark runs out (a field re-applies every pulse: one mark at a time). */
  private readonly slowMarks = new Map<number, number>();
  /** Per unit, the last Brace plant (ms of game time in ticks), so a Heavy's every hit does not replay it. */
  private readonly braced = new Map<number, number>();
  /**
   * Healer cards with no attack of their own (the Repair Drone) and their heal radius (lu): `healed`
   * names only the healed unit, so the nearest such healer of that side in reach plays its attack clip
   * as the heal gesture (`healGesture`).
   */
  private readonly silentHealerCards = new Map<CardId, number>();
  /** Drop 3's tagged healers (Repair, Mend): whom each heals and its radius (lu). Empty on live and drops 1-2. */
  private readonly taggedHealers = new Map<CardId, { tags: readonly string[]; radius: number }>();
  /** Per healed unit, when its last Repair or Mend showed (one a second on a body, whatever the pulse). */
  private readonly mendShownAt = new Map<number, number>();
  /** Whether this content has a card the batch is read ahead for (none before drop 3: nothing is scanned). */
  private readonly drop3Tells: boolean;
  /** The sprouts up now (Mend's tool), by body: the tick each opened. More than two: each is drawn smaller. */
  private readonly sprouts = new Map<number, number>();
  /** This batch's pulses (a Time Stop that marks), and the troops a Ring Pull or an HE shell caught, with the way it goes. */
  private readonly pulsesNow: { side: Side; x: number; reach: number }[] = [];
  private readonly ringPulls = new Map<number, 1 | -1>();
  private readonly shellsNow = new Set<number>();
  /** Per silent healer, the tick its last heal gesture started. */
  private readonly healGestureAt = new Map<number, number>();
  /** The live units of the current `map` call, when the view passes them (the heal gesture looks for healers). */
  private liveUnits: (() => Iterable<readonly [number, UnitInfo]>) | null = null;
  /** A destroyed base's end: the cheer and the stinger, played on the collapse's stinger beat. */
  private pendingEnd: { winner: Side | null; cue: 'stinger.victory' | 'stinger.defeat' | null } | null = null;
  /** The last hit on each unit in the batch being mapped (a death's direction and tier, queue item 38 A4). */
  private readonly lastBlow = new Map<number, Extract<SimEvent, { e: 'hit' }>>();
  /** Two lines meeting (queue item 38 A6): follows the melee blows on the sim's clock. */
  private readonly clash = new ClashDetector();
  /**
   * Signatures (A18.17, items 51/52): what the drop-1 events say is going on (charges, aims, formations, shells, raids),
   * for the battle view's persistent tells. Empty on live content (the release switch, A18.17.13).
   */
  readonly sig = new SignatureState();
  /**
   * Drop 2, Focus: each focus attacker's run now (its target and the step of its last swing), so a run that breaks
   * without a last bite shows its reset on the old target (docs/requests/drop2fix-focus-reset.md).
   */
  private readonly focusRuns = new Map<number, { targetId: number; step: number }>();
  /** The units that die in the batch being mapped (a reset is never shown on one). */
  private diedBatch: ReadonlySet<number> = new Set();
  /** This batch's glances by `source>target` (a shot the struck troop's own shield stopped shows at the shield). */
  private readonly glancesNow = new Map<string, Extract<SimEvent, { e: 'glanced' }>>();
  /** Sides whose War Cry sounded this batch (their boons flash the allies once), and the units flashed. */
  private readonly warCriesNow = new Set<Side>();
  private readonly flashedNow = new Set<number>();
  /**
   * F1 (review 9b): each crier's attack sounds stay silent until this tick after it cries (its tune or fanfare is its
   * own attack note: the cry must not be lost in it).
   */
  private readonly cryMuteUntil = new Map<number, number>();
  /** Troops a shove staggered this batch, with the shove's world direction (the stagger pose leans along it). */
  private readonly shovesNow = new Map<number, 1 | -1>();
  /** Legionaries closing this batch, front first per side (the lock ripples from the front, A18.17.6). */
  private readonly lockRank = new Map<number, number>();
  /** Per covering troop, the game ms of its last glance effect and its last cover arc (rate limits). */
  private readonly glanceAt = new Map<number, number>();
  private readonly arcAt = new Map<number, number>();

  constructor(o: MapperOptions) {
    this.content = o.content;
    this.feel = o.feel;
    this.mySide = o.mySide;
    this.rng = o.rng;
    // F1: the Shield Wall's reach behind its members, for the overlay's Cover zone (A18.17.5)
    this.sig.wallLu = o.content.economy.formation?.links?.shieldWall?.behindLu ?? 100;
    this.drop3Tells = Object.values(o.content.units).some((d) => pulseOf(d) !== undefined || (RING_PULL_CARDS.has(d.id) && (abilityOf(d, 'firstHitBonus')?.knockback ?? 0) < 0) || (abilityOf(d, 'heal')?.tags?.length ?? 0) > 0);
    for (const def of Object.values(o.content.units)) {
      const heal = def.attacks.length === 0 ? def.abilities.find((ab) => ab.kind === 'heal') : undefined;
      if (heal?.kind === 'heal') this.silentHealerCards.set(def.id, heal.radius);
      for (const ab of def.abilities) if (ab.kind === 'heal' && ab.tags) this.taggedHealers.set(def.id, { tags: ab.tags, radius: ab.radius });
    }
  }

  /** True when the feel config has a rule for `key` (card-specific rules fall back to their kind's). */
  private has(key: string): boolean {
    return this.feel.events[key] !== undefined;
  }

  /**
   * Maps one tick's (or several ticks') events. `unit` looks up live units by id; `units` (optional,
   * called only when needed) lists them, for effects that look for a unit no event names.
   */
  map(events: readonly SimEvent[], unit: (id: number) => UnitInfo | undefined, units?: () => Iterable<readonly [number, UnitInfo]>): ViewAction[] {
    const out: ViewAction[] = [];
    const diedNow = new Set<number>();
    this.lastBlow.clear();
    for (const ev of events) {
      if (ev.e === 'died') diedNow.add(ev.id);
      // the last blow on each unit in this batch: a death reads its direction and tier from it (A4)
      else if (ev.e === 'hit') this.lastBlow.set(ev.targetId, ev);
    }
    this.areaShown = new Set();
    this.diedBatch = diedNow;
    this.liveUnits = units ?? null;
    this.scanSignatures(events, unit);
    for (const ev of events) {
      const from = out.length;
      this.one(ev, unit, diedNow, out);
      // A13: "Sounds caused by the player get priority" when the voice caps are full.
      if (out.length > from && actingSide(ev, unit) === this.mySide) {
        for (let i = from; i < out.length; i++) {
          const a = out[i]!;
          if (a.a === 'sound' && a.priority === undefined) out[i] = { ...a, priority: 1 };
        }
      }
    }
    this.liveUnits = null;
    return out;
  }

  /** Expands a feel rule into primitive actions. */
  rule(key: string, t: RuleTarget, out: ViewAction[]): void {
    const r: FeelRuleExt = feelRule(this.feel, key);
    if (r.hitstopLocalMs) {
      if (t.victim !== undefined && r.hitstopLocalMs.victim > 0) {
        out.push({ a: 'unitFreeze', id: t.victim, ms: r.hitstopLocalMs.victim, ...(r.jitterPx ? { jitterPx: r.jitterPx } : {}) });
      }
      if (t.attacker !== undefined && t.attacker > 0 && r.hitstopLocalMs.attacker > 0) {
        out.push({ a: 'unitFreeze', id: t.attacker, ms: r.hitstopLocalMs.attacker });
      }
    }
    if (r.hitstopGlobalMs && r.hitstopGlobalMs > 0) out.push({ a: 'freeze', ms: r.hitstopGlobalMs, exempt: r.globalExempt === true });
    if (r.slowMo) out.push({ a: 'slowMo', scale: r.slowMo.scale, ms: r.slowMo.ms, ...(r.slowMo.easeMs ? { easeMs: r.slowMo.easeMs } : {}) });
    if (r.simSlowMo) out.push({ a: 'simSlowMo', scale: r.simSlowMo.scale, ms: r.simSlowMo.ms, ...(r.simSlowMo.easeMs ? { easeMs: r.simSlowMo.easeMs } : {}) });
    if (r.trauma && r.trauma > 0) {
      out.push({
        a: 'trauma',
        amount: r.trauma,
        // a rule with its own kick (A3's channel) does not kick again through the trauma
        ...(t.dir && !r.kickPx ? { dir: t.dir } : {}),
        ...(r.traumaGapMs ? { gap: { key: `${key}:${t.gapKey ?? ''}`, gapMs: r.traumaGapMs } } : {}),
      });
    }
    if (r.kickPx && r.kickPx > 0 && t.dir && t.kick !== false) out.push({ a: 'kick', px: r.kickPx, dir: t.dir, at: t.at });
    if (r.flashMs && r.flashMs > 0) {
      const target = r.flashTarget ?? (t.victim !== undefined ? 'victim' : 'screen');
      if (target === 'victim' && t.victim !== undefined) {
        if (!t.noFlash) out.push({ a: 'unitFlash', id: t.victim, ms: r.flashMs, ...(r.flashColor !== undefined ? { color: r.flashColor } : {}) });
      }
      else if (target === 'screen') out.push({ a: 'screenFlash', ms: r.flashMs, color: r.flashColor ?? 0xffffff, alpha: r.flashAlpha ?? 0.8 });
      else if (target === 'base' && t.base !== undefined) out.push({ a: 'baseFlash', side: t.base, ms: r.flashMs });
    }
    for (const p of r.particles ?? []) {
      const id = resolve(p.effectId, t.subs);
      const count = p.count * (t.countMul ?? 1);
      if (!id || count <= 0) continue;
      if (r.fxTarget === 'sideUnits' && t.side !== undefined) {
        out.push({ a: 'fxUnits', effectId: id, side: t.side, priority: p.priority, ...(t.opts ? { opts: t.opts } : {}), ...(t.maxUnits ? { max: t.maxUnits } : {}) });
        continue;
      }
      // a particle may sit elsewhere on the event's unit (a ground glow at the feet of a blow's contact point)
      const at: Anchor = p.at && t.at.k === 'unit' ? { k: 'unit', id: t.at.id, part: p.at } : t.at;
      out.push({
        a: 'fx',
        effectId: id,
        at,
        count,
        priority: p.priority,
        ...(t.spreadLu !== undefined ? { spreadLu: t.spreadLu } : count > 1 ? { spreadLu: 10 } : {}),
        ...(t.opts || t.delayMs ? { opts: { ...(t.opts ?? {}), ...(t.delayMs ? { delayMs: t.delayMs } : {}) } } : {}),
        ...(t.follow ? { follow: true } : {}),
        ...(t.contact && !p.at ? { contact: t.contact } : {}),
      });
    }
    // a rule's own sound gap (items 51/52) is keyed by the rule and its target; else the sound's global gap
    const ruleGap = r.soundGapMs !== undefined && r.soundGapMs > 0 ? { key: `${key}:${t.gapKey ?? ''}`, gapMs: r.soundGapMs } : null;
    for (const s of r.sound ? [r.sound, ...(r.sounds ?? [])] : (r.sounds ?? [])) {
      const id = resolve(s, t.subs);
      const gapMs = id ? this.feel.tuning.soundGapMs[id] : undefined;
      const pitch = t.pitchBp?.[s];
      if (id) {
        out.push({
          a: 'sound',
          id,
          ...(ruleGap ? { gap: ruleGap } : gapMs ? { gap: { key: id, gapMs } } : {}),
          ...(t.x !== undefined ? { x: t.x, ...(t.noFade ? { noFade: true } : {}) } : {}),
          ...(pitch !== undefined ? { pitchBp: pitch } : {}),
          ...(r.soundVolumeDb ? { volumeDb: r.soundVolumeDb } : {}),
          ...(t.delayMs ? { delayMs: t.delayMs } : {}),
        });
      }
    }
    if (r.duckDb !== undefined && r.duckMs !== undefined && r.duckMs > 0) out.push({ a: 'duck', db: r.duckDb, ms: r.duckMs });
  }

  /**
   * A beat of a destroyed base's collapse (A12): the view calls it at the art's beat times (game ms
   * from the end), so the feel lands on the frame the base gives way and the frame its tower hits the
   * ground. `break`: the hit-stop, slow motion, trauma, flashes, camera punch, the shared crash and the
   * material's crash and debris rattle. `stinger`: the winner's cheer and the stinger (once). `land`:
   * the final thud.
   */
  collapseBeat(beat: 'break' | 'stinger' | 'land', side: Side, material: string): ViewAction[] {
    const out: ViewAction[] = [];
    const at: Anchor = { k: 'base', side, part: 'center' };
    const bc = this.feel.tuning.baseCollapse;
    if (beat === 'break') {
      this.rule('base.destroyed.break', { at, base: side, spreadLu: BASE_DEPTH_LU / 2, opts: { side } }, out);
      this.rule('base.destroyed.flash', { at }, out);
      out.push({ a: 'cameraPunch', zoom: bc.punchZoom, ms: bc.punchMs });
      out.push({ a: 'sound', id: `base_break_${material}`, priority: 3 });
      out.push({ a: 'sound', id: `base_debris_${material}`, delayMs: bc.debrisDelayMs, priority: 2 });
      out.push({ a: 'intensity', amount: 1 });
    } else if (beat === 'stinger') {
      const end = this.pendingEnd;
      this.pendingEnd = null;
      if (end?.winner !== null && end?.winner !== undefined) out.push({ a: 'cheer', side: end.winner });
      if (end?.cue) out.push({ a: 'musicCue', cue: end.cue, fadeMs: 300 });
    } else {
      this.rule('base.destroyed.land', { at, base: side }, out);
    }
    return out;
  }

  /** The bounty coins and XP sparkles flying to your HUD for a kill (A12 Unit death). */
  private coins(ev: Extract<SimEvent, { e: 'died' }>, at: Anchor, out: ViewAction[]): void {
    const tun = this.feel.tuning;
    if (ev.killerSide !== this.mySide || ev.side === this.mySide) return;
    if (ev.bountyGold > 0) {
      const coins = feelRule(this.feel, 'death.coins').particles?.[0];
      if (coins) out.push({ a: 'fxFly', effectId: coins.effectId, from: at, to: 'gold', count: coinCount(ev.bountyGold), priority: coins.priority });
      out.push({ a: 'view', ev: { t: 'coins', count: coinCount(ev.bountyGold) } });
    }
    if (ev.bountyXp > 0) {
      const r = feelRule(this.feel, 'xp.kill');
      const xp = r.particles?.[0];
      if (xp) out.push({ a: 'fxFly', effectId: xp.effectId, from: at, to: 'xp', count: xp.count, priority: xp.priority });
      // The tick sounds when the sparkles reach the XP bar.
      if (r.sound) out.push({ a: 'sound', id: r.sound, delayMs: tun.xpTravelMs, gap: { key: r.sound, gapMs: tun.coinSoundGapMs } });
    }
  }

  /**
   * A Mint pays (queue item 42, addendum A5): for the player, a gold number over it, a coin flying to the gold
   * counter and the Mint's own payout sound (a press's chunk and the coin's clink, A7), on the coin sound's gap and
   * climbing pitch (gold in sounds alike); the enemy's payout shows only on its building (its view pops a coin), never
   * a number or a sound.
   */
  private mintPaid(side: Side, amountMilli: number, xMilli: number | undefined, out: ViewAction[]): void {
    if (side !== this.mySide || xMilli === undefined) return;
    const at: Anchor = { k: 'world', x: xMilli / MILLI_LU, y: -70 };
    const r = feelRule(this.feel, 'death.coins');
    const coins = r.particles?.[0];
    if (coins) out.push({ a: 'fxFly', effectId: coins.effectId, from: at, to: 'gold', count: 1, priority: coins.priority });
    out.push({ a: 'number', kind: 'gold', value: amountMilli / 1000, at: { k: 'world', x: xMilli / MILLI_LU, y: -108 }, important: true });
    out.push({ a: 'sound', id: MINT_FORT_SOUNDS.payout, gap: { key: 'coin', gapMs: this.feel.tuning.coinSoundGapMs }, climb: 'coin' });
  }

  /** A fort falls (A16.14.8): debris of its material, dust, trauma +0.2; a decayed one crumbles quietly. */
  private fortFell(id: number, card: string, at: Anchor, out: ViewAction[]): void {
    if (this.emptied.delete(id)) {
      // a Mint that paid its last coin: a soft settle, no debris and no shake (its view draws the shutter), its shutter's
      // latch and one last glint
      out.push({ a: 'fx', effectId: 'fx.dust_poof', at: { k: 'unit', id, part: 'feet' }, count: 1, priority: 1, spreadLu: 14 });
      out.push({ a: 'sound', id: MINT_FORT_SOUNDS.close });
      return;
    }
    const quiet = this.decayed.delete(id);
    const mat = fortMaterial(card);
    out.push({ a: 'fx', effectId: `fx.fort_debris_${mat}`, at, count: 1, priority: 3, opts: { radius: 30 } });
    out.push({ a: 'fx', effectId: 'fx.dust_poof', at: { k: 'unit', id, part: 'feet' }, count: quiet ? 1 : 2, priority: 2, spreadLu: 18 });
    // a broken Mint falls with its coins spilling (A7); every other fort with the forts' collapse
    const mintFell = this.content.forts[card]?.fortKind === 'mint';
    out.push({ a: 'sound', id: quiet ? FORT_SOUNDS.decay : mintFell ? MINT_FORT_SOUNDS.collapse : FORT_SOUNDS.collapse });
    if (!quiet) out.push({ a: 'trauma', amount: 0.2, gap: { key: 'fortFall', gapMs: 250 } });
    out.push({ a: 'intensity', amount: this.feel.tuning.intensity.death });
  }

  private one(ev: SimEvent, unit: (id: number) => UnitInfo | undefined, diedNow: Set<number>, out: ViewAction[]): void {
    const C = this.content;
    const tun = this.feel.tuning;
    switch (ev.e) {
      case 'unitSpawned': {
        const def = C.units[ev.card];
        out.push({ a: 'unitSpawn', id: ev.id, side: ev.side, card: ev.card, x: ev.x / MILLI_LU, summoned: ev.summoned, level: ev.level });
        // A fort's twin appears as a scaffold: its feel is `fortPlaced`'s (A16.14.8)
        if (def?.fort) return;
        if (ev.from !== undefined) {
          // A levy leaves its camp: the door opens with a puff and a small horn (A16.14.8)
          out.push({ a: 'unitClip', id: ev.id, clip: 'spawn' });
          out.push({ a: 'fortClip', id: ev.from, clip: 'spawn' });
          out.push({ a: 'fx', effectId: 'fx.levy_spawn', at: { k: 'unit', id: ev.from, part: 'feet' }, count: 1, priority: 1, opts: { side: ev.side } });
          // A levy wears a small team pennant, so it never reads as a trained Infantry (audit 2026-10-01)
          out.push({ a: 'fx', effectId: 'fx.levy_marker', at: { k: 'unit', id: ev.id, part: 'head' }, count: 1, priority: 1, follow: true, opts: { side: ev.side, durationMs: UNIT_LOOP_MS } });
          const warp = WARP_CAMPS.has(unit(ev.from)?.card ?? '');
          const step = warp ? FORT_SOUNDS.levyWarp : FORT_SOUNDS.levySpawn;
          const call = warp ? FORT_SOUNDS.campWarp : FORT_SOUNDS.campHorn;
          out.push({ a: 'sound', id: step, gap: { key: step, gapMs: 250 } });
          out.push({ a: 'sound', id: call, delayMs: 60, gap: { key: FORT_SOUNDS.campHorn, gapMs: 3000 } });
          return;
        }
        out.push({ a: 'unitClip', id: ev.id, clip: 'spawn' });
        this.rule('unit.spawn', { at: { k: 'unit', id: ev.id, part: 'feet' }, subs: { spawnSound: spawnSoundFor(def) } }, out);
        // "Heavy incoming" (audit 2026-10-01): the enemy fields a Heavy; at most once every 8 s
        if (ev.side !== this.mySide && def?.role === 'heavy' && !ev.summoned) out.push({ a: 'sound', id: 'alert_heavy', delayMs: 120, gap: { key: 'alert_heavy', gapMs: 8000 } });
        // A per-card effect that loops on the unit while it lives (A17.12: the Sapper's lit fuse).
        const alive = `unit.alive.${ev.card}`;
        if (this.has(alive)) this.rule(alive, { at: { k: 'unit', id: ev.id, part: 'head' }, follow: true, opts: { side: ev.side, durationMs: UNIT_LOOP_MS } }, out);
        if (ev.side === this.mySide && !ev.summoned) out.push({ a: 'view', ev: { t: 'trained', card: ev.card } });
        return;
      }
      case 'attackStarted': {
        const windupMs = ev.windupTicks * 50;
        // a second attacker (riders, sponsons, an MG) carries its index: the view never restarts the body for it (R3)
        out.push({ a: 'unitClip', id: ev.id, clip: 'attack', impactAtMs: windupMs, targetId: ev.targetId, ...(ev.attackIndex > 0 ? { attackIndex: ev.attackIndex } : {}) });
        const u = unit(ev.id);
        const atk = attackOf(u ? C.units[u.card] : undefined, ev.attackIndex);
        if (atk && !atk.projectile) {
          // Melee: the swing sound lands just before the impact frame, placed (pan, fade off view) like its hit
          const r = feelRule(this.feel, 'attack.melee');
          const id = r.sound && !this.cryMuted(ev.id, ev.tick) ? resolve(r.sound, { attackSound: atk.sfx }) : null;
          if (id) out.push({ a: 'sound', id, delayMs: Math.max(0, windupMs - 80), ...(u ? { x: u.x } : {}) });
        }
        if (u) this.sigAttack(ev, u, atk, unit, out);
        // drop 3: the riders on a carrier's deck are drawn (the overlay's drones), so one of them fires
        if (u && ev.attackIndex > 0 && DECK_ANCHORS_ART[u.card] && abilityOf(C.units[u.card], 'riders')?.attack === atk) this.sig.deckShots.add(ev.id);
        return;
      }
      case 'projectileFired': {
        // an aimed shot leaves: its sight line ends (A18.17.3)
        if (ev.from > 0) this.sig.endAim(ev.from);
        // drop 2, Spotting (A18.17.17): a shot past the gun's own range at a marked enemy shows the flare's call
        if (ev.spotted) this.sigSpotted(ev, unit, out);
        const turret = decodeTurretSource(ev.from);
        const src = ev.from > 0 ? unit(ev.from) : undefined;
        const side = turret ? turret.side : (src?.side ?? null);
        let arc = false;
        let sound: SoundId | undefined;
        let attackIndex = 0;
        let gun = false;
        if (turret) {
          const tDef = C.turrets[this.turretOn(turret.side, turret.mount) ?? ''];
          const p = tDef?.attack.projectile;
          arc = p !== undefined && 'arc' in p && p.arc === true;
        } else if (src) {
          const def = C.units[src.card];
          const atk = def ? this.attackByVisual(def, ev.visualId) : undefined;
          const p = atk?.projectile;
          arc = p !== undefined && 'arc' in p && p.arc === true;
          sound = atk?.sfx;
          gun = atk?.dmgType === 'bullet';
          // drop 3, the volley row: each star lands whole where the sim puts it
          if (atk?.volleyStepLu) this.rule('sig.star.land', { at: { k: 'world', x: ev.toX / MILLI_LU, y: 0 }, opts: { delayMs: ev.travelTicks * 50 } }, out);
          if (def && atk) attackIndex = def.attacks.indexOf(atk) >= 0 ? def.attacks.indexOf(atk) : 1;
        }
        out.push({
          a: 'projectile',
          pid: ev.pid,
          from: ev.from,
          side,
          targetId: ev.targetId,
          toX: ev.toX / MILLI_LU,
          travelMs: ev.travelTicks * 50,
          visualId: ev.visualId,
          arc,
          ...(attackIndex > 0 ? { attackIndex } : {}),
        });
        if (sound && !this.cryMuted(ev.from, ev.tick)) this.rule('projectile.fire', { at: { k: 'unit', id: ev.from, part: 'hit' }, subs: { attackSound: sound }, ...(src ? { x: src.x } : {}) }, out);
        // A5: a gunshot's muzzle flash lights the ground under the shooter for a moment
        if (src && gun) this.rule('shot.gun', { at: { k: 'unit', id: ev.from, part: 'feet' }, opts: { size: 0, dir: dirOf(src.side) } }, out);
        return;
      }
      case 'hit': {
        // drop 2, Burn (A18.17.17): a burn tick is the flames flaring, with a small running number (no blow, no flinch)
        if (ev.burn) {
          this.sigBurnTick(ev, unit, out);
          return;
        }
        const victim = unit(ev.targetId);
        const x = ev.x / MILLI_LU;
        const src = ev.sourceId > 0 ? unit(ev.sourceId) : undefined;
        const turret = decodeTurretSource(ev.sourceId);
        const fromX = src ? src.x : turret ? gateX(turret.side) : undefined;
        // the world direction of the push: away from the source, else (powers) back from the victim's facing
        const dirX: 1 | -1 = fromX !== undefined ? (x - fromX < 0 ? -1 : 1) : victim ? (dirOf(victim.side) === 1 ? -1 : 1) : 1;
        const dir = fromX !== undefined || victim ? { x: dirX, y: 0 } : undefined;
        const vDef = victim ? C.units[victim.card] : undefined;
        const aDef = src ? C.units[src.card] : undefined;
        // queue item 38 A2/A3: the hit's tier from its share of the victim's max HP (or the killing blow); a melee
        // blow lands at its contact point (the attacker's tip in the victim's drawn body, A5)
        const ct = combatTuning(this.feel);
        const maxHp = victim?.maxHp ?? (vDef ? vDef.hp * 100 : 0);
        const share = shareBp(ev.damage, maxHp);
        const killed = diedNow.has(ev.targetId);
        const tier = hitTier(ev.damage, maxHp, killed, ct.tiers);
        const melee = ev.sourceKind === 'unit' && src !== undefined && meleeHit(aDef, ev.dmgType);
        const material = vDef && !vDef.fort ? materialOf(vDef, ct.materials) : null;
        const at: Anchor = victim ? { k: 'unit', id: ev.targetId, part: 'hit' } : { k: 'world', x, y: -30 };
        const contact = victim ? { ...(src ? { from: ev.sourceId } : {}), dir: dirX } : undefined;
        // A fort answers in its own material (A16.14.8: wood, stone, metal, energy)
        const hitSound = vDef?.fort && ev.modBp < EFFECTIVE_BP ? fortHitSound(victim?.card ?? '') : hitSoundFor(ev.dmgType, ev.modBp);
        // a plain blow shows the contact spark (A5); an effective or resisted one keeps its counter spark (A11)
        const countered = ev.modBp >= EFFECTIVE_BP || ev.modBp <= RESISTED_BP;
        const spark = !countered && ct.contactSpark && !vDef?.fort ? ct.contactSpark.effectId : sparkFor(ev.dmgType, ev.modBp);
        const subs: Subs = { spark, hitSound, killSound: share >= ct.tiers.heavyBp && !vDef?.fort ? 'hit_heavy' : hitSound };
        // Signatures (A18.17.3): a small hit on a Hardened troop clinks off (the dull tink in place of the spark); a shot
        // the struck troop's own shield stopped shows as the glance at the shield (`glanced`), not a body spark
        const sigT = signatureTuning(this.feel);
        const srcAtk = ev.sourceKind === 'unit' ? attackForHit(aDef, ev.dmgType) : undefined;
        const blowByTroop = ev.sourceKind === 'unit' || ev.sourceKind === 'turret';
        const clink = victim !== undefined && blowByTroop && srcAtk?.shatter !== true && (tier === 'light' || tier === 'medium') && abilityOf(vDef, 'hardened') !== undefined;
        const glance = this.glancesNow.get(`${ev.sourceId}>${ev.targetId}`);
        const ownShield = glance !== undefined && glance.by === ev.targetId;
        const hardMatName = (vDef && sigT.hardMats[vDef.id]) || 'hide';
        const hardMat = SIG_MAT_CODE[hardMatName];
        if (clink) {
          subs.spark = 'fx.hardened_clink';
          subs.hitSound = sigT.clinkSounds[hardMatName] ?? sigT.clinkSound;
        }
        if (ownShield) {
          delete subs.spark;
          delete subs.hitSound;
          if (tier !== 'kill') delete subs.killSound;
        }
        // A trap's victim alone freezes for 60 ms (A16.14.8: the snap)
        if (this.traps.has(ev.sourceId) && victim) out.push({ a: 'unitFreeze', id: ev.targetId, ms: 60 });
        // A field's pulses (A2.9.7, every 0.5 s) hit the same units again and again: the first pulse
        // plays the hit, the later ones only roll into one running number per unit.
        const cast = ev.sourceKind === 'power' && ev.castId !== undefined && ev.castId !== null ? this.casts.get(ev.castId) : undefined;
        const field = cast !== undefined && this.content.powers[cast.power]?.effect.kind === 'field';
        if (field) {
          const k = `${ev.castId}:${ev.targetId}`;
          if (this.fieldHits.has(k)) {
            out.push({ a: 'number', kind: 'power', value: ev.damage / 100, at, important: true, key: `c${ev.castId}:${ev.targetId}`, mergeMs: FIELD_NUMBER_MERGE_MS });
            return;
          }
          if (this.fieldHits.size > 512) this.fieldHits = new Set();
          this.fieldHits.add(k);
        }
        const tierKey = this.has(`hit.${tier}`) ? `hit.${tier}` : ev.heavy ? 'hit.heavy' : 'hit.light';
        // a shot (a unit's, a turret's) or a power's hit may look different from a blow of the same tier:
        // `hit.heavy.ranged` raises no dust at the victim's feet (that dust is the feet skidding under a heavy blow)
        const ruleKey = !melee && this.has(`${tierKey}.ranged`) ? `${tierKey}.ranged` : tierKey;
        // a power's hits pan with the rest but are never faded off view (A13: power impacts keep their level)
        const byPower = ev.sourceKind === 'power' || ev.sourceKind === 'lastStand';
        // a killing blow kicks the screen for a Heavy, Epic or Legendary, or for the player's own kill (review A, S5)
        const kick = tier !== 'kill' || bigGroup(vDef) || actingSide(ev, unit) === this.mySide;
        this.rule(ruleKey, {
          at,
          victim: ev.targetId,
          ...(melee ? { attacker: ev.sourceId } : {}),
          ...(dir ? { dir } : {}),
          ...(kick ? {} : { kick: false }),
          // a blow that did not get through (clinked off armour, caught by the troop's own shield) does not flash the body
          ...(clink || ownShield ? { noFlash: true } : {}),
          opts: { dir: dirX, tier: TIER_CODE[tier], kind: sparkKind(ev.dmgType, material), size: SIZE_CODE[bodySizeOf(vDef)], ...(clink ? { mat: hardMat } : {}) },
          subs,
          spreadLu: 6,
          x,
          ...(byPower ? { noFade: true } : {}),
          ...(contact ? { contact } : {}),
        }, out);
        if (victim) {
          // the hit-stop by tier (A3): every melee blow holds attacker and victim a moment, heavy hits and kills
          // longer by their share; a ranged hit holds only the victim of a heavy hit or a kill
          const hs = hitstopFor(tier, melee, share, ct.hitstop);
          const jitter = feelRule(this.feel, ruleKey).jitterPx;
          if (hs.victim > 0) out.push({ a: 'unitFreeze', id: ev.targetId, ms: hs.victim, ...(jitter ? { jitterPx: jitter } : {}) });
          if (melee && hs.attacker > 0) out.push({ a: 'unitFreeze', id: ev.sourceId, ms: hs.attacker });
          // F1 (review 9): a blow Hardened cut flashes the hide or plates grey (in place of the white hit flash)
          if (clink) out.push({ a: 'unitFlash', id: ev.targetId, ms: sigT.hardenedFlash.ms, color: sigT.hardenedFlash.color });
          // the victim's material rings under the hit (armour clanks, wood thocks), never for lasers and blasts
          if (material && ev.dmgType !== 'laser' && ev.dmgType !== 'blast' && !clink && !ownShield) this.rule(`hit.material.${material}`, { at, x, opts: { dir: dirX, tier: TIER_CODE[tier] }, ...(contact ? { contact } : {}) }, out);
          // queue item 40: the blow's damage type keys the damage mark of a step it crosses (an effective hit draws bigger);
          // items 51/52: a pebble clinking off a Hardened hide or a shot the troop's own shield caught does not make it
          // flinch (a killing blow still falls)
          if (!(clink || ownShield) || tier === 'kill') out.push({ a: 'unitClip', id: ev.targetId, clip: 'hit', tier, dir: dirX, kind: ev.dmgType, ...(ev.modBp >= EFFECTIVE_BP ? { effective: true } : {}) });
          // A5: an arrow, a bolt, a javelin, a quill or a needle (a unit's or a turret's) sticks where it hit for a
          // moment and moves with the body (not in a falling one)
          const visual = killed || vDef?.fort ? null : src ? projectileOfHit(aDef, ev.dmgType) : turret ? this.turretShot(turret.side, turret.mount) : null;
          const kind = ownShield ? null : stuckKindOf(visual, ct.stuck);
          if (kind !== null) this.rule('hit.stuck', { at, follow: true, opts: { kind, dir: dirX }, ...(contact ? { contact } : {}) }, out);
          // A6: the first melee blows after the fronts were apart, with both lines near, are the clash (after the
          // blow's own hit-stop, which the clash's longer hold extends)
          if (melee && src && !vDef?.fort && !aDef?.fort) this.clashBlow((src.x + victim.x) / 2, out);
        }
        if (victim) this.sigBlow(ev, { victim, vDef, aDef, srcAtk, at, dir, dirX, x, contact, hardMat, sigShieldMat: shieldMatOf(vDef, sigT) }, out);
        // A power may land its own piece on each unit it touches (`power.fx.<id>.hit`: Pebble Hail's
        // pebbles drop on the 8 units it screens anywhere on the lane, X0 `lane` reach).
        if (cast !== undefined && this.has(`power.fx.${cast.power}.hit`)) {
          const caster: Side = victim?.side === 0 ? 1 : 0;
          this.rule(`power.fx.${cast.power}.hit`, { at: victim ? { k: 'unit', id: ev.targetId, part: 'feet' } : { k: 'world', x, y: 0 }, opts: { side: caster, dir: dirOf(caster) } }, out);
        }
        // Anti-heavy (×3 vs Heavy): an armour plate cracks open on top of the counter hit
        if (vDef?.role === 'heavy' && ev.modBp >= ANTI_HEAVY_CRACK_BP) out.push({ a: 'sound', id: 'hit_armor_crack', gap: { key: 'hit_armor_crack', gapMs: 90 } });
        // Brace: a Heavy runs into a braced unit, which plants its feet (no knockback, A16 Heavy counter)
        if (victim && aDef?.role === 'heavy' && vDef?.abilities.some((ab) => ab.kind === 'brace')) {
          const last = this.braced.get(ev.targetId);
          if (last === undefined || this.tick - last >= BRACE_GAP_TICKS) {
            if (this.braced.size > 256) this.braced.clear();
            this.braced.set(ev.targetId, this.tick);
            out.push({ a: 'fx', effectId: 'fx.brace_plant', at: { k: 'unit', id: ev.targetId, part: 'feet' }, count: 1, priority: 2, opts: { side: victim.side } });
            out.push({ a: 'sound', id: 'brace_clank', gap: { key: 'brace_clank', gapMs: 150 } });
          }
        }
        this.areaRing(ev, x, out);
        const power = ev.sourceKind === 'power' || ev.sourceKind === 'lastStand';
        const ownTurretKill = turret !== null && turret.side === this.mySide && diedNow.has(ev.targetId);
        const kind = power ? 'power' : ownTurretKill ? 'kill' : 'damage';
        const key = power ? `c${ev.castId ?? ev.sourceId}:${ev.targetId}` : `${ev.sourceId}:${ev.targetId}`;
        out.push({ a: 'number', kind, value: ev.damage / 100, at, important: power || ownTurretKill, key, ...(field ? { mergeMs: FIELD_NUMBER_MERGE_MS } : {}), ...(clink || ownShield ? { small: true } : {}) });
        out.push({ a: 'intensity', amount: ev.heavy ? tun.intensity.heavy : tun.intensity.hit });
        return;
      }
      case 'healed': {
        const mend = this.mendOf(ev.id, unit);
        if (!mend) this.rule('heal', { at: { k: 'unit', id: ev.id, part: 'head' }, follow: true }, out);
        else this.sigMend(ev.id, mend, unit, out);
        out.push({ a: 'number', kind: 'heal', value: ev.amount / 100, at: { k: 'unit', id: ev.id, part: 'head' }, important: false, key: `h${ev.id}` });
        this.healGesture(ev.id, unit, out);
        return;
      }
      case 'statusApplied': {
        // A War Cry's boons (A18.17.3): the allies it reached flash once
        if (this.warCriesNow.size > 0 && (ev.kind === 'damageBuff' || ev.kind === 'speedBuff' || ev.kind === 'attackSpeedBuff' || ev.kind === 'shield') && !this.flashedNow.has(ev.id)) {
          const w = unit(ev.id);
          if (w && this.warCriesNow.has(w.side)) {
            this.flashedNow.add(ev.id);
            const f = signatureTuning(this.feel).warCryFlash;
            out.push({ a: 'unitFlash', id: ev.id, ms: f.ms, color: f.color });
          }
        }
        // a stun spoils an aim (A18.17.3: the shot is lost)
        if (ev.kind === 'stun') this.sigSpoil(ev.id, unit, out);
        // drop 2, Burn (A18.17.17): the troop catches fire (its flames and pip are the overlay's, for as long as it burns)
        if (ev.kind === 'burn') {
          this.sigIgnite(ev, unit, out);
          return;
        }
        // Status effects follow their unit and last as long as the status (loops read `durationMs`).
        const at: Anchor = { k: 'unit', id: ev.id, part: 'head' };
        if (ev.kind === 'stun') {
          out.push({ a: 'unitClip', id: ev.id, clip: 'stun' });
          const u = unit(ev.id);
          const def = u ? C.units[u.card] : undefined;
          const radius = def ? C.economy.sizes[def.size] : 32;
          this.rule(ev.frozen ? 'status.frozen' : 'status.stun', { at, opts: { durationMs: ev.ms, radius }, follow: true }, out);
        } else if (ev.kind === 'shield') {
          // The lasting bubble is the art's (from `UnitPose.shieldBp`); this marks the moment it lands.
          this.rule('status.shield', { at: { k: 'unit', id: ev.id, part: 'hit' }, opts: { durationMs: Math.min(ev.ms, tun.shieldPopMs) }, follow: true }, out);
        } else if (ev.kind === 'mark' && this.pulsedNow(ev.id, unit)) {
          // drop 3's pulse: the ground under it glows for as long (the overlay's), no glyph on the troop
          this.sig.pulsed.set(ev.id, this.tick + Math.ceil(ev.ms / 50));
        } else if (ev.kind === 'mark') {
          this.rule('status.mark', { at, opts: { durationMs: ev.ms }, follow: true }, out);
        } else if (ev.kind === 'slow' || ev.kind === 'snare') {
          // A slow or snare shows on the unit for as long as it lasts, also after the trap's snap or once
          // the unit has left the zone (audit 2026-10-01). A field re-applies it every pulse: one mark at
          // a time, renewed only when the old one is about to run out.
          const end = this.tick + Math.ceil(ev.ms / 50);
          const prev = this.slowMarks.get(ev.id);
          if (prev !== undefined && prev >= end - SLOW_MARK_RENEW_TICKS) return;
          if (this.slowMarks.size > 512) this.slowMarks.clear();
          this.slowMarks.set(ev.id, end);
          const u = unit(ev.id);
          const def = u ? C.units[u.card] : undefined;
          const radius = def ? C.economy.sizes[def.size] : 32;
          out.push({
            a: 'fx',
            effectId: ev.kind === 'snare' ? 'fx.status_snare' : 'fx.status_slow',
            at: { k: 'unit', id: ev.id, part: 'feet' },
            count: 1,
            priority: 1,
            follow: true,
            opts: { durationMs: ev.ms, radius },
          });
        }
        return;
      }
      case 'knockback': {
        // A2: the view draws the sim's one-tick jump as a hop over `knockMs` (it lands where the sim put it)
        const dx = (ev.toX - ev.fromX) / MILLI_LU;
        if (Math.abs(dx) >= 0.5 && unit(ev.id)) out.push({ a: 'unitKnock', id: ev.id, dx, ms: combatTuning(this.feel).knockMs });
        const pull = this.ringPulls.get(ev.id);
        if (pull !== undefined && Math.sign(dx) === pull) this.rule('sig.ring.pull', { at: { k: 'unit', id: ev.id, part: 'hit' }, follow: true, opts: { dir: pull } }, out);
        // a knockback spoils an aim (A18.17.3: a shove spoils it)
        this.sigSpoil(ev.id, unit, out);
        // F1: a shove that pushes nobody (drop 1's) staggers its victim: a reel back on its feet, its swing cut short;
        // when the sim says the shove cancelled a windup (`spoiled`), the swing's arc breaks off with a fizzle, facing
        // the shover (sprites: it shows in Lite and with Reduce motion)
        const shoveDir = this.shovesNow.get(ev.id);
        const v = unit(ev.id);
        const spoiled = 'spoiled' in ev && ev.spoiled === true;
        if (shoveDir !== undefined && Math.abs(dx) < 0.5 && v) {
          out.push({ a: 'unitStagger', id: ev.id, dir: shoveDir, ...(spoiled ? { spoiled: true as const } : {}) });
          // the daze over its head carries the stagger in a melee pile (the reel alone is lost among the bodies), drawn
          // over the bars: on a formation's front member the stars cross its glyph
          if (this.shellsNow.has(ev.id)) this.rule('sig.stagger.splash', { at: { k: 'unit', id: ev.id, part: 'hit' }, opts: { dir: shoveDir } }, out);
          out.push({ a: 'fx', effectId: 'fx.stagger_daze', at: { k: 'unit', id: ev.id, part: 'head' }, count: 1, priority: 2, follow: true, over: true });
        }
        // the sim flags a spoiled windup on a shove that pushes as on one that staggers (F1-SIM): the broken arc wraps
        // the victim's face, under its HP bar (the hit centre is where the blow's own flash and burst are)
        if (spoiled && v) {
          const from = shoveDir ?? (dx < 0 ? -1 : 1);
          out.push({ a: 'fx', effectId: 'fx.swing_fizzle', at: { k: 'unit', id: ev.id, part: 'head' }, count: 1, priority: 2, follow: true, opts: { dir: -from } });
        }
        return;
      }
      case 'abilityUsed': {
        const at: Anchor = ev.ability === 'callStrike' || ev.ability === 'pounce' ? { k: 'world', x: ev.x / MILLI_LU, y: 0 } : { k: 'unit', id: ev.id, part: 'hit' };
        const u = unit(ev.id);
        // A8: a pounce hops (take-off, arc, landing) over the sim's straight leap; its ability clip (the attack for
        // the pouncers) holds its strike to the touch-down, the bite. A blink (the Warp Stalker) keeps its own look.
        const leap = ev.ability === 'pounce' && u ? { ...LEAP_DEFAULTS, ...(combatTuning(this.feel).leap ?? {}) } : null;
        const ab = leap && u ? C.units[u.card]?.abilities.find((a) => a.kind === 'pounce') : undefined;
        if (u && leap && ab?.kind === 'pounce' && !leap.blinkCards.includes(u.card)) {
          const ms = ticksToMs(msToTicks(ab.leapMs));
          out.push({ a: 'unitClip', id: ev.id, clip: 'ability', impactAtMs: ms });
          out.push({ a: 'unitLeap', id: ev.id, dx: ev.x / MILLI_LU - u.x, ms, kind: leap.leapCards.includes(u.card) ? 'leap' : 'pounce' });
        } else out.push({ a: 'unitClip', id: ev.id, clip: 'ability' });
        // A War Cry (A18.17.3, drop-1 criers only): a horn, a tune or a fanfare with its ring, in place of the aura's look
        if (ev.ability === 'periodicShieldAura' && u && isWarCry(C.units[u.card])) {
          this.sigWarCry(ev.id, u, out);
          return;
        }
        // A card's own look wins over the ability kind's (A17.12: the Starwarden's beacon ring, the
        // Bronze Colossus's Molten Heart stomp, the Warp Stalker's blink).
        const own = u ? `ability.${ev.ability}.${u.card}` : '';
        const def3 = u ? C.units[u.card] : undefined;
        // drop 3: a pulse and a geode are their own (neither card has the rule in an earlier drop)
        const sig3 = ev.ability === 'timeStop' && pulseOf(def3) ? 'sig.pulse.ring' : ev.ability === 'onDeathExplode' && u?.card === GEODE_CARD ? 'sig.geode.burst' : null;
        const key = sig3 ?? (own && this.has(own) ? own : `ability.${ev.ability}`);
        const opts = this.abilityOpts(u, ev.ability);
        this.rule(key, { at, ...(opts ? { opts } : {}) }, out);
        // A blink shows at both ends: where the unit leaves and where it lands.
        if (ev.ability === 'pounce' && key === own && u) this.rule(key, { at: { k: 'world', x: u.x, y: 0 }, ...(opts ? { opts } : {}) }, out);
        return;
      }
      case 'died': {
        const def = C.units[ev.card];
        const at: Anchor = { k: 'unit', id: ev.id, part: 'hit' };
        this.healGestureAt.delete(ev.id);
        this.sig.died(ev.id);
        // Focus: a run ends with its attacker or its target (a kill is the run's last bite, not a reset)
        this.focusRuns.delete(ev.id);
        for (const [a, run] of this.focusRuns) if (run.targetId === ev.id) this.focusRuns.delete(a);
        // A4: the body falls along the killing blow (its direction and its share tier) and lands by its weight
        const ct = combatTuning(this.feel);
        const v = unit(ev.id);
        const vx = v?.x ?? ev.x / MILLI_LU;
        const blow = this.lastBlow.get(ev.id);
        const kid = ev.killerId !== null && ev.killerId > 0 ? ev.killerId : (blow && blow.sourceId > 0 ? blow.sourceId : undefined);
        const kt = decodeTurretSource(ev.killerId ?? blow?.sourceId ?? 0);
        const kx = kid !== undefined ? unit(kid)?.x : kt ? gateX(kt.side) : undefined;
        const dieDir: 1 | -1 = kx !== undefined ? (vx - kx < 0 ? -1 : 1) : dirOf(ev.side) === 1 ? -1 : 1;
        const maxHp = v?.maxHp ?? (def ? def.hp * 100 : 0);
        const tier = blow ? blowTier(blow.damage, maxHp, ct.tiers) : 'medium';
        out.push(def?.fort ? { a: 'unitDie', id: ev.id } : { a: 'unitDie', id: ev.id, dir: dieDir, tier, heavy: heavyBody(def), size: bodySizeOf(def) });
        if (def?.fort) {
          this.fortFell(ev.id, ev.card, at, out);
          this.coins(ev, at, out);
          return;
        }
        const g = def?.group;
        const key = g === 'legendary' ? 'death.legendary' : g === 'heavy' || g === 'epic' ? 'death.heavy' : 'death.unit';
        const killer = ev.killerId !== null && ev.killerId > 0 ? ev.killerId : undefined;
        // the bits it leaves (A4, `fx.bits`): its age's material, along the fall, seeded from match data
        const size = bodySizeOf(def);
        const bits = {
          dir: dieDir,
          age: def ? (C.ages[def.age]?.index ?? 0) : 0,
          count: ct.bits?.[size] ?? 3,
          bitsSeed: matchSeed(ev.id, ev.tick, 38),
          side: ev.side,
          mat: bitsMat(def, ct.materials),
        };
        // the death voice by weight (A7): Legendaries and huge bodies the big one, other heavy bodies a deeper grunt
        const voice = dieVoiceOf(def);
        this.rule(key, {
          at,
          victim: ev.id,
          ...(killer !== undefined ? { attacker: killer } : {}),
          // a small unit's death kicks the screen only when it is the player's own kill (review A, S5)
          ...(key === 'death.unit' && ev.killerSide !== this.mySide ? { kick: false } : {}),
          subs: { dieSound: voice.id },
          ...(voice.pitchBp !== undefined ? { pitchBp: { $dieSound: voice.pitchBp } } : {}),
          dir: { x: dieDir, y: 0 },
          x: vx,
          opts: bits,
        }, out);
        if (def?.tags.includes('mech')) {
          this.rule('death.mech', { at, victim: ev.id }, out);
          const oneIn = Math.max(1, Math.round(tun.mechExplodeOneIn));
          if (this.rng.int(oneIn) === 0) this.rule('death.mech.explode', { at }, out);
        }
        this.coins(ev, at, out);
        out.push({ a: 'intensity', amount: tun.intensity.death });
        return;
      }
      case 'turretBuildStart':
        this.setTurretCard(ev.side, ev.mount, ev.card);
        out.push({ a: 'turret', side: ev.side, mount: ev.mount, op: 'buildStart', card: ev.card });
        this.rule('turret.build', { at: { k: 'mount', side: ev.side, mount: ev.mount } }, out);
        return;
      case 'turretBuilt':
        this.setTurretCard(ev.side, ev.mount, ev.card);
        out.push({ a: 'turret', side: ev.side, mount: ev.mount, op: 'built', card: ev.card });
        return;
      case 'turretSold':
        out.push({ a: 'turret', side: ev.side, mount: ev.mount, op: 'sell', card: ev.card });
        this.rule('turret.sell', { at: { k: 'mount', side: ev.side, mount: ev.mount } }, out);
        return;
      case 'turretReplaced':
        this.setTurretCard(ev.side, ev.mount, ev.card);
        out.push({ a: 'turret', side: ev.side, mount: ev.mount, op: 'replace', card: ev.card });
        this.rule('turret.modernise', { at: { k: 'mount', side: ev.side, mount: ev.mount } }, out);
        return;
      case 'turretFired': {
        const card = this.turretOn(ev.side, ev.mount);
        out.push({ a: 'turret', side: ev.side, mount: ev.mount, op: 'fire', card: card ?? '', targetId: ev.targetId });
        const sfx = card ? C.turrets[card]?.attack.sfx : undefined;
        this.rule('turret.fire', { at: { k: 'mount', side: ev.side, mount: ev.mount }, subs: sfx ? { attackSound: sfx } : {}, spreadLu: 4, opts: { side: ev.side, dir: dirOf(ev.side) } }, out);
        return;
      }
      case 'baseDamaged': {
        const front: Anchor = { k: 'base', side: ev.side, part: 'front' };
        if (ev.sourceId === null) {
          // Siege decay (A2.10: 0.5% per second, no attacker): crumbling debris only, no hit, shake or sound.
          this.rule('base.decay', { at: front, spreadLu: 30 }, out);
          out.push({ a: 'number', kind: 'base', value: ev.damage / 100, at: front, important: false, key: `decay${ev.side}` });
        } else {
          out.push({ a: 'base', side: ev.side, op: 'hit' });
          out.push({ a: 'view', ev: { t: 'baseHit', side: ev.side } });
          const dir = { x: ev.side === 0 ? -1 : 1, y: 0 };
          this.rule('base.hit', { at: front, base: ev.side, dir, gapKey: String(ev.side), spreadLu: 18 }, out);
          out.push({ a: 'number', kind: 'base', value: ev.damage / 100, at: front, important: true, key: `base${ev.side}` });
        }
        const stage = crumbleStage(ev.hp, ev.maxHp);
        if (stage > this.crumble[ev.side]) {
          this.crumble[ev.side] = stage;
          this.rule('base.crumble', { at: { k: 'base', side: ev.side, part: 'center' }, spreadLu: 40 }, out);
        } else if (stage < this.crumble[ev.side]) {
          this.crumble[ev.side] = stage;
        }
        out.push({ a: 'intensity', amount: tun.intensity.baseHit });
        return;
      }
      case 'goldEarned': {
        if (ev.reason === 'mint') {
          this.mintPaid(ev.side, ev.amount, ev.x, out);
          return;
        }
        if (ev.reason !== 'bounty' || ev.side !== this.mySide) return;
        const x = ev.x !== undefined ? ev.x / MILLI_LU : gateX(other(ev.side));
        out.push({ a: 'number', kind: 'gold', value: ev.amount / 1000, at: { k: 'world', x, y: -70 }, important: true });
        const r = feelRule(this.feel, 'death.coins');
        if (r.sound) out.push({ a: 'sound', id: r.sound, gap: { key: 'coin', gapMs: tun.coinSoundGapMs }, climb: 'coin' });
        return;
      }
      case 'xpEarned':
      case 'queueChanged':
      case 'queueConverted':
        return;
      case 'mountBought':
        out.push({ a: 'baseMount', side: ev.side, mount: ev.mount });
        this.rule('mount.buy', { at: { k: 'mount', side: ev.side, mount: ev.mount } }, out);
        return;
      case 'treasuryUp':
        // The base's economy prop grows with each Economy research pick (A18.5.4 replaced the Treasury).
        out.push({ a: 'baseTreasury', side: ev.side, level: ev.level });
        this.rule('treasury.up', { at: { k: 'base', side: ev.side, part: 'center' } }, out);
        return;
      case 'researchDone': {
        // "+1.5/s": an Economy income pick pops the income it adds over your own base (A18.5.4).
        const pick = this.content.research.picks.find((p) => p.id === ev.pick);
        let milli = 0;
        for (const fx of pick?.effects ?? []) if (fx.kind === 'income') milli += fx.milliGoldPerSec;
        if (ev.side === this.mySide && milli > 0) out.push({ a: 'number', kind: 'income', value: milli / 1000, at: { k: 'base', side: ev.side, part: 'center' }, important: true });
        // A18.5.1: completion sends a shimmer along the units of the pick's class. Visual only: those
        // units keep their stats; the pick applies to units trained from now on (A18.2 rule 2).
        if (pick?.track === 'troops' && pick.group) {
          const cls = this.content.research.classOfRole;
          const roles = (Object.keys(cls) as (keyof typeof cls)[]).filter((r) => cls[r] === pick.group);
          out.push({ a: 'fxUnits', effectId: 'fx.decree_glow', side: ev.side, priority: 2, roles });
        } else {
          // Defences, Economy and Command show at the base (audit 2026-10-01: they finished with no visual)
          out.push({ a: 'fx', effectId: 'fx.research_done', at: { k: 'base', side: ev.side, part: 'top' }, count: 1, priority: 2, opts: { side: ev.side } });
        }
        // A finished research is heard: your own clearly, the enemy's (public, A18.5.1) quietly
        out.push({ a: 'sound', id: 'research_done', ...(ev.side === this.mySide ? {} : { volumeDb: -10 }), gap: { key: `research_done:${ev.side}`, gapMs: 600 } });
        return;
      }
      // The War Council HUD (A18.5.7) reads research from the observation; no view action yet.
      case 'researchStarted':
      case 'researchCancelled':
        return;
      case 'ascendStart': {
        const own = ev.side === this.mySide;
        if (own) {
          // A12 evolve moment: a short freeze, then the camera pushes in on your base for the rebuild.
          const ms = this.content.economy.ascendMs;
          out.push({ a: 'freeze', ms: EVOLVE_FREEZE_MS, exempt: false });
          // held through the beat and the assembly of the new base (baseMorph, ~1.1 s after ageUp)
          out.push({ a: 'camera', at: { k: 'base', side: ev.side, part: 'center' }, zoom: 1.3, inMs: 450, holdMs: Math.max(600, ms + EVOLVE_PUSH_AFTER_MS), outMs: 800 });
        }
        out.push({ a: 'baseAscend', side: ev.side, ms: this.content.economy.ascendMs });
        out.push({ a: 'fx', effectId: 'fx.evolve_pillar', at: { k: 'base', side: ev.side, part: 'center' }, count: 1, priority: 4, opts: { phase: 0, ms: this.content.economy.ascendMs, small: own ? 0 : 1 } });
        const key = own ? 'evolve.start.own' : 'evolve.start.enemy';
        this.rule(key, { at: { k: 'base', side: ev.side, part: 'center' } }, out);
        // The music ducks under the riser for the whole Ascension and comes back on the fanfare
        // (docs/requests/quality-audio-evolve.md): a rule with `duckDb` and no `duckMs` lasts `ascendMs`.
        const r = feelRule(this.feel, key);
        if (r.duckDb !== undefined && r.duckMs === undefined) out.push({ a: 'duck', db: r.duckDb, ms: this.content.economy.ascendMs });
        out.push({ a: 'view', ev: { t: 'ascending', side: ev.side, age: ev.age } });
        return;
      }
      case 'ageUp': {
        const own = ev.side === this.mySide;
        const at: Anchor = { k: 'base', side: ev.side, part: 'center' };
        this.evolves[ev.side] += 1;
        if (own) {
          this.rule('evolve.own', { at, subs: { fanfare: `evolve_fanfare_${ev.age}` }, opts: { phase: 1, age: this.content.ages[ev.age]?.index ?? 0 } }, out);
          out.push({ a: 'cheer', side: ev.side });
          const cue = this.content.ages[ev.age]?.musicCue;
          // A fast switch exactly on the fanfare: the two keys overlap for only 150 ms (quality-audio-evolve).
          if (cue) out.push({ a: 'musicCue', cue, fadeMs: EVOLVE_CUE_FADE_MS });
          out.push({ a: 'musicTranspose', semitones: transposeAfter(this.evolves[ev.side]) });
          out.push({ a: 'intensity', amount: tun.intensity.evolve });
        } else {
          this.rule('evolve.enemy', { at, opts: { phase: 1, small: 1, age: this.content.ages[ev.age]?.index ?? 0 } }, out);
        }
        out.push({ a: 'baseMorph', side: ev.side, age: ev.age, ms: 1800 });
        out.push({ a: 'backdropWipe', side: ev.side, age: ev.age, ms: BACKDROP_WIPE_MS });
        out.push({ a: 'view', ev: { t: 'evolved', side: ev.side, age: ev.age } });
        return;
      }
      case 'powerReady':
        // A2.9.10 (MR-69 per slot): a reloaded power may still be short of gold, so the ready chime is
        // the HUD's: it plays when a slot first becomes castable (reloaded and affordable).
        return;
      case 'powerTelegraph': {
        // `zone` is milli-lu like every sim position (B3; WP2 emits `zone: 500_000` for 500 lu).
        const x = ev.x / MILLI_LU;
        const zone = ev.zone / MILLI_LU;
        this.casts.set(ev.castId, { x, zone, targetId: ev.targetId, power: ev.power });
        if (this.casts.size > 16) this.casts.delete(this.casts.keys().next().value as number);
        out.push({
          a: 'telegraph',
          side: ev.side,
          castId: ev.castId,
          power: ev.power,
          x,
          zone,
          ms: ev.telegraphMs > 0 ? ev.telegraphMs : tun.telegraphMs,
          // A strike's lock ring follows its target through the telegraph (A2.9.10).
          ...(ev.targetId >= 0 ? { targetId: ev.targetId } : {}),
        });
        const tdef = this.content.powers[ev.power];
        // One sound per event (A2.9.10): a power whose telegraph has its own sound (a strike's lock)
        // plays that instead of the shared warning.
        const teleKey = tdef ? [`power.tele.${tdef.id}`, `power.tele.${tdef.effect.kind}`].find((k) => this.has(k)) : undefined;
        if (!(teleKey && feelRule(this.feel, teleKey).sound)) this.rule('power.telegraph', { at: { k: 'world', x, y: 0 } }, out);
        if (tdef) this.powerTelegraphFx(ev, tdef, x, zone, out);
        return;
      }
      case 'powerImpact': {
        const x = ev.x / MILLI_LU;
        const def = this.content.powers[ev.power];
        if (ev.index === 0) {
          // Feel scaled by family (A2.9.10): a Home bombard lands harder than a strike or a buff.
          const family = def ? `power.impact.${def.family}` : '';
          this.rule(this.has(family) ? family : 'power.impact', { at: { k: 'world', x, y: 0 }, subs: { powerSound: def?.sfx ?? 'power_telegraph' } }, out);
          out.push({ a: 'intensity', amount: tun.intensity.power });
        } else if (def?.effect.kind !== 'sweep' && def?.effect.kind !== 'field') {
          // Later barrage impacts and aurochs add a little shake; the Lance's per-tick sweep and a
          // field's pulses do not.
          this.rule('power.impact.more', { at: { k: 'world', x, y: 0 } }, out);
        }
        if (def) this.powerPreset(ev, def, x, unit, out);
        return;
      }
      case 'turretSilenced':
        // Suppress (A2.9.7): a jam mark over the mount while it is silenced (the polished
        // `fx.turret_jammed` effect is the visuals package's P3 work).
        out.push({ a: 'jam', side: ev.side, mount: ev.mount, ms: Math.max(0, (ev.untilTick - ev.tick) * 50) });
        {
          // The silencing power's own jam (sappers' rubble, an EMP's arcs), else the shared one.
          const by = this.suppressBy[ev.side === 0 ? 1 : 0];
          const key = by && this.has(`power.jammed.${by}`) ? `power.jammed.${by}` : 'power.jammed';
          this.rule(key, { at: { k: 'mount', side: ev.side, mount: ev.mount }, opts: { side: ev.side, durationMs: Math.max(0, (ev.untilTick - ev.tick) * 50) } }, out);
        }
        return;
      // Forts (A16.14.8): the placing thud, the build pop, the collapse, the trap snap and the jam
      case 'fortPlaced': {
        const x = ev.x / MILLI_LU;
        const trap = C.forts[ev.card]?.fortKind === 'trap';
        if (trap) this.traps.set(ev.id, { card: ev.card, side: ev.side });
        out.push({ a: 'sound', id: FORT_SOUNDS.place });
        out.push({ a: 'fx', effectId: 'fx.fort_scaffold_dust', at: { k: 'world', x, y: 0 }, count: 1, priority: 2, opts: { side: ev.side, radius: trap ? 26 : 30 } });
        if (!trap) {
          out.push({ a: 'unitFreeze', id: ev.id, ms: 40 });
          out.push({ a: 'sound', id: fortBuildSound(ev.card), delayMs: 320 });
        }
        return;
      }
      case 'fortBuilt': {
        out.push({ a: 'fortClip', id: ev.id, clip: 'build' });
        out.push({ a: 'fx', effectId: 'fx.fort_build_pop', at: { k: 'unit', id: ev.id, part: 'feet' }, count: 1, priority: 2, opts: { radius: 30 } });
        out.push({ a: 'sound', id: FORT_SOUNDS.complete });
        return;
      }
      case 'fortDecayed':
        this.decayed.add(ev.id);
        if (this.decayed.size > 256) this.decayed.clear();
        return;
      case 'fortEmptied':
        // A Mint closes quietly (queue item 42): the shutter comes down, no debris, never a collapse.
        this.emptied.add(ev.id);
        if (this.emptied.size > 256) this.emptied.clear();
        out.push({ a: 'fortClip', id: ev.id, clip: 'close' });
        return;
      case 'trapArmed':
        out.push({ a: 'trapClip', id: ev.id, clip: 'armed' });
        out.push({ a: 'sound', id: FORT_SOUNDS.trapArm, gap: { key: FORT_SOUNDS.trapArm, gapMs: 400 } });
        return;
      case 'trapTriggered': {
        const t = this.traps.get(ev.id);
        const tr = t ? C.forts[t.card]?.trap : undefined;
        const x = ev.x / MILLI_LU;
        out.push({ a: 'trapClip', id: ev.id, clip: 'trigger' });
        const energy = t !== undefined && fortMaterial(t.card) === 'energy';
        if (tr && tr.radius > 0) {
          // Void Mine and Grav Mire implode in light, not powder (audit 2026-10-01)
          if (energy) {
            out.push({ a: 'fx', effectId: 'fx.emp_ring', at: { k: 'world', x, y: -6 }, count: 1, priority: 3, opts: { radius: tr.radius } });
            out.push({ a: 'fx', effectId: 'fx.fort_debris_energy', at: { k: 'world', x, y: -6 }, count: 1, priority: 2, opts: { radius: Math.min(40, tr.radius) } });
          } else out.push({ a: 'fx', effectId: 'fx.blast', at: { k: 'world', x, y: -6 }, count: 1, priority: 3, opts: { radius: tr.radius } });
          out.push({ a: 'sound', id: energy ? FORT_SOUNDS.trapBlastEnergy : FORT_SOUNDS.trapBlast });
          out.push({ a: 'trauma', amount: 0.14, gap: { key: 'trap', gapMs: 300 } });
        } else {
          out.push({ a: 'fx', effectId: energy ? 'fx.gravity_swirl' : 'fx.trap_snap', at: { k: 'world', x, y: -2 }, count: 1, priority: 3, ...(energy ? { opts: { radius: 26, durationMs: 900 } } : {}) });
          out.push({ a: 'sound', id: energy ? FORT_SOUNDS.trapBlastEnergy : FORT_SOUNDS.trapSnap });
        }
        return;
      }
      case 'trapExpired':
        out.push({ a: 'trapClip', id: ev.id, clip: 'spent' });
        this.traps.delete(ev.id);
        return;
      case 'towerSilenced': {
        const ms = Math.max(0, (ev.untilTick - ev.tick) * 50);
        const by = this.suppressBy[ev.side === 0 ? 1 : 0];
        const key = by && this.has(`power.jammed.${by}`) ? `power.jammed.${by}` : 'power.jammed';
        if (unit(ev.id)) this.rule(key, { at: { k: 'unit', id: ev.id, part: 'head' }, opts: { side: ev.side, durationMs: ms }, follow: true }, out);
        return;
      }
      case 'stanceChanged': {
        // Each stance has its own troop cue: a war drum and brass for Charge, locked shields for Hold, a
        // bugle for Fall back, and the side's front units show it (audit 2026-10-01). The enemy's change
        // is public: seen on their troops and heard quietly.
        const key = this.has(`stance.${ev.stance}`) ? `stance.${ev.stance}` : 'stance';
        if (ev.side === this.mySide) {
          this.rule(key, { at: { k: 'base', side: ev.side, part: 'top' }, side: ev.side, maxUnits: 8, opts: { side: ev.side, dir: dirOf(ev.side) } }, out);
        } else {
          out.push({ a: 'fxUnits', effectId: `fx.stance_${ev.stance}`, side: ev.side, priority: 1, max: 6, opts: { side: ev.side, dir: dirOf(ev.side) } });
          out.push({ a: 'sound', id: `stance_${ev.stance}`, volumeDb: -9, gap: { key: 'stance.enemy', gapMs: 1500 } });
        }
        return;
      }
      case 'lastStandArmed':
        out.push({ a: 'baseGlow', side: ev.side, on: true });
        this.rule('lastStand.armed', { at: { k: 'base', side: ev.side, part: 'top' } }, out);
        out.push({ a: 'view', ev: { t: 'lastStandArmed', side: ev.side } });
        return;
      case 'lastStandCharge':
        out.push({ a: 'baseGlow', side: ev.side, on: true });
        this.rule('lastStand.charge', { at: { k: 'base', side: ev.side, part: 'top' } }, out);
        return;
      case 'lastStandFire':
        out.push({ a: 'baseGlow', side: ev.side, on: false });
        this.rule('lastStand.fire', {
          at: { k: 'world', x: gateX(ev.side), y: -20 },
          opts: { side: ev.side, radius: this.content.economy.lastStand.radius },
        }, out);
        return;
      case 'phaseChanged':
        out.push({ a: 'phase', phase: ev.phase });
        this.rule(`phase.${ev.phase}`, { at: { k: 'world', x: LANE_LU / 2, y: -80 } }, out);
        if (ev.phase === 'overdrive') out.push({ a: 'musicLayer', layer: 'overdrive', v: 1 });
        if (ev.phase === 'siege') out.push({ a: 'musicLayer', layer: 'siege', v: 1 });
        return;
      case 'escalated':
        // Last Base Standing (A2.10.1, MR-125): each step hits like the Siege horn and lifts the music's
        // intensity layer; the HUD shows the step banner. Step 1 (Siege I) lands on the same tick as
        // `phaseChanged` siege, which already plays the horn, so it is not played twice.
        // Each later step sounds the war horn a step higher, so the escalation climbs (audit 2026-10-01).
        if (ev.step > 1) {
          out.push({ a: 'trauma', amount: Math.min(0.3, 0.12 + 0.03 * ev.step) });
          out.push({ a: 'sound', id: 'escalate_horn', pitchBp: escalationPitchBp(ev.step), priority: 3 });
          out.push({ a: 'duck', db: -6, ms: 1400 });
        }
        out.push({ a: 'musicLayer', layer: 'intensity', v: Math.min(1, 0.4 + ev.step * 0.12) });
        return;
      case 'crumbled':
        // MR-126: stones fall from the crumbling base's top on every rope beat (the damage itself arrives as
        // a sourceless `baseDamaged`, which already drops the decay debris at its front).
        this.rule('base.decay', { at: { k: 'base', side: ev.side, part: 'top' }, spreadLu: 40 }, out);
        // its beat: a low stone groan from the crumbling side (louder when it is yours)
        out.push({ a: 'sound', id: 'crumble_pulse', ...(ev.side === this.mySide ? {} : { volumeDb: -4 }), gap: { key: `crumble_pulse:${ev.side}`, gapMs: 2400 } });
        return;
      case 'emote':
        out.push({ a: 'view', ev: { t: 'emote', side: ev.side, emote: ev.emote } });
        this.rule('emote', { at: { k: 'base', side: ev.side, part: 'top' } }, out);
        return;
      case 'commandRejected':
        if (ev.side !== this.mySide) return;
        this.rule('deny', { at: { k: 'base', side: ev.side, part: 'top' } }, out);
        out.push({ a: 'view', ev: ev.slot ? { t: 'denied', command: ev.t, reason: ev.reason, slot: ev.slot } : { t: 'denied', command: ev.t, reason: ev.reason } });
        return;
      case 'matchEnded': {
        const r = ev.result;
        const destroyed = r.reason === 'baseDestroyed' || r.reason === 'bothDestroyed';
        const cue = r.winner === null ? null : r.winner === this.mySide ? 'stinger.victory' : 'stinger.defeat';
        if (destroyed) {
          const losers: Side[] = r.reason === 'bothDestroyed' || r.winner === null ? [0, 1] : [other(r.winner)];
          // A12 "a base falls": the camera pushes in on the falling base and stays there.
          const focus = losers.length === 1 ? losers[0] : null;
          if (focus !== null && focus !== undefined) out.push({ a: 'camera', at: { k: 'base', side: focus, part: 'center' }, zoom: tun.baseCollapse.pushZoom, inMs: 700, holdMs: 0, outMs: 0 });
          for (const s of losers) {
            // the base starts its build-up (it trembles, cracks, sheds dust); the view times the
            // break, the landing and their feel from the art's beats (`collapseBeat`)
            out.push({ a: 'base', side: s, op: 'collapse' });
            this.rule('base.destroyed', { at: { k: 'base', side: s, part: 'center' }, spreadLu: BASE_DEPTH_LU / 2, opts: { side: s } }, out);
          }
          // the cheer and the stinger wait for the break, so the crash reads first
          this.pendingEnd = { winner: r.winner, cue };
        } else {
          if (r.winner !== null) out.push({ a: 'cheer', side: r.winner });
          if (cue) out.push({ a: 'musicCue', cue, fadeMs: 300 });
        }
        out.push({ a: 'view', ev: { t: 'matchEnded', outcome: r } });
        return;
      }
      // Signatures and formations (DESIGN A18.17, drop 1): only drop-1 content emits these (the release switch, A18.17.13)
      case 'charged': {
        // a Momentum troop's run-up filled: it charges (the trail, the pip and the pose are the view's, from the state)
        this.sig.charged(ev.id, ev.on, ev.tick);
        const u = unit(ev.id);
        if (ev.on && u) {
          // the age's own run-up where the feel config has one (F1-AUDIO: a beast in Stone, wheels in Bronze), else hooves
          const age = C.units[u.card]?.age;
          const key = age !== undefined && this.has(`sig.charge.start.${age}`) ? `sig.charge.start.${age}` : 'sig.charge.start';
          this.rule(key, { at: { k: 'unit', id: ev.id, part: 'feet' }, opts: { dir: dirOf(u.side), size: SIZE_CODE[bodySizeOf(C.units[u.card])] }, x: u.x, gapKey: String(ev.id) }, out);
        }
        return;
      }
      case 'formed': {
        // a formation that only changed its membership keeps its band and glyph and does not lock again
        if (!this.sig.formed(ev.side, ev.kind, ev.ids, ev.tick).fresh) return;
        // the lock (A18.17.5): a clack and a little dust at the front member; the shell's lock plays from `testudo`.
        // A locking stance's pose opens with a dip, so the dust and the clack land on its slam (REV-MOTION, d3-art nit 1)
        const front = ev.ids[0];
        const u = front !== undefined ? unit(front) : undefined;
        const key = `sig.formed.${ev.kind}`;
        const delayMs = SLAM_FORMATIONS.has(ev.kind) ? signatureTuning(this.feel).formedSlamMs : 0;
        if (u && front !== undefined && this.has(key)) this.rule(key, { at: { k: 'unit', id: front, part: 'feet' }, opts: { dir: dirOf(ev.side), size: 0, side: ev.side, radius: 50 }, x: u.x, gapKey: String(ev.side), ...(delayMs > 0 ? { delayMs } : {}) }, out);
        return;
      }
      case 'unformed':
        this.sig.unformed(ev.side, ev.kind, ev.ids, ev.tick);
        return;
      case 'glanced':
        this.sigGlance(ev, unit, out);
        return;
      case 'raidPast': {
        // the duck-and-weave past the shooter is the view's (200 ms, from the state); the trail and the dash cue here
        const u = unit(ev.id);
        if (!u) return;
        this.sig.raidPast(ev.id, ev.pastId, ev.tick);
        // the age's own pass where the feel config has one (AUDIO-2: a motorbike in Industrial), else running feet
        const raidAge = C.units[u.card]?.age;
        const raidKey = raidAge !== undefined && this.has(`sig.raid.past.${raidAge}`) ? `sig.raid.past.${raidAge}` : 'sig.raid.past';
        this.rule(raidKey, { at: { k: 'unit', id: ev.id, part: 'feet' }, follow: true, opts: { dir: dirOf(u.side), durationMs: signatureTuning(this.feel).weave.ms + 120 }, x: u.x }, out);
        return;
      }
      case 'plundered':
        this.sigPlunder(ev, unit, out);
        return;
      case 'testudo':
        this.sigShell(ev, unit, out);
        return;
      // Signatures drop 2 (A18.17.17, docs/signatures/PLAN-2.md 6.4): only drop-2 content emits these
      case 'backstep':
        this.sigBackstep(ev, unit, out);
        return;
      case 'tunnel':
        this.sigTunnel(ev, unit, out);
        return;
      case 'trampled':
        this.sigTrampled(ev, unit, out);
        return;
      case 'rampage': {
        this.sig.rampaged(ev.id, ev.stacks, ev.tick);
        const u = unit(ev.id);
        if (u) this.rule('sig.rampage', { at: { k: 'unit', id: ev.id, part: 'feet' }, opts: { stacks: ev.stacks, heightLu: bodyHeightOf(C.units[u.card]), dir: dirOf(u.side) }, x: u.x, gapKey: String(ev.id) }, out);
        return;
      }
      // Signatures drop 3 (A18.17.18, docs/signatures/PLAN-3.md 6.6, track VIEW-3): only drop-3 content emits these
      case 'fuse':
        this.sigFuse(ev, unit, out);
        return;
      case 'dive':
        this.sigDive(ev, unit, out);
        return;
      case 'hardlight':
        this.sigHardlight(ev, unit, out);
        return;
      case 'primed':
        // the glint is the overlay's, from the state; primed is silent (A18.17.18: fatigue)
        this.sig.setPrimed(ev.id, ev.on);
        return;
      // The Samurai Age's First Cut (item15-samurai-age.md 4.2): no-op cases until its view track gives them tells.
      case 'drawCaught':
      case 'drawSheathe':
      case 'drawReady':
        return;
      // Lead a troop (queue item 28 prototype): the battle view draws the plume, the ring and the strike itself.
      case 'leadStarted':
      case 'leadEnded':
      case 'leadMoved':
      case 'strikeArmed':
      case 'struck':
      case 'turretRanked':
      case 'revived':
        // Queue item 12 prototype: drawn by the Council marks (`src/render/councilMarks.ts`, phase 3) from state, no event cue yet.
        return;
      default: {
        const never: never = ev;
        void never;
      }
    }
  }

  // ------------------------------------------------------------------------------------------
  // Signatures and formations (DESIGN A18.17, items 51/52, drop 1). Every tell below acts only on a drop-1 event or a
  // drop-1 content field (the release switch, A18.17.13): live content maps exactly as before.
  // ------------------------------------------------------------------------------------------

  /** Reads the batch ahead: its glances, the sides whose War Cry sounds, the legionaries closing (front first). */
  private scanSignatures(events: readonly SimEvent[], unit: (id: number) => UnitInfo | undefined): void {
    this.glancesNow.clear();
    this.warCriesNow.clear();
    this.flashedNow.clear();
    this.lockRank.clear();
    this.sig.shoved.clear();
    this.shovesNow.clear();
    this.shellsNow.clear();
    if (this.drop3Tells) this.scanDrop3(events, unit);
    for (const [id, until] of this.cryMuteUntil) if (until < this.tick) this.cryMuteUntil.delete(id);
    let closing: { id: number; side: Side; x: number }[] | null = null;
    for (const ev of events) {
      if (ev.e === 'glanced') this.glancesNow.set(`${ev.sourceId}>${ev.id}`, ev);
      else if (ev.e === 'abilityUsed' && ev.ability === 'periodicShieldAura') {
        const u = unit(ev.id);
        if (u && isWarCry(this.content.units[u.card])) {
          this.warCriesNow.add(u.side);
          this.cryMuteUntil.set(ev.id, ev.tick + Math.ceil(signatureTuning(this.feel).warCryMuteMs / 50));
        }
      } else if (ev.e === 'testudo' && ev.phase === 'closing') {
        const u = unit(ev.id);
        if (u) (closing ??= []).push({ id: ev.id, side: u.side, x: u.x });
      }
    }
    if (!closing) return;
    for (const side of [0, 1] as const) {
      const list = closing.filter((c) => c.side === side).sort((a, b) => (side === 0 ? b.x - a.x : a.x - b.x));
      list.forEach((c, i) => this.lockRank.set(c.id, i));
    }
  }

  /** An attack starts (A18.17.3): a charge swing or a shove swing waits for its hit; an aimed shot shows its aim. */
  private sigAttack(ev: Extract<SimEvent, { e: 'attackStarted' }>, u: UnitInfo, atk: AttackDef | undefined, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    if (ev.charge || ev.shove || ev.strike) {
      // a lead's strike (queue item 28 prototype) plays as a shove swing: the heaviest attack variant, and a stagger
      this.sig.swing(ev.id, {
        targetId: ev.targetId,
        impactTick: ev.tick + ev.windupTicks,
        charge: ev.charge === true,
        shove: ev.shove === true || ev.strike === true,
        ...(ev.strike ? { strike: true } : {}),
        knockback: ev.strike && !ev.shove ? 0 : (atk?.shove?.knockback ?? 0),
      });
    }
    // drop 2, Focus (A18.17.17): from the second consecutive hit on one target the bite glows hotter step by step, and
    // the drill's whine climbs (a first hit, step 1, is a plain swing)
    if (ev.focus !== undefined) {
      const run = this.focusRuns.get(ev.id);
      // a new run (step 1, or another target) after a run of two or more: the old one broke without a last bite
      if (run && run.step >= 2 && (ev.focus < 2 || ev.targetId !== run.targetId)) this.sigFocusReset(ev.id, run.targetId, run.step, unit, out);
      if (ev.targetId > 0) this.focusRuns.set(ev.id, { targetId: ev.targetId, step: ev.focus });
      else this.focusRuns.delete(ev.id);
    }
    if (ev.focus !== undefined && ev.focus >= 2 && ev.targetId > 0 && unit(ev.targetId)) {
      const step = Math.min(FOCUS_MAX_STEP, ev.focus);
      const r = feelRule(this.feel, 'sig.focus');
      this.rule('sig.focus', {
        at: { k: 'unit', id: ev.targetId, part: 'hit' },
        // DROP2-TELLS: on the Driller's own drill (its weapon tip), not where the target's body is: against a low or a
        // tall target the bit sat at the ground line or in the air beside the drill (drop-2 review round 1, finding 4)
        contact: { from: ev.id, tip: true },
        follow: true,
        opts: { step, dir: dirOf(u.side), durationMs: Math.max(150, ev.windupTicks * 50) },
        x: u.x,
        gapKey: String(ev.id),
        ...(r.sound ? { pitchBp: { [r.sound]: focusPitchBp(step) } } : {}),
      }, out);
    }
    if (ev.attackIndex !== 0) return;
    if (!atk?.aim || ev.windupTicks <= 0) {
      this.sig.endAim(ev.id);
      return;
    }
    this.sig.aim(ev.id, { targetId: ev.targetId, tick: ev.tick, impactTick: ev.tick + ev.windupTicks });
    // the aim tone (the reticle and the sight line are the view's, from the state: a spoiled aim breaks them at once)
    // the age's own draw where the feel config has one (AUDIO-2: a musket cocked from Gunpowder on), else a bow spanned
    const aimAge = this.content.units[u.card]?.age;
    const aimKey = aimAge !== undefined && this.has(`sig.aim.${aimAge}`) ? `sig.aim.${aimAge}` : 'sig.aim';
    this.rule(aimKey, { at: { k: 'unit', id: ev.id, part: 'hit' }, x: u.x, gapKey: String(ev.id) }, out);
  }

  /** Drop 3, before the batch maps: its pulses, the troops a Ring Pull catches, the sprouts it opens. */
  private scanDrop3(events: readonly SimEvent[], unit: (id: number) => UnitInfo | undefined): void {
    this.pulsesNow.length = 0;
    this.ringPulls.clear();
    for (const [id, t] of this.sprouts) if (this.tick - t >= SPROUT_UP_TICKS) this.sprouts.delete(id);
    for (const ev of events) {
      if (ev.e === 'abilityUsed' && ev.ability === 'timeStop') {
        const u = unit(ev.id);
        const ab = pulseOf(u ? this.content.units[u.card] : undefined);
        if (u && ab) this.pulsesNow.push({ side: u.side, x: u.x, reach: ab.radius });
      } else if (ev.e === 'hit' && ev.sourceKind === 'unit' && RING_PULL_CARDS.has(ev.sourceCard)) {
        const fh = abilityOf(this.content.units[ev.sourceCard], 'firstHitBonus');
        const by = unit(ev.sourceId);
        if (by && (fh?.knockback ?? 0) < 0) this.ringPulls.set(ev.targetId, dirOf(by.side) === 1 ? -1 : 1);
      } else if (ev.e === 'healed' && this.mendDue(ev.id) && this.mendOf(ev.id, unit) === 'mend') this.sprouts.set(ev.id, this.tick);
    }
  }

  /** Did a pulse of this batch reach this troop? */
  private pulsedNow(id: number, unit: (id: number) => UnitInfo | undefined): boolean {
    const u = this.pulsesNow.length > 0 ? unit(id) : undefined;
    return !!u && this.pulsesNow.some((p) => p.side !== u.side && Math.abs(p.x - u.x) <= p.reach + 60);
  }

  /** Whether the healed body may show its healer's tool again (once a second). */
  private mendDue(id: number): boolean {
    const last = this.mendShownAt.get(id);
    return last === undefined || this.tick - last >= MEND_SHOW_TICKS;
  }

  /** A blow lands (A18.17.3): the charge hit, the shove's dust and slide, a Shatter's shards. */
  private sigBlow(
    ev: Extract<SimEvent, { e: 'hit' }>,
    h: { victim: UnitInfo; vDef: UnitDef | undefined; aDef: UnitDef | undefined; srcAtk: AttackDef | undefined; at: Anchor; dir: { x: number; y: number } | undefined; dirX: 1 | -1; x: number; contact: { from?: number; dir?: 1 | -1 } | undefined; hardMat: number; sigShieldMat: number },
    out: ViewAction[],
  ): void {
    const swing = ev.sourceKind === 'unit' ? this.sig.takeSwing(ev.sourceId, ev.targetId, ev.tick) : null;
    if (swing?.charge) {
      // the charge hit: a heavy impact with a short hit-stop on both, thrown dust and pebbles, a kick along the blow
      this.rule('sig.charge.hit', { at: h.at, victim: ev.targetId, attacker: ev.sourceId, ...(h.dir ? { dir: h.dir } : {}), opts: { dir: h.dirX, size: SIZE_CODE[bodySizeOf(h.aDef)] }, x: h.x, ...(h.contact ? { contact: h.contact } : {}) }, out);
    }
    if (swing?.strike && !swing.charge) {
      // Lead a troop (6.11): the strike lands as a heavy blow, a short hold on both and a kick along it
      this.rule('lead.strike.hit', { at: h.at, victim: ev.targetId, attacker: ev.sourceId, ...(h.dir ? { dir: h.dir } : {}), opts: { dir: h.dirX, size: SIZE_CODE[bodySizeOf(h.aDef)] }, x: h.x, ...(h.contact ? { contact: h.contact } : {}) }, out);
    }
    if (swing?.shove) {
      // the shove: dust at the target's feet along the push, its knockback drawn as a slide (the view); one that pushes
      // nobody staggers its victim (its zero-length `knockback`, after the damage)
      this.sig.shoved.add(ev.targetId);
      this.shovesNow.set(ev.targetId, h.dirX);
      if (h.srcAtk?.shove && (h.srcAtk.splashRadius ?? 0) > 0) this.shellsNow.add(ev.targetId);
      this.rule('sig.shove.hit', { at: { k: 'unit', id: ev.targetId, part: 'feet' }, opts: { dir: h.dirX, size: SIZE_CODE[bodySizeOf(h.vDef)], distance: swing.knockback }, x: h.x, gapKey: String(ev.targetId) }, out);
    }
    if (h.srcAtk?.shatter) {
      // Shatter: shards when there is a shield or a hide to break, and a pop when the target had a shield up
      const pop = (h.victim.shieldBp ?? 0) > 0;
      const shield = abilityOf(h.vDef, 'cover') !== undefined || abilityOf(h.vDef, 'testudo') !== undefined;
      const hide = abilityOf(h.vDef, 'hardened') !== undefined;
      if (pop || shield || hide) {
        const mat = shield ? h.sigShieldMat : hide ? h.hardMat : SIG_MAT_CODE.metal;
        // a steel shield or plate breaks as metal (AUDIO-2: the Riveter on the Iron Mantlet); a bubble pops as before
        const shatterKey = (shield || hide) && mat === SIG_MAT_CODE.metal && this.has('sig.shatter.metal') ? 'sig.shatter.metal' : 'sig.shatter';
        this.rule(shatterKey, { at: h.at, opts: { dir: h.dirX, mat, pop: pop ? 1 : 0, size: SIZE_CODE[bodySizeOf(h.aDef)] }, x: h.x, gapKey: String(ev.targetId), ...(h.contact ? { contact: h.contact } : {}) }, out);
      }
    }
  }

  // ------------------------------------------------------------------------------------------
  // Signatures drop 2 (DESIGN A18.17.17; track VIEW-2, docs/signatures/PLAN-2.md 6.4). Each tell below acts only on a
  // drop-2 event or a drop-2 event field (`hit.burn`, `statusApplied` burn, `attackStarted.focus`,
  // `projectileFired.spotted`): live and drop-1 content map exactly as before.
  // ------------------------------------------------------------------------------------------

  /** A troop catches fire (or its burn is renewed): the overlay's flames last until the latest expiry. */
  private sigIgnite(ev: Extract<SimEvent, { e: 'statusApplied' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const u = unit(ev.id);
    if (!u) return;
    const was = this.sig.burning.has(ev.id);
    this.sig.burn(ev.id, this.tick + Math.ceil(ev.ms / 50));
    // the catch: a flare and the crackle, only when it was not burning yet (a renewal keeps the flames going)
    if (!was) this.rule('sig.burn.ignite', { at: { k: 'unit', id: ev.id, part: 'feet' }, follow: true, opts: { size: SIZE_CODE[bodySizeOf(this.content.units[u.card])] }, x: u.x, gapKey: String(ev.id) }, out);
  }

  /** A burn tick lands: the flames flare at the feet; the ticks roll up into one small running number per troop. */
  private sigBurnTick(ev: Extract<SimEvent, { e: 'hit' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const victim = unit(ev.targetId);
    if (!victim) return;
    const at: Anchor = { k: 'unit', id: ev.targetId, part: 'hit' };
    this.rule('sig.burn.tick', { at: { k: 'unit', id: ev.targetId, part: 'feet' }, follow: true, opts: { size: SIZE_CODE[bodySizeOf(this.content.units[victim.card])] }, x: victim.x, gapKey: String(ev.targetId) }, out);
    out.push({ a: 'number', kind: 'damage', value: ev.damage / 100, at, important: false, key: `burn:${ev.targetId}`, mergeMs: BURN_NUMBER_MERGE_MS, small: true });
    out.push({ a: 'intensity', amount: this.feel.tuning.intensity.hit / 2 });
  }

  /** Spotting: the flare's call on the target (brackets snap on it) and the dotted arc of the shot (the overlay's). */
  private sigSpotted(ev: Extract<SimEvent, { e: 'projectileFired' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const src = ev.from > 0 ? unit(ev.from) : undefined;
    if (!src) return;
    this.sig.spotted({ from: ev.from, targetId: ev.targetId, side: src.side, toX: ev.toX / MILLI_LU, tick: ev.tick, travelTicks: ev.travelTicks });
    if (ev.targetId > 0 && unit(ev.targetId)) this.rule('sig.spot.fire', { at: { k: 'unit', id: ev.targetId, part: 'head' }, follow: true, x: src.x, gapKey: String(ev.targetId) }, out);
  }

  /**
   * Backstep: the troop hops back over the sim's hop (the leap's arc, its landing dust and thump), kicking dust toward
   * the melee foe it escapes; a `hop_back` clip plays over it when the art has one (the overlay's).
   */
  private sigBackstep(ev: Extract<SimEvent, { e: 'backstep' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const u = unit(ev.id);
    if (!u) return;
    const def = this.content.units[u.card];
    const hop = abilityOf(def, 'backstep');
    const dx = (ev.toX - ev.fromX) / MILLI_LU;
    const ms = ticksToMs(msToTicks(hop?.hopMs ?? BACKSTEP_DEFAULT_MS));
    this.sig.backstep(ev.id);
    if (Math.abs(dx) >= 0.5) out.push({ a: 'unitLeap', id: ev.id, dx, ms, kind: 'leap' });
    this.rule('sig.backstep', { at: { k: 'unit', id: ev.id, part: 'feet' }, opts: { dir: dirOf(u.side), size: SIZE_CODE[bodySizeOf(def)] }, x: u.x, gapKey: String(ev.id) }, out);
  }

  /** Tunnel: the dirt thrown up as it digs in, the rumble under, the cracks' warning at the gate, the breakout. */
  private sigTunnel(ev: Extract<SimEvent, { e: 'tunnel' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    this.sig.tunnel(ev.id, ev.phase, ev.tick);
    const u = unit(ev.id);
    if (!u) return;
    const at: Anchor = { k: 'unit', id: ev.id, part: 'feet' };
    const dir = dirOf(u.side);
    if (ev.phase === 'digging') this.rule('sig.tunnel.dig', { at, opts: { dir, out: 0 }, x: u.x, gapKey: String(ev.id) }, out);
    else if (ev.phase === 'under') this.rule('sig.tunnel.under', { at, x: u.x, gapKey: String(ev.id) }, out);
    // the warning at the gate is louder for the side it threatens (A18.17.17: shown so the player can still answer it)
    else if (ev.phase === 'surfacing') this.rule(u.side !== this.mySide ? 'sig.tunnel.surface.threat' : 'sig.tunnel.surface', { at, x: u.x, noFade: true, gapKey: String(ev.id) }, out);
    else this.rule('sig.tunnel.up', { at, opts: { dir, out: 1 }, x: u.x, gapKey: String(ev.id) }, out);
  }

  /** Overrun: the troop run over tumbles aside (the overlay's) in a puff of dust with a hoof-print. */
  private sigTrampled(ev: Extract<SimEvent, { e: 'trampled' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const v = unit(ev.id);
    if (!v) return;
    const by = unit(ev.by);
    const run = by ? dirOf(by.side) : dirOf(v.side) === 1 ? -1 : 1;
    const size = SIZE_CODE[bodySizeOf(this.content.units[v.card])];
    // drop 3's rigs (a blade, a board) leave no hoof-print: their own kick, on the body
    const rig = by && this.content.units[by.card]?.abilities.some((a) => a.kind === 'overrun') ? signatureTuning(this.feel).drop3.overrunRigs[by.card] : undefined;
    this.sig.trampled(ev.id, ev.by, ev.tick, rig !== undefined);
    this.rule(rig ? 'sig.trample.rig' : 'sig.trample', { at: { k: 'unit', id: ev.id, part: 'feet' }, opts: { dir: run, size, ...(rig ? { rig: rig === 'board' ? 1 : 0 } : {}) }, x: v.x, gapKey: String(ev.by) }, out);
  }

  /** Drop 3: which tagged healer heals this unit (the nearest of its side that may), or null: a plain heal. */
  private mendOf(healedId: number, unit: (id: number) => UnitInfo | undefined): 'repair' | 'mend' | null {
    if (this.taggedHealers.size === 0 || !this.liveUnits) return null;
    const target = unit(healedId);
    const tags = target ? this.content.units[target.card]?.tags : undefined;
    if (!target || !tags) return null;
    let best: 'repair' | 'mend' | null = null;
    let bestD = Infinity;
    for (const [id, u] of this.liveUnits()) {
      const h = id !== healedId && u.side === target.side ? this.taggedHealers.get(u.card) : undefined;
      if (!h || !h.tags.some((t) => (tags as readonly string[]).includes(t))) continue;
      const d = Math.abs(u.x - target.x);
      if (d > h.radius || d >= bestD) continue;
      bestD = d;
      best = h.tags.includes('bio') ? 'mend' : 'repair';
    }
    return best;
  }

  /** Repair or Mend at work on a body: its tool on the body once a second; the pulses between show their number. */
  private sigMend(id: number, kind: 'repair' | 'mend', unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    if (!this.mendDue(id)) return;
    if (this.mendShownAt.size > 256) this.mendShownAt.clear();
    this.mendShownAt.set(id, this.tick);
    this.rule('heal.tagged', { at: { k: 'unit', id, part: 'hit' }, follow: true, opts: { bio: kind === 'mend' ? 1 : 0, ...(kind === 'mend' && this.sprouts.size > 2 ? { crowd: 1 } : {}), dir: dirOf(unit(id)?.side ?? 0) } }, out);
  }

  // ------------------------------------------------------------------------------------------
  // Signatures drop 3 (DESIGN A18.17.18; track VIEW-3, docs/signatures/PLAN-3.md 6.6). Each tell below acts only on a
  // drop-3 event or a drop-3 content field (`cover.hardlight`, the `sand` shield table entry of a drop-3 Cover troop):
  // live, drop-1 and drop-2 content map exactly as before. The sounds' rules (`sig.fuse.*`, `sig.dive.*`,
  // `sig.hardlight.*`, `sig.emp.switch`) are AUDIO-3's: until its sounds are registered they are absent and play nothing.
  // ------------------------------------------------------------------------------------------

  /** Fuse: the charge sticks (the overlay draws it and its cord), then blows with its radius on the ground, or fizzles. */
  private sigFuse(ev: Extract<SimEvent, { e: 'fuse' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const carrier = unit(ev.id);
    const planter = unit(ev.by);
    const x = ev.x / MILLI_LU;
    const dir = carrier ? dirOf(carrier.side) : planter ? (dirOf(planter.side) === 1 ? -1 : 1) : 1;
    if (ev.phase === 'stuck') {
      const pDef = planter ? this.content.units[planter.card] : undefined;
      const fuse = pDef?.attacks.find((a) => a.fuse)?.fuse;
      this.sig.fuseStuck(ev.id, { by: ev.by, blastTick: ev.blastTick, tick: ev.tick, radius: fuse?.radius ?? FUSE_DEFAULT_RADIUS });
      if (planter) this.sig.hands.add(ev.by);
      if (carrier) this.rule('sig.fuse.stick', { at: { k: 'unit', id: ev.id, part: 'hit' }, x, gapKey: String(ev.id) }, out);
      return;
    }
    const f = this.sig.fuseEnded(ev.id, ev.by, ev.blastTick);
    const at: Anchor = carrier ? { k: 'unit', id: ev.id, part: ev.phase === 'blast' ? 'feet' : 'hit' } : { k: 'world', x, y: ev.phase === 'blast' ? 0 : -30 };
    if (ev.phase === 'blast') {
      // the bomber's hand sets it off (its `detonate` clip, or the spark on its hand)
      if (planter) this.sig.hands.add(ev.by);
      const def = carrier ? this.content.units[carrier.card] : undefined;
      const size = carrier ? SIZE_CODE[bodySizeOf(def)] : 1;
      // the fireball where the charge rode (about mid-hull), the radius on the ground under it
      const lift = carrier ? Math.round(bodyHeightOf(def) * FUSE_LIFT_SHARE) : FUSE_LOOSE_LIFT_LU;
      this.rule('sig.fuse.blast', { at, opts: { radius: f?.radius ?? FUSE_DEFAULT_RADIUS, size, dir, lift }, x, noFade: true, ...(carrier ? { victim: ev.id } : {}) }, out);
    } else {
      // the dead satchel at the hull's size (as the overlay drew it)
      const size = carrier ? SIZE_CODE[bodySizeOf(this.content.units[carrier.card])] : 1;
      this.rule('sig.fuse.dud', { at, opts: { dir, size }, x, gapKey: String(ev.id) }, out);
    }
  }

  /** Dive: the shadow or strip at the locked point (the overlay's, from the state), then the bomb or the strafe, or the spoil. */
  private sigDive(ev: Extract<SimEvent, { e: 'dive' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const u = unit(ev.id);
    const x = ev.x / MILLI_LU;
    const at: Anchor = { k: 'world', x, y: 0 };
    const side = u?.side ?? this.sig.dives.get(ev.id)?.side ?? 0;
    const opts = { halfLu: ev.halfLu, dir: dirOf(side) };
    if (ev.phase === 'telegraph') {
      this.sig.dive(ev.id, { x, shape: ev.shape, halfLu: ev.halfLu, tick: ev.tick, impactTick: ev.impactTick, side });
      // the fall's whistle runs across the telegraph; louder for the side it threatens (A18.17.18: shown to be answered)
      this.rule(side !== this.mySide ? 'sig.dive.telegraph.threat' : 'sig.dive.telegraph', { at, x, noFade: true, gapKey: String(ev.id) }, out);
      return;
    }
    this.sig.dives.delete(ev.id);
    if (ev.phase === 'strike') {
      const from = ev.shape === 'strafe' ? this.strafeFrom(x, ev.halfLu, side) : null;
      this.rule(ev.shape === 'strafe' ? 'sig.dive.strafe' : 'sig.dive.bomb', { at, opts: from === null ? opts : { ...opts, fromLu: from }, x, noFade: true }, out);
    }
    else this.rule('sig.dive.spoiled', { at, opts, x, gapKey: String(ev.id) }, out);
  }

  /**
   * Where a strafe's first bolt lands, in lu along the run from the locked point: the near edge of the nearest living
   * enemy on the strip, and never on the Strafer's own front troop (past its front edge, where it stands nearer). Null:
   * nobody to start on, the sweep rakes the whole strip.
   */
  private strafeFrom(x: number, halfLu: number, side: Side): number | null {
    const dir = dirOf(side);
    const ground: { own: boolean; at: number; size: number }[] = [];
    for (const [, u] of this.liveUnits?.() ?? []) {
      const def = this.content.units[u.card];
      if (!def || def.tags.includes('air')) continue;
      const size = this.content.economy.sizes[def.size];
      const at = (u.x - x) * dir;
      if (Math.abs(at) < halfLu + size) ground.push({ own: u.side === side, at, size });
    }
    const first = ground.filter((g) => !g.own).sort((a, b) => a.at - a.size - (b.at - b.size))[0];
    let from = first ? first.at - first.size : -Infinity;
    for (const g of ground) if (g.own && g.at <= (first?.at ?? Infinity)) from = Math.max(from, g.at + g.size);
    return from > -halfLu ? Math.round(from) : null;
  }

  /** The EMP switch: a hardlight wall goes off (the overlay's flicker-out and arc) or comes back on (its boot-up). */
  private sigHardlight(ev: Extract<SimEvent, { e: 'hardlight' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    this.sig.hardlight(ev.id, ev.on, ev.by ?? 0, ev.untilTick ?? ev.tick, ev.tick);
    const u = unit(ev.id);
    if (!u) return;
    const at: Anchor = { k: 'unit', id: ev.id, part: 'hit' };
    if (ev.on) {
      this.rule('sig.hardlight.on', { at, x: u.x, gapKey: String(ev.id) }, out);
      return;
    }
    this.rule('sig.hardlight.off', { at, x: u.x, gapKey: String(ev.id) }, out);
    // one switch cue per Saboteur pulse, however many walls it switches off
    const by = ev.by !== undefined ? unit(ev.by) : undefined;
    if (by) this.rule('sig.emp.switch', { at: { k: 'unit', id: ev.by as number, part: 'hit' }, x: by.x, gapKey: String(ev.by) }, out);
  }

  /** A stun or a knockback spoils an aim (A18.17.3): the sight line goes with a puff. */
  private sigSpoil(id: number, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    // Focus: a stun, a stagger or a knockback ends the attacker's run (sim `cancelWindups`, `breakFocus`)
    const run = this.focusRuns.get(id);
    if (run) {
      if (run.step >= 2) this.sigFocusReset(id, run.targetId, run.step, unit, out);
      this.focusRuns.delete(id);
    }
    if (!this.sig.endAim(id, true)) return;
    const u = unit(id);
    if (u) this.rule('sig.aim.spoil', { at: { k: 'unit', id, part: 'hit' }, x: u.x }, out);
  }

  /**
   * Drop 2, Focus: a run of two or more hits broke without a last bite (a stun, a stagger, a knockback, a new target or
   * a pause past the reset). While both troops live, the old target shows the reset: the last pip greys, tips and drops
   * above the head, then a cool-grey ring opens on the bite (`fx.focus_heat` with `step: 0`, `reset: 1` and `last`, the
   * run's last step; its residual heat cools out at once). No sound: the whine simply stops. Request
   * drop2fix-focus-reset (art review S2-2 b; signature-polish review round 1, finding 1).
   */
  private sigFocusReset(id: number, targetId: number, last: number, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const u = unit(id);
    if (!u || targetId <= 0 || !unit(targetId) || this.diedBatch.has(targetId) || this.diedBatch.has(id)) return;
    const r = feelRule(this.feel, 'sig.focus');
    const p = r.particles?.[0];
    if (!p) return;
    out.push({ a: 'fx', effectId: p.effectId, at: { k: 'unit', id: targetId, part: 'hit' }, count: 1, priority: p.priority, opts: { step: 0, reset: 1, last: Math.min(FOCUS_MAX_STEP, last), dir: dirOf(u.side) }, follow: true, contact: { from: id, tip: true } });
  }

  /** A War Cry (A18.17.3): the ring by its boons, the shout, and the crier's horn, tune or fanfare by its age. */
  private sigWarCry(id: number, u: UnitInfo, out: ViewAction[]): void {
    const def = this.content.units[u.card];
    const aura = abilityOf(def, 'periodicShieldAura');
    const size = bodySizeOf(def);
    // the shout sits at the head (the art's height is the view's; a body class is near enough for a ring of arcs)
    const heightLu = size === 'l' ? 170 : size === 'm' ? 100 : 64;
    this.rule('sig.warcry', { at: { k: 'unit', id, part: 'feet' }, opts: { side: u.side, variant: warCryVariant(aura?.statuses), radius: aura?.radius ?? 180, heightLu }, x: u.x, gapKey: String(u.side) }, out);
    const t = signatureTuning(this.feel);
    const sound = def ? t.warCrySounds[def.age] : undefined;
    if (sound) out.push({ a: 'sound', id: sound, x: u.x, ...(u.side === this.mySide ? {} : { volumeDb: t.warCryEnemyDb }), gap: { key: `sig.warcry:${u.side}`, gapMs: t.warCryGapMs } });
  }

  /** Is this troop's attack sound held back (it cried a War Cry a moment ago: its cry is not its attack note)? */
  private cryMuted(id: number, tick: number): boolean {
    const until = this.cryMuteUntil.get(id);
    return until !== undefined && tick <= until;
  }

  /** A shield stopped part of a shot (A18.17.3-6): the glance at the shield and, for the troops it covers, the arc. */
  private sigGlance(ev: Extract<SimEvent, { e: 'glanced' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const by = unit(ev.by);
    if (!by) return;
    const C = this.content;
    const byDef = C.units[by.card];
    const t = signatureTuning(this.feel);
    const ct = combatTuning(this.feel);
    const src = ev.sourceId > 0 ? unit(ev.sourceId) : undefined;
    const turret = decodeTurretSource(ev.sourceId);
    const fromX = src ? src.x : turret ? gateX(turret.side) : undefined;
    // the shot's world direction, toward the shield
    const shotDir: 1 | -1 = fromX !== undefined ? (by.x >= fromX ? 1 : -1) : dirOf(by.side) === 1 ? -1 : 1;
    const legion = ev.kind === 'testudo';
    // the shell's scutum shudders under it (the view's, from the state: it knows each legionary's role)
    if (legion) this.sig.shellGlance(ev.by, ev.tick);
    const nowMs = ev.tick * 50;
    const last = this.glanceAt.get(ev.by);
    if (last === undefined || nowMs - last >= t.glanceGapMs) {
      if (this.glanceAt.size > 256) this.glanceAt.clear();
      this.glanceAt.set(ev.by, nowMs);
      const visual = src ? projectileOfAttack(C.units[src.card]) : turret ? this.turretShot(turret.side, turret.mount) : null;
      const shot = shotCodeOf(visual, ct.stuck?.arrow ?? [], ct.stuck?.javelin ?? [], t);
      // drop 3: a hardlight wall or a sandbag has a glance of its own (from the covering card's data)
      const gMat = glanceMatOf(byDef, t);
      const drop3 = gMat === SIG_MAT_CODE.hardlight ? 'sig.glance.hardlight' : gMat === SIG_MAT_CODE.sand ? 'sig.glance.sand' : null;
      const mat = drop3 ? shieldMatOf(byDef, t) : gMat;
      // one shot in three sticks in a legionary's shield (item 45 4.1), deterministically by match data
      const stick = legion && shot !== SIG_SHOT_CODE.stone && (ev.tick + ev.sourceId + ev.id) % 3 === 0;
      // a steel shield's glance is a ricochet where the feel config has one (AUDIO-2: the Iron Mantlet against bullets)
      const metal = mat === SIG_MAT_CODE.metal && this.has('sig.glance.metal');
      const key = legion ? 'sig.glance.legion' : drop3 && this.has(drop3) ? drop3 : mat <= SIG_MAT_CODE.wood ? 'sig.glance.soft' : metal ? 'sig.glance.metal' : 'sig.glance.hard';
      const at: Anchor = { k: 'unit', id: ev.by, part: 'hit' };
      this.rule(key, { at, contact: { dir: shotDir }, opts: { dir: shotDir, mat, shot, ...(stick ? { stick: 1 } : {}) }, x: by.x, gapKey: legion ? `${by.side}:${by.card}` : String(ev.by) }, out);
      const kind = stick ? stuckKindOf(visual, ct.stuck) : null;
      if (kind !== null) this.rule('hit.stuck', { at, follow: true, opts: { kind, dir: shotDir }, contact: { dir: shotDir } }, out);
    }
    // the faint arc over the troops a lone shield or a Shield Wall covers, only when it stopped a shot for one of them
    if (!legion && ev.kind !== 'kneel' && ev.id !== ev.by) {
      const lastArc = this.arcAt.get(ev.by);
      if (lastArc === undefined || nowMs - lastArc >= t.arcGapMs) {
        if (this.arcAt.size > 256) this.arcAt.clear();
        this.arcAt.set(ev.by, nowMs);
        const wall = C.economy.formation?.links?.shieldWall;
        const length = ev.kind === 'shieldWall' ? (wall?.behindLu ?? 100) : (abilityOf(byDef, 'cover')?.behindLu ?? 60);
        this.rule('sig.cover.arc', { at: { k: 'unit', id: ev.by, part: 'hit' }, opts: { dir: dirOf(by.side), length, side: by.side } }, out);
      }
    }
  }

  /** Plunder (A18.17.3): coins leap out of the plundered base; the plunderer's own coins fly to the gold counter. */
  private sigPlunder(ev: Extract<SimEvent, { e: 'plundered' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const raider: Side = unit(ev.id)?.side ?? other(ev.from);
    const at: Anchor = { k: 'base', side: ev.from, part: 'front' };
    // toward the raider's own side
    // gold leaving you does not sound like gold arriving (F1-AUDIO): the enemy's raider plays the loss rule
    const key = raider !== this.mySide && this.has('sig.plunder.loss') ? 'sig.plunder.loss' : 'sig.plunder';
    this.rule(key, { at, opts: { dir: raider === 0 ? -1 : 1 }, gapKey: String(ev.from) }, out);
    if (raider !== this.mySide || ev.gold <= 0) return;
    const coins = feelRule(this.feel, 'death.coins').particles?.[0];
    if (coins) out.push({ a: 'fxFly', effectId: coins.effectId, from: at, to: 'gold', count: Math.max(1, Math.min(4, ev.gold)), priority: coins.priority });
    out.push({ a: 'number', kind: 'gold', value: ev.gold, at: { k: 'base', side: ev.from, part: 'top' }, important: true });
  }

  /** A legionary's shell (A18.17.6): the lock rippling from the front, the break, a drop when stunned or knocked back. */
  private sigShell(ev: Extract<SimEvent, { e: 'testudo' }>, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const prev = this.sig.testudo.get(ev.id)?.phase ?? 'open';
    this.sig.shell(ev.id, ev.phase, ev.tick);
    const u = unit(ev.id);
    if (!u) return;
    const t = signatureTuning(this.feel);
    const group = `${u.side}:${u.card}`;
    if (ev.phase === 'closing') {
      const rank = this.lockRank.get(ev.id) ?? 0;
      this.rule('sig.testudo.lock', { at: { k: 'unit', id: ev.id, part: 'feet' }, opts: { dir: dirOf(u.side), delayMs: Math.min(120, rank * t.lockRippleMs) }, x: u.x, gapKey: group }, out);
    } else if (ev.phase === 'opening' || (ev.phase === 'open' && (prev === 'closed' || prev === 'closing'))) {
      // the shields swing out (or are knocked open)
      this.rule('sig.testudo.break', { at: { k: 'unit', id: ev.id, part: 'feet' }, opts: { dir: dirOf(u.side), size: 0, break: 1 }, x: u.x, gapKey: group }, out);
    }
  }

  /**
   * Per-power preset (A12 "Power lands"): the effect comes from the feel config, the sizes from the
   * power's data, so a retuned zone or radius needs no config change.
   */
  private powerPreset(ev: Extract<SimEvent, { e: 'powerImpact' }>, def: PowerDef, x: number, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    const e = def.effect;
    const side = ev.side;
    const dir = dirOf(side);
    const cast = this.casts.get(ev.castId);
    const centre = cast?.x ?? x;
    const pick = (suffix: string): string => (this.has(`power.fx.${def.id}${suffix}`) ? `power.fx.${def.id}${suffix}` : `power.fx.${e.kind}${suffix}`);
    let each: RuleTarget | null = null;
    let first: RuleTarget | null = null;
    switch (e.kind) {
      case 'barrage':
        each = { at: { k: 'world', x, y: 0 }, opts: { side, dir, radius: e.radius } };
        first = { at: { k: 'world', x: centre, y: 0 }, opts: { side, dir, zone: e.zone, durationMs: e.durationMs } };
        break;
      case 'sweep':
        first = { at: { k: 'world', x: centre, y: 0 }, opts: { side, dir, zone: e.zone, width: e.width, durationMs: e.durationMs } };
        break;
      case 'stampede':
        each = { at: { k: 'world', x, y: 0 }, opts: { side, dir, distance: e.distance, speed: e.speed } };
        break;
      case 'cloud':
        first = { at: { k: 'world', x, y: 0 }, opts: { side, width: e.width, durationMs: e.durationMs } };
        break;
      case 'paradrop':
        first = { at: { k: 'world', x, y: 0 }, opts: { side, dir }, countMul: e.count, spreadLu: 30 };
        break;
      case 'buffAll': {
        const ms = Math.max(0, ...e.statuses.map((s) => s.durationMs));
        // A buff reaches the caster's `maxTargets` frontmost units (A2.9.6): only they glow.
        first = { at: { k: 'world', x, y: 0 }, opts: { side, durationMs: ms }, side, ...(e.maxTargets > 0 ? { maxUnits: e.maxTargets } : {}) };
        break;
      }
      // Rework kinds (A2.9.7): placeholder presets until the visuals package draws the P3 effects.
      case 'field':
        first = { at: { k: 'world', x: centre, y: 0 }, opts: { side, dir, zone: e.zone, width: e.zone, durationMs: e.durationMs } };
        break;
      case 'strike': {
        // Each shot lands on the locked unit's body (air units included); a fizzle lands on the ground.
        const tid = cast?.targetId ?? -1;
        const onTarget = tid >= 0 && unit(tid) !== undefined;
        each = { at: onTarget ? { k: 'unit', id: tid, part: 'hit' } : { k: 'world', x, y: 0 }, opts: { side, dir, radius: 20 } };
        break;
      }
      case 'suppress':
        this.suppressBy[side] = def.id;
        // Suppress acts on the enemy's mounts: its burst plays at their gate.
        first = { at: { k: 'base', side: side === 0 ? 1 : 0, part: 'front' }, opts: { side, dir, durationMs: e.durationMs } };
        break;
    }
    if (first && ev.index === 0) this.rule(pick('.first'), first, out);
    if (each) this.rule(pick(''), each, out);
  }

  /**
   * A power's telegraph decoration (A12 anticipation: a shadow before a bombard, a rumble before a
   * sweep or a charge, a glint and a lock before a strike, motes gathering before a field) and the cue
   * at the caster's base. Card rules win over their kind's; each lasts exactly the telegraph.
   */
  private powerTelegraphFx(ev: Extract<SimEvent, { e: 'powerTelegraph' }>, def: PowerDef, x: number, zone: number, out: ViewAction[]): void {
    const ms = ev.telegraphMs > 0 ? ev.telegraphMs : this.feel.tuning.telegraphMs;
    const key = [`power.tele.${def.id}`, `power.tele.${def.effect.kind}`].find((k) => this.has(k));
    if (key) {
      const e = def.effect;
      const onTarget = e.kind === 'strike' && ev.targetId >= 0;
      const opts = { side: ev.side, dir: dirOf(ev.side), zone, durationMs: ms };
      // Where the anticipation plays: on a strike's locked unit, at the enemy wall for Suppress, on the
      // units a buff will reach, else over the zone.
      const at: Anchor = onTarget ? { k: 'unit', id: ev.targetId, part: 'hit' } : e.kind === 'suppress' ? { k: 'base', side: ev.side === 0 ? 1 : 0, part: 'front' } : { k: 'world', x, y: 0 };
      const units = e.kind === 'buffAll' ? { side: ev.side, ...(e.maxTargets > 0 ? { maxUnits: e.maxTargets } : {}) } : {};
      this.rule(key, { at, ...(onTarget ? { follow: true } : {}), opts, ...units }, out);
    }
    if (this.has('power.cue')) this.rule('power.cue', { at: { k: 'base', side: ev.side, part: 'top' }, opts: { side: ev.side } }, out);
  }

  /**
   * The heal gesture of a healer with no attack (docs/decisions.md, animation release check 2026-10-02:
   * the Repair Drone never played its clips): the nearest one of the healed unit's side within its heal
   * radius plays its attack clip, at most every `HEAL_GESTURE_GAP_TICKS`. Visual only; the sim's heal is
   * unchanged.
   */
  private healGesture(healedId: number, unit: (id: number) => UnitInfo | undefined, out: ViewAction[]): void {
    if (this.silentHealerCards.size === 0 || !this.liveUnits) return;
    const target = unit(healedId);
    if (!target) return;
    let best: number | null = null;
    let bestD = Infinity;
    for (const [id, u] of this.liveUnits()) {
      const radius = u.side === target.side ? this.silentHealerCards.get(u.card) : undefined;
      if (radius === undefined) continue;
      const d = Math.abs(u.x - target.x);
      if (d <= radius && d < bestD) {
        best = id;
        bestD = d;
      }
    }
    if (best === null) return;
    const last = this.healGestureAt.get(best);
    if (last !== undefined && this.tick - last < HEAL_GESTURE_GAP_TICKS) return;
    if (this.healGestureAt.size > 256) this.healGestureAt.clear();
    this.healGestureAt.set(best, this.tick);
    // the clip's own beat (the drone's emitter flares 0.29 s in): the view holds it to the impact as for any attack
    out.push({ a: 'unitClip', id: best, clip: 'attack', impactAtMs: HEAL_GESTURE_IMPACT_MS });
  }

  /**
   * A6: a melee blow between two units at world x (the middle of the pair). The first blows of a new contact, with
   * both lines near, are the clash moment: the `clash` rule (crash, dust curtain along the line, kick), and the
   * view's part (shake, a 3% camera punch, a short hit-stop on the engaged units, the wide-screen lean-in), plus a
   * lift of the music's intensity. At most once per `gapMs`, on the sim's clock (a replay meets the same clashes).
   */
  private clashBlow(x: number, out: ViewAction[]): void {
    const r = clashRules(this.feel);
    const near = this.clash.blow(ticksToMs(this.tick), () => {
      const live = this.liveUnits;
      if (!live) return [0, 0];
      const units: ClashUnit[] = [];
      for (const [, u] of live()) units.push({ side: u.side, x: u.x, fort: !!this.content.units[u.card]?.fort });
      return countNear(units, x, r.nearLu);
    }, r);
    if (!near) return;
    this.rule('clash', { at: { k: 'world', x, y: 0 }, dir: { x: 0, y: 1 }, x, opts: { widthLu: clashWidth(near, r) } }, out);
    out.push({ a: 'clash', x, freezeMs: r.freezeMs, lean: near[0] >= r.lean.minPerSide && near[1] >= r.lean.minPerSide, trauma: r.trauma, punchZoom: r.punchZoom, punchMs: r.punchMs });
    if (r.intensity > 0) out.push({ a: 'intensity', amount: r.intensity });
  }

  /** Size and timing options for an ability's effect (the art sizes rings by `radius`). */
  private abilityOpts(u: UnitInfo | undefined, kind: AbilityDef['kind']): Record<string, number> | undefined {
    const def = u ? this.content.units[u.card] : undefined;
    const ab = def?.abilities.find((a) => a.kind === kind);
    if (!ab || !u) return undefined;
    const base = { side: u.side, dir: dirOf(u.side) };
    switch (ab.kind) {
      case 'periodicShieldAura':
      case 'emp':
      case 'timeStop':
      case 'onDeathExplode':
        return { ...base, radius: ab.radius };
      case 'callStrike':
        // The marker stays until the strike lands.
        return { ...base, radius: ab.radius, durationMs: ab.delayMs };
      default:
        return base;
    }
  }

  /**
   * One area ring per impact (A12 VFX "splash rings"; a gravity swirl for pulls): hits of a splash
   * attack arrive one per victim, so only the first hit of a source in a tick shows the ring.
   */
  private areaRing(ev: Extract<SimEvent, { e: 'hit' }>, x: number, out: ViewAction[]): void {
    const area = this.areaOf(ev);
    if (!area) return;
    const key = `${ev.sourceId}:${ev.tick}`;
    if (this.areaShown.has(key)) return;
    this.areaShown.add(key);
    const kind = area.pull ? 'hit.pull' : 'hit.splash';
    // A card's own ring wins (A17.12: the Bronze Colossus's slowing stomp).
    const own = `${kind}.${ev.sourceCard}`;
    this.rule(this.has(own) ? own : kind, { at: { k: 'world', x, y: 0 }, opts: { radius: area.radius } }, out);
  }

  /** The area of the attack behind a hit (splash, pull or a called strike), matched by damage type. */
  private areaOf(ev: Extract<SimEvent, { e: 'hit' }>): { radius: number; pull: boolean } | null {
    const C = this.content;
    let attacks: AttackDef[] = [];
    if (ev.sourceKind === 'turret') {
      const t = C.turrets[ev.sourceCard];
      if (t) attacks = [t.attack];
    } else if (ev.sourceKind === 'unit') {
      const d = C.units[ev.sourceCard];
      if (d) {
        attacks = [...d.attacks];
        for (const a of d.abilities) if (a.kind === 'riders') attacks.push(a.attack);
      }
    } else if (ev.sourceKind === 'ability') {
      const strike = C.units[ev.sourceCard]?.abilities.find((a) => a.kind === 'callStrike');
      return strike && strike.kind === 'callStrike' && strike.radius > 0 ? { radius: strike.radius, pull: false } : null;
    }
    const atk = attacks.find((a) => a.dmgType === ev.dmgType && ((a.splashRadius ?? 0) > 0 || a.pull !== undefined));
    // (a volley row's stars show their own landings)
    if (!atk || atk.volleyStepLu) return null;
    const radius = atk.pull?.radius ?? atk.splashRadius ?? 0;
    return radius > 0 ? { radius, pull: atk.pull !== undefined } : null;
  }

  private attackByVisual(def: UnitDef, visualId: string): AttackDef | undefined {
    const all = [...def.attacks];
    for (const a of def.abilities) if (a.kind === 'riders') all.push(a.attack);
    return (
      all.find((a) => a.projectile !== undefined && (('visualId' in a.projectile && a.projectile.visualId === visualId) || ('effectId' in a.projectile && a.projectile.effectId === visualId))) ??
      undefined
    );
  }

  /** Latest known turret card per mount, fed by the view from sim state. */
  private turretCards = new Map<string, CardId>();

  /** Records which card sits on a mount (the view calls this from state each frame). */
  setTurretCard(side: Side, mount: number, card: CardId | null): void {
    const k = `${side}:${mount}`;
    if (card) this.turretCards.set(k, card);
    else this.turretCards.delete(k);
  }

  private turretOn(side: Side, mount: number): CardId | undefined {
    return this.turretCards.get(`${side}:${mount}`);
  }

  /** The projectile visual a turret on that mount shoots (its bolt, spear or quill may stick, A5), or null. */
  private turretShot(side: Side, mount: number): string | null {
    const p = this.content.turrets[this.turretOn(side, mount) ?? '']?.attack.projectile;
    return p && 'visualId' in p ? p.visualId : null;
  }
}
