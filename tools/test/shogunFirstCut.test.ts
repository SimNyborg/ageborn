/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10): the scripted bait check and the lane runner's
 * delayed groups it needs.
 */
import { describe, expect, it } from 'vitest';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { BAIT_SAMURAI, baitCards, baitCheck } from '../signatures/firstCut';
import { runLane } from '../signatures/scenarios';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });

describe('the bait check (4.10)', () => {
  it('reads its cards from the content: the Pike Pair and the Stirrup Spear against the Foot Samurai', () => {
    const c = baitCards(sh);
    expect(c?.age).toBe('shogun');
    expect([c?.samurai.id, c?.bait.id, c?.heavy.id]).toEqual(['foot_samurai', 'pike_pair', 'stirrup_spear']);
    expect(baitCards(liveContent)).toBeNull();
    expect(baitCheck(liveContent, 1)).toBeNull();
  });

  it('holds the gold equal: both arms spend what the four samurai cost', () => {
    const r = baitCheck(sh, 2);
    expect(r?.armGold).toBe(200);
    expect(r?.samuraiGold).toBe(200);
    expect(BAIT_SAMURAI).toBe(4);
  });

  it('cannot judge while the sim builds the First Cut inert: no cut fires, the control pair scores the same', () => {
    const r = baitCheck(sh, 2);
    expect(r).not.toBeNull();
    if (!r) return;
    expect(r.on.bait.cuts + r.on.plain.cuts).toBe(0);
    expect(r.on).toEqual(r.off);
    expect(r.points).toBe(0);
    expect(r.pass).toBeNull();
  });

  it('is deterministic', () => {
    expect(baitCheck(sh, 2)).toEqual(baitCheck(sh, 2));
  });
});

describe('delayed lane groups', () => {
  const setup = (delayMs: number) => ({
    groups: [[{ card: 'pike_pair', count: 1, p: 250 }, { card: 'stirrup_spear', count: 1, p: 250, delayMs }], [{ card: 'foot_samurai', count: 4, p: 450 }]] as const,
    hold: [null, 450] as [null, number],
    seconds: 60,
    seed: 1,
  });

  it('spawns a delayed group later and does not end the fight before it comes', () => {
    const now = runLane(sh, setup(0) as never);
    const later = runLane(sh, setup(5000) as never);
    expect(later.scoreBp).not.toBe(now.scoreBp);
    expect(later.ticks).toBeGreaterThan(now.ticks);
    // the samurai are not counted as winners while the Heavy is still to come: with a 30 s delay the run lasts past it
    const late = runLane(sh, setup(30_000) as never);
    expect(late.ticks).toBeGreaterThan(30 * 20);
  });

  it('leaves a set-up without delays as it was', () => {
    const a = runLane(sh, setup(0) as never);
    const { delayMs: _d, ...plain } = setup(0).groups[0][1];
    const b = runLane(sh, { ...setup(0), groups: [[setup(0).groups[0][0], plain], setup(0).groups[1]] } as never);
    expect(a).toEqual(b);
  });
});
