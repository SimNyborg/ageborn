/**
 * The "held line" detector (HELD-LINE-TIP; docs/reports/cloud-war-path-walls.md part 3): the player lost against a
 * General who holds her line (Mama Moss: early turrets, the Hold stance), sending troops into it a few at a time, and
 * never brought a siege troop. The same stand-in that wins 6-58% against her wins 36-69% with one change: gather at
 * the flag until the army is bigger and has a siege troop in it, then Charge. After such a loss the Result says so and
 * names the siege card ("{card} breaks a held line. ..."). Where the player has none (the Stone Age has no siege troop, and
 * early on few own one), it gives the other half of the advice, which works alone: over the War Path the stand-in that
 * gathers and then charges wins 26.1% of the losses where this shows, 12.8% when it plays the same way again (and no more
 * than before in the losses where it does not show). A player whose army stood on Hold for a good part of the match did
 * gather already, so that half of the advice stays away (`GATHERED_BP`, R11 delta review).
 *
 * "A held line" as the sim shows it: the enemy army stayed in its own half for at least 45% of the match (sampled once a
 * second while it had troops on the lane), at least 6 of the player's troops died past 55% of the lane, and no siege
 * troop was sent this match. (Moss's stance reads Charge most of the time: her line holds through turrets and where it
 * stands, so the stance is not the test; measured in docs/reports/cloud-r6-leftovers.md, HELD-LINE-TIP.) Pure over the
 * sim's events and state.
 */
import type { AgeId, CardId, CompiledContent, MatchConfig, Side, SimEvent, SimState } from '@/contracts';
import { LANE_MLU } from '@/core';

/** Deaths into the held line before the tip can show ... */
export const HELD_MIN_DEATHS = 6;
/** ... counted past this share of the lane (bp, from the player's base) ... */
export const HELD_DEEP_BP = 5500;
/** ... while the enemy army stayed in its own half at least this share of the match (bp). */
export const HELD_HOME_BP = 4500;

/**
 * On Hold for this share of the match (bp, sampled once a second), the player gathered already: no "gather" tip. The
 * stand-in that gathers to 10 population and charges is on Hold for 54-80% of its losses, the one that never does 0%.
 */
export const GATHERED_BP = 4000;

/** The tip's i18n keys: the card is in the plan for that age; or it is owned and the tip says which age to add it to. */
export const HELD_LINE_TIP_KEY = 'app.tip.heldLine';
export const HELD_LINE_ADD_TIP_KEY = 'app.tip.heldLineAdd';
/** No siege card to name: gather, then charge together. */
export const HELD_LINE_GATHER_TIP_KEY = 'app.tip.heldLineGather';

/**
 * The siege troops of an age (role `siege`), or where an age has none, its artillery (Gunpowder's Bronze Cannon and
 * Rocket Cart): released, visible cards only.
 */
export function siegeCardsOf(content: CompiledContent, age: AgeId): CardId[] {
  const of = (role: string): CardId[] =>
    Object.keys(content.units)
      .filter((id) => {
        const u = content.units[id];
        return u !== undefined && !u.hidden && u.released !== false && u.age === age && u.role === role;
      })
      .sort();
  const siege = of('siege');
  return siege.length > 0 ? siege : of('artillery');
}

export interface HeldLine {
  key: typeof HELD_LINE_TIP_KEY | typeof HELD_LINE_ADD_TIP_KEY | typeof HELD_LINE_GATHER_TIP_KEY;
  /** The siege card named; none on the "gather" tip. */
  card?: CardId;
  /** The age the card goes into: only on the "add" tip, which opens that age's Army tab (a card in the plan needs no visit). */
  age?: AgeId;
}

export class HeldLineDetector {
  private deaths = 0;
  private held = 0;
  /** Held deaths per age, to name the age where the line held. */
  private heldIn = new Map<AgeId, number>();
  private siegeSent = false;

  constructor(
    private readonly config: Readonly<MatchConfig>,
    private readonly side: Side,
  ) {}

  /** Samples (once a second) with enemy troops on the lane, and those where all of them stood in their own half. */
  private samples = 0;
  private home = 0;
  /** Every sample of the match, and those with the player's army on Hold. */
  private seconds = 0;
  private onHold = 0;

  update(events: readonly SimEvent[], state: Readonly<SimState>): void {
    const content = this.config.content;
    const me = this.side;
    const foe = me === 0 ? 1 : 0;
    if (state.tick % 20 === 0) {
      this.seconds += 1;
      if (state.sides[me].stance === 'hold') this.onHold += 1;
      let front = Infinity;
      for (const u of state.units) {
        if (u.side !== foe || u.hp <= 0) continue;
        front = Math.min(front, me === 0 ? u.x : LANE_MLU - u.x);
      }
      if (front !== Infinity) {
        this.samples += 1;
        if (front * 2 >= LANE_MLU) this.home += 1;
      }
    }
    for (const e of events) {
      if (e.e === 'unitSpawned' && e.side === me && !e.summoned) {
        const u = content.units[e.card];
        if (u && (u.role === 'siege' || u.role === 'artillery')) this.siegeSent = true;
      } else if (e.e === 'died' && e.side === me) {
        this.deaths += 1;
        const p = me === 0 ? e.x : LANE_MLU - e.x;
        const held = p * 10000 > HELD_DEEP_BP * LANE_MLU;
        if (!held) continue;
        this.held += 1;
        const age = content.formats[this.config.format]?.ages[state.sides[me].ageIndex];
        if (age) this.heldIn.set(age, (this.heldIn.get(age) ?? 0) + 1);
      }
    }
  }

  /** The pattern was seen (whatever the outcome): enough deaths into a held line, no siege troop sent. */
  get seen(): boolean {
    return !this.siegeSent && this.held >= HELD_MIN_DEATHS && this.home * 10000 >= HELD_HOME_BP * Math.max(1, this.samples);
  }

  /** The tip for the Result after a loss, or null: a siege card in the plan for the age, else one the player owns, else the advice without a card (null again for a player who did gather). */
  tip(): HeldLine | null {
    if (!this.seen) return null;
    const content = this.config.content;
    const ages = content.formats[this.config.format]?.ages ?? [];
    let age: AgeId | null = null;
    for (const [a, n] of this.heldIn) if (age === null || n > (this.heldIn.get(age) ?? 0)) age = a;
    if (age === null) return null;
    const side = this.config.sides[this.side];
    const plan = side.loadouts[age]?.units ?? [];
    const siege = siegeCardsOf(content, age);
    const inPlan = siege.find((c) => plan.includes(c));
    if (inPlan) return { key: HELD_LINE_TIP_KEY, card: inPlan };
    // one they own: this age's first, then the nearest age of the war
    const at = ages.indexOf(age);
    const order = [...ages].map((a, k) => ({ a, d: Math.abs(k - at), k })).sort((x, y) => x.d - y.d || x.k - y.k);
    for (const { a } of order) {
      const owned = siegeCardsOf(content, a).find((c) => side.levels[c] !== undefined);
      if (owned) return { key: HELD_LINE_ADD_TIP_KEY, card: owned, age: a };
    }
    return this.onHold * 10000 >= GATHERED_BP * Math.max(1, this.seconds) ? null : { key: HELD_LINE_GATHER_TIP_KEY };
  }
}
