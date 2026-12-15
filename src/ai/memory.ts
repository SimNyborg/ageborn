/**
 * What a bot remembers between decisions, built only from the observations it was handed (DESIGN A7.1).
 *
 * - Own timers a player keeps in their head: when Evolve became available, when the base last took
 *   damage, when a ground unit last passed mid-lane (the A7.2 attack clock).
 * - The enemy composition seen recently (A7.3 "Remembers composition") and when the foe last evolved.
 *   Forts and levies are never remembered and never move the clocks (A16.14.7).
 * - The foe gold estimate (estimate.ts).
 */
import type { CardId, Observation, PowerSlot } from '@/contracts';
import { BP, PPM, TICKS_PER_SECOND } from '@/core';
import type { CardBook } from './book';
import { FoeGoldEstimator } from './estimate';
import { WarCryWatch } from './signatures';

/** Own base HP history kept for burst estimates (5 s). */
const BASE_TRAIL_TICKS = 5 * TICKS_PER_SECOND;
/** How long a remembered enemy card stays in the composition memory. */
const COMPOSITION_MEMORY_TICKS = 45 * TICKS_PER_SECOND;

export interface RememberedCard {
  card: CardId;
  /** Most copies seen alive at once while remembered. */
  count: number;
  lastTick: number;
}

/**
 * Evolve is available as far as the observation shows (A2.4): XP ≥ threshold, not in the format's final
 * age. The observation has no "final age" flag; in the final age XP is measured against the Overcharge
 * amount and converts to charge while the charge is below 100%, so `xpBp` never exceeds 10,000 there and
 * reaches it only with a full charge. Above 10,000, or at 10,000 with charge to spare, is proof enough.
 */
export function evolveVisible(obs: Observation): boolean {
  // A2.9.3 Overcharge converts XP while an equipped power slot is below 100%.
  const room = [obs.me.powers.home, obs.me.powers.field].some((p) => p !== null && p.ppm < PPM);
  return obs.me.xpBp > BP || (obs.me.xpBp === BP && room);
}

/** A Troops research pick (ids are `troops.<class>.<pick>`, A18.5.2). */
export function isTroops(id: string | null | undefined): boolean {
  return typeof id === 'string' && id.startsWith('troops.');
}

export class BotMemory {
  readonly estimator: FoeGoldEstimator;
  lastObsTick = -1;
  /** Tick Evolve was first seen available in the current age, or null. */
  evolveSince: number | null = null;
  private evolveAge = -1;
  /** Last tick the own base lost HP (age changes rescale HP and are ignored). */
  baseDamagedTick = -1000000;
  private lastBaseBp = BP;
  private lastAge = 0;
  /** Last tick one of the bot's ground units stood past mid-lane (A7.2 attack clock). */
  pastMidTick = 0;
  /** Last tick an enemy ground unit stood on the bot's half (a passive foe never comes; owner feedback 2026-09-28). */
  foeOnMyHalfTick = 0;
  /** Tick the foe's age last went up. */
  foeEvolvedTick = -1000000;
  private foeAge = 0;
  /** When an own / foe Troops research item last completed (A18.5.8 research timing). */
  ownTroopsDoneTick = -1000000;
  foeTroopsDoneTick = -1000000;
  private ownOwned = 0;
  private foeOwned = 0;
  /** When the foe last cast from each power slot (its telegraph appeared; A2.9.7 telegraphs are public). */
  readonly foeCastTick: Record<PowerSlot, number> = { home: -1000000, field: -1000000 };
  private readonly foeTelegraphs = new Set<string>();
  /** Enemy cards seen recently. */
  readonly composition = new Map<CardId, RememberedCard>();
  /** Own base HP (bp) of the last 5 s of observations, oldest first. */
  private readonly baseTrail: number[] = [];
  /** When each own War Cry is ready again (A18.17.11 "Tiers": VII+ time pushes to it); fed on drop-1 content only. */
  readonly warCries = new WarCryWatch();

  constructor(private readonly book: CardBook) {
    this.estimator = new FoeGoldEstimator(book);
  }

  /** Folds a new observation in. Repeated observations of the same tick are ignored. */
  observe(obs: Observation): void {
    if (obs.tick <= this.lastObsTick) return;
    this.lastObsTick = obs.tick;
    const me = obs.me;

    if (evolveVisible(obs)) {
      if (this.evolveSince === null || this.evolveAge !== me.ageIndex) this.evolveSince = obs.tick;
      this.evolveAge = me.ageIndex;
    } else {
      this.evolveSince = null;
    }

    if (me.ageIndex === this.lastAge && me.baseHpBp < this.lastBaseBp) this.baseDamagedTick = obs.tick;
    this.baseTrail.push(me.baseHpBp);
    if (this.baseTrail.length > BASE_TRAIL_TICKS + 1) this.baseTrail.shift();
    this.lastBaseBp = me.baseHpBp;
    this.lastAge = me.ageIndex;

    // Research is public (A18.5.1): a newly owned Troops pick marks its completion.
    const ownOwned = me.research?.owned ?? [];
    for (let i = this.ownOwned; i < ownOwned.length; i += 1) if (isTroops(ownOwned[i])) this.ownTroopsDoneTick = obs.tick;
    this.ownOwned = ownOwned.length;
    const foeOwned = obs.foe.research?.owned ?? [];
    for (let i = this.foeOwned; i < foeOwned.length; i += 1) if (isTroops(foeOwned[i])) this.foeTroopsDoneTick = obs.tick;
    this.foeOwned = foeOwned.length;

    for (const t of obs.telegraphs) {
      if (t.side === obs.side) continue;
      const key = `${t.slot}:${t.power}:${t.impactTick}`;
      if (this.foeTelegraphs.has(key)) continue;
      this.foeTelegraphs.add(key);
      this.foeCastTick[t.slot] = obs.tick;
    }

    if (obs.foe.ageIndex > this.foeAge) this.foeEvolvedTick = obs.tick;
    this.foeAge = obs.foe.ageIndex;

    const mid = this.book.econ.midLane;
    const counts = new Map<CardId, number>();
    for (const u of obs.units) {
      if (u.hp <= 0) continue;
      // A16.14.3/A16.14.7: forts and summons (levies, drops, riders, the Vanguard) never feed the attack
      // clock, the quiet-lane test or the composition memory, so a camp cannot stall a bot and enemy
      // summons cannot switch off its research.
      if (u.fort || u.summoned || this.book.units[u.card]?.levy) continue;
      if (u.side === obs.side) {
        if (!u.air && u.p > mid) this.pastMidTick = obs.tick;
      } else {
        if (!u.air && u.p < mid) this.foeOnMyHalfTick = obs.tick;
        counts.set(u.card, (counts.get(u.card) ?? 0) + 1);
      }
    }
    for (const [card, n] of counts) {
      const prev = this.composition.get(card);
      this.composition.set(card, { card, count: Math.max(n, prev?.count ?? 0), lastTick: obs.tick });
    }
    for (const [card, r] of this.composition) {
      if (obs.tick - r.lastTick > COMPOSITION_MEMORY_TICKS) this.composition.delete(card);
    }

    this.estimator.observe(obs);
    if (this.book.sigActive) this.warCries.observe(obs, this.book);
  }

  /**
   * The most own base HP (bp) lost within any `span` consecutive observation ticks of the last 5 s.
   * Base damage comes in bursts (a Bombard volley, a charge reaching the gate), so this is the
   * cautious estimate of what the next `span` ticks may cost.
   */
  worstBaseLoss(span: number): number {
    const t = this.baseTrail;
    let worst = 0;
    for (let i = 0; i < t.length; i += 1) {
      const end = Math.min(t.length - 1, i + span);
      for (let j = i + 1; j <= end; j += 1) {
        const lost = (t[i] as number) - (t[j] as number);
        if (lost > worst) worst = lost;
      }
    }
    return worst;
  }

  /** The remembered enemy composition, sorted by card id. */
  remembered(): RememberedCard[] {
    return [...this.composition.values()].sort((a, b) => (a.card < b.card ? -1 : a.card > b.card ? 1 : 0));
  }
}
