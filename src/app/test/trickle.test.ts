import { describe, expect, it } from 'vitest';
import type { SimEvent, SimState } from '@/contracts';
import { content } from '@/content';
import { lossTipKey, TRICKLE_TIP_KEY, TrickleDetector } from '../trickle';

type Units = SimState['units'];

const spawn = (side: 0 | 1, card = 'bonker', summoned = false): SimEvent => ({ e: 'unitSpawned', id: 1, side, card, x: 0, summoned, level: 1 }) as unknown as SimEvent;
type Sides = SimState['sides'];
const stance = (mode: 'charge' | 'hold' | 'fallback'): Sides => [{ stance: mode }, { stance: 'charge' }] as unknown as Sides;
const charging = stance('charge');
const army = (mine: string[], theirs: string[]): Units => [...mine.map((card) => ({ side: 0, card })), ...theirs.map((card) => ({ side: 1, card }))] as unknown as Units;

/** Feeds spawns of the player's side at the given ticks against a fixed lane. */
function run(ticks: number[], units: Units, o: { summoned?: boolean; sides?: (tick: number) => Sides } = {}): TrickleDetector {
  const d = new TrickleDetector(content, 0);
  for (const tick of ticks) d.update([spawn(0, 'bonker', o.summoned)], { tick, units, sides: o.sides?.(tick) ?? charging });
  return d;
}

describe('trickle detector (A16.6)', () => {
  const outnumbered = army(['bonker'], ['tuskback', 'tuskback']);

  it('fires on 6 spawns in 30 s, none within 2 s, while the enemy army is ≥ 1.5 × yours', () => {
    const d = run([0, 50, 100, 150, 200, 250], outnumbered);
    expect(d.fired).toBe(true);
    expect(d.firstTick).toBe(250);
  });

  it('stays quiet for a wave (two spawns within 2 s), for 5 spawns, or spread over more than 30 s', () => {
    expect(run([0, 50, 100, 150, 200, 230], outnumbered).fired).toBe(false);
    expect(run([0, 50, 100, 150, 200], outnumbered).fired).toBe(false);
    expect(run([0, 130, 260, 390, 520, 650], outnumbered).fired).toBe(false);
  });

  it('stays quiet when the enemy army is not 1.5 × yours, and ignores summoned units and the foe', () => {
    expect(run([0, 50, 100, 150, 200, 250], army(['tuskback'], ['tuskback'])).fired).toBe(false);
    expect(run([0, 50, 100, 150, 200, 250], outnumbered, { summoned: true }).fired).toBe(false);
    const d = new TrickleDetector(content, 0);
    for (const tick of [0, 50, 100, 150, 200, 250]) d.update([spawn(1)], { tick, units: outnumbered, sides: charging });
    expect(d.fired).toBe(false);
  });

  it('does not count troops sent while the army stands on Hold: they gather at the flag (SMALL-FIXES-4 item 6)', () => {
    const ticks = [0, 50, 100, 150, 200, 250];
    expect(run(ticks, outnumbered, { sides: () => stance('hold') }).fired).toBe(false);
    // two of the six on Hold: four counted spawns are not six
    expect(run(ticks, outnumbered, { sides: (t) => stance(t === 50 || t === 150 ? 'hold' : 'charge') }).fired).toBe(false);
    // Fall back is not the gathering the tip asks for (the brief: Hold only): those still count
    expect(run(ticks, outnumbered, { sides: () => stance('fallback') }).fired).toBe(true);
    // after the gathering, six sent one by one on Charge still fire it
    expect(run([...ticks, 300, 350, 400, 450, 500, 550], outnumbered, { sides: (t) => stance(t < 300 ? 'hold' : 'charge') }).firstTick).toBe(550);
  });

  it('shows the wave tip only after a loss where it fired', () => {
    expect(lossTipKey({ won: false, draw: false, trickled: true })).toBe(TRICKLE_TIP_KEY);
    expect(lossTipKey({ won: true, draw: false, trickled: true })).toBeNull();
    expect(lossTipKey({ won: false, draw: true, trickled: true })).toBeNull();
    expect(lossTipKey({ won: false, draw: false, trickled: false })).toBeNull();
  });
});
