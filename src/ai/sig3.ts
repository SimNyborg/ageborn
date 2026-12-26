/**
 * The bots' drop-3 signature rules (DESIGN A18.17.18 "The AI", docs/signatures/PLAN-3.md 6.5): Fuse, Dive, hardlight
 * Cover and the EMP switch, heal tags, the overrunners' base-threat read and the primed cycles (the Dive Bomber, the
 * Strafer, the EMP Saboteur, the Clock Titan and the Sky Hermit).
 *
 * Same commands and public information as a player (A7.1): every rule reads a card's drop-3 facts (`SigCard.fuse`,
 * `.dive`, `.hardlight`, `.empSwitch`, `.healTags`, `.overrunSize`, `.primed`, `.timeStop`, `.pulse`; never a card id)
 * or the sim's drop-3 reports on the lane (`SeenUnit.fuse`, `.diving`, `.coverOff`, `.primed`). Live, drop-1 and
 * drop-2 content carry none of them (`CardBook.sig3Active` false), so no rule here moves a score or a decision there
 * (A18.17.13; `test/signatures.live.test.ts` and the earlier drops' AI tests stay unchanged).
 *
 * Every rule keeps the stance gap (`AI_STANCE_GAP_TICKS`), the 300 ms reaction floor, the decision interval and the
 * snapshot delay: a stance rule only offers a command while `View.stanceReady`, and the timing reads below count the
 * command from the tick after the decision (the ledger's rule). No raid guard (A18.17.11).
 *
 * Money in milli-gold, distances in milli-lu (the bot's frame: 0 at its own gate), scores in bp, time in ticks.
 */
import type { CardId, Tag } from '@/contracts';
import { BP, MILLI, TICKS_PER_SECOND } from '@/core';
import type { BotAction } from './actions';
import { AI_STANCE_GAP_TICKS, type CardBook, type UnitCard } from './book';
import type { CounterSample } from './counters';
import { isShooter } from './signatures';
import type { TierParams } from './tiers';
import type { SeenUnit, View } from './view';

/** The rules are on for this content: a card carries a drop-3 fact (A18.17.13; false on live, drop-1 and drop-2 content). */
export function sig3On(book: CardBook): boolean {
  return book.sig3Active;
}

const SIZE_RANK: Readonly<Record<UnitCard['size'], number>> = { small: 0, medium: 1, large: 2, huge: 3 };

function dist(a: number, b: number): number {
  return a > b ? a - b : b - a;
}

// ---------------------------------------------------------------------------------------------
// Fuse (III+: "the Sticky Bomber trains with or after a front, never alone"; V+: the planter in a power's value)

/** A planter trained with no front scores this much less (III+): alone it walks into the hulls' guns and dies first. */
export const FUSE_ALONE_PENALTY = 8000;

/** A card that fronts a planter: a ground troop that fights in the lane (no support, no other planter, no air or fort). */
export function frontCard(c: UnitCard | undefined): boolean {
  return c !== undefined && !c.air && c.fort === null && c.group !== 'support' && c.sig?.fuse !== true;
}

/** The bot has a front for a planter: a fronting troop on the lane, or a fronting card in the queue ("with or after"). */
export function fuseFront(v: Pick<View, 'mine' | 'queue'>, book: CardBook): boolean {
  if (v.mine.some((m) => frontCard(m.def))) return true;
  return v.queue.some((c) => frontCard(book.units[c]));
}

/** A planter's train bonus (III+): {@link FUSE_ALONE_PENALTY} less without a front, else 0. */
export function fuseTrainBonus(c: UnitCard, v: Pick<View, 'mine' | 'queue'>, book: CardBook): number {
  return c.sig?.fuse === true && !fuseFront(v, book) ? -FUSE_ALONE_PENALTY : 0;
}

/**
 * The enemies that planted a charge still pending on one of the bot's units (`SeenUnit.fuse.by`, public: the spark on
 * the hull points at its thrower). Stopping one of them before the blast tick makes a dud (A18.17.18).
 */
export function planterIds(v: Pick<View, 'mine' | 'obs'>): Set<number> {
  const out = new Set<number>();
  for (const m of v.mine) if (m.fuse && m.fuse.tick > v.obs.tick) out.add(m.fuse.by);
  return out;
}

/** A planter with a pending charge counts this much in a power's value (V+, A18.17.18 "Estimates"). */
export const PLANTER_POWER_BP = 15000;

// ---------------------------------------------------------------------------------------------
// Dive (the estimate; III+: anti-air against a scouted diver; V+: no Hold to form up under a diver without anti-air;
// VII+: break the hold under a locked bomb)

/** A diver in its telegraph counts this much of its value in the pressure sum when own troops stand under its point. */
export const DIVE_THREAT_BP = 15000;

/**
 * The extra pressure of enemy divers in their telegraph (A18.17.18 "Estimates": ×1.5 against the standing troops under
 * its point), whole gold: a diver whose locked point lies within `radius` of the own gate with an own ground troop under
 * it counts ×1.5; the ×1 it already counts where it flies within `radius` (`gateThreat`) is not counted twice.
 */
export function diveThreatExtra(v: Pick<View, 'foes' | 'mine'>, radius: number): number {
  let extra = 0;
  for (const u of v.foes) {
    const d = u.diving;
    if (!d || d.p < 0 || d.p > radius) continue;
    if (!v.mine.some((m) => !m.air && dist(m.p, d.p) <= d.half)) continue;
    const weighted = Math.trunc((u.value * DIVE_THREAT_BP) / BP);
    extra += u.p >= 0 && u.p <= radius ? weighted - u.value : weighted;
  }
  return extra;
}

/** Counter scoring: a card that hits air ×1.25 against a scouted diver (III+); the EMP switch ×1.25 against hardlight. */
export const DIVE_AA_BP = 12500;
export const EMP_VS_HARDLIGHT_BP = 12500;

/** The drop-3 flags of a counter sample's card (a diver, a hardlight wall), read from its book facts. */
export function sig3SampleFlags(def: UnitCard | undefined): Pick<CounterSample, 'diver' | 'hardlight'> {
  const s = def?.sig;
  if (!s) return {};
  return { ...(s.dive !== null ? { diver: true as const } : {}), ...(s.hardlight ? { hardlight: true as const } : {}) };
}

/**
 * A counter cell with the drop-3 answers (III+): anti-air against divers, the EMP switch against hardlight, ×1.25 each.
 * The product is not capped at 1 (A3 round 4): a cap gave the best answer nothing (the Bazooka Trooper's cell against
 * the Dive Bomber is already 1) and the weaker one the whole factor (the Rifleman 0.79 → 0.99), so the bot swapped its
 * best anti-air for standing shooters the dive then hit (dive damage +40% against `mono_dive` at V and VII). Uncapped,
 * the answers keep their order; `counterScore` and the train score read a value above 1 as it is.
 */
export function sig3Cell(book: CardBook, card: CardId, s: CounterSample, cell: number): number {
  const c = book.units[card];
  if (!c) return cell;
  let out = cell;
  if (s.diver === true && c.hitsAir) out = Math.trunc((out * DIVE_AA_BP) / BP);
  if (s.hardlight === true && c.sig?.empSwitch) out = Math.trunc((out * EMP_VS_HARDLIGHT_BP) / BP);
  return out;
}

/** An enemy diver is on the lane and no own unit that hits air is out (V+: no Hold to form up then). */
export function diverOverhead(v: Pick<View, 'foes' | 'mine'>): boolean {
  if (!v.foes.some((u) => u.def?.sig?.dive)) return false;
  return !v.mine.some((m) => m.def?.hitsAir === true);
}

/** An own troop this close (edge slack beyond its reach) to an enemy ground troop is fighting: it cannot leave a circle. */
export const ENGAGED_SLACK = 40 * MILLI;
/** A locked bomb point over this many own held, unengaged troops is worth breaking the hold for (VII+). */
export const HOLD_BREAK_MIN = 3;

/** An own troop is fighting: an enemy ground troop within its reach plus {@link ENGAGED_SLACK}, or within its own. */
export function engaged(m: SeenUnit, foes: readonly SeenUnit[]): boolean {
  const reach = (m.def?.range ?? 0) + ENGAGED_SLACK;
  return foes.some((f) => !f.air && dist(f.p, m.p) <= Math.max(reach, (f.def?.range ?? 0) + ENGAGED_SLACK));
}

/** Ticks a troop needs to walk `mlu` at its card speed (rounded up; never 0 for a troop that does not move). */
export function walkTicks(def: UnitCard | undefined, mlu: number): number {
  const perSec = (def?.speed ?? 0) * MILLI;
  if (perSec <= 0) return Number.MAX_SAFE_INTEGER;
  return Math.trunc((mlu * TICKS_PER_SECOND + perSec - 1) / perSec);
}

/**
 * Break the hold (VII+, A18.17.18): the bot Holds, an enemy bomb (never a strafe) has a locked point over at least
 * {@link HOLD_BREAK_MIN} own held, unengaged ground troops, and a Charge command issued now (it runs at `lands`) leaves
 * at least the ticks the slowest of them needs to walk the bomb's half width out of the circle. Otherwise nothing:
 * fighting troops cannot leave (A2, A18.4), a strafe cannot be walked off, and a late tap only spends the stance gap.
 */
export function holdBreakWanted(v: Pick<View, 'foes' | 'mine' | 'stance'>, lands: number): boolean {
  return holdBreakImpact(v, lands) !== null;
}

/** The impact tick of the earliest bomb {@link holdBreakWanted} breaks the hold for, or null. */
export function holdBreakImpact(v: Pick<View, 'foes' | 'mine' | 'stance'>, lands: number): number | null {
  if (v.stance !== 'hold') return null;
  let best: number | null = null;
  for (const u of v.foes) {
    const d = u.diving;
    if (!d || u.def?.sig?.dive?.shape !== 'bomb') continue;
    let n = 0;
    let need = 0;
    for (const m of v.mine) {
      if (m.air || m.summoned || m.levy || dist(m.p, d.p) > d.half || engaged(m, v.foes)) continue;
      n += 1;
      need = Math.max(need, walkTicks(m.def, d.half));
    }
    if (n >= HOLD_BREAK_MIN && d.impactTick - lands >= need && (best === null || d.impactTick < best)) best = d.impactTick;
  }
  return best;
}

// ---------------------------------------------------------------------------------------------
// Hardlight Cover and the EMP switch (III+: the switch against a wall; V+: Charge into a switched-off wall, living
// troops ahead of mechs; VII+: no held ball behind own hardlight near a scouted EMP Saboteur)

/** The Charge into a switched-off wall lasts at most this long (V+, A18.17.18: "for at most 4 s"). */
export const EMP_WINDOW_TICKS = 4 * TICKS_PER_SECOND;

/**
 * An enemy hardlight wall reads `coverOff` and an own shooter on the ground reaches it (V+): a held wave released now
 * shoots it at full for the switch's 3 s.
 */
export function wallOffInReach(v: Pick<View, 'foes' | 'mine'>): boolean {
  for (const f of v.foes) {
    if (f.coverOff !== true) continue;
    for (const m of v.mine) if (!m.air && m.def && isShooter(m.def) && dist(m.p, f.p) <= m.def.range) return true;
  }
  return false;
}

/** A card that carries the `mech` tag (the EMP stuns it). */
export function mech(c: UnitCard | undefined): boolean {
  return c?.tags.includes('mech') === true;
}

/** A ground troop that the EMP does not stun: it leads a wave into a scouted EMP (V+). */
export function livingFront(c: UnitCard | undefined): boolean {
  return frontCard(c) && !mech(c);
}

/** An enemy EMP switch is scouted: on the lane, or on the enemy's public Scouted list. */
export function empScouted(v: Pick<View, 'foes' | 'obs'>, book: CardBook): boolean {
  if (v.foes.some((u) => u.def?.sig?.empSwitch)) return true;
  return (v.obs.foe.scouted ?? []).some((id) => book.units[id]?.sig?.empSwitch != null);
}

/**
 * Living troops ahead of mechs (V+): against a scouted EMP, the bot's front-most ground troop is a mech (or it has
 * none out) and no living troop is queued, so the next living card should go before the next mech.
 */
export function livingFirstWanted(v: Pick<View, 'foes' | 'obs' | 'mine' | 'queue'>, book: CardBook): boolean {
  if (!empScouted(v, book)) return false;
  if (v.queue.some((c) => livingFront(book.units[c]))) return false;
  let front: SeenUnit | null = null;
  for (const m of v.mine) if (frontCard(m.def) && (front === null || m.p > front.p)) front = m;
  return front === null || mech(front.def);
}

/** No held ball within this of a scouted EMP Saboteur (VII+), and the flag keeps this margin beyond it. */
export const EMP_BALL_LU = 300 * MILLI;
export const EMP_BALL_MARGIN = 20 * MILLI;

/**
 * The Hold flag's limit behind the bot's own hardlight (VII+): the flag at `holdP` holds a ball behind an own hardlight
 * Cover troop gathered at it (within `near`), and an enemy EMP switch stands within {@link EMP_BALL_LU} of it. Returns
 * the farthest flag (milli-lu) that keeps the ball out of that reach, or null when nothing limits it.
 */
export function hardlightFlagLimit(v: Pick<View, 'foes' | 'mine'>, holdP: number, near: number): number | null {
  const walls = v.mine.filter((m) => !m.air && m.def?.sig?.hardlight === true && dist(m.p, holdP) <= near);
  if (walls.length === 0) return null;
  let limit: number | null = null;
  for (const f of v.foes) {
    if (!f.def?.sig?.empSwitch) continue;
    if (!walls.some((w) => dist(w.p, f.p) <= EMP_BALL_LU) && dist(holdP, f.p) > EMP_BALL_LU) continue;
    const cap = f.p - EMP_BALL_LU - EMP_BALL_MARGIN;
    if (limit === null || cap < limit) limit = cap;
  }
  return limit;
}

// ---------------------------------------------------------------------------------------------
// Heal tags (III+: "a plan's healer matches its army's tags")

/** A tagged healer with no troop to treat scores this much less (III+). */
export const HEAL_TAGS_PENALTY = 6000;

function treats(tags: readonly Tag[], c: UnitCard | undefined): boolean {
  return c !== undefined && !c.healer && c.fort === null && c.tags.some((t) => tags.includes(t));
}

/** A tagged healer's train bonus (III+): {@link HEAL_TAGS_PENALTY} less while no own troop (out or queued) carries its tags. */
export function healTagsBonus(c: UnitCard, v: Pick<View, 'mine' | 'queue'>, book: CardBook): number {
  const tags = c.sig?.healTags;
  if (!tags) return 0;
  if (v.mine.some((m) => treats(tags, m.def))) return 0;
  if (v.queue.some((q) => treats(tags, book.units[q]))) return 0;
  return -HEAL_TAGS_PENALTY;
}

// ---------------------------------------------------------------------------------------------
// The overrunners' base-threat read (III+, A18.17.18 "Raider and overrun safeguards")

/** A troop that stops an overrunner of `size`: larger than its limit, or braced (forts stop it too, counted apart). */
export function stopsOverrun(m: SeenUnit, size: NonNullable<UnitCard['sig']>['overrunSize']): boolean {
  if (m.air || !m.def || size === null) return false;
  return m.def.braced || SIZE_RANK[m.def.size] > SIZE_RANK[size];
}

/** An overrunner nothing stops before the bot's gate: no own troop above its size or braced, no built fort, in its way. */
export function overrunUnblocked(u: SeenUnit, v: Pick<View, 'mine' | 'myForts'>): boolean {
  const size = u.def?.sig?.overrunSize ?? null;
  if (u.air || size === null) return false;
  for (const m of v.mine) if (m.p <= u.p && stopsOverrun(m, size)) return false;
  for (const f of v.myForts) if (!f.scaffold && f.p <= u.p) return false;
  return true;
}

/**
 * Unblocked overrunners are base threats (III+), read like drop 1's unblocked raiders (`estimate.ts` `raidThreat`):
 * each in the bot's half beyond `radius` (up to `mid`) counts at its card value for the base's own defence (the turret
 * and mount scores), not as urgency. 0 without an overrunner.
 */
export function overrunThreat(v: Pick<View, 'foes' | 'mine' | 'myForts'>, radius: number, mid: number): number {
  let sum = 0;
  for (const u of v.foes) if (u.p > radius && u.p <= mid && overrunUnblocked(u, v)) sum += u.value;
  return sum;
}

// ---------------------------------------------------------------------------------------------
// The primed cycles (V+: split a banked wave, a power into the own Sky Hermit's marks; VII+: bait a primed cycle)

/** A primed card's cycle is ready: its glint (`SeenUnit.primed`) where the card is primed, else assumed ready (the lane). */
export function cycleReady(u: SeenUnit): boolean {
  return u.def?.sig?.primed === true ? u.primed === true : true;
}

const sweepers = new WeakMap<CardBook, ReadonlySet<CardId>>();

/**
 * The cards whose cone sweeps a banked wave (the Moon Whale): Legendaries whose first attack hits the troops behind its
 * target (`followBehind`), in the ages that carry drop-3 facts (so a drop-3 content leaves the earlier ages' cones, the
 * Lindworm's, as drop 2 plays them).
 */
export function sweeperCards(book: CardBook): ReadonlySet<CardId> {
  const hit = sweepers.get(book);
  if (hit) return hit;
  const ages = new Set(Object.values(book.units).filter((u) => u.sig && (u.sig.fuse || u.sig.dive || u.sig.hardlight || u.sig.empSwitch || u.sig.healTags || u.sig.pulse || u.sig.primed)).map((u) => u.age));
  const out = new Set<CardId>();
  for (const u of Object.values(book.units)) if (u.legendary && u.shot?.area === 'followBehind' && ages.has(u.age)) out.add(u.id);
  sweepers.set(book, out);
  return out;
}

/**
 * A banked wave should go in two halves (V+): an enemy Clock Titan whose cycle reads ready, or a Moon Whale, is on the
 * lane, or an enemy diver whose cycle reads ready can reach the own front (its search reach from the own front-most
 * ground troop, the own gate when none is out). One ball would eat the whole dive, freeze or cone.
 *
 * The diver's reach is A3 round 4's narrowing: split on any ready diver on the lane, dive damage against `mono_dive`
 * rose (+5% to +34% in 8 of 9 cells; the likely cause: the troops at the front stand either way, as A18.17.18 says
 * split waves merge again at the front). Split only where the diver reaches, it costs about nothing and gains nothing
 * measurable; the numbers are with the lead (`docs/requests/sig3-ai-split-wave.md`).
 */
export function splitWanted(v: Pick<View, 'foes' | 'mine'>, book: CardBook): boolean {
  const sweep = sweeperCards(book);
  let front: number | null = null;
  for (const m of v.mine) if (!m.air && (front === null || m.p > front)) front = m.p;
  const standAt = front ?? 0;
  return v.foes.some((u) => {
    if (sweep.has(u.card)) return true;
    const sig = u.def?.sig;
    if (!sig || !cycleReady(u)) return false;
    if (sig.timeStop === true) return true;
    return sig.dive != null && dist(u.p, standAt) <= sig.dive.search;
  });
}

/** A chosen tap that the lane does not show after this long (the command never landed) is dropped. */
export const TAP_LAND_TICKS = 2 * TICKS_PER_SECOND;

/** The halves of a split wave go at least this far apart (A18.17.18: "at least 3 s apart"). */
export const SPLIT_GAP_TICKS = 3 * TICKS_PER_SECOND;
/** The second half is spent within this long, then the split is over. */
export const SPLIT_SECOND_TICKS = 10 * TICKS_PER_SECOND;

/**
 * An enemy primed cycle a cheap bait can spend (VII+): a Time Stop, an EMP or a pulse whose glint is on. Divers are
 * answered by the split, not the bait (A18.17.18's tier table).
 */
export function baitableCycle(v: Pick<View, 'foes'>): boolean {
  return v.foes.some((u) => u.primed === true && (u.def?.sig?.timeStop === true || u.def?.sig?.empSwitch != null || u.def?.sig?.pulse != null));
}

/** A target its own Sky Hermit's pulse marked counts this much in a power's value (V+). */
export const MARKED_POWER_BP = 15000;

/** The phases of a split wave (V+). */
type Split = { phase: 'first'; cap: number; spent: number } | { phase: 'wait'; until: number } | { phase: 'second'; until: number };

/**
 * The little a bot keeps between decisions for the drop-3 rules (all derived from the observations it saw): its own
 * Sky Hermits' last glints and the enemies their pulses marked, a Charge tap in progress and a split wave.
 */
export class Sig3Track {
  private readonly glint = new Map<number, boolean>();
  private marks: { until: number; ids: ReadonlySet<number> }[] = [];
  /**
   * A Charge tap from Hold (V+ the EMP window, VII+ the hold break): when the bot chose it, the tick from which it may
   * go back to Hold, and the flag it goes back to (whole lu).
   */
  tap: { kind: 'emp' | 'dive'; since: number; until: number; holdP: number } | null = null;
  private split: Split | null = null;
  /** The split of the current spending spree is done (no second split until the bot banks again). */
  private splitDone = false;

  /**
   * Reads the own pulse cards' glints (V+): a glint that went out since the last decision is a pulse, and the enemies
   * within its radius now are marked for the mark's duration from the observation (the bot cannot see the mark, so it
   * counts from the tick it saw the glint gone, minus a decision interval).
   */
  observe(v: Pick<View, 'mine' | 'foes' | 'obs'>, decisionTicks: number): void {
    const now = v.obs.tick;
    this.marks = this.marks.filter((m) => m.until > now);
    for (const m of v.mine) {
      const pulse = m.def?.sig?.pulse;
      if (!pulse || m.def?.sig?.primed !== true) continue;
      const lit = m.primed === true;
      if (this.glint.get(m.id) === true && !lit) {
        const ids = new Set<number>();
        for (const f of v.foes) if (dist(f.p, m.p) <= pulse.radius) ids.add(f.id);
        const until = now + pulse.markTicks - decisionTicks;
        if (ids.size > 0 && until > now) this.marks.push({ until, ids });
      }
      this.glint.set(m.id, lit);
    }
  }

  /** The enemy carries a mark of the own pulse (as far as the bot can tell). */
  marked(id: number, now: number): boolean {
    return this.marks.some((m) => m.until > now && m.ids.has(id));
  }

  /**
   * The split wave's gate for this decision (V+): `start` says a banked wave goes now against a split threat. Returns
   * whether trains may go (`train`) and whether they must (`force`: the first half and the second are spent as a wave).
   */
  splitGate(now: number, gold: number, start: boolean, spending: boolean): { train: boolean; force: boolean } {
    if (!spending && this.split === null) this.splitDone = false;
    if (this.split === null && start && !this.splitDone) this.split = { phase: 'first', cap: Math.trunc(gold / 2), spent: 0 };
    const s = this.split;
    if (s === null) return { train: true, force: false };
    if (s.phase === 'first') {
      if (s.spent < s.cap) return { train: true, force: true };
      this.split = { phase: 'wait', until: now + SPLIT_GAP_TICKS };
      return { train: false, force: false };
    }
    if (s.phase === 'wait') {
      if (now < s.until) return { train: false, force: false };
      this.split = { phase: 'second', until: now + SPLIT_SECOND_TICKS };
      return { train: true, force: true };
    }
    if (now < s.until) return { train: true, force: true };
    this.split = null;
    this.splitDone = true;
    return { train: true, force: false };
  }

  /** A train of `cost` went during the split's first half. */
  noteSpend(cost: number): void {
    if (this.split?.phase === 'first') this.split.spent += cost;
  }

  /** Ends the second half early (nothing left to spend). */
  endSplit(): void {
    if (this.split?.phase === 'second') {
      this.split = null;
      this.splitDone = true;
    }
  }

  /** The split's phase (tests and traces), or null. */
  get splitPhase(): Split['phase'] | null {
    return this.split?.phase ?? null;
  }
}

// ---------------------------------------------------------------------------------------------
// The brain's drop-3 steps (one call each in `brain.ts`)

/** The drop-3 reads of a decision that moved a score or a command (`DecisionTrace.sig3`). */
export interface Sig3Read {
  split?: 'first' | 'wait' | 'second';
  tap?: 'emp' | 'dive' | 'back';
  cycleBait?: true;
  livingFirst?: true;
  empBall?: true;
  noFormUp?: true;
}

/**
 * A Charge tap and its return to Hold score this much: the window is gone in a second or two and it costs no gold, so
 * it outranks every other action but Last Stand (urgent trains and casts wait one decision interval). Last Stand keeps
 * the top: it saves a base, a missed tap costs at most one window.
 */
export const TAP_SCORE = 1_000_000_000;
/** Last Stand's score while a tap is offered or its return is due (above the tap). */
export const TAP_LAST_STAND_SCORE = TAP_SCORE + 1;

/** A tap this decision offers (it starts only if chosen: {@link commitTap}). */
export interface TapOffer {
  kind: 'emp' | 'dive';
  action: BotAction;
  until: number;
}

/**
 * The drop-3 Charge taps from Hold (A18.17.18), offered at {@link TAP_SCORE}:
 * - V+ (`sig3Plans`): an enemy hardlight wall reads switched off and own shooters reach it: Charge, back to Hold once
 *   the wall is on again or after {@link EMP_WINDOW_TICKS} (at most 4 s, at least the stance gap);
 * - VII+ (`sig3Timing`): a locked bomb point covers at least three own held, unengaged troops with time for the slowest
 *   to walk out ({@link holdBreakImpact}): Charge, back to Hold once the bomb has landed (at least the stance gap).
 * A tap goes back to Hold at the flag it left. Returns `busy` while a tap is offered or runs (the plain stance and flag
 * logic stay out of it then), and the offer, if any. `blocked`: Siege or all-in (no taps; a running tap ends).
 */
export function sig3Taps(
  v: Pick<View, 'foes' | 'mine' | 'stance' | 'stanceReady' | 'now'>,
  tr: Sig3Track,
  t: Pick<TierParams, 'sig3Plans' | 'sig3Timing'>,
  blocked: boolean,
  add: (a: BotAction, score: number) => void,
  read: Sig3Read,
): { busy: boolean; offer: TapOffer | null } {
  const tap = tr.tap;
  if (tap) {
    if (v.stance === 'hold') {
      // Not on the lane yet: the command may still be in flight; dropped once it plainly never landed.
      if (v.now - tap.since < TAP_LAND_TICKS) return { busy: true, offer: null };
      tr.tap = null;
    } else if (v.stance === 'charge' && !blocked) {
      const over = v.now >= tap.until || (tap.kind === 'emp' && !wallOffInReach(v));
      if (v.stanceReady && over) {
        add({ kind: 'stance', stance: 'hold', holdP: tap.holdP }, TAP_SCORE);
        read.tap = 'back';
      }
      return { busy: true, offer: null };
    } else {
      tr.tap = null;
      return { busy: false, offer: null };
    }
  }
  if (blocked || v.stance !== 'hold' || !v.stanceReady) return { busy: false, offer: null };
  const lands = v.now + 1;
  let offer: TapOffer | null = null;
  const impact = t.sig3Timing ? holdBreakImpact(v, lands) : null;
  if (impact !== null) {
    offer = { kind: 'dive', action: { kind: 'stance', stance: 'charge' }, until: Math.max(impact + 1, lands + AI_STANCE_GAP_TICKS) };
  } else if (t.sig3Plans && wallOffInReach(v)) {
    offer = { kind: 'emp', action: { kind: 'stance', stance: 'charge' }, until: lands + EMP_WINDOW_TICKS };
  }
  if (!offer) return { busy: false, offer: null };
  add(offer.action, TAP_SCORE);
  read.tap = offer.kind;
  return { busy: true, offer };
}

/** After the choice: a chosen tap starts; a chosen stance change while a tap runs (the return) ends it. */
export function commitTap(tr: Sig3Track, offer: TapOffer | null, action: BotAction, v: Pick<View, 'now' | 'holdP' | 'stance'>): void {
  if (offer && action === offer.action) tr.tap = { kind: offer.kind, since: v.now, until: offer.until, holdP: Math.trunc(v.holdP / MILLI) };
  else if (tr.tap && action.kind === 'stance' && v.stance === 'charge') tr.tap = null;
}

/**
 * The Hold flag `spot` (whole lu) under the hardlight ball's limit (VII+, {@link hardlightFlagLimit} at the flag's
 * gathering reach `near`): unchanged without an own hardlight wall at it near an enemy EMP switch, backed off to the
 * limit (snapped), or null where the limit lies behind the nearest legal flag (the bot does not hold a ball there).
 */
export function empBallSpot(v: Pick<View, 'foes' | 'mine'>, spot: number, econ: Pick<CardBook['econ'], 'flagMin' | 'flagSnap'>, near: number, read: Sig3Read): number | null {
  const lim = hardlightFlagLimit(v, spot * MILLI, near);
  if (lim === null || lim >= spot * MILLI) return spot;
  read.empBall = true;
  if (lim < econ.flagMin) return null;
  return Math.trunc(Math.trunc(lim / econ.flagSnap) * econ.flagSnap / MILLI);
}

/** Living troops ahead of mechs (V+): lifts the best living front train just above the best mech train, in place. */
export function livingFirstOrder(scored: { action: BotAction; score: number }[], book: CardBook, read: Sig3Read): void {
  let mechBest = -1;
  let living: { action: BotAction; score: number } | null = null;
  for (const x of scored) {
    if (x.action.kind !== 'train') continue;
    const c = book.units[x.action.card];
    if (mech(c)) mechBest = Math.max(mechBest, x.score);
    else if (livingFront(c) && (!living || x.score > living.score)) living = x;
  }
  if (living && mechBest >= living.score) {
    living.score = mechBest + 1;
    read.livingFirst = true;
  }
}

/**
 * A target's drop-3 weight in a power's value (V+, `PowerContext.sig3Bp`): a planter with a pending charge on an own
 * unit (a dud if it stops) ×1.5, an enemy the own Sky Hermit's pulse marked ×1.5, every other ×1.
 */
export function sig3PowerWeight(v: Pick<View, 'mine' | 'obs'>, tr: Sig3Track): (u: SeenUnit) => number {
  const planters = planterIds(v);
  const now = v.obs.tick;
  return (u) => (planters.has(u.id) ? PLANTER_POWER_BP : tr.marked(u.id, now) ? MARKED_POWER_BP : BP);
}
