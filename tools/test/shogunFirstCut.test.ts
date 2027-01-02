/**
 * Item 15 phase 4 (`docs/design-history/item15-samurai-age.md` 4.10, as ruled on push 34's review): the bait check, the
 * held line and the lane runner's delayed and triggered groups they need.
 */
import { describe, expect, it } from 'vitest';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import {
  BAIT_BEHIND_LU,
  baitJitter,
  baitWindow,
  BAIT_WINDOW_FROM_LU,
  BAIT_WINDOW_SEEDS,
  BAIT_WINDOW_STEP_LU,
  distinctScores,
  BAIT_SAMURAI,
  BAIT_SEEDS,
  BAIT_TELL_MIN_BP,
  baitArmOf,
  baitArmSetup,
  baitCards,
  baitCheck,
  baitGainMet,
  baitVerdict,
  CHARGE_HOLD_P,
  baitTellMet,
  heldLine,
  LINE_EVERY_MS,
  pairedCi,
  type BaitArm,
  type BaitRun,
} from '../signatures/firstCut';
import { IDLE_TICKS, runLane } from '../signatures/scenarios';
import { expectEngages } from './engage';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });

describe('the bait check (4.10, ruling 3 on push 34)', () => {
  it('reads its cards from the content: the Bamboo Bearer as the bait, the Stirrup Spear, the Foot Samurai', () => {
    const c = baitCards(sh);
    expect(c?.age).toBe('shogun');
    expect([c?.samurai.id, c?.bait.id, c?.heavy.id]).toEqual(['foot_samurai', 'taketaba_bearer', 'stirrup_spear']);
    // the bait reaches no farther than the samurai, is Common and has a cost; the Pike Pair (reach 70) is not one
    expect(c?.bait.attacks[0]?.range ?? 99).toBeLessThanOrEqual(c?.samurai.attacks[0]?.range ?? 0);
    expect(c?.bait.rarity).toBe('common');
    expect(baitCards(liveContent)).toBeNull();
    expect(baitCheck(liveContent, 1)).toBeNull();
  });

  it('holds the gold equal: both arms spend the same two cards', () => {
    const r = baitCheck(sh, 2);
    expect(r?.armGold).toBe(r ? sh.units[r.bait]!.cost + sh.units[r.heavy]!.cost : -1);
    expect(BAIT_SAMURAI).toBe(4);
    expect(BAIT_SEEDS).toBe(80);
  });

  it('sets the arms up: the held line, the first card on the line standing, the second 150-250 lu behind on its trigger (jittered by seed)', () => {
    for (const seed of [1, 2, 7]) {
      const j = baitJitter(seed);
      const bait = baitArmSetup('foot_samurai', 'taketaba_bearer', 'stirrup_spear', true, seed);
      expect(bait.hold).toEqual([null, CHARGE_HOLD_P]);
      expect(bait.groups[1]).toEqual(heldLine('foot_samurai', BAIT_SAMURAI, j.everyMs));
      expect(bait.groups[0]).toEqual([
        { card: 'taketaba_bearer', count: 1, p: 250, when: 'held', charged: false },
        { card: 'stirrup_spear', count: 1, p: 250, when: 'met', behind: { group: 0, lu: j.behindLu }, charged: true },
      ]);
      const plain = baitArmSetup('foot_samurai', 'taketaba_bearer', 'stirrup_spear', false, seed);
      expect(plain.groups[1]).toEqual(bait.groups[1]);
      expect(plain.groups[0]).toEqual([
        { card: 'stirrup_spear', count: 1, p: 250, when: 'held', charged: true },
        { card: 'taketaba_bearer', count: 1, p: 250, when: { engaged: 0 }, behind: { group: 0, lu: j.behindLu }, charged: false },
      ]);
    }
    expect([BAIT_BEHIND_LU, LINE_EVERY_MS]).toEqual([200, 400]);
  });

  it('jitters by seed: behind 150-250 lu and cadence 350-450 ms in steps of 10, every value reached over 80 seeds (ruling 6 on push 35)', () => {
    const js = Array.from({ length: BAIT_SEEDS }, (_, k) => baitJitter(1 + k));
    const behind = new Set(js.map((j) => j.behindLu));
    const every = new Set(js.map((j) => j.everyMs));
    expect([...behind].sort((a, b) => a - b)).toEqual(Array.from({ length: 11 }, (_, k) => 150 + 10 * k));
    expect([...every].sort((a, b) => a - b)).toEqual(Array.from({ length: 11 }, (_, k) => 350 + 10 * k));
    // more distinct set-ups than 20 seeds gave before (two fights)
    expect(new Set(js.map((j) => `${j.behindLu}/${j.everyMs}`)).size).toBeGreaterThan(40);
    expect(baitJitter(5)).toEqual(baitJitter(5));
  });

  it('meets the tell in every seed: the bait draws the cuts, so the charge lands; first in, the Heavy is cut', () => {
    const arms = (baitFirst: boolean) => Array.from({ length: 6 }, (_, k) => runLane(sh, baitArmSetup('foot_samurai', 'taketaba_bearer', 'stirrup_spear', baitFirst, 1 + k)));
    const bait = arms(true);
    const plain = arms(false);
    // the front of the line opens on the bait; a samurai in the file behind may reach only the Heavy
    expectEngages(bait, { side: 1, attacker: 'foot_samurai', targets: ['taketaba_bearer'], minOnBp: 7500 }, 'bait arm');
    for (const r of bait) expect(r.firstTarget[1]).toBe('taketaba_bearer');
    expectEngages(plain, { side: 1, attacker: 'foot_samurai', targets: ['stirrup_spear'], minOnBp: 10000 }, 'plain arm');
    for (const r of bait) expect([r.chargeHits, r.chargeSpoiled, r.cuts]).toEqual([1, 0, BAIT_SAMURAI]);
    for (const r of plain) expect([r.chargeHits, r.chargeSpoiled, r.cuts]).toEqual([1, 1, BAIT_SAMURAI]);
  });

  it('judges the tell and the gain, and plays the control arms (the line\'s first swing releases the Heavy)', () => {
    const r = baitCheck(sh, 2);
    expect(r).not.toBeNull();
    if (!r) return;
    expect(r.on.bait.cuts + r.on.plain.cuts).toBeGreaterThan(0);
    expect(r.off.bait.cuts + r.off.plain.cuts).toBe(0);
    expect([r.verdict, r.pass]).toEqual(['pass', true]);
    expect(r.gainVerdict).toBe(r.gainMet ? 'pass' : 'fail');
    // with the cut off, the Heavy still comes in both arms
    expect([r.off.bait.chargeRuns, r.off.plain.chargeRuns]).toEqual([2, 2]);
  });

  it('is deterministic', () => {
    expect(baitCheck(sh, 2)).toEqual(baitCheck(sh, 2));
  });

  it('reads the bait window: the bait arm passes up to 700 lu behind, and fails one step on (push 36\'s review, finding 3)', () => {
    expect([BAIT_WINDOW_FROM_LU, BAIT_WINDOW_STEP_LU, BAIT_WINDOW_SEEDS]).toEqual([150, 50, 5]);
    expect(baitWindow(sh)).toBe(700);
    const arm = (lu: number) => baitArmOf(Array.from({ length: BAIT_WINDOW_SEEDS }, (_, k) => runLane(sh, baitArmSetup('foot_samurai', 'taketaba_bearer', 'stirrup_spear', true, 1 + k, lu))));
    expect(arm(700).unspoiledRuns).toBe(BAIT_WINDOW_SEEDS);
    expect(arm(750).unspoiledRuns).toBeLessThan(BAIT_WINDOW_SEEDS);
    expect(baitWindow(liveContent)).toBeNull();
  });

  it('counts the distinct bait-arm scores', () => {
    expect(distinctScores({ scores: [1, 1, 2] })).toBe(2);
    expect(distinctScores({ scores: [] })).toBe(0);
  });
});

describe('the bait verdict (pure)', () => {
  const run = (scoreBp: number, chargeHits: number, chargeSpoiled: number, cuts = 4, idle = 0): BaitRun => ({ scoreBp, chargeHits, chargeSpoiled, cuts, idle });
  const arm = (runs: BaitRun[]): BaitArm => baitArmOf(runs);

  it('reads an arm: the mean score, the cuts, the runs unspoiled and spoiled, the idle count and the scores by seed', () => {
    const a = arm([{ ...run(1000, 1, 0, 4, 2), idleAlt: 1 }, run(3001, 1, 1), run(2000, 0, 0)]);
    expect(a).toEqual({ scoreBp: 2000, cuts: 12, chargeRuns: 2, unspoiledRuns: 1, spoiledRuns: 1, idle: 2, idleAlt: 1, scores: [1000, 3001, 2000] });
  });

  it('passes the tell at 95% in each arm and fails just under', () => {
    expect(BAIT_TELL_MIN_BP).toBe(9500);
    expect(baitTellMet({ unspoiledRuns: 19 }, { spoiledRuns: 19 }, 20)).toBe(true);
    expect(baitTellMet({ unspoiledRuns: 18 }, { spoiledRuns: 20 }, 20)).toBe(false);
    expect(baitTellMet({ unspoiledRuns: 20 }, { spoiledRuns: 18 }, 20)).toBe(false);
    expect(baitTellMet({ unspoiledRuns: 0 }, { spoiledRuns: 0 }, 0)).toBe(false);
  });

  it('meets the gain bar only above 0 and above the gain without the cut', () => {
    expect(baitGainMet(1, 0)).toBe(true);
    expect(baitGainMet(0, -100)).toBe(false);
    expect(baitGainMet(500, 500)).toBe(false);
    expect(baitGainMet(501, 500)).toBe(true);
  });

  it('pairs the gains by seed and gives a 95% CI', () => {
    expect(pairedCi([])).toEqual({ meanBp: 0, loBp: 0, hiBp: 0 });
    expect(pairedCi([700])).toEqual({ meanBp: 700, loBp: 700, hiBp: 700 });
    expect(pairedCi([100, 100, 100])).toEqual({ meanBp: 100, loBp: 100, hiBp: 100 });
    // mean 0, sample sd 115.5 over 4 seeds: the standard error is 57.7, so 1.96 of it is 113.2
    expect(pairedCi([-100, 100, -100, 100])).toEqual({ meanBp: 0, loBp: -113, hiBp: 113 });
    const on = { bait: arm([run(6000, 1, 0), run(7000, 1, 0)]), plain: arm([run(5000, 1, 1), run(5000, 1, 1)]) };
    const off = { bait: arm([run(5500, 1, 0, 0), run(5500, 1, 0, 0)]), plain: arm([run(5000, 1, 0, 0), run(5000, 1, 0, 0)]) };
    const v = baitVerdict(on, off);
    expect([v.gainOnBp, v.gainOffBp, v.gainOnCi.meanBp, v.gainDiffCi.meanBp]).toEqual([1500, 500, 1500, 1000]);
    expect([v.verdict, v.pass, v.gainMet, v.gainVerdict, v.baitUnspoiledBp, v.plainSpoiledBp]).toEqual(['pass', true, true, 'pass', 10000, 10000]);
    // a gain no bigger than without the cut fails the bar (ruling 1 on push 42)
    const bigOff = { bait: arm([run(6500, 1, 0, 0), run(7500, 1, 0, 0)]), plain: off.plain };
    expect(baitVerdict(on, bigOff)).toMatchObject({ verdict: 'pass', gainMet: false, gainVerdict: 'fail' });
  });

  it('cannot judge without cuts, and calls the check invalid when the control arms cut', () => {
    const quiet = { bait: arm([run(6000, 1, 0, 0)]), plain: arm([run(5000, 1, 1, 0)]) };
    expect(baitVerdict(quiet, quiet)).toMatchObject({ verdict: 'inert', pass: null, gainVerdict: 'inert' });
    const on = { bait: arm([run(6000, 1, 0)]), plain: arm([run(5000, 1, 1)]) };
    expect(baitVerdict(on, on)).toMatchObject({ verdict: 'invalid', pass: null, gainVerdict: 'invalid' });
  });
});

describe('triggered lane groups and the idle count (rulings 2, 3 and 5 on push 34)', () => {
  it('releases a `held` group only once the other side\'s line stands', () => {
    const r = runLane(sh, { groups: [[{ card: 'stirrup_spear', count: 1, p: 250, when: 'held' }], heldLine('foot_samurai', 3)], hold: [null, 450], seconds: 60, seed: 1 });
    expect(r.fielded[0]['stirrup_spear']).toBe(1);
    expect(r.openedOn[1]).toEqual({ stirrup_spear: 3 });
  });

  it('counts a group whose trigger never fires as still to come, with its full HP', () => {
    // nobody on side 1 ever attacks, so `met` never fires: the Heavy is fielded untouched at the end
    const r = runLane(sh, { groups: [[{ card: 'taketaba_bearer', count: 1, p: 250 }, { card: 'stirrup_spear', count: 1, p: 250, when: 'met' }], []], hold: [450, null], seconds: 5, seed: 1 });
    expect(r.fielded[0]['stirrup_spear']).toBe(1);
    expect(r.hpLeftBp[0]).toBe(10000);
  });

  it('spawns a `behind` group that far behind the frontmost unit of its group', () => {
    const r = runLane(sh, baitArmSetup('foot_samurai', 'taketaba_bearer', 'stirrup_spear', true, 1));
    expect(r.fielded[0]).toEqual({ taketaba_bearer: 1, stirrup_spear: 1 });
  });

  it('counts a unit idle in contact for 2 s once (the A2.7 sticky-target hole, docs/requests/wp2-sticky-target-out-of-reach.md)', () => {
    expect(IDLE_TICKS).toBe(40);
    // A2.7 (SIM_VERSION 10.1.0) is on in this content; `noRetarget` is the same content with `battle.reachRetarget`
    // off, which is the sim this test was written on (push 34/35) and still shows the hole the counter was built for.
    const noRetarget = { ...sh, battle: { ...sh.battle, reachRetarget: 0 } } as typeof sh;
    const arms = (c: typeof sh, baitFirst: boolean) =>
      Array.from({ length: 4 }, (_, k) => runLane(c, baitArmSetup('foot_samurai', 'taketaba_bearer', 'stirrup_spear', baitFirst, 1 + k)));
    const offOld = arms(noRetarget, false);
    const onOld = arms(noRetarget, true);
    const off = arms(sh, false);
    const on = arms(sh, true);
    // without the retarget, the bait arm's charging Spear idles in contact behind the bait (finding 6)
    expect(onOld.some((r) => r.idle > 0)).toBe(true);
    for (const r of [...onOld, ...offOld, ...on, ...off]) expect(r.idle).toBeLessThanOrEqual(BAIT_SAMURAI + 2);
    // split by what stood in reach (ruling 6 on push 35): the two parts add up to the count
    for (const r of [...onOld, ...offOld, ...on, ...off]) expect(r.idleAlt + r.idleNone).toBe(r.idle);
    // the idle Spear stands with a samurai of the line inside its reach: the case the A2.7 amendment switches ...
    expect(onOld.some((r) => r.idleAlt > 0)).toBe(true);
    // ... and with A2.7 on, no unit idles with an enemy in reach (seeds 1-4: no idle at all in either arm)
    for (const r of [...on, ...off]) expect(r.idleAlt).toBe(0);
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
