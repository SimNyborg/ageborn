/**
 * Item 57 C6: the guard room. Between swings a melee unit stands in its idle frame; a club or a sword held out in that
 * frame reached through the foe's face at the impact frame's stand-off. The staging stands the pair a little further
 * apart, never past where the swing still lands, and not at all for a unit with a `ready` loop (`guardDown`).
 */
import { describe, expect, it } from 'vitest';
import { CONTACT_DEFAULTS, stage, type Reach, type StageBody, type StageUnit } from '../contact';

/** The Bonker's attack A and its idle frame (the club held 60 lu out, the torso 15 lu). */
const BONKER: Reach = { tipLu: 67.2, lungeLu: 12.7, frontLu: 60.2, backLu: 19.5, torsoFrontLu: 14.7, torsoBackLu: 12.8 };
const BONKER_BODY: StageBody = { front: 60.2, back: 19.5, torsoFront: 14.7, torsoBack: 12.8 };
/** A spearman: its idle frame holds the spear 84 lu out, further than its thrust reaches at the ideal stand-off. */
const SPEAR: Reach = { tipLu: 72, lungeLu: 10, frontLu: 84, backLu: 18, torsoFrontLu: 14, torsoBackLu: 12 };
const SPEAR_BODY: StageBody = { front: 84, back: 18, torsoFront: 14, torsoBack: 12 };
/** A brawler whose idle frame holds nothing out (fists): its frame front is its torso's. */
const FISTS: Reach = { tipLu: 40, lungeLu: 8, frontLu: 18, backLu: 16, torsoFrontLu: 14, torsoBackLu: 12 };
const FISTS_BODY: StageBody = { front: 18, back: 16, torsoFront: 14, torsoBack: 12 };

const unit = (o: Partial<StageUnit> & Pick<StageUnit, 'id' | 'side' | 'x'>): StageUnit => ({ air: false, sizeLu: 24, target: null, reach: BONKER, body: BONKER_BODY, ...o });

function gap(r: ReturnType<typeof stage>, a: StageUnit, b: StageUnit): number {
  return (b.x + (r.offset.get(b.id) ?? 0) - (a.x + (r.offset.get(a.id) ?? 0))) * (a.side === 0 ? 1 : -1);
}

/** The separation at which a's swing still lands at the window's shallow end on a one-sided swing. */
const shallow = (a: Reach, vTorso: number): number => a.tipLu - CONTACT_DEFAULTS.compSingle * a.lungeLu + (1 - CONTACT_DEFAULTS.depthMin) * vTorso;

describe('item 57 C6: the guard room', () => {
  // a spearman thrusting at a Bonker that does not fight back (a one-sided swing)
  const a = unit({ id: 1, side: 0, x: 980, target: 2, reach: SPEAR, body: SPEAR_BODY });
  const v = unit({ id: 2, side: 1, x: 1040, reach: null });

  it('the Bonker needs none: its ideal stand-off already keeps its idle club out of the foe', () => {
    const b = unit({ id: 1, side: 0, x: 980, target: 2 });
    expect(gap(stage([b, v]), b, v)).toBeCloseTo(gap(stage([b, v], null, { guardInLu: 0 }), b, v), 9);
  });

  it('stands a spear wielder further from its foe than the swing alone asks, and the blow still lands', () => {
    const off = gap(stage([a, v], null, { guardInLu: 0 }), a, v);
    const on = gap(stage([a, v]), a, v);
    expect(on).toBeGreaterThan(off + 3);
    // never past the shallow end of the swing's window: the club still lands inside the foe
    expect(on).toBeCloseTo(shallow(SPEAR, 14.7), 6);
    // the idle spear reaches into the foe's front by as little as the thrust allows (here: less than without the room)
    expect(84 + 14.7 - on).toBeLessThan(84 + 14.7 - off);
  });

  it('a unit with a ready loop (guardDown) or with nothing held out gets no guard room', () => {
    const off = gap(stage([a, v], null, { guardInLu: 0 }), a, v);
    expect(gap(stage([{ ...a, guardDown: true }, v]), a, v)).toBeCloseTo(off, 9);
    const f = unit({ id: 1, side: 0, x: 980, target: 2, reach: FISTS, body: FISTS_BODY });
    expect(gap(stage([f, v]), f, v)).toBeCloseTo(gap(stage([f, v], null, { guardInLu: 0 }), f, v), 9);
  });

  it('a duel keeps the same stand-off through the swing and between swings (no stepping in and out)', () => {
    const p = unit({ id: 1, side: 0, x: 980, target: 2, impactTick: 20, reach: SPEAR, body: SPEAR_BODY });
    const q = unit({ id: 2, side: 1, x: 1017, target: 1, impactTick: 31, reach: SPEAR, body: SPEAR_BODY });
    const during = gap(stage([p, q]), p, q);
    // between swings the sim clears nothing the staging reads: the next frame gives the same answer
    const between = gap(stage([p, q]), p, q);
    expect(between).toBeCloseTo(during, 9);
    expect(during).toBeGreaterThan(gap(stage([p, q], null, { guardInLu: 0 }), p, q));
  });

  it('the approach takes the same stand-off, so a duel starts where its walk-up left it', () => {
    const range = 10;
    // two Bonkers walking into each other, parked at their contact distance this frame
    const w1 = unit({ id: 1, side: 0, x: 980, rangeLu: range, reach: SPEAR, body: SPEAR_BODY });
    const w2 = unit({ id: 2, side: 1, x: 980 + range + 24, rangeLu: range, reach: SPEAR, body: SPEAR_BODY });
    const walked = gap(stage([w1, w2]), w1, w2);
    const d1 = { ...w1, target: 2, rangeLu: undefined };
    const d2 = { ...w2, target: 1, rangeLu: undefined };
    const fought = gap(stage([d1, d2]), d1, d2);
    expect(Math.abs(walked - fought)).toBeLessThan(1);
  });
});
