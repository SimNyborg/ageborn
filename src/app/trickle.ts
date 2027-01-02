/**
 * The "trickle" detector (DESIGN A16.6 Teaching the wave, A8 adaptive hints, A15.12 Result tip).
 *
 * It fires when, in the last 30 s, the player spawned at least 6 units, no two within 2 s of each
 * other, while the enemy army value on the lane was at least 1.5 × the player's. Banking gold and
 * releasing a wave beats spending as you go (A16.2), so after a loss where this fired the Result shows
 * one tip: "Tip: units sent one by one fall one by one. Bank gold, then send a wave."
 *
 * It is pure over the sim's events and state (no DOM, no clock) and checks only when the player
 * spawns a unit, so it costs nothing on most ticks. Summoned units (abilities, powers) do not count. A unit that joins
 * an army standing on Hold ends the pattern (SMALL-FIXES-4 item 6): that is the wave the tip asks for, so a player who
 * gathered is not told "units sent one by one fall one by one". Hold alone is no gathering: a player whose units fall
 * at the flag one at a time still hears it (R12 review: half the losses of a player always on Hold had no tip at all).
 */
import type { CompiledContent, Side, SimEvent, SimState } from '@/contracts';
import { defeatCauseKey, type DefeatCause } from './defeatCause';

/** Detector window: 30 s at 20 ticks per second. */
export const TRICKLE_WINDOW_TICKS = 30 * 20;
/** At least this many spawns in the window ... */
export const TRICKLE_MIN_SPAWNS = 6;
/** ... no two within 2 s of each other ... */
export const TRICKLE_MIN_GAP_TICKS = 2 * 20;
/** ... while the enemy army value is at least 1.5 × the player's (bp). */
export const TRICKLE_RATIO_BP = 15000;
/**
 * On Hold, a unit that finds at least this many of its own on the lane joins a gathering army; with one or none it stands
 * there alone. Of a stand-in's losses always on Hold 16 of 29 show the tip (none when Hold alone was enough), on Charge 91 of 91 as before.
 */
export const TRICKLE_GATHERED = 2;

/** The loss tip's i18n key (A16.6). */
export const TRICKLE_TIP_KEY = 'app.tip.trickle';

export class TrickleDetector {
  private spawns: number[] = [];
  private firedValue = false;
  /** Tick of the first time the pattern was seen, or null. */
  firstTick: number | null = null;

  constructor(
    private readonly content: Pick<CompiledContent, 'units'>,
    private readonly side: Side = 0,
  ) {}

  /** True once the pattern has been seen in this match. */
  get fired(): boolean {
    return this.firedValue;
  }

  /** Feeds one tick's events and the state after it. Returns true on the tick the pattern first shows. */
  update(events: readonly SimEvent[], state: Pick<SimState, 'tick' | 'units' | 'sides'>): boolean {
    let spawned = false;
    for (const e of events) {
      if (e.e === 'unitSpawned' && e.side === this.side && !e.summoned) {
        this.spawns.push(state.tick);
        spawned = true;
      }
    }
    if (!spawned) return false;
    if (state.sides[this.side].stance === 'hold' && state.units.filter((u) => u.side === this.side).length > TRICKLE_GATHERED) {
      this.spawns = [];
      return false;
    }
    const from = state.tick - TRICKLE_WINDOW_TICKS;
    while (this.spawns.length > 0 && (this.spawns[0] as number) < from) this.spawns.shift();
    if (this.firedValue || this.spawns.length < TRICKLE_MIN_SPAWNS) return false;
    for (let i = 1; i < this.spawns.length; i += 1) {
      if ((this.spawns[i] as number) - (this.spawns[i - 1] as number) < TRICKLE_MIN_GAP_TICKS) return false;
    }
    let mine = 0;
    let theirs = 0;
    for (const u of state.units) {
      const v = this.content.units[u.card]?.cost ?? 0;
      if (u.side === this.side) mine += v;
      else theirs += v;
    }
    if (theirs * 10000 < TRICKLE_RATIO_BP * mine || theirs === 0) return false;
    this.firedValue = true;
    this.firstTick = state.tick;
    return true;
  }
}

/** The Result tip for a finished match: only after a loss where the detector fired (A16.6). */
export function lossTipKey(o: { won: boolean; draw: boolean; trickled: boolean }): string | null {
  return !o.won && !o.draw && o.trickled ? TRICKLE_TIP_KEY : null;
}

/**
 * The one loss tip of a finished match (A15.12): "Add {card} to {age}: it beats Heavies." when the
 * enemy fielded Heavies while the player's age had no Anti-heavy card (A9.2), else the wave tip when
 * the trickle detector fired (A16.6). `card` and `age` are ids; the screen names them.
 *
 * With the stakes on (queue item 58 change 2, `stakesSwitch.ts`) the caller passes `cause` (a `DefeatCause` or
 * null) and the order is the design's: the defeat's real cause first (the Siege rope, their Last Stand; `atMs` is
 * the Last Stand's time), then the wave tip, then today's other tips. Without `cause` nothing changes.
 *
 * The held-line tip (HELD-LINE-TIP) sits after the stakes causes and the heavy gap and before the wave tip. With the
 * stakes on, the heavy gap stays after the wave tip as before.
 */
export function lossTip(o: {
  won: boolean;
  draw: boolean;
  trickled: boolean;
  heavyGap?: { card: string; age: string } | null;
  /** The held-line tip (HELD-LINE-TIP, `heldLine.ts`): the siege card that breaks it, and the age to add it to. */
  heldLine?: { key: string; card?: string; age?: string } | null;
  cause?: DefeatCause | null;
}): { key: string; card?: string; age?: string; atMs?: number } | null {
  if (o.won || o.draw) return null;
  // the held line comes before the wave tip, the vaguer form of the same advice
  const held = o.heldLine ?? null;
  if (o.cause !== undefined) {
    if (o.cause) return { key: defeatCauseKey(o.cause), ...(o.cause.kind === 'lastStand' ? { atMs: o.cause.atMs } : {}) };
    if (held) return held;
    if (o.trickled) return { key: TRICKLE_TIP_KEY };
  }
  if (o.heavyGap) return { key: 'app.tip.heavyGap', card: o.heavyGap.card, age: o.heavyGap.age };
  if (held) return held;
  return o.trickled ? { key: TRICKLE_TIP_KEY } : null;
}
