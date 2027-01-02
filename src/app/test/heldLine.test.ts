/**
 * HELD-LINE-TIP: the held-line detector and its place in the loss tips. The tip shows after a loss where the player's
 * troops died into a held line (turrets, a line on Hold deep in the enemy half) with no siege troop sent, and names a
 * siege card the player has; it stays quiet after a rush, at the Final Bell with the line in the middle, and when a
 * siege troop was sent.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CardId, MatchConfig, SimEvent, SimState } from '@/contracts';
import { content } from '@/content';
import { LANE_MLU } from '@/core';
import { HELD_LINE_ADD_TIP_KEY, HELD_LINE_GATHER_TIP_KEY, HELD_LINE_TIP_KEY, HeldLineDetector, siegeCardsOf } from '../heldLine';
import { starterLoadouts, uniformLevels } from '../matchSetup';
import { lossTip, TRICKLE_TIP_KEY } from '../trickle';

const MEDIEVAL = content.formats['short']!.ages.indexOf('medieval');

function config(o: { plan?: (CardId | null)[]; owned?: CardId[] } = {}): MatchConfig {
  const loadouts = starterLoadouts(content);
  if (o.plan) loadouts.medieval = { ...loadouts.medieval!, units: o.plan };
  const levels: Record<CardId, number> = {};
  for (const c of o.owned ?? ['footman', 'longbowman', 'knight']) levels[c] = 1;
  return {
    seed: 1,
    format: 'short',
    content,
    sides: [
      { label: 'Player', isBot: false, loadouts, levels, skins: {} },
      { label: 'AI', isBot: true, loadouts: starterLoadouts(content), levels: uniformLevels(content, 1), skins: {} },
    ],
  };
}

/** The sim state at `tick`, the enemy's front troop at `front` (share of the lane from the player's base). */
function state(tick: number, front: number): SimState {
  return {
    tick,
    units: [{ side: 1, hp: 100, x: Math.round(front * LANE_MLU), card: 'footman' }],
    sides: [{ ageIndex: MEDIEVAL, stance: 'charge' }, { ageIndex: MEDIEVAL, stance: 'charge' }],
  } as unknown as SimState;
}

/** A player troop's death at `p` (share of the lane from the player's base). */
function died(p: number): SimEvent {
  return { e: 'died', id: 1, side: 0, card: 'footman', killerId: 2, killerCard: 'footman', killerKind: 'unit', killerSide: 1, bountyGold: 0, bountyXp: 0, x: Math.round(p * LANE_MLU) } as unknown as SimEvent;
}

const spawn = (card: CardId): SimEvent => ({ e: 'unitSpawned', id: 9, side: 0, card, x: 0 }) as unknown as SimEvent;

/**
 * A match of `seconds`: the enemy's front stays at `front` (their half past 0.5), and the deaths and spawns given land
 * one a second from the start.
 */
function run(d: HeldLineDetector, o: { seconds?: number; front?: number; events?: SimEvent[] }): void {
  const events = o.events ?? [];
  for (let s = 0; s < (o.seconds ?? 120); s += 1) d.update(s < events.length ? [events[s]!] : [], state(s * 20, o.front ?? 0.6));
}

const deaths = (n: number, p: number): SimEvent[] => [...Array(n)].map(() => died(p));

describe('the held-line detector (HELD-LINE-TIP)', () => {
  it('names the siege card in the plan for the age where the line held', () => {
    const siege = siegeCardsOf(content, 'medieval');
    expect(siege.length).toBeGreaterThan(0);
    const d = new HeldLineDetector(config({ plan: ['footman', 'longbowman', siege[0]!, null, null] }), 0);
    run(d, { events: deaths(6, 0.7) });
    // no age: the card is in the plan already, so the Result offers no way to the Army
    expect(d.tip()).toEqual({ key: HELD_LINE_TIP_KEY, card: siege[0] });
  });

  it('with none in the plan, names one the player owns and the age it goes into; with none owned, says to gather and charge together', () => {
    // a Short War (Stone, Bronze, Medieval): the Wooden Horse, owned, goes into Bronze
    const horse: CardId = 'wooden_horse';
    expect(siegeCardsOf(content, 'bronze')).toContain(horse);
    const d = new HeldLineDetector(config({ owned: ['footman', horse, 'bronze_cannon'] }), 0);
    run(d, { events: deaths(8, 0.7) });
    expect(d.tip()).toEqual({ key: HELD_LINE_ADD_TIP_KEY, card: horse, age: 'bronze' as AgeId });
    // an age without a siege troop uses its artillery: Gunpowder's Bronze Cannon
    expect(siegeCardsOf(content, 'gunpowder')).toContain('bronze_cannon');
    const none = new HeldLineDetector(config(), 0);
    run(none, { events: deaths(8, 0.7) });
    expect(none.seen).toBe(true);
    expect(none.tip()).toEqual({ key: HELD_LINE_GATHER_TIP_KEY });
  });

  it('does not tell a player who gathered on Hold to gather; the siege card still gets its tip', () => {
    const play = (cfg: MatchConfig, holdOf: number): HeldLineDetector => {
      const d = new HeldLineDetector(cfg, 0);
      for (let k = 0; k < 120; k += 1) {
        const st = state(k * 20, 0.6);
        if (k % 10 < holdOf) (st.sides[0] as { stance: string }).stance = 'hold';
        d.update(k < 8 ? [died(0.7)] : [], st);
      }
      return d;
    };
    expect(play(config(), 3).tip()).toEqual({ key: HELD_LINE_GATHER_TIP_KEY });
    expect(play(config(), 4).tip()).toBeNull();
    expect(play(config(), 7).tip()).toBeNull();
    const siege = siegeCardsOf(content, 'medieval')[0]!;
    expect(play(config({ plan: ['footman', siege, null, null, null] }), 7).tip()).toEqual({ key: HELD_LINE_TIP_KEY, card: siege });
  });

  it('in a war of the Stone Age alone, which has no siege troop, still gives the advice (Moss on War Path Stone L7)', () => {
    expect(siegeCardsOf(content, 'stone')).toEqual([]);
    const cfg = { ...config({ owned: ['footman', 'wooden_horse'] }), format: 'w1.stone' } as MatchConfig;
    const d = new HeldLineDetector(cfg, 0);
    for (let k = 0; k < 120; k += 1) {
      const st = state(k * 20, 0.6);
      (st.sides as unknown as { ageIndex: number }[]).forEach((x) => (x.ageIndex = 0));
      d.update(k < 8 ? [died(0.7)] : [], st);
    }
    // the Wooden Horse is owned, but Bronze is not in this war
    expect(d.tip()).toEqual({ key: HELD_LINE_GATHER_TIP_KEY });
    expect(lossTip({ won: false, draw: false, trickled: true, heldLine: d.tip() })).toEqual({ key: HELD_LINE_GATHER_TIP_KEY });
  });

  it('stays quiet after a rush: the enemy came to the player, and the troops fell at home', () => {
    const siege = siegeCardsOf(content, 'medieval')[0]!;
    const cfg = config({ plan: ['footman', siege, null, null, null] });
    const rush = new HeldLineDetector(cfg, 0);
    run(rush, { front: 0.2, events: deaths(12, 0.15) });
    expect(rush.tip()).toBeNull();
    // the enemy stays home but the troops fell at home (a defence that held, not a line the player ran into)
    const home = new HeldLineDetector(cfg, 0);
    run(home, { front: 0.6, events: deaths(12, 0.3) });
    expect(home.tip()).toBeNull();
  });

  it('stays quiet at the Final Bell with the line in the middle', () => {
    const siege = siegeCardsOf(content, 'medieval')[0]!;
    const middle = new HeldLineDetector(config({ plan: ['footman', siege, null, null, null] }), 0);
    // the front sways around the centre and the troops fall there
    const events = [...Array(20)].map((_, k) => died(0.46 + (k % 3) * 0.03));
    for (let s = 0; s < 300; s += 1) middle.update(s < events.length ? [events[s]!] : [], state(s * 20, s % 3 === 0 ? 0.52 : 0.44));
    expect(middle.tip()).toBeNull();
  });

  it('stays quiet when a siege troop was sent', () => {
    const siege = siegeCardsOf(content, 'medieval')[0]!;
    const sent = new HeldLineDetector(config({ plan: ['footman', siege, null, null, null] }), 0);
    run(sent, { events: [spawn(siege), ...deaths(10, 0.7)] });
    expect(sent.tip()).toBeNull();
  });
});

describe('the held-line tip among the loss tips', () => {
  const heldLine = { key: HELD_LINE_TIP_KEY, card: 'battering_ram' };
  it('comes after the heavy gap and before the wave tip; never after a win', () => {
    expect(lossTip({ won: false, draw: false, trickled: true, heldLine })).toMatchObject({ key: HELD_LINE_TIP_KEY, card: 'battering_ram' });
    expect(lossTip({ won: false, draw: false, trickled: true, heldLine, heavyGap: { card: 'pikeman', age: 'medieval' } })?.key).toBe('app.tip.heavyGap');
    expect(lossTip({ won: false, draw: false, trickled: true, heldLine: null })?.key).toBe(TRICKLE_TIP_KEY);
    expect(lossTip({ won: true, draw: false, trickled: true, heldLine })).toBeNull();
    // with the stakes on: after the defeat's cause, before the wave tip
    expect(lossTip({ won: false, draw: false, trickled: true, heldLine, cause: null })?.key).toBe(HELD_LINE_TIP_KEY);
  });
});
