/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10): the scripted bait check and the lane runner's
 * delayed groups it needs.
 */
import { describe, expect, it } from 'vitest';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { BAIT_GAIN_MIN_BP, BAIT_GAP_MS, BAIT_SAMURAI, BAIT_SEEDS, baitArmSetup, baitCards, baitCheck, baitVerdict, CUT_BAIT_MIN_BP, cutBaitMet, type BaitArm } from '../signatures/firstCut';
import { runLane } from '../signatures/scenarios';
import { expectEngages } from './engage';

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

  it('judges now that the sim cuts (SIM-C3): cuts fire with the cut on, none with it off, and a verdict', () => {
    const r = baitCheck(sh, 2);
    expect(r).not.toBeNull();
    if (!r) return;
    expect(r.on.bait.cuts + r.on.plain.cuts).toBeGreaterThan(0);
    expect(r.off.bait.cuts + r.off.plain.cuts).toBe(0);
    expect(['pass', 'fail']).toContain(r.verdict);
    expect(typeof r.pass).toBe('boolean');
  });

  it('spawns the Heavy 2.5 s after the bait, with neither flag held', () => {
    expect(BAIT_GAP_MS).toBe(2500);
    const s = baitArmSetup('foot_samurai', 'pike_pair', 'stirrup_spear', 1);
    expect(s.hold).toEqual([null, null]);
    expect(s.groups[0][1]?.delayMs).toBe(2500);
  });

  it('passes the shared engagement pin: every samurai swings, on the bait in the bait arm and on the Heavy in the plain arm', () => {
    const arms = (first: string, second: string) => Array.from({ length: 4 }, (_, k) => runLane(sh, baitArmSetup('foot_samurai', first, second, 1 + k)));
    expectEngages(arms('pike_pair', 'stirrup_spear'), { side: 1, attacker: 'foot_samurai', targets: ['pike_pair'] }, 'bait arm');
    expectEngages(arms('stirrup_spear', 'pike_pair'), { side: 1, attacker: 'foot_samurai', targets: ['stirrup_spear'], minOnBp: 10000 }, 'plain arm');
  });

  it('makes three samurai of four open on the bait in the bait arm and all four on the Heavy in the plain arm, in every seed and at the gap ± 0.5 s (push 21 FIX 1, push 23 FIX 1)', () => {
    for (const gap of [BAIT_GAP_MS - 500, BAIT_GAP_MS, BAIT_GAP_MS + 500]) {
      for (let seed = 1; seed <= BAIT_SEEDS; seed += 1) {
        const bait = runLane(sh, baitArmSetup('foot_samurai', 'pike_pair', 'stirrup_spear', seed, gap));
        expect(bait.firstTarget[1], `bait arm, gap ${gap}, seed ${seed}`).toBe('pike_pair');
        // at the gap itself, three of the four samurai open on the pikes and the fourth reaches the Heavy with its cut
        // ready (push 23 FIX 1); at ± 0.5 s only more of them on the pikes, since every samurai opens on the pikes from
        // about 3.3 s, too near the + 0.5 s case to pin its split (push 24 nit 1)
        if (gap === BAIT_GAP_MS) expect(bait.openedOn[1], `bait arm, gap ${gap}, seed ${seed}`).toEqual({ pike_pair: 3, stirrup_spear: 1 });
        else expect(bait.openedOn[1]['pike_pair'] ?? 0, `bait arm, gap ${gap}, seed ${seed}`).toBeGreaterThan(bait.openedOn[1]['stirrup_spear'] ?? 0);
        const plain = runLane(sh, baitArmSetup('foot_samurai', 'stirrup_spear', 'pike_pair', seed, gap));
        expect(plain.firstTarget[1], `plain arm, gap ${gap}, seed ${seed}`).toBe('stirrup_spear');
        expect(plain.openedOn[1], `plain arm, gap ${gap}, seed ${seed}`).toEqual({ stirrup_spear: BAIT_SAMURAI });
      }
    }
  }, 60_000);

  it('lets the samurai fight the bait: the Pike Pair alone does not beat the four of them (push 19 FIX 2)', () => {
    for (const seed of [1, 2, 3]) {
      const alone = runLane(sh, baitArmSetup('foot_samurai', 'pike_pair', null, seed));
      expect(alone.hpLeftBp[1], `seed ${seed}`).toBeGreaterThan(0);
      expect(alone.scoreBp, `seed ${seed}`).toBeLessThan(5000);
    }
  });

  it('is deterministic', () => {
    expect(baitCheck(sh, 2)).toEqual(baitCheck(sh, 2));
  });
});

describe('the bait verdict (pure)', () => {
  const arm = (scoreBp: number, cuts: number): BaitArm => ({ scoreBp, cuts });
  const off = { bait: arm(6000, 0), plain: arm(5000, 0) }; // gain without the cut: 1000 bp

  it('passes at 15 points and fails just under', () => {
    expect(BAIT_GAIN_MIN_BP).toBe(1500);
    const at = baitVerdict({ bait: arm(7500, 8), plain: arm(5000, 4) }, off);
    expect([at.gainOnBp, at.gainOffBp, at.pointsBp]).toEqual([2500, 1000, 1500]);
    expect([at.verdict, at.pass]).toEqual(['pass', true]);
    const under = baitVerdict({ bait: arm(7499, 8), plain: arm(5000, 4) }, off);
    expect([under.pointsBp, under.verdict, under.pass]).toEqual([1499, 'fail', false]);
  });

  it('cannot judge without cuts, and calls the check invalid when the control arms cut', () => {
    expect(baitVerdict({ bait: arm(9000, 0), plain: arm(1000, 0) }, off)).toMatchObject({ verdict: 'inert', pass: null });
    const leaky = { bait: arm(6000, 1), plain: arm(5000, 0) };
    expect(baitVerdict({ bait: arm(9000, 8), plain: arm(1000, 4) }, leaky)).toMatchObject({ verdict: 'invalid', pass: null });
  });

  it('judges cut_bait on the bait arm with the cut: 60% passes, just under fails (push 25 FIX 2)', () => {
    expect(CUT_BAIT_MIN_BP).toBe(6000);
    expect(cutBaitMet(6000)).toBe(true);
    expect(cutBaitMet(5999)).toBe(false);
    const at = baitVerdict({ bait: arm(6000, 8), plain: arm(5000, 4) }, off);
    expect([at.cutBaitBp, at.cutBaitVerdict]).toEqual([6000, 'pass']);
    // its own bar: the gain check fails here (1000 - 1000 = 0 points) while cut_bait passes
    expect(at.verdict).toBe('fail');
    expect(baitVerdict({ bait: arm(5999, 8), plain: arm(5000, 4) }, off).cutBaitVerdict).toBe('fail');
    expect(baitVerdict({ bait: arm(9000, 0), plain: arm(1000, 0) }, off).cutBaitVerdict).toBe('inert');
    expect(baitVerdict({ bait: arm(9000, 8), plain: arm(1000, 4) }, { bait: arm(6000, 1), plain: arm(5000, 0) }).cutBaitVerdict).toBe('invalid');
  });

});

describe('delayed lane groups', () => {
  const setup = (delayMs: number) => ({
    groups: [[{ card: 'pike_pair', count: 1, p: 250 }, { card: 'stirrup_spear', count: 1, p: 250, delayMs }], [{ card: 'foot_samurai', count: 4, p: 450 }]] as const,
    hold: [null, 450] as [null, number],
    seconds: 60,
    seed: 1,
  });

  it('spawns a delayed group later', () => {
    const now = runLane(sh, setup(0) as never);
    const later = runLane(sh, setup(5000) as never);
    expect(later.scoreBp).not.toBe(now.scoreBp);
    expect(later.ticks).toBeGreaterThan(now.ticks);
  });

  it('does not count a side as wiped while its group is still to come (push 19 FIX 3)', () => {
    // unheld, the samurai kill the Pike Pair long before 30 s; the run must go on past the Heavy's spawn
    const charge = (delayMs: number) => ({ ...setup(delayMs), hold: [null, null] as [null, null] });
    const pikesOnly = runLane(sh, { ...charge(0), groups: [[setup(0).groups[0][0]], setup(0).groups[1]] } as never);
    expect(pikesOnly.hpLeftBp[0]).toBe(0);
    expect(pikesOnly.ticks).toBeLessThan(30 * 20);
    const late = runLane(sh, charge(30_000) as never);
    expect(late.ticks).toBeGreaterThan(30 * 20);
  });

  it('counts a group still to come at the end with its full HP', () => {
    // a 90 s delay in a 60 s run: the Heavy never spawns but is fielded, so side 0 keeps its whole HP share
    const r = runLane(sh, { ...setup(90_000), hold: [null, null], groups: [[setup(0).groups[0][0], { card: 'stirrup_spear', count: 1, p: 250, delayMs: 90_000 }], setup(0).groups[1]] } as never);
    expect(r.hpLeftBp[0]).toBeGreaterThan(0);
  });

  it('leaves a set-up without delays as it was', () => {
    const a = runLane(sh, setup(0) as never);
    const { delayMs: _d, ...plain } = setup(0).groups[0][1];
    const b = runLane(sh, { ...setup(0), groups: [[setup(0).groups[0][0], plain], setup(0).groups[1]] } as never);
    expect(a).toEqual(b);
  });
});
