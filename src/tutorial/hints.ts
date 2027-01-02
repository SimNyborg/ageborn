/**
 * Adaptive hints (DESIGN A8): "fire at most once per 30 s, only on failure patterns, and at most 3
 * times each". Each hint watches one failure pattern over the sim state and events of the player's
 * side; counts persist in `SaveDoc.tutorial.hintsShown` (the app loads and stores them).
 *
 * | Hint | Failure pattern |
 * |---|---|
 * | Their turret shreds melee. Try Pebblers. | 3 of your melee units killed by turrets within 20 s |
 * | Heavies! Send {card}. | The enemy fields Heavies (2+ on the lane or 40%+ of their value, A9.2) while your tray holds an Anti-heavy card |
 * | Your power is ready. | Power full for 15 s with 3+ enemies on your half |
 * | Evolve before they do. | Evolve available and unused for 10 s |
 * | Buy another turret mount. | Every owned mount built, the next one affordable, your base hit in the last 10 s |
 * | Hold: gather at the line, then push. | Stance available, on Charge, 4 losses within 20 s while outnumbered |
 * | Old turret? Tap it to modernise. | An older-age turret, Modernise affordable, for 15 s, evolve not ready |
 *
 * The modernise hint points at the old turret's mount (mount 0 or 1), so the player sees which one
 * is meant; while Evolve is ready it stays quiet, because evolving first is the better move.
 */
import type { CardId, RoleGroup, SimEvent } from '@/contracts';
import { heavyThreat } from '@/core/cardClass';
import { ADAPTIVE, ADAPTIVE_HINTS, TICKS_PER_SEC, sec, type AdaptiveHintDef, type AdaptiveHintId, type PromptTarget } from './scripts';
import { LANE_MILLI, PPM_FULL, evolveReady, goldOf, other, pOf, trayCard, type TickInput } from './view';

interface Death {
  tick: number;
  card: CardId;
  killerKind: Extract<SimEvent, { e: 'died' }>['killerKind'];
  killerCard: CardId | null;
}

export interface AdaptiveHintsOptions {
  /** Shows per hint id so far (from the save). Mutated copy is available via `shown()`. */
  shown?: Record<string, number>;
  /** Hints switched off for this match (for example stance hints when the stance is off). */
  disabled?: readonly AdaptiveHintId[];
}

export class AdaptiveHints {
  private readonly counts: Record<string, number>;
  private readonly disabled: Set<AdaptiveHintId>;
  private deaths: Death[] = [];
  /** The tray slot the turret hint names, found when its pattern matched (its deaths are cleared right after). */
  private outranger: number | null = null;
  private lastHintTick = -Infinity;
  private lastBaseHitTick = -Infinity;
  /** Ticks of the rope beats (`crumbled`) on our base inside the window. */
  private crumbles: number[] = [];
  private powerFullSince: number | null = null;
  private evolveReadySince: number | null = null;
  private outdatedSince: number | null = null;
  /** Hints already shown in this match: each shows at most once per match (C5 #2). */
  private readonly thisMatch = new Set<AdaptiveHintId>();
  /** Patterns detected outside this class (the app's trickle detector, A16.6). */
  private readonly reported = new Set<AdaptiveHintId>();

  constructor(o: AdaptiveHintsOptions = {}) {
    this.counts = { ...(o.shown ?? {}) };
    this.disabled = new Set(o.disabled ?? []);
  }

  /** A pattern found by a detector outside the tutorial layer (the trickle detector, A16.6). */
  report(id: AdaptiveHintId): void {
    this.reported.add(id);
  }

  /** Shows per hint id, including this match. */
  shown(): Record<string, number> {
    return { ...this.counts };
  }

  /**
   * Feeds one tick. Returns the hint to show now, or null. `quiet` = a scripted prompt is on screen:
   * patterns are still tracked but nothing fires.
   */
  update(i: TickInput, quiet = false): AdaptiveHintDef | null {
    this.track(i);
    if (quiet || i.state.phase === 'ended') return null;
    if (i.state.tick - this.lastHintTick < ADAPTIVE.gapTicks) return null;
    if (this.thisMatch.size >= ADAPTIVE.maxPerMatch) return null;
    for (const def of ADAPTIVE_HINTS) {
      if (this.disabled.has(def.id) || this.thisMatch.has(def.id) || (this.counts[def.id] ?? 0) >= ADAPTIVE.maxPerHint) continue;
      if (!this.matches(def.id, i)) continue;
      this.counts[def.id] = (this.counts[def.id] ?? 0) + 1;
      this.thisMatch.add(def.id);
      this.lastHintTick = i.state.tick;
      this.resetPattern(def.id);
      if (def.id === 'modernise') return { ...def, target: this.outdatedMountTarget(i) };
      if (def.id === 'heaviesStopInfantry') {
        const slot = antiHeavySlot(i);
        const card = slot === null ? null : trayCard(i, slot);
        const nameKey = card ? i.config.content.units[card]?.nameKey : undefined;
        return { ...def, target: slot !== null && slot <= 6 ? (`card${slot}` as PromptTarget) : null, ...(nameKey ? { varKeys: { card: nameKey } } : {}) };
      }
      // "Send {card}." names and points at a ranged card in this age's tray that outranges the turret that killed the
      // melee (R7 flows review, finding 3: it said Pebblers and pointed at card 2, whatever sat there)
      if (def.id === 'turretShredsMelee') {
        // no troop outranges the turret: how to attack it instead, with the arrow on Hold (orchestrator, push 5)
        if (this.outranger === null) return { ...def, textKey: TURRET_HOLD_KEY, target: 'stanceHold' };
        const slot = this.outranger;
        const card = slot === null ? null : trayCard(i, slot);
        const nameKey = card ? i.config.content.units[card]?.nameKey : undefined;
        return { ...def, target: slot !== null && slot <= 6 ? (`card${slot}` as PromptTarget) : null, ...(nameKey ? { varKeys: { card: nameKey } } : {}) };
      }
      return def;
    }
    return null;
  }

  private track(i: TickInput): void {
    const tick = i.state.tick;
    for (const e of i.events) {
      if (e.e === 'died' && e.side === i.side) {
        this.deaths.push({ tick, card: e.card, killerKind: e.killerKind, killerCard: e.killerCard });
      } else if (e.e === 'baseDamaged' && e.side === i.side) {
        this.lastBaseHitTick = tick;
      } else if (e.e === 'crumbled' && e.side === i.side) {
        this.crumbles.push(tick);
      }
    }
    this.deaths = this.deaths.filter((d) => tick - d.tick <= ADAPTIVE.windowTicks);
    this.crumbles = this.crumbles.filter((t) => tick - t <= ADAPTIVE.windowTicks);
    const me = i.state.sides[i.side];
    this.powerFullSince = me.powerPpm[0] >= PPM_FULL ? (this.powerFullSince ?? tick) : null;
    this.evolveReadySince = evolveReady(i) ? (this.evolveReadySince ?? tick) : null;
    this.outdatedSince = this.moderniseAffordable(i) ? (this.outdatedSince ?? tick) : null;
  }

  private resetPattern(id: AdaptiveHintId): void {
    const tick = this.lastHintTick;
    if (id === 'turretShredsMelee' || id === 'hold') this.deaths = [];
    if (id === 'crumbling') this.crumbles = [];
    if (id === 'powerReady') this.powerFullSince = tick;
    if (id === 'evolveFirst') this.evolveReadySince = tick;
    if (id === 'modernise') this.outdatedSince = tick;
    this.reported.delete(id);
  }

  private matches(id: AdaptiveHintId, i: TickInput): boolean {
    const tick = i.state.tick;
    const units = i.config.content.units;
    switch (id) {
      case 'crumbling':
        return this.crumbles.length >= ADAPTIVE.crumbleBeats;
      case 'turretShredsMelee': {
        const shred = this.deaths.filter((d) => d.killerKind === 'turret' && units[d.card]?.tags.includes('melee'));
        if (shred.length < ADAPTIVE.deaths) return false;
        // The right advice is a ranged troop (not a support) that outranges the turret doing it (the longest reach among
        // the killers): the one with the longest reach in this age's tray.
        const turrets = i.config.content.turrets;
        let reach = 0;
        for (const d of shred) reach = Math.max(reach, d.killerCard ? (turrets[d.killerCard]?.attack.range ?? 0) : 0);
        const range = (c: CardId): number => Math.max(0, ...(units[c]?.attacks ?? []).map((a) => a.range));
        this.outranger = bestTraySlot(i, (c) => units[c]?.tags.includes('ranged') === true && units[c]?.group !== 'support' && units[c]?.role !== 'support' && range(c) > reach, range);
        if (this.outranger !== null) return true;
        // Else: hold at the line, then push together, where Hold is on the screen and every killer hits one troop a shot.
        // Measured in the sim (docs/reports/cloud-r6-leftovers.md, push 5): against such a turret one push of 8 troops does
        // as well as or better than the same 8 sent 3 s apart (18 of 19 turrets; the Anti-tank Gun 0.6% worse); against a
        // turret that hits several (splash, pierce, chain, a line, a volley) the push often does worse.
        const stanceOn = i.config.training?.stanceEnabled?.[i.side] ?? true;
        return stanceOn && shred.every((d) => d.killerCard !== null && singleTarget(turrets[d.killerCard]?.attack));
      }
      case 'heaviesStopInfantry': {
        if (antiHeavySlot(i) === null) return false;
        const foe = other(i.side);
        const foes: { group: RoleGroup; value: number }[] = [];
        for (const u of i.state.units) {
          const d = u.side === foe && u.hp > 0 ? units[u.card] : undefined;
          if (d) foes.push({ group: d.group, value: d.cost });
        }
        return heavyThreat(foes);
      }
      case 'powerReady': {
        if (this.powerFullSince === null || tick - this.powerFullSince < ADAPTIVE.powerIdleTicks) return false;
        const foe = other(i.side);
        const near = i.state.units.filter((u) => u.side === foe && pOf(u.x, i.side) < LANE_MILLI / 2).length;
        return near >= ADAPTIVE.powerCrowd;
      }
      case 'evolveFirst':
        return this.evolveReadySince !== null && tick - this.evolveReadySince >= ADAPTIVE.evolveIdleTicks;
      case 'buyMount': {
        const me = i.state.sides[i.side];
        const next = i.config.content.economy.mountCosts[me.mountsOwned];
        if (next === undefined || me.mountsOwned >= me.turrets.length) return false;
        const allBuilt = me.turrets.slice(0, me.mountsOwned).every((t) => t !== null);
        return allBuilt && goldOf(i) >= next && tick - this.lastBaseHitTick <= ADAPTIVE.baseHitTicks;
      }
      case 'hold': {
        const me = i.state.sides[i.side];
        const stanceOn = i.config.training?.stanceEnabled?.[i.side] ?? true;
        if (!stanceOn || me.stance !== 'charge') return false;
        const mine = i.state.units.filter((u) => u.side === i.side).length;
        const theirs = i.state.units.filter((u) => u.side !== i.side).length;
        return this.deaths.length >= ADAPTIVE.holdDeaths && theirs > mine;
      }
      case 'modernise':
        return this.outdatedSince !== null && tick - this.outdatedSince >= ADAPTIVE.outdatedTicks && !evolveReady(i);
      case 'trickle':
        return this.reported.has('trickle');
      default:
        return false;
    }
  }

  /** An active turret from an older age whose Modernise (new price − 50% of old) is affordable. */
  /** The mount of the first older-age turret, as a prompt target (only mounts 0 and 1 have one). */
  private outdatedMountTarget(i: TickInput): AdaptiveHintDef['target'] {
    const me = i.state.sides[i.side];
    const ages = i.config.content.ages;
    const now = currentAgeIndex(i);
    const k = me.turrets.findIndex((t) => t !== null && t.state === 'active' && ages[t.age].index < now);
    return k === 0 ? 'mount0' : k === 1 ? 'mount1' : null;
  }

  private moderniseAffordable(i: TickInput): boolean {
    const me = i.state.sides[i.side];
    const content = i.config.content;
    const age = content.formats[i.config.format]?.ages[me.ageIndex];
    const lo = age ? i.config.sides[i.side].loadouts[age] : undefined;
    const newCosts = (lo?.turrets ?? []).flatMap((c) => (c && content.turrets[c] ? [content.turrets[c].cost] : []));
    if (newCosts.length === 0) return false;
    const cheapest = Math.min(...newCosts);
    const gold = goldOf(i);
    const now = currentAgeIndex(i);
    return me.turrets.some((t) => {
      if (!t || t.state !== 'active' || content.ages[t.age].index >= now) return false;
      const old = content.turrets[t.card]?.cost ?? 0;
      return gold >= cheapest - Math.floor((old * content.economy.sellRefundBp) / 10000);
    });
  }
}

/**
 * The global `AgeDef.index` of the side's current age. `SideState.ageIndex` is the position in the
 * format, which differs from the global index when a format skips ages (the tutorial, A17.15 rule 4).
 */
function currentAgeIndex(i: TickInput): number {
  const me = i.state.sides[i.side];
  const content = i.config.content;
  const age = content.formats[i.config.format]?.ages[me.ageIndex];
  return age ? content.ages[age].index : me.ageIndex;
}

/**
 * The tray slot of the player's Anti-heavy card in the current age (the Anti-armor role group), or
 * null. A slot a scripted tray keeps locked (match 1) does not count.
 */
function antiHeavySlot(i: TickInput): number | null {
  return trayRoleSlot(i, (c) => i.config.content.units[c]?.group === 'antiArmor');
}

/** The turret hint's line when no troop outranges the turret (hold, then push together). */
export const TURRET_HOLD_KEY = 'tutorial.hint.turretHold';

/** The attack hits one troop a shot: no splash, pierce, chain, line, volley or extra targets. */
function singleTarget(a: { splashRadius?: number; pierce?: unknown; chain?: unknown; line?: unknown; maxTargets?: number; volley?: number } | undefined): boolean {
  return a !== undefined && !a.splashRadius && !a.pierce && !a.chain && !a.line && (a.maxTargets ?? 1) <= 1 && (a.volley ?? 1) <= 1;
}

/** The tray slot in the current age whose card passes `fits` with the highest `score` (the first on a tie), or null. */
function bestTraySlot(i: TickInput, fits: (card: string) => boolean, score: (card: string) => number): number | null {
  let best: number | null = null;
  let top = -Infinity;
  for (const slot of traySlots(i)) {
    const c = trayUnit(i, slot);
    if (!c || !fits(c)) continue;
    const v = score(c);
    if (v > top) {
      top = v;
      best = slot;
    }
  }
  return best;
}

/** The card in a tray slot of the current age's loadout, or null. */
function trayUnit(i: TickInput, slot: number): string | null {
  const age = i.config.content.formats[i.config.format]?.ages[i.state.sides[i.side].ageIndex];
  return i.config.sides[i.side].loadouts[age ?? 'stone']?.units[slot] ?? null;
}

/** The current age's tray slots the player can use (a scripted tray keeps some locked). */
function traySlots(i: TickInput): number[] {
  const age = i.config.content.formats[i.config.format]?.ages[i.state.sides[i.side].ageIndex];
  const n = i.config.sides[i.side].loadouts[age ?? 'stone']?.units.length ?? 0;
  const tray = age ? i.config.training?.trays?.[age] : undefined;
  return Array.from({ length: n }, (_, k) => k).filter((k) => !tray || tray.includes(k));
}

/** The first tray slot in the current age whose card passes `fits`, or null; a slot a scripted tray keeps locked does not count. */
function trayRoleSlot(i: TickInput, fits: (card: string) => boolean): number | null {
  for (const slot of traySlots(i)) {
    const c = trayUnit(i, slot);
    if (c && fits(c)) return slot;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// First-seen signature captions (DESIGN A18.17.9, queue items 51 and 52; F1, PLAN 10.3 F1-UI)
// ---------------------------------------------------------------------------------------------

/**
 * The families with a first-seen caption (A18.17.9; F1: Hardened and the stagger; drop 2, PLAN-2 6.5: a Sapper
 * surfacing at your gate, Focus, Burn, Overrun, the Firing Line and the Square). The Square is a formation, not a
 * family: its caption has the same shape and rules.
 */
export const SIG_CAPTION_FAMILIES = [
  'momentum',
  'cover',
  'raider',
  'aimedShot',
  'testudo',
  'hardened',
  'shove',
  'tunnel',
  'focus',
  'burn',
  'overrun',
  'firingLine',
  'square',
  // drop 3 (A18.17.18, PLAN-3 6.8)
  'fuse',
  'dive',
  // the strafe's line counts apart from the bomb's (a player who met the bomb first still learns a strafe cannot be walked off)
  'diveStrafe',
  'coverHardlight',
  'sunderPulse',
  'primed',
] as const;
export type SigCaptionFamily = (typeof SIG_CAPTION_FAMILIES)[number];

/**
 * Captions that cannot wait for a calm screen (drop 2): a Sapper surfacing at your gate is shown on its telegraph, so
 * the player can still answer it. It skips the calm and the rest between captions, replaces a caption on screen, and
 * waits only as long as the telegraph lasts; one not shown by then is dropped (the next surfacing shows it), and none
 * carries to the next match. Drop 3's warnings take the same path (A18.17.18, PLAN-3 6.8), each waiting no longer than
 * the player can still answer: a charge stuck on one of the player's troops until its blast tick, an enemy dive until
 * its landing tick, a Sunder pulse while its mark lasts.
 */
const URGENT: ReadonlySet<SigCaptionFamily> = new Set<SigCaptionFamily>(['tunnel', 'fuse', 'dive', 'diveStrafe', 'sunderPulse']);

/**
 * The most a troop may cost to count as a bait for the primed caption (drop 3): the price of an age's cheapest
 * trained card (50 for its Infantry, 75 for its Ranged); summons and decoys cost nothing, so they always count.
 */
export const PRIMED_BAIT_GOLD = 75;
/** The most troops of the player's a spent cycle may reach and still count as spent on a bait. */
export const PRIMED_BAIT_MAX = 2;

/**
 * The A8 limits of a first-seen caption: one at a time, 5 s on screen; one met while the screen is busy waits up to
 * 15 s; a tutorial prompt keeps the screen busy while it is due and for 10 s after it showed (F1); a caption that gave
 * way to another text within 2 s of showing goes back in the queue.
 */
export const SIG_CAPTION = { showTicks: sec(5), waitTicks: sec(15), quietTicks: sec(10), requeueTicks: sec(2), urgentWaitTicks: sec(1.5) } as const;

/**
 * What a drop-3 caption is about, so the bubble can keep clear of it on screen (REVIEW-D3V: the Dive warning covered
 * the plane it told the player to shoot down): the troops it names (the diver, the charge's carrier and planter, the
 * pulse's source, the glinting troop, the hardlight wall) and the lane points it marks (the locked shadow or strip, the
 * pulse's ring), each a world x in milli-lu with its half width in lu. The battle turns them into screen rects.
 */
export interface CaptionSubject {
  ids: readonly number[];
  points: readonly { x: number; halfLu: number }[];
}

/** A caption on screen: its id (also its count's key in `SaveDoc.tutorial.hintsShown`), its text and what it is about. */
export interface SignatureCaption {
  id: string;
  family: SigCaptionFamily;
  textKey: string;
  subject?: CaptionSubject;
}

/** A caption still waiting when a match ends: it carries to the next match (F1). */
export interface WaitingCaption {
  family: SigCaptionFamily;
  textKey: string;
}

/** What else teaches on screen, as the battle sees it each tick. */
export interface CaptionGate {
  /** Another teaching text is on screen now (a scripted beat, an adaptive hint, a HUD hint): a caption waits, and one on screen gives way. */
  otherOnScreen: boolean;
  /** No tutorial prompt is due and none showed in the last 10 s: a caption may start. */
  calm: boolean;
  /**
   * One of the HUD's big moment banners is up (Overdrive, an evolve, a phase, blocked at their gate; REVIEW-D3V): no
   * caption starts, an urgent one included (it waits as long as its moment lasts), and one on screen gives way as it
   * does to another text (back in the queue if it was hardly read; an urgent one waits there only until its `until`).
   */
  moment?: boolean;
  /**
   * Whether a troop is in the camera's view now (R2F, UI S3-6: a waiting Cover caption once showed with no shield troop
   * in view). An event counts only while a troop it is about is in view, and a caption starts only while a troop of its
   * family is (a carried one waits for that; a fresh one within its 15 s). The urgent warnings skip both: they warn
   * about the player's gate and lane wherever the camera is. Absent (a run without a view): every troop is in view.
   */
  inView?: (id: number) => boolean;
}

export interface SignatureCaptionsOptions {
  /** The profile's counts (`SaveDoc.tutorial.hintsShown`). */
  shown?: Record<string, number>;
  /**
   * The scripted training match (match 1, F1): no caption shows; the families met queue without a time limit and
   * carry to the next match (`waiting()`), so match 1 stays about its own lessons.
   */
  quiet?: boolean;
  /** Captions carried from the last match: each shows at the first calm moment once its family is on the field. */
  carried?: readonly WaitingCaption[];
}

/** The count key (and prompt id) of a family's caption. */
export function sigCaptionId(family: SigCaptionFamily): string {
  return `sig.${family}`;
}

/** The text of a family's caption (`hint.sig.<family>`, tutorial.en.json; the stagger's family id is `shove`). */
export function sigCaptionKey(family: SigCaptionFamily): string {
  return `hint.sig.${family}`;
}

/** The raider caption's second trigger (F1): the first enemy Plunder against the player. */
export const SIG_PLUNDER_KEY = 'hint.sig.raiderPlunder';

/**
 * The Dive caption's text for a strafe (drop 3): the Strafer marks a dotted strip and a strafe cannot be walked off, so
 * its line differs from the bomb's, and it is its own caption (`sig.diveStrafe`), counted apart from the bomb's.
 */
export const SIG_DIVE_STRAFE_KEY = 'hint.sig.diveStrafe';

/**
 * Drop 3's own lines for three shared captions (PLAN-3 2.9: a caption a drop-3 card fires must be true for it), chosen
 * by the card's data, so drop 1's and drop 2's lines stay as they are: a run-up charger that pushes nobody
 * (`chargeSpeedBp` with knockback 0, the Tankette's tracked rush: no spears in its age; a slow or a stop ends it), an overrunner that
 * tramples small troops only (the Board Bandit), and a stagger on a splash shell (the Assault Gun: no blow, and it
 * spoils an aim too).
 */
export const SIG_DROP3_KEYS = { momentum: 'hint.sig.momentumRush', overrun: 'hint.sig.overrunSmall', shove: 'hint.sig.shoveShell' } as const;

/** The content's cards by what can fire a caption, found once per match. */
interface CaptionTraits {
  aim: ReadonlySet<string>;
  hardened: ReadonlySet<string>;
  family: ReadonlyMap<string, SigCaptionFamily>;
  /** Cards with the line role (A18.17.5: the Firing Line and the Square). */
  line: ReadonlySet<string>;
  /** Drop 3: cards with hardlight Cover. */
  hardlight: ReadonlySet<string>;
  /** Drop 3: cards whose Time Stop pulse marks instead of stunning, with the ticks the mark lasts. */
  pulse: ReadonlyMap<string, number>;
  /** Drop 3: primed cards, with the reach of their cycle in milli-lu (the EMP's or the pulse's radius; a dive's from its event). */
  primed: ReadonlyMap<string, number>;
  /** Drop 3: primed cards, with the ticks their cycle takes to come round (the glint waits no longer). */
  cycle: ReadonlyMap<string, number>;
  /** Drop 3: the pulse cards' ring radius in lu (the warning's subject). */
  ring: ReadonlyMap<string, number>;
  /** Drop 3's own lines (`SIG_DROP3_KEYS`): the cards whose Momentum, Overrun or stagger they describe. */
  rush: ReadonlySet<string>;
  smallOverrun: ReadonlySet<string>;
  shellStagger: ReadonlySet<string>;
}

interface Waiting {
  family: SigCaptionFamily;
  textKey: string;
  /** The tick it started waiting (a carried one waits without limit). */
  tick: number;
  carried: boolean;
  /** A carried caption's family did its thing in this match (its event, in view): it may show (drop1-recheck item 1). */
  armed?: boolean;
  /**
   * Drop 3's urgent warnings: the tick the moment it warns about is over (a blast, a landing, a mark's end); the glint:
   * the tick its cycle can be lit again (it shows next to a bait or not at all).
   */
  until?: number;
  subject?: CaptionSubject;
}

/**
 * The first-seen captions of the signature families (A18.17.9): the first time a player meets a Momentum charge, a
 * shield stopping shots (Cover, the Shield Wall), a raider running past a shooter or plundering their gold, an aimed
 * shot, a closing testudo, a Hardened troop shrugging off a small hit or a stagger swing, on either side, one line in
 * the copy guide's template explains it ("Momentum: a running start makes its first hit deal double. Braced spears
 * stop it."). Each shows once per profile (its count persists in `SaveDoc.tutorial.hintsShown` under
 * `sig.<family>`), one at a time, for 5 s.
 *
 * Never two teaching texts at once (F1): a caption waits while another text is on screen and starts only when the
 * screen is calm (no tutorial prompt due, none in the last 10 s, and 10 s since the last caption left); one met then
 * waits up to 15 s, and one still waiting when the match ends carries to the next (`waiting()`). The scripted training
 * match shows none (`quiet`).
 *
 * Drop 2 adds a Sapper surfacing at the player's gate (urgent: shown on its telegraph, see `URGENT`), Focus from its
 * second hit in a row, a troop catching fire (Burn), a troop trampled (Overrun), and the Firing Line and the Square
 * forming. Drop 3 adds an enemy charge stuck on the player's troop (Fuse), an enemy dive's shadow or strip (Dive), a
 * Sunder pulse (all three urgent), a hardlight wall stopping shots or switched off, and an enemy's primed cycle spent on
 * a bait.
 *
 * Fired by the sim's events only, so only signature content can fire one (live content emits none of these events,
 * has no Hardened, stagger, aimed, focus or burning attack and no tunneler, A18.17.13). Pure and deterministic over
 * the tick input.
 */
export class SignatureCaptions {
  private readonly counts: Record<string, number>;
  private readonly quiet: boolean;
  private readonly pending: Waiting[] = [];
  /** The caption on screen; `warnUntil` is its warning's `until` (kept if it goes back in the queue). */
  private current: { caption: SignatureCaption; since: number; until: number; warnUntil?: number } | null = null;
  /** The tick the last caption left the screen: the next one rests SIG_CAPTION.quietTicks after it. */
  private lastEnd = -SIG_CAPTION.quietTicks;
  /** The match's first clash happened (a troop attacked or died): from then a carried caption may show. */
  private clashed = false;
  /** The player tapped the caption away (its tick is the next update's). */
  private dismissed = false;
  /** The cards of the match's content by caption trait, found once. */
  private traits: CaptionTraits | null = null;

  constructor(o: SignatureCaptionsOptions = {}) {
    this.counts = {};
    this.quiet = o.quiet === true;
    for (const f of SIG_CAPTION_FAMILIES) {
      const n = o.shown?.[sigCaptionId(f)];
      if (n !== undefined) this.counts[sigCaptionId(f)] = n;
    }
    for (const c of o.carried ?? []) {
      if (!SIG_CAPTION_FAMILIES.includes(c.family) || this.seen(c.family) || this.pending.some((p) => p.family === c.family)) continue;
      this.pending.push({ family: c.family, textKey: c.textKey, tick: 0, carried: true });
    }
  }

  /** The caption on screen, or null. */
  get caption(): SignatureCaption | null {
    return this.current?.caption ?? null;
  }

  /** A caption shows or waits: the battle asks the HUD's state only then. */
  get active(): boolean {
    return this.current !== null || this.pending.length > 0;
  }

  /** Shows per caption id (only the captions' own keys, so merging never undoes the director's counts). */
  shown(): Record<string, number> {
    return { ...this.counts };
  }

  /**
   * The captions still waiting, for the next match (F1: a caption met late, or in the training match, is not lost).
   * An urgent one, or a glint, is about the moment it was met, so it stays behind (the next bait brings the glint back).
   */
  waiting(): WaitingCaption[] {
    return this.pending.filter((p) => !URGENT.has(p.family) && p.until === undefined).map((p) => ({ family: p.family, textKey: p.textKey }));
  }

  /** The player dismissed the caption (a tap on the bubble). Returns its id, or null. */
  dismiss(): string | null {
    const id = this.current?.caption.id ?? null;
    if (id !== null) this.dismissed = true;
    this.current = null;
    return id;
  }

  /**
   * Feeds one tick, with what else teaches on screen (`gate`). Returns the caption to show now and the id of the one
   * that ended this tick (its time is up, it was tapped away, or it gave way to another text).
   */
  update(i: TickInput, gate: CaptionGate): { show: SignatureCaption | null; ended: string | null } {
    const tick = i.state.tick;
    if (this.dismissed) {
      this.dismissed = false;
      this.lastEnd = tick;
    }
    for (const e of i.events) {
      if (e.e === 'attackStarted' || e.e === 'died') this.clashed = true;
      const met = this.met(e, i);
      if (met === null || this.seen(met.family) || this.current?.caption.family === met.family) continue;
      // met off screen: it does not count (the next one in view does); a warning counts wherever it happens
      if (gate.inView && !URGENT.has(met.family) && !this.eventInView(e, gate.inView)) continue;
      // met again while it waits: its wait starts over (it still says what it met first; a warning waits for the later moment)
      const same = this.pending.find((p) => p.family === met.family);
      if (same) {
        same.tick = same.carried ? same.tick : tick;
        if (same.carried) same.armed = true;
        if (same.until !== undefined && met.until !== undefined && met.until >= same.until) {
          same.until = met.until;
          if (met.subject) same.subject = met.subject;
        }
      } else this.pending.push({ ...met, tick, carried: false });
    }
    if (!this.quiet) {
      for (let k = this.pending.length - 1; k >= 0; k -= 1) {
        const p = this.pending[k]!;
        const wait = URGENT.has(p.family) ? SIG_CAPTION.urgentWaitTicks : SIG_CAPTION.waitTicks;
        if (p.until !== undefined ? tick >= p.until : !p.carried && tick - p.tick > wait) this.pending.splice(k, 1);
      }
    }
    let ended: string | null = null;
    const cur = this.current;
    // an urgent caption (a Sapper's telegraph) replaces a calmer one on screen
    // (a HUD moment banner holds every new caption back, urgent ones too, and cuts one on screen as another text does)
    const busy = gate.otherOnScreen || gate.moment === true;
    const urgent = this.quiet || busy ? -1 : this.pending.findIndex((p) => URGENT.has(p.family));
    if (cur && (tick >= cur.until || busy || (urgent >= 0 && !URGENT.has(cur.caption.family)))) {
      ended = cur.caption.id;
      this.current = null;
      // gave way within 2 s of showing: it was hardly read, so it goes back in the queue and does not count (nor does
      // it start the rest before the next caption; the text that cut it in keeps the screen busy by itself)
      // (a warning keeps its subject and its `until`: it waits only while the moment it warns of lasts)
      const back = cur.warnUntil === undefined || tick < cur.warnUntil;
      if (tick < cur.until && tick - cur.since < SIG_CAPTION.requeueTicks && back) {
        this.counts[cur.caption.id] = Math.max(0, (this.counts[cur.caption.id] ?? 1) - 1);
        const { family, textKey, subject } = cur.caption;
        this.pending.unshift({ family, textKey, tick, carried: false, ...(cur.warnUntil !== undefined ? { until: cur.warnUntil } : {}), ...(subject ? { subject } : {}) });
      } else this.lastEnd = tick;
    }
    if (urgent >= 0 && !this.current) {
      // the urgent caption skips the calm and the rest (`urgent` counted the queue before a cut caption went back in)
      return { show: this.start(this.pending.findIndex((p) => URGENT.has(p.family)), tick), ended };
    }
    if (this.quiet || this.current || busy || !gate.calm || tick - this.lastEnd < SIG_CAPTION.quietTicks) return { show: null, ended };
    // a caption starts only while a troop of its family is in view (a carried one waits for that; a fresh one waits
    // within its 15 s, and one whose family no card holds, a drop's own line, starts as it did)
    // (drop1-recheck item 1: a carried caption also waits for its family's event or the match's first clash, so match 2
    // does not open on a Stagger line 7 s in, before any fight)
    const k = this.pending.findIndex((p) =>
      p.carried ? (p.armed === true || this.clashed) && this.onField(p.family, i, gate.inView) : !gate.inView || !this.held(p.family, i) || this.onField(p.family, i, gate.inView),
    );
    if (k < 0) return { show: null, ended };
    return { show: this.start(k, tick), ended };
  }

  /** Shows the pending caption at `k` from `tick` on (it counts at once). */
  private start(k: number, tick: number): SignatureCaption {
    const next = this.pending.splice(k, 1)[0]!;
    const id = sigCaptionId(next.family);
    this.counts[id] = (this.counts[id] ?? 0) + 1;
    const caption: SignatureCaption = { id, family: next.family, textKey: next.textKey, ...(next.subject ? { subject: next.subject } : {}) };
    this.current = { caption, since: tick, until: tick + SIG_CAPTION.showTicks, ...(next.until !== undefined ? { warnUntil: next.until } : {}) };
    return caption;
  }

  private seen(f: SigCaptionFamily): boolean {
    return (this.counts[sigCaptionId(f)] ?? 0) > 0;
  }

  /**
   * The caption an event can fire (its family, text and, for a drop-3 warning or the glint, the tick it is over and
   * what it is about), or null.
   */
  private met(e: SimEvent, i: TickInput): { family: SigCaptionFamily; textKey: string; until?: number; subject?: CaptionSubject } | null {
    const f = this.familyOf(e, i);
    if (f === null) return null;
    const until = this.untilOf(f, e, i);
    const subject = this.subjectOf(f, e, i);
    return { family: f, textKey: this.textOf(f, e, i), ...(until !== undefined ? { until } : {}), ...(subject ? { subject } : {}) };
  }

  /** A caption's line: the raider's second trigger (gold leaving the player says why), drop 3's own lines, else the family's. */
  private textOf(f: SigCaptionFamily, e: SimEvent, i: TickInput): string {
    if (e.e === 'plundered') return SIG_PLUNDER_KEY;
    const t = this.traitsOf(i);
    const card = (id: number): string | undefined => i.state.units.find((x) => x.id === id)?.card;
    if (f === 'momentum' && e.e === 'charged' && t.rush.has(card(e.id) ?? '')) return SIG_DROP3_KEYS.momentum;
    if (f === 'overrun' && e.e === 'trampled' && t.smallOverrun.has(card(e.by) ?? '')) return SIG_DROP3_KEYS.overrun;
    if (f === 'shove' && e.e === 'attackStarted' && t.shellStagger.has(card(e.id) ?? '')) return SIG_DROP3_KEYS.shove;
    return sigCaptionKey(f);
  }

  /** What a drop-3 caption is about (the bubble keeps clear of it), or undefined. */
  private subjectOf(f: SigCaptionFamily, e: SimEvent, i: TickInput): CaptionSubject | undefined {
    if (e.e === 'fuse') return { ids: [e.id, e.by], points: [{ x: e.x, halfLu: 0 }] };
    if (e.e === 'dive') return { ids: [e.id], points: [{ x: e.x, halfLu: e.halfLu }] };
    if (f === 'sunderPulse' && e.e === 'abilityUsed') {
      const u = i.state.units.find((x) => x.id === e.id);
      return { ids: [e.id], points: [{ x: e.x, halfLu: u ? (this.traitsOf(i).ring.get(u.card) ?? 0) : 0 }] };
    }
    if (f === 'primed' && e.e === 'primed') return { ids: [e.id], points: [] };
    if (f === 'coverHardlight') {
      if (e.e === 'hardlight') return { ids: [e.id], points: [] };
      if (e.e === 'glanced') return { ids: [e.by], points: [] };
      if (e.e === 'formed') return { ids: [...e.ids], points: [] };
    }
    return undefined;
  }

  /**
   * Drop 3's warnings: the tick the moment is over (the blast, the landing, the mark's end). The glint: the tick its
   * cycle can come round again (REVIEW-D3V N1: shown 15 s after its bait, it could sit beside a lit glint).
   */
  private untilOf(f: SigCaptionFamily, e: SimEvent, i: TickInput): number | undefined {
    if (f === 'fuse' && e.e === 'fuse') return e.blastTick;
    if ((f === 'dive' || f === 'diveStrafe') && e.e === 'dive') return e.impactTick;
    if (f === 'primed' && e.e === 'primed') {
      const u = i.state.units.find((x) => x.id === e.id);
      return i.state.tick + Math.min(SIG_CAPTION.waitTicks, u ? (this.traitsOf(i).cycle.get(u.card) ?? SIG_CAPTION.waitTicks) : SIG_CAPTION.waitTicks);
    }
    if (f === 'sunderPulse' && e.e === 'abilityUsed') {
      const u = i.state.units.find((x) => x.id === e.id);
      return i.state.tick + (u ? (this.traitsOf(i).pulse.get(u.card) ?? 0) : 0);
    }
    return undefined;
  }

  /**
   * Drop 3's primed caption: an enemy primed card spent its cycle (`primed` off) on a bait, at most two of the player's
   * troops, each costing at most 75 gold (summons and decoys always count), inside its reach: the locked dive's strip
   * or circle (this tick's `dive` telegraph, else the diver's locked point), or the EMP's or the pulse's radius.
   */
  private spentOnBait(e: Extract<SimEvent, { e: 'primed' }>, i: TickInput): boolean {
    if (e.on) return false;
    const u = i.state.units.find((x) => x.id === e.id);
    if (!u || u.side === i.side) return false;
    const reach = this.traitsOf(i).primed.get(u.card);
    if (reach === undefined) return false;
    const dive = i.events.find((d): d is Extract<SimEvent, { e: 'dive' }> => d.e === 'dive' && d.id === e.id && d.phase === 'telegraph');
    const at = dive ? dive.x : (u.diveAt?.x ?? u.x);
    const half = dive ? dive.halfLu * 1000 : reach;
    if (half <= 0) return false;
    const units = i.config.content.units;
    const near = i.state.units.filter((x) => x.side === i.side && x.hp > 0 && !x.fort && Math.abs(x.x - at) <= half);
    return near.length > 0 && near.length <= PRIMED_BAIT_MAX && near.every((x) => x.summoned || (units[x.card]?.cost ?? 0) <= PRIMED_BAIT_GOLD);
  }

  /** The family whose caption an event can fire, or null. */
  private familyOf(e: SimEvent, i: TickInput): SigCaptionFamily | null {
    switch (e.e) {
      case 'charged':
        return e.on ? 'momentum' : null;
      case 'glanced':
        if (e.kind === 'testudo') return 'testudo';
        if (e.kind !== 'cover' && e.kind !== 'shieldWall') return null;
        // drop 3: a hardlight wall has its own caption (the EMP Saboteur's switch)
        return this.isHardlight(e.by, i) ? 'coverHardlight' : 'cover';
      case 'formed':
        // drop 2: the Firing Line and the Square have their own captions
        if (e.kind === 'firingLine' || e.kind === 'square') return e.kind;
        if (e.kind === 'shieldWall') return e.ids[0] !== undefined && this.isHardlight(e.ids[0], i) ? 'coverHardlight' : 'cover';
        return e.kind === 'testudo' ? 'testudo' : null;
      case 'hardlight':
        // drop 3: a hardlight wall switched off by an EMP, on either side
        return e.on ? null : 'coverHardlight';
      case 'fuse': {
        // drop 3: an enemy charge stuck on one of the player's troops, warned on its fuse (a player's own needs no warning)
        if (e.phase !== 'stuck') return null;
        const u = i.state.units.find((x) => x.id === e.id);
        return u && u.side === i.side ? 'fuse' : null;
      }
      case 'dive': {
        // drop 3: an enemy diver locking its point, warned while its shadow or strip is down
        if (e.phase !== 'telegraph') return null;
        const u = i.state.units.find((x) => x.id === e.id);
        return u && u.side !== i.side ? (e.shape === 'strafe' ? 'diveStrafe' : 'dive') : null;
      }
      case 'abilityUsed': {
        // drop 3: a Sunder pulse (a Time Stop that marks), either side's: strike now, or bait the next one
        if (e.ability !== 'timeStop') return null;
        const u = i.state.units.find((x) => x.id === e.id);
        return u && this.traitsOf(i).pulse.has(u.card) ? 'sunderPulse' : null;
      }
      case 'primed':
        return this.spentOnBait(e, i) ? 'primed' : null;
      case 'tunnel': {
        // drop 2: an enemy Sapper surfacing at the player's gate, on its telegraph (a player's own needs no warning)
        if (e.phase !== 'surfacing') return null;
        const u = i.state.units.find((x) => x.id === e.id);
        return u && u.side !== i.side ? 'tunnel' : null;
      }
      case 'trampled':
        return 'overrun';
      case 'statusApplied':
        return e.kind === 'burn' ? 'burn' : null;
      case 'raidPast':
        return 'raider';
      case 'plundered':
        // the first enemy Plunder against the player (the player's own raiders' gold needs no caption)
        return e.from === i.side ? 'raider' : null;
      case 'testudo':
        return e.phase === 'closing' || e.phase === 'closed' ? 'testudo' : null;
      case 'attackStarted': {
        if (e.shove === true) return 'shove';
        // drop 2: Focus from its second hit in a row on one target (the first is a plain blow)
        if (e.focus !== undefined) return e.focus >= 2 ? 'focus' : null;
        if (e.attackIndex !== 0 || e.windupTicks <= 0 || this.seen('aimedShot')) return null;
        const t = this.traitsOf(i);
        if (t.aim.size === 0) return null;
        const u = i.state.units.find((x) => x.id === e.id);
        return u && t.aim.has(u.card) ? 'aimedShot' : null;
      }
      case 'hit': {
        // a small blow by a troop or a turret on a Hardened troop (a heavy one lands as usual)
        if (e.heavy || e.burn === true || (e.sourceKind !== 'unit' && e.sourceKind !== 'turret') || this.seen('hardened')) return null;
        const t = this.traitsOf(i);
        if (t.hardened.size === 0) return null;
        const u = i.state.units.find((x) => x.id === e.targetId);
        return u && t.hardened.has(u.card) ? 'hardened' : null;
      }
      default:
        return null;
    }
  }

  /** The troop `id` holds a hardlight Cover. */
  private isHardlight(id: number, i: TickInput): boolean {
    const t = this.traitsOf(i);
    if (t.hardlight.size === 0) return false;
    const u = i.state.units.find((x) => x.id === id);
    return u !== undefined && t.hardlight.has(u.card);
  }

  /**
   * A unit of the family stands on the field (either side; the Square's: a line troop; drop 3's hardlight wall and
   * primed caption: a hardlight or primed card; Hardened and the aimed shot: a card with the trait), and, with a view,
   * in view (R2F, UI S3-6): a carried caption shows only then.
   */
  private onField(f: SigCaptionFamily, i: TickInput, inView?: (id: number) => boolean): boolean {
    const t = this.traitsOf(i);
    return i.state.units.some((u) => this.ofFamily(f, u.card, t) && (!inView || inView(u.id)));
  }

  /** The card fires `f`'s caption by what it is (its family, or the trait the caption is about). */
  private ofFamily(f: SigCaptionFamily, card: string, t: CaptionTraits): boolean {
    if (f === 'square') return t.line.has(card);
    if (f === 'coverHardlight') return t.hardlight.has(card);
    if (f === 'primed') return t.primed.has(card);
    if (f === 'hardened' && t.hardened.has(card)) return true;
    if (f === 'aimedShot' && t.aim.has(card)) return true;
    return t.family.get(card) === f;
  }

  /** Some card of the match's content belongs to `f` (a caption only another card's line fires has none on the field). */
  private held(f: SigCaptionFamily, i: TickInput): boolean {
    const t = this.traitsOf(i);
    return Object.keys(i.config.content.units).some((card) => this.ofFamily(f, card, t));
  }

  /** A troop the event is about is in view: the charger, the shield and its target, the formation, the raider and the shooter it passed, the trampler and its victim, the burning troop, the attacker, the Hardened troop. */
  private eventInView(e: SimEvent, inView: (id: number) => boolean): boolean {
    switch (e.e) {
      case 'glanced':
        return inView(e.by) || inView(e.id);
      case 'formed':
        return e.ids.some((id) => inView(id));
      case 'raidPast':
        return inView(e.id) || inView(e.pastId);
      case 'trampled':
        return inView(e.id) || inView(e.by);
      case 'hit':
        return inView(e.targetId);
      case 'charged':
      case 'hardlight':
      case 'testudo':
      case 'statusApplied':
      case 'attackStarted':
      case 'plundered':
      case 'primed':
        return inView(e.id);
      default:
        return true;
    }
  }

  private traitsOf(i: TickInput): CaptionTraits {
    if (!this.traits) {
      const aim = new Set<string>();
      const hardened = new Set<string>();
      const family = new Map<string, SigCaptionFamily>();
      const line = new Set<string>();
      const hardlight = new Set<string>();
      const pulse = new Map<string, number>();
      const primed = new Map<string, number>();
      const cycle = new Map<string, number>();
      const ring = new Map<string, number>();
      const rush = new Set<string>();
      const smallOverrun = new Set<string>();
      const shellStagger = new Set<string>();
      for (const u of Object.values(i.config.content.units)) {
        if (u.attacks.some((a) => a.shove !== undefined && (a.splashRadius ?? 0) > 0)) shellStagger.add(u.id);
        if (u.attacks[0]?.aim === true) aim.add(u.id);
        if (u.abilities.some((a) => a.kind === 'hardened')) hardened.add(u.id);
        if (u.formation === 'line') line.add(u.id);
        let reach = 0;
        let every = 0;
        for (const a of u.abilities) {
          // a run-up charger that pushes nobody: drop 3's tracked rush (its first hit is a shell; drops 1 and 2 knock back 30)
          if (a.kind === 'firstHitBonus' && (a.chargeSpeedBp ?? 0) > 0 && a.knockback === 0) rush.add(u.id);
          if (a.kind === 'overrun' && a.maxSize === 'small') smallOverrun.add(u.id);
          if (a.kind === 'emp' || a.kind === 'timeStop' || a.kind === 'dive') every = Math.max(every, a.everyMs);
          if (a.kind === 'cover' && a.hardlight === true) hardlight.add(u.id);
          if (a.kind === 'timeStop' && a.statuses && a.statuses.length > 0) {
            const ms = Math.max(...a.statuses.map((s) => s.durationMs));
            pulse.set(u.id, Math.ceil((ms * TICKS_PER_SEC) / 1000));
            ring.set(u.id, a.radius);
          }
          if (a.kind === 'emp' || a.kind === 'timeStop') reach = Math.max(reach, a.radius * 1000);
        }
        if (u.signature?.primed === true) {
          primed.set(u.id, reach);
          if (every > 0) cycle.set(u.id, Math.ceil((every * TICKS_PER_SEC) / 1000));
        }
        const f = u.signature?.family;
        if (f && (SIG_CAPTION_FAMILIES as readonly string[]).includes(f)) family.set(u.id, f as SigCaptionFamily);
      }
      this.traits = { aim, hardened, family, line, hardlight, pulse, primed, cycle, ring, rush, smallOverrun, shellStagger };
    }
    return this.traits;
  }
}
