/**
 * The real cause of a defeat (queue item 58 change 2, "honest reasons on the Result";
 * `docs/design-history/item58-strategic-depth.md` 3.3 change 2 point 4). Change 6, the match story, reuses it.
 *
 * Pure over the sim's events, like the trickle detector (`trickle.ts`): `DefeatCauseTracker` collects the facts for
 * one side during the match, `defeatCause` names the cause from them. The first rule that applies wins:
 *
 * 1. **The rope:** the Siege rope (`crumbled`) dealt at least 40% of the base damage the side took. "Siege began with
 *    the fight in your half."
 * 2. **Their Last Stand:** the enemy's Last Stand killed 8 or more of the side's troops (`died` with `killerKind`
 *    `lastStand`). "Their Last Stand broke your army at 3:17", the time of its first kill.
 *
 * Otherwise there is no stakes cause and the Result falls back to today's tips (`trickle.ts lossTip`). Both
 * thresholds are named constants here, because the design gives them as numbers to tune against SK14.
 */
import type { Side, SimEvent } from '@/contracts';

/** The rope's share of the base damage taken that makes it the cause (bp: 40%). */
export const DEFEAT_ROPE_SHARE_BP = 4000;
/** This many of your troops killed by their Last Stand makes it the cause. */
export const DEFEAT_LAST_STAND_KILLS = 8;
const TICK_MS = 50;
const PPM = 1_000_000;

/**
 * What happened to one side in a match, as far as the stakes causes need it. Base damage is counted in bp of the
 * base's maximum at the time of each hit (what the HP bar showed), so a hit in the Stone Age weighs what it looked
 * like, even though evolving raises the maximum and heals.
 */
export interface DefeatFacts {
  /** Base damage the side took (bp of max HP, summed; what was really dealt). */
  baseDamageBp: number;
  /** Of that, what the Siege rope took. */
  ropeDamageBp: number;
  /** The side's troops the enemy's Last Stand killed. */
  lastStandKills: number;
  /** Match time of the enemy Last Stand's first kill (ms), null when it killed none. */
  lastStandAtMs: number | null;
}

export type DefeatCause = { kind: 'rope'; shareBp: number } | { kind: 'lastStand'; kills: number; atMs: number };

export const NO_FACTS: DefeatFacts = { baseDamageBp: 0, ropeDamageBp: 0, lastStandKills: 0, lastStandAtMs: null };

export class DefeatCauseTracker {
  // kept in parts per million, so thousands of small hits do not lose their rounding
  private basePpm = 0;
  private ropePpm = 0;
  private lastStandKills = 0;
  private lastStandAtMs: number | null = null;
  /** The side's base HP after the last hit and its max then: an overkill counts only what was left. */
  private hp: number | null = null;
  private maxHp = 0;
  /** What the last hit of this tick dealt (the rope's `crumbled` follows its own `baseDamaged`). */
  private lastDealtPpm = 0;

  constructor(private readonly side: Side = 0) {}

  /** Feeds one tick's events. */
  update(events: readonly SimEvent[]): void {
    for (const e of events) {
      if (e.e === 'baseDamaged' && e.side === this.side) {
        const before = this.hp ?? e.maxHp;
        const dealt = Math.max(0, e.hp > 0 ? e.damage : Math.min(e.damage, before));
        this.lastDealtPpm = e.maxHp > 0 ? Math.floor((dealt * PPM) / e.maxHp) : 0;
        this.basePpm += this.lastDealtPpm;
        this.hp = e.hp;
        this.maxHp = e.maxHp;
      } else if (e.e === 'crumbled' && e.side === this.side) {
        // the rope's own hit, just counted above in the base damage (`damageBase` emits it first)
        this.ropePpm += this.maxHp > 0 ? Math.min(this.lastDealtPpm, Math.floor((e.amount * PPM) / this.maxHp)) : 0;
      } else if (e.e === 'died' && e.side === this.side && e.killerKind === 'lastStand') {
        this.lastStandKills += 1;
        if (this.lastStandAtMs === null) this.lastStandAtMs = e.tick * TICK_MS;
      }
    }
  }

  facts(): DefeatFacts {
    return { baseDamageBp: Math.floor(this.basePpm / 100), ropeDamageBp: Math.floor(this.ropePpm / 100), lastStandKills: this.lastStandKills, lastStandAtMs: this.lastStandAtMs };
  }
}

/** The stakes cause of a defeat from one side's facts, or null when neither rule applies (first rule wins). */
export function defeatCause(f: DefeatFacts): DefeatCause | null {
  if (f.baseDamageBp > 0 && f.ropeDamageBp > 0) {
    const shareBp = Math.floor((Math.min(f.ropeDamageBp, f.baseDamageBp) * 10000) / f.baseDamageBp);
    if (shareBp >= DEFEAT_ROPE_SHARE_BP) return { kind: 'rope', shareBp };
  }
  if (f.lastStandKills >= DEFEAT_LAST_STAND_KILLS && f.lastStandAtMs !== null) return { kind: 'lastStand', kills: f.lastStandKills, atMs: f.lastStandAtMs };
  return null;
}

/** The Result line's i18n key for a cause. */
export function defeatCauseKey(c: DefeatCause): string {
  return c.kind === 'rope' ? 'stakes.result.rope' : 'stakes.result.lastStand';
}
